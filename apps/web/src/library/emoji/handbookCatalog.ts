/**
 * 素材库目录项：2026-11-29 导入的五套手账，以及 2026-12-01 导入的
 * E:\BaiduNetdiskDownload 十四个主题包（六个独立文件夹 + 手帐素材下的八套）。
 *
 * 与 `handbook.ts` 的区别：这里只生成「素材库目录项」，不写 localStorage、
 * 不进画板侧栏；用户在素材库里添加后才由持久化层决定是否进入侧栏。
 * 原图随应用打包在 `public/handbook/<slug>/`，缩略图仍由网格懒生成。
 */
import { CATALOG_THEMES, type CatalogThemeSeed } from "./handbookCatalog.generated";
import type { EmojiAsset, EmojiTheme } from "./types";

type CatalogConfig = {
  label: string;
  short: string;
  guide: string;
  guideLong: string;
  tags: string[];
};

const CONFIG: Record<string, CatalogConfig> = {
  "bread-friends": {
    label: "面包朋友",
    short: "面包",
    guide: "软乎乎的面包小团子：适合打招呼、报备和日常撒娇。",
    guideLong:
      "吐司、可颂和草莓面包组成的小团子。适合打招呼、说“在吗”、报备吃饭和日常撒娇；软糯的笔触放进聊天或手账都不扎眼。",
    tags: ["面包", "可爱", "日常", "打招呼"],
  },
  "cozy-home": {
    label: "奶油居家",
    short: "居家",
    guide: "奶油色的居家小物：适合收拾房间、做饭和晚安报备。",
    guideLong:
      "小熊、窗帘、睡衣、瓶罐和阳光下的房间。适合收拾房间、做饭、宅家报备和晚安；低饱和的奶油色适合当手账背景或角落装饰。",
    tags: ["居家", "手绘", "治愈", "日常"],
  },
  "xmas-newyear": {
    label: "圣诞新年",
    short: "圣诞",
    guide: "圣诞与正月的节日贴纸：适合祝福、聚会和年末问候。",
    guideLong:
      "圣诞老人、彩球、门松和新年贺词。适合圣诞祝福、跨年聚会、年末问候和节日手账；红绿金配色热闹但不刺眼。",
    tags: ["圣诞", "新年", "节日", "祝福"],
  },
  "korean-grocery": {
    label: "韩系食杂",
    short: "食杂",
    guide: "韩系手绘食杂：适合做饭、采购和手账拼贴。",
    guideLong:
      "韩文包装的蔬菜、牛奶、咖喱和杂货。适合做饭报备、采购清单、食谱卡片和手账拼贴；手绘质感适合当小插画。",
    tags: ["手绘", "食物", "韩系", "杂货"],
  },
  "summer-slices": {
    label: "夏日切片",
    short: "夏日",
    guide: "夏天的光影、水面与短句切片：适合旅行、清凉感和留白点缀。",
    guideLong:
      "树影、水面、黄瓜切片和日文短句的照片切片。适合旅行记录、夏日问候、清凉感配图和留白处的小点缀；照片质感适合当背景条。",
    tags: ["夏天", "自然", "照片", "文字"],
  },
  "korean-memo": {
    label: "韩系便签",
    short: "便签",
    guide: "手写感的韩文便签与涂鸦：适合聊天配图、手账留言和心情记录。",
    guideLong:
      "手写体韩文短句配咖啡、表情和涂鸦小图。适合聊天配图、手账留言、心情记录和封面点缀；黑白线条不抢色，贴在哪里都干净。",
    tags: ["韩系", "便签", "手写", "文字", "涂鸦"],
  },
  "korean-pixel-quote": {
    label: "韩文像素字",
    short: "像素字",
    guide: "粉色像素字韩文短句：适合手账拼贴、卡片和聊天配文。",
    guideLong:
      "像素点阵字体的韩文短句，配粉黄等柔和底色和星星、爱心符号。适合手账拼贴、卡片留言、聊天配文和封面对话框；复古又可爱。",
    tags: ["韩系", "像素", "文字", "拼贴", "复古"],
  },
  "warm-pieces": {
    label: "温暖小物",
    short: "小物",
    guide: "水彩质感的动物与小物：适合手账装饰、问候和日常记录。",
    guideLong:
      "水彩和铅笔质感的小动物、果酱罐、蝴蝶结等温暖小物。适合手账装饰、日常记录、问候卡片和留白处点缀；低饱和的暖色很耐看。",
    tags: ["水彩", "小物", "治愈", "手账", "动物"],
  },
  "fancy-stamps": {
    label: "闪亮徽章",
    short: "徽章",
    guide: "亮片徽章风的贴纸：适合点缀、夸夸和手账封面。",
    guideLong:
      "带金边和亮片的圆形徽章贴纸，写着 See You 等短句。适合手账封面、卡片点缀、夸夸和告别场景；闪粉质感很有存在感。",
    tags: ["徽章", "闪亮", "贴纸", "英文", "装饰"],
  },
  "chubby-bear": {
    label: "胖胖熊",
    short: "胖熊",
    guide: "水彩胖胖熊的日常表情：适合打招呼、撒娇和手账配图。",
    guideLong:
      "水彩笔触的胖胖熊，挥手、比心、发呆等日常动作配日文拟声。适合打招呼、撒娇、道谢和手账配图；软乎乎的气质很百搭。",
    tags: ["熊", "水彩", "可爱", "撒娇", "日文"],
  },
  "jirai-pixel": {
    label: "地雷系像素",
    short: "像素",
    guide: "像素风的日系表情：适合深夜聊天、吐槽和亚文化手账。",
    guideLong:
      "像素点阵的日系小图案，配「オフトゥンはともだち」等短句和柔和渐变底。适合深夜聊天、吐槽、亚文化手账和贴纸拼贴；复古电子感很抓眼。",
    tags: ["像素", "日系", "地雷系", "表情", "复古"],
  },
  "lace-ribbon-borders": {
    label: "蕾丝缎带边框",
    short: "蕾丝边",
    guide: "粉色蕾丝与缎带边框：适合手账页边、贺卡和封面装饰。",
    guideLong:
      "粉色蕾丝、缎带和蝴蝶结组成的长条边框。适合手账页边、贺卡、封面和分区装饰；透明底方便叠在任意纸面上。",
    tags: ["蕾丝", "缎带", "边框", "粉色", "手账"],
  },
  "music-ui-icons": {
    label: "音乐播放器UI",
    short: "播放器UI",
    guide: "黑白音乐播放器控件：适合做歌单卡、界面拼贴和装饰。",
    guideLong:
      "黑白的播放键、进度条、波形和音频图标。适合做歌单卡、音乐手账、界面拼贴和极简装饰；线条干净，当小图标也合适。",
    tags: ["音乐", "UI", "黑白", "图标", "拼贴"],
  },
  "retro-torn-paper": {
    label: "复古撕纸",
    short: "撕纸",
    guide: "复古撕纸与纸片：适合做底衬、拼贴和留白过渡。",
    guideLong:
      "边缘不规则的复古撕纸、纸片和便条底衬。适合手账拼贴、照片底衬、分区过渡和留白装饰；单色纸感方便压字。",
    tags: ["撕纸", "复古", "拼贴", "底衬", "手账"],
  },
  "jp-text-effects": {
    label: "日系字体特效",
    short: "字体特效",
    guide: "可爱日系字体样机：适合做标题、封面和海报参考。",
    guideLong:
      "粉嫩立体、描边和贴纸感的日系字体样机预览，含 Honey Bunny 等英文标题。适合手账封面、海报标题和排版参考；也可当装饰图直接使用。",
    tags: ["字体", "日系", "标题", "样机", "装饰"],
  },
  "cartoon-frames": {
    label: "卡通边框",
    short: "边框",
    guide: "粉色卡通描边框：适合框住文字、照片和手账分区。",
    guideLong:
      "粉色线条的云朵、爱心和卡通形状边框。适合框住文字、照片、待办和手账分区；透明底叠在纸面上不抢主体。",
    tags: ["边框", "卡通", "粉色", "分区", "手账"],
  },
  "ribbon-bows": {
    label: "黑粉蝴蝶结",
    short: "蝴蝶结",
    guide: "黑粉系缎带蝴蝶结：适合点缀、拼贴和封口装饰。",
    guideLong:
      "灰黑与粉色系的缎带蝴蝶结，带高光和飘带。适合手账点缀、礼物封口、拼贴和封面装饰；冷调蝴蝶结比粉色更酷一点。",
    tags: ["蝴蝶结", "缎带", "黑粉", "装饰", "拼贴"],
  },
  "french-cards": {
    label: "法式小卡片",
    short: "小卡片",
    guide: "法式复古纸卡与相框：适合留言、照片底卡和封面。",
    guideLong:
      "做旧米色纸面配蓝灰描边的法式卡片与相框。适合留言卡、照片底卡、手账封面和分区标题；复古纸张质感很温柔。",
    tags: ["法式", "卡片", "相框", "复古", "手账"],
  },
  "lace-doily": {
    label: "蕾丝钩织",
    short: "钩织",
    guide: "奶油色钩织蕾丝垫：适合做底衬、相框和复古拼贴。",
    guideLong:
      "奶油色的钩织蕾丝桌布与杯垫，带细密网格和花边。适合做照片底衬、卡片相框、复古拼贴和封面装饰；透明底方便叠放。",
    tags: ["蕾丝", "钩织", "桌布", "复古", "底衬"],
  },
};

