import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { CAT_LABEL } from "../library/catalog";
import { templateSvgDataUrl } from "../library/templates/files";
import { useEmojiThumb } from "../library/emoji/useEmojiThumb";
import type { EmojiAsset } from "../library/emoji/types";
import type { RecentOwner } from "./recentBoards";
import { listRecentTemplates, choiceKey } from "./recentTemplates";
import {
  engineeringScopes,
  filterEngineeringTemplates,
  filterMaterialPacks,
  listEngineeringTemplates,
  listMaterialPacks,
  materialKindLabel,
  type EngineeringTemplateOption,
  type MaterialPackOption,
  type MaterialScope,
  type NewBoardChoice,
  type TemplateScope,
} from "./newBoardTemplates";
import { DialogClose } from "../ui/DialogClose";

type Tab = "template" | "material" | "recent" | "blank";

const PAGE_SIZE = 24;

const TABS: Array<{ id: Tab; label: string }> = [
  { id: "blank", label: "空白板" },
  { id: "template", label: "工程模板" },
  { id: "material", label: "素材主题包" },
  { id: "recent", label: "最近使用" },
];

/** 素材封面：复用素材库同一套懒加载缩略图 */
function PackCover({ asset }: { asset: EmojiAsset | null }) {
  if (!asset) return <span className="wb-newboard__ph" aria-hidden />;
  return <PackAssetCover asset={asset} />;
}

function PackAssetCover({ asset }: { asset: EmojiAsset }) {
  const { url, holderRef } = useEmojiThumb(asset, false);
  return (
    <span className="wb-newboard__cover" ref={holderRef}>
      {url ? <img src={url} alt="" draggable={false} /> : <span className="wb-newboard__ph" aria-hidden />}
    </span>
  );
}

function TemplateCard({
  option,
  onPick,
}: {
  option: EngineeringTemplateOption;
  onPick: (choice: NewBoardChoice) => void;
}) {
  return (
    <button
      type="button"
      className="wb-newboard__card"
      data-testid={`newboard-template-${option.key}`}
      onClick={() =>
        onPick({ kind: "template", cat: option.cat, slug: option.slug, name: option.name })
      }
    >
      <span className="wb-newboard__thumb">
        <span className="wb-newboard__thumbinner">
          <img src={templateSvgDataUrl(option.template)} alt="" loading="lazy" draggable={false} />
        </span>
      </span>
      <span className="wb-newboard__label">
        <span className="wb-newboard__name">{option.name}</span>
        <span className="wb-newboard__sub">{CAT_LABEL[option.cat]}</span>
      </span>
    </button>
  );
}

function PackCard({
  pack,
  onPick,
}: {
  pack: MaterialPackOption;
  onPick: (choice: NewBoardChoice) => void;
}) {
  return (
    <button
      type="button"
      className="wb-newboard__card"
      data-testid={`newboard-pack-${pack.id}`}
      onClick={() =>
        onPick({
          kind: "pack",
          packId: pack.id,
          name: pack.name,
          packKind: pack.kind,
        })
      }
    >
      <span className="wb-newboard__thumb wb-newboard__thumb--pack">
        <span className="wb-newboard__thumbinner">
          <PackCover asset={pack.cover} />
        </span>
      </span>
      <span className="wb-newboard__label">
        <span className="wb-newboard__name">{pack.name}</span>
        <span className="wb-newboard__sub">
          {materialKindLabel(pack.kind)} · {pack.count} 个素材
        </span>
      </span>
    </button>
  );
}

/**
 * 新建白板入口的模板选择弹窗。
 *
 * - 四个一级页签：工程模板 / 素材主题包 / 最近使用 / 空白板；
 * - 工程模板与素材包都支持关键词搜索与分类筛选，缩略图复用现有 SVG / 素材缩略图；
 * - 按页签分批渲染（每批 24 张），模板量大时不会一次性把 78 张 SVG 和全部动图缩略图塞进 DOM。
 */
