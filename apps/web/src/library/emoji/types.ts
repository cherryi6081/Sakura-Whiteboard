/** 表情包素材的稳定数据结构（内置与后续导入/下载共用）。 */

export type EmojiFormat = "png" | "gif" | "webp" | "jpg";

/** builtin 随应用打包；download 来自站内下载页；import 来自本地文件夹 */
export type EmojiSource = "builtin" | "download" | "import";

/** 生成清单里的原始字段；运行时再补显示名、来源路径等。 */
export type EmojiAssetSeed = {
  topic: string;
  seq: number;
  /** public 下的相对路径（仅内置主题） */
  file: string;
  sourceFile: string;
  format: EmojiFormat;
  width: number;
  height: number;
  bytes: number;
  /** sha256 内容哈希，用于去重 */
  hash: string;
  frames: number;
  durationMs: number;
};

export type EmojiAsset = {
  /** sakura.emoji.<topic>.<三位序号> */
  id: string;
  topic: string;
  topicLabel: string;
  topicShort: string;
  /** 一级卡上的短引导语 */
  topicGuide: string;
  seq: number;
  /** 完整显示名：草莓棉花糖 042 */
  name: string;
  /** 悬停名字条用的简称：草莓 042 */
  shortName: string;
  sourceFile: string;
  /** 本地导入时的原路径；内置为空 */
  sourcePath?: string;
  /** public 相对路径（内置）或 IndexedDB blob（导入/下载） */
  file?: string;
  format: EmojiFormat;
  width: number;
  height: number;
  bytes: number;
  hash: string;
  frames: number;
  durationMs: number;
  animated: boolean;
  tags: string[];
  source: EmojiSource;
  packId?: string;
  version?: string;
  addedAt?: number;
};

export type EmojiTheme = {
  slug: string;
  /** 显示名（动图主题不带后缀，卡片单独标） */
  label: string;
  /** 悬停简称前缀 */
  short: string;
  /** 一级卡短句 */
  guide: string;
  /** 二级详情的展开句 */
  guideLong: string;
  /** 原始文件夹名，用于搜索回溯 */
  folder: string;
  /** public 封面（内置）或首张缩略图 */
  cover?: string;
  animated: boolean;
  tags: string[];
  assets: EmojiAsset[];
  count: number;
  bytes: number;
  formats: string;
  dims: string;
  source: EmojiSource;
  packId?: string;
  version?: string;
  addedAt?: number;
};

/** 可下载主题包的素材种子（不含 topic，slug 由包本身决定） */
export type PackAssetSeed = Omit<EmojiAssetSeed, "topic">;

export type DownloadPackSeed = {
  slug: string;
  folder: string;
  cover: string;
  assets: PackAssetSeed[];
};

export type DownloadPack = {
  slug: string;
  label: string;
  short: string;
  guide: string;
  guideLong: string;
  folder: string;
  cover: string;
  tags: string[];
  assets: PackAssetSeed[];
  count: number;
  bytes: number;
  formats: string;
  dims: string;
  packId: string;
  version: string;
  addedAt: number;
};