/** 固定为导入批次日期，避免每次加载都变成「刚刚更新」 */
const CATALOG_ADDED_AT = Date.UTC(2026, 10, 28, 16);
const seqText = (seq: number) => String(seq).padStart(3, "0");

function summarize(assets: EmojiAsset[]) {
  const dimCounts = new Map<string, number>();
  const formats = new Set<string>();
  let bytes = 0;
  for (const asset of assets) {
    const dim = `${asset.width}×${asset.height}`;
    dimCounts.set(dim, (dimCounts.get(dim) ?? 0) + 1);
    formats.add(asset.format.toUpperCase());
    bytes += asset.bytes;
  }
  const dims = [...dimCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([dim]) => dim)
    .join(" / ");
  return { bytes, formats: [...formats].join(" / "), dims };
}

function buildTheme(seed: CatalogThemeSeed): EmojiTheme | null {
  const config = CONFIG[seed.slug];
  if (!config) return null;
  // 新批次显式带上入库时间；旧批次没有该字段时沿用固定时间，保持排序稳定
  const addedAt = seed.addedAt ?? CATALOG_ADDED_AT;
  const assets = seed.assets.map<EmojiAsset>((item) => ({
    id: `sakura.emoji.${seed.slug}.${seqText(item.seq)}`,
    topic: seed.slug,
    topicLabel: config.label,
    topicShort: config.short,
    topicGuide: config.guide,
    seq: item.seq,
    name: `${config.label} ${seqText(item.seq)}`,
    shortName: `${config.short} ${seqText(item.seq)}`,
    sourceFile: item.sourceFile,
    file: item.file,
    format: item.format,
    width: item.width,
    height: item.height,
    bytes: item.bytes,
    hash: item.hash,
    frames: item.frames,
    durationMs: item.durationMs,
    animated: item.format === "gif",
    tags: config.tags,
    source: "catalog",
    packId: `catalog.${seed.slug}`,
    version: "1.0",
    addedAt,
  }));
  const summary = summarize(assets);
  return {
    slug: seed.slug,
    label: config.label,
    short: config.short,
    guide: config.guide,
    guideLong: config.guideLong,
    folder: seed.folder,
    cover: seed.assets[0]?.file,
    animated: false,
    tags: config.tags,
    assets,
    count: assets.length,
    bytes: summary.bytes,
    formats: summary.formats,
    dims: summary.dims,
    source: "catalog",
    packId: `catalog.${seed.slug}`,
    version: "1.0",
    addedAt,
  };
}

let cached: EmojiTheme[] | null = null;

/** 目录项：只在素材库页面出现，不参与 `listThemes()`（画板侧栏） */
export function listCatalogThemes(): EmojiTheme[] {
  if (!cached) {
    cached = CATALOG_THEMES.map(buildTheme).filter((theme): theme is EmojiTheme => Boolean(theme));
  }
  return cached;
}

export function catalogThemeOfSlug(slug: string | null): EmojiTheme | null {
  if (!slug) return null;
  return listCatalogThemes().find((theme) => theme.slug === slug) ?? null;
}