export function NewBoardDialog({
  open,
  owner,
  onPick,
  onClose,
}: {
  open: boolean;
  owner: RecentOwner;
  onPick: (choice: NewBoardChoice) => void;
  onClose: () => void;
}) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<Tab>("template");
  const [query, setQuery] = useState("");
  const [templateScope, setTemplateScope] = useState<TemplateScope>("all");
  const [materialScope, setMaterialScope] = useState<MaterialScope>("all");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const engineering = useMemo(() => listEngineeringTemplates(), []);
  const materialPacks = useMemo(() => listMaterialPacks(), []);
  const recent = useMemo(
    () => (open ? listRecentTemplates(owner) : []),
    [open, owner],
  );

  const templateCats = useMemo(() => engineeringScopes(engineering), [engineering]);
  const filteredTemplates = useMemo(
    () => filterEngineeringTemplates(engineering, templateScope, query),
    [engineering, templateScope, query],
  );
  const filteredPacks = useMemo(
    () => filterMaterialPacks(materialPacks, materialScope, query),
    [materialPacks, materialScope, query],
  );

  // 切换页签 / 筛选 / 搜索时回到第一批，避免「显示更多」的状态串到另一组结果
  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [tab, query, templateScope, materialScope]);

  useEffect(() => {
    if (!open) return;
    setTab("template");
    setQuery("");
    setTemplateScope("all");
    setMaterialScope("all");
    setVisible(PAGE_SIZE);
    const timer = window.setTimeout(() => searchRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [open, onClose]);

  if (!open) return null;

  const trapTab = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;
    const nodes = Array.from(
      dialogRef.current?.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled])") ?? [],
    );
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const total =
    tab === "template"
      ? filteredTemplates.length
      : tab === "material"
        ? filteredPacks.length
        : tab === "recent"
          ? recent.length
          : 0;

  return (
    <div className="wb-overlay wb-newboard">
      <div
        ref={dialogRef}
        className="wb-dialog wb-newboard__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={trapTab}
        data-testid="newboard-dialog"
      >
        <DialogClose onClose={onClose} />
        <header className="wb-newboard__head">
          <h2 id={titleId} className="wb-dialog__title">
            新建白板
          </h2>
          <p className="wb-dialog__desc">从空白开始，或选一个模板，把初始内容直接带进画布。</p>
        </header>

        <div className="wb-newboard__tabs" role="tablist" aria-label="新建方式">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={`wb-newboard__tab${tab === item.id ? " is-active" : ""}`}
              data-testid={`newboard-tab-${item.id}`}
              onClick={() => setTab(item.id)}
            >
              {item.label}
              {item.id === "template" ? (
                <span className="wb-newboard__count wb-nums">{engineering.length}</span>
              ) : item.id === "material" ? (
                <span className="wb-newboard__count wb-nums">{materialPacks.length}</span>
              ) : item.id === "recent" && recent.length > 0 ? (
                <span className="wb-newboard__count wb-nums">{recent.length}</span>
              ) : null}
            </button>
          ))}
        </div>

        {tab === "template" || tab === "material" ? (
          <div className="wb-newboard__filters">
            <input
              ref={searchRef}
              type="search"
              className="wb-input wb-newboard__search"
              placeholder={tab === "template" ? "搜索模板名称或行业…" : "搜索主题包或标签…"}
              value={query}
              aria-label="搜索模板"
              onChange={(event) => setQuery(event.target.value)}
              data-testid="newboard-search"
            />
            <div className="wb-newboard__chips" role="group" aria-label="分类筛选">
              {tab === "template"
                ? [{ id: "all" as const, label: "全部" }, ...templateCats.map((cat) => ({ id: cat, label: CAT_LABEL[cat] }))].map(
                    (item) => (
                      <button
                        key={item.id}
                        type="button"
                        className={`wb-newboard__chip${templateScope === item.id ? " is-active" : ""}`}
                        aria-pressed={templateScope === item.id}
                        onClick={() => setTemplateScope(item.id)}
                      >
                        {item.label}
                      </button>
                    ),
                  )
                : (
                    [
                      { id: "all" as const, label: "全部" },
                      { id: "emoji" as const, label: "表情包" },
                      { id: "sticker" as const, label: "手账素材" },
                    ]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`wb-newboard__chip${materialScope === item.id ? " is-active" : ""}`}
                      aria-pressed={materialScope === item.id}
                      onClick={() => setMaterialScope(item.id)}
                    >
                      {item.label}
                    </button>
                  ))}
            </div>
          </div>
        ) : null}

        <div className="wb-newboard__body" data-testid="newboard-body">
          {tab === "blank" ? (
            <div className="wb-newboard__blank">
              <button
                type="button"
                className="wb-newboard__blankcard"
                data-testid="newboard-blank"
                onClick={() => onPick({ kind: "blank" })}
              >
                <span className="wb-newboard__blankicon" aria-hidden>
                  +
                </span>
                <span className="wb-newboard__name">空白白板</span>
                <span className="wb-newboard__sub">从一张干净画布开始</span>
              </button>
              <p className="wb-newboard__hint">不需要模板时，空白板仍然一键可达。</p>
            </div>
          ) : total === 0 ? (
            <div className="wb-newboard__empty" data-testid="newboard-empty">
              <p className="wb-caption">
                {tab === "recent"
                  ? "还没有用过的模板。建一块带模板的白板后，它会出现在这里。"
                  : "没有匹配的模板，换个关键词或分类试试。"}
              </p>
            </div>
          ) : (
            <>
              <div className="wb-newboard__grid">
                {tab === "template"
                  ? filteredTemplates.slice(0, visible).map((option) => (
                      <TemplateCard key={option.key} option={option} onPick={onPick} />
                    ))
                  : tab === "material"
                    ? filteredPacks.slice(0, visible).map((pack) => (
                        <PackCard key={pack.id} pack={pack} onPick={onPick} />
                      ))
                    : recent.slice(0, visible).map((choice) => (
                        <RecentCard
                          key={choiceKey(choice)}
                          choice={choice}
                          engineering={engineering}
                          materialPacks={materialPacks}
                          onPick={onPick}
                        />
                      ))}
              </div>
              {visible < total ? (
                <button
                  type="button"
                  className="wb-btn wb-btn--secondary wb-newboard__more"
                  onClick={() => setVisible((value) => value + PAGE_SIZE)}
                >
                  显示更多（还剩 {total - visible} 个）
                </button>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function RecentCard({
  choice,
  engineering,
  materialPacks,
  onPick,
}: {
  choice: NewBoardChoice;
  engineering: readonly EngineeringTemplateOption[];
  materialPacks: readonly MaterialPackOption[];
  onPick: (choice: NewBoardChoice) => void;
}) {
  if (choice.kind === "template") {
    const option = engineering.find(
      (item) => item.cat === choice.cat && item.slug === choice.slug,
    );
    if (!option) return null;
    return <TemplateCard option={option} onPick={onPick} />;
  }
  if (choice.kind === "pack") {
    const pack = materialPacks.find((item) => item.id === choice.packId);
    if (!pack) return null;
    return <PackCard pack={pack} onPick={onPick} />;
  }
  return null;
}
