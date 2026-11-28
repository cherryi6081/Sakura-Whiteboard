/**
 * 本地文件夹导入 · 四步向导：
 * 选主题（按一级文件夹分组）→ 扫描（SHA-256 + 尺寸）→ 去重压缩 → 归属与元数据。
 *
 * 只用只读的目录选择（webkitdirectory），不复制/移动原文件；导入后原图与
 * 128px 缩略图写入 IndexedDB，主题与条目元数据写入 localStorage。
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { createThumbBlob } from "./assets";
import { addExtraTheme } from "./registry";
import { putOriginal, putThumb } from "./store";
import type { EmojiAsset, EmojiFormat, EmojiTheme } from "./types";
import "./importWizard.css";

type Props = {
  onClose: () => void;
  onDone: (themes: EmojiTheme[]) => void;
};

type ImportFile = {
  file: File;
  name: string;
  groupKey: string;
  folder: string;
  relPath: string;
  sourcePath: string;
  format: EmojiFormat;
  bytes: number;
};

type Group = {
  key: string;
  folder: string;
  label: string;
  files: ImportFile[];
  bytes: number;
  formats: string;
  cover: string;
  checked: boolean;
};

type ScanFile = ImportFile & { hash: string; width: number; height: number };

type ScanResult = {
  kept: ScanFile[];
  damaged: number;
  duplicates: number;
  sameNames: Array<{ name: string; folder: string; count: number }>;
};

type Step = 1 | 2 | 3 | 4;

const IMAGE_EXT: Record<string, EmojiFormat> = {
  png: "png",
  gif: "gif",
  webp: "webp",
  jpg: "jpg",
  jpeg: "jpg",
};

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
const pad = (seq: number) => String(seq).padStart(3, "0");
const formatOf = (name: string): EmojiFormat | null => {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return IMAGE_EXT[ext] ?? null;
};

function formatBytes(bytes: number, digits = 2): string {
  return `${(bytes / 1024 / 1024).toFixed(digits)} MB`;
}

function hashHex(buffer: ArrayBuffer): Promise<string> {
  return crypto.subtle.digest("SHA-256", buffer).then((digest) =>
    [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join(""),
  );
}

async function readSize(file: File): Promise<{ width: number; height: number }> {
  try {
    const bitmap = await createImageBitmap(file);
    const size = { width: bitmap.width, height: bitmap.height };
    bitmap.close?.();
    return size;
  } catch {
    const url = URL.createObjectURL(file);
    try {
      return await new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
        image.onerror = () => reject(new Error("无法读取图片尺寸"));
        image.src = url;
      });
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

async function toWebp(file: File): Promise<Blob | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close?.();
      return null;
    }
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close?.();
    return await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.85));
  } catch {
    return null;
  }
}

function topDims(files: ScanFile[]): string {
  const counts = new Map<string, number>();
  for (const file of files) {
    const dim = `${file.width}×${file.height}`;
    counts.set(dim, (counts.get(dim) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([dim]) => dim)
    .join(" / ");
}

function FolderIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 7.5a1.5 1.5 0 011.5-1.5h5l2 2.5h8A1.5 1.5 0 0121 10v7.5A1.5 1.5 0 0119.5 19h-15A1.5 1.5 0 013 17.5z" />
    </svg>
  );
}

const STEPS: Array<{ id: Step; label: string }> = [
  { id: 1, label: "选主题" },
  { id: 2, label: "扫描" },
  { id: 3, label: "去重压缩" },
  { id: 4, label: "归属" },
];

export function EmojiImportWizard({ onClose, onDone }: Props) {
  const [step, setStep] = useState<Step>(1);
  const [groups, setGroups] = useState<Group[]>([]);
  const [rootName, setRootName] = useState("");
  const [scan, setScan] = useState<ScanResult | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState({ done: 0, total: 0 });
  const [compression, setCompression] = useState<"webp" | "original">("webp");
  const [tagsText, setTagsText] = useState("");
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState({ done: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const coversRef = useRef<string[]>([]);
  const cancelledRef = useRef(false);
  const aliveRef = useRef(true);

  useEffect(() => {
    aliveRef.current = true;
    document.body.classList.add("wb-imp-open");
    return () => {
      aliveRef.current = false;
      cancelledRef.current = true;
      document.body.classList.remove("wb-imp-open");
      coversRef.current.forEach((url) => URL.revokeObjectURL(url));
      coversRef.current = [];
    };
  }, []);

  const selectedGroups = groups.filter((group) => group.checked);
  const selectedFiles = selectedGroups.reduce((sum, group) => sum + group.files.length, 0);
  const selectedBytes = selectedGroups.reduce((sum, group) => sum + group.bytes, 0);

  const chooseFolder = () => inputRef.current?.click();

  const onFiles = (list: FileList | null) => {
    if (!list?.length) return;
    const files = Array.from(list);
    const root = files[0]?.webkitRelativePath?.split("/")[0] || "本地素材";
    const next = new Map<string, Group>();
    coversRef.current.forEach((url) => URL.revokeObjectURL(url));
    coversRef.current = [];

    for (const file of files) {
      const format = formatOf(file.name);
      if (!format) continue;
      const relPath = file.webkitRelativePath || file.name;
      const parts = relPath.split("/");
      const folder = parts.length >= 3 ? parts[1] : parts.length === 2 ? parts[0] : "本地导入";
      const sourcePath = relPath.replace(/\//g, "\\");
      const importFile: ImportFile = {
        file,
        name: file.name,
        groupKey: folder,
        folder,
        relPath,
        sourcePath,
        format,
        bytes: file.size,
      };
      const existing = next.get(folder);
      if (existing) {
        existing.files.push(importFile);
        existing.bytes += file.size;
      } else {
        const cover = URL.createObjectURL(file);
        coversRef.current.push(cover);
        next.set(folder, {
          key: folder,
          folder,
          label: folder,
          files: [importFile],
          bytes: file.size,
          formats: "",
          cover,
          checked: true,
        });
      }
    }

    const result = [...next.values()].map((group) => {
      group.files.sort((a, b) => collator.compare(a.name, b.name));
      const formats = [...new Set(group.files.map((file) => file.format.toUpperCase()))].join(" / ");
      return { ...group, formats };
    });
    result.sort((a, b) => collator.compare(a.label, b.label));
    setGroups(result);
    setRootName(root);
    setScan(null);
    setStep(1);
    setError(null);
  };

  const toggleGroup = (key: string) => {
    setGroups((prev) =>
      prev.map((group) => (group.key === key ? { ...group, checked: !group.checked } : group)),
    );
  };

  const renameGroup = (key: string, label: string) => {
    setGroups((prev) => prev.map((group) => (group.key === key ? { ...group, label } : group)));
  };

  const runScan = async () => {
    const targets = groups.filter((group) => group.checked);
    if (!targets.length) return;
    cancelledRef.current = false;
    setStep(2);
    setScanning(true);
    setScan(null);
    setError(null);
    const total = targets.reduce((sum, group) => sum + group.files.length, 0);
    setScanProgress({ done: 0, total });

    const scanned: ScanFile[] = [];
    let damaged = 0;
    let done = 0;
    for (const group of targets) {
      for (const file of group.files) {
        if (cancelledRef.current) {
          setScanning(false);
          return;
        }
        try {
          const buffer = await file.file.arrayBuffer();
          const [hash, size] = await Promise.all([hashHex(buffer), readSize(file.file)]);
          scanned.push({ ...file, hash, width: size.width, height: size.height });
        } catch {
          damaged += 1;
        }
        done += 1;
        if (done % 4 === 0 || done === total) {
          setScanProgress({ done, total });
          await new Promise((resolve) => window.setTimeout(resolve, 0));
        }
      }
    }

    const seen = new Set<string>();
    const kept: ScanFile[] = [];
    let duplicates = 0;
    for (const file of scanned) {
      if (seen.has(file.hash)) {
        duplicates += 1;
        continue;
      }
      seen.add(file.hash);
      kept.push(file);
    }
    const nameCount = new Map<string, { name: string; folder: string; count: number }>();
    for (const file of kept) {
      const key = `${file.groupKey}:${file.name}`;
      const item = nameCount.get(key);
      if (item) item.count += 1;
      else nameCount.set(key, { name: file.name, folder: file.folder, count: 1 });
    }
    const sameNames = [...nameCount.values()].filter((item) => item.count > 1);

    if (!aliveRef.current) return;
    setScan({ kept, damaged, duplicates, sameNames });
    setScanning(false);
  };

  const stats = useMemo(() => {
    if (!scan) return null;
    const pngBytes = scan.kept
      .filter((file) => file.format === "png" || file.format === "jpg")
      .reduce((sum, file) => sum + file.bytes, 0);
    const otherBytes = scan.kept
      .filter((file) => file.format === "gif" || file.format === "webp")
      .reduce((sum, file) => sum + file.bytes, 0);
    const originalBytes = pngBytes + otherBytes;
    const compressedBytes =
      compression === "webp" ? Math.round(pngBytes * 0.62) + otherBytes : originalBytes;
    const thumbBytes = scan.kept.length * 4 * 1024;
    const resultBytes = compressedBytes + thumbBytes;
    const savedPercent = originalBytes ? Math.max(0, Math.round((1 - resultBytes / originalBytes) * 100)) : 0;
    const formats = new Map<string, number>();
    for (const file of scan.kept) {
      formats.set(file.format.toUpperCase(), (formats.get(file.format.toUpperCase()) ?? 0) + 1);
    }
    return { originalBytes, compressedBytes, thumbBytes, resultBytes, savedPercent, formats, pngBytes, otherBytes };
  }, [scan, compression]);

  const importTags = useMemo(
    () =>
      tagsText
        .split(/[,，、\s]+/)
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 8),
    [tagsText],
  );

  const runImport = async () => {
    if (!scan || importing) return;
    setImporting(true);
    setError(null);
    setImportProgress({ done: 0, total: scan.kept.length });
    const stamp = Date.now().toString(36);
    const created: EmojiTheme[] = [];
    let done = 0;

    try {
      for (let groupIndex = 0; groupIndex < selectedGroups.length; groupIndex += 1) {
        const group = selectedGroups[groupIndex];
        const files = scan.kept
          .filter((file) => file.groupKey === group.key)
          .sort((a, b) => collator.compare(a.name, b.name));
        if (!files.length) continue;
        const slug = `import-${stamp}-${groupIndex + 1}`;
        const label = group.label.trim() || group.folder;
        const assets: EmojiAsset[] = [];

        for (let index = 0; index < files.length; index += 1) {
          const file = files[index];
          const id = `sakura.emoji.${slug}.${pad(index + 1)}`;
          let blob: Blob = file.file;
          let format: EmojiFormat = file.format;
          if (compression === "webp" && (file.format === "png" || file.format === "jpg")) {
            const webp = await toWebp(file.file);
            if (webp) {
              await putOriginal(`${id}:raw`, file.file);
              blob = webp;
              format = "webp";
            }
          }
          await putOriginal(id, blob);
          await putThumb(id, await createThumbBlob(blob));
          assets.push({
            id,
            topic: slug,
            topicLabel: label,
            topicShort: label.slice(0, 2),
            topicGuide: "",
            seq: index + 1,
            name: `${label} ${pad(index + 1)}`,
            shortName: `${label.slice(0, 2)} ${pad(index + 1)}`,
            sourceFile: file.name,
            sourcePath: file.sourcePath,
            format,
            width: file.width,
            height: file.height,
            bytes: blob.size,
            hash: file.hash,
            frames: 1,
            durationMs: 0,
            animated: file.format === "gif",
            tags: importTags,
            source: "import",
            packId: undefined,
            version: undefined,
            addedAt: Date.now(),
          });
          done += 1;
          if (done % 3 === 0 || done === scan.kept.length) {
            setImportProgress({ done, total: scan.kept.length });
            await new Promise((resolve) => window.setTimeout(resolve, 0));
          }
        }

        const formats = [...new Set(assets.map((asset) => asset.format.toUpperCase()))].join(" / ");
        const bytes = assets.reduce((sum, asset) => sum + asset.bytes, 0);
        const theme: EmojiTheme = {
          slug,
          label,
          short: label.slice(0, 2),
          guide: `${label}：本地导入的 ${assets.length} 张素材${importTags.length ? `，标签 ${importTags.join("、")}` : ""}。`,
          guideLong: `从本地文件夹导入的「${label}」，共 ${assets.length} 张。原路径保留在每张素材的详情里，可直接插入或下载原图。`,
          folder: group.folder,
          animated: assets.some((asset) => asset.animated),
          tags: importTags,
          assets,
          count: assets.length,
          bytes,
          formats,
          dims: topDims(files),
          source: "import",
          addedAt: Date.now(),
        };
        addExtraTheme(theme);
        created.push(theme);
      }
      if (!aliveRef.current) return;
      onDone(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : "导入失败，请重试");
    } finally {
      if (aliveRef.current) setImporting(false);
    }
  };

  const close = () => {
    if (importing) return;
    cancelledRef.current = true;
    onClose();
  };

  const dialog = (
    <div className="wb-imp-overlay" role="presentation">
      <div className="wb-imp-dialog" role="dialog" aria-modal="true" aria-label="从本地文件夹导入表情包">
        <header className="wb-imp-head">
          <div>
            <div className="wb-imp-eyebrow">LOCAL IMPORT · {step} / 4</div>
            <h3>
              {step === 1
                ? "选择要导入的文件夹"
                : step === 2
                  ? "扫描与预览"
                  : step === 3
                    ? "去重与压缩"
                    : "归属、命名与元数据"}
            </h3>
          </div>
          <div className="wb-imp-steps">
            {STEPS.map((item) => (
              <span
                key={item.id}
                className={`wb-imp-step${step === item.id ? " is-on" : ""}${step > item.id ? " is-done" : ""}`}
              >
                <i>{step > item.id ? "✓" : item.id}</i>
                {item.label}
              </span>
            ))}
          </div>
          <button type="button" className="wb-imp-close" aria-label="关闭导入向导" onClick={close}>
            ×
          </button>
        </header>

        <div className="wb-imp-body">
          {step === 1 ? (
            <>
              <div className="wb-imp-path">
                <FolderIcon />
                <span>{rootName || "尚未选择文件夹"}</span>
                <b>{groups.length ? `${groups.length} 个文件夹` : "支持 PNG / GIF / WebP / JPG"}</b>
                <button type="button" onClick={chooseFolder}>
                  {groups.length ? "更改" : "选择文件夹"}
                </button>
              </div>
              <div className="wb-imp-hint">
                <span className="dot" />
                按一级文件夹识别主题，显示名可改；取消勾选则跳过。只读取，不复制或移动原文件。
              </div>

              {groups.length === 0 ? (
                <button type="button" className="wb-imp-drop" onClick={chooseFolder}>
                  <FolderIcon />
                  <b>选择包含表情包主题文件夹的目录</b>
                  <span>例如 E:\BaiduNetdiskDownload；每个子文件夹成为一个主题</span>
                </button>
              ) : (
                <div className="wb-imp-groups">
                  {groups.map((group) => (
                    <label className={`wb-imp-group${group.checked ? " is-on" : ""}`} key={group.key}>
                      <button
                        type="button"
                        className={`wb-imp-cb${group.checked ? " is-on" : ""}`}
                        aria-pressed={group.checked}
                        aria-label={group.checked ? "取消选择" : "选择"}
                        onClick={(event) => {
                          event.preventDefault();
                          toggleGroup(group.key);
                        }}
                      >
                        {group.checked ? "✓" : ""}
                      </button>
                      <span className="wb-imp-cover">
                        <img src={group.cover} alt="" />
                      </span>
                      <span className="wb-imp-group__body">
                        <span className="wb-imp-alias">
                          <input
                            value={group.label}
                            aria-label="主题显示名"
                            onChange={(event) => renameGroup(group.key, event.target.value)}
                            onClick={(event) => event.stopPropagation()}
                          />
                          <span>{group.folder}</span>
                        </span>
                        <span className="wb-imp-meta">
                          <span>{group.files.length} 张</span>
                          <span>{group.formats}</span>
                          <span>{formatBytes(group.bytes)}</span>
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </>
          ) : null}

          {step === 2 ? (
            <>
              <div className="wb-imp-hint">
                <span className="dot" />
                {scanning
                  ? `已扫描 ${scanProgress.done} / ${scanProgress.total} · 正在读取尺寸与内容哈希`
                  : scan
                    ? `扫描完成：${scan.kept.length} 张可用${scan.damaged ? ` · ${scan.damaged} 个文件无法读取` : " · 无损坏文件"}`
                    : "等待扫描"}
              </div>
              <div className="wb-imp-track">
                <span
                  style={{
                    width: `${scanProgress.total ? Math.round((scanProgress.done / scanProgress.total) * 100) : 0}%`,
                  }}
                />
              </div>
              {scan ? (
                <>
                  <div className="wb-imp-summary">
                    <div className="wb-imp-sum">
                      <span>文件</span>
                      <b>{scan.kept.length + scan.duplicates + scan.damaged}</b>
                    </div>
                    {[...(stats?.formats ?? new Map())].map(([format, count]) => (
                      <div className="wb-imp-sum" key={format}>
                        <span>{format}</span>
                        <b>{count}</b>
                      </div>
                    ))}
                    <div className={`wb-imp-sum${scan.damaged ? " is-warn" : " is-ok"}`}>
                      <span>损坏</span>
                      <b>{scan.damaged}</b>
                    </div>
                  </div>
                  <table className="wb-imp-table">
                    <thead>
                      <tr>
                        <th>主题</th>
                        <th>张数</th>
                        <th>尺寸</th>
                        <th>格式</th>
                        <th>体积</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedGroups.map((group) => {
                        const files = scan.kept.filter((file) => file.groupKey === group.key);
                        if (!files.length) return null;
                        const bytes = files.reduce((sum, file) => sum + file.bytes, 0);
                        const formats = [...new Set(files.map((file) => file.format.toUpperCase()))].join(" / ");
                        return (
                          <tr key={group.key}>
                            <td>
                              <b>{group.label || group.folder}</b>
                            </td>
                            <td>{files.length}</td>
                            <td>{topDims(files)}</td>
                            <td>{formats}</td>
                            <td>{formatBytes(bytes)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </>
              ) : null}
            </>
          ) : null}

          {step === 3 && scan && stats ? (
            <>
              <div className="wb-imp-summary">
                <div className={`wb-imp-sum${scan.duplicates ? " is-warn" : " is-ok"}`}>
                  <span>内容重复</span>
                  <b>{scan.duplicates}</b>
                </div>
                <div className={`wb-imp-sum${scan.sameNames.length ? " is-warn" : ""}`}>
                  <span>同名不同图</span>
                  <b>{scan.sameNames.length} 组</b>
                </div>
                <div className="wb-imp-sum">
                  <span>压缩后</span>
                  <b>{formatBytes(stats.resultBytes)}</b>
                </div>
                <div className={`wb-imp-sum${stats.savedPercent > 0 ? " is-ok" : ""}`}>
                  <span>节省</span>
                  <b>{stats.savedPercent}%</b>
                </div>
              </div>

              <div className="wb-imp-options">
                <button
                  type="button"
                  className={`wb-imp-opt${compression === "webp" ? " is-on" : ""}`}
                  onClick={() => setCompression("webp")}
                >
                  <span className="wb-imp-opt__k">
                    <i />
                    原图压缩
                  </span>
                  <b>转 WebP 85</b>
                  <span>PNG/JPG 转 WebP，透明底保留；GIF 保持原件</span>
                </button>
                <button
                  type="button"
                  className={`wb-imp-opt${compression === "original" ? " is-on" : ""}`}
                  onClick={() => setCompression("original")}
                >
                  <span className="wb-imp-opt__k">
                    <i />
                    原图压缩
                  </span>
                  <b>保留原件</b>
                  <span>兼容性最好，体积最大；原图原样写入</span>
                </button>
                <div className="wb-imp-opt is-on is-fixed">
                  <span className="wb-imp-opt__k">
                    <i />
                    缩略图
                  </span>
                  <b>128px WebP</b>
                  <span>网格与搜索使用，约 {formatBytes(stats.thumbBytes)}</span>
                </div>
                <div className="wb-imp-opt is-fixed">
                  <span className="wb-imp-opt__k">
                    <i />
                    动图
                  </span>
                  <b>GIF 保留原件</b>
                  <span>画布插入时取首帧，详情页播放原动图</span>
                </div>
              </div>

              {scan.duplicates > 0 || scan.sameNames.length > 0 ? (
                <table className="wb-imp-table">
                  <thead>
                    <tr>
                      <th>情况</th>
                      <th>文件</th>
                      <th>数量</th>
                      <th>处理</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scan.duplicates > 0 ? (
                      <tr>
                        <td>
                          <b>内容完全相同</b>
                        </td>
                        <td>按 SHA-256 命中</td>
                        <td>{scan.duplicates}</td>
                        <td className="is-keep">跳过重复</td>
                      </tr>
                    ) : null}
                    {scan.sameNames.slice(0, 4).map((item) => (
                      <tr key={`${item.folder}-${item.name}`}>
                        <td>
                          <b>{item.folder}</b>
                        </td>
                        <td>{item.name}</td>
                        <td>{item.count}</td>
                        <td className="is-keep">全部保留</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}
            </>
          ) : null}

          {step === 4 && scan ? (
            <>
              <div className="wb-imp-frow">
                <b>归属类别</b>
                <span>表情包 · 一级主题（追加在列表末尾，内置 6 个位置不动）</span>
              </div>
              <div className="wb-imp-frow">
                <b>主题</b>
                <span>
                  {selectedGroups.map((group) => `${group.label || group.folder}（${
                    scan.kept.filter((file) => file.groupKey === group.key).length
                  } 张）`).join("、")}
                </span>
              </div>
              <div className="wb-imp-frow">
                <b>命名</b>
                <span>
                  示例 <code>{(selectedGroups[0]?.label || "主题")} 042</code> · 规则{" "}
                  <code>{"{主题} {三位序号}"}</code>，序号按文件名自然排序
                </span>
              </div>
              <div className="wb-imp-frow">
                <b>标签</b>
                <span>
                  <input
                    className="wb-imp-tags"
                    value={tagsText}
                    placeholder="可爱、晚安、日常（逗号分隔，可留空）"
                    onChange={(event) => setTagsText(event.target.value)}
                  />
                </span>
              </div>
              <div className="wb-imp-frow">
                <b>来源</b>
                <span>
                  <code>{rootName || "本地文件夹"}</code>
                  <br />
                  本地导入 · 共 {scan.kept.length} 个文件 · 读取于{" "}
                  {new Date().toLocaleDateString("zh-CN")}
                </span>
              </div>
              <div className="wb-imp-frow">
                <b>写入</b>
                <span>IndexedDB：原图与 128px 缩略图；localStorage：条目元数据与原路径。</span>
              </div>
              {importing ? (
                <div className="wb-imp-importing">
                  <div className="wb-imp-track">
                    <span
                      style={{
                        width: `${importProgress.total ? Math.round((importProgress.done / importProgress.total) * 100) : 0}%`,
                      }}
                    />
                  </div>
                  <span>
                    正在写入 {importProgress.done} / {importProgress.total} 张…
                  </span>
                </div>
              ) : null}
              {error ? <p className="wb-imp-error">{error}</p> : null}
            </>
          ) : null}
        </div>

        <footer className="wb-imp-foot">
          <div className="wb-imp-footsum">
            {step === 1 ? (
              <>
                <b>{selectedGroups.length}</b> 个主题
                <span>
                  {selectedFiles} 张 · {formatBytes(selectedBytes)}
                </span>
              </>
            ) : step === 2 ? (
              <>
                <b>{scan?.kept.length ?? 0}</b> 张
                <span>{scan ? (scan.damaged ? `${scan.damaged} 个损坏文件已跳过` : "无损坏文件") : "扫描中"}</span>
              </>
            ) : step === 3 && stats ? (
              <>
                压缩后 <b>{formatBytes(stats.resultBytes)}</b>
                <span>
                  原 {formatBytes(stats.originalBytes)} · 省 {formatBytes(Math.max(0, stats.originalBytes - stats.resultBytes))}
                </span>
              </>
            ) : (
              <>
                导入 <b>{scan?.kept.length ?? 0} 张</b>
                <span>{stats ? formatBytes(stats.resultBytes) : ""}</span>
              </>
            )}
          </div>
          <button type="button" className="wb-imp-btn" onClick={close} disabled={importing}>
            取消
          </button>
          {step > 1 ? (
            <button
              type="button"
              className="wb-imp-btn"
              onClick={() => setStep((step - 1) as Step)}
              disabled={scanning || importing}
            >
              上一步
            </button>
          ) : null}
          {step === 1 ? (
            <button type="button" className="wb-imp-btn is-primary" onClick={() => void runScan()} disabled={!selectedGroups.length}>
              开始扫描
            </button>
          ) : step === 2 ? (
            <button
              type="button"
              className="wb-imp-btn is-primary"
              onClick={() => setStep(3)}
              disabled={scanning || !scan || scan.kept.length === 0}
            >
              下一步
            </button>
          ) : step === 3 ? (
            <button type="button" className="wb-imp-btn is-primary" onClick={() => setStep(4)} disabled={!scan?.kept.length}>
              开始导入
            </button>
          ) : (
            <button
              type="button"
              className="wb-imp-btn is-primary"
              onClick={() => void runImport()}
              disabled={importing || !scan?.kept.length}
            >
              {importing ? "导入中…" : "完成导入"}
            </button>
          )}
        </footer>
      </div>

      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/png,image/gif,image/webp,image/jpeg"
        className="wb-imp-input"
        {...({ webkitdirectory: "true", directory: "true" } as Record<string, string>)}
        onChange={(event) => {
          onFiles(event.target.files);
          event.target.value = "";
        }}
      />
    </div>
  );

  return createPortal(dialog, document.body);
}
