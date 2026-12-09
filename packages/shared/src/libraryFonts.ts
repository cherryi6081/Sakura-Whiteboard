/**
 * 字体素材目录：服务端白名单与客户端展示共用的唯一真源。
 *
 * 字体文件上传后由 `scripts/fonts/publish_fonts.mjs` 重写下方生成区块，
 * 手写内容请放在生成区块之外。`slug` 一旦发布不要改名，账号收藏记录与画板
 * 文本元素都按 `slug` / 数字 id 关联。
 *
 * 数字 id（`excalidrawId`）是文本元素里 `fontFamily` 实际存的值，一经分配永不
 * 复用：删条目只留空号，新条目从当前最大值继续往上加。
 */

export const LIBRARY_FONT_CATEGORIES = ["sans", "serif", "hand", "display", "mono"] as const;

/** 账号最多同时添加的字体数；前后端共用，避免上限口径漂移 */
export const MAX_LIBRARY_FONTS = 20;

export type LibraryFontCategory = (typeof LIBRARY_FONT_CATEGORIES)[number];

/** 一个可加载的字体文件；同一 family 可有多份（不同字重/字形/字符集） */
export type LibraryFontFile = {
  /** 存储里的文件名（`<chunk>-<sha256>.woff2`），服务端据此校验并拼存储 key */
  name: string;
  /** 字体文件地址，通常是站内受保护接口 */
  uri: string;
  weight?: string;
  style?: string;
  unicodeRange?: string;
  /** 该分块字节数 */
  bytes?: number;
};

/** 与 Excalidraw `FontMetadata.metrics` 对齐，用于文本换行与垂直定位 */
export type LibraryFontMetrics = {
  /** 实测来源字体存在 256 / 512 / 800 / 950 等值，不能再限定为 1000|1024|2048 */
  unitsPerEm: number;
  ascender: number;
  descender: number;
  lineHeight: number;
};

export type LibraryFont = {
  /** 稳定 slug，服务端白名单与账号收藏都用它 */
  slug: string;
  /** Excalidraw 字体数字 id（10000 起，stepper 分配，永不复用） */
  excalidrawId: number;
  /** 展示名 */
  name: string;
  /** CSS font-family / Excalidraw family 名 */
  family: string;
  category: LibraryFontCategory;
  /** 可用字重 / 字形，如 Regular、Bold */
  styles: string[];
  /** 预览文案；缺省用「Aa 樱 0123」 */
  sample?: string;
  /** 文件格式描述，如 TTF / OTF / WOFF2 */
  formats: string;
  bytes: number;
  /** 卡片预览图（站内静态资源）；缺失时回退展示字体名 */
  preview?: string;
  files: readonly LibraryFontFile[];
  metrics: LibraryFontMetrics;
  /** 可追溯来源（原文件名 / TTC face），便于日后核对授权 */
  source?: string;
  /** 源字体文件 sha256，用于跨批次去重与 slug 冲突判定 */
  sourceSha256?: string;
};

/* BEGIN GENERATED FONTS */
export const LIBRARY_FONTS: readonly LibraryFont[] = [
  {
    "slug": "fz-modtjw-cu",
    "excalidrawId": 10000,
    "name": "FZMoDTJW 摩登体",
    "family": "FZMoDTJW 摩登体",
    "category": "display",
    "styles": [
      "Bold"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 936724,
    "preview": "/font-previews/fz-modtjw-cu.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 892,
      "descender": -227,
      "lineHeight": 1.15
    },
    "source": "FZMoDTJW 摩登体\\FZMoDTJW_Cu.TTF",
    "files": [
      {
        "name": "0-9287a3d6716dc5c18c87b04ae306307a4febb86a596b00dd4021b9be8d264165.woff2",
        "uri": "/api/library/fonts/fz-modtjw-cu/files/0-9287a3d6716dc5c18c87b04ae306307a4febb86a596b00dd4021b9be8d264165.woff2",
        "bytes": 936724,
        "weight": "700",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "boyang-outi",
    "excalidrawId": 10001,
    "name": "博洋欧体",
    "family": "博洋欧体",
    "category": "serif",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1219772,
    "preview": "/font-previews/boyang-outi.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\博洋欧体.TTF",
    "files": [
      {
        "name": "0-165f675ca77b2f15110e19fa650e1e14107b9d9ceed167c605217482b8213b86.woff2",
        "uri": "/api/library/fonts/boyang-outi/files/0-165f675ca77b2f15110e19fa650e1e14107b9d9ceed167c605217482b8213b86.woff2",
        "bytes": 1219772,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "boyang-liuti",
    "excalidrawId": 10002,
    "name": "博洋柳体",
    "family": "博洋柳体",
    "category": "serif",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1337872,
    "preview": "/font-previews/boyang-liuti.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\博洋柳体.TTF",
    "files": [
      {
        "name": "0-036baab4b15b5a30b08b881f575494d98ec72e12e118dc8f086dcf577c6d4629.woff2",
        "uri": "/api/library/fonts/boyang-liuti/files/0-036baab4b15b5a30b08b881f575494d98ec72e12e118dc8f086dcf577c6d4629.woff2",
        "bytes": 1337872,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "caiyunhan-lishu",
    "excalidrawId": 10003,
    "name": "蔡云汉隶书书法字体",
    "family": "蔡云汉隶书书法字体",
    "category": "serif",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2206672,
    "preview": "/font-previews/caiyunhan-lishu.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 860,
      "descender": -289,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\蔡云汉隶书书法字体.TTF",
    "files": [
      {
        "name": "0-0210e06340f59c4fe973a9f6a55d806fd3cebed678c6f9d2058755b2866fdb52.woff2",
        "uri": "/api/library/fonts/caiyunhan-lishu/files/0-0210e06340f59c4fe973a9f6a55d806fd3cebed678c6f9d2058755b2866fdb52.woff2",
        "bytes": 51656,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-69277198024a13a1b12f56b668e3cb778bae38a273eb351f32eed37275132c37.woff2",
        "uri": "/api/library/fonts/caiyunhan-lishu/files/1-69277198024a13a1b12f56b668e3cb778bae38a273eb351f32eed37275132c37.woff2",
        "bytes": 2155016,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "hanyi-weibei",
    "excalidrawId": 10004,
    "name": "汉仪魏碑简",
    "family": "汉仪魏碑简",
    "category": "serif",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4420052,
    "preview": "/font-previews/hanyi-weibei.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪魏碑简.TTF",
    "files": [
      {
        "name": "0-a29b528b2bdfd4ec2ed4c9a3d7981179f0041e3aa968815b1fd47616322b0e54.woff2",
        "uri": "/api/library/fonts/hanyi-weibei/files/0-a29b528b2bdfd4ec2ed4c9a3d7981179f0041e3aa968815b1fd47616322b0e54.woff2",
        "bytes": 97228,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-ea9861619dbdf54c171d9ed80d50a8463b033885267e775441278b665befb609.woff2",
        "uri": "/api/library/fonts/hanyi-weibei/files/1-ea9861619dbdf54c171d9ed80d50a8463b033885267e775441278b665befb609.woff2",
        "bytes": 2056944,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-30d6663ddfd44cd08d7d7a22c09c73fbd9316bc7c7aa713a153ce26703feccca.woff2",
        "uri": "/api/library/fonts/hanyi-weibei/files/2-30d6663ddfd44cd08d7d7a22c09c73fbd9316bc7c7aa713a153ce26703feccca.woff2",
        "bytes": 2265880,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "fz-shoujinshu",
    "excalidrawId": 10005,
    "name": "方正瘦金书简体",
    "family": "方正瘦金书简体",
    "category": "serif",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1859136,
    "preview": "/font-previews/fz-shoujinshu.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 222,
      "descender": -78,
      "lineHeight": 1.172
    },
    "source": "其余512款\\其余512款\\方正瘦金书简体.TTF",
    "files": [
      {
        "name": "0-e0c480b9bbfd44f5aad9004bb8bb05e9d8ab3cfb4776999b56504482c3ec42db.woff2",
        "uri": "/api/library/fonts/fz-shoujinshu/files/0-e0c480b9bbfd44f5aad9004bb8bb05e9d8ab3cfb4776999b56504482c3ec42db.woff2",
        "bytes": 47508,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-a2c50404d811842acebed1e1bbd0e1d464dfabdad323d31f3d83df18c555042e.woff2",
        "uri": "/api/library/fonts/fz-shoujinshu/files/1-a2c50404d811842acebed1e1bbd0e1d464dfabdad323d31f3d83df18c555042e.woff2",
        "bytes": 1811628,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "fz-junpo-jiandu",
    "excalidrawId": 10006,
    "name": "方正字迹-俊坡简牍简体",
    "family": "方正字迹-俊坡简牍简体",
    "category": "serif",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2925668,
    "preview": "/font-previews/fz-junpo-jiandu.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -158,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-俊坡简牍简体.TTF",
    "files": [
      {
        "name": "0-a5da3f12e66c489dc44cbc43397809da11fe11bdd7b67c4138daac8599ab93a0.woff2",
        "uri": "/api/library/fonts/fz-junpo-jiandu/files/0-a5da3f12e66c489dc44cbc43397809da11fe11bdd7b67c4138daac8599ab93a0.woff2",
        "bytes": 44508,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-911d4b3424a2ef168ac4ac1c14191ddf3ff7cf75801e49b93756bd5440171ba8.woff2",
        "uri": "/api/library/fonts/fz-junpo-jiandu/files/1-911d4b3424a2ef168ac4ac1c14191ddf3ff7cf75801e49b93756bd5440171ba8.woff2",
        "bytes": 2881160,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "zhiyong-xingshu",
    "excalidrawId": 10007,
    "name": "智永行书字体",
    "family": "智永行书字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 496176,
    "preview": "/font-previews/zhiyong-xingshu.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\智永行书字体.ttf",
    "files": [
      {
        "name": "0-a6bde58d5e62eac88443f26a47ce90629ff0d9ad663aac873e7365c2e735941a.woff2",
        "uri": "/api/library/fonts/zhiyong-xingshu/files/0-a6bde58d5e62eac88443f26a47ce90629ff0d9ad663aac873e7365c2e735941a.woff2",
        "bytes": 496176,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "jincao",
    "excalidrawId": 10008,
    "name": "今草字体",
    "family": "今草字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1008268,
    "preview": "/font-previews/jincao.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\今草字体.TTF",
    "files": [
      {
        "name": "0-e337acb021eb80e838f374fe7d60610ac0b8ed2c93faf5691761bba685b20a9b.woff2",
        "uri": "/api/library/fonts/jincao/files/0-e337acb021eb80e838f374fe7d60610ac0b8ed2c93faf5691761bba685b20a9b.woff2",
        "bytes": 1008268,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "momo-xinjian",
    "excalidrawId": 10009,
    "name": "默陌信笺手写体",
    "family": "默陌信笺手写体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2885820,
    "preview": "/font-previews/momo-xinjian.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 800,
      "descender": -236,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\默陌信笺手写体.ttf",
    "files": [
      {
        "name": "0-35b0423bb93d55a8600f59261037cf77d4ee6d76d3310dfa94f3bbafcc7313b3.woff2",
        "uri": "/api/library/fonts/momo-xinjian/files/0-35b0423bb93d55a8600f59261037cf77d4ee6d76d3310dfa94f3bbafcc7313b3.woff2",
        "bytes": 45792,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-e5c89171b8729b22283ea28b60e52860e0c8ae4ae8ca5c790d3b58112cb70ebf.woff2",
        "uri": "/api/library/fonts/momo-xinjian/files/1-e5c89171b8729b22283ea28b60e52860e0c8ae4ae8ca5c790d3b58112cb70ebf.woff2",
        "bytes": 2840028,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "128",
    "excalidrawId": 10010,
    "name": "字魂128号-武侠缥缈体",
    "family": "字魂128号-武侠缥缈体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9035640,
    "preview": "/font-previews/128.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂128号-武侠缥缈体.ttf",
    "sourceSha256": "0e217d1ee83661cc36265fe94473707147a5221d65afa6392b51aa0b61f4eaaa",
    "files": [
      {
        "name": "0-0ac9c6ead38a605c76ff585e7446efd51cf424ed6c41539a06c87abaa4d967c9.woff2",
        "uri": "/api/library/fonts/128/files/0-0ac9c6ead38a605c76ff585e7446efd51cf424ed6c41539a06c87abaa4d967c9.woff2",
        "bytes": 57032,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-18c35c5ec4aa34bb5e0ae20fea10517d09f3984e20f2820ff26645a6e429aa81.woff2",
        "uri": "/api/library/fonts/128/files/1-18c35c5ec4aa34bb5e0ae20fea10517d09f3984e20f2820ff26645a6e429aa81.woff2",
        "bytes": 2760572,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-d3807966fe85d4c56f10237e28308ead0e793c755b61060986b1b522321ef6d2.woff2",
        "uri": "/api/library/fonts/128/files/2-d3807966fe85d4c56f10237e28308ead0e793c755b61060986b1b522321ef6d2.woff2",
        "bytes": 3291880,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80EC"
      },
      {
        "name": "3-a2aaf31745904d94a8fc2c2caf17694dc3897145a783841a7a507023a046be75.woff2",
        "uri": "/api/library/fonts/128/files/3-a2aaf31745904d94a8fc2c2caf17694dc3897145a783841a7a507023a046be75.woff2",
        "bytes": 2926156,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80ED-9FA0"
      }
    ]
  },
  {
    "slug": "136",
    "excalidrawId": 10011,
    "name": "字魂136号-云腾手书",
    "family": "字魂136号-云腾手书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4428168,
    "preview": "/font-previews/136.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 800,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字魂136号-云腾手书.ttf",
    "sourceSha256": "144592285eaef090e4575145d002d6a3099a857f158c36e42a7d59cd94684193",
    "files": [
      {
        "name": "0-c81695e943c2f423800556274f963656fb746f1ba7b3dda3bd9abb364ad73003.woff2",
        "uri": "/api/library/fonts/136/files/0-c81695e943c2f423800556274f963656fb746f1ba7b3dda3bd9abb364ad73003.woff2",
        "bytes": 85512,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-a8527bb7f9ca002291fe998b1ff48a5a582b3a2bd723542892ce3ab281d77be2.woff2",
        "uri": "/api/library/fonts/136/files/1-a8527bb7f9ca002291fe998b1ff48a5a582b3a2bd723542892ce3ab281d77be2.woff2",
        "bytes": 4342656,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "139",
    "excalidrawId": 10012,
    "name": "字魂139号-萌趣芋圆体",
    "family": "字魂139号-萌趣芋圆体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5933596,
    "preview": "/font-previews/139.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂139号-萌趣芋圆体.ttf",
    "sourceSha256": "4d089e3b7088e97a8b2088f3c9fc71841f433504746c2bf8d20cd06aca20714e",
    "files": [
      {
        "name": "0-432e41f12d5c0ec0b0c2b1e67875f055c7a756e3d67949c14ab56a7a03059498.woff2",
        "uri": "/api/library/fonts/139/files/0-432e41f12d5c0ec0b0c2b1e67875f055c7a756e3d67949c14ab56a7a03059498.woff2",
        "bytes": 24136,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-b13e61c3a7b07d8b50e33472bf7a1c54ca13335a5897bb4214e87a0b98b24921.woff2",
        "uri": "/api/library/fonts/139/files/1-b13e61c3a7b07d8b50e33472bf7a1c54ca13335a5897bb4214e87a0b98b24921.woff2",
        "bytes": 2793672,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-085e2329d95b0a1121a877620acda6fa8e76868a9301e7581b5d48a19f088833.woff2",
        "uri": "/api/library/fonts/139/files/2-085e2329d95b0a1121a877620acda6fa8e76868a9301e7581b5d48a19f088833.woff2",
        "bytes": 3115788,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "a-otf",
    "excalidrawId": 10013,
    "name": "A-OTF 勘亭流",
    "family": "A-OTF 勘亭流",
    "category": "hand",
    "styles": [
      "Bold"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1779864,
    "preview": "/font-previews/a-otf.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\A-OTF 勘亭流.otf",
    "sourceSha256": "69afce780ed72480426e348669f97b497cecdd9bb9a4e6675dcc2eb0b8c931b9",
    "files": [
      {
        "name": "0-2c61319303dbcdeec0434a540fe888996332ee70b0b08b61f5d30fe425ee5f62.woff2",
        "uri": "/api/library/fonts/a-otf/files/0-2c61319303dbcdeec0434a540fe888996332ee70b0b08b61f5d30fe425ee5f62.woff2",
        "bytes": 1779864,
        "weight": "900",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "aa",
    "excalidrawId": 10014,
    "name": "Aa丁词手书",
    "family": "Aa丁词手书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 8262440,
    "preview": "/font-previews/aa.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 937,
      "descender": -272,
      "lineHeight": 1.209
    },
    "source": "其余512款\\其余512款\\Aa丁词手书.ttf",
    "sourceSha256": "5298228f2a535104651a43d28e1345372a7c1f49d7ba3ff9019550ea30c11cba",
    "files": [
      {
        "name": "0-efefa246b1f5b64fd3efcaf90df08fa6628f4ba5e941b41ddfc4321ee851c436.woff2",
        "uri": "/api/library/fonts/aa/files/0-efefa246b1f5b64fd3efcaf90df08fa6628f4ba5e941b41ddfc4321ee851c436.woff2",
        "bytes": 155552,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-491825a99304c1ced2edbcdc28da627e37f9ec179ecd8a815c7dc232d7801f66.woff2",
        "uri": "/api/library/fonts/aa/files/1-491825a99304c1ced2edbcdc28da627e37f9ec179ecd8a815c7dc232d7801f66.woff2",
        "bytes": 1465520,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5B99"
      },
      {
        "name": "2-19c37fde3b7bc92be4c41d94b0dd670834cf2f30634942b01c06bd34708594ac.woff2",
        "uri": "/api/library/fonts/aa/files/2-19c37fde3b7bc92be4c41d94b0dd670834cf2f30634942b01c06bd34708594ac.woff2",
        "bytes": 1588956,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5B9A-6A80"
      },
      {
        "name": "3-cebfe0a6adc8ec4f0856ce74aa31808a0fda0235ebd7a99405b277f58d0e7ec6.woff2",
        "uri": "/api/library/fonts/aa/files/3-cebfe0a6adc8ec4f0856ce74aa31808a0fda0235ebd7a99405b277f58d0e7ec6.woff2",
        "bytes": 1627776,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6A84-7B4F"
      },
      {
        "name": "4-5ad01cd2f7307b07de0bd5ceed517161cfe9d1b142c271df1b37e5984a94a2fd.woff2",
        "uri": "/api/library/fonts/aa/files/4-5ad01cd2f7307b07de0bd5ceed517161cfe9d1b142c271df1b37e5984a94a2fd.woff2",
        "bytes": 1687040,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7B50-8C23"
      },
      {
        "name": "5-79866b69845a1127d4798bd885b049a4d4b4563c5425c4c89ac8b7a9f24ef0cc.woff2",
        "uri": "/api/library/fonts/aa/files/5-79866b69845a1127d4798bd885b049a4d4b4563c5425c4c89ac8b7a9f24ef0cc.woff2",
        "bytes": 1737596,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8C24-9FA0"
      }
    ]
  },
  {
    "slug": "aa-c3bef7",
    "excalidrawId": 10015,
    "name": "Aa侠笔笑书",
    "family": "Aa侠笔笑书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4246332,
    "preview": "/font-previews/aa-c3bef7.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 937,
      "descender": -272,
      "lineHeight": 1.209
    },
    "source": "其余512款\\其余512款\\Aa侠笔笑书.ttf",
    "sourceSha256": "c3bef700b56967ce235bf16844e6136c9bffdac972d2f89eba7e0f4ebea6a852",
    "files": [
      {
        "name": "0-6dc318c1530539fcbe7090e35040a61db7613ac2ec094a04c97dc23543a17ff1.woff2",
        "uri": "/api/library/fonts/aa-c3bef7/files/0-6dc318c1530539fcbe7090e35040a61db7613ac2ec094a04c97dc23543a17ff1.woff2",
        "bytes": 124044,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-9106673d38d60e7ae151f02209c072c60f5d9bbee3de8f857300c3fe158d2338.woff2",
        "uri": "/api/library/fonts/aa-c3bef7/files/1-9106673d38d60e7ae151f02209c072c60f5d9bbee3de8f857300c3fe158d2338.woff2",
        "bytes": 4122288,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "aa-49cc24",
    "excalidrawId": 10016,
    "name": "Aa后浪行楷",
    "family": "Aa后浪行楷",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5292392,
    "preview": "/font-previews/aa-49cc24.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 937,
      "descender": -272,
      "lineHeight": 1.209
    },
    "source": "其余512款\\其余512款\\Aa后浪行楷.ttf",
    "sourceSha256": "49cc24e876730b1c2fcaab413dc9da9df049ab23951aaa94b988839135ed9f8d",
    "files": [
      {
        "name": "0-b2a236b524b2b96deb896a9b33d2193ddc6de805626110a07453d20856ce8a22.woff2",
        "uri": "/api/library/fonts/aa-49cc24/files/0-b2a236b524b2b96deb896a9b33d2193ddc6de805626110a07453d20856ce8a22.woff2",
        "bytes": 108940,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-73de23ee6403d0470f333026b6331506db5bb3e8b77a19a492381df946d80a75.woff2",
        "uri": "/api/library/fonts/aa-49cc24/files/1-73de23ee6403d0470f333026b6331506db5bb3e8b77a19a492381df946d80a75.woff2",
        "bytes": 5183452,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "aa-55fb60",
    "excalidrawId": 10017,
    "name": "Aa墨癫体",
    "family": "Aa墨癫体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3208820,
    "preview": "/font-previews/aa-55fb60.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 852,
      "descender": -248,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\Aa墨癫体.ttf",
    "sourceSha256": "55fb60fbd03a3f488066fd4875701b7f2ae73c0be5becd959b6051bc10075bdc",
    "files": [
      {
        "name": "0-ee84c166197581ec026aae8cfad10255bb4008ea42238f70896247093e861bf0.woff2",
        "uri": "/api/library/fonts/aa-55fb60/files/0-ee84c166197581ec026aae8cfad10255bb4008ea42238f70896247093e861bf0.woff2",
        "bytes": 95992,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-8fe28adf697bd3259e5b4195ba2206aaffdd5e38d9b7c2c66918150cdf6e0d3c.woff2",
        "uri": "/api/library/fonts/aa-55fb60/files/1-8fe28adf697bd3259e5b4195ba2206aaffdd5e38d9b7c2c66918150cdf6e0d3c.woff2",
        "bytes": 1451580,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-5e78150e2b963e1c61ac7d2589c8813ce6a74d41569b3cee3f41a456a1173e42.woff2",
        "uri": "/api/library/fonts/aa-55fb60/files/2-5e78150e2b963e1c61ac7d2589c8813ce6a74d41569b3cee3f41a456a1173e42.woff2",
        "bytes": 1661248,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "aa-3c3d21",
    "excalidrawId": 10018,
    "name": "Aa小笼屉",
    "family": "Aa小笼屉",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2421596,
    "preview": "/font-previews/aa-3c3d21.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 937,
      "descender": -272,
      "lineHeight": 1.209
    },
    "source": "其余512款\\其余512款\\Aa小笼屉.ttf",
    "sourceSha256": "3c3d2132b81a02868ae0dbb4d0ba0d38a2e7f38c55c9bb6c3b010b48eee2178c",
    "files": [
      {
        "name": "0-0b1caad842c868b98341772830e429677ba42ecea1a8e93d4e6ff5bd0fb6de35.woff2",
        "uri": "/api/library/fonts/aa-3c3d21/files/0-0b1caad842c868b98341772830e429677ba42ecea1a8e93d4e6ff5bd0fb6de35.woff2",
        "bytes": 2421596,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "aa-0bee0b",
    "excalidrawId": 10019,
    "name": "Aa小辣椒",
    "family": "Aa小辣椒",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3106348,
    "preview": "/font-previews/aa-0bee0b.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 852,
      "descender": -248,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\Aa小辣椒.ttf",
    "sourceSha256": "0bee0b1dc5a535de5779e99443216d0e1af7cddb1ff71ec9df0e86bc1f5adf0d",
    "files": [
      {
        "name": "0-92bab1bef78b2dcf9e270a0a2aeee783a1202709f3b0b9e9a1cde6568510d686.woff2",
        "uri": "/api/library/fonts/aa-0bee0b/files/0-92bab1bef78b2dcf9e270a0a2aeee783a1202709f3b0b9e9a1cde6568510d686.woff2",
        "bytes": 85544,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-fca3f703e30a01304759bc5ef526ca3b37db0a8253516a6219c4b8c8a1b142bb.woff2",
        "uri": "/api/library/fonts/aa-0bee0b/files/1-fca3f703e30a01304759bc5ef526ca3b37db0a8253516a6219c4b8c8a1b142bb.woff2",
        "bytes": 3020804,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "aa-c26961",
    "excalidrawId": 10020,
    "name": "Aa居酒屋",
    "family": "Aa居酒屋",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 11613272,
    "preview": "/font-previews/aa-c26961.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 937,
      "descender": -272,
      "lineHeight": 1.209
    },
    "source": "其余512款\\其余512款\\Aa居酒屋.ttf",
    "sourceSha256": "c26961b8000474093e0bd2a68f5606b77e8ba02ed9bad4aadf188a9752915127",
    "files": [
      {
        "name": "0-d5d369d5dcae9890653808d893139576efd358984c25017c01dd94f740a683aa.woff2",
        "uri": "/api/library/fonts/aa-c26961/files/0-d5d369d5dcae9890653808d893139576efd358984c25017c01dd94f740a683aa.woff2",
        "bytes": 207812,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-454cfdbbdc27f07ef5396afc37db13e76f8241982c276171e0576961229ecb58.woff2",
        "uri": "/api/library/fonts/aa-c26961/files/1-454cfdbbdc27f07ef5396afc37db13e76f8241982c276171e0576961229ecb58.woff2",
        "bytes": 2067860,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5B99"
      },
      {
        "name": "2-107254b52148494841a1a9b637ace4fc99a66269d46f567d2e61b5c2e6a1c327.woff2",
        "uri": "/api/library/fonts/aa-c26961/files/2-107254b52148494841a1a9b637ace4fc99a66269d46f567d2e61b5c2e6a1c327.woff2",
        "bytes": 2109276,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5B9A-6A80"
      },
      {
        "name": "3-beb31bc6468fcf7322ee4dad339ffae4336a2959c658c3005ab070ffdfb6c24a.woff2",
        "uri": "/api/library/fonts/aa-c26961/files/3-beb31bc6468fcf7322ee4dad339ffae4336a2959c658c3005ab070ffdfb6c24a.woff2",
        "bytes": 2317972,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6A84-7B4F"
      },
      {
        "name": "4-d78cbcb088e44c79fdfa74f9e560431bb7f6a2a863fb400f5510f608f212399b.woff2",
        "uri": "/api/library/fonts/aa-c26961/files/4-d78cbcb088e44c79fdfa74f9e560431bb7f6a2a863fb400f5510f608f212399b.woff2",
        "bytes": 2403852,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7B50-8C23"
      },
      {
        "name": "5-b581cd5e17ba9ec46822498b657132eaff19bed24182c5d04990a065594ab143.woff2",
        "uri": "/api/library/fonts/aa-c26961/files/5-b581cd5e17ba9ec46822498b657132eaff19bed24182c5d04990a065594ab143.woff2",
        "bytes": 2506500,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8C24-9FA0"
      }
    ]
  },
  {
    "slug": "aa-e3322a",
    "excalidrawId": 10021,
    "name": "Aa攒劲小楷",
    "family": "Aa攒劲小楷",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3376860,
    "preview": "/font-previews/aa-e3322a.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 937,
      "descender": -272,
      "lineHeight": 1.209
    },
    "source": "其余512款\\其余512款\\Aa攒劲小楷.ttf",
    "sourceSha256": "e3322a211821ff51ccc26d98631224bcfc0ac6ed7b4ce7ed2c57be33ce04551b",
    "files": [
      {
        "name": "0-8571ca458d4200dcc81049a45e180a0983b9b8b4c35c681feab494739fa6ed44.woff2",
        "uri": "/api/library/fonts/aa-e3322a/files/0-8571ca458d4200dcc81049a45e180a0983b9b8b4c35c681feab494739fa6ed44.woff2",
        "bytes": 93292,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-15f307b991df11d4416f2fac8d242d72119fc2e50136191c9ff80137fc7ec02d.woff2",
        "uri": "/api/library/fonts/aa-e3322a/files/1-15f307b991df11d4416f2fac8d242d72119fc2e50136191c9ff80137fc7ec02d.woff2",
        "bytes": 1513136,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-adf8fa296ec7272b7308bb33fec5ec32a60aebb6a12c81eb3acc40f92dcef015.woff2",
        "uri": "/api/library/fonts/aa-e3322a/files/2-adf8fa296ec7272b7308bb33fec5ec32a60aebb6a12c81eb3acc40f92dcef015.woff2",
        "bytes": 1770432,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "aa-d87682",
    "excalidrawId": 10022,
    "name": "Aa新华墨竹体",
    "family": "Aa新华墨竹体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 7502256,
    "preview": "/font-previews/aa-d87682.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 937,
      "descender": -272,
      "lineHeight": 1.209
    },
    "source": "其余512款\\其余512款\\Aa新华墨竹体.ttf",
    "sourceSha256": "d87682ae9b8f3ee0edf424720db651ccca78db1e725327a104d49761563d4bdb",
    "files": [
      {
        "name": "0-c24b510502099926104001cfa9409ede44af281cb7b40a22e9c1e40d3607d14b.woff2",
        "uri": "/api/library/fonts/aa-d87682/files/0-c24b510502099926104001cfa9409ede44af281cb7b40a22e9c1e40d3607d14b.woff2",
        "bytes": 173140,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-1d15c7196cc884bb1b82d22863841e055e697e705d038d5351bcaf399f1bc33d.woff2",
        "uri": "/api/library/fonts/aa-d87682/files/1-1d15c7196cc884bb1b82d22863841e055e697e705d038d5351bcaf399f1bc33d.woff2",
        "bytes": 2346472,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-5bd1c7d823581489103035891b9e1a80afa94962d34a633d5e21ad2ad07247dd.woff2",
        "uri": "/api/library/fonts/aa-d87682/files/2-5bd1c7d823581489103035891b9e1a80afa94962d34a633d5e21ad2ad07247dd.woff2",
        "bytes": 2417644,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-4690dff7e8f34acf9197dc9018a5a2adbd5251f1f8d2061b2fc0f47d12ad0e21.woff2",
        "uri": "/api/library/fonts/aa-d87682/files/3-4690dff7e8f34acf9197dc9018a5a2adbd5251f1f8d2061b2fc0f47d12ad0e21.woff2",
        "bytes": 2565000,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "aa-196009",
    "excalidrawId": 10023,
    "name": "Aa方块黑",
    "family": "Aa方块黑",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 509716,
    "preview": "/font-previews/aa-196009.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1009,
      "descender": -258,
      "lineHeight": 1.267
    },
    "source": "其余512款\\其余512款\\Aa方块黑.ttf",
    "sourceSha256": "1960092898214e86ac94b3ea74e0c73ed5db26e2eb15003130a5a7c36350edef",
    "files": [
      {
        "name": "0-0f80b1bd3f9bf03cec2a57be29054b7fe5b0aa237c9bc9adafd3867f166b9715.woff2",
        "uri": "/api/library/fonts/aa-196009/files/0-0f80b1bd3f9bf03cec2a57be29054b7fe5b0aa237c9bc9adafd3867f166b9715.woff2",
        "bytes": 509716,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "aa-3db4f7",
    "excalidrawId": 10024,
    "name": "Aa日式标题体",
    "family": "Aa日式标题体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2836056,
    "preview": "/font-previews/aa-3db4f7.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 969,
      "descender": -256,
      "lineHeight": 1.225
    },
    "source": "其余512款\\其余512款\\Aa日式标题体.ttf",
    "sourceSha256": "3db4f711d5d0d3feaa431a8aa9ab2a2730c67ee0b677d53b6708ca643568813d",
    "files": [
      {
        "name": "0-f8072fd548bd19fcb4606b30f181f69ee4644b4b08840d30b84805faf461fb67.woff2",
        "uri": "/api/library/fonts/aa-3db4f7/files/0-f8072fd548bd19fcb4606b30f181f69ee4644b4b08840d30b84805faf461fb67.woff2",
        "bytes": 62292,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-d8f0b8030b8db05dfe4ff541654ab244f1d1cdc6d9bf16637a9d4a32a828fab0.woff2",
        "uri": "/api/library/fonts/aa-3db4f7/files/1-d8f0b8030b8db05dfe4ff541654ab244f1d1cdc6d9bf16637a9d4a32a828fab0.woff2",
        "bytes": 2773764,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "aa-5852de",
    "excalidrawId": 10025,
    "name": "Aa洛神花",
    "family": "Aa洛神花",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 10999892,
    "preview": "/font-previews/aa-5852de.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 937,
      "descender": -272,
      "lineHeight": 1.209
    },
    "source": "其余512款\\其余512款\\Aa洛神花.ttf",
    "sourceSha256": "5852deb1e08e3cc9ad6f9a4e04e3dc95dd6d896eac509f8cbeea4a0ca0f0477d",
    "files": [
      {
        "name": "0-d74ca46d1a8c1f7c3332a26b00f4a36fa70acc1516acde7d1aca3956f505d065.woff2",
        "uri": "/api/library/fonts/aa-5852de/files/0-d74ca46d1a8c1f7c3332a26b00f4a36fa70acc1516acde7d1aca3956f505d065.woff2",
        "bytes": 174920,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-7a30de2d9cd82f82c40ad0e3a9f27e3ede82fb0e107fd9edc7757a0ab5c50eea.woff2",
        "uri": "/api/library/fonts/aa-5852de/files/1-7a30de2d9cd82f82c40ad0e3a9f27e3ede82fb0e107fd9edc7757a0ab5c50eea.woff2",
        "bytes": 2284592,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-1bc0fa5c772b8e1860e63760d7df44ef1bd01a4f63a7aa0e8381dd474a61e939.woff2",
        "uri": "/api/library/fonts/aa-5852de/files/2-1bc0fa5c772b8e1860e63760d7df44ef1bd01a4f63a7aa0e8381dd474a61e939.woff2",
        "bytes": 2643648,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-9d8bcd05dce597400c668d04d95f49b7ea474e1f6969dd79592beb90d3b18040.woff2",
        "uri": "/api/library/fonts/aa-5852de/files/3-9d8bcd05dce597400c668d04d95f49b7ea474e1f6969dd79592beb90d3b18040.woff2",
        "bytes": 2816176,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-ebc6c26cdf783c22fba67355ce5fe308117e0a995fbdc7e368b1cce6b22f2712.woff2",
        "uri": "/api/library/fonts/aa-5852de/files/4-ebc6c26cdf783c22fba67355ce5fe308117e0a995fbdc7e368b1cce6b22f2712.woff2",
        "bytes": 3080556,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "aa-764885",
    "excalidrawId": 10026,
    "name": "Aa烈焰隶书",
    "family": "Aa烈焰隶书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 18783448,
    "preview": "/font-previews/aa-764885.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 937,
      "descender": -272,
      "lineHeight": 1.209
    },
    "source": "其余512款\\其余512款\\Aa烈焰隶书.ttf",
    "sourceSha256": "764885af77fad0ae81957129277e046071909cbbbc4f3ec2163925ad205d9821",
    "files": [
      {
        "name": "0-14fca93d2054969bef7d500bbbebf5a4e196b091d5815444f3e3a4bd0cbeff9c.woff2",
        "uri": "/api/library/fonts/aa-764885/files/0-14fca93d2054969bef7d500bbbebf5a4e196b091d5815444f3e3a4bd0cbeff9c.woff2",
        "bytes": 1055348,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-18d1127ff32c0fa764d0e88e03afc5b110ab23615b3ace31d9a5230ae370655d.woff2",
        "uri": "/api/library/fonts/aa-764885/files/1-18d1127ff32c0fa764d0e88e03afc5b110ab23615b3ace31d9a5230ae370655d.woff2",
        "bytes": 3537232,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5B99"
      },
      {
        "name": "2-4030638709d988c68b081fbce2d18268a17005409eb46b7067a8e47d4af2e04b.woff2",
        "uri": "/api/library/fonts/aa-764885/files/2-4030638709d988c68b081fbce2d18268a17005409eb46b7067a8e47d4af2e04b.woff2",
        "bytes": 3475380,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5B9A-6A80"
      },
      {
        "name": "3-903065c62a46d90294282d21d5658430e9d0251f77fae124bc8c8b1b4c14f855.woff2",
        "uri": "/api/library/fonts/aa-764885/files/3-903065c62a46d90294282d21d5658430e9d0251f77fae124bc8c8b1b4c14f855.woff2",
        "bytes": 3450600,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6A84-7B4F"
      },
      {
        "name": "4-88092c4700e6909daea07590b587ecb277ba7b69781b91fd9989ab58bcacaab2.woff2",
        "uri": "/api/library/fonts/aa-764885/files/4-88092c4700e6909daea07590b587ecb277ba7b69781b91fd9989ab58bcacaab2.woff2",
        "bytes": 3559096,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7B50-8C23"
      },
      {
        "name": "5-6c6d01d3d01b1627021202cf52a01baee6c95a45ae339cafe0d38799c497990e.woff2",
        "uri": "/api/library/fonts/aa-764885/files/5-6c6d01d3d01b1627021202cf52a01baee6c95a45ae339cafe0d38799c497990e.woff2",
        "bytes": 3705792,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8C24-9FA0"
      }
    ]
  },
  {
    "slug": "aa-8846e7",
    "excalidrawId": 10027,
    "name": "Aa破陈子",
    "family": "Aa破陈子",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 8977876,
    "preview": "/font-previews/aa-8846e7.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 937,
      "descender": -272,
      "lineHeight": 1.209
    },
    "source": "其余512款\\其余512款\\Aa破陈子.ttf",
    "sourceSha256": "8846e7ebdad886d07449db59b47a4e5cf19bea0ef368ccbf0546d22c9331bac2",
    "files": [
      {
        "name": "0-a85b50590db3796dc562672e8591d56e1cae2f67b04611eb9c921a3138fdd503.woff2",
        "uri": "/api/library/fonts/aa-8846e7/files/0-a85b50590db3796dc562672e8591d56e1cae2f67b04611eb9c921a3138fdd503.woff2",
        "bytes": 211772,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-9b5bee2822b278a1061859d206aab19be52dfb211eeb959773ca6f4ee521837a.woff2",
        "uri": "/api/library/fonts/aa-8846e7/files/1-9b5bee2822b278a1061859d206aab19be52dfb211eeb959773ca6f4ee521837a.woff2",
        "bytes": 1983672,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-15ab3c11607dc47513dc489e9bddb8ea4da68d432cee6cbfcbacf256b3941746.woff2",
        "uri": "/api/library/fonts/aa-8846e7/files/2-15ab3c11607dc47513dc489e9bddb8ea4da68d432cee6cbfcbacf256b3941746.woff2",
        "bytes": 2093572,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-bbedb53dbd75888f43fd5ce5827d700bcbc2908c18bcb88f60e1c54fc394d53d.woff2",
        "uri": "/api/library/fonts/aa-8846e7/files/3-bbedb53dbd75888f43fd5ce5827d700bcbc2908c18bcb88f60e1c54fc394d53d.woff2",
        "bytes": 2314116,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-ac1b12b668a681cf8fb6df080a03106bafdc2fbca9675ce63d78f3cece4c6183.woff2",
        "uri": "/api/library/fonts/aa-8846e7/files/4-ac1b12b668a681cf8fb6df080a03106bafdc2fbca9675ce63d78f3cece4c6183.woff2",
        "bytes": 2374744,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "aa-7e1510",
    "excalidrawId": 10028,
    "name": "Aa秋螟体",
    "family": "Aa秋螟体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2380716,
    "preview": "/font-previews/aa-7e1510.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 937,
      "descender": -272,
      "lineHeight": 1.209
    },
    "source": "其余512款\\其余512款\\Aa秋螟体.ttf",
    "sourceSha256": "7e1510fe39cdf5fc6db1e130409fc5c9b83549865f0e5771e043b1c782be6037",
    "files": [
      {
        "name": "0-052cfde7123d29e1fd6dcc11aafcc5d0d93db187bbd08d16903082ba024d4762.woff2",
        "uri": "/api/library/fonts/aa-7e1510/files/0-052cfde7123d29e1fd6dcc11aafcc5d0d93db187bbd08d16903082ba024d4762.woff2",
        "bytes": 2380716,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "aa-c7a0cf",
    "excalidrawId": 10029,
    "name": "Aa耕闲书",
    "family": "Aa耕闲书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9615536,
    "preview": "/font-previews/aa-c7a0cf.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 882,
      "descender": -309,
      "lineHeight": 1.191
    },
    "source": "其余512款\\其余512款\\Aa耕闲书.ttf",
    "sourceSha256": "c7a0cf57b0faf13fa553588b0da97a2df85af7218b5a06910e93f341d3af339a",
    "files": [
      {
        "name": "0-2fb8762013563c80fab89ff9a15d6d3524faa313de468b6803b089ef57e0bd02.woff2",
        "uri": "/api/library/fonts/aa-c7a0cf/files/0-2fb8762013563c80fab89ff9a15d6d3524faa313de468b6803b089ef57e0bd02.woff2",
        "bytes": 182380,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-9072b2053320479ef853d8269d03fb4a801025f0868ff52cd91aa7070bd064b1.woff2",
        "uri": "/api/library/fonts/aa-c7a0cf/files/1-9072b2053320479ef853d8269d03fb4a801025f0868ff52cd91aa7070bd064b1.woff2",
        "bytes": 2870220,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-091690f67f4671c75c8c8cabfa472516fb3e5769937c026e000ed4ca976455d7.woff2",
        "uri": "/api/library/fonts/aa-c7a0cf/files/2-091690f67f4671c75c8c8cabfa472516fb3e5769937c026e000ed4ca976455d7.woff2",
        "bytes": 3193624,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-687913f052f30fce2b2028a49f015d2b7d6650696e6b127f135659125fabbf5a.woff2",
        "uri": "/api/library/fonts/aa-c7a0cf/files/3-687913f052f30fce2b2028a49f015d2b7d6650696e6b127f135659125fabbf5a.woff2",
        "bytes": 3369312,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "aa-2e74be",
    "excalidrawId": 10030,
    "name": "Aa霸道楷",
    "family": "Aa霸道楷",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4550976,
    "preview": "/font-previews/aa-2e74be.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 937,
      "descender": -272,
      "lineHeight": 1.209
    },
    "source": "其余512款\\其余512款\\Aa霸道楷.ttf",
    "sourceSha256": "2e74be3bdc6e7f8218f992b499d018c9c6e7dd627602f56afae076ae6da3a43b",
    "files": [
      {
        "name": "0-e47847c0674d621a49e039ecf490988603476bb84dfc974686cc4bfacdd1e35a.woff2",
        "uri": "/api/library/fonts/aa-2e74be/files/0-e47847c0674d621a49e039ecf490988603476bb84dfc974686cc4bfacdd1e35a.woff2",
        "bytes": 109632,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-940bfe75c89d7acef3e49043ef8b805b2398c626f9465e68e2d892a4ade7a602.woff2",
        "uri": "/api/library/fonts/aa-2e74be/files/1-940bfe75c89d7acef3e49043ef8b805b2398c626f9465e68e2d892a4ade7a602.woff2",
        "bytes": 2054112,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-e033828531bfbc604d9934a96d2b2ab881c720f8315581532d74b9d2318fb5c1.woff2",
        "uri": "/api/library/fonts/aa-2e74be/files/2-e033828531bfbc604d9934a96d2b2ab881c720f8315581532d74b9d2318fb5c1.woff2",
        "bytes": 2387232,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "aa-f8bbc9",
    "excalidrawId": 10031,
    "name": "Aa马上行楷",
    "family": "Aa马上行楷",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4331268,
    "preview": "/font-previews/aa-f8bbc9.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 852,
      "descender": -248,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\Aa马上行楷.ttf",
    "sourceSha256": "f8bbc9ff938b0c4ae31eb8b42569f51237d202bcf99aa42c9d43b38e69d70d3c",
    "files": [
      {
        "name": "0-4b8183f2e329d0c7d90166ea44cb53041b46e8c39388b238ca1fd908b752f6c4.woff2",
        "uri": "/api/library/fonts/aa-f8bbc9/files/0-4b8183f2e329d0c7d90166ea44cb53041b46e8c39388b238ca1fd908b752f6c4.woff2",
        "bytes": 98092,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-a89b25d9aee78c468a5c484920085a110f8a678f622a04b7052bc3adb6730d11.woff2",
        "uri": "/api/library/fonts/aa-f8bbc9/files/1-a89b25d9aee78c468a5c484920085a110f8a678f622a04b7052bc3adb6730d11.woff2",
        "bytes": 1982928,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-9d9beb93bffe449b07b5b82b63e0dec0c89ad183d3aab223e5807853caa7afc2.woff2",
        "uri": "/api/library/fonts/aa-f8bbc9/files/2-9d9beb93bffe449b07b5b82b63e0dec0c89ad183d3aab223e5807853caa7afc2.woff2",
        "bytes": 2250248,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "aa-0f39fe",
    "excalidrawId": 10032,
    "name": "Aa魔幻天使",
    "family": "Aa魔幻天使",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2124460,
    "preview": "/font-previews/aa-0f39fe.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 969,
      "descender": -258,
      "lineHeight": 1.227
    },
    "source": "其余512款\\其余512款\\Aa魔幻天使.ttf",
    "sourceSha256": "0f39feebb7c55c3cf191dae6b166feb9e7eb2440b9c9dd090b7ef094e27d2ecd",
    "files": [
      {
        "name": "0-021171c0e9f54bfcfe2d4b9498e8537f830d3a216499134015c0d66acff10d24.woff2",
        "uri": "/api/library/fonts/aa-0f39fe/files/0-021171c0e9f54bfcfe2d4b9498e8537f830d3a216499134015c0d66acff10d24.woff2",
        "bytes": 61188,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-6bb40d568f899b453a2b591286bcaa5060075818c704aca69016ca2ad379af3d.woff2",
        "uri": "/api/library/fonts/aa-0f39fe/files/1-6bb40d568f899b453a2b591286bcaa5060075818c704aca69016ca2ad379af3d.woff2",
        "bytes": 2063272,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "aa-c2fde0",
    "excalidrawId": 10033,
    "name": "Aa鹅卵石",
    "family": "Aa鹅卵石",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2382472,
    "preview": "/font-previews/aa-c2fde0.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 882,
      "descender": -258,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\Aa鹅卵石.ttf",
    "sourceSha256": "c2fde01f8ec75482a9a779e82492a7cb6c10129d6a411494b6445b1cda416df1",
    "files": [
      {
        "name": "0-500f78982ff6e398e1c64e7ca79061d267a9388bb48cff46095f5c2a35ceaaa1.woff2",
        "uri": "/api/library/fonts/aa-c2fde0/files/0-500f78982ff6e398e1c64e7ca79061d267a9388bb48cff46095f5c2a35ceaaa1.woff2",
        "bytes": 94324,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-f7222038d5b91c9b447f95e55e66c5d5bb764cfa1a6ee5a31e864d74923c1372.woff2",
        "uri": "/api/library/fonts/aa-c2fde0/files/1-f7222038d5b91c9b447f95e55e66c5d5bb764cfa1a6ee5a31e864d74923c1372.woff2",
        "bytes": 2288148,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "hi",
    "excalidrawId": 10034,
    "name": "Hi字楷体简",
    "family": "Hi字楷体简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1213620,
    "preview": "/font-previews/hi.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 220,
      "descender": -59,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\Hi字楷体简.ttf",
    "sourceSha256": "6bf94e1546ad46ce05b924242c023e6ccf6d200cd3737818da59955416258cee",
    "files": [
      {
        "name": "0-e98fb11a938d582e366273eb5da76fd15b5ba3415c89e7e0c83304fe3248db5c.woff2",
        "uri": "/api/library/fonts/hi/files/0-e98fb11a938d582e366273eb5da76fd15b5ba3415c89e7e0c83304fe3248db5c.woff2",
        "bytes": 1213620,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "mwindyhks-bold",
    "excalidrawId": 10035,
    "name": "MWindyHKS",
    "family": "MWindyHKS",
    "category": "hand",
    "styles": [
      "Bold"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2527924,
    "preview": "/font-previews/mwindyhks-bold.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 893,
      "descender": -127,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\MWindyHKS-Bold.otf",
    "sourceSha256": "d07ca777750f954e8cf3e96176d992aa343bcc8cf0e56fc5062413cbf160f933",
    "files": [
      {
        "name": "0-0857d9ebc127ea9eee0ecafe27790b0e97db19b2dee8dae23c5dfc085e9d838f.woff2",
        "uri": "/api/library/fonts/mwindyhks-bold/files/0-0857d9ebc127ea9eee0ecafe27790b0e97db19b2dee8dae23c5dfc085e9d838f.woff2",
        "bytes": 113360,
        "weight": "700",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2018-2019,U+201C-201D,U+2026,U+2032,U+203B,U+2103,U+2116,U+2160-2169,U+2190-2193,U+221A,U+221E,U+2220,U+2225,U+2229-222B,U+222E,U+2234-2235,U+2260-2261,U+22A5,U+2460-2469,U+2474-247D,U+2500,U+2502,U+250C,U+2510,U+2514,U+2518,U+251C,U+2524,U+252C,U+2534,U+253C,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3014-3015,U+3041-3093,U+30A1-30F6,U+3105-3129,U+FF01-FF3F,U+FF41-FF5D"
      },
      {
        "name": "1-40729d809795ec1e53d0f1eece9d496116fd6a8f1dddf10e9789f6908505bac5.woff2",
        "uri": "/api/library/fonts/mwindyhks-bold/files/1-40729d809795ec1e53d0f1eece9d496116fd6a8f1dddf10e9789f6908505bac5.woff2",
        "bytes": 2414564,
        "weight": "700",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "qisi",
    "excalidrawId": 10036,
    "name": "Qisi大 大",
    "family": "Qisi大 大",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3446768,
    "preview": "/font-previews/qisi.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1390,
      "descender": -667,
      "lineHeight": 1.45
    },
    "source": "其余512款\\其余512款\\Qisi大 大.ttf",
    "sourceSha256": "670676fa224b47896ff4c60ad4554d7a8e541e0de5b720bfacdd825fd80f2f92",
    "files": [
      {
        "name": "0-1fd93ccd3f5e377254848708acf0000d1c37122e3f8e9a05f7effdc72556a928.woff2",
        "uri": "/api/library/fonts/qisi/files/0-1fd93ccd3f5e377254848708acf0000d1c37122e3f8e9a05f7effdc72556a928.woff2",
        "bytes": 99028,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-0040,U+0042-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-57c917f3ef5a65ac2311f74ac518dcd1ecb04371004f64d212b2474a66478263.woff2",
        "uri": "/api/library/fonts/qisi/files/1-57c917f3ef5a65ac2311f74ac518dcd1ecb04371004f64d212b2474a66478263.woff2",
        "bytes": 3347740,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-3de761ef6f",
    "excalidrawId": 10037,
    "name": "上首传奇书法体",
    "family": "上首传奇书法体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 10284712,
    "preview": "/font-previews/font-3de761ef6f.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\上首传奇书法体.ttf",
    "sourceSha256": "3de761ef6f0d98099badb8ee0dedba0861f248f196d935701c8109a1ca1b3ad2",
    "files": [
      {
        "name": "0-a9b14307d29eb45abfe728a2769e69278e87c0a07d3c39f4e4bbf394c4b83387.woff2",
        "uri": "/api/library/fonts/font-3de761ef6f/files/0-a9b14307d29eb45abfe728a2769e69278e87c0a07d3c39f4e4bbf394c4b83387.woff2",
        "bytes": 115100,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-bacbb5d1020de18cd6a05c98e4b6977989687b96db309c3434a332bb19ec6fa3.woff2",
        "uri": "/api/library/fonts/font-3de761ef6f/files/1-bacbb5d1020de18cd6a05c98e4b6977989687b96db309c3434a332bb19ec6fa3.woff2",
        "bytes": 3518932,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-c8f6aa60ebd7036975f13c15b51237846adc40c26325182b1e4e707420c1a886.woff2",
        "uri": "/api/library/fonts/font-3de761ef6f/files/2-c8f6aa60ebd7036975f13c15b51237846adc40c26325182b1e4e707420c1a886.woff2",
        "bytes": 3332920,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-0d2b34cb553d031a7b164f7ae078164384ab37d89f0ffcd5368a183487ec47fa.woff2",
        "uri": "/api/library/fonts/font-3de761ef6f/files/3-0d2b34cb553d031a7b164f7ae078164384ab37d89f0ffcd5368a183487ec47fa.woff2",
        "bytes": 3317760,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-e60db8a60b",
    "excalidrawId": 10038,
    "name": "上首国潮体",
    "family": "上首国潮体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3012060,
    "preview": "/font-previews/font-e60db8a60b.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -550,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\上首国潮体.ttf",
    "sourceSha256": "e60db8a60be630b2156e9470d37aa1ea52cc161cfc644b1d19a12e8b3d97b27d",
    "files": [
      {
        "name": "0-09cae66cdba781af62445cdab04eff091e1dd287b5c12118557c675f43b03500.woff2",
        "uri": "/api/library/fonts/font-e60db8a60b/files/0-09cae66cdba781af62445cdab04eff091e1dd287b5c12118557c675f43b03500.woff2",
        "bytes": 52088,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-ccc9a124f9e155280802cace43d125a643dba5d8f961f50dabe9c46f6fa3dc11.woff2",
        "uri": "/api/library/fonts/font-e60db8a60b/files/1-ccc9a124f9e155280802cace43d125a643dba5d8f961f50dabe9c46f6fa3dc11.woff2",
        "bytes": 2959972,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-39d5449f5a",
    "excalidrawId": 10039,
    "name": "上首疾风书法体",
    "family": "上首疾风书法体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 12671612,
    "preview": "/font-previews/font-39d5449f5a.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\上首疾风书法体.ttf",
    "sourceSha256": "39d5449f5a358c5e3c28910177ed78fe6300ed3b475aa6400cbf3da4f303096f",
    "files": [
      {
        "name": "0-e5221aeae2b021bd0c5cf0aab884009f38874da5f3f013d9ef9c5a5adbe80797.woff2",
        "uri": "/api/library/fonts/font-39d5449f5a/files/0-e5221aeae2b021bd0c5cf0aab884009f38874da5f3f013d9ef9c5a5adbe80797.woff2",
        "bytes": 113064,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-d7f294b6740b0f696d9a36f8a28e25d7aefabc432319d108a96600fedbfab67e.woff2",
        "uri": "/api/library/fonts/font-39d5449f5a/files/1-d7f294b6740b0f696d9a36f8a28e25d7aefabc432319d108a96600fedbfab67e.woff2",
        "bytes": 2678660,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-cf602130e6831cee3ab16c49d5a5ba7e8c9fe1b7411d0e323353154ead2045df.woff2",
        "uri": "/api/library/fonts/font-39d5449f5a/files/2-cf602130e6831cee3ab16c49d5a5ba7e8c9fe1b7411d0e323353154ead2045df.woff2",
        "bytes": 3293208,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-bae512013cc9e936e474de6d617ac2f708e966aead93d2b016dfaeb5c4ae1aef.woff2",
        "uri": "/api/library/fonts/font-39d5449f5a/files/3-bae512013cc9e936e474de6d617ac2f708e966aead93d2b016dfaeb5c4ae1aef.woff2",
        "bytes": 3089372,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-b37ce35c65dff728714cf9c7f506cf934a38a508fd8b1b11e44d770e4ff88bac.woff2",
        "uri": "/api/library/fonts/font-39d5449f5a/files/4-b37ce35c65dff728714cf9c7f506cf934a38a508fd8b1b11e44d770e4ff88bac.woff2",
        "bytes": 3497308,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "font-2ffcf2436d",
    "excalidrawId": 10040,
    "name": "上首至尊书法体",
    "family": "上首至尊书法体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 18437856,
    "preview": "/font-previews/font-2ffcf2436d.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\上首至尊书法体.ttf",
    "sourceSha256": "2ffcf2436d8d13864d43e8f09a01a148d6bd94fe513d8bde3f0f7980eaa9eab8",
    "files": [
      {
        "name": "0-791b57ceb580623f3ace581b3353c124bdb80ddf54551baeb12adbfe70170af4.woff2",
        "uri": "/api/library/fonts/font-2ffcf2436d/files/0-791b57ceb580623f3ace581b3353c124bdb80ddf54551baeb12adbfe70170af4.woff2",
        "bytes": 182332,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-eac4f2e5725152e47652f16a32cae096d7426de348b3259bdba0bf50765a2cb1.woff2",
        "uri": "/api/library/fonts/font-2ffcf2436d/files/1-eac4f2e5725152e47652f16a32cae096d7426de348b3259bdba0bf50765a2cb1.woff2",
        "bytes": 3106444,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5B99"
      },
      {
        "name": "2-96dd4252988ba92a2753b5a2bb580c9b98582708a2b9565c91b01fa7e82f6a98.woff2",
        "uri": "/api/library/fonts/font-2ffcf2436d/files/2-96dd4252988ba92a2753b5a2bb580c9b98582708a2b9565c91b01fa7e82f6a98.woff2",
        "bytes": 3568388,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5B9A-6A80"
      },
      {
        "name": "3-cce8ae8f8fd82c5b423006e38c94345f8fed46524d30744cfcc09f4d823b20f3.woff2",
        "uri": "/api/library/fonts/font-2ffcf2436d/files/3-cce8ae8f8fd82c5b423006e38c94345f8fed46524d30744cfcc09f4d823b20f3.woff2",
        "bytes": 4316772,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6A84-7B4F"
      },
      {
        "name": "4-620209f32028dc0b374d64222421914a9afae50bc94bffe7f9fa8c9f9f066fbc.woff2",
        "uri": "/api/library/fonts/font-2ffcf2436d/files/4-620209f32028dc0b374d64222421914a9afae50bc94bffe7f9fa8c9f9f066fbc.woff2",
        "bytes": 3729524,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7B50-8C23"
      },
      {
        "name": "5-3834fac769cf99121125b241fb3882f87dce3f8ded4eb11416f9c15475102f53.woff2",
        "uri": "/api/library/fonts/font-2ffcf2436d/files/5-3834fac769cf99121125b241fb3882f87dce3f8ded4eb11416f9c15475102f53.woff2",
        "bytes": 3534396,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8C24-9FA0"
      }
    ]
  },
  {
    "slug": "font-dc245bc6a6",
    "excalidrawId": 10041,
    "name": "上首锋芒体",
    "family": "上首锋芒体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 8214684,
    "preview": "/font-previews/font-dc245bc6a6.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\上首锋芒体.ttf",
    "sourceSha256": "dc245bc6a62f4b8d86b891d738068628e7109b2fd00dffd772b29335a7fb27aa",
    "files": [
      {
        "name": "0-d8159569055bcba9f810a1b2923f42b5bd5f79ca269a7012d51049ae6520b46c.woff2",
        "uri": "/api/library/fonts/font-dc245bc6a6/files/0-d8159569055bcba9f810a1b2923f42b5bd5f79ca269a7012d51049ae6520b46c.woff2",
        "bytes": 80104,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-dd2a695e2be3ad926735863268d68ed557f86a371361699b5f0f7a19ed8f0aaf.woff2",
        "uri": "/api/library/fonts/font-dc245bc6a6/files/1-dd2a695e2be3ad926735863268d68ed557f86a371361699b5f0f7a19ed8f0aaf.woff2",
        "bytes": 3705120,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-8c91afe2b779f8712ce7a076eca738517f64cef97b48e4ff172e4cb8f1bff83a.woff2",
        "uri": "/api/library/fonts/font-dc245bc6a6/files/2-8c91afe2b779f8712ce7a076eca738517f64cef97b48e4ff172e4cb8f1bff83a.woff2",
        "bytes": 4429460,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-1619974029",
    "excalidrawId": 10042,
    "name": "丛台-肖进生丛台体",
    "family": "丛台-肖进生丛台体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1718040,
    "preview": "/font-previews/font-1619974029.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 221,
      "descender": -57,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\丛台-肖进生丛台体.TTF",
    "sourceSha256": "1619974029e3a40dbff7f253db89f1c4e7b0036700912aa1f2dffdb4dc500db2",
    "files": [
      {
        "name": "0-e61acca0ae3b1787dc170a44e32cc4cb03867a4367b28a084be6d6e9e7af6ed1.woff2",
        "uri": "/api/library/fonts/font-1619974029/files/0-e61acca0ae3b1787dc170a44e32cc4cb03867a4367b28a084be6d6e9e7af6ed1.woff2",
        "bytes": 1718040,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-5be73a1a0a",
    "excalidrawId": 10043,
    "name": "丛台-范文强燕赵体",
    "family": "丛台-范文强燕赵体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1294860,
    "preview": "/font-previews/font-5be73a1a0a.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 231,
      "descender": -74,
      "lineHeight": 1.191
    },
    "source": "其余512款\\其余512款\\丛台-范文强燕赵体.TTF",
    "sourceSha256": "5be73a1a0a2e02f05e91c33306406ba7ffefb636f9d2adfb5860aa29dd78d5b1",
    "files": [
      {
        "name": "0-97b904ca075a98221e18250c48aef7c2392563beb98683339611b1af6f9d21e9.woff2",
        "uri": "/api/library/fonts/font-5be73a1a0a/files/0-97b904ca075a98221e18250c48aef7c2392563beb98683339611b1af6f9d21e9.woff2",
        "bytes": 48808,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-e297c38f1f553e5cc10dcc5f986e0e690304ab4dd45e7fcebf7ac5946ec65c4f.woff2",
        "uri": "/api/library/fonts/font-5be73a1a0a/files/1-e297c38f1f553e5cc10dcc5f986e0e690304ab4dd45e7fcebf7ac5946ec65c4f.woff2",
        "bytes": 601084,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-780b0c47eed4963d90c064b33ac0a1d664a5cbacc04aba8c88425bb876ce2963.woff2",
        "uri": "/api/library/fonts/font-5be73a1a0a/files/2-780b0c47eed4963d90c064b33ac0a1d664a5cbacc04aba8c88425bb876ce2963.woff2",
        "bytes": 644968,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-e0b32d7393",
    "excalidrawId": 10044,
    "name": "中山行书",
    "family": "中山行书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2217236,
    "preview": "/font-previews/font-e0b32d7393.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 820,
      "descender": -204,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\中山行书.TTF",
    "sourceSha256": "e0b32d7393b06bb5ec3848bd054f26b35112d41aaa7486634f06932865f1528c",
    "files": [
      {
        "name": "0-72c5d3ae301ec870231d3a14137f896c523d4f74a8b91c51772f36864f165348.woff2",
        "uri": "/api/library/fonts/font-e0b32d7393/files/0-72c5d3ae301ec870231d3a14137f896c523d4f74a8b91c51772f36864f165348.woff2",
        "bytes": 2217236,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-01f93bdae2",
    "excalidrawId": 10045,
    "name": "晨光大字",
    "family": "中文字体晨光大字",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1870792,
    "preview": "/font-previews/font-01f93bdae2.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\晨光大字.ttf",
    "sourceSha256": "01f93bdae2bfbb3a51cb36ebaec3cbf32404bdaa3b9d9ba6d79037fcbc9953bc",
    "files": [
      {
        "name": "0-1457597561e0024224a735349f80ae1237655afa28c1fa05edf34b844a4e927f.woff2",
        "uri": "/api/library/fonts/font-01f93bdae2/files/0-1457597561e0024224a735349f80ae1237655afa28c1fa05edf34b844a4e927f.woff2",
        "bytes": 1870792,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-4d56da0dab",
    "excalidrawId": 10046,
    "name": "义启小楷书",
    "family": "义启小楷书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1377840,
    "preview": "/font-previews/font-4d56da0dab.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 238,
      "descender": -63,
      "lineHeight": 1.176
    },
    "source": "其余512款\\其余512款\\义启小楷书.ttf",
    "sourceSha256": "4d56da0dab6c1cae3d7722a35aae0d7b218b471b51603f0aed823573c6f84783",
    "files": [
      {
        "name": "0-cfe2db09e072200a8c37dca72124cde772cd82fa27684dd64204ddf2d7050045.woff2",
        "uri": "/api/library/fonts/font-4d56da0dab/files/0-cfe2db09e072200a8c37dca72124cde772cd82fa27684dd64204ddf2d7050045.woff2",
        "bytes": 1377840,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-1c7ca6c941",
    "excalidrawId": 10047,
    "name": "义启魔音体",
    "family": "义启魔音体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2516564,
    "preview": "/font-previews/font-1c7ca6c941.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 220,
      "descender": -36,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\义启魔音体.ttf",
    "sourceSha256": "1c7ca6c94135c5326e5872a34dd178a863251e78728335b3e9464748b3a9e1c7",
    "files": [
      {
        "name": "0-83e17001dc3bbebf99e539a97b9e4b3c8275380b509d03916a291e9869c7cea2.woff2",
        "uri": "/api/library/fonts/font-1c7ca6c941/files/0-83e17001dc3bbebf99e539a97b9e4b3c8275380b509d03916a291e9869c7cea2.woff2",
        "bytes": 54288,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-ed77c3aa8bc1cd776d414c976e4a80a905e00310bf23f73dd1cce74b8587316a.woff2",
        "uri": "/api/library/fonts/font-1c7ca6c941/files/1-ed77c3aa8bc1cd776d414c976e4a80a905e00310bf23f73dd1cce74b8587316a.woff2",
        "bytes": 2462276,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-3f0a25a6b4",
    "excalidrawId": 10048,
    "name": "书体坊禚效锋行草体",
    "family": "书体坊禚效锋行草体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1348192,
    "preview": "/font-previews/font-3f0a25a6b4.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 275,
      "descender": -38,
      "lineHeight": 1.223
    },
    "source": "其余512款\\其余512款\\书体坊禚效锋行草体.TTF",
    "sourceSha256": "3f0a25a6b4b982aae919097eec9dfe8bce9015d19126a4ae61ee48196c2c839f",
    "files": [
      {
        "name": "0-1b07918c605f3791c356189badf13dc546d6185424c1f03cad18bb34b0a40d16.woff2",
        "uri": "/api/library/fonts/font-3f0a25a6b4/files/0-1b07918c605f3791c356189badf13dc546d6185424c1f03cad18bb34b0a40d16.woff2",
        "bytes": 1348192,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-50ef00ef64",
    "excalidrawId": 10049,
    "name": "书体坊米芾体",
    "family": "书体坊米芾体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1609652,
    "preview": "/font-previews/font-50ef00ef64.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\书体坊米芾体.TTF",
    "sourceSha256": "50ef00ef6481ade9a5edaeb46b0764bd4577817d82b37c06e59d52bba604dfa0",
    "files": [
      {
        "name": "0-379a6ae46b338dea399941730836e4afa3aff1fc9c5e82af1ff89ac1dd8382cc.woff2",
        "uri": "/api/library/fonts/font-50ef00ef64/files/0-379a6ae46b338dea399941730836e4afa3aff1fc9c5e82af1ff89ac1dd8382cc.woff2",
        "bytes": 1609652,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-1be523b592",
    "excalidrawId": 10050,
    "name": "书体坊邓小平字体",
    "family": "书体坊邓小平字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1596600,
    "preview": "/font-previews/font-1be523b592.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 920,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\书体坊邓小平字体.TTF",
    "sourceSha256": "1be523b5929ac1c8d6a444cdae7ce0fdda922b5f33719ecdc6314a73fa933c1c",
    "files": [
      {
        "name": "0-a9c7c869a7da92a31a835d7d41f7c2791f0e5f715da9783c2e7feb4b27ae1f12.woff2",
        "uri": "/api/library/fonts/font-1be523b592/files/0-a9c7c869a7da92a31a835d7d41f7c2791f0e5f715da9783c2e7feb4b27ae1f12.woff2",
        "bytes": 1596600,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-f047176cdc",
    "excalidrawId": 10051,
    "name": "书体坊郭沫若字体",
    "family": "书体坊郭沫若字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "春 风 得 意 花 好 月 圆",
    "formats": "WOFF2",
    "bytes": 2627180,
    "preview": "/font-previews/font-f047176cdc.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 232,
      "descender": -73,
      "lineHeight": 1.191
    },
    "source": "其余512款\\其余512款\\书体坊郭沫若字体.TTF",
    "sourceSha256": "f047176cdcc835438762eab665d20a555bc66f20876d3679e993703e47b7c3d7",
    "files": [
      {
        "name": "0-e3a3e9e41f7aa4c00678a569e7969e116bd9daaf1b946dd53ccd03c20dd009e6.woff2",
        "uri": "/api/library/fonts/font-f047176cdc/files/0-e3a3e9e41f7aa4c00678a569e7969e116bd9daaf1b946dd53ccd03c20dd009e6.woff2",
        "bytes": 47980,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-a0deeb0e97a6dca4766ca7cc377ec0f9e90130b95259cf8cf1366ba55da8ac2e.woff2",
        "uri": "/api/library/fonts/font-f047176cdc/files/1-a0deeb0e97a6dca4766ca7cc377ec0f9e90130b95259cf8cf1366ba55da8ac2e.woff2",
        "bytes": 2579200,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-f3d660e262",
    "excalidrawId": 10052,
    "name": "书体坊颜体",
    "family": "书体坊颜体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2021992,
    "preview": "/font-previews/font-f3d660e262.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 220,
      "descender": -36,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\书体坊颜体.TTF",
    "sourceSha256": "f3d660e26241ea5f2c86f679ccf77dba2cb3d3cba85090d22d1519031fe5efb1",
    "files": [
      {
        "name": "0-0f104e0a710dd3fab05e16bb114f3b6e74639bbcf38f8fa6ca03497606449a36.woff2",
        "uri": "/api/library/fonts/font-f3d660e262/files/0-0f104e0a710dd3fab05e16bb114f3b6e74639bbcf38f8fa6ca03497606449a36.woff2",
        "bytes": 37792,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-705489b10429effbb866b56845aaefdf4d8198dab6cc6356fdc03b66b7cfe675.woff2",
        "uri": "/api/library/fonts/font-f3d660e262/files/1-705489b10429effbb866b56845aaefdf4d8198dab6cc6356fdc03b66b7cfe675.woff2",
        "bytes": 1984200,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-ba2b309746",
    "excalidrawId": 10053,
    "name": "二字元煜臣拙宋",
    "family": "二字元煜臣拙宋",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3923468,
    "preview": "/font-previews/font-ba2b309746.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\二字元煜臣拙宋.ttf",
    "sourceSha256": "ba2b309746784e145c6c50255f90a8350f1df482a0a86c9356b6bcdd860f038b",
    "files": [
      {
        "name": "0-f7400fc9c004fbbdfbad2f6c303101bb363d96fb0ca467b245ed5d520f5b58a2.woff2",
        "uri": "/api/library/fonts/font-ba2b309746/files/0-f7400fc9c004fbbdfbad2f6c303101bb363d96fb0ca467b245ed5d520f5b58a2.woff2",
        "bytes": 139756,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-0a9db055d4598f1328d2339834788603e90c01b712b89482e3c941dd66358dc8.woff2",
        "uri": "/api/library/fonts/font-ba2b309746/files/1-0a9db055d4598f1328d2339834788603e90c01b712b89482e3c941dd66358dc8.woff2",
        "bytes": 3783712,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-9ce6dd0711",
    "excalidrawId": 10054,
    "name": "于右任草书",
    "family": "于右任草书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1195972,
    "preview": "/font-previews/font-9ce6dd0711.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 256,
      "descender": -26,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\于右任草书.ttf",
    "sourceSha256": "9ce6dd0711e9137711787f71b9e23a521e2560197458bd7fe53627808f74cc53",
    "files": [
      {
        "name": "0-a0417c8b8b44bda61b80781e585badc62819ecd79246666db365fc3395ef25b0.woff2",
        "uri": "/api/library/fonts/font-9ce6dd0711/files/0-a0417c8b8b44bda61b80781e585badc62819ecd79246666db365fc3395ef25b0.woff2",
        "bytes": 41236,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-c891ed5185402280286114183221c435687517b7130be1ef532437de387b6d55.woff2",
        "uri": "/api/library/fonts/font-9ce6dd0711/files/1-c891ed5185402280286114183221c435687517b7130be1ef532437de387b6d55.woff2",
        "bytes": 1154736,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-7083660946",
    "excalidrawId": 10055,
    "name": "今昔豪龙",
    "family": "今昔豪龙",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3576744,
    "preview": "/font-previews/font-7083660946.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 800,
      "descender": -201,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\今昔豪龙.otf",
    "sourceSha256": "70836609464cfca893deea5679a2897b25dee69f01e44adc7279435a86053384",
    "files": [
      {
        "name": "0-215b45f63667d58adb26e67187337e1ae05a591924307d9f0c0646d1a89aec14.woff2",
        "uri": "/api/library/fonts/font-7083660946/files/0-215b45f63667d58adb26e67187337e1ae05a591924307d9f0c0646d1a89aec14.woff2",
        "bytes": 140124,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A7-00A8,U+00B0-00B1,U+00D7,U+00F7,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2015,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-2169,U+2190-2193,U+2208,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2235,U+223D,U+2260-2261,U+22A5,U+2312,U+2460-2469,U+2500-2503,U+250C,U+250F-2510,U+2513-2514,U+2517-2518,U+251B-251D,U+2520,U+2523-2525,U+2528,U+252B-252C,U+252F-2530,U+2533-2534,U+2537-2538,U+253B-253C,U+253F,U+2542,U+254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3005,U+3008-3011,U+3013-3015,U+3041-3093,U+30A1-30F6,U+30FB,U+FF01,U+FF03-FF06,U+FF08-FF0F,U+FF11-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-57f448fe0415bd0d36df71352dcc5dcda5da8b671ad6173de434501d0024df3e.woff2",
        "uri": "/api/library/fonts/font-7083660946/files/1-57f448fe0415bd0d36df71352dcc5dcda5da8b671ad6173de434501d0024df3e.woff2",
        "bytes": 1624264,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6B8D"
      },
      {
        "name": "2-f4e9bcfd887549b300407af8fee3e3e9f82997a35c20fb389780cd2464d52c1c.woff2",
        "uri": "/api/library/fonts/font-7083660946/files/2-f4e9bcfd887549b300407af8fee3e3e9f82997a35c20fb389780cd2464d52c1c.woff2",
        "bytes": 1812356,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6B96-9FA0"
      }
    ]
  },
  {
    "slug": "font-29fc5af56d",
    "excalidrawId": 10056,
    "name": "仓耳涂鸦体",
    "family": "仓耳涂鸦体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5863932,
    "preview": "/font-previews/font-29fc5af56d.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 984,
      "descender": -269,
      "lineHeight": 1.253
    },
    "source": "其余512款\\其余512款\\仓耳涂鸦体.ttf",
    "sourceSha256": "29fc5af56df7df11439de86f84e6ee0a137d2ac3f8e1aea81ee0c50b5043e404",
    "files": [
      {
        "name": "0-3fefc4ad268bbf53988d2bca713307621d7139b5bfdb3bd1064b06385b9e5ab8.woff2",
        "uri": "/api/library/fonts/font-29fc5af56d/files/0-3fefc4ad268bbf53988d2bca713307621d7139b5bfdb3bd1064b06385b9e5ab8.woff2",
        "bytes": 225944,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-c50fdcfd08a455722623bc4bcd943b27473992e4847b6c2d18a1850426ad76ce.woff2",
        "uri": "/api/library/fonts/font-29fc5af56d/files/1-c50fdcfd08a455722623bc4bcd943b27473992e4847b6c2d18a1850426ad76ce.woff2",
        "bytes": 2586008,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-58d2dac5f49fd1f3ed31fce4803743fbf356bc7419c3340a21e321c88e22ddfe.woff2",
        "uri": "/api/library/fonts/font-29fc5af56d/files/2-58d2dac5f49fd1f3ed31fce4803743fbf356bc7419c3340a21e321c88e22ddfe.woff2",
        "bytes": 3051980,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-b27abefcab",
    "excalidrawId": 10057,
    "name": "仪凤写经体",
    "family": "仪凤写经体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "A a 0 1 2 3",
    "formats": "WOFF2",
    "bytes": 258276,
    "preview": "/font-previews/font-b27abefcab.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\仪凤写经体.otf",
    "sourceSha256": "b27abefcab801736e256ff56ab097418406d9d4dd688db6dc087aaf15e3c45fb",
    "files": [
      {
        "name": "0-2ecec897879e9a0b8611328fe782be0ab9e9012358db305a1798db2c9a4b6ee2.woff2",
        "uri": "/api/library/fonts/font-b27abefcab/files/0-2ecec897879e9a0b8611328fe782be0ab9e9012358db305a1798db2c9a4b6ee2.woff2",
        "bytes": 258276,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-2bd9b5a940",
    "excalidrawId": 10058,
    "name": "凤仪煞笔体",
    "family": "凤仪煞笔体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 831116,
    "preview": "/font-previews/font-2bd9b5a940.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 220,
      "descender": -36,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\凤仪煞笔体.TTF",
    "sourceSha256": "2bd9b5a940a9cda06188e432e0f8d395209d94b88019a76d2de5afcc1240762f",
    "files": [
      {
        "name": "0-c9dba4de447c11c48867d11d5f942733d37324f6dd96cb0a4b1fb3cefb18a72b.woff2",
        "uri": "/api/library/fonts/font-2bd9b5a940/files/0-c9dba4de447c11c48867d11d5f942733d37324f6dd96cb0a4b1fb3cefb18a72b.woff2",
        "bytes": 831116,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-368cac5c0a",
    "excalidrawId": 10059,
    "name": "刘德华字体叶根友仿版",
    "family": "刘德华字体叶根友仿版",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1172544,
    "preview": "/font-previews/font-368cac5c0a.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\刘德华字体叶根友仿版.ttf",
    "sourceSha256": "368cac5c0a2b40ff5a25b3cd509ee6e57457e66ecc91913cd3d603b9174309fe",
    "files": [
      {
        "name": "0-d2a438844e2beaff734936feeb499d65d01eaec9f82a03d53d71568bec8caf93.woff2",
        "uri": "/api/library/fonts/font-368cac5c0a/files/0-d2a438844e2beaff734936feeb499d65d01eaec9f82a03d53d71568bec8caf93.woff2",
        "bytes": 1172544,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-60817d2e77",
    "excalidrawId": 10060,
    "name": "刘梦吟书法行楷简体",
    "family": "刘梦吟书法行楷简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3229592,
    "preview": "/font-previews/font-60817d2e77.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 800,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\刘梦吟书法行楷简体.TTF",
    "sourceSha256": "60817d2e77b549a2c81e3cfd153305a3890911c3d5c11c0c6d9a16eb4ca185b9",
    "files": [
      {
        "name": "0-bcd12bdeb298b9a78569bacd792582d072b1081bae487a2125dc0e7e63c7544a.woff2",
        "uri": "/api/library/fonts/font-60817d2e77/files/0-bcd12bdeb298b9a78569bacd792582d072b1081bae487a2125dc0e7e63c7544a.woff2",
        "bytes": 62356,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-0023,U+0025-007E,U+00A8,U+00B7,U+00D7,U+00E0,U+00E8,U+00EA,U+00EC,U+00F2,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01,U+FF0C,U+FF1A,U+FF1F"
      },
      {
        "name": "1-e6f18bcc2dc382db06207acc90e16e830ac85f627a9892d3758e1cf97eb7f261.woff2",
        "uri": "/api/library/fonts/font-60817d2e77/files/1-e6f18bcc2dc382db06207acc90e16e830ac85f627a9892d3758e1cf97eb7f261.woff2",
        "bytes": 3167236,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-c90833f2d8",
    "excalidrawId": 10061,
    "name": "励手书昊仔简繁",
    "family": "励手书昊仔简繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4651332,
    "preview": "/font-previews/font-c90833f2d8.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\励手书昊仔简繁.ttf",
    "sourceSha256": "c90833f2d833c5f30231d7636288f689d6f21d5f20486f96e37f55c846fe80d5",
    "files": [
      {
        "name": "0-1e2b789d4ea0c88409dd10ab89d2363386866aa1f2c3547205d54939a13b06c0.woff2",
        "uri": "/api/library/fonts/font-c90833f2d8/files/0-1e2b789d4ea0c88409dd10ab89d2363386866aa1f2c3547205d54939a13b06c0.woff2",
        "bytes": 231852,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-26e4a2bb26696eab02ee5a82051ebf833090b6c068c7d634a98200411055f04d.woff2",
        "uri": "/api/library/fonts/font-c90833f2d8/files/1-26e4a2bb26696eab02ee5a82051ebf833090b6c068c7d634a98200411055f04d.woff2",
        "bytes": 2083648,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-f44e63567616274f1357f865ee6c7ae6a157a9627a84852b4d6bcd2b61d0e7a8.woff2",
        "uri": "/api/library/fonts/font-c90833f2d8/files/2-f44e63567616274f1357f865ee6c7ae6a157a9627a84852b4d6bcd2b61d0e7a8.woff2",
        "bytes": 2335832,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-e7a73b0d72",
    "excalidrawId": 10062,
    "name": "北方行书",
    "family": "北方行书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2217168,
    "preview": "/font-previews/font-e7a73b0d72.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 820,
      "descender": -204,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\北方行书.TTF",
    "sourceSha256": "e7a73b0d72b0f7a18144c9e0cf3f1a3db0b26bd093e5549f924f295e112e1dc5",
    "files": [
      {
        "name": "0-d3e681c1aaf0e4ec191240aa2877bd5308a01c94579dcf69db14f29eea837a49.woff2",
        "uri": "/api/library/fonts/font-e7a73b0d72/files/0-d3e681c1aaf0e4ec191240aa2877bd5308a01c94579dcf69db14f29eea837a49.woff2",
        "bytes": 2217168,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-4164ad68f4",
    "excalidrawId": 10063,
    "name": "华康墨墨体",
    "family": "华康墨墨体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1208792,
    "preview": "/font-previews/font-4164ad68f4.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 820,
      "descender": -204,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\华康墨墨体.ttf",
    "sourceSha256": "4164ad68f4aacf234f9fab870145e4da909bbc4c915687f73e853cd15827e1d1",
    "files": [
      {
        "name": "0-f47026993cc8dff534960fe78d94564031a7539b77ffa7c835bc02ef4d7b3cb2.woff2",
        "uri": "/api/library/fonts/font-4164ad68f4/files/0-f47026993cc8dff534960fe78d94564031a7539b77ffa7c835bc02ef4d7b3cb2.woff2",
        "bytes": 76736,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2032-2033,U+203B,U+2103,U+2116,U+2160-2169,U+2190-2193,U+221A,U+221E,U+2220,U+2225,U+2229-222B,U+222E,U+2234-2235,U+2260-2261,U+2299,U+22A5,U+2460-2469,U+2474-247D,U+2500-2502,U+250C,U+2510,U+2514,U+2518,U+251C-251D,U+2524-2525,U+252C,U+2534,U+253C,U+253F,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3014-3015,U+3041-3093,U+30A1-30F6,U+30FB,U+3105-3129,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-4a718b5a5aa37b30d48edec282e14570d8bf3632b699a52d969f3e70d344f0cd.woff2",
        "uri": "/api/library/fonts/font-4164ad68f4/files/1-4a718b5a5aa37b30d48edec282e14570d8bf3632b699a52d969f3e70d344f0cd.woff2",
        "bytes": 1132056,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-81460722cd",
    "excalidrawId": 10064,
    "name": "华康浪漫雪 1",
    "family": "华康浪漫雪 1",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 615720,
    "preview": "/font-previews/font-81460722cd.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\华康浪漫雪.ttc",
    "sourceSha256": "81460722cd96715c0ea0c37349756d0a64c8b8314cae792d68a2f9d3a7cb8eda",
    "files": [
      {
        "name": "0-a39efee790e4b83f3d58beae5dcdfa24fe92a7e1feff910ea3e8af8a8fb27d19.woff2",
        "uri": "/api/library/fonts/font-81460722cd/files/0-a39efee790e4b83f3d58beae5dcdfa24fe92a7e1feff910ea3e8af8a8fb27d19.woff2",
        "bytes": 615720,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-81460722cd-2",
    "excalidrawId": 10065,
    "name": "华康浪漫雪 2",
    "family": "华康浪漫雪 2",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 615228,
    "preview": "/font-previews/font-81460722cd-2.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\华康浪漫雪.ttc#1",
    "sourceSha256": "81460722cd96715c0ea0c37349756d0a64c8b8314cae792d68a2f9d3a7cb8eda",
    "files": [
      {
        "name": "0-5bf145a58f969c4cd0fd997b8553ea43e91276b3df7ec28f61a230e42cb8b43f.woff2",
        "uri": "/api/library/fonts/font-81460722cd-2/files/0-5bf145a58f969c4cd0fd997b8553ea43e91276b3df7ec28f61a230e42cb8b43f.woff2",
        "bytes": 615228,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-e41ac89971",
    "excalidrawId": 10066,
    "name": "南构李梅英燕体",
    "family": "南构李梅英燕体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2467188,
    "preview": "/font-previews/font-e41ac89971.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 920,
      "descender": -311,
      "lineHeight": 1.231
    },
    "source": "其余512款\\其余512款\\南构李梅英燕体.ttf",
    "sourceSha256": "e41ac8997194027b6098efe003ff2b8b200a8ddc1bec4380f8eb34273806dcff",
    "files": [
      {
        "name": "0-5e2d8d12ec2acaac58c64adfe794753ff5b764a3164e689328cb094e81f24ce1.woff2",
        "uri": "/api/library/fonts/font-e41ac89971/files/0-5e2d8d12ec2acaac58c64adfe794753ff5b764a3164e689328cb094e81f24ce1.woff2",
        "bytes": 2467188,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-129ae9f372",
    "excalidrawId": 10067,
    "name": "南构王晓龙榜行",
    "family": "南构王晓龙榜行",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2850624,
    "preview": "/font-previews/font-129ae9f372.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 920,
      "descender": -311,
      "lineHeight": 1.231
    },
    "source": "其余512款\\其余512款\\南构王晓龙榜行.ttf",
    "sourceSha256": "129ae9f372ef6921a62b9f7622d0c66b39f0d5200547282c6b0690055552fa0b",
    "files": [
      {
        "name": "0-32eb65403b7741c949f8a1bb2a6a6bd7b19029c0398542e6f9a216f704fea825.woff2",
        "uri": "/api/library/fonts/font-129ae9f372/files/0-32eb65403b7741c949f8a1bb2a6a6bd7b19029c0398542e6f9a216f704fea825.woff2",
        "bytes": 2850624,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-fc1aa08edf",
    "excalidrawId": 10068,
    "name": "博洋草体一",
    "family": "博洋草体一",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1065152,
    "preview": "/font-previews/font-fc1aa08edf.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\博洋草体一.TTF",
    "sourceSha256": "fc1aa08edf3749215659590231688e9e57008a3b6b997727d42e1e15c58303c1",
    "files": [
      {
        "name": "0-5fe7ea4de8093b5872b60a02a19d13114a8827214d361346d17d9a69bd2f604a.woff2",
        "uri": "/api/library/fonts/font-fc1aa08edf/files/0-5fe7ea4de8093b5872b60a02a19d13114a8827214d361346d17d9a69bd2f604a.woff2",
        "bytes": 1065152,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-fb1d14daf2",
    "excalidrawId": 10069,
    "name": "印品赤壁赋体",
    "family": "印品赤壁赋体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1880948,
    "preview": "/font-previews/font-fb1d14daf2.webp",
    "metrics": {
      "unitsPerEm": 512,
      "ascender": 476,
      "descender": -126,
      "lineHeight": 1.176
    },
    "source": "其余512款\\其余512款\\印品赤壁赋体.ttf",
    "sourceSha256": "fb1d14daf2aabe7d6061bcae01b8793f1469b88d683850e0a09f89a216d324f2",
    "files": [
      {
        "name": "0-64126ab591dbf0c317c526cdba386866867f4a644efff0b2e8a30b433d06b5a6.woff2",
        "uri": "/api/library/fonts/font-fb1d14daf2/files/0-64126ab591dbf0c317c526cdba386866867f4a644efff0b2e8a30b433d06b5a6.woff2",
        "bytes": 1880948,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-fe18782d5e",
    "excalidrawId": 10070,
    "name": "即墨体",
    "family": "即墨体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3906784,
    "preview": "/font-previews/font-fe18782d5e.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 907,
      "descender": -281,
      "lineHeight": 1.188
    },
    "source": "其余512款\\其余512款\\即墨体.TTF",
    "sourceSha256": "fe18782d5ea6c7b2e5a458d07995e551e82f2b3b4112890c5d6eaaeb36c723d4",
    "files": [
      {
        "name": "0-e3f628951256dc4a6cf716b4efc773ba534e293744085488274f1f1e407b82a8.woff2",
        "uri": "/api/library/fonts/font-fe18782d5e/files/0-e3f628951256dc4a6cf716b4efc773ba534e293744085488274f1f1e407b82a8.woff2",
        "bytes": 65404,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-beb8f7d22189dd7f56c9cea3a5866f592cea391c8a9c2d783e709a60f2867647.woff2",
        "uri": "/api/library/fonts/font-fe18782d5e/files/1-beb8f7d22189dd7f56c9cea3a5866f592cea391c8a9c2d783e709a60f2867647.woff2",
        "bytes": 3841380,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-ca1ef63953",
    "excalidrawId": 10071,
    "name": "叶根友刀锋黑草",
    "family": "叶根友刀锋黑草",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1854588,
    "preview": "/font-previews/font-ca1ef63953.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\叶根友刀锋黑草.ttf",
    "sourceSha256": "ca1ef63953d3c897bfc1f3856eb95eb59944458aaf2cf3fad5fe150e75e8e121",
    "files": [
      {
        "name": "0-e85f2694dd47266bf03020a42251cabb4900fcaee339294aa3eab29aef4d62d7.woff2",
        "uri": "/api/library/fonts/font-ca1ef63953/files/0-e85f2694dd47266bf03020a42251cabb4900fcaee339294aa3eab29aef4d62d7.woff2",
        "bytes": 1854588,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-3206e7eede",
    "excalidrawId": 10072,
    "name": "叶根友毛笔特色简体",
    "family": "叶根友毛笔特色简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1072584,
    "preview": "/font-previews/font-3206e7eede.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\叶根友毛笔特色简体.ttf",
    "sourceSha256": "3206e7eede7882d55a45c6581ae00ea4bd6d43c5b7e444ed9667b324c9311ec5",
    "files": [
      {
        "name": "0-06ea6d34e7bf811a2ec78dd765b7075781237925a6b7d5b3004019007e88f3d2.woff2",
        "uri": "/api/library/fonts/font-3206e7eede/files/0-06ea6d34e7bf811a2ec78dd765b7075781237925a6b7d5b3004019007e88f3d2.woff2",
        "bytes": 1072584,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-a3c55c052f",
    "excalidrawId": 10073,
    "name": "叶根友毛笔行书修正版",
    "family": "叶根友毛笔行书修正版",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 963852,
    "preview": "/font-previews/font-a3c55c052f.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\叶根友毛笔行书修正版.ttf",
    "sourceSha256": "a3c55c052fb41c5a286589cab2ac256568a9364b2b62f94a90f50e3d6b1fc683",
    "files": [
      {
        "name": "0-6dc463825b46cc12d84a46859adcab4bd1affc33ae6bb2822c317efc96bfc4bb.woff2",
        "uri": "/api/library/fonts/font-a3c55c052f/files/0-6dc463825b46cc12d84a46859adcab4bd1affc33ae6bb2822c317efc96bfc4bb.woff2",
        "bytes": 963852,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-91bbff750d",
    "excalidrawId": 10074,
    "name": "叶根友特楷简体",
    "family": "叶根友特楷简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1431104,
    "preview": "/font-previews/font-91bbff750d.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\叶根友特楷简体.ttf",
    "sourceSha256": "91bbff750d51396996999e76be792304643561c5c4ff4c7df131a6bcaccd3372",
    "files": [
      {
        "name": "0-8337f9fb36b5657546b7f8205c47399ab671c7bce13ce90ec5dc5de674fa24e8.woff2",
        "uri": "/api/library/fonts/font-91bbff750d/files/0-8337f9fb36b5657546b7f8205c47399ab671c7bce13ce90ec5dc5de674fa24e8.woff2",
        "bytes": 1431104,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-8631f2c518",
    "excalidrawId": 10075,
    "name": "叶根友神工体",
    "family": "叶根友神工体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 921828,
    "preview": "/font-previews/font-8631f2c518.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\叶根友神工体.ttf",
    "sourceSha256": "8631f2c518bd93667356ed37b7f045bd5b40d574b97dd4a586db649863d3f617",
    "files": [
      {
        "name": "0-03724547ba3dd9cc256bdfa68444996b1aa12893879ca1fdbbd6d17dd58c072e.woff2",
        "uri": "/api/library/fonts/font-8631f2c518/files/0-03724547ba3dd9cc256bdfa68444996b1aa12893879ca1fdbbd6d17dd58c072e.woff2",
        "bytes": 921828,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-0ade802aba",
    "excalidrawId": 10076,
    "name": "叶根友童体简",
    "family": "叶根友童体简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1425140,
    "preview": "/font-previews/font-0ade802aba.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\叶根友童体简.ttf",
    "sourceSha256": "0ade802abacf58323e17f2ed45fb4795d7de5641e6e539e663cc3f43b8c52b55",
    "files": [
      {
        "name": "0-e1f3867080f23bb5a082f6ca7210d9872dd7576ee8f84aab214ca698397a64e5.woff2",
        "uri": "/api/library/fonts/font-0ade802aba/files/0-e1f3867080f23bb5a082f6ca7210d9872dd7576ee8f84aab214ca698397a64e5.woff2",
        "bytes": 1425140,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-7bfdf2a13b",
    "excalidrawId": 10077,
    "name": "叶根友蚕燕隶书",
    "family": "叶根友蚕燕隶书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 992144,
    "preview": "/font-previews/font-7bfdf2a13b.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\叶根友蚕燕隶书.ttf",
    "sourceSha256": "7bfdf2a13b3408e11fc7720ef4da3fe7db7374b8a8a879b2f03688e762a22824",
    "files": [
      {
        "name": "0-cb2c8463b3d02c322f0c4c73d0d531a3a7032630409d95c1d6cbb308793f44fb.woff2",
        "uri": "/api/library/fonts/font-7bfdf2a13b/files/0-cb2c8463b3d02c322f0c4c73d0d531a3a7032630409d95c1d6cbb308793f44fb.woff2",
        "bytes": 992144,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-fb1df392a4",
    "excalidrawId": 10078,
    "name": "叶根友行书繁",
    "family": "叶根友行书繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1131556,
    "preview": "/font-previews/font-fb1df392a4.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\叶根友行书繁.ttf",
    "sourceSha256": "fb1df392a4e790a980bfdffef0bacaa9b141bfd04edff423eed7a868d3613d40",
    "files": [
      {
        "name": "0-97aeb4d95927fb69b22687e70897e8ec813a3ac4f93c490f895e53c744a41598.woff2",
        "uri": "/api/library/fonts/font-fb1df392a4/files/0-97aeb4d95927fb69b22687e70897e8ec813a3ac4f93c490f895e53c744a41598.woff2",
        "bytes": 1131556,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-2330328142",
    "excalidrawId": 10079,
    "name": "叶根友风帆简体",
    "family": "叶根友风帆简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 956628,
    "preview": "/font-previews/font-2330328142.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\叶根友风帆简体.ttf",
    "sourceSha256": "233032814223cc5f823486706e879d65425fffbaa5f5c26412a49b48a87c573d",
    "files": [
      {
        "name": "0-d58ae944c643cba911cc88eb7d266c4829449588cd6021877477b0b4db3f35f6.woff2",
        "uri": "/api/library/fonts/font-2330328142/files/0-d58ae944c643cba911cc88eb7d266c4829449588cd6021877477b0b4db3f35f6.woff2",
        "bytes": 956628,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-cf476b10cb",
    "excalidrawId": 10080,
    "name": "叶根友飘然劲草繁",
    "family": "叶根友飘然劲草繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1539632,
    "preview": "/font-previews/font-cf476b10cb.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\叶根友飘然劲草繁.ttf",
    "sourceSha256": "cf476b10cbe96ca94f64de4d095c8b800c870936e331092c8ebd5441d76be8e7",
    "files": [
      {
        "name": "0-9f9296b7a3618aac1c7f319e68bdb62e92e775b213bdbb55bea519dbd8749360.woff2",
        "uri": "/api/library/fonts/font-cf476b10cb/files/0-9f9296b7a3618aac1c7f319e68bdb62e92e775b213bdbb55bea519dbd8749360.woff2",
        "bytes": 1539632,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-2eb6d64945",
    "excalidrawId": 10081,
    "name": "名列前茅",
    "family": "名列前茅",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1413192,
    "preview": "/font-previews/font-2eb6d64945.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 238,
      "descender": -63,
      "lineHeight": 1.176
    },
    "source": "其余512款\\其余512款\\名列前茅.ttf",
    "sourceSha256": "2eb6d64945b386e08c7a0cad003c47302334692205526bdd26cd599a8bc497fd",
    "files": [
      {
        "name": "0-404b04bd7fe63f916d3b85639aea427c4a000b7d8701962265f31ec5c4c76bfe.woff2",
        "uri": "/api/library/fonts/font-2eb6d64945/files/0-404b04bd7fe63f916d3b85639aea427c4a000b7d8701962265f31ec5c4c76bfe.woff2",
        "bytes": 1413192,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-d1485a989a",
    "excalidrawId": 10082,
    "name": "墨韵手书",
    "family": "墨韵手书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3019368,
    "preview": "/font-previews/font-d1485a989a.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1060,
      "descender": -140,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\墨韵手书.ttf",
    "sourceSha256": "d1485a989ac4b9247c18c1a32f322511c107bc544d56349ece76b6afcf8c09e1",
    "files": [
      {
        "name": "0-9dc650654a94750870a564c9664980c6ebd65993da7e14672ee6b9095e5c79ea.woff2",
        "uri": "/api/library/fonts/font-d1485a989a/files/0-9dc650654a94750870a564c9664980c6ebd65993da7e14672ee6b9095e5c79ea.woff2",
        "bytes": 38204,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0394,U+03A9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3125,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-239222848df978637093b891747b77c6318c1a360adeaaf83b93e985521e9282.woff2",
        "uri": "/api/library/fonts/font-d1485a989a/files/1-239222848df978637093b891747b77c6318c1a360adeaaf83b93e985521e9282.woff2",
        "bytes": 2981164,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "natsuki",
    "excalidrawId": 10083,
    "name": "夏生毛筆字Natsuki",
    "family": "夏生毛筆字Natsuki",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1653492,
    "preview": "/font-previews/natsuki.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\夏生毛筆字Natsuki.ttf",
    "sourceSha256": "59ae5eb9aa494f5a7685072fa375a759224b4d002d6770c70ba8912996d58a42",
    "files": [
      {
        "name": "0-80518bc11de1b9d80153639b275d9cda7d54af74c7a8915362d5f3b94bcf8340.woff2",
        "uri": "/api/library/fonts/natsuki/files/0-80518bc11de1b9d80153639b275d9cda7d54af74c7a8915362d5f3b94bcf8340.woff2",
        "bytes": 82424,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2015,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+30FB,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-fed37c0332649ef84aba53ec84a33cecf5edf130e9cc6a48d60ce3341c879719.woff2",
        "uri": "/api/library/fonts/natsuki/files/1-fed37c0332649ef84aba53ec84a33cecf5edf130e9cc6a48d60ce3341c879719.woff2",
        "bytes": 1571068,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-99f36fd3ca",
    "excalidrawId": 10084,
    "name": "大梁体字库-可塑重创版",
    "family": "大梁体字库-可塑重创版",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2635764,
    "preview": "/font-previews/font-99f36fd3ca.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 850,
      "descender": -150,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\大梁体字库-可塑重创版.ttf",
    "sourceSha256": "99f36fd3caf89d4e7d0671367317db9262dbd13617b58179389f45dbb2c990cf",
    "files": [
      {
        "name": "0-5a02c4da07b93043cd52a129e9748c1bcf2af56f2a8d6fe67420e53a26c44bfc.woff2",
        "uri": "/api/library/fonts/font-99f36fd3ca/files/0-5a02c4da07b93043cd52a129e9748c1bcf2af56f2a8d6fe67420e53a26c44bfc.woff2",
        "bytes": 89944,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-e26baedda80edc407f4b9e945c84611108a15a0f1622660b18a89d3b7fcd9962.woff2",
        "uri": "/api/library/fonts/font-99f36fd3ca/files/1-e26baedda80edc407f4b9e945c84611108a15a0f1622660b18a89d3b7fcd9962.woff2",
        "bytes": 2545820,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9F9F"
      }
    ]
  },
  {
    "slug": "font-3dc05a56fd",
    "excalidrawId": 10085,
    "name": "大梁体繁简",
    "family": "大梁体繁简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3456784,
    "preview": "/font-previews/font-3dc05a56fd.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 850,
      "descender": -150,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\大梁体繁简.TTF",
    "sourceSha256": "3dc05a56fd88f8a709b0ee769896ed20ceb0ed0e2a51a22396a366a0adf59048",
    "files": [
      {
        "name": "0-4a6040484ec262c3283f61a4f8ebce2d6f6dd4fd3edd95c2150e9271399e2b9f.woff2",
        "uri": "/api/library/fonts/font-3dc05a56fd/files/0-4a6040484ec262c3283f61a4f8ebce2d6f6dd4fd3edd95c2150e9271399e2b9f.woff2",
        "bytes": 99616,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A7,U+03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-2a7d00669b48d793bc2f35c3905e6a6eb3c582610b2913d588ddbc05b742788d.woff2",
        "uri": "/api/library/fonts/font-3dc05a56fd/files/1-2a7d00669b48d793bc2f35c3905e6a6eb3c582610b2913d588ddbc05b742788d.woff2",
        "bytes": 1613952,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-d47225db83b86434136c1f249eaef40c75131ba7e014e38da3a223fd0aee043a.woff2",
        "uri": "/api/library/fonts/font-3dc05a56fd/files/2-d47225db83b86434136c1f249eaef40c75131ba7e014e38da3a223fd0aee043a.woff2",
        "bytes": 1743216,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-5a2bbafd98",
    "excalidrawId": 10086,
    "name": "大梁电脑合成体",
    "family": "大梁电脑合成体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3018976,
    "preview": "/font-previews/font-5a2bbafd98.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 800,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\大梁电脑合成体.ttf",
    "sourceSha256": "5a2bbafd982eaaf00ba51077d921f7b575950fcb7033a9eaab46cfd2b26f6f3b",
    "files": [
      {
        "name": "0-907c83a2e6e8ffa870d31d20f6ee113d970f7c096e0a2970a475c22adf8c90e5.woff2",
        "uri": "/api/library/fonts/font-5a2bbafd98/files/0-907c83a2e6e8ffa870d31d20f6ee113d970f7c096e0a2970a475c22adf8c90e5.woff2",
        "bytes": 63356,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-ca5b6ebdb9cea33cf407be2fd8a6ea25871a7e66802f84114f67b0e0ada6a592.woff2",
        "uri": "/api/library/fonts/font-5a2bbafd98/files/1-ca5b6ebdb9cea33cf407be2fd8a6ea25871a7e66802f84114f67b0e0ada6a592.woff2",
        "bytes": 2955620,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-827a7691e3",
    "excalidrawId": 10087,
    "name": "字心坊哥幻夜特体",
    "family": "字心坊哥幻夜特体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1447540,
    "preview": "/font-previews/font-827a7691e3.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 850,
      "descender": -150,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字心坊哥幻夜特体.ttf",
    "sourceSha256": "827a7691e3ea0f9f9862d2d66c1ff0a0e86f931fc2c183afa8e166b75bcada9e",
    "files": [
      {
        "name": "0-a368d93891092f0b2c3f86836b48e35dfa10ccc7fd9c70904d25b7f57e0b916b.woff2",
        "uri": "/api/library/fonts/font-827a7691e3/files/0-a368d93891092f0b2c3f86836b48e35dfa10ccc7fd9c70904d25b7f57e0b916b.woff2",
        "bytes": 1447540,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-d27d7222f0",
    "excalidrawId": 10088,
    "name": "字心坊夏梦手书粗体",
    "family": "字心坊夏梦手书粗体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3971140,
    "preview": "/font-previews/font-d27d7222f0.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字心坊夏梦手书粗体.ttf",
    "sourceSha256": "d27d7222f04eb42af81e80c34bf7ee78cd1a8ed4c6808e94dce7247e29484ece",
    "files": [
      {
        "name": "0-c7986c47bb8c4f91f700715d677669fede5031299406b68801d46dad048e5de4.woff2",
        "uri": "/api/library/fonts/font-d27d7222f0/files/0-c7986c47bb8c4f91f700715d677669fede5031299406b68801d46dad048e5de4.woff2",
        "bytes": 18628,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-0021,U+0023-007E,U+00B0,U+00B7,U+2014,U+2018-2019,U+201C-201D,U+2026,U+3000-3002,U+3005,U+3008-3011,U+3016-3017,U+306E,U+30FB,U+FF01,U+FF08-FF09,U+FF0C,U+FF1A-FF1B,U+FF1F,U+FFE5"
      },
      {
        "name": "1-fa38cef6c417795041d1fdfdd2133288d9be5762143f696180d8e32f398bdb40.woff2",
        "uri": "/api/library/fonts/font-d27d7222f0/files/1-fa38cef6c417795041d1fdfdd2133288d9be5762143f696180d8e32f398bdb40.woff2",
        "bytes": 1814964,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-a180604fe78cf236c6547c78cf0c737ac0d74aba2fdbf2986b11aa885e7a0fd4.woff2",
        "uri": "/api/library/fonts/font-d27d7222f0/files/2-a180604fe78cf236c6547c78cf0c737ac0d74aba2fdbf2986b11aa885e7a0fd4.woff2",
        "bytes": 2137548,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-d2f2fc42a3",
    "excalidrawId": 10089,
    "name": "字心坊小呀小布丁体",
    "family": "字心坊小呀小布丁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2483396,
    "preview": "/font-previews/font-d2f2fc42a3.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 917,
      "descender": -307,
      "lineHeight": 1.224
    },
    "source": "其余512款\\其余512款\\字心坊小呀小布丁体.ttf",
    "sourceSha256": "d2f2fc42a39804af43387c15468e4bbb895da1d0affa8bd7d66c740885d3aceb",
    "files": [
      {
        "name": "0-914488f8981ab31f8164bd349b2d27a5847521f351c891a4a918ce95745202cf.woff2",
        "uri": "/api/library/fonts/font-d2f2fc42a3/files/0-914488f8981ab31f8164bd349b2d27a5847521f351c891a4a918ce95745202cf.woff2",
        "bytes": 2483396,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-3bbc027901",
    "excalidrawId": 10090,
    "name": "字心坊鸿榜书",
    "family": "字心坊鸿榜书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2357652,
    "preview": "/font-previews/font-3bbc027901.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 916,
      "descender": -301,
      "lineHeight": 1.217
    },
    "source": "其余512款\\其余512款\\字心坊鸿榜书.ttf",
    "sourceSha256": "3bbc0279010e75c1754b875efbdd4960a87c61c09723b3e28923fc64b63fdb99",
    "files": [
      {
        "name": "0-5e4521bab4395b8dfee482a5902d98fec9470e3b6cc246c72888def382b94df3.woff2",
        "uri": "/api/library/fonts/font-3bbc027901/files/0-5e4521bab4395b8dfee482a5902d98fec9470e3b6cc246c72888def382b94df3.woff2",
        "bytes": 66124,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-afb0c1b18f1e8c89920c3a627b2c91ae76c333061c9f34f0a9386e3327a445df.woff2",
        "uri": "/api/library/fonts/font-3bbc027901/files/1-afb0c1b18f1e8c89920c3a627b2c91ae76c333061c9f34f0a9386e3327a445df.woff2",
        "bytes": 2291528,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-dfb1f9917f",
    "excalidrawId": 10091,
    "name": "字酷堂南元行楷",
    "family": "字酷堂南元行楷",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4988340,
    "preview": "/font-previews/font-dfb1f9917f.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 820,
      "descender": -204,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字酷堂南元行楷.ttf",
    "sourceSha256": "dfb1f9917f5fa0968b9dd80b2710fb75cc185066621f236e0605ab357257376f",
    "files": [
      {
        "name": "0-8b132dad1f1a35fd533ff2800aab1ed60229b3aaa775adbca6a1683c90c8def6.woff2",
        "uri": "/api/library/fonts/font-dfb1f9917f/files/0-8b132dad1f1a35fd533ff2800aab1ed60229b3aaa775adbca6a1683c90c8def6.woff2",
        "bytes": 52052,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3"
      },
      {
        "name": "1-6f50901f7b19100c10e2ef12c15b02f97a9bd326564c88ccc220b6aca388ed2b.woff2",
        "uri": "/api/library/fonts/font-dfb1f9917f/files/1-6f50901f7b19100c10e2ef12c15b02f97a9bd326564c88ccc220b6aca388ed2b.woff2",
        "bytes": 2271236,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7313"
      },
      {
        "name": "2-8a36b217a63b16bcc99633e90df097fbbfec5e5ae83c925565a87afe5de800e0.woff2",
        "uri": "/api/library/fonts/font-dfb1f9917f/files/2-8a36b217a63b16bcc99633e90df097fbbfec5e5ae83c925565a87afe5de800e0.woff2",
        "bytes": 2665052,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7315-9FA0"
      }
    ]
  },
  {
    "slug": "font-d240582cfc",
    "excalidrawId": 10092,
    "name": "字酷堂明行体",
    "family": "字酷堂明行体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2362800,
    "preview": "/font-previews/font-d240582cfc.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 220,
      "descender": -36,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字酷堂明行体.TTF",
    "sourceSha256": "d240582cfc6ff3e4e64445a01d17fb0d505d664c3c0c65d4f05ee9be6ecb7efb",
    "files": [
      {
        "name": "0-8e137f7e771c3cfa4221596c2d6e637baf7213f3a39cd96f2d76597ff474e13e.woff2",
        "uri": "/api/library/fonts/font-d240582cfc/files/0-8e137f7e771c3cfa4221596c2d6e637baf7213f3a39cd96f2d76597ff474e13e.woff2",
        "bytes": 45888,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-97eaa9a4d7fb8e5ff459eeee161035f0c10bf76baecf43ecc6a32e2df5ed9c90.woff2",
        "uri": "/api/library/fonts/font-d240582cfc/files/1-97eaa9a4d7fb8e5ff459eeee161035f0c10bf76baecf43ecc6a32e2df5ed9c90.woff2",
        "bytes": 2316912,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-a38d82a555",
    "excalidrawId": 10093,
    "name": "字酷堂松风行书体",
    "family": "字酷堂松风行书体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3777188,
    "preview": "/font-previews/font-a38d82a555.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 820,
      "descender": -204,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字酷堂松风行书体.TTF",
    "sourceSha256": "a38d82a5550e59624045d49f0ecb064185839dbc00b19b8fdd71ad9bc1950bea",
    "files": [
      {
        "name": "0-1237a94e605aad3db784be410710d2ef8e1540f6a46326e73854599f61eb743b.woff2",
        "uri": "/api/library/fonts/font-a38d82a555/files/0-1237a94e605aad3db784be410710d2ef8e1540f6a46326e73854599f61eb743b.woff2",
        "bytes": 53784,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3"
      },
      {
        "name": "1-a95811fb6e792c54a6100bd2384e5948a81122a7b78457fe946e111127c72db0.woff2",
        "uri": "/api/library/fonts/font-a38d82a555/files/1-a95811fb6e792c54a6100bd2384e5948a81122a7b78457fe946e111127c72db0.woff2",
        "bytes": 3723404,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-e2b88fe0d2",
    "excalidrawId": 10094,
    "name": "字酷堂海藏楷体",
    "family": "字酷堂海藏楷体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 849152,
    "preview": "/font-previews/font-e2b88fe0d2.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 220,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字酷堂海藏楷体.ttf",
    "sourceSha256": "e2b88fe0d2d6ba1ccc75a16a6d0096a67ac6c316a542263540a6f7e5bdbf76be",
    "files": [
      {
        "name": "0-63d2d99a16a6390edee55045f5c84a0218f715591c44ce4555a9bff7f8025278.woff2",
        "uri": "/api/library/fonts/font-e2b88fe0d2/files/0-63d2d99a16a6390edee55045f5c84a0218f715591c44ce4555a9bff7f8025278.woff2",
        "bytes": 849152,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-c87393e121",
    "excalidrawId": 10095,
    "name": "字酷堂清楷体",
    "family": "字酷堂清楷体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3645316,
    "preview": "/font-previews/font-c87393e121.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 220,
      "descender": -35,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字酷堂清楷体.ttf",
    "sourceSha256": "c87393e121755693a3e48db773dfae4e98b2e737778d0f149c47e4ec10d342d7",
    "files": [
      {
        "name": "0-d3f2acd866b03f5d8973989e59293f857931dcf11cc8d7d308448056fee899ba.woff2",
        "uri": "/api/library/fonts/font-c87393e121/files/0-d3f2acd866b03f5d8973989e59293f857931dcf11cc8d7d308448056fee899ba.woff2",
        "bytes": 49060,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-380bd8b8daa35718bd65d0ffa7009d4b3ac8b1c2b8a6b19ce06395e0d608337f.woff2",
        "uri": "/api/library/fonts/font-c87393e121/files/1-380bd8b8daa35718bd65d0ffa7009d4b3ac8b1c2b8a6b19ce06395e0d608337f.woff2",
        "bytes": 1672760,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-643f33cd98ece50b364a668bf7f1e58c444c84aa367c8508265b9029bbf6348a.woff2",
        "uri": "/api/library/fonts/font-c87393e121/files/2-643f33cd98ece50b364a668bf7f1e58c444c84aa367c8508265b9029bbf6348a.woff2",
        "bytes": 1923496,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-7bbb27eff4",
    "excalidrawId": 10096,
    "name": "字酷堂苍石行书",
    "family": "字酷堂苍石行书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3194040,
    "preview": "/font-previews/font-7bbb27eff4.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 220,
      "descender": -36,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字酷堂苍石行书.TTF",
    "sourceSha256": "7bbb27eff42309d7d446574679e31aaa19fa398d73af56dbb3df19f55eae846e",
    "files": [
      {
        "name": "0-eb43188d83d2a43af6ba27a4579e2f6c3b149f0ee5a94c3fe53aa6185e0a4c22.woff2",
        "uri": "/api/library/fonts/font-7bbb27eff4/files/0-eb43188d83d2a43af6ba27a4579e2f6c3b149f0ee5a94c3fe53aa6185e0a4c22.woff2",
        "bytes": 45904,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-7238deec264505ade297479c4cb76cfcb7a8959b2f5aa9edca1b708f3f73581a.woff2",
        "uri": "/api/library/fonts/font-7bbb27eff4/files/1-7238deec264505ade297479c4cb76cfcb7a8959b2f5aa9edca1b708f3f73581a.woff2",
        "bytes": 3148136,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-1f51a5a9f8",
    "excalidrawId": 10097,
    "name": "方正字迹-吕建德魏碑繁体",
    "family": "方正字迹-吕建德魏碑繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9775952,
    "preview": "/font-previews/font-1f51a5a9f8.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1040,
      "descender": -140,
      "lineHeight": 1.18
    },
    "source": "其余512款\\其余512款\\方正字迹-吕建德魏碑繁体.TTF",
    "sourceSha256": "1f51a5a9f89a7b30325cdf56e53551a0145e028834b865da0f853acf7d2ff821",
    "files": [
      {
        "name": "0-3fc8e444e9f80c23b270a557568e8ee861d28bcba4c42d5604d97949752fca6f.woff2",
        "uri": "/api/library/fonts/font-1f51a5a9f8/files/0-3fc8e444e9f80c23b270a557568e8ee861d28bcba4c42d5604d97949752fca6f.woff2",
        "bytes": 63100,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-a8d1bd4b600ed27d0c2e6e0102cc3fff6b69ca4747f4f494b9f7615e09fb64df.woff2",
        "uri": "/api/library/fonts/font-1f51a5a9f8/files/1-a8d1bd4b600ed27d0c2e6e0102cc3fff6b69ca4747f4f494b9f7615e09fb64df.woff2",
        "bytes": 2174868,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-f567e56f1a5818c7df4a3e96c915171bda3564aa057d31d56a269545330eed9b.woff2",
        "uri": "/api/library/fonts/font-1f51a5a9f8/files/2-f567e56f1a5818c7df4a3e96c915171bda3564aa057d31d56a269545330eed9b.woff2",
        "bytes": 2403068,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-eb04688d7f18111e4c8251a1d3a8369b56ae446fc4f84bdeccc7b68aa4472c7d.woff2",
        "uri": "/api/library/fonts/font-1f51a5a9f8/files/3-eb04688d7f18111e4c8251a1d3a8369b56ae446fc4f84bdeccc7b68aa4472c7d.woff2",
        "bytes": 2435264,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-bb6ed2b773b0128b07398b3417229d289e9e7eb25316e9888761aab5515ea570.woff2",
        "uri": "/api/library/fonts/font-1f51a5a9f8/files/4-bb6ed2b773b0128b07398b3417229d289e9e7eb25316e9888761aab5515ea570.woff2",
        "bytes": 2699652,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "font-32a6a726ff",
    "excalidrawId": 10098,
    "name": "方正字迹-四海行书简体",
    "family": "方正字迹-四海行书简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6177476,
    "preview": "/font-previews/font-32a6a726ff.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 934,
      "descender": -140,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-四海行书简体.TTF",
    "sourceSha256": "32a6a726ff3d8513c7c82b0c588d8dee0361ce6fb718f598daabc949530c372d",
    "files": [
      {
        "name": "0-072d8f1b0bbaadf8f14941cc87e97422123f860bd7d66f72fad7a82bb74f646b.woff2",
        "uri": "/api/library/fonts/font-32a6a726ff/files/0-072d8f1b0bbaadf8f14941cc87e97422123f860bd7d66f72fad7a82bb74f646b.woff2",
        "bytes": 67012,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-d3889c429962c8ecbef75765e5b57427c87e6fe19d71acacbbe77eeb9d8f89cd.woff2",
        "uri": "/api/library/fonts/font-32a6a726ff/files/1-d3889c429962c8ecbef75765e5b57427c87e6fe19d71acacbbe77eeb9d8f89cd.woff2",
        "bytes": 2909932,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-b3c5930785bfc9e8d8326317cbc0c4db22b1f745d508fe0ab26f300dd43c3017.woff2",
        "uri": "/api/library/fonts/font-32a6a726ff/files/2-b3c5930785bfc9e8d8326317cbc0c4db22b1f745d508fe0ab26f300dd43c3017.woff2",
        "bytes": 3200532,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-8e1272e826",
    "excalidrawId": 10099,
    "name": "方正字迹-学贞简帛简体",
    "family": "方正字迹-学贞简帛简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4458676,
    "preview": "/font-previews/font-8e1272e826.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 891,
      "descender": -230,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-学贞简帛简体.TTF",
    "sourceSha256": "8e1272e826b909caf3d50786572a207ee39dba4567824559806cf534c699c85a",
    "files": [
      {
        "name": "0-804791ab38d5855f49328098bae089b18a2032338fb4f1d94463e9a042ffe879.woff2",
        "uri": "/api/library/fonts/font-8e1272e826/files/0-804791ab38d5855f49328098bae089b18a2032338fb4f1d94463e9a042ffe879.woff2",
        "bytes": 50840,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-206017576a9bdf5fdf892f5ce25423f8b53ae21921481217a96f3d79fad3b49f.woff2",
        "uri": "/api/library/fonts/font-8e1272e826/files/1-206017576a9bdf5fdf892f5ce25423f8b53ae21921481217a96f3d79fad3b49f.woff2",
        "bytes": 4407836,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-e2e4cfdff7",
    "excalidrawId": 10100,
    "name": "方正字迹-学贞简帛繁体",
    "family": "方正字迹-学贞简帛繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4761704,
    "preview": "/font-previews/font-e2e4cfdff7.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 891,
      "descender": -230,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-学贞简帛繁体.TTF",
    "sourceSha256": "e2e4cfdff7e94a0b82ec587d77e065e93e069727bc5aff620e49c47d70c7c46b",
    "files": [
      {
        "name": "0-32fbd1ef85b65c20aafea39f28d12f389dbadfe22cfa293a5aa4d1a612515bed.woff2",
        "uri": "/api/library/fonts/font-e2e4cfdff7/files/0-32fbd1ef85b65c20aafea39f28d12f389dbadfe22cfa293a5aa4d1a612515bed.woff2",
        "bytes": 50840,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-9be3268926a582d642d022adf92cb03207da120dd94f0981671f60bdb0de9bdf.woff2",
        "uri": "/api/library/fonts/font-e2e4cfdff7/files/1-9be3268926a582d642d022adf92cb03207da120dd94f0981671f60bdb0de9bdf.woff2",
        "bytes": 4710864,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-2fdff1f759",
    "excalidrawId": 10101,
    "name": "方正字迹-康行简体",
    "family": "方正字迹-康行简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6711064,
    "preview": "/font-previews/font-2fdff1f759.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 876,
      "descender": -210,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-康行简体.TTF",
    "sourceSha256": "2fdff1f7598e0e163929c53f0737dc527baaf6c2a44f76e309025e06f711c7b5",
    "files": [
      {
        "name": "0-6d522c0978d1a2faad56c2f24e07bc113894c4449d97cef1b7673aca3d6166b3.woff2",
        "uri": "/api/library/fonts/font-2fdff1f759/files/0-6d522c0978d1a2faad56c2f24e07bc113894c4449d97cef1b7673aca3d6166b3.woff2",
        "bytes": 65476,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-9ee696a7d3a4b1e4cd4105e5f2d0be51a86f15f463a0124051b9144ae4bb12bc.woff2",
        "uri": "/api/library/fonts/font-2fdff1f759/files/1-9ee696a7d3a4b1e4cd4105e5f2d0be51a86f15f463a0124051b9144ae4bb12bc.woff2",
        "bytes": 3318260,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-0611bb908bf63057a6261dcd4c9a365edd9648ac0d01550da1225b64b29f87a4.woff2",
        "uri": "/api/library/fonts/font-2fdff1f759/files/2-0611bb908bf63057a6261dcd4c9a365edd9648ac0d01550da1225b64b29f87a4.woff2",
        "bytes": 3327328,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-efa3e43739",
    "excalidrawId": 10102,
    "name": "方正字迹-康行繁体",
    "family": "方正字迹-康行繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 7109568,
    "preview": "/font-previews/font-efa3e43739.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 878,
      "descender": -210,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-康行繁体.TTF",
    "sourceSha256": "efa3e43739d125b2ca630654c554745e2eb35aeacc8de8bfa4b2bf8bad628874",
    "files": [
      {
        "name": "0-72378a5a8dbdaf75672cc8fd97d17db2e68146f1b1e39c99c3a5d8efe89d556c.woff2",
        "uri": "/api/library/fonts/font-efa3e43739/files/0-72378a5a8dbdaf75672cc8fd97d17db2e68146f1b1e39c99c3a5d8efe89d556c.woff2",
        "bytes": 65476,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-9200dbef4eb977dc835af83bf49cb83a8d58a7d68aa96e500da7eb5e1f5bff08.woff2",
        "uri": "/api/library/fonts/font-efa3e43739/files/1-9200dbef4eb977dc835af83bf49cb83a8d58a7d68aa96e500da7eb5e1f5bff08.woff2",
        "bytes": 3460752,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-96e3aa0f23f6309a2a5be93bbe90f6b35c3aa967f89c142548dd9b8d436a7f60.woff2",
        "uri": "/api/library/fonts/font-efa3e43739/files/2-96e3aa0f23f6309a2a5be93bbe90f6b35c3aa967f89c142548dd9b8d436a7f60.woff2",
        "bytes": 3583340,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-b676e1a36d",
    "excalidrawId": 10103,
    "name": "方正字迹-张乃仁行楷简体",
    "family": "方正字迹-张乃仁行楷简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5142420,
    "preview": "/font-previews/font-b676e1a36d.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 860,
      "descender": -163,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-张乃仁行楷简体.TTF",
    "sourceSha256": "b676e1a36d8dad117d75ce884ba41764ba4c6e71ac6736b2f29765c57a1ee0a9",
    "files": [
      {
        "name": "0-fc37ebdbd4700eb65f79597e9bf5090fd5cd16ca882e877ee2d5835a374e6f27.woff2",
        "uri": "/api/library/fonts/font-b676e1a36d/files/0-fc37ebdbd4700eb65f79597e9bf5090fd5cd16ca882e877ee2d5835a374e6f27.woff2",
        "bytes": 78224,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-261b880c710ddf5d562792e12e417b20c7164c0a5517cf9f30c1e82b0b44c6c7.woff2",
        "uri": "/api/library/fonts/font-b676e1a36d/files/1-261b880c710ddf5d562792e12e417b20c7164c0a5517cf9f30c1e82b0b44c6c7.woff2",
        "bytes": 5064196,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-b64b2c50ff",
    "excalidrawId": 10104,
    "name": "方正字迹-张乃仁行楷繁体",
    "family": "方正字迹-张乃仁行楷繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5447724,
    "preview": "/font-previews/font-b64b2c50ff.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 950,
      "descender": -192,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-张乃仁行楷繁体.TTF",
    "sourceSha256": "b64b2c50ffa5770aa2754f8401e75e8a39cf64850e32832b1788a9588d99630c",
    "files": [
      {
        "name": "0-c3c803b6e30e5200db8d2adc8fee769b9e43417c38e53dfe37d5a54138090f0d.woff2",
        "uri": "/api/library/fonts/font-b64b2c50ff/files/0-c3c803b6e30e5200db8d2adc8fee769b9e43417c38e53dfe37d5a54138090f0d.woff2",
        "bytes": 78228,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-2108a5fdd1b09f2f324a57fa17366342a4afa373a0ec1009d006db3573d0443f.woff2",
        "uri": "/api/library/fonts/font-b64b2c50ff/files/1-2108a5fdd1b09f2f324a57fa17366342a4afa373a0ec1009d006db3573d0443f.woff2",
        "bytes": 2536288,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-6bd5925cab624077bb20ce5a2af48f764e0e233354be337fecea81bbcad980d4.woff2",
        "uri": "/api/library/fonts/font-b64b2c50ff/files/2-6bd5925cab624077bb20ce5a2af48f764e0e233354be337fecea81bbcad980d4.woff2",
        "bytes": 2833208,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-0824bc69dd",
    "excalidrawId": 10105,
    "name": "方正字迹-张士超魏碑简体",
    "family": "方正字迹-张士超魏碑简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6412260,
    "preview": "/font-previews/font-0824bc69dd.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 923,
      "descender": -336,
      "lineHeight": 1.259
    },
    "source": "其余512款\\其余512款\\方正字迹-张士超魏碑简体.TTF",
    "sourceSha256": "0824bc69ddbe3bccb827055e183e6d88a8daad955f1a4fc97ab965f3d6b87075",
    "files": [
      {
        "name": "0-209d7eb6541d22dfb7089c31516618316dcfd94e33b75bdabd201c6dbb54635d.woff2",
        "uri": "/api/library/fonts/font-0824bc69dd/files/0-209d7eb6541d22dfb7089c31516618316dcfd94e33b75bdabd201c6dbb54635d.woff2",
        "bytes": 54920,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-76ae2c479aa39f52ef6548f535901cb895893093d0c83610556a2b85220f79ea.woff2",
        "uri": "/api/library/fonts/font-0824bc69dd/files/1-76ae2c479aa39f52ef6548f535901cb895893093d0c83610556a2b85220f79ea.woff2",
        "bytes": 3051376,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-fc7bebafd9ac7c17e93da1cf57a789f56a74a52fee3f6a6726ba7556cd49db2b.woff2",
        "uri": "/api/library/fonts/font-0824bc69dd/files/2-fc7bebafd9ac7c17e93da1cf57a789f56a74a52fee3f6a6726ba7556cd49db2b.woff2",
        "bytes": 3305964,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-486f392a24",
    "excalidrawId": 10106,
    "name": "方正字迹-张士超魏碑繁体",
    "family": "方正字迹-张士超魏碑繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6697288,
    "preview": "/font-previews/font-486f392a24.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 923,
      "descender": -336,
      "lineHeight": 1.259
    },
    "source": "其余512款\\其余512款\\方正字迹-张士超魏碑繁体.TTF",
    "sourceSha256": "486f392a24aaef81084469da9f1600b91c0beeb85699343885d3e1adcb775ac0",
    "files": [
      {
        "name": "0-1feb455f7c31dcf0bee6a172fe1857fda6f9a31cd972763797f718449120c560.woff2",
        "uri": "/api/library/fonts/font-486f392a24/files/0-1feb455f7c31dcf0bee6a172fe1857fda6f9a31cd972763797f718449120c560.woff2",
        "bytes": 54920,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-9fac1b9f6911269978c8c80a220b7254a931a84d4bbbe0dbba10c3505de4ffe7.woff2",
        "uri": "/api/library/fonts/font-486f392a24/files/1-9fac1b9f6911269978c8c80a220b7254a931a84d4bbbe0dbba10c3505de4ffe7.woff2",
        "bytes": 3162564,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-84ea2b49d15712df65cdf3d77d027f19b7f341db426471e2da03768a9d856582.woff2",
        "uri": "/api/library/fonts/font-486f392a24/files/2-84ea2b49d15712df65cdf3d77d027f19b7f341db426471e2da03768a9d856582.woff2",
        "bytes": 3479804,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-9e0967a112",
    "excalidrawId": 10107,
    "name": "方正字迹-张爨简体",
    "family": "方正字迹-张爨简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4606300,
    "preview": "/font-previews/font-9e0967a112.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 896,
      "descender": -223,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-张爨简体.TTF",
    "sourceSha256": "9e0967a1126fe3e52a62230c53953fa4f03a27178e55e19836163e62f295dde1",
    "files": [
      {
        "name": "0-61c1ab6a2b5e5ef0c396b2a95ff5a3da12313dd3bb7c2eb1d47baa8a71701595.woff2",
        "uri": "/api/library/fonts/font-9e0967a112/files/0-61c1ab6a2b5e5ef0c396b2a95ff5a3da12313dd3bb7c2eb1d47baa8a71701595.woff2",
        "bytes": 62764,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-52a70e51a3f137b0ef5ee6b5604b428bb33ec61379c07dc0e86a352618580d8f.woff2",
        "uri": "/api/library/fonts/font-9e0967a112/files/1-52a70e51a3f137b0ef5ee6b5604b428bb33ec61379c07dc0e86a352618580d8f.woff2",
        "bytes": 4543536,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-58fa1e0aad",
    "excalidrawId": 10108,
    "name": "方正字迹-张爨繁体",
    "family": "方正字迹-张爨繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4888832,
    "preview": "/font-previews/font-58fa1e0aad.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 896,
      "descender": -223,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-张爨繁体.TTF",
    "sourceSha256": "58fa1e0aad9aec87517eca1d366b0c07dfdc16f1d5f0c28e1a8f5dd8e775f352",
    "files": [
      {
        "name": "0-4b4f13f4b1c526e2441aaf7981802389c77436a3c676d4f5c1a7cd1c10eda3d2.woff2",
        "uri": "/api/library/fonts/font-58fa1e0aad/files/0-4b4f13f4b1c526e2441aaf7981802389c77436a3c676d4f5c1a7cd1c10eda3d2.woff2",
        "bytes": 62764,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-236d04380b8aefc8265b08eccdecbe9663be659208817354d4cc4af241122c63.woff2",
        "uri": "/api/library/fonts/font-58fa1e0aad/files/1-236d04380b8aefc8265b08eccdecbe9663be659208817354d4cc4af241122c63.woff2",
        "bytes": 4826068,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-7f8be71cc6",
    "excalidrawId": 10109,
    "name": "方正字迹-彦辰清酒简体",
    "family": "方正字迹-彦辰清酒简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 10403188,
    "preview": "/font-previews/font-7f8be71cc6.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 864,
      "descender": -307,
      "lineHeight": 1.171
    },
    "source": "其余512款\\其余512款\\方正字迹-彦辰清酒简体.TTF",
    "sourceSha256": "7f8be71cc61bd8c87afc96699d1e1c150c0d955fcc0896506eeb05b95a340b15",
    "files": [
      {
        "name": "0-4c3a97842a4287f8a4c9fd374daae18bfd58f17dfd2697f0c21f9ba2d9903684.woff2",
        "uri": "/api/library/fonts/font-7f8be71cc6/files/0-4c3a97842a4287f8a4c9fd374daae18bfd58f17dfd2697f0c21f9ba2d9903684.woff2",
        "bytes": 60200,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-5682275adc845d9607e27aed8fe9ea3fba3c8a1b1783227d8b5ed1106a8ef29a.woff2",
        "uri": "/api/library/fonts/font-7f8be71cc6/files/1-5682275adc845d9607e27aed8fe9ea3fba3c8a1b1783227d8b5ed1106a8ef29a.woff2",
        "bytes": 2016760,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5B99"
      },
      {
        "name": "2-2ddc084e7da9a3eaf56d3b153b1ecfeb8a2e9a825428184ddb8f814bf0eb3934.woff2",
        "uri": "/api/library/fonts/font-7f8be71cc6/files/2-2ddc084e7da9a3eaf56d3b153b1ecfeb8a2e9a825428184ddb8f814bf0eb3934.woff2",
        "bytes": 2040108,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5B9A-6A80"
      },
      {
        "name": "3-b4fdb1fb75c9efee78406de1f971b7aa5d4cd38a591a9fe99ca04436aa3e44fa.woff2",
        "uri": "/api/library/fonts/font-7f8be71cc6/files/3-b4fdb1fb75c9efee78406de1f971b7aa5d4cd38a591a9fe99ca04436aa3e44fa.woff2",
        "bytes": 2074572,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6A84-7B4F"
      },
      {
        "name": "4-68e4d5f9d7aa2876f41de821d1103d9b8d79a122515645596a5bdf95c8df6ad8.woff2",
        "uri": "/api/library/fonts/font-7f8be71cc6/files/4-68e4d5f9d7aa2876f41de821d1103d9b8d79a122515645596a5bdf95c8df6ad8.woff2",
        "bytes": 2079708,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7B50-8C23"
      },
      {
        "name": "5-bae17e39eaeceafd9304448384eff1b250b20f40e25c514b49b79acca6095cb8.woff2",
        "uri": "/api/library/fonts/font-7f8be71cc6/files/5-bae17e39eaeceafd9304448384eff1b250b20f40e25c514b49b79acca6095cb8.woff2",
        "bytes": 2131840,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8C24-9FA0"
      }
    ]
  },
  {
    "slug": "font-f98f240638",
    "excalidrawId": 10110,
    "name": "方正字迹-彦辰清酒繁体",
    "family": "方正字迹-彦辰清酒繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 11021576,
    "preview": "/font-previews/font-f98f240638.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 864,
      "descender": -307,
      "lineHeight": 1.171
    },
    "source": "其余512款\\其余512款\\方正字迹-彦辰清酒繁体.TTF",
    "sourceSha256": "f98f24063826908fcd258172dd0df52cfb426504e2988f97a7bea8d06fa35a9a",
    "files": [
      {
        "name": "0-18197891e1e7626775ac5dc61f0a3ec43ae4e9b476197bd9af9d363fdc1fe610.woff2",
        "uri": "/api/library/fonts/font-f98f240638/files/0-18197891e1e7626775ac5dc61f0a3ec43ae4e9b476197bd9af9d363fdc1fe610.woff2",
        "bytes": 60200,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-c5a89b956fd6f6fcb5f79f043e15f3e80c7ae0d7d8b9b696e0fd7be828152132.woff2",
        "uri": "/api/library/fonts/font-f98f240638/files/1-c5a89b956fd6f6fcb5f79f043e15f3e80c7ae0d7d8b9b696e0fd7be828152132.woff2",
        "bytes": 2096908,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5B99"
      },
      {
        "name": "2-a7faba63230d36c00d1e36c2615265448a9707970e469bb6ba8a46077568731b.woff2",
        "uri": "/api/library/fonts/font-f98f240638/files/2-a7faba63230d36c00d1e36c2615265448a9707970e469bb6ba8a46077568731b.woff2",
        "bytes": 2157476,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5B9A-6A80"
      },
      {
        "name": "3-9ef018064bdeba990069d6ec024601aa3281d0a80b978a98052f37c259ee9c45.woff2",
        "uri": "/api/library/fonts/font-f98f240638/files/3-9ef018064bdeba990069d6ec024601aa3281d0a80b978a98052f37c259ee9c45.woff2",
        "bytes": 2160324,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6A84-7B4F"
      },
      {
        "name": "4-e260d4cc78bc53eca344fe645661787a9db89f6fe6cc179b8646e89142d5e18e.woff2",
        "uri": "/api/library/fonts/font-f98f240638/files/4-e260d4cc78bc53eca344fe645661787a9db89f6fe6cc179b8646e89142d5e18e.woff2",
        "bytes": 2206516,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7B50-8C23"
      },
      {
        "name": "5-63800dcad3c3d377890f088d1be4bd3ba61a2a5210394da74fecaf55a165aa75.woff2",
        "uri": "/api/library/fonts/font-f98f240638/files/5-63800dcad3c3d377890f088d1be4bd3ba61a2a5210394da74fecaf55a165aa75.woff2",
        "bytes": 2340152,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8C24-9FA0"
      }
    ]
  },
  {
    "slug": "font-5eac791c9e",
    "excalidrawId": 10111,
    "name": "方正字迹-德年行书简体",
    "family": "方正字迹-德年行书简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5971384,
    "preview": "/font-previews/font-5eac791c9e.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 922,
      "descender": -215,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-德年行书简体.TTF",
    "sourceSha256": "5eac791c9e0534565b04cac3332b58c85e0b3e2cc8996981f34e7539beee51d9",
    "files": [
      {
        "name": "0-7625f9db4bc4524d15a72ef8c1cc1ae71df5a9ed49b42b5d5627f10ffab693d6.woff2",
        "uri": "/api/library/fonts/font-5eac791c9e/files/0-7625f9db4bc4524d15a72ef8c1cc1ae71df5a9ed49b42b5d5627f10ffab693d6.woff2",
        "bytes": 65184,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-9675e48712f22087aa84a3fe1c6549fc25fe60a004ee18b7b25abae1b10d15e9.woff2",
        "uri": "/api/library/fonts/font-5eac791c9e/files/1-9675e48712f22087aa84a3fe1c6549fc25fe60a004ee18b7b25abae1b10d15e9.woff2",
        "bytes": 2876780,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-b05445fe66e2a32f5b703128bd159e81f14cf760c6c0e76817fa4e51857baa46.woff2",
        "uri": "/api/library/fonts/font-5eac791c9e/files/2-b05445fe66e2a32f5b703128bd159e81f14cf760c6c0e76817fa4e51857baa46.woff2",
        "bytes": 3029420,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-f1fe964839",
    "excalidrawId": 10112,
    "name": "方正字迹-德年行书繁体",
    "family": "方正字迹-德年行书繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6106696,
    "preview": "/font-previews/font-f1fe964839.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 915,
      "descender": -231,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-德年行书繁体.TTF",
    "sourceSha256": "f1fe964839c127431861b027afcf59d4586b72402da573ac6f106ce9d9b2dd59",
    "files": [
      {
        "name": "0-40f5fd5030327a113e0c553c5c78ef9ccdd3ab9019481613641be7af17012209.woff2",
        "uri": "/api/library/fonts/font-f1fe964839/files/0-40f5fd5030327a113e0c553c5c78ef9ccdd3ab9019481613641be7af17012209.woff2",
        "bytes": 65200,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-a01d3988928b92af385440995ef330a1defd1493c0d32b91f8db6e17c1de801d.woff2",
        "uri": "/api/library/fonts/font-f1fe964839/files/1-a01d3988928b92af385440995ef330a1defd1493c0d32b91f8db6e17c1de801d.woff2",
        "bytes": 2974636,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-35eaae30f79c74ec5b530606de318a883604d8c6c6ff26ed9ed2959ebd659383.woff2",
        "uri": "/api/library/fonts/font-f1fe964839/files/2-35eaae30f79c74ec5b530606de318a883604d8c6c6ff26ed9ed2959ebd659383.woff2",
        "bytes": 3066860,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-456012d7c4",
    "excalidrawId": 10113,
    "name": "方正字迹-志勇魏碑简体",
    "family": "方正字迹-志勇魏碑简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3559480,
    "preview": "/font-previews/font-456012d7c4.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 860,
      "descender": -240,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-志勇魏碑简体.TTF",
    "sourceSha256": "456012d7c492d263370be1e0213993a008caeb81540c2697592f8cf4f083c72f",
    "files": [
      {
        "name": "0-3d63c7a087a11887d85830bc72ccd123a5a76a96731c3a638d2d9c2c29fcb972.woff2",
        "uri": "/api/library/fonts/font-456012d7c4/files/0-3d63c7a087a11887d85830bc72ccd123a5a76a96731c3a638d2d9c2c29fcb972.woff2",
        "bytes": 62884,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-e61ed4b428e18ea93faeb60c6ea3028f46866dcd1140a728e8da60e61a01db01.woff2",
        "uri": "/api/library/fonts/font-456012d7c4/files/1-e61ed4b428e18ea93faeb60c6ea3028f46866dcd1140a728e8da60e61a01db01.woff2",
        "bytes": 3496596,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-50750467cb",
    "excalidrawId": 10114,
    "name": "方正字迹-曾正国楷体简体",
    "family": "方正字迹-曾正国楷体简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4819544,
    "preview": "/font-previews/font-50750467cb.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -208,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-曾正国楷体简体.TTF",
    "sourceSha256": "50750467cbbabba515f50c5d239494645f68b59d0aa680fc32985e7dc50779a5",
    "files": [
      {
        "name": "0-b7ef318248508363af664151230f5f123f49f9e6419b1faa8bdabe2e07510318.woff2",
        "uri": "/api/library/fonts/font-50750467cb/files/0-b7ef318248508363af664151230f5f123f49f9e6419b1faa8bdabe2e07510318.woff2",
        "bytes": 119876,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-cae13f1666042d08e053cd1c9b76bec7c07abeb54fa29d91dd91ba57b715cb4b.woff2",
        "uri": "/api/library/fonts/font-50750467cb/files/1-cae13f1666042d08e053cd1c9b76bec7c07abeb54fa29d91dd91ba57b715cb4b.woff2",
        "bytes": 4699668,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-f71b040f40",
    "excalidrawId": 10115,
    "name": "方正字迹-曾正国楷体繁体",
    "family": "方正字迹-曾正国楷体繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6255208,
    "preview": "/font-previews/font-f71b040f40.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -208,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-曾正国楷体繁体.TTF",
    "sourceSha256": "f71b040f402d933b43dd1efcd3bdb57a575c0a3a4617816292b621b44bd76193",
    "files": [
      {
        "name": "0-39fa059dd0c601c74ddd4e56bd6a9b2846e5ff8b6bbf44d1e3af45d1abd8f6df.woff2",
        "uri": "/api/library/fonts/font-f71b040f40/files/0-39fa059dd0c601c74ddd4e56bd6a9b2846e5ff8b6bbf44d1e3af45d1abd8f6df.woff2",
        "bytes": 119876,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-ebeba5a32b95a6916471f68ea47136e85b635426c6eca20cb8f082ef7c9fcc84.woff2",
        "uri": "/api/library/fonts/font-f71b040f40/files/1-ebeba5a32b95a6916471f68ea47136e85b635426c6eca20cb8f082ef7c9fcc84.woff2",
        "bytes": 2725868,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-822010ec8f5f2b522807fbe2b5072f66324ae94e089d83b728b15c47f7928d40.woff2",
        "uri": "/api/library/fonts/font-f71b040f40/files/2-822010ec8f5f2b522807fbe2b5072f66324ae94e089d83b728b15c47f7928d40.woff2",
        "bytes": 3409464,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-6e85170900",
    "excalidrawId": 10116,
    "name": "方正字迹-曾正国行楷简体",
    "family": "方正字迹-曾正国行楷简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9235856,
    "preview": "/font-previews/font-6e85170900.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1040,
      "descender": -280,
      "lineHeight": 1.32
    },
    "source": "其余512款\\其余512款\\方正字迹-曾正国行楷简体.TTF",
    "sourceSha256": "6e8517090051e57ad2d84c5edf738fb67c5cfc0c184e4d1abb12d940587a26cd",
    "files": [
      {
        "name": "0-4e9a9af03ee75e3ca1816129ce931088cc3ce66a16b09dac2ae0c2ef2e396c91.woff2",
        "uri": "/api/library/fonts/font-6e85170900/files/0-4e9a9af03ee75e3ca1816129ce931088cc3ce66a16b09dac2ae0c2ef2e396c91.woff2",
        "bytes": 63428,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-c47373b77611c1f2e38fe1b9d4061a61852fc4b803b991afbf5b96e55387f637.woff2",
        "uri": "/api/library/fonts/font-6e85170900/files/1-c47373b77611c1f2e38fe1b9d4061a61852fc4b803b991afbf5b96e55387f637.woff2",
        "bytes": 1634148,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-eda3b00d2e5a5c2ac362a0eb6ba19fb3c1560df6a579687e6342f9a28880f9ed.woff2",
        "uri": "/api/library/fonts/font-6e85170900/files/2-eda3b00d2e5a5c2ac362a0eb6ba19fb3c1560df6a579687e6342f9a28880f9ed.woff2",
        "bytes": 2451820,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-221c79e133c595287c616ccb995ad9a5940f805a93a0b2e521d540931624438d.woff2",
        "uri": "/api/library/fonts/font-6e85170900/files/3-221c79e133c595287c616ccb995ad9a5940f805a93a0b2e521d540931624438d.woff2",
        "bytes": 2456960,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-532b04713fafada9c426860d0e5bea9bdbdaf24247b1900851ca9b224ed890e6.woff2",
        "uri": "/api/library/fonts/font-6e85170900/files/4-532b04713fafada9c426860d0e5bea9bdbdaf24247b1900851ca9b224ed890e6.woff2",
        "bytes": 2629500,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "font-373c2ad15d",
    "excalidrawId": 10117,
    "name": "方正字迹-曾正国行楷繁体",
    "family": "方正字迹-曾正国行楷繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9808728,
    "preview": "/font-previews/font-373c2ad15d.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1040,
      "descender": -280,
      "lineHeight": 1.32
    },
    "source": "其余512款\\其余512款\\方正字迹-曾正国行楷繁体.TTF",
    "sourceSha256": "373c2ad15d6cb4d894398adb175f68c4e4ebd9fda75d0f11c79458e46fb95c6b",
    "files": [
      {
        "name": "0-fcfb44b362642f1ecebecfa990172db0c7db0260d6dd439d77f9a1ceea2d419e.woff2",
        "uri": "/api/library/fonts/font-373c2ad15d/files/0-fcfb44b362642f1ecebecfa990172db0c7db0260d6dd439d77f9a1ceea2d419e.woff2",
        "bytes": 63428,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-59de4aba2488a8dd3b4cece84c17919ad12eb2771160904a0d4f2705982968b7.woff2",
        "uri": "/api/library/fonts/font-373c2ad15d/files/1-59de4aba2488a8dd3b4cece84c17919ad12eb2771160904a0d4f2705982968b7.woff2",
        "bytes": 1799300,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-2ab1ef214c39ea1dfb8d83cc8d0c64e45514af7c833540a586c8bac9e35822f5.woff2",
        "uri": "/api/library/fonts/font-373c2ad15d/files/2-2ab1ef214c39ea1dfb8d83cc8d0c64e45514af7c833540a586c8bac9e35822f5.woff2",
        "bytes": 2572500,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-a5b8e8b262db501e61cd35488ebbffc2e9e420b75f4d55a29389e822588d9afa.woff2",
        "uri": "/api/library/fonts/font-373c2ad15d/files/3-a5b8e8b262db501e61cd35488ebbffc2e9e420b75f4d55a29389e822588d9afa.woff2",
        "bytes": 2563500,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-273a7a14ad7227f8844597b006998b7c13c90bf4cee8228065baf9526c33f51f.woff2",
        "uri": "/api/library/fonts/font-373c2ad15d/files/4-273a7a14ad7227f8844597b006998b7c13c90bf4cee8228065baf9526c33f51f.woff2",
        "bytes": 2810000,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "font-1caedd3544",
    "excalidrawId": 10118,
    "name": "方正字迹-朱涛毛笔正楷简体",
    "family": "方正字迹-朱涛毛笔正楷简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2830552,
    "preview": "/font-previews/font-1caedd3544.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 881,
      "descender": -240,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-朱涛毛笔正楷简体.TTF",
    "sourceSha256": "1caedd3544f33d818bf15a80a6c1d8b728213d0350e3d769af4f12313e8eae62",
    "files": [
      {
        "name": "0-8841851c8fb68bc0a3abefbee03282c42c2ffe8b8462227569231e29569a11a6.woff2",
        "uri": "/api/library/fonts/font-1caedd3544/files/0-8841851c8fb68bc0a3abefbee03282c42c2ffe8b8462227569231e29569a11a6.woff2",
        "bytes": 66404,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-23e8c0a868a46d2e3bb897c0777e3c11e6407a7645e186e269a082f8cabaca44.woff2",
        "uri": "/api/library/fonts/font-1caedd3544/files/1-23e8c0a868a46d2e3bb897c0777e3c11e6407a7645e186e269a082f8cabaca44.woff2",
        "bytes": 2764148,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-47aecee033",
    "excalidrawId": 10119,
    "name": "方正字迹-朱涛毛笔正楷繁体",
    "family": "方正字迹-朱涛毛笔正楷繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3098536,
    "preview": "/font-previews/font-47aecee033.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 881,
      "descender": -240,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-朱涛毛笔正楷繁体.TTF",
    "sourceSha256": "47aecee0338c69191b2f7424f2663a6e84dcc837820372898bb7e09487d30148",
    "files": [
      {
        "name": "0-43a5371787853496353067ee943c0c2adc1aee4247242ddf8691eb0207227249.woff2",
        "uri": "/api/library/fonts/font-47aecee033/files/0-43a5371787853496353067ee943c0c2adc1aee4247242ddf8691eb0207227249.woff2",
        "bytes": 66404,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-decb9b8aa95f49b5e08171adcef0f3a0bb07d4c8f678d028a85e0ffb7dd7379f.woff2",
        "uri": "/api/library/fonts/font-47aecee033/files/1-decb9b8aa95f49b5e08171adcef0f3a0bb07d4c8f678d028a85e0ffb7dd7379f.woff2",
        "bytes": 3032132,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-f8b6b2fc0f",
    "excalidrawId": 10120,
    "name": "方正字迹-李太平根隶简体",
    "family": "方正字迹-李太平根隶简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 12161308,
    "preview": "/font-previews/font-f8b6b2fc0f.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 879,
      "descender": -195,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-李太平根隶简体.TTF",
    "sourceSha256": "f8b6b2fc0faac10c0f343f7dc4e6d57ed69e45b8f775f37d51d2ee2828b049eb",
    "files": [
      {
        "name": "0-a84b72945ddcfc37891676cd96aef076f81245c8dfd83ec99d7609406d3f8d1a.woff2",
        "uri": "/api/library/fonts/font-f8b6b2fc0f/files/0-a84b72945ddcfc37891676cd96aef076f81245c8dfd83ec99d7609406d3f8d1a.woff2",
        "bytes": 46740,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-16a3c2e98ebaa99dee886e1ec657ded793a66a54f08a5bf886dfaf31b09bf41f.woff2",
        "uri": "/api/library/fonts/font-f8b6b2fc0f/files/1-16a3c2e98ebaa99dee886e1ec657ded793a66a54f08a5bf886dfaf31b09bf41f.woff2",
        "bytes": 2516168,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5B99"
      },
      {
        "name": "2-e5359818e6390aea474e9d488cd06c56ebac86215e0fa197bcdca807433cdea9.woff2",
        "uri": "/api/library/fonts/font-f8b6b2fc0f/files/2-e5359818e6390aea474e9d488cd06c56ebac86215e0fa197bcdca807433cdea9.woff2",
        "bytes": 2518684,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5B9A-6A80"
      },
      {
        "name": "3-6f4e277bafc6294e704afb8c63023d4f67b2f1a7dfbc548a440fb5f9eb0cf4d0.woff2",
        "uri": "/api/library/fonts/font-f8b6b2fc0f/files/3-6f4e277bafc6294e704afb8c63023d4f67b2f1a7dfbc548a440fb5f9eb0cf4d0.woff2",
        "bytes": 2331756,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6A84-7B4F"
      },
      {
        "name": "4-c36cc3b48b789d31ccf5db3a7fddd37db594bc87faf3af2e7dc148d343e30c22.woff2",
        "uri": "/api/library/fonts/font-f8b6b2fc0f/files/4-c36cc3b48b789d31ccf5db3a7fddd37db594bc87faf3af2e7dc148d343e30c22.woff2",
        "bytes": 2296956,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7B50-8C23"
      },
      {
        "name": "5-c00e5bba9698611eab72ccbfffe6d6705f469152b179996f9f9db5df78562c95.woff2",
        "uri": "/api/library/fonts/font-f8b6b2fc0f/files/5-c00e5bba9698611eab72ccbfffe6d6705f469152b179996f9f9db5df78562c95.woff2",
        "bytes": 2451004,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8C24-9FA0"
      }
    ]
  },
  {
    "slug": "font-9c30e73a4e",
    "excalidrawId": 10121,
    "name": "方正字迹-李太平根隶繁体",
    "family": "方正字迹-李太平根隶繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 12863832,
    "preview": "/font-previews/font-9c30e73a4e.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 879,
      "descender": -195,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-李太平根隶繁体.TTF",
    "sourceSha256": "9c30e73a4e99b01937f17251bba13b9196161a102e6a48db182d89763ba95a30",
    "files": [
      {
        "name": "0-7aecb81bddcd8c1f14f785135b80ca29a6ac933996f52c7e8513472944adb819.woff2",
        "uri": "/api/library/fonts/font-9c30e73a4e/files/0-7aecb81bddcd8c1f14f785135b80ca29a6ac933996f52c7e8513472944adb819.woff2",
        "bytes": 46740,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-782acd3e7d1aaf7956e1ad03a5a2de2878204c94d8c57043299a75f2ce385169.woff2",
        "uri": "/api/library/fonts/font-9c30e73a4e/files/1-782acd3e7d1aaf7956e1ad03a5a2de2878204c94d8c57043299a75f2ce385169.woff2",
        "bytes": 2587220,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5B99"
      },
      {
        "name": "2-e6c215bb22dd1c9ca5e2afe2803e7eb717ec7d451cebc633b2f02c0602f2c232.woff2",
        "uri": "/api/library/fonts/font-9c30e73a4e/files/2-e6c215bb22dd1c9ca5e2afe2803e7eb717ec7d451cebc633b2f02c0602f2c232.woff2",
        "bytes": 2600304,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5B9A-6A80"
      },
      {
        "name": "3-ef561741b084bf645c10e5bffad0fab4071d9f328a31a48b1035a1bdcdca3811.woff2",
        "uri": "/api/library/fonts/font-9c30e73a4e/files/3-ef561741b084bf645c10e5bffad0fab4071d9f328a31a48b1035a1bdcdca3811.woff2",
        "bytes": 2430116,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6A84-7B4F"
      },
      {
        "name": "4-2183a734ad1bc7f7e933ac7f1da854e0e1e4b78cb71f1485afa2c60fddbad255.woff2",
        "uri": "/api/library/fonts/font-9c30e73a4e/files/4-2183a734ad1bc7f7e933ac7f1da854e0e1e4b78cb71f1485afa2c60fddbad255.woff2",
        "bytes": 2471608,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7B50-8C23"
      },
      {
        "name": "5-1d5e4ce8f893c8a51b2d936a536405b3b75ba00bb120e4714a0c6fb6ef7b389f.woff2",
        "uri": "/api/library/fonts/font-9c30e73a4e/files/5-1d5e4ce8f893c8a51b2d936a536405b3b75ba00bb120e4714a0c6fb6ef7b389f.woff2",
        "bytes": 2727844,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8C24-9FA0"
      }
    ]
  },
  {
    "slug": "font-f4e0d410bc",
    "excalidrawId": 10122,
    "name": "方正字迹-杜慧田毛笔楷书简体",
    "family": "方正字迹-杜慧田毛笔楷书简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3632988,
    "preview": "/font-previews/font-f4e0d410bc.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 950,
      "descender": -271,
      "lineHeight": 1.221
    },
    "source": "其余512款\\其余512款\\方正字迹-杜慧田毛笔楷书简体.TTF",
    "sourceSha256": "f4e0d410bc77fef89384bb0b7ead0a6b54eb55f2d02774f41ac5415935db2c5f",
    "files": [
      {
        "name": "0-2179e6906916f9dd978da4ff037444d8627b198875adeff591736890d67df71c.woff2",
        "uri": "/api/library/fonts/font-f4e0d410bc/files/0-2179e6906916f9dd978da4ff037444d8627b198875adeff591736890d67df71c.woff2",
        "bytes": 101676,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-6c520316044e9b3040deac4c47fc3b119d01d480d1761f0bb816da3b7ad38029.woff2",
        "uri": "/api/library/fonts/font-f4e0d410bc/files/1-6c520316044e9b3040deac4c47fc3b119d01d480d1761f0bb816da3b7ad38029.woff2",
        "bytes": 3531312,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-4d25e21083",
    "excalidrawId": 10123,
    "name": "方正字迹-杜慧田草书繁体",
    "family": "方正字迹-杜慧田草书繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 7799472,
    "preview": "/font-previews/font-4d25e21083.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 860,
      "descender": -166,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-杜慧田草书繁体.TTF",
    "sourceSha256": "4d25e21083009639d7e10bb935d161ce966063c7ad4d72b9dc3d890066d1d84a",
    "files": [
      {
        "name": "0-81d0cb4c724ba6df5acf1d405f69a3109287558c451a3100d795a640de44a564.woff2",
        "uri": "/api/library/fonts/font-4d25e21083/files/0-81d0cb4c724ba6df5acf1d405f69a3109287558c451a3100d795a640de44a564.woff2",
        "bytes": 67284,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-a4f0c03e8d8bdd53eb3775eaebfa6f491ecd601f075fcdd260209fed4ac5bf62.woff2",
        "uri": "/api/library/fonts/font-4d25e21083/files/1-a4f0c03e8d8bdd53eb3775eaebfa6f491ecd601f075fcdd260209fed4ac5bf62.woff2",
        "bytes": 2454316,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-316645ae5fd184dbd176941b39250b4a12e948056d370586d5ae283421945598.woff2",
        "uri": "/api/library/fonts/font-4d25e21083/files/2-316645ae5fd184dbd176941b39250b4a12e948056d370586d5ae283421945598.woff2",
        "bytes": 2581784,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-4ce74d21065996db0763c469cf3c7fef80b9413fe250398723d562c7a626569e.woff2",
        "uri": "/api/library/fonts/font-4d25e21083/files/3-4ce74d21065996db0763c469cf3c7fef80b9413fe250398723d562c7a626569e.woff2",
        "bytes": 2696088,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-6bf37abeb5",
    "excalidrawId": 10124,
    "name": "方正字迹-柏求楷书简体",
    "family": "方正字迹-柏求楷书简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1473972,
    "preview": "/font-previews/font-6bf37abeb5.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 224,
      "descender": -56,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-柏求楷书简体.TTF",
    "sourceSha256": "6bf37abeb5616bc9516fc752ef63ae16e72b27542d6b898184ce88d268a8436e",
    "files": [
      {
        "name": "0-dca7c73067032d405a82badf063288713622254d9f580ad1ed5c4c8801ab5b30.woff2",
        "uri": "/api/library/fonts/font-6bf37abeb5/files/0-dca7c73067032d405a82badf063288713622254d9f580ad1ed5c4c8801ab5b30.woff2",
        "bytes": 1473972,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-bf577a469d",
    "excalidrawId": 10125,
    "name": "方正字迹-栋隶简体",
    "family": "方正字迹-栋隶简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4394096,
    "preview": "/font-previews/font-bf577a469d.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 874,
      "descender": -220,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-栋隶简体.TTF",
    "sourceSha256": "bf577a469ddff88914406ef86e45443d83b84fdc7944d19086c15e7357d19a79",
    "files": [
      {
        "name": "0-eb23ab55f3b33e5a993b31233f7451ade6672a17cb62bafbad1ec63f2bb8dd77.woff2",
        "uri": "/api/library/fonts/font-bf577a469d/files/0-eb23ab55f3b33e5a993b31233f7451ade6672a17cb62bafbad1ec63f2bb8dd77.woff2",
        "bytes": 60136,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-0dbd801c3daf43384b0c63f3af326112486f5f761b32477a796065d060f7bd21.woff2",
        "uri": "/api/library/fonts/font-bf577a469d/files/1-0dbd801c3daf43384b0c63f3af326112486f5f761b32477a796065d060f7bd21.woff2",
        "bytes": 4333960,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-42306eebff",
    "excalidrawId": 10126,
    "name": "方正字迹-栋隶繁体",
    "family": "方正字迹-栋隶繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6263452,
    "preview": "/font-previews/font-42306eebff.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 874,
      "descender": -220,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-栋隶繁体.TTF",
    "sourceSha256": "42306eebff03c3f17508d9dcc8778637ae370d922ad28d1f5d4b8a6f4dffa620",
    "files": [
      {
        "name": "0-61b43bd543c851a858685804685ef15d1571b4d215b9c3a3d92cb8f05f641d64.woff2",
        "uri": "/api/library/fonts/font-42306eebff/files/0-61b43bd543c851a858685804685ef15d1571b4d215b9c3a3d92cb8f05f641d64.woff2",
        "bytes": 60140,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-69bab89de9df46e13caf372cf4d19832a9499273980bcd3dabcb9ebbb08fae34.woff2",
        "uri": "/api/library/fonts/font-42306eebff/files/1-69bab89de9df46e13caf372cf4d19832a9499273980bcd3dabcb9ebbb08fae34.woff2",
        "bytes": 2716312,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-8910b151d2bddf8fd972f1ba796aab18ca99fb3574f530789d748b4c77f949fc.woff2",
        "uri": "/api/library/fonts/font-42306eebff/files/2-8910b151d2bddf8fd972f1ba796aab18ca99fb3574f530789d748b4c77f949fc.woff2",
        "bytes": 3487000,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-30eccefe5f",
    "excalidrawId": 10127,
    "name": "方正字迹-潇洒隶书繁体",
    "family": "方正字迹-潇洒隶书繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9747600,
    "preview": "/font-previews/font-30eccefe5f.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 934,
      "descender": -140,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-潇洒隶书繁体.TTF",
    "sourceSha256": "30eccefe5f914931f99c756db42979bbc407598bbbb6aecf669199f1d91c424d",
    "files": [
      {
        "name": "0-76674aac309734f0c77c5dae2d62e923b5dacd7cd4559ea21e3f5e52d6cdd198.woff2",
        "uri": "/api/library/fonts/font-30eccefe5f/files/0-76674aac309734f0c77c5dae2d62e923b5dacd7cd4559ea21e3f5e52d6cdd198.woff2",
        "bytes": 63732,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-66d59defdaaa3d4a1e62434353d18e1e4ddc37ea040ee40d0459c45a62a4b4d7.woff2",
        "uri": "/api/library/fonts/font-30eccefe5f/files/1-66d59defdaaa3d4a1e62434353d18e1e4ddc37ea040ee40d0459c45a62a4b4d7.woff2",
        "bytes": 3024524,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-89f876f685e0128afae7446e394733660547a733988fd750984feb3433c10392.woff2",
        "uri": "/api/library/fonts/font-30eccefe5f/files/2-89f876f685e0128afae7446e394733660547a733988fd750984feb3433c10392.woff2",
        "bytes": 3204768,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-0fb61270dba29b78e5c0a368a5c68d60fc5609ab2668cea665434e6524f9548d.woff2",
        "uri": "/api/library/fonts/font-30eccefe5f/files/3-0fb61270dba29b78e5c0a368a5c68d60fc5609ab2668cea665434e6524f9548d.woff2",
        "bytes": 3454576,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-90d02eaf09",
    "excalidrawId": 10128,
    "name": "方正字迹-牟氏瘦隶简体",
    "family": "方正字迹-牟氏瘦隶简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4908532,
    "preview": "/font-previews/font-90d02eaf09.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 864,
      "descender": -162,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-牟氏瘦隶简体.TTF",
    "sourceSha256": "90d02eaf09a520dbd5ea2a210a25f3afb751f22bc8c97265b9649159a6a29336",
    "files": [
      {
        "name": "0-841f24c57932608eaa390979e4c3b3aaed35ca4500e77087d33b87fd8810118e.woff2",
        "uri": "/api/library/fonts/font-90d02eaf09/files/0-841f24c57932608eaa390979e4c3b3aaed35ca4500e77087d33b87fd8810118e.woff2",
        "bytes": 60280,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-acbfd3c7dd51033d198fb07448be753c7b65f11f52dc9e93e0cef1bcc9d2dbb9.woff2",
        "uri": "/api/library/fonts/font-90d02eaf09/files/1-acbfd3c7dd51033d198fb07448be753c7b65f11f52dc9e93e0cef1bcc9d2dbb9.woff2",
        "bytes": 4848252,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-83385738cc",
    "excalidrawId": 10129,
    "name": "方正字迹-牟氏瘦隶繁体",
    "family": "方正字迹-牟氏瘦隶繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5203652,
    "preview": "/font-previews/font-83385738cc.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 864,
      "descender": -162,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-牟氏瘦隶繁体.TTF",
    "sourceSha256": "83385738cc3fe2f55bb64d15045ad3efa3fe48814bee09dd316532fc1b00130c",
    "files": [
      {
        "name": "0-f7c5b3bcb4343cd3b5841a5e52ade2bf6616a1f842c7e87cef1affd91fe29724.woff2",
        "uri": "/api/library/fonts/font-83385738cc/files/0-f7c5b3bcb4343cd3b5841a5e52ade2bf6616a1f842c7e87cef1affd91fe29724.woff2",
        "bytes": 60280,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-c22340541c8fb0e13659edfcc0a5c31b1b27221c076ddbfadd32d79125bec5f0.woff2",
        "uri": "/api/library/fonts/font-83385738cc/files/1-c22340541c8fb0e13659edfcc0a5c31b1b27221c076ddbfadd32d79125bec5f0.woff2",
        "bytes": 2397376,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-1bc01ff8047ed2d7f1ec5d2ca627a20df723a777121631d9cd657458acc7deb1.woff2",
        "uri": "/api/library/fonts/font-83385738cc/files/2-1bc01ff8047ed2d7f1ec5d2ca627a20df723a777121631d9cd657458acc7deb1.woff2",
        "bytes": 2745996,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-6280dacd5d",
    "excalidrawId": 10130,
    "name": "方正字迹-童体毛笔",
    "family": "方正字迹-童体毛笔",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2213720,
    "preview": "/font-previews/font-6280dacd5d.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 866,
      "descender": -271,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-童体毛笔.ttf",
    "sourceSha256": "6280dacd5db5a77e84065482bc28bc17122b2b4711bb8f598fdc0b1afcd61427",
    "files": [
      {
        "name": "0-339749dd7d558cd1746bec0799595bcb97c0059e16197b16d46c24c73e9c3a17.woff2",
        "uri": "/api/library/fonts/font-6280dacd5d/files/0-339749dd7d558cd1746bec0799595bcb97c0059e16197b16d46c24c73e9c3a17.woff2",
        "bytes": 2213720,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-39d4fd66b3",
    "excalidrawId": 10131,
    "name": "方正字迹-童佬简体",
    "family": "方正字迹-童佬简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3861396,
    "preview": "/font-previews/font-39d4fd66b3.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 904,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-童佬简体.TTF",
    "sourceSha256": "39d4fd66b3e238996ed514a4eb462a0c8288050ccb7975a43f4cd806a4b5d7fe",
    "files": [
      {
        "name": "0-96c96199fe459d8fa354d09d125ac59d8492203e5baedc37682113a17e7fc166.woff2",
        "uri": "/api/library/fonts/font-39d4fd66b3/files/0-96c96199fe459d8fa354d09d125ac59d8492203e5baedc37682113a17e7fc166.woff2",
        "bytes": 67648,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-091fa8ca8cac4e17a6c310661e230cf8025dee1d55d0a85d176b8aef428c3872.woff2",
        "uri": "/api/library/fonts/font-39d4fd66b3/files/1-091fa8ca8cac4e17a6c310661e230cf8025dee1d55d0a85d176b8aef428c3872.woff2",
        "bytes": 3793748,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-0d1522d6b9",
    "excalidrawId": 10132,
    "name": "方正字迹-童佬繁体",
    "family": "方正字迹-童佬繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4130572,
    "preview": "/font-previews/font-0d1522d6b9.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 904,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-童佬繁体.TTF",
    "sourceSha256": "0d1522d6b9ce3fe6aa4a939b8a92e6f644f3a7d9ac1735210c527fb2636a6717",
    "files": [
      {
        "name": "0-f88600ebeaebc9706e307a6aa1d8fd7db36df81d72d708271f95aca1dad41609.woff2",
        "uri": "/api/library/fonts/font-0d1522d6b9/files/0-f88600ebeaebc9706e307a6aa1d8fd7db36df81d72d708271f95aca1dad41609.woff2",
        "bytes": 67644,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-059e9f6ea730723af67bb1e6424e821ba59938c9f24ae8c4e9968e347b627882.woff2",
        "uri": "/api/library/fonts/font-0d1522d6b9/files/1-059e9f6ea730723af67bb1e6424e821ba59938c9f24ae8c4e9968e347b627882.woff2",
        "bytes": 4062928,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-7311e182c2",
    "excalidrawId": 10133,
    "name": "方正字迹-管峻楷书简体",
    "family": "方正字迹-管峻楷书简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3466184,
    "preview": "/font-previews/font-7311e182c2.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 889,
      "descender": -140,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-管峻楷书简体.TTF",
    "sourceSha256": "7311e182c24ffcfd710417d1591449ad53a7f957ecac2b671d4d77b5cd03fa68",
    "files": [
      {
        "name": "0-b4ba602055c4dfba0444cb6a0005c27d930ad674a03477f3ef8b2165eec84041.woff2",
        "uri": "/api/library/fonts/font-7311e182c2/files/0-b4ba602055c4dfba0444cb6a0005c27d930ad674a03477f3ef8b2165eec84041.woff2",
        "bytes": 61380,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-c0f4673101bc86fbf67005763ee001ed24c8724062f458c30d408af94680107e.woff2",
        "uri": "/api/library/fonts/font-7311e182c2/files/1-c0f4673101bc86fbf67005763ee001ed24c8724062f458c30d408af94680107e.woff2",
        "bytes": 3404804,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-a21a662024",
    "excalidrawId": 10134,
    "name": "方正字迹-管峻楷书繁体",
    "family": "方正字迹-管峻楷书繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3771972,
    "preview": "/font-previews/font-a21a662024.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 889,
      "descender": -140,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-管峻楷书繁体.TTF",
    "sourceSha256": "a21a6620241da9f4c33f5ad4fa8922b14acce2e6047b7685a31d60d9201d3062",
    "files": [
      {
        "name": "0-655fc1fc5a930c4bbd786ee95d279633e7cc213cad92e99aeb6423caf117282c.woff2",
        "uri": "/api/library/fonts/font-a21a662024/files/0-655fc1fc5a930c4bbd786ee95d279633e7cc213cad92e99aeb6423caf117282c.woff2",
        "bytes": 61380,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-cedeef95b1e298b617dc6e64d18527deb4ef7e13b5d93f6d2143007006a936ad.woff2",
        "uri": "/api/library/fonts/font-a21a662024/files/1-cedeef95b1e298b617dc6e64d18527deb4ef7e13b5d93f6d2143007006a936ad.woff2",
        "bytes": 3710592,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-d99f01bb25",
    "excalidrawId": 10135,
    "name": "方正字迹-豪放行书简体",
    "family": "方正字迹-豪放行书简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 8467216,
    "preview": "/font-previews/font-d99f01bb25.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 931,
      "descender": -190,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-豪放行书简体.TTF",
    "sourceSha256": "d99f01bb2571e98797e63fcacba1e53b754d8e0e0b1fb795895eee86f9cc9d83",
    "files": [
      {
        "name": "0-7ea063c43cb14749068d8058edef866c2efbcb879b3fd83ba3b80bce658f42f5.woff2",
        "uri": "/api/library/fonts/font-d99f01bb25/files/0-7ea063c43cb14749068d8058edef866c2efbcb879b3fd83ba3b80bce658f42f5.woff2",
        "bytes": 62132,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-ff1bd47b93e1cdcb64ce565fcd2c529ed4066df1a822603916e42a1017a96d50.woff2",
        "uri": "/api/library/fonts/font-d99f01bb25/files/1-ff1bd47b93e1cdcb64ce565fcd2c529ed4066df1a822603916e42a1017a96d50.woff2",
        "bytes": 2508716,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-f7bb1af325c641307954fc1d4b6fb07b2e176c1d990eb4100b992f05d08e1bea.woff2",
        "uri": "/api/library/fonts/font-d99f01bb25/files/2-f7bb1af325c641307954fc1d4b6fb07b2e176c1d990eb4100b992f05d08e1bea.woff2",
        "bytes": 2868412,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-8b3065d0e57410db3b170a93ea062b12e81d3728d345952d934f8b7d3afbf9af.woff2",
        "uri": "/api/library/fonts/font-d99f01bb25/files/3-8b3065d0e57410db3b170a93ea062b12e81d3728d345952d934f8b7d3afbf9af.woff2",
        "bytes": 3027956,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-65a5f00400",
    "excalidrawId": 10136,
    "name": "方正字迹-豪放行书繁体",
    "family": "方正字迹-豪放行书繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9085420,
    "preview": "/font-previews/font-65a5f00400.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 931,
      "descender": -190,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-豪放行书繁体.TTF",
    "sourceSha256": "65a5f00400fbfd42f22ac0de614c6abe80885bebf70c48e86ef6e887b693054c",
    "files": [
      {
        "name": "0-d64c69df23f39bb2c0c19e760c17e2a46784d0afd20e98375b6729e36b933c5e.woff2",
        "uri": "/api/library/fonts/font-65a5f00400/files/0-d64c69df23f39bb2c0c19e760c17e2a46784d0afd20e98375b6729e36b933c5e.woff2",
        "bytes": 62132,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-4cd166d0621d7f470edeace57a9e1420c3005f56a9c7af595dd37b08c62b24ed.woff2",
        "uri": "/api/library/fonts/font-65a5f00400/files/1-4cd166d0621d7f470edeace57a9e1420c3005f56a9c7af595dd37b08c62b24ed.woff2",
        "bytes": 2720940,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-76717de514ab3ab1eb0b8c00a26ed58eff53b7ccabe98245977e58bfc8018374.woff2",
        "uri": "/api/library/fonts/font-65a5f00400/files/2-76717de514ab3ab1eb0b8c00a26ed58eff53b7ccabe98245977e58bfc8018374.woff2",
        "bytes": 3029808,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-1acde48226efc3d8a50038b0b0f7631000e2353149c17cbd52b48f59bed2c683.woff2",
        "uri": "/api/library/fonts/font-65a5f00400/files/3-1acde48226efc3d8a50038b0b0f7631000e2353149c17cbd52b48f59bed2c683.woff2",
        "bytes": 3272540,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-6f3c58e5b9",
    "excalidrawId": 10137,
    "name": "方正字迹-邢体草书简体",
    "family": "方正字迹-邢体草书简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5659632,
    "preview": "/font-previews/font-6f3c58e5b9.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 940,
      "descender": -281,
      "lineHeight": 1.221
    },
    "source": "其余512款\\其余512款\\方正字迹-邢体草书简体.TTF",
    "sourceSha256": "6f3c58e5b9ac1e855d14e09627becaca897cf2f5764c7b0b520afe5b5ee3495b",
    "files": [
      {
        "name": "0-08495d1cdc1e17f7bdde679a7351b1aaa1545efa7c25c1be086c0665348f692f.woff2",
        "uri": "/api/library/fonts/font-6f3c58e5b9/files/0-08495d1cdc1e17f7bdde679a7351b1aaa1545efa7c25c1be086c0665348f692f.woff2",
        "bytes": 140256,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-868f86fd963695d39e21d6aea639f4f71827d74ba0635a6748dac2946bc49bc0.woff2",
        "uri": "/api/library/fonts/font-6f3c58e5b9/files/1-868f86fd963695d39e21d6aea639f4f71827d74ba0635a6748dac2946bc49bc0.woff2",
        "bytes": 2619616,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-0c8fce79de53195b1c6d9f80b19b62d03ebe40d2d48d7904a0858fe8539574b6.woff2",
        "uri": "/api/library/fonts/font-6f3c58e5b9/files/2-0c8fce79de53195b1c6d9f80b19b62d03ebe40d2d48d7904a0858fe8539574b6.woff2",
        "bytes": 2899760,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-a59d04afa7",
    "excalidrawId": 10138,
    "name": "方正字迹-邢体草书繁体",
    "family": "方正字迹-邢体草书繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5900920,
    "preview": "/font-previews/font-a59d04afa7.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 940,
      "descender": -281,
      "lineHeight": 1.221
    },
    "source": "其余512款\\其余512款\\方正字迹-邢体草书繁体.TTF",
    "sourceSha256": "a59d04afa74dfe7a6533898c63f494c5d4d10cb53d4a051a6cbc01a4285b9f48",
    "files": [
      {
        "name": "0-56132eb14b0f8c887c8f0b3f220e41f8a80eceb937dec7138b89084365c38ddf.woff2",
        "uri": "/api/library/fonts/font-a59d04afa7/files/0-56132eb14b0f8c887c8f0b3f220e41f8a80eceb937dec7138b89084365c38ddf.woff2",
        "bytes": 140256,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-2f20e8cffcccd9f11260f07d05da5f2e4594609c3a07230fafa16addccc30059.woff2",
        "uri": "/api/library/fonts/font-a59d04afa7/files/1-2f20e8cffcccd9f11260f07d05da5f2e4594609c3a07230fafa16addccc30059.woff2",
        "bytes": 2737844,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-75445726beffcf875ff3e78ec941ee7bdee8110fdce77f2c6fdf7e4f35b17767.woff2",
        "uri": "/api/library/fonts/font-a59d04afa7/files/2-75445726beffcf875ff3e78ec941ee7bdee8110fdce77f2c6fdf7e4f35b17767.woff2",
        "bytes": 3022820,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-fe903ba028",
    "excalidrawId": 10139,
    "name": "方正字迹-邢体隶一简体",
    "family": "方正字迹-邢体隶一简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6022656,
    "preview": "/font-previews/font-fe903ba028.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1027,
      "descender": -271,
      "lineHeight": 1.298
    },
    "source": "其余512款\\其余512款\\方正字迹-邢体隶一简体.ttf",
    "sourceSha256": "fe903ba028495dbdac64cd8a7dd088b01e814b267dbe03edc8025f9879b35655",
    "files": [
      {
        "name": "0-1ea3ef4b4dd6b9363296a0461e521e78d6ff1bc01914c46b9f83123a38131b11.woff2",
        "uri": "/api/library/fonts/font-fe903ba028/files/0-1ea3ef4b4dd6b9363296a0461e521e78d6ff1bc01914c46b9f83123a38131b11.woff2",
        "bytes": 128368,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-c48c0db5daa407f8f9095dcb7b743153aea8ed106f5afad833b9a59b9f3635a5.woff2",
        "uri": "/api/library/fonts/font-fe903ba028/files/1-c48c0db5daa407f8f9095dcb7b743153aea8ed106f5afad833b9a59b9f3635a5.woff2",
        "bytes": 2774224,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-8d7d7cd8d8a28c080dd29bb049d5825fdc1a93cfce202b64e14a14d90f300ed7.woff2",
        "uri": "/api/library/fonts/font-fe903ba028/files/2-8d7d7cd8d8a28c080dd29bb049d5825fdc1a93cfce202b64e14a14d90f300ed7.woff2",
        "bytes": 3120064,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-7514e3d261",
    "excalidrawId": 10140,
    "name": "方正字迹-邢体隶一繁体",
    "family": "方正字迹-邢体隶一繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6403688,
    "preview": "/font-previews/font-7514e3d261.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1027,
      "descender": -271,
      "lineHeight": 1.298
    },
    "source": "其余512款\\其余512款\\方正字迹-邢体隶一繁体.TTF",
    "sourceSha256": "7514e3d261a1f070d5796a11c64178fbad175274fd1289f055460ffb62ac3936",
    "files": [
      {
        "name": "0-689e3753a1f07291858a82c64caf8fd164bf06205b16ad25239a2e3a50563906.woff2",
        "uri": "/api/library/fonts/font-7514e3d261/files/0-689e3753a1f07291858a82c64caf8fd164bf06205b16ad25239a2e3a50563906.woff2",
        "bytes": 128368,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-55005501b6d36757d1a50115e205c47fbbfa11e3f17398a5d58f4a3a431a4646.woff2",
        "uri": "/api/library/fonts/font-7514e3d261/files/1-55005501b6d36757d1a50115e205c47fbbfa11e3f17398a5d58f4a3a431a4646.woff2",
        "bytes": 2938724,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-13e56b30839e0f836ce836591525b4e0c211f2fc7a29be028333d8717b07e14e.woff2",
        "uri": "/api/library/fonts/font-7514e3d261/files/2-13e56b30839e0f836ce836591525b4e0c211f2fc7a29be028333d8717b07e14e.woff2",
        "bytes": 3336596,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-d1858fb590",
    "excalidrawId": 10141,
    "name": "方正字迹-邢体隶二简体",
    "family": "方正字迹-邢体隶二简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6034668,
    "preview": "/font-previews/font-d1858fb590.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 950,
      "descender": -285,
      "lineHeight": 1.235
    },
    "source": "其余512款\\其余512款\\方正字迹-邢体隶二简体.ttf",
    "sourceSha256": "d1858fb590483e12d2bdea339287e4a289e0455e4329f76b54a6a1382dd9f00e",
    "files": [
      {
        "name": "0-7ba314b57c6bddeecc18d812b3310a2174a71b67bdd7cddde1e1340327ec6e63.woff2",
        "uri": "/api/library/fonts/font-d1858fb590/files/0-7ba314b57c6bddeecc18d812b3310a2174a71b67bdd7cddde1e1340327ec6e63.woff2",
        "bytes": 131304,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-5c455f1fdab758c6493ecadcd107f03c65bb34f64a1a78e9db4ffba5fecb3dd8.woff2",
        "uri": "/api/library/fonts/font-d1858fb590/files/1-5c455f1fdab758c6493ecadcd107f03c65bb34f64a1a78e9db4ffba5fecb3dd8.woff2",
        "bytes": 2808796,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-aafdee9fd9c3a9544cd5674bd9c685b820710645ad2be32543199c46161f3ad1.woff2",
        "uri": "/api/library/fonts/font-d1858fb590/files/2-aafdee9fd9c3a9544cd5674bd9c685b820710645ad2be32543199c46161f3ad1.woff2",
        "bytes": 3094568,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-c0a33dcf8d",
    "excalidrawId": 10142,
    "name": "方正字迹-邢体隶二繁体",
    "family": "方正字迹-邢体隶二繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6457848,
    "preview": "/font-previews/font-c0a33dcf8d.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 950,
      "descender": -285,
      "lineHeight": 1.235
    },
    "source": "其余512款\\其余512款\\方正字迹-邢体隶二繁体.TTF",
    "sourceSha256": "c0a33dcf8d18f713e2be4cbffb54351786e8acb020df9115eb29f62a308f32be",
    "files": [
      {
        "name": "0-f56d788d4d396311af68f5242cb166e186045dcb7d51716f85e3412ead5cf175.woff2",
        "uri": "/api/library/fonts/font-c0a33dcf8d/files/0-f56d788d4d396311af68f5242cb166e186045dcb7d51716f85e3412ead5cf175.woff2",
        "bytes": 131308,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-2965886d720e3122f6ad33a3e10ba09d0d3015ae1257dcb326ed28d28ab99d77.woff2",
        "uri": "/api/library/fonts/font-c0a33dcf8d/files/1-2965886d720e3122f6ad33a3e10ba09d0d3015ae1257dcb326ed28d28ab99d77.woff2",
        "bytes": 2978748,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-8d1fafcdcdb4bf719bacb93cf3a3dea846eeec8f2fc3c0cf449f0039826a3c39.woff2",
        "uri": "/api/library/fonts/font-c0a33dcf8d/files/2-8d1fafcdcdb4bf719bacb93cf3a3dea846eeec8f2fc3c0cf449f0039826a3c39.woff2",
        "bytes": 3347792,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-9d3bfece06",
    "excalidrawId": 10143,
    "name": "方正字迹-邱氏粗瘦金书简体",
    "family": "方正字迹-邱氏粗瘦金书简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3960376,
    "preview": "/font-previews/font-9d3bfece06.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 962,
      "descender": -185,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-邱氏粗瘦金书简体.TTF",
    "sourceSha256": "9d3bfece0686f4d9fe70f23b16f610e7948f524d3c122a58553dfe6a094f91c6",
    "files": [
      {
        "name": "0-ce3304ea40de7fa332c54975390bfb8d6065f28d1fb4fe5a2423aa9ea0b29bb7.woff2",
        "uri": "/api/library/fonts/font-9d3bfece06/files/0-ce3304ea40de7fa332c54975390bfb8d6065f28d1fb4fe5a2423aa9ea0b29bb7.woff2",
        "bytes": 102904,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-3a92760035230df47fd42de1e88d7a4d663aa6298cced7e4ebd9256faa7299cb.woff2",
        "uri": "/api/library/fonts/font-9d3bfece06/files/1-3a92760035230df47fd42de1e88d7a4d663aa6298cced7e4ebd9256faa7299cb.woff2",
        "bytes": 3857472,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-0d7b0296eb",
    "excalidrawId": 10144,
    "name": "方正字迹-长江行书简体",
    "family": "方正字迹-长江行书简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9099884,
    "preview": "/font-previews/font-0d7b0296eb.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 896,
      "descender": -190,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-长江行书简体.TTF",
    "sourceSha256": "0d7b0296ebb6d83c1f1f29dd8f0ddfdd1de5211bfba59abc1cd9bcaab1469e83",
    "files": [
      {
        "name": "0-4ce0c56854108de46d1ac954062048bbab516b20b9bb00eaef42918580000571.woff2",
        "uri": "/api/library/fonts/font-0d7b0296eb/files/0-4ce0c56854108de46d1ac954062048bbab516b20b9bb00eaef42918580000571.woff2",
        "bytes": 49788,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-830d8346bd8ee9e6f5eabc67e3ce7eec6a89b1266635142bbca90e7d5741a406.woff2",
        "uri": "/api/library/fonts/font-0d7b0296eb/files/1-830d8346bd8ee9e6f5eabc67e3ce7eec6a89b1266635142bbca90e7d5741a406.woff2",
        "bytes": 2121100,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-5742dd7612037132ed392c0b33b148d2d345be5f781546a4cb412e0b6e2bf3c7.woff2",
        "uri": "/api/library/fonts/font-0d7b0296eb/files/2-5742dd7612037132ed392c0b33b148d2d345be5f781546a4cb412e0b6e2bf3c7.woff2",
        "bytes": 2256996,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-3240fc02d5224427e296ce9a80fbd470b0af5b9b64661eeb2347c27a1e8f42a6.woff2",
        "uri": "/api/library/fonts/font-0d7b0296eb/files/3-3240fc02d5224427e296ce9a80fbd470b0af5b9b64661eeb2347c27a1e8f42a6.woff2",
        "bytes": 2267460,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-e6a441bed9c8b918fd4c8745749ee0f13a0068d270885b158aa10ec6a24a3184.woff2",
        "uri": "/api/library/fonts/font-0d7b0296eb/files/4-e6a441bed9c8b918fd4c8745749ee0f13a0068d270885b158aa10ec6a24a3184.woff2",
        "bytes": 2404540,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "font-d5e674202d",
    "excalidrawId": 10145,
    "name": "方正字迹-长江行书繁体",
    "family": "方正字迹-长江行书繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9578696,
    "preview": "/font-previews/font-d5e674202d.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 896,
      "descender": -190,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-长江行书繁体.TTF",
    "sourceSha256": "d5e674202dbce6040d2c5018c10273cd1711ad8b100e36d674b38caaae26d715",
    "files": [
      {
        "name": "0-2bf0c7a84fbd19b565200b2198ccaf4b3c906354a6bcd0679d4f00638043e802.woff2",
        "uri": "/api/library/fonts/font-d5e674202d/files/0-2bf0c7a84fbd19b565200b2198ccaf4b3c906354a6bcd0679d4f00638043e802.woff2",
        "bytes": 49800,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-76386c8f32ee673605af27a3e7a085fd18fffad11f7ac9601eae5310b1c971f6.woff2",
        "uri": "/api/library/fonts/font-d5e674202d/files/1-76386c8f32ee673605af27a3e7a085fd18fffad11f7ac9601eae5310b1c971f6.woff2",
        "bytes": 2215012,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-fe3f4e574d9590582adf19c414fb499d6fbb8c1a3ce84d0eb55a75ae63d05576.woff2",
        "uri": "/api/library/fonts/font-d5e674202d/files/2-fe3f4e574d9590582adf19c414fb499d6fbb8c1a3ce84d0eb55a75ae63d05576.woff2",
        "bytes": 2334460,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-b473929864e37f8adf3fd33b9d0ff0d48716099a323103e0b7cf57deacecdc3d.woff2",
        "uri": "/api/library/fonts/font-d5e674202d/files/3-b473929864e37f8adf3fd33b9d0ff0d48716099a323103e0b7cf57deacecdc3d.woff2",
        "bytes": 2385164,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-7dadfba24a22f124a16d818455674c5c5fce61a805938d0415e07be731053977.woff2",
        "uri": "/api/library/fonts/font-d5e674202d/files/4-7dadfba24a22f124a16d818455674c5c5fce61a805938d0415e07be731053977.woff2",
        "bytes": 2594260,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "font-fb0b82a847",
    "excalidrawId": 10146,
    "name": "方正字迹-陈代明行楷简体",
    "family": "方正字迹-陈代明行楷简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2326924,
    "preview": "/font-previews/font-fb0b82a847.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 946,
      "descender": -199,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-陈代明行楷简体.TTF",
    "sourceSha256": "fb0b82a847b3fdc0ae1d3b74cbd80e9f65b7b1c6a8049334614ffac44f642a79",
    "files": [
      {
        "name": "0-54853bc2206f856595e1a403bd2a9505be86b48ce726eb8a69fdb5bf29740211.woff2",
        "uri": "/api/library/fonts/font-fb0b82a847/files/0-54853bc2206f856595e1a403bd2a9505be86b48ce726eb8a69fdb5bf29740211.woff2",
        "bytes": 2326924,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-24d50a2b8c",
    "excalidrawId": 10147,
    "name": "方正字迹-陶建华魏碑简体",
    "family": "方正字迹-陶建华魏碑简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5767976,
    "preview": "/font-previews/font-24d50a2b8c.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 866,
      "descender": -325,
      "lineHeight": 1.191
    },
    "source": "其余512款\\其余512款\\方正字迹-陶建华魏碑简体.TTF",
    "sourceSha256": "24d50a2b8cd61a001f2fbc77077d908f78fed38fdc910208637341564b83ebe1",
    "files": [
      {
        "name": "0-12d5bc3eccfb2d346cefb8e2227bed2d52bc4f29de232722844ce6b92f933219.woff2",
        "uri": "/api/library/fonts/font-24d50a2b8c/files/0-12d5bc3eccfb2d346cefb8e2227bed2d52bc4f29de232722844ce6b92f933219.woff2",
        "bytes": 63632,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-f5cc29471d65f449a3d04223e3fb5baf58102a7b039fe982e8e3d99a38d240d3.woff2",
        "uri": "/api/library/fonts/font-24d50a2b8c/files/1-f5cc29471d65f449a3d04223e3fb5baf58102a7b039fe982e8e3d99a38d240d3.woff2",
        "bytes": 2597176,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-004f2f58d8a319bf88a40021a796c785c998cf01a4c2a1dd3db557730ab199eb.woff2",
        "uri": "/api/library/fonts/font-24d50a2b8c/files/2-004f2f58d8a319bf88a40021a796c785c998cf01a4c2a1dd3db557730ab199eb.woff2",
        "bytes": 3107168,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-44b0e171a6",
    "excalidrawId": 10148,
    "name": "方正字迹-陶建华魏碑繁体",
    "family": "方正字迹-陶建华魏碑繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6306008,
    "preview": "/font-previews/font-44b0e171a6.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 866,
      "descender": -325,
      "lineHeight": 1.191
    },
    "source": "其余512款\\其余512款\\方正字迹-陶建华魏碑繁体.TTF",
    "sourceSha256": "44b0e171a6fc569a774c26fcd50913a7d69c0930670c5be1cf22f72eaa377f8e",
    "files": [
      {
        "name": "0-860f71e95b8b4476e00d7f387d57943f473e999992ded2b4424f9730749144d7.woff2",
        "uri": "/api/library/fonts/font-44b0e171a6/files/0-860f71e95b8b4476e00d7f387d57943f473e999992ded2b4424f9730749144d7.woff2",
        "bytes": 63628,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-bfcf497fd4982172db42e31468b60ed5be8037e0a0a6f3870b060dcc48d75449.woff2",
        "uri": "/api/library/fonts/font-44b0e171a6/files/1-bfcf497fd4982172db42e31468b60ed5be8037e0a0a6f3870b060dcc48d75449.woff2",
        "bytes": 2842192,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-2c1cb924023eaacc17339e3bbfb576b26ffb7acc97a2d8543f6e55160400b673.woff2",
        "uri": "/api/library/fonts/font-44b0e171a6/files/2-2c1cb924023eaacc17339e3bbfb576b26ffb7acc97a2d8543f6e55160400b673.woff2",
        "bytes": 3400188,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-0b47c66478",
    "excalidrawId": 10149,
    "name": "方正字迹-鸿飞汉魏简体",
    "family": "方正字迹-鸿飞汉魏简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6998028,
    "preview": "/font-previews/font-0b47c66478.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -231,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-鸿飞汉魏简体.TTF",
    "sourceSha256": "0b47c66478055264dbb34867592a4b086cbd1125218a0b8922c58a57644069ba",
    "files": [
      {
        "name": "0-60068c350649d827f8c0800ec14bab2551e8494cd5dcf9e8dcc694fdbf099f9b.woff2",
        "uri": "/api/library/fonts/font-0b47c66478/files/0-60068c350649d827f8c0800ec14bab2551e8494cd5dcf9e8dcc694fdbf099f9b.woff2",
        "bytes": 64716,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-37f37c9cf8c8b0cd03cdbc0e8be51eb06874ae4422d4b58fea89a5db4cbdb620.woff2",
        "uri": "/api/library/fonts/font-0b47c66478/files/1-37f37c9cf8c8b0cd03cdbc0e8be51eb06874ae4422d4b58fea89a5db4cbdb620.woff2",
        "bytes": 2154016,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-82b9501069f11320d1b5490747cd2edcd35a547caa94ed439a3f9d0473f15d05.woff2",
        "uri": "/api/library/fonts/font-0b47c66478/files/2-82b9501069f11320d1b5490747cd2edcd35a547caa94ed439a3f9d0473f15d05.woff2",
        "bytes": 2385756,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-0d54e242cb058794d83c3c52800e079846686457e9883e15e692b0c922003e59.woff2",
        "uri": "/api/library/fonts/font-0b47c66478/files/3-0d54e242cb058794d83c3c52800e079846686457e9883e15e692b0c922003e59.woff2",
        "bytes": 2393540,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-6061354e61",
    "excalidrawId": 10150,
    "name": "方正字迹-鸿飞汉魏繁体",
    "family": "方正字迹-鸿飞汉魏繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 7317960,
    "preview": "/font-previews/font-6061354e61.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 879,
      "descender": -231,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-鸿飞汉魏繁体.TTF",
    "sourceSha256": "6061354e61ded6acbb000f20d12178e8ab4bdeb026b16bada53c182e6061fd4a",
    "files": [
      {
        "name": "0-effcc0db4ea667518988c67f144c26e8822becf05ef2b10d94c3a1bcc0f689f3.woff2",
        "uri": "/api/library/fonts/font-6061354e61/files/0-effcc0db4ea667518988c67f144c26e8822becf05ef2b10d94c3a1bcc0f689f3.woff2",
        "bytes": 64712,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-56b0b516db83d477e28c92050f771df8ca648c8a217553b6796de0a9f640d353.woff2",
        "uri": "/api/library/fonts/font-6061354e61/files/1-56b0b516db83d477e28c92050f771df8ca648c8a217553b6796de0a9f640d353.woff2",
        "bytes": 2246224,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-a5ac09ac797b37883c4fec129af21a157d5c26d32bbf3a42ebf0bf3002596042.woff2",
        "uri": "/api/library/fonts/font-6061354e61/files/2-a5ac09ac797b37883c4fec129af21a157d5c26d32bbf3a42ebf0bf3002596042.woff2",
        "bytes": 2449496,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-0fef323d84c82824971eb2431571af965dc4e32fb02976d44efc5ab24181e21c.woff2",
        "uri": "/api/library/fonts/font-6061354e61/files/3-0fef323d84c82824971eb2431571af965dc4e32fb02976d44efc5ab24181e21c.woff2",
        "bytes": 2557528,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-0d3f3c218f",
    "excalidrawId": 10151,
    "name": "方正字迹-黄陵野鹤行书 简",
    "family": "方正字迹-黄陵野鹤行书 简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6552708,
    "preview": "/font-previews/font-0d3f3c218f.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 885,
      "descender": -255,
      "lineHeight": 1.15
    },
    "source": "详情页前38款\\详情页前38款\\方正字迹-黄陵野鹤行书 简.TTF",
    "sourceSha256": "0d3f3c218f337962b14a4c1b3c912f0f724398327727b4f66f2730452431a1da",
    "files": [
      {
        "name": "0-76bee97d55eb8c13702c85786f3b34709eedd8b08465564cee4d107a1e22da7e.woff2",
        "uri": "/api/library/fonts/font-0d3f3c218f/files/0-76bee97d55eb8c13702c85786f3b34709eedd8b08465564cee4d107a1e22da7e.woff2",
        "bytes": 53100,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-a08810b0d094d9cf53014588bc95c634638f5448f2a260e19da937ebb6229b4c.woff2",
        "uri": "/api/library/fonts/font-0d3f3c218f/files/1-a08810b0d094d9cf53014588bc95c634638f5448f2a260e19da937ebb6229b4c.woff2",
        "bytes": 3431940,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-0f6e069b4098323722da8b7b5812bd46b8cdb3cd5a4530a2da6888e1ab8ac6ec.woff2",
        "uri": "/api/library/fonts/font-0d3f3c218f/files/2-0f6e069b4098323722da8b7b5812bd46b8cdb3cd5a4530a2da6888e1ab8ac6ec.woff2",
        "bytes": 3067668,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-7106c2a7c3",
    "excalidrawId": 10152,
    "name": "方正字迹-黄陵野鹤行书 繁体",
    "family": "方正字迹-黄陵野鹤行书 繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4584080,
    "preview": "/font-previews/font-7106c2a7c3.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 885,
      "descender": -255,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-黄陵野鹤行书 繁体.TTF",
    "sourceSha256": "7106c2a7c3884845e276920cf61aa08051f07c037a8c5f5870b27e95048b0ddc",
    "files": [
      {
        "name": "0-9fb9fb69c664b9e8a15748890b372dcb47cd153a8b4375644f6daca4c6bbb7fd.woff2",
        "uri": "/api/library/fonts/font-7106c2a7c3/files/0-9fb9fb69c664b9e8a15748890b372dcb47cd153a8b4375644f6daca4c6bbb7fd.woff2",
        "bytes": 53092,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-6fd8dd9ed70f42612c0203675f02e1b6b402de377520dcb602b06970cf1fde54.woff2",
        "uri": "/api/library/fonts/font-7106c2a7c3/files/1-6fd8dd9ed70f42612c0203675f02e1b6b402de377520dcb602b06970cf1fde54.woff2",
        "bytes": 2444364,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6CE5"
      },
      {
        "name": "2-76242cbb2590aa6a3ba9faa90b376f0d0ffccdbfc5a2ab3fac63b786504441cb.woff2",
        "uri": "/api/library/fonts/font-7106c2a7c3/files/2-76242cbb2590aa6a3ba9faa90b376f0d0ffccdbfc5a2ab3fac63b786504441cb.woff2",
        "bytes": 2086624,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6CE8-9FA0"
      }
    ]
  },
  {
    "slug": "font-96f23af273",
    "excalidrawId": 10153,
    "name": "方正字迹-黎凡行书简体",
    "family": "方正字迹-黎凡行书简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6123156,
    "preview": "/font-previews/font-96f23af273.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 946,
      "descender": -140,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-黎凡行书简体.ttf",
    "sourceSha256": "96f23af273328cbb1fa4b07796f99959c0e4bcdbc99a69a223476fcd62fe9dd4",
    "files": [
      {
        "name": "0-d98f2993d2fd56201ae97cc363fafc0e63f56d29586c79cbc010ed6b50bfdd05.woff2",
        "uri": "/api/library/fonts/font-96f23af273/files/0-d98f2993d2fd56201ae97cc363fafc0e63f56d29586c79cbc010ed6b50bfdd05.woff2",
        "bytes": 50460,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-dfdec0cd58a15bfa03e0fad058bc67f74439711d66bc9558abb54716226e6537.woff2",
        "uri": "/api/library/fonts/font-96f23af273/files/1-dfdec0cd58a15bfa03e0fad058bc67f74439711d66bc9558abb54716226e6537.woff2",
        "bytes": 2832072,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-29507c081ea28c8969d14c4a5de01e8f4fa02f0c796ebc7d5ac5f099bb933a6e.woff2",
        "uri": "/api/library/fonts/font-96f23af273/files/2-29507c081ea28c8969d14c4a5de01e8f4fa02f0c796ebc7d5ac5f099bb933a6e.woff2",
        "bytes": 3240624,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-fe9b2986e5",
    "excalidrawId": 10154,
    "name": "方正字迹-黎凡行书繁体",
    "family": "方正字迹-黎凡行书繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 8020860,
    "preview": "/font-previews/font-fe9b2986e5.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 946,
      "descender": -165,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-黎凡行书繁体.TTF",
    "sourceSha256": "fe9b2986e55030fd8178321fe7df6dcfb58c36b0153eb9d98568ec607696c022",
    "files": [
      {
        "name": "0-f8c88802d0137c8b471b8721537138da8eacbf84fbe7be65225bc263d948f5f6.woff2",
        "uri": "/api/library/fonts/font-fe9b2986e5/files/0-f8c88802d0137c8b471b8721537138da8eacbf84fbe7be65225bc263d948f5f6.woff2",
        "bytes": 50468,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-942592fda5564a845c6e64f71e33913759dedc0d553e9b932afd170d998f8b36.woff2",
        "uri": "/api/library/fonts/font-fe9b2986e5/files/1-942592fda5564a845c6e64f71e33913759dedc0d553e9b932afd170d998f8b36.woff2",
        "bytes": 2318884,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-4871594785bdc20b2908276736e0f7e5dcfcd419edd12f2155f68f962215d34f.woff2",
        "uri": "/api/library/fonts/font-fe9b2986e5/files/2-4871594785bdc20b2908276736e0f7e5dcfcd419edd12f2155f68f962215d34f.woff2",
        "bytes": 2509072,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-9f145010d42019154d177cb9e9141dfbce7fc4465a7c20d53de3e6d9b4f66218.woff2",
        "uri": "/api/library/fonts/font-fe9b2986e5/files/3-9f145010d42019154d177cb9e9141dfbce7fc4465a7c20d53de3e6d9b4f66218.woff2",
        "bytes": 3142436,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-d98986f9e6",
    "excalidrawId": 10155,
    "name": "方正字迹劲颜体",
    "family": "方正字迹劲颜体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9322560,
    "preview": "/font-previews/font-d98986f9e6.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 864,
      "descender": -285,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹劲颜体.TTF",
    "sourceSha256": "d98986f9e68d0fec932d8b99f5eb3e8f3facb6eccd7d0ce01036e305eb97ad19",
    "files": [
      {
        "name": "0-e83d24391bdac94b20022727f06f62e833a9626381e64a7b0782fef4401ea50d.woff2",
        "uri": "/api/library/fonts/font-d98986f9e6/files/0-e83d24391bdac94b20022727f06f62e833a9626381e64a7b0782fef4401ea50d.woff2",
        "bytes": 197408,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-ade90ad551b5d5c8b315105cf91e85a4aa98d06e38d13bd103c1f678d728d65f.woff2",
        "uri": "/api/library/fonts/font-d98986f9e6/files/1-ade90ad551b5d5c8b315105cf91e85a4aa98d06e38d13bd103c1f678d728d65f.woff2",
        "bytes": 1808260,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-3279c50530b21e5228ea6daab0489793e72c392e3fb672cf0a3208a234955bfb.woff2",
        "uri": "/api/library/fonts/font-d98986f9e6/files/2-3279c50530b21e5228ea6daab0489793e72c392e3fb672cf0a3208a234955bfb.woff2",
        "bytes": 2335064,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-fa74c0c3068e1e43e49da4baa64761f5e103f238eb400c298b21ad389ad2da37.woff2",
        "uri": "/api/library/fonts/font-d98986f9e6/files/3-fa74c0c3068e1e43e49da4baa64761f5e103f238eb400c298b21ad389ad2da37.woff2",
        "bytes": 2489544,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-564e034388f457a9daaadb8add705606f0f5985e589f0b1780b121abd441c4d8.woff2",
        "uri": "/api/library/fonts/font-d98986f9e6/files/4-564e034388f457a9daaadb8add705606f0f5985e589f0b1780b121abd441c4d8.woff2",
        "bytes": 2492284,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "font-47a8fced8c",
    "excalidrawId": 10156,
    "name": "方正字迹新手书",
    "family": "方正字迹新手书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4302136,
    "preview": "/font-previews/font-47a8fced8c.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 886,
      "descender": -280,
      "lineHeight": 1.166
    },
    "source": "其余512款\\其余512款\\方正字迹新手书.ttf",
    "sourceSha256": "47a8fced8c571cb601886129579e95370fe07f538ce9b002d8e6e0113f97fb4c",
    "files": [
      {
        "name": "0-2a9b221dcaf89a395629cd048413b053e6b622cb97b82e522b379cb8028c76a6.woff2",
        "uri": "/api/library/fonts/font-47a8fced8c/files/0-2a9b221dcaf89a395629cd048413b053e6b622cb97b82e522b379cb8028c76a6.woff2",
        "bytes": 103100,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-38d3a402701f69c746037f488d33d9aa6ebc210d5640e9e9c2fa41ff81e5f6b6.woff2",
        "uri": "/api/library/fonts/font-47a8fced8c/files/1-38d3a402701f69c746037f488d33d9aa6ebc210d5640e9e9c2fa41ff81e5f6b6.woff2",
        "bytes": 4199036,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-8037aea4c1",
    "excalidrawId": 10157,
    "name": "方正字迹李凤武行书",
    "family": "方正字迹李凤武行书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5848412,
    "preview": "/font-previews/font-8037aea4c1.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 924,
      "descender": -231,
      "lineHeight": 1.155
    },
    "source": "其余512款\\其余512款\\方正字迹李凤武行书.TTF",
    "sourceSha256": "8037aea4c1f47a6b3e819fd2418c13e013ae2507f1aedc986d033f83ba37dbb0",
    "files": [
      {
        "name": "0-7fed5e68048f73fe972138c0559878caaa5e3d550e37b228df5b457c8bf66071.woff2",
        "uri": "/api/library/fonts/font-8037aea4c1/files/0-7fed5e68048f73fe972138c0559878caaa5e3d550e37b228df5b457c8bf66071.woff2",
        "bytes": 138808,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-fcc2ffec3392ceb88b1e51aee777210320e9b888d390626fcf3e08b577a56d96.woff2",
        "uri": "/api/library/fonts/font-8037aea4c1/files/1-fcc2ffec3392ceb88b1e51aee777210320e9b888d390626fcf3e08b577a56d96.woff2",
        "bytes": 2095116,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-cdaaa305311ed8d85e2dd18c443df6785495eeaeef7a45c217b687dc0e782392.woff2",
        "uri": "/api/library/fonts/font-8037aea4c1/files/2-cdaaa305311ed8d85e2dd18c443df6785495eeaeef7a45c217b687dc0e782392.woff2",
        "bytes": 3614488,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-263f46c46c",
    "excalidrawId": 10158,
    "name": "方正字迹董河山魏隶简繁",
    "family": "方正字迹董河山魏隶简繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5153508,
    "preview": "/font-previews/font-263f46c46c.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 881,
      "descender": -301,
      "lineHeight": 1.182
    },
    "source": "其余512款\\其余512款\\方正字迹董河山魏隶简繁.TTF",
    "sourceSha256": "263f46c46ce114f66d8c6074f07f1feba9bc0fb33fe0c63f47460a5978d44c33",
    "files": [
      {
        "name": "0-9f7e16f23caebb756449d0127030476eea0cd9dea5b231dcb2ddd096baafaa49.woff2",
        "uri": "/api/library/fonts/font-263f46c46c/files/0-9f7e16f23caebb756449d0127030476eea0cd9dea5b231dcb2ddd096baafaa49.woff2",
        "bytes": 149768,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-cf1ae025031dab185adcbebe0f6a0553fdc6ac368ffe1906a1962217e9c2bbba.woff2",
        "uri": "/api/library/fonts/font-263f46c46c/files/1-cf1ae025031dab185adcbebe0f6a0553fdc6ac368ffe1906a1962217e9c2bbba.woff2",
        "bytes": 1464376,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-04b9157ca527dca7f7e962127c947b57d69835a4c5bb0f6a68f6edd9e38598fd.woff2",
        "uri": "/api/library/fonts/font-263f46c46c/files/2-04b9157ca527dca7f7e962127c947b57d69835a4c5bb0f6a68f6edd9e38598fd.woff2",
        "bytes": 1657944,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-17a3b0786970843e05f122eb22746e40e6f081077380877771e1dfe9737b7f61.woff2",
        "uri": "/api/library/fonts/font-263f46c46c/files/3-17a3b0786970843e05f122eb22746e40e6f081077380877771e1dfe9737b7f61.woff2",
        "bytes": 1881420,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-6fd9f3d2e9",
    "excalidrawId": 10159,
    "name": "方正平和简体",
    "family": "方正平和简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2620536,
    "preview": "/font-previews/font-6fd9f3d2e9.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 229,
      "descender": -71,
      "lineHeight": 1.172
    },
    "source": "其余512款\\其余512款\\方正平和简体.ttf",
    "sourceSha256": "6fd9f3d2e9141bd2b01ba32ed103ac8cc8ba1dcbf2344050decaa2dacab71474",
    "files": [
      {
        "name": "0-34fcfe33e4322f3502f4e3f4a9a3cc207746cdcd69aca8d5ab1cb0a544313365.woff2",
        "uri": "/api/library/fonts/font-6fd9f3d2e9/files/0-34fcfe33e4322f3502f4e3f4a9a3cc207746cdcd69aca8d5ab1cb0a544313365.woff2",
        "bytes": 48556,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-2019c499e17577f9bddeb37842929f0b528efee4ef0da05568bfcbab13452f31.woff2",
        "uri": "/api/library/fonts/font-6fd9f3d2e9/files/1-2019c499e17577f9bddeb37842929f0b528efee4ef0da05568bfcbab13452f31.woff2",
        "bytes": 2571980,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-7d392380b7",
    "excalidrawId": 10160,
    "name": "方正平和繁体",
    "family": "方正平和繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2804924,
    "preview": "/font-previews/font-7d392380b7.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 229,
      "descender": -71,
      "lineHeight": 1.172
    },
    "source": "其余512款\\其余512款\\方正平和繁体.ttf",
    "sourceSha256": "7d392380b7b8f0e362909c534585510bb50098592d48a1469557557e4823b87c",
    "files": [
      {
        "name": "0-0f88c2fcbb39c67cd1e141f74dc0cfb148fc210dd067d1169e23e91c4e2e7202.woff2",
        "uri": "/api/library/fonts/font-7d392380b7/files/0-0f88c2fcbb39c67cd1e141f74dc0cfb148fc210dd067d1169e23e91c4e2e7202.woff2",
        "bytes": 49168,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-4abcc8cebf1ed799b02b400c1d42f66a68cf22af14026122eacc0729c2ae35d1.woff2",
        "uri": "/api/library/fonts/font-7d392380b7/files/1-4abcc8cebf1ed799b02b400c1d42f66a68cf22af14026122eacc0729c2ae35d1.woff2",
        "bytes": 2755756,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-83819e0f75",
    "excalidrawId": 10161,
    "name": "方正康体简体",
    "family": "方正康体简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1753320,
    "preview": "/font-previews/font-83819e0f75.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 228,
      "descender": -81,
      "lineHeight": 1.207
    },
    "source": "其余512款\\其余512款\\方正康体简体.TTF",
    "sourceSha256": "83819e0f758b24e6ac1a3866e20601c5671b24cbfeb80b4887d7e759b0ddb7f0",
    "files": [
      {
        "name": "0-0acca6c55d2221a60bbdd9c23d2ed398ce06081793ceb2f04bb139f4f4056d69.woff2",
        "uri": "/api/library/fonts/font-83819e0f75/files/0-0acca6c55d2221a60bbdd9c23d2ed398ce06081793ceb2f04bb139f4f4056d69.woff2",
        "bytes": 1753320,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-bda776ce5c",
    "excalidrawId": 10162,
    "name": "方正手迹悟空体",
    "family": "方正手迹悟空体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1478732,
    "preview": "/font-previews/font-bda776ce5c.webp",
    "metrics": {
      "unitsPerEm": 512,
      "ascender": 456,
      "descender": -125,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正手迹悟空体.TTF",
    "sourceSha256": "bda776ce5cdc1c57af748cefc9239ea30038e0a364a4d28176b46ec9e2015650",
    "files": [
      {
        "name": "0-8e18102f5c5e8ebd653f7f621567e02fb3a11bb7788b0450791a916a37c68a75.woff2",
        "uri": "/api/library/fonts/font-bda776ce5c/files/0-8e18102f5c5e8ebd653f7f621567e02fb3a11bb7788b0450791a916a37c68a75.woff2",
        "bytes": 1478732,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-4596a72fe8",
    "excalidrawId": 10163,
    "name": "方正新舒体简体",
    "family": "方正新舒体简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1952676,
    "preview": "/font-previews/font-4596a72fe8.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 223,
      "descender": -57,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正新舒体简体.TTF",
    "sourceSha256": "4596a72fe8d52b3486bd688bb0015e3156aa8b620b43d7311d173b4ea1522c9d",
    "files": [
      {
        "name": "0-df859ce13584e37634318f0d2e4723b7ee303fd9dd9d95bd95916361b3bd391a.woff2",
        "uri": "/api/library/fonts/font-4596a72fe8/files/0-df859ce13584e37634318f0d2e4723b7ee303fd9dd9d95bd95916361b3bd391a.woff2",
        "bytes": 1952676,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-f32f6ba6db",
    "excalidrawId": 10164,
    "name": "方正新舒体繁体",
    "family": "方正新舒体繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2166956,
    "preview": "/font-previews/font-f32f6ba6db.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 223,
      "descender": -57,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正新舒体繁体.TTF",
    "sourceSha256": "f32f6ba6db7b143c52279a5f5c0ac99eee87b01c6104d27e4c20a898da991c9e",
    "files": [
      {
        "name": "0-9a0aef3d1b211d6adcdf1ccd20436d9dc2fe100b56ba6808e44f23b7c9cdf177.woff2",
        "uri": "/api/library/fonts/font-f32f6ba6db/files/0-9a0aef3d1b211d6adcdf1ccd20436d9dc2fe100b56ba6808e44f23b7c9cdf177.woff2",
        "bytes": 2166956,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-dd1396c188",
    "excalidrawId": 10165,
    "name": "方正水柱简体",
    "family": "方正水柱简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1790100,
    "preview": "/font-previews/font-dd1396c188.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 236,
      "descender": -69,
      "lineHeight": 1.191
    },
    "source": "其余512款\\其余512款\\方正水柱简体.TTF",
    "sourceSha256": "dd1396c188b567445b539ec4e393e74d97cc6a2ce7d9acaf9ed2429bbcd67276",
    "files": [
      {
        "name": "0-a32aa530638e8238dae4244124317e71c104c411ffc66b6b7c6bc1a649ff600b.woff2",
        "uri": "/api/library/fonts/font-dd1396c188/files/0-a32aa530638e8238dae4244124317e71c104c411ffc66b6b7c6bc1a649ff600b.woff2",
        "bytes": 1790100,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-2b884cce43",
    "excalidrawId": 10166,
    "name": "方正汉简简体",
    "family": "方正汉简简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3518380,
    "preview": "/font-previews/font-2b884cce43.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 221,
      "descender": -73,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正汉简简体.TTF",
    "sourceSha256": "2b884cce4357d09772c92e9b3f1de38b748cf4dc4cf65549627a93a2e4888059",
    "files": [
      {
        "name": "0-69e7f1137ec5042530fede210fef0ae45d8f495d314cd5d27dff9ec3f047c00b.woff2",
        "uri": "/api/library/fonts/font-2b884cce43/files/0-69e7f1137ec5042530fede210fef0ae45d8f495d314cd5d27dff9ec3f047c00b.woff2",
        "bytes": 47956,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-6a5df2d766ee58f7de56d5af209bfe8d9183b5a6687987d5785b6908c81ccbc9.woff2",
        "uri": "/api/library/fonts/font-2b884cce43/files/1-6a5df2d766ee58f7de56d5af209bfe8d9183b5a6687987d5785b6908c81ccbc9.woff2",
        "bytes": 3470424,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-38fae6c241",
    "excalidrawId": 10167,
    "name": "方正狂草简体",
    "family": "方正狂草简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4290508,
    "preview": "/font-previews/font-38fae6c241.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 860,
      "descender": -140,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正狂草简体.TTF",
    "sourceSha256": "38fae6c2414ec53f4950014efea084cd703c1dfb2c7e2dc25e9bba28b02020e4",
    "files": [
      {
        "name": "0-e7f903fb307745917aadedbaefb329519b58ca396d9a6a71aa7140ec1248d206.woff2",
        "uri": "/api/library/fonts/font-38fae6c241/files/0-e7f903fb307745917aadedbaefb329519b58ca396d9a6a71aa7140ec1248d206.woff2",
        "bytes": 4290508,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-f349954e89",
    "excalidrawId": 10168,
    "name": "方正瘦金书繁体",
    "family": "方正瘦金书繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2194080,
    "preview": "/font-previews/font-f349954e89.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 222,
      "descender": -78,
      "lineHeight": 1.172
    },
    "source": "其余512款\\其余512款\\方正瘦金书繁体.TTF",
    "sourceSha256": "f349954e897a255ec4e680221e97b1a807681aa680cd8519bcca6480ca68ed86",
    "files": [
      {
        "name": "0-d1b6a8b3166827722012f2600e67f7b358ad689f5348755734a55d047a87f337.woff2",
        "uri": "/api/library/fonts/font-f349954e89/files/0-d1b6a8b3166827722012f2600e67f7b358ad689f5348755734a55d047a87f337.woff2",
        "bytes": 50020,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-8a2a525adea043f55a2b29bf6a7a70be9538c8edd92d6fd9f5297d2fda82dd57.woff2",
        "uri": "/api/library/fonts/font-f349954e89/files/1-8a2a525adea043f55a2b29bf6a7a70be9538c8edd92d6fd9f5297d2fda82dd57.woff2",
        "bytes": 2144060,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-96e7b37f57",
    "excalidrawId": 10169,
    "name": "方正盛世楷书简粗",
    "family": "方正盛世楷书简粗",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1934096,
    "preview": "/font-previews/font-96e7b37f57.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 231,
      "descender": -59,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正盛世楷书简粗.ttf",
    "sourceSha256": "96e7b37f57bd334bfc5eff5fe53dd2b14ab075044cb44af2dd983552f2ef80c8",
    "files": [
      {
        "name": "0-c7edb215666d5bd716de0259cb1d3049f16f5389a0f1d5f63d2f5f70f3bc5752.woff2",
        "uri": "/api/library/fonts/font-96e7b37f57/files/0-c7edb215666d5bd716de0259cb1d3049f16f5389a0f1d5f63d2f5f70f3bc5752.woff2",
        "bytes": 56208,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-d6509a74c1627ad8dee5633c034193407e8cc063a24f55feb658cbbd3cde1a42.woff2",
        "uri": "/api/library/fonts/font-96e7b37f57/files/1-d6509a74c1627ad8dee5633c034193407e8cc063a24f55feb658cbbd3cde1a42.woff2",
        "bytes": 1877888,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-2d70f247d1",
    "excalidrawId": 10170,
    "name": "方正祥隶简体",
    "family": "方正祥隶简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2538464,
    "preview": "/font-previews/font-2d70f247d1.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 221,
      "descender": -57,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正祥隶简体.ttf",
    "sourceSha256": "2d70f247d13427f0885e989f8540661061964c6538e97ddf96b90717a41a5bc3",
    "files": [
      {
        "name": "0-871075c9e7406603728eb7c231b5dfe8df41693e6a46b29f521eb5ac0042dfa3.woff2",
        "uri": "/api/library/fonts/font-2d70f247d1/files/0-871075c9e7406603728eb7c231b5dfe8df41693e6a46b29f521eb5ac0042dfa3.woff2",
        "bytes": 50152,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-31dfad35bcfb205f57d9b0d11d5efb542ce4a03e41e83fc52e2a869e8f9c965e.woff2",
        "uri": "/api/library/fonts/font-2d70f247d1/files/1-31dfad35bcfb205f57d9b0d11d5efb542ce4a03e41e83fc52e2a869e8f9c965e.woff2",
        "bytes": 2488312,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-d2074dd791",
    "excalidrawId": 10171,
    "name": "方正祥隶繁体",
    "family": "方正祥隶繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2744744,
    "preview": "/font-previews/font-d2074dd791.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 221,
      "descender": -57,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正祥隶繁体.TTF",
    "sourceSha256": "d2074dd79187bbd53424e5f27899d65a4d6ec23bd1bd09a68c56288952ee0e60",
    "files": [
      {
        "name": "0-33c070d6419fb65cb542a568db726e3ce54eccbdb0d8782006b92532c38dac1e.woff2",
        "uri": "/api/library/fonts/font-d2074dd791/files/0-33c070d6419fb65cb542a568db726e3ce54eccbdb0d8782006b92532c38dac1e.woff2",
        "bytes": 50160,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-db3b3ce95772abe1d6fc7ffb7ac53aa379834b451e44249787141eb402c355be.woff2",
        "uri": "/api/library/fonts/font-d2074dd791/files/1-db3b3ce95772abe1d6fc7ffb7ac53aa379834b451e44249787141eb402c355be.woff2",
        "bytes": 2694584,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-376936ef59",
    "excalidrawId": 10172,
    "name": "方正章草简体",
    "family": "方正章草简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3868652,
    "preview": "/font-previews/font-376936ef59.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 221,
      "descender": -84,
      "lineHeight": 1.191
    },
    "source": "其余512款\\其余512款\\方正章草简体.TTF",
    "sourceSha256": "376936ef5939e680a764674e7e4358d8bc5bd781a2351911799304d21d8fa07f",
    "files": [
      {
        "name": "0-6b1bf78aa64fa92f9749367bdf131aec456fa564d562d7cddc5ab4f64aa8255b.woff2",
        "uri": "/api/library/fonts/font-376936ef59/files/0-6b1bf78aa64fa92f9749367bdf131aec456fa564d562d7cddc5ab4f64aa8255b.woff2",
        "bytes": 48852,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-47c5cdaa570f604cc46e6f63b8a8e0b1e767b516470377a2c067ea417934bd65.woff2",
        "uri": "/api/library/fonts/font-376936ef59/files/1-47c5cdaa570f604cc46e6f63b8a8e0b1e767b516470377a2c067ea417934bd65.woff2",
        "bytes": 1818732,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-9c3c3d1499e7fadec4e35bfe8a4b4be398a0437f59fa95e81d7ffee3ca2104ac.woff2",
        "uri": "/api/library/fonts/font-376936ef59/files/2-9c3c3d1499e7fadec4e35bfe8a4b4be398a0437f59fa95e81d7ffee3ca2104ac.woff2",
        "bytes": 2001068,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-10bbb93e83",
    "excalidrawId": 10173,
    "name": "方正粉丝天下简体",
    "family": "方正粉丝天下简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9400788,
    "preview": "/font-previews/font-10bbb93e83.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 908,
      "descender": -356,
      "lineHeight": 1.264
    },
    "source": "其余512款\\其余512款\\方正粉丝天下简体.TTF",
    "sourceSha256": "10bbb93e8321bfa2567be019fd590855fa4baadc81c40fdc2e5b0703f1c4a6a8",
    "files": [
      {
        "name": "0-8e2c29a9de38df1c7be2dc95dc8cc905ca7056dacc33cc97f3bf2fd6e2ffbe1a.woff2",
        "uri": "/api/library/fonts/font-10bbb93e83/files/0-8e2c29a9de38df1c7be2dc95dc8cc905ca7056dacc33cc97f3bf2fd6e2ffbe1a.woff2",
        "bytes": 203300,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-dd8b9b87729258c4e394745aa0767a7f10ebeba1134326e90e1d497ccb3f1f91.woff2",
        "uri": "/api/library/fonts/font-10bbb93e83/files/1-dd8b9b87729258c4e394745aa0767a7f10ebeba1134326e90e1d497ccb3f1f91.woff2",
        "bytes": 2821700,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-529c1f4bb7d30e704ddfd89014f81eb147cbba7629412e9ce3e94f9e67d232ab.woff2",
        "uri": "/api/library/fonts/font-10bbb93e83/files/2-529c1f4bb7d30e704ddfd89014f81eb147cbba7629412e9ce3e94f9e67d232ab.woff2",
        "bytes": 3100576,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-d153de4dcf0a8e27f55ec8fdb3c4ca41f9b28ee6e38413978b4250a46f032841.woff2",
        "uri": "/api/library/fonts/font-10bbb93e83/files/3-d153de4dcf0a8e27f55ec8fdb3c4ca41f9b28ee6e38413978b4250a46f032841.woff2",
        "bytes": 3275212,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-00763469cf",
    "excalidrawId": 10174,
    "name": "方正羽怒简体",
    "family": "方正羽怒简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4454396,
    "preview": "/font-previews/font-00763469cf.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 230,
      "descender": -73,
      "lineHeight": 1.184
    },
    "source": "其余512款\\其余512款\\方正羽怒简体.TTF",
    "sourceSha256": "00763469cf4fd22fdf019bc83e5c508069d518b781e54976b8bd70917657b8fe",
    "files": [
      {
        "name": "0-a5ab6701e252948215ceec470b5dbf105a256fa53c3a3a62e0f94d9187fc9d4c.woff2",
        "uri": "/api/library/fonts/font-00763469cf/files/0-a5ab6701e252948215ceec470b5dbf105a256fa53c3a3a62e0f94d9187fc9d4c.woff2",
        "bytes": 95476,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-b2e87a49e7c3bb9749d58539d063cae3fcedbc78290d9c4ef284958b2b057fc4.woff2",
        "uri": "/api/library/fonts/font-00763469cf/files/1-b2e87a49e7c3bb9749d58539d063cae3fcedbc78290d9c4ef284958b2b057fc4.woff2",
        "bytes": 4358920,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-451d1fdc6c",
    "excalidrawId": 10175,
    "name": "方正藏意汉体简体",
    "family": "方正藏意汉体简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 816116,
    "preview": "/font-previews/font-451d1fdc6c.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 234,
      "descender": -53,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正藏意汉体简体.TTF",
    "sourceSha256": "451d1fdc6c4f270884c6055afe6e2240b269a34d89a5542e9f25de0b3a276f77",
    "files": [
      {
        "name": "0-becd9042f768cc4edf17569df53013fa4293b515e42039eefc7b39f7c9d75619.woff2",
        "uri": "/api/library/fonts/font-451d1fdc6c/files/0-becd9042f768cc4edf17569df53013fa4293b515e42039eefc7b39f7c9d75619.woff2",
        "bytes": 816116,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-8bc5706706",
    "excalidrawId": 10176,
    "name": "方正行楷简体",
    "family": "方正行楷简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1972660,
    "preview": "/font-previews/font-8bc5706706.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 228,
      "descender": -79,
      "lineHeight": 1.199
    },
    "source": "其余512款\\其余512款\\方正行楷简体.TTF",
    "sourceSha256": "8bc5706706bbf007204411feec1834614419f40d6528c9f7ee944a090bfe8804",
    "files": [
      {
        "name": "0-0259d8aa41889e525304229545816d486fb0c4c0b508034fd9257e8d1c0ee3d6.woff2",
        "uri": "/api/library/fonts/font-8bc5706706/files/0-0259d8aa41889e525304229545816d486fb0c4c0b508034fd9257e8d1c0ee3d6.woff2",
        "bytes": 1972660,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-fe6f825d99",
    "excalidrawId": 10177,
    "name": "方正行楷繁体",
    "family": "方正行楷繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2163484,
    "preview": "/font-previews/font-fe6f825d99.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 228,
      "descender": -79,
      "lineHeight": 1.199
    },
    "source": "其余512款\\其余512款\\方正行楷繁体.TTF",
    "sourceSha256": "fe6f825d991f8d02ca9b7d706e6f5b0d62ea1f0a5d317bfe9ac05480068f99b4",
    "files": [
      {
        "name": "0-af615bec9d4a58de4a3dc5abc7b7bff3ac003dd0c4ca202f5da67a5fc45afa77.woff2",
        "uri": "/api/library/fonts/font-fe6f825d99/files/0-af615bec9d4a58de4a3dc5abc7b7bff3ac003dd0c4ca202f5da67a5fc45afa77.woff2",
        "bytes": 50772,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-0abe4f7713002d99461dca0c3b91cccba638dc3fc8ceffaa8a114da25d428c2b.woff2",
        "uri": "/api/library/fonts/font-fe6f825d99/files/1-0abe4f7713002d99461dca0c3b91cccba638dc3fc8ceffaa8a114da25d428c2b.woff2",
        "bytes": 2112712,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-e891397be9",
    "excalidrawId": 10178,
    "name": "方正豪体简体",
    "family": "方正豪体简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2143920,
    "preview": "/font-previews/font-e891397be9.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 221,
      "descender": -73,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正豪体简体.TTF",
    "sourceSha256": "e891397be9bd91a51a3758be7bee5c0571eb43a40ac99e98044e330fc445c0aa",
    "files": [
      {
        "name": "0-5c19338571caf49dd2b4e1c9e4a303f25ea5c9e9223ed9005e08fdf0173bcb15.woff2",
        "uri": "/api/library/fonts/font-e891397be9/files/0-5c19338571caf49dd2b4e1c9e4a303f25ea5c9e9223ed9005e08fdf0173bcb15.woff2",
        "bytes": 47952,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-76965b1b115533fa42f84f1e9f718c3ff05bf5bdf1b1172037c77b6eef45673a.woff2",
        "uri": "/api/library/fonts/font-e891397be9/files/1-76965b1b115533fa42f84f1e9f718c3ff05bf5bdf1b1172037c77b6eef45673a.woff2",
        "bytes": 2095968,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-a450ae16cc",
    "excalidrawId": 10179,
    "name": "方正豪体繁体",
    "family": "方正豪体繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2339584,
    "preview": "/font-previews/font-a450ae16cc.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 221,
      "descender": -54,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正豪体繁体.TTF",
    "sourceSha256": "a450ae16cc9d444ba826d1e4d1fda0fa8c37aa122c6b4b945db5de81d3ddd554",
    "files": [
      {
        "name": "0-586a6aca37a882a6f06d28d05cbf1b3bdfc320dc934e393c30152a328f9ff93d.woff2",
        "uri": "/api/library/fonts/font-a450ae16cc/files/0-586a6aca37a882a6f06d28d05cbf1b3bdfc320dc934e393c30152a328f9ff93d.woff2",
        "bytes": 46380,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-aacc0d8ad13f400482b2529c10d84f7e33178e2d7e341af7479f418d3a86bd0c.woff2",
        "uri": "/api/library/fonts/font-a450ae16cc/files/1-aacc0d8ad13f400482b2529c10d84f7e33178e2d7e341af7479f418d3a86bd0c.woff2",
        "bytes": 2293204,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-9fd401d17f",
    "excalidrawId": 10180,
    "name": "方正隶二简体",
    "family": "方正隶二简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1923524,
    "preview": "/font-previews/font-9fd401d17f.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 224,
      "descender": -68,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正隶二简体.TTF",
    "sourceSha256": "9fd401d17f62da76cedc1a5414d8cba747645ff4b3984731ac016e2d9fd17833",
    "files": [
      {
        "name": "0-87b694b22483580170e5c1a1bfdc5ba6177e086ec605bfa079a24701dfa1d87a.woff2",
        "uri": "/api/library/fonts/font-9fd401d17f/files/0-87b694b22483580170e5c1a1bfdc5ba6177e086ec605bfa079a24701dfa1d87a.woff2",
        "bytes": 1923524,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-2834f2a906",
    "excalidrawId": 10181,
    "name": "方正隶二繁体",
    "family": "方正隶二繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2077636,
    "preview": "/font-previews/font-2834f2a906.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 224,
      "descender": -68,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正隶二繁体.TTF",
    "sourceSha256": "2834f2a9066cf7f538022bbe5714d4226d2f5f932c7fa7dd18422c4523d1e357",
    "files": [
      {
        "name": "0-d984e84251dabfc8e4fd5fb0559c32926ba4984a7058c6be8877aa082225f774.woff2",
        "uri": "/api/library/fonts/font-2834f2a906/files/0-d984e84251dabfc8e4fd5fb0559c32926ba4984a7058c6be8877aa082225f774.woff2",
        "bytes": 2077636,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-2b0846b18f",
    "excalidrawId": 10182,
    "name": "方正马克体",
    "family": "方正马克体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1953376,
    "preview": "/font-previews/font-2b0846b18f.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 851,
      "descender": -325,
      "lineHeight": 1.176
    },
    "source": "其余512款\\其余512款\\方正马克体.TTF",
    "sourceSha256": "2b0846b18f7c41ed380a52aaad0285eeb5f299bca497e1b3b5f51614d1361acb",
    "files": [
      {
        "name": "0-5076de6adcf839acb15cfbce148e13509b05262ef339244ca8401ae1b9dc18e9.woff2",
        "uri": "/api/library/fonts/font-2b0846b18f/files/0-5076de6adcf839acb15cfbce148e13509b05262ef339244ca8401ae1b9dc18e9.woff2",
        "bytes": 1953376,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-1cdf15811d",
    "excalidrawId": 10183,
    "name": "方正黄草简体",
    "family": "方正黄草简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1727680,
    "preview": "/font-previews/font-1cdf15811d.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 227,
      "descender": -91,
      "lineHeight": 1.242
    },
    "source": "其余512款\\其余512款\\方正黄草简体.TTF",
    "sourceSha256": "1cdf15811d0ac9c4d8bd8b99e95d1fb7395671aec69c96b26a0a0299954ceaac",
    "files": [
      {
        "name": "0-6479986e321c022c0dee4b41f3fd29c7539d2957608f4bc9ccdcf88c8e27ef6a.woff2",
        "uri": "/api/library/fonts/font-1cdf15811d/files/0-6479986e321c022c0dee4b41f3fd29c7539d2957608f4bc9ccdcf88c8e27ef6a.woff2",
        "bytes": 1727680,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-d206e9db0d",
    "excalidrawId": 10184,
    "name": "日文毛笔",
    "family": "日文毛笔",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1075544,
    "preview": "/font-previews/font-d206e9db0d.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\日文毛笔.ttf",
    "sourceSha256": "d206e9db0d91f9aa3eb56bea559d63a7184cdb306497fd93b51b01b2916a6476",
    "files": [
      {
        "name": "0-b462eaf1d13b83107a59b3183441b4855a24b31527db234a50195b47ca7ea860.woff2",
        "uri": "/api/library/fonts/font-d206e9db0d/files/0-b462eaf1d13b83107a59b3183441b4855a24b31527db234a50195b47ca7ea860.woff2",
        "bytes": 1075544,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-f08f22c3d8",
    "excalidrawId": 10185,
    "name": "明康欧楷",
    "family": "明康欧楷",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4181992,
    "preview": "/font-previews/font-f08f22c3d8.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 819,
      "descender": -204,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\明康欧楷.ttf",
    "sourceSha256": "f08f22c3d840f626852216ed3db819ef4d0c2de94a82707f4f49c65e601a7be6",
    "files": [
      {
        "name": "0-a359cb72887d81ef2ad03a1f0350b71a670e3335f0a5954fcabd6079929cba72.woff2",
        "uri": "/api/library/fonts/font-f08f22c3d8/files/0-a359cb72887d81ef2ad03a1f0350b71a670e3335f0a5954fcabd6079929cba72.woff2",
        "bytes": 109452,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-dffc18adf3624630dad668d653583b26cd16da8b00c36a15780a2a0688f9ca89.woff2",
        "uri": "/api/library/fonts/font-f08f22c3d8/files/1-dffc18adf3624630dad668d653583b26cd16da8b00c36a15780a2a0688f9ca89.woff2",
        "bytes": 1896068,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-01c89df18de7acc4e6a3e9e5712fdd970742b92141ce4350627f3e409f75a95a.woff2",
        "uri": "/api/library/fonts/font-f08f22c3d8/files/2-01c89df18de7acc4e6a3e9e5712fdd970742b92141ce4350627f3e409f75a95a.woff2",
        "bytes": 2176472,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-9563cadb92",
    "excalidrawId": 10186,
    "name": "朗太書体",
    "family": "朗太書体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 895460,
    "preview": "/font-previews/font-9563cadb92.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\朗太書体.ttf",
    "sourceSha256": "9563cadb924cdeec2b087b0a40bd19c96dbdd57484d7f388cde186e085d94479",
    "files": [
      {
        "name": "0-f72acb0ce94ca07cc93ac45cf25bd8bcab05ce60f594dd91b5a981c8dd98ca77.woff2",
        "uri": "/api/library/fonts/font-9563cadb92/files/0-f72acb0ce94ca07cc93ac45cf25bd8bcab05ce60f594dd91b5a981c8dd98ca77.woff2",
        "bytes": 75864,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A7-00A8,U+00B0-00B1,U+00D7,U+00F7,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2015,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-2169,U+2190-2193,U+2208,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2235,U+223D,U+2260-2261,U+22A5,U+2312,U+2460-2469,U+2500-2503,U+250C,U+250F-2510,U+2513-2514,U+2517-2518,U+251B-251D,U+2520,U+2523-2525,U+2528,U+252B-252C,U+252F-2530,U+2533-2534,U+2537-2538,U+253B-253C,U+253F,U+2542,U+254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3015,U+3041-3093,U+30A1-30F6,U+30FB,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-5c59593fdc192fe58ca713d8a5b7257d65e1473f169ebbdd1ff0cd060e4860fe.woff2",
        "uri": "/api/library/fonts/font-9563cadb92/files/1-5c59593fdc192fe58ca713d8a5b7257d65e1473f169ebbdd1ff0cd060e4860fe.woff2",
        "bytes": 819596,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-31c549fc7f",
    "excalidrawId": 10187,
    "name": "李旭科书法",
    "family": "李旭科书法",
    "category": "hand",
    "styles": [
      "Medium"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1858872,
    "preview": "/font-previews/font-31c549fc7f.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 895,
      "descender": -330,
      "lineHeight": 1.225
    },
    "source": "其余512款\\其余512款\\李旭科书法.ttf",
    "sourceSha256": "31c549fc7f93258eff178d23665f82489eba52869bc889735d7901717a9d611a",
    "files": [
      {
        "name": "0-be88c454c071f2e7d01bdc8434d396f26a7dcd0ddc991d9f39085490b9ac0aa4.woff2",
        "uri": "/api/library/fonts/font-31c549fc7f/files/0-be88c454c071f2e7d01bdc8434d396f26a7dcd0ddc991d9f39085490b9ac0aa4.woff2",
        "bytes": 1858872,
        "weight": "500",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-e23cebdb80",
    "excalidrawId": 10188,
    "name": "李旭科毛笔行书",
    "family": "李旭科毛笔行书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9594684,
    "preview": "/font-previews/font-e23cebdb80.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 893,
      "descender": -204,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\李旭科毛笔行书.TTF",
    "sourceSha256": "e23cebdb801a088515d143cc56490f4c7b5d9d9ad1adc607336176c601c84292",
    "files": [
      {
        "name": "0-5aa3bcc3d6aa3c37d5322b7c993fc3bd319961271cabaeae139ebe5142c41072.woff2",
        "uri": "/api/library/fonts/font-e23cebdb80/files/0-5aa3bcc3d6aa3c37d5322b7c993fc3bd319961271cabaeae139ebe5142c41072.woff2",
        "bytes": 115724,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2504-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF0F,U+FF1A-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-045fb8e6f8c45458593fb1757b1cfdc88461ea67ef5051caf58f0055c2e79110.woff2",
        "uri": "/api/library/fonts/font-e23cebdb80/files/1-045fb8e6f8c45458593fb1757b1cfdc88461ea67ef5051caf58f0055c2e79110.woff2",
        "bytes": 2112556,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-d8444094320a86422876cdf309923fb5e2da62293b5b62cd6cd84dcf89a89943.woff2",
        "uri": "/api/library/fonts/font-e23cebdb80/files/2-d8444094320a86422876cdf309923fb5e2da62293b5b62cd6cd84dcf89a89943.woff2",
        "bytes": 2329380,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-c7dc422c3b6cf7d42b2d42714c407bb1e61a938bb4239dbfb48e447572f9d5b7.woff2",
        "uri": "/api/library/fonts/font-e23cebdb80/files/3-c7dc422c3b6cf7d42b2d42714c407bb1e61a938bb4239dbfb48e447572f9d5b7.woff2",
        "bytes": 2448592,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8709"
      },
      {
        "name": "4-c2a48e09773170c71e2fed563c6f2667b9024910dfc8dc26d51ac610bae41a09.woff2",
        "uri": "/api/library/fonts/font-e23cebdb80/files/4-c2a48e09773170c71e2fed563c6f2667b9024910dfc8dc26d51ac610bae41a09.woff2",
        "bytes": 2588432,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+870A-9FA0"
      }
    ]
  },
  {
    "slug": "font-dd5b3e7b84",
    "excalidrawId": 10189,
    "name": "杨永志瘦金正楷简",
    "family": "杨永志瘦金正楷简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3652892,
    "preview": "/font-previews/font-dd5b3e7b84.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\杨永志瘦金正楷简.ttf",
    "sourceSha256": "dd5b3e7b8450c8e45f8c988ba2308c2208b2afba1f7738c2e4f5248abfb709ec",
    "files": [
      {
        "name": "0-7fdcac76d89c171abdce6de64611282cbb31238a2ebadca679be47dc3a40d4e8.woff2",
        "uri": "/api/library/fonts/font-dd5b3e7b84/files/0-7fdcac76d89c171abdce6de64611282cbb31238a2ebadca679be47dc3a40d4e8.woff2",
        "bytes": 56752,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-e0c7efaaa9e72a33bf6b1a825080084b3783228b2e1616ebdc4407c18436a718.woff2",
        "uri": "/api/library/fonts/font-dd5b3e7b84/files/1-e0c7efaaa9e72a33bf6b1a825080084b3783228b2e1616ebdc4407c18436a718.woff2",
        "bytes": 3596140,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-562c4f0399",
    "excalidrawId": 10190,
    "name": "杨永志瘦金行楷简",
    "family": "杨永志瘦金行楷简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3650064,
    "preview": "/font-previews/font-562c4f0399.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\杨永志瘦金行楷简.ttf",
    "sourceSha256": "562c4f0399509b1de78e991a0d589695385ce0c5f96c8727dbdef05c3aa9198b",
    "files": [
      {
        "name": "0-fef2cdb9d2f1e87e4e389c597d377775b333e60e5cc109c8bc629d773e247683.woff2",
        "uri": "/api/library/fonts/font-562c4f0399/files/0-fef2cdb9d2f1e87e4e389c597d377775b333e60e5cc109c8bc629d773e247683.woff2",
        "bytes": 56508,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-eb63f176efbb470adace686794fc8bff57315410d6172682b125bf1247956d47.woff2",
        "uri": "/api/library/fonts/font-562c4f0399/files/1-eb63f176efbb470adace686794fc8bff57315410d6172682b125bf1247956d47.woff2",
        "bytes": 3593556,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-930d5b0f40",
    "excalidrawId": 10191,
    "name": "柳公权柳体",
    "family": "柳公权柳体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2277856,
    "preview": "/font-previews/font-930d5b0f40.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 221,
      "descender": -57,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\柳公权柳体.TTF",
    "sourceSha256": "930d5b0f40569721550a92abb1fd9875857a3a4b144eca258028bfe857a0c476",
    "files": [
      {
        "name": "0-ee551f25e0145bfa41484784f1d150b8c30741404e262bde66d16ef08f4b4205.woff2",
        "uri": "/api/library/fonts/font-930d5b0f40/files/0-ee551f25e0145bfa41484784f1d150b8c30741404e262bde66d16ef08f4b4205.woff2",
        "bytes": 49368,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-fc0bd40aa23c8e31fe819eb6e053cf56a0c9b7800efc534bb819b56743e87d84.woff2",
        "uri": "/api/library/fonts/font-930d5b0f40/files/1-fc0bd40aa23c8e31fe819eb6e053cf56a0c9b7800efc534bb819b56743e87d84.woff2",
        "bytes": 2228488,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-9add298ff9",
    "excalidrawId": 10192,
    "name": "标准草书符号",
    "family": "标准草书符号",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2285144,
    "preview": "/font-previews/font-9add298ff9.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 860,
      "descender": -289,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\标准草书符号.ttf",
    "sourceSha256": "9add298ff92279a7adcd668585f540a3e70292423107ebb442cacbe3bdd93e6f",
    "files": [
      {
        "name": "0-f9dd9a5e558286623f07c6ed44e0dc2f96243b54307a36b8688ee7d894ff91f1.woff2",
        "uri": "/api/library/fonts/font-9add298ff9/files/0-f9dd9a5e558286623f07c6ed44e0dc2f96243b54307a36b8688ee7d894ff91f1.woff2",
        "bytes": 2285144,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-6fab88f5d6",
    "excalidrawId": 10193,
    "name": "梁培生小爨简",
    "family": "梁培生小爨简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2167256,
    "preview": "/font-previews/font-6fab88f5d6.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 229,
      "descender": -71,
      "lineHeight": 1.172
    },
    "source": "其余512款\\其余512款\\梁培生小爨简.ttf",
    "sourceSha256": "6fab88f5d68516c1d35c32dcc77adca9370c51289128f8d9ceb924e9bebea3b0",
    "files": [
      {
        "name": "0-6cfcc2b638bf0d4f0deb448a3dc9c4cdd30351a2be7fab938953213c4c8f966a.woff2",
        "uri": "/api/library/fonts/font-6fab88f5d6/files/0-6cfcc2b638bf0d4f0deb448a3dc9c4cdd30351a2be7fab938953213c4c8f966a.woff2",
        "bytes": 2167256,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-a654964e7d",
    "excalidrawId": 10194,
    "name": "梁秋生书法字体",
    "family": "梁秋生书法字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3372512,
    "preview": "/font-previews/font-a654964e7d.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 850,
      "descender": -150,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\梁秋生书法字体.ttf",
    "sourceSha256": "a654964e7dd5eade6390d1da885d42af3a96e158ffe56f0a3c3b5d9e318223ef",
    "files": [
      {
        "name": "0-3d42755ecdf4c74ea213662484181b47d1ac929ff6c02576ade8c0b59403b601.woff2",
        "uri": "/api/library/fonts/font-a654964e7d/files/0-3d42755ecdf4c74ea213662484181b47d1ac929ff6c02576ade8c0b59403b601.woff2",
        "bytes": 97040,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A7,U+03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-3d5cf6816772d9639758c1f561f965dcb088ce9745730741b2dc34bb6952952d.woff2",
        "uri": "/api/library/fonts/font-a654964e7d/files/1-3d5cf6816772d9639758c1f561f965dcb088ce9745730741b2dc34bb6952952d.woff2",
        "bytes": 3275472,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-b4acb6f991",
    "excalidrawId": 10195,
    "name": "槐序名家字体",
    "family": "槐序名家字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 921760,
    "preview": "/font-previews/font-b4acb6f991.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\槐序名家字体.TTF",
    "sourceSha256": "b4acb6f991b1e83fb6645c21c0c93e14ca9083014134b73af7bc08d4890924a0",
    "files": [
      {
        "name": "0-4b818e341da0aa69c5a4992b9a5def814aeedb3cfa271c78a71cd232f8d59b0b.woff2",
        "uri": "/api/library/fonts/font-b4acb6f991/files/0-4b818e341da0aa69c5a4992b9a5def814aeedb3cfa271c78a71cd232f8d59b0b.woff2",
        "bytes": 921760,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-10424dd3b1",
    "excalidrawId": 10196,
    "name": "段宁毛笔行书",
    "family": "段宁毛笔行书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1392780,
    "preview": "/font-previews/font-10424dd3b1.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 221,
      "descender": -69,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\段宁毛笔行书.ttf",
    "sourceSha256": "10424dd3b14a5b0889ef79b33cc7af5b2881a49454fe154b01ced91155e129a9",
    "files": [
      {
        "name": "0-259a20c1488bfc20da7797626a4e527ae703d0daed7b00751133565dc7d76fe7.woff2",
        "uri": "/api/library/fonts/font-10424dd3b1/files/0-259a20c1488bfc20da7797626a4e527ae703d0daed7b00751133565dc7d76fe7.woff2",
        "bytes": 1392780,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-09514b5583",
    "excalidrawId": 10197,
    "name": "汉仪中隶书简",
    "family": "汉仪中隶书简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4462176,
    "preview": "/font-previews/font-09514b5583.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪中隶书简.ttf",
    "sourceSha256": "09514b5583191f51ff9b52c67ced3e23925d04753c9f1de15eece0c55e8b595f",
    "files": [
      {
        "name": "0-a6d23c4fc05b67fe8685732692b0143facd883400ff62db62bbc27752cf18f4c.woff2",
        "uri": "/api/library/fonts/font-09514b5583/files/0-a6d23c4fc05b67fe8685732692b0143facd883400ff62db62bbc27752cf18f4c.woff2",
        "bytes": 101584,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-045b92e1991ef7c198e681b8b5c7bdaf0fd388aff08d373fb5d655a9277fbc44.woff2",
        "uri": "/api/library/fonts/font-09514b5583/files/1-045b92e1991ef7c198e681b8b5c7bdaf0fd388aff08d373fb5d655a9277fbc44.woff2",
        "bytes": 4360592,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-ea4bb1a545",
    "excalidrawId": 10198,
    "name": "汉仪书魂体简",
    "family": "汉仪书魂体简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2524556,
    "preview": "/font-previews/font-ea4bb1a545.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪书魂体简.TTF",
    "sourceSha256": "ea4bb1a545e186d4e1caccf65823c7c6c2e60587646d4de18f0733eec22b1d77",
    "files": [
      {
        "name": "0-5cb7a40fa3213d7b7930284e34ef1b5bb7daaec098a19eaf4b6e2e4e8b5ea0ad.woff2",
        "uri": "/api/library/fonts/font-ea4bb1a545/files/0-5cb7a40fa3213d7b7930284e34ef1b5bb7daaec098a19eaf4b6e2e4e8b5ea0ad.woff2",
        "bytes": 2524556,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-caa5144ed7",
    "excalidrawId": 10199,
    "name": "汉仪二码墨书简",
    "family": "汉仪二码墨书简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 10538648,
    "preview": "/font-previews/font-caa5144ed7.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1070,
      "descender": -285,
      "lineHeight": 1.355
    },
    "source": "其余512款\\其余512款\\汉仪二码墨书简.ttf",
    "sourceSha256": "caa5144ed776113fbd0efbb103ac397befba91939f697a67a7ba1121daf025fc",
    "files": [
      {
        "name": "0-5d4c3c8d7fdc8b4e3070b4bd072d7cc7a59a4fb0557ca83a483da0db906bf769.woff2",
        "uri": "/api/library/fonts/font-caa5144ed7/files/0-5d4c3c8d7fdc8b4e3070b4bd072d7cc7a59a4fb0557ca83a483da0db906bf769.woff2",
        "bytes": 362472,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-039A,U+039C-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+2312,U+2460-2469,U+2474-249B,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-aa00bf8e8120d5b2ad1c1156e56e8cd927109f256db5038221b72877477dbd76.woff2",
        "uri": "/api/library/fonts/font-caa5144ed7/files/1-aa00bf8e8120d5b2ad1c1156e56e8cd927109f256db5038221b72877477dbd76.woff2",
        "bytes": 1869496,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5B99"
      },
      {
        "name": "2-ac8bf830b73fc22a9dc368d7d220e61fc5d049eeaeac6bb86d53ed59f7a05039.woff2",
        "uri": "/api/library/fonts/font-caa5144ed7/files/2-ac8bf830b73fc22a9dc368d7d220e61fc5d049eeaeac6bb86d53ed59f7a05039.woff2",
        "bytes": 1956360,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5B9A-6A80"
      },
      {
        "name": "3-80b0c64a2a668427be634baa142969f9ca2f607e4340f1f125fa8ff1c9c89c87.woff2",
        "uri": "/api/library/fonts/font-caa5144ed7/files/3-80b0c64a2a668427be634baa142969f9ca2f607e4340f1f125fa8ff1c9c89c87.woff2",
        "bytes": 2013972,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6A84-7B4F"
      },
      {
        "name": "4-9b524be8a9fa80e7ac2d1319e3c7343b64667e458c4f090cb29a4dde58893a09.woff2",
        "uri": "/api/library/fonts/font-caa5144ed7/files/4-9b524be8a9fa80e7ac2d1319e3c7343b64667e458c4f090cb29a4dde58893a09.woff2",
        "bytes": 2143888,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7B50-8C23"
      },
      {
        "name": "5-b6784b468619b60dca5d8c5d582a05998d4090b983dfd2e9e4197af1c2dbda2a.woff2",
        "uri": "/api/library/fonts/font-caa5144ed7/files/5-b6784b468619b60dca5d8c5d582a05998d4090b983dfd2e9e4197af1c2dbda2a.woff2",
        "bytes": 2192460,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8C24-9FA0"
      }
    ]
  },
  {
    "slug": "font-9b5b424911",
    "excalidrawId": 10200,
    "name": "汉仪二码墨书繁",
    "family": "汉仪二码墨书繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 11113376,
    "preview": "/font-previews/font-9b5b424911.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1070,
      "descender": -285,
      "lineHeight": 1.355
    },
    "source": "其余512款\\其余512款\\汉仪二码墨书繁.ttf",
    "sourceSha256": "9b5b4249118f99d8223659fdd0a182037f5bd510bf33f999f74b7e81bd75bc55",
    "files": [
      {
        "name": "0-36d1eb3f9db55c48188ed4424def605087eba32c1d1db61b1c21cc665713337c.woff2",
        "uri": "/api/library/fonts/font-9b5b424911/files/0-36d1eb3f9db55c48188ed4424def605087eba32c1d1db61b1c21cc665713337c.woff2",
        "bytes": 362472,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-039A,U+039C-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+2312,U+2460-2469,U+2474-249B,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-84fcd5e82f10f8acab0e6d4a709bbd647b34c5e886a3729c4b13ae4293827c33.woff2",
        "uri": "/api/library/fonts/font-9b5b424911/files/1-84fcd5e82f10f8acab0e6d4a709bbd647b34c5e886a3729c4b13ae4293827c33.woff2",
        "bytes": 2495452,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-d7c018de43675f10cc7352572025570f514aacb70999256bedadcaf80371d923.woff2",
        "uri": "/api/library/fonts/font-9b5b424911/files/2-d7c018de43675f10cc7352572025570f514aacb70999256bedadcaf80371d923.woff2",
        "bytes": 2569928,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-034dea8559569446bf7d784477b48812ed9ede1ae41e45a2035328cd2c70d2c8.woff2",
        "uri": "/api/library/fonts/font-9b5b424911/files/3-034dea8559569446bf7d784477b48812ed9ede1ae41e45a2035328cd2c70d2c8.woff2",
        "bytes": 2753460,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-7a71e9df0c0e059a30abd0725fc62b73d704eccd70177b2d4c1ec1c760c9ab0b.woff2",
        "uri": "/api/library/fonts/font-9b5b424911/files/4-7a71e9df0c0e059a30abd0725fc62b73d704eccd70177b2d4c1ec1c760c9ab0b.woff2",
        "bytes": 2932064,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "font-d827fee346",
    "excalidrawId": 10201,
    "name": "汉仪合龙行书",
    "family": "汉仪合龙行书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3247996,
    "preview": "/font-previews/font-d827fee346.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 800,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪合龙行书.TTF",
    "sourceSha256": "d827fee3468bc3520ac4a8be8adf59d6624493dbd360ef9924c0b09cf33a5673",
    "files": [
      {
        "name": "0-49a4ccdc0e3d1c598912b9da35b61cfa2c6a145dc24b5474ae204786351b37a9.woff2",
        "uri": "/api/library/fonts/font-d827fee346/files/0-49a4ccdc0e3d1c598912b9da35b61cfa2c6a145dc24b5474ae204786351b37a9.woff2",
        "bytes": 51440,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00E9,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2160-216B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3002,U+3005,U+3008-3011,U+3013-3017,U+3105-3129,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-9835b41ca75aaa0feb2242f389563d2fdf2416ea41e635c1e2d2be9ffa5bfd8f.woff2",
        "uri": "/api/library/fonts/font-d827fee346/files/1-9835b41ca75aaa0feb2242f389563d2fdf2416ea41e635c1e2d2be9ffa5bfd8f.woff2",
        "bytes": 3196556,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-ef6605f81f",
    "excalidrawId": 10202,
    "name": "汉仪国强行书",
    "family": "汉仪国强行书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3830796,
    "preview": "/font-previews/font-ef6605f81f.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 800,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪国强行书.ttf",
    "sourceSha256": "ef6605f81f71fe1bb802d46e64fcae27c12fabf08b40b860a2371bd3c2011b20",
    "files": [
      {
        "name": "0-1929ed6607d0f1b0b9e6548cd2b9c52f22981aaf8175067257f1f7c2062679d7.woff2",
        "uri": "/api/library/fonts/font-ef6605f81f/files/0-1929ed6607d0f1b0b9e6548cd2b9c52f22981aaf8175067257f1f7c2062679d7.woff2",
        "bytes": 54740,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00E9,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2160-216B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3002,U+3005,U+3008-3011,U+3013-3017,U+3105-3129,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-80dfe4400f59a363f8e70832fc44bfd96f6c34151ac6be7e77a0a901e4b8251c.woff2",
        "uri": "/api/library/fonts/font-ef6605f81f/files/1-80dfe4400f59a363f8e70832fc44bfd96f6c34151ac6be7e77a0a901e4b8251c.woff2",
        "bytes": 3776056,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "w",
    "excalidrawId": 10203,
    "name": "汉仪字酷堂长林体W",
    "family": "汉仪字酷堂长林体W",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2522688,
    "preview": "/font-previews/w.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1028,
      "descender": -202,
      "lineHeight": 1.23
    },
    "source": "其余512款\\其余512款\\汉仪字酷堂长林体W.ttf",
    "sourceSha256": "c814825c9a13b6e0e45d73d50651edd3ab7aaf62554cfe3904c850306789e161",
    "files": [
      {
        "name": "0-78f98bc264e9710a0c34839e86cbc0fd52b64a8af34d1f3fb8d80a4f180a47c1.woff2",
        "uri": "/api/library/fonts/w/files/0-78f98bc264e9710a0c34839e86cbc0fd52b64a8af34d1f3fb8d80a4f180a47c1.woff2",
        "bytes": 19712,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2312,U+2460-2469,U+2474-249B,U+3000-3003,U+3008-3011,U+3013-3017,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-c04239b9ebfc4994ce9dee907390972201a9bce09108a9089d752348ea1065d0.woff2",
        "uri": "/api/library/fonts/w/files/1-c04239b9ebfc4994ce9dee907390972201a9bce09108a9089d752348ea1065d0.woff2",
        "bytes": 2502976,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-c6f1db7b71",
    "excalidrawId": 10204,
    "name": "汉仪孙万民草书繁",
    "family": "汉仪孙万民草书繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2891076,
    "preview": "/font-previews/font-c6f1db7b71.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1110,
      "descender": -454,
      "lineHeight": 1.45
    },
    "source": "其余512款\\其余512款\\汉仪孙万民草书繁.ttf",
    "sourceSha256": "c6f1db7b712c253abdd2b39c9b124ac98c207981e4ada0887a15057f098f2a45",
    "files": [
      {
        "name": "0-df8fae436b7c82ecb6da8e34016b2ed211e7523c67f1479ff0ce1d297547115c.woff2",
        "uri": "/api/library/fonts/font-c6f1db7b71/files/0-df8fae436b7c82ecb6da8e34016b2ed211e7523c67f1479ff0ce1d297547115c.woff2",
        "bytes": 34044,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+2014,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2103,U+2116,U+2260,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3002,U+3008-3011,U+3014-3017,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-7bd923d6830e6b89336a88061f5835052aec4eed5b1ca9494dc1adcd388fb67f.woff2",
        "uri": "/api/library/fonts/font-c6f1db7b71/files/1-7bd923d6830e6b89336a88061f5835052aec4eed5b1ca9494dc1adcd388fb67f.woff2",
        "bytes": 2857032,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-2726bbfe26",
    "excalidrawId": 10205,
    "name": "汉仪尚巍清茶体 繁",
    "family": "汉仪尚巍清茶体 繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4918584,
    "preview": "/font-previews/font-2726bbfe26.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 850,
      "descender": -150,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪尚巍清茶体 繁.ttf",
    "sourceSha256": "2726bbfe26cb5d4e4f89cc658a84106b4bb8a980b5ba5c6dff73353f0777369c",
    "files": [
      {
        "name": "0-a2886f26ce4063105b4362827c67538dd623828032e0145859ff90d0cf8993f5.woff2",
        "uri": "/api/library/fonts/font-2726bbfe26/files/0-a2886f26ce4063105b4362827c67538dd623828032e0145859ff90d0cf8993f5.woff2",
        "bytes": 67640,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+02C7,U+02C9,U+2014,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2460-2469,U+2474-249B,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F4,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-5567311a9bed23e0ca546fb9f41adcc678683e2789faa3b5bfa2b03f06e0ef30.woff2",
        "uri": "/api/library/fonts/font-2726bbfe26/files/1-5567311a9bed23e0ca546fb9f41adcc678683e2789faa3b5bfa2b03f06e0ef30.woff2",
        "bytes": 4850944,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-3988e3c733",
    "excalidrawId": 10206,
    "name": "汉仪尚巍清茶体简",
    "family": "汉仪尚巍清茶体简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4540900,
    "preview": "/font-previews/font-3988e3c733.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 850,
      "descender": -150,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪尚巍清茶体简.ttf",
    "sourceSha256": "3988e3c733890938675ced9aef878b7df4be83dc2e365e720ac4862d6d0c655e",
    "files": [
      {
        "name": "0-dbcacfc80196076eb5378654be30530bbcc7aabbcd9bf40f2a1bb2cb8df873e0.woff2",
        "uri": "/api/library/fonts/font-3988e3c733/files/0-dbcacfc80196076eb5378654be30530bbcc7aabbcd9bf40f2a1bb2cb8df873e0.woff2",
        "bytes": 67640,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+02C7,U+02C9,U+2014,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2460-2469,U+2474-249B,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F4,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-8bdaaefa3807dcc3429d286955bd49e287ec32fbc323f67716bed54fc991f379.woff2",
        "uri": "/api/library/fonts/font-3988e3c733/files/1-8bdaaefa3807dcc3429d286955bd49e287ec32fbc323f67716bed54fc991f379.woff2",
        "bytes": 4473260,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-0979df9686",
    "excalidrawId": 10207,
    "name": "汉仪尚魏小时候",
    "family": "汉仪尚魏小时候",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4703208,
    "preview": "/font-previews/font-0979df9686.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 800,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪尚魏小时候.ttf",
    "sourceSha256": "0979df96860243eabc8b149093ba30a45c255b26f70a45c0a7fc6e2e31cdfbe9",
    "files": [
      {
        "name": "0-4a06412e477acfd8d465795695428945cac87a98409529fbb7abde5e40269c02.woff2",
        "uri": "/api/library/fonts/font-0979df9686/files/0-4a06412e477acfd8d465795695428945cac87a98409529fbb7abde5e40269c02.woff2",
        "bytes": 194332,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+2312,U+2460-2469,U+2474-249B,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-af2b46cab13b82c598f74433b989a57b96bef8a713facdc76c349ce6295d6e36.woff2",
        "uri": "/api/library/fonts/font-0979df9686/files/1-af2b46cab13b82c598f74433b989a57b96bef8a713facdc76c349ce6295d6e36.woff2",
        "bytes": 2106460,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-13f39307e36cd429cc9734479b095bea992186ac2dc7dfe75a596e26739f2e65.woff2",
        "uri": "/api/library/fonts/font-0979df9686/files/2-13f39307e36cd429cc9734479b095bea992186ac2dc7dfe75a596e26739f2e65.woff2",
        "bytes": 2402416,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-10d1edb6d0",
    "excalidrawId": 10208,
    "name": "汉仪尚魏手书",
    "family": "汉仪尚魏手书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6543412,
    "preview": "/font-previews/font-10d1edb6d0.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 873,
      "descender": -423,
      "lineHeight": 1.296
    },
    "source": "其余512款\\其余512款\\汉仪尚魏手书.ttf",
    "sourceSha256": "10d1edb6d0472815311c1707ce442042eb40e974b7ab1ab238700afac55c0424",
    "files": [
      {
        "name": "0-6bc95e82803d8837310909f10cd2bd8ff9ecfb40074df825f747e228ee196a1a.woff2",
        "uri": "/api/library/fonts/font-10d1edb6d0/files/0-6bc95e82803d8837310909f10cd2bd8ff9ecfb40074df825f747e228ee196a1a.woff2",
        "bytes": 201052,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00E9,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2160-216B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3002,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F4,U+3105-3129,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-7ec85584a8a943585093d11d7c17cf453d6732145897c47a88109e42d1c1fd4f.woff2",
        "uri": "/api/library/fonts/font-10d1edb6d0/files/1-7ec85584a8a943585093d11d7c17cf453d6732145897c47a88109e42d1c1fd4f.woff2",
        "bytes": 2465408,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-ecae837d19986a7501d62ff42b767d30b00441c1698ae032a5030402a125324a.woff2",
        "uri": "/api/library/fonts/font-10d1edb6d0/files/2-ecae837d19986a7501d62ff42b767d30b00441c1698ae032a5030402a125324a.woff2",
        "bytes": 1861832,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-2bc5440f3d245eade24135e7d8401b66149d9eae16d379d0bd81286c192cbc93.woff2",
        "uri": "/api/library/fonts/font-10d1edb6d0/files/3-2bc5440f3d245eade24135e7d8401b66149d9eae16d379d0bd81286c192cbc93.woff2",
        "bytes": 2015120,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-98cb748d89",
    "excalidrawId": 10209,
    "name": "汉仪尚魏流云体",
    "family": "汉仪尚魏流云体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5486668,
    "preview": "/font-previews/font-98cb748d89.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 867,
      "descender": -331,
      "lineHeight": 1.198
    },
    "source": "其余512款\\其余512款\\汉仪尚魏流云体.ttf",
    "sourceSha256": "98cb748d8953586ea10a9f7be3199473f542f51aab56d2b06e8c100b93b83390",
    "files": [
      {
        "name": "0-c091604a97c418c883bec24c27679e445a6b02a15d4dfc92eca0dd226bb32f8b.woff2",
        "uri": "/api/library/fonts/font-98cb748d89/files/0-c091604a97c418c883bec24c27679e445a6b02a15d4dfc92eca0dd226bb32f8b.woff2",
        "bytes": 223260,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-3b5d7c99a6bf35d6ee03155fdb80d2944288e3b23fbfd0d32dd5fd19e7f44297.woff2",
        "uri": "/api/library/fonts/font-98cb748d89/files/1-3b5d7c99a6bf35d6ee03155fdb80d2944288e3b23fbfd0d32dd5fd19e7f44297.woff2",
        "bytes": 2512348,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-7106e9f78979785acab70e06d63c4a7f4faebbcce4d85dbea5625de694b8b2fd.woff2",
        "uri": "/api/library/fonts/font-98cb748d89/files/2-7106e9f78979785acab70e06d63c4a7f4faebbcce4d85dbea5625de694b8b2fd.woff2",
        "bytes": 2751060,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-544ccfdaac",
    "excalidrawId": 10210,
    "name": "汉仪尚魏花语体",
    "family": "汉仪尚魏花语体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5099236,
    "preview": "/font-previews/font-544ccfdaac.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 884,
      "descender": -334,
      "lineHeight": 1.218
    },
    "source": "其余512款\\其余512款\\汉仪尚魏花语体.ttf",
    "sourceSha256": "544ccfdaaca09a23f74969fec0a3808acca7407001accdc2cc1073f0e44f6e88",
    "files": [
      {
        "name": "0-eee7ca455fa9f71d9f3e139ac66271485959a09394aa9c7ac062642450a7cdf5.woff2",
        "uri": "/api/library/fonts/font-544ccfdaac/files/0-eee7ca455fa9f71d9f3e139ac66271485959a09394aa9c7ac062642450a7cdf5.woff2",
        "bytes": 172660,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-8eb0767d7f6e191c3811d844482175e36a2617a5bdbb988bd837dcb3b3b9ddef.woff2",
        "uri": "/api/library/fonts/font-544ccfdaac/files/1-8eb0767d7f6e191c3811d844482175e36a2617a5bdbb988bd837dcb3b3b9ddef.woff2",
        "bytes": 2292744,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-0df5898c98b2159999b158e3d1bbeaee6d909421b1fa08f2322326c79e1f926d.woff2",
        "uri": "/api/library/fonts/font-544ccfdaac/files/2-0df5898c98b2159999b158e3d1bbeaee6d909421b1fa08f2322326c79e1f926d.woff2",
        "bytes": 2633832,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-7a147235ed",
    "excalidrawId": 10211,
    "name": "汉仪张乃仁行书简",
    "family": "汉仪张乃仁行书简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2687636,
    "preview": "/font-previews/font-7a147235ed.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 906,
      "descender": -332,
      "lineHeight": 1.238
    },
    "source": "其余512款\\其余512款\\汉仪张乃仁行书简.ttf",
    "sourceSha256": "7a147235ed9fa0b165d2ab25984fab5f07384508cc6ea9d5c532a669fd5c5b2d",
    "files": [
      {
        "name": "0-cb9528c0df08ec0d3f0c426e52196486396d23b236e58df38b26cefebdc55db0.woff2",
        "uri": "/api/library/fonts/font-7a147235ed/files/0-cb9528c0df08ec0d3f0c426e52196486396d23b236e58df38b26cefebdc55db0.woff2",
        "bytes": 89164,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00E9,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2160-216B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3002,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F4,U+3105-3129,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-13211bbb86ca1edc6132bca9c09c39bb880fe1abfd064a178fd49acb0b8d7512.woff2",
        "uri": "/api/library/fonts/font-7a147235ed/files/1-13211bbb86ca1edc6132bca9c09c39bb880fe1abfd064a178fd49acb0b8d7512.woff2",
        "bytes": 2598472,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-c1d99799f9",
    "excalidrawId": 10212,
    "name": "汉仪拙楷",
    "family": "汉仪拙楷",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4097332,
    "preview": "/font-previews/font-c1d99799f9.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1230,
      "descender": -286,
      "lineHeight": 1.45
    },
    "source": "其余512款\\其余512款\\汉仪拙楷.ttf",
    "sourceSha256": "c1d99799f9e4003140c1da8ed270c0e5464e3fc81a8cc5dd83129aee3253b2d9",
    "files": [
      {
        "name": "0-6381f5df093c2ed494d0b97bb653d39060ba7d9d5068358b3d1f2ec9a43d9062.woff2",
        "uri": "/api/library/fonts/font-c1d99799f9/files/0-6381f5df093c2ed494d0b97bb653d39060ba7d9d5068358b3d1f2ec9a43d9062.woff2",
        "bytes": 107256,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+03BC,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-e4d19734c3d8f8c9beea677487ba77105bf70e2431c6445b24690c2580c0f83b.woff2",
        "uri": "/api/library/fonts/font-c1d99799f9/files/1-e4d19734c3d8f8c9beea677487ba77105bf70e2431c6445b24690c2580c0f83b.woff2",
        "bytes": 1264256,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-13d153dc1edfccc36be97c53478a23b6b35a18325298078febb2bae2a50bfa12.woff2",
        "uri": "/api/library/fonts/font-c1d99799f9/files/2-13d153dc1edfccc36be97c53478a23b6b35a18325298078febb2bae2a50bfa12.woff2",
        "bytes": 1347644,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-76ab64567de292c4ef516cad5cda11b5097078075ce519f0450be18df4a7ac66.woff2",
        "uri": "/api/library/fonts/font-c1d99799f9/files/3-76ab64567de292c4ef516cad5cda11b5097078075ce519f0450be18df4a7ac66.woff2",
        "bytes": 1378176,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-fc5feefba4",
    "excalidrawId": 10213,
    "name": "汉仪新蒂张即之体",
    "family": "汉仪新蒂张即之体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3106784,
    "preview": "/font-previews/font-fc5feefba4.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1716,
      "descender": -418,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪新蒂张即之体.ttf",
    "sourceSha256": "fc5feefba4a72901788a5c3101b2a04635b128716490000a15bd558a7939f737",
    "files": [
      {
        "name": "0-14d33a5245f4d9661117bfd6a6e4ee411b674bf1371808ae94e9927873c09f4c.woff2",
        "uri": "/api/library/fonts/font-fc5feefba4/files/0-14d33a5245f4d9661117bfd6a6e4ee411b674bf1371808ae94e9927873c09f4c.woff2",
        "bytes": 33164,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227,U+2229-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-e1601150e028a3e1174117eda052831436f3e5df4927d95dc06350c6ec42b7d2.woff2",
        "uri": "/api/library/fonts/font-fc5feefba4/files/1-e1601150e028a3e1174117eda052831436f3e5df4927d95dc06350c6ec42b7d2.woff2",
        "bytes": 1449764,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-8dff273e9e7f44262bd02ade9ac303a27507413f414be60f24ed88099042a141.woff2",
        "uri": "/api/library/fonts/font-fc5feefba4/files/2-8dff273e9e7f44262bd02ade9ac303a27507413f414be60f24ed88099042a141.woff2",
        "bytes": 1623856,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-e7312476fe",
    "excalidrawId": 10214,
    "name": "汉仪新蒂文征明体",
    "family": "汉仪新蒂文征明体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2264088,
    "preview": "/font-previews/font-e7312476fe.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2637,
      "descender": -1192,
      "lineHeight": 1.45
    },
    "source": "其余512款\\其余512款\\汉仪新蒂文征明体.ttf",
    "sourceSha256": "e7312476fe2a4cb97b9bdf95470ad8faf5c20a3eaf0abf42e77824dab9dded22",
    "files": [
      {
        "name": "0-8342f8bb318f819d45752e6e13af5a9a8c1d3ad27443182af7dcf887d014ba52.woff2",
        "uri": "/api/library/fonts/font-e7312476fe/files/0-8342f8bb318f819d45752e6e13af5a9a8c1d3ad27443182af7dcf887d014ba52.woff2",
        "bytes": 105504,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-e52b19390158c180006509243da1a2a5ed257a3b351a9754ed69dc5977a3186d.woff2",
        "uri": "/api/library/fonts/font-e7312476fe/files/1-e52b19390158c180006509243da1a2a5ed257a3b351a9754ed69dc5977a3186d.woff2",
        "bytes": 2158584,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-101f2347ab",
    "excalidrawId": 10215,
    "name": "汉仪新蒂春联体",
    "family": "汉仪新蒂春联体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6156516,
    "preview": "/font-previews/font-101f2347ab.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1716,
      "descender": -418,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪新蒂春联体.ttf",
    "sourceSha256": "101f2347ab4956cc2765e62a1f8e61c229e176637fefcf4caeea98a5b1d08ee4",
    "files": [
      {
        "name": "0-8d5b1e898eab6f515ed3745689ac6599c4a5b38527dc0f71119c9387c0575557.woff2",
        "uri": "/api/library/fonts/font-101f2347ab/files/0-8d5b1e898eab6f515ed3745689ac6599c4a5b38527dc0f71119c9387c0575557.woff2",
        "bytes": 55632,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7,U+00B0-00B1,U+2018-2019,U+201C-201D,U+3000-3002,U+300A-300B,U+FF01,U+FF0C,U+FF1A-FF1B,U+FF1F"
      },
      {
        "name": "1-d1349b5962929c510bdecf37ea8e8115c183e6075ac382c722e3fcdafc77b9fe.woff2",
        "uri": "/api/library/fonts/font-101f2347ab/files/1-d1349b5962929c510bdecf37ea8e8115c183e6075ac382c722e3fcdafc77b9fe.woff2",
        "bytes": 1865436,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-7653fc0ce8d32e70ffb45b86476ee7100f4dcdfeae1204daaa3f979b17313eda.woff2",
        "uri": "/api/library/fonts/font-101f2347ab/files/2-7653fc0ce8d32e70ffb45b86476ee7100f4dcdfeae1204daaa3f979b17313eda.woff2",
        "bytes": 2062528,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-017c44874effe28561eb6983ccbe72f66b3f9e28cf2795f3b67ece54e8073491.woff2",
        "uri": "/api/library/fonts/font-101f2347ab/files/3-017c44874effe28561eb6983ccbe72f66b3f9e28cf2795f3b67ece54e8073491.woff2",
        "bytes": 2172920,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-d65fecde4a",
    "excalidrawId": 10216,
    "name": "汉仪新蒂涂鸦体",
    "family": "汉仪新蒂涂鸦体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4900992,
    "preview": "/font-previews/font-d65fecde4a.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1716,
      "descender": -418,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪新蒂涂鸦体.ttf",
    "sourceSha256": "d65fecde4aff5a4c28b6d2b0aeb01a6fed73a3da3aeda923dd4ddf9578bc3b73",
    "files": [
      {
        "name": "0-bfdfbe7b474ff49342b08e00b03529cef26e6ba9f720b7f4a17701e64dfd4f1f.woff2",
        "uri": "/api/library/fonts/font-d65fecde4a/files/0-bfdfbe7b474ff49342b08e00b03529cef26e6ba9f720b7f4a17701e64dfd4f1f.woff2",
        "bytes": 79608,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-bb9cb38372afa298d47aa0334bd33067e9ceeca602042bdc0a8ba49e37941db3.woff2",
        "uri": "/api/library/fonts/font-d65fecde4a/files/1-bb9cb38372afa298d47aa0334bd33067e9ceeca602042bdc0a8ba49e37941db3.woff2",
        "bytes": 1484820,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-22736540be599b289244538081d759b62994cf5443dcd8ccb8744b572a344ebc.woff2",
        "uri": "/api/library/fonts/font-d65fecde4a/files/2-22736540be599b289244538081d759b62994cf5443dcd8ccb8744b572a344ebc.woff2",
        "bytes": 1619184,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-ac167f184c7ac8c0dd04af7fd0abd6dda57a351a7f85b36e27efdc9bcbef6044.woff2",
        "uri": "/api/library/fonts/font-d65fecde4a/files/3-ac167f184c7ac8c0dd04af7fd0abd6dda57a351a7f85b36e27efdc9bcbef6044.woff2",
        "bytes": 1717380,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-e4728dfdf1",
    "excalidrawId": 10217,
    "name": "汉仪新蒂蜡笔体",
    "family": "汉仪新蒂蜡笔体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2817432,
    "preview": "/font-previews/font-e4728dfdf1.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1716,
      "descender": -418,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪新蒂蜡笔体.ttf",
    "sourceSha256": "e4728dfdf11d499b33b956a574b8f5c9631692d8f377019c98db93b4ca625c49",
    "files": [
      {
        "name": "0-cad39142b42c2f78d76e89c00a7c5d62d4b1f1c7291d6bbba687b04b5078e45e.woff2",
        "uri": "/api/library/fonts/font-e4728dfdf1/files/0-cad39142b42c2f78d76e89c00a7c5d62d4b1f1c7291d6bbba687b04b5078e45e.woff2",
        "bytes": 29900,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-50d03d6392e14c66e868ca0139b5aee2fa84cf32c1b600f090dda1a49891dc91.woff2",
        "uri": "/api/library/fonts/font-e4728dfdf1/files/1-50d03d6392e14c66e868ca0139b5aee2fa84cf32c1b600f090dda1a49891dc91.woff2",
        "bytes": 864404,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-f92a8b4777bd4bd6c05e2856477c194e4b750898241bb173691564acfcc00e5d.woff2",
        "uri": "/api/library/fonts/font-e4728dfdf1/files/2-f92a8b4777bd4bd6c05e2856477c194e4b750898241bb173691564acfcc00e5d.woff2",
        "bytes": 914884,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-c29161cc47f25ec49b42b6521d22b955f68e45e5308c6129e73c2a64f6ae2ecf.woff2",
        "uri": "/api/library/fonts/font-e4728dfdf1/files/3-c29161cc47f25ec49b42b6521d22b955f68e45e5308c6129e73c2a64f6ae2ecf.woff2",
        "bytes": 1008244,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-29f600f4d6",
    "excalidrawId": 10218,
    "name": "汉仪明禅刻本",
    "family": "汉仪明禅刻本",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2191476,
    "preview": "/font-previews/font-29f600f4d6.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1001,
      "descender": -314,
      "lineHeight": 1.315
    },
    "source": "其余512款\\其余512款\\汉仪明禅刻本.ttf",
    "sourceSha256": "29f600f4d6aa65c37cb83bba5a5813fc944e61080f937b376a4f2a75a695f8a6",
    "files": [
      {
        "name": "0-56cbadeab82b20b470e5e88dee1b56331ee0511ab3b021903ec1373ada2646c3.woff2",
        "uri": "/api/library/fonts/font-29f600f4d6/files/0-56cbadeab82b20b470e5e88dee1b56331ee0511ab3b021903ec1373ada2646c3.woff2",
        "bytes": 23104,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-b2450f41bedc19df551934f70f9193a56758ff7db5a0681e2d81867518c5f6a7.woff2",
        "uri": "/api/library/fonts/font-29f600f4d6/files/1-b2450f41bedc19df551934f70f9193a56758ff7db5a0681e2d81867518c5f6a7.woff2",
        "bytes": 2168372,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-16f74bd2e7",
    "excalidrawId": 10219,
    "name": "汉仪星宇体简",
    "family": "汉仪星宇体简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2556328,
    "preview": "/font-previews/font-16f74bd2e7.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 963,
      "descender": -344,
      "lineHeight": 1.307
    },
    "source": "其余512款\\其余512款\\汉仪星宇体简.ttf",
    "sourceSha256": "16f74bd2e72cc679cc09fb1de596436ed9d8b0f05c5efa5320d28de37f1bca59",
    "files": [
      {
        "name": "0-66c7484ce58e54cb7b56cddf0e6a1d4bc5ad07244fc7a45646b7b6c828e4c439.woff2",
        "uri": "/api/library/fonts/font-16f74bd2e7/files/0-66c7484ce58e54cb7b56cddf0e6a1d4bc5ad07244fc7a45646b7b6c828e4c439.woff2",
        "bytes": 2556328,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-a680bba2c5",
    "excalidrawId": 10220,
    "name": "汉仪星宇体繁",
    "family": "汉仪星宇体繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2737256,
    "preview": "/font-previews/font-a680bba2c5.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 963,
      "descender": -344,
      "lineHeight": 1.307
    },
    "source": "其余512款\\其余512款\\汉仪星宇体繁.ttf",
    "sourceSha256": "a680bba2c531d9bc965f6889b69d7cedec0e7a646950fa087fd963a5d0e9631e",
    "files": [
      {
        "name": "0-1d2ae6f493a7f3c8f92a754011344647a703c351783c2de05e46938b1e3dad1a.woff2",
        "uri": "/api/library/fonts/font-a680bba2c5/files/0-1d2ae6f493a7f3c8f92a754011344647a703c351783c2de05e46938b1e3dad1a.woff2",
        "bytes": 2737256,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-5dff65f8ab",
    "excalidrawId": 10221,
    "name": "汉仪智草繁",
    "family": "汉仪智草繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "A a 0 1 2 3",
    "formats": "WOFF2",
    "bytes": 506296,
    "preview": "/font-previews/font-5dff65f8ab.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪智草繁.ttf",
    "sourceSha256": "5dff65f8ab75c84b55fe6ae4eec28899e3080f3045a64bba73a8638a81b7d2bb",
    "files": [
      {
        "name": "0-9d51a04ee5b905e0a63e83a2d0d60531e894df0d6f9ba85def03956375384a48.woff2",
        "uri": "/api/library/fonts/font-5dff65f8ab/files/0-9d51a04ee5b905e0a63e83a2d0d60531e894df0d6f9ba85def03956375384a48.woff2",
        "bytes": 506296,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-a6563c9b38",
    "excalidrawId": 10222,
    "name": "汉仪曹隶繁",
    "family": "汉仪曹隶繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "A a 0 1 2 3",
    "formats": "WOFF2",
    "bytes": 626596,
    "preview": "/font-previews/font-a6563c9b38.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪曹隶繁.ttf",
    "sourceSha256": "a6563c9b383198ce8e4334c25bb21d3405021a5d190c6b020775a7b132bcbad7",
    "files": [
      {
        "name": "0-6aee15f0b5e7090b300131a0ac2328de0b24d5a68c703071ac7a51d47147cde7.woff2",
        "uri": "/api/library/fonts/font-a6563c9b38/files/0-6aee15f0b5e7090b300131a0ac2328de0b24d5a68c703071ac7a51d47147cde7.woff2",
        "bytes": 626596,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-2ec7fcec33",
    "excalidrawId": 10223,
    "name": "汉仪柏青体简",
    "family": "汉仪柏青体简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3032300,
    "preview": "/font-previews/font-2ec7fcec33.webp",
    "metrics": {
      "unitsPerEm": 512,
      "ascender": 409,
      "descender": -102,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪柏青体简.ttf",
    "sourceSha256": "2ec7fcec33f79c5b0f1150fe9157c99f8efcfc47a18cbf3ccd1d0f71b4cebc29",
    "files": [
      {
        "name": "0-65649a4acecdba50f010d0922e860323cb72b50910616f29a5e4ec023f372fb7.woff2",
        "uri": "/api/library/fonts/font-2ec7fcec33/files/0-65649a4acecdba50f010d0922e860323cb72b50910616f29a5e4ec023f372fb7.woff2",
        "bytes": 86916,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-f4c891762fa5d83620764fead8bbd79730cc052e5e752bd0173e8726d6392d02.woff2",
        "uri": "/api/library/fonts/font-2ec7fcec33/files/1-f4c891762fa5d83620764fead8bbd79730cc052e5e752bd0173e8726d6392d02.woff2",
        "bytes": 2945384,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-19c20f50fe",
    "excalidrawId": 10224,
    "name": "汉仪柏青体繁",
    "family": "汉仪柏青体繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3308344,
    "preview": "/font-previews/font-19c20f50fe.webp",
    "metrics": {
      "unitsPerEm": 512,
      "ascender": 409,
      "descender": -102,
      "lineHeight": 1.15
    },
    "source": "详情页前38款\\详情页前38款\\汉仪柏青体繁.ttf",
    "sourceSha256": "19c20f50fe4f52199b7fe820a75ce374d45d0eccaf6e72e251451898fbf5d175",
    "files": [
      {
        "name": "0-26e831ff58628c54497c0c3842669dcfec929466062e0cf2dc7a35364bcc560d.woff2",
        "uri": "/api/library/fonts/font-19c20f50fe/files/0-26e831ff58628c54497c0c3842669dcfec929466062e0cf2dc7a35364bcc560d.woff2",
        "bytes": 86920,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-2c580ebec4d3d9d9a1006a461fd47197aed7d299d13e9def50461101b54a3410.woff2",
        "uri": "/api/library/fonts/font-19c20f50fe/files/1-2c580ebec4d3d9d9a1006a461fd47197aed7d299d13e9def50461101b54a3410.woff2",
        "bytes": 3221424,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-41ca238ea1",
    "excalidrawId": 10225,
    "name": "汉仪王行繁",
    "family": "汉仪王行繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 463292,
    "preview": "/font-previews/font-41ca238ea1.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪王行繁.ttf",
    "sourceSha256": "41ca238ea1f14d28d26fb12d1edfc7d651cc0cdcceaf114099adf67877963cb5",
    "files": [
      {
        "name": "0-37b6fc393d62ab0cf35bbdfce049e80cf086827167d1bf41167c437c6c7f7e12.woff2",
        "uri": "/api/library/fonts/font-41ca238ea1/files/0-37b6fc393d62ab0cf35bbdfce049e80cf086827167d1bf41167c437c6c7f7e12.woff2",
        "bytes": 463292,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-c2df8f7e0d",
    "excalidrawId": 10226,
    "name": "汉仪珍珠隶简",
    "family": "汉仪珍珠隶简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6236112,
    "preview": "/font-previews/font-c2df8f7e0d.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2007,
      "descender": -451,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\汉仪珍珠隶简.ttf",
    "sourceSha256": "c2df8f7e0d70e03c8c8f0d4e4b43cee37f78cd1d81a491696be99c7b111c7e23",
    "files": [
      {
        "name": "0-60cbfe80c2643baa15da9bce3ca4644b6be871726925acbd8c72e834ecfd816a.woff2",
        "uri": "/api/library/fonts/font-c2df8f7e0d/files/0-60cbfe80c2643baa15da9bce3ca4644b6be871726925acbd8c72e834ecfd816a.woff2",
        "bytes": 148812,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-28ab0ead06ecba6b8588d09e8f90ed7e36d835dde33b9a21951aa60180880ee7.woff2",
        "uri": "/api/library/fonts/font-c2df8f7e0d/files/1-28ab0ead06ecba6b8588d09e8f90ed7e36d835dde33b9a21951aa60180880ee7.woff2",
        "bytes": 2854212,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7315"
      },
      {
        "name": "2-aad531f9c5cfcbd1284b81053d9b9d82284f34a9f3fbed78171b10a9b4a9ef95.woff2",
        "uri": "/api/library/fonts/font-c2df8f7e0d/files/2-aad531f9c5cfcbd1284b81053d9b9d82284f34a9f3fbed78171b10a9b4a9ef95.woff2",
        "bytes": 3233088,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7316-9FA0"
      }
    ]
  },
  {
    "slug": "font-6c6626b75e",
    "excalidrawId": 10227,
    "name": "汉仪珍珠隶繁",
    "family": "汉仪珍珠隶繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6694296,
    "preview": "/font-previews/font-6c6626b75e.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2007,
      "descender": -451,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\汉仪珍珠隶繁.ttf",
    "sourceSha256": "6c6626b75e215addbe2972c548e94f7a3e974e221a8130cb261f12515f24da35",
    "files": [
      {
        "name": "0-99b9c8e1614fcd28f3fa6ab9ad6809fb3f2635c7af2d77e5ca99a8ab8716a66b.woff2",
        "uri": "/api/library/fonts/font-6c6626b75e/files/0-99b9c8e1614fcd28f3fa6ab9ad6809fb3f2635c7af2d77e5ca99a8ab8716a66b.woff2",
        "bytes": 148812,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-b1152c0d3b4a6c79d7405e4184f60f781461a557bddbb7dcb132380bc710a13e.woff2",
        "uri": "/api/library/fonts/font-6c6626b75e/files/1-b1152c0d3b4a6c79d7405e4184f60f781461a557bddbb7dcb132380bc710a13e.woff2",
        "bytes": 3022700,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7315"
      },
      {
        "name": "2-e727fe5a21697b081fade4a97c98864ff44c4c29c72300fa9c80e76fb1461d36.woff2",
        "uri": "/api/library/fonts/font-6c6626b75e/files/2-e727fe5a21697b081fade4a97c98864ff44c4c29c72300fa9c80e76fb1461d36.woff2",
        "bytes": 3522784,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7316-9FA0"
      }
    ]
  },
  {
    "slug": "font-bbac296ff7",
    "excalidrawId": 10228,
    "name": "汉仪甜心体",
    "family": "汉仪甜心体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4765100,
    "preview": "/font-previews/font-bbac296ff7.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1042,
      "descender": -430,
      "lineHeight": 1.45
    },
    "source": "其余512款\\其余512款\\汉仪甜心体.ttf",
    "sourceSha256": "bbac296ff7931b3d2b615a4d788f0e8de2f45bb26b8339c2407c4e42a6c62a28",
    "files": [
      {
        "name": "0-7fdffe996302de2af231af49aec3b6df200dee29a3b8dce81f18221a1393c875.woff2",
        "uri": "/api/library/fonts/font-bbac296ff7/files/0-7fdffe996302de2af231af49aec3b6df200dee29a3b8dce81f18221a1393c875.woff2",
        "bytes": 159024,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-0083acf9c69ab683fdccfaf2296dcc5d01dd287b209ba497e35a447c971283a3.woff2",
        "uri": "/api/library/fonts/font-bbac296ff7/files/1-0083acf9c69ab683fdccfaf2296dcc5d01dd287b209ba497e35a447c971283a3.woff2",
        "bytes": 2063008,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-9527df0eae18ec0db6977780fa32d7c3f82ddb745b82352a72d1aad8c4ea414c.woff2",
        "uri": "/api/library/fonts/font-bbac296ff7/files/2-9527df0eae18ec0db6977780fa32d7c3f82ddb745b82352a72d1aad8c4ea414c.woff2",
        "bytes": 2543068,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-fd69ec499d",
    "excalidrawId": 10229,
    "name": "汉仪福满堂",
    "family": "汉仪福满堂",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2971728,
    "preview": "/font-previews/font-fd69ec499d.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 920,
      "descender": -276,
      "lineHeight": 1.196
    },
    "source": "其余512款\\其余512款\\汉仪福满堂.ttf",
    "sourceSha256": "fd69ec499dc7654397ab7773c7fe4b0b63d07ef9a091caf95377ca6f2cfc2179",
    "files": [
      {
        "name": "0-94a45279f0aa7f9a5832fe8610e9811704e54113d9d74bd7f670251d87ffd577.woff2",
        "uri": "/api/library/fonts/font-fd69ec499d/files/0-94a45279f0aa7f9a5832fe8610e9811704e54113d9d74bd7f670251d87ffd577.woff2",
        "bytes": 25196,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+03BC,U+2014,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2103,U+2116,U+2160-216B,U+2190-2193,U+221A,U+221E,U+2248,U+2260,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3002,U+3008-3011,U+3013-3017,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-4399cac179f7e583895e8a18d21188292326e5697375291a12f3fc5c01879ce2.woff2",
        "uri": "/api/library/fonts/font-fd69ec499d/files/1-4399cac179f7e583895e8a18d21188292326e5697375291a12f3fc5c01879ce2.woff2",
        "bytes": 2946532,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-fce817f3dc",
    "excalidrawId": 10230,
    "name": "汉仪秦川飞影繁",
    "family": "汉仪秦川飞影繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 10730944,
    "preview": "/font-previews/font-fce817f3dc.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1015,
      "descender": -269,
      "lineHeight": 1.284
    },
    "source": "其余512款\\其余512款\\汉仪秦川飞影繁.ttf",
    "sourceSha256": "fce817f3dc22694e90fec5b0096c6a47fc8f14b8b27939d444106871b5103122",
    "files": [
      {
        "name": "0-098afc61f057045258624fcb56572dee08847a4bc9de8cfe7f3927b88b10a85b.woff2",
        "uri": "/api/library/fonts/font-fce817f3dc/files/0-098afc61f057045258624fcb56572dee08847a4bc9de8cfe7f3927b88b10a85b.woff2",
        "bytes": 256092,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-cbc279e461939d806320d707fcb34fa4370e78f697f23a15ad8f49ab45ef45b4.woff2",
        "uri": "/api/library/fonts/font-fce817f3dc/files/1-cbc279e461939d806320d707fcb34fa4370e78f697f23a15ad8f49ab45ef45b4.woff2",
        "bytes": 1881440,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-1ef5bc85425434202a68e29b8af0e7c81ebdfb012219127fcee08da6eedc1e38.woff2",
        "uri": "/api/library/fonts/font-fce817f3dc/files/2-1ef5bc85425434202a68e29b8af0e7c81ebdfb012219127fcee08da6eedc1e38.woff2",
        "bytes": 2947692,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-224ecdb89591575c2c3e84f19cfaa8894d2b211f1a714673817bbc2f75be20d8.woff2",
        "uri": "/api/library/fonts/font-fce817f3dc/files/3-224ecdb89591575c2c3e84f19cfaa8894d2b211f1a714673817bbc2f75be20d8.woff2",
        "bytes": 2730212,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-606e671c14dba32f825e66bf677e1544c1700e9dc006bfd8651072bd978292fb.woff2",
        "uri": "/api/library/fonts/font-fce817f3dc/files/4-606e671c14dba32f825e66bf677e1544c1700e9dc006bfd8651072bd978292fb.woff2",
        "bytes": 2915508,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "font-8f88cbba40",
    "excalidrawId": 10231,
    "name": "汉仪程行体简",
    "family": "汉仪程行体简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3868144,
    "preview": "/font-previews/font-8f88cbba40.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 872,
      "descender": -288,
      "lineHeight": 1.16
    },
    "source": "其余512款\\其余512款\\汉仪程行体简.TTF",
    "sourceSha256": "8f88cbba407d620e52ae4fb184d7b7d89ea066e390c2302ae56895756a7f3560",
    "files": [
      {
        "name": "0-8908573b583daa5dc540ff9903c74c79c1f8d0fb842fde6ae49052b0c94643f8.woff2",
        "uri": "/api/library/fonts/font-8f88cbba40/files/0-8908573b583daa5dc540ff9903c74c79c1f8d0fb842fde6ae49052b0c94643f8.woff2",
        "bytes": 68036,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-d7003c5099beff6eff3bcd4130f6d40cf5e527634929e72e1bcd225640b7efbf.woff2",
        "uri": "/api/library/fonts/font-8f88cbba40/files/1-d7003c5099beff6eff3bcd4130f6d40cf5e527634929e72e1bcd225640b7efbf.woff2",
        "bytes": 3800108,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-077244af2f",
    "excalidrawId": 10232,
    "name": "汉仪苏泽立行楷繁",
    "family": "汉仪苏泽立行楷繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2811772,
    "preview": "/font-previews/font-077244af2f.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 964,
      "descender": -228,
      "lineHeight": 1.192
    },
    "source": "其余512款\\其余512款\\汉仪苏泽立行楷繁.ttf",
    "sourceSha256": "077244af2f68639c63de64c9ebb8dedf956f11ab4ce7e2fd806cf83fcd5ac121",
    "files": [
      {
        "name": "0-31697d3f54a7824ea590d562224033419a72c548240655309966ddedb59e3839.woff2",
        "uri": "/api/library/fonts/font-077244af2f/files/0-31697d3f54a7824ea590d562224033419a72c548240655309966ddedb59e3839.woff2",
        "bytes": 172272,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410,U+0412-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-3ff95722f46a638f66eb2c5d9db9296e14d1b366d2e6ffd7d417f67b2b11b4c9.woff2",
        "uri": "/api/library/fonts/font-077244af2f/files/1-3ff95722f46a638f66eb2c5d9db9296e14d1b366d2e6ffd7d417f67b2b11b4c9.woff2",
        "bytes": 2639500,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-34cb793f52",
    "excalidrawId": 10233,
    "name": "汉仪范笑歌隶书简",
    "family": "汉仪范笑歌隶书简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4444036,
    "preview": "/font-previews/font-34cb793f52.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2007,
      "descender": -451,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\汉仪范笑歌隶书简.ttf",
    "sourceSha256": "34cb793f52ecef9bff7636d6dd61f7a2d2694b1816a4630cd68927f06267f529",
    "files": [
      {
        "name": "0-1481da277714554f33d21fa72593e967e8da2c2ce2889d35b62ccb3b5fe9cb09.woff2",
        "uri": "/api/library/fonts/font-34cb793f52/files/0-1481da277714554f33d21fa72593e967e8da2c2ce2889d35b62ccb3b5fe9cb09.woff2",
        "bytes": 128964,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-69692dfcf288d9ac11c8aee15b195f68678501a7aade68a76c99bc2944a120a0.woff2",
        "uri": "/api/library/fonts/font-34cb793f52/files/1-69692dfcf288d9ac11c8aee15b195f68678501a7aade68a76c99bc2944a120a0.woff2",
        "bytes": 4315072,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-706af58aab",
    "excalidrawId": 10234,
    "name": "汉仪范笑歌隶书繁",
    "family": "汉仪范笑歌隶书繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4741296,
    "preview": "/font-previews/font-706af58aab.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2007,
      "descender": -451,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\汉仪范笑歌隶书繁.ttf",
    "sourceSha256": "706af58aabc15ec2dd0433fd35c63d139cabb9f61948e119ac6053955c5fc884",
    "files": [
      {
        "name": "0-203589f8ea6640e7499e2c1cfadd679dafabf2784e9aa8f3b8de2c60275a17ad.woff2",
        "uri": "/api/library/fonts/font-706af58aab/files/0-203589f8ea6640e7499e2c1cfadd679dafabf2784e9aa8f3b8de2c60275a17ad.woff2",
        "bytes": 128964,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-2a57c81afc3b29fb60c40ed1a0b3770fa3e4e99050401ae0f0e3e1d78925040f.woff2",
        "uri": "/api/library/fonts/font-706af58aab/files/1-2a57c81afc3b29fb60c40ed1a0b3770fa3e4e99050401ae0f0e3e1d78925040f.woff2",
        "bytes": 4612332,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-9706ce12e9",
    "excalidrawId": 10235,
    "name": "汉仪行楷简",
    "family": "汉仪行楷简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5320072,
    "preview": "/font-previews/font-9706ce12e9.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪行楷简.TTF",
    "sourceSha256": "9706ce12e9a84ef511cd897b59216af1a475bfae25760b0024611f00cfc23957",
    "files": [
      {
        "name": "0-8eb7365244b0b116178ffeb2893b3695952bac5e890048045c417c3d58df4915.woff2",
        "uri": "/api/library/fonts/font-9706ce12e9/files/0-8eb7365244b0b116178ffeb2893b3695952bac5e890048045c417c3d58df4915.woff2",
        "bytes": 100780,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-8b53fd311071792a92d31a1ead8d121a8e98f8115b518a6dd57743acb4cfc177.woff2",
        "uri": "/api/library/fonts/font-9706ce12e9/files/1-8b53fd311071792a92d31a1ead8d121a8e98f8115b518a6dd57743acb4cfc177.woff2",
        "bytes": 5219292,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-8c72a1b124",
    "excalidrawId": 10236,
    "name": "汉仪铁山隶书简",
    "family": "汉仪铁山隶书简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6472020,
    "preview": "/font-previews/font-8c72a1b124.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2007,
      "descender": -451,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\汉仪铁山隶书简.ttf",
    "sourceSha256": "8c72a1b124d6a932aa4987649953cbb46eb4ad3982a4383ac9f95da04a1a6e83",
    "files": [
      {
        "name": "0-a0489477fc13cc106d0320bd071a77986e1894ea415f4644d70363c5e5791edc.woff2",
        "uri": "/api/library/fonts/font-8c72a1b124/files/0-a0489477fc13cc106d0320bd071a77986e1894ea415f4644d70363c5e5791edc.woff2",
        "bytes": 140416,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-6ccc9bc28021f36703ac42fcc35a87b547f51a4b1c9c73db1ddf000c6b8657a2.woff2",
        "uri": "/api/library/fonts/font-8c72a1b124/files/1-6ccc9bc28021f36703ac42fcc35a87b547f51a4b1c9c73db1ddf000c6b8657a2.woff2",
        "bytes": 2903800,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-af55324b53e102e8ca8729ca75e3023c2b43667cbc161c585abfa7b6e8927ac7.woff2",
        "uri": "/api/library/fonts/font-8c72a1b124/files/2-af55324b53e102e8ca8729ca75e3023c2b43667cbc161c585abfa7b6e8927ac7.woff2",
        "bytes": 3427804,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-d2dc2d6c72",
    "excalidrawId": 10237,
    "name": "汉仪铁山隶书繁",
    "family": "汉仪铁山隶书繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6668028,
    "preview": "/font-previews/font-d2dc2d6c72.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2007,
      "descender": -451,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\汉仪铁山隶书繁.TTF",
    "sourceSha256": "d2dc2d6c7229286aff0317738b5352e241ea2b535354a177a50060ea4621d052",
    "files": [
      {
        "name": "0-4acd42fbeccb2e494aed647318244cbba8c26bb139077ec2d0f2bf0a5e750dfe.woff2",
        "uri": "/api/library/fonts/font-d2dc2d6c72/files/0-4acd42fbeccb2e494aed647318244cbba8c26bb139077ec2d0f2bf0a5e750dfe.woff2",
        "bytes": 140412,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-345a8131333a179be0e743afc740cc15e83e3d70198b503bad39dfe678077a17.woff2",
        "uri": "/api/library/fonts/font-d2dc2d6c72/files/1-345a8131333a179be0e743afc740cc15e83e3d70198b503bad39dfe678077a17.woff2",
        "bytes": 3029316,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-bb273d5ab26ed5cbbac9358a5a2ea097af0c65719d467ca4d9dc193c4fdc4e4f.woff2",
        "uri": "/api/library/fonts/font-d2dc2d6c72/files/2-bb273d5ab26ed5cbbac9358a5a2ea097af0c65719d467ca4d9dc193c4fdc4e4f.woff2",
        "bytes": 3498300,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-d0f43dcb40",
    "excalidrawId": 10238,
    "name": "汉仪锦昌体简",
    "family": "汉仪锦昌体简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4017056,
    "preview": "/font-previews/font-d0f43dcb40.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 852,
      "descender": -360,
      "lineHeight": 1.212
    },
    "source": "其余512款\\其余512款\\汉仪锦昌体简.TTF",
    "sourceSha256": "d0f43dcb40e4c92ef20661533427d02aebf6ecbc9485a4a55d5716c233fd41ca",
    "files": [
      {
        "name": "0-9f5e499e8aefc699f1721a5ab902a8602138bcaf4a0d98a799169d393de228ab.woff2",
        "uri": "/api/library/fonts/font-d0f43dcb40/files/0-9f5e499e8aefc699f1721a5ab902a8602138bcaf4a0d98a799169d393de228ab.woff2",
        "bytes": 83056,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-a90731d4c4c35739e2a187219b79242b9efd0f2c82a2c3f3af7f5ea8e247c967.woff2",
        "uri": "/api/library/fonts/font-d0f43dcb40/files/1-a90731d4c4c35739e2a187219b79242b9efd0f2c82a2c3f3af7f5ea8e247c967.woff2",
        "bytes": 3934000,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-ddbfdaf57f",
    "excalidrawId": 10239,
    "name": "汉仪闫锐敏行楷",
    "family": "汉仪闫锐敏行楷",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3340880,
    "preview": "/font-previews/font-ddbfdaf57f.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 800,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪闫锐敏行楷.ttf",
    "sourceSha256": "ddbfdaf57f6a8b56250c8926f4f685b79cbe3f12dbfa34786b02240a8027a70c",
    "files": [
      {
        "name": "0-4cc0fe33bfdccdae7c3d028766649143d46261f6e8b29487fdbe3a27f031cb0f.woff2",
        "uri": "/api/library/fonts/font-ddbfdaf57f/files/0-4cc0fe33bfdccdae7c3d028766649143d46261f6e8b29487fdbe3a27f031cb0f.woff2",
        "bytes": 52368,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00E9,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2160-216B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3002,U+3005,U+3008-3011,U+3013-3017,U+3105-3129,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-73a9781f89f5286431c0a69cf0628acc5bf5bb9b17ac25b0852876c4f8ab507c.woff2",
        "uri": "/api/library/fonts/font-ddbfdaf57f/files/1-73a9781f89f5286431c0a69cf0628acc5bf5bb9b17ac25b0852876c4f8ab507c.woff2",
        "bytes": 3288512,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-63dd462bc4",
    "excalidrawId": 10240,
    "name": "汉仪雁翎体简",
    "family": "汉仪雁翎体简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3230480,
    "preview": "/font-previews/font-63dd462bc4.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪雁翎体简.TTF",
    "sourceSha256": "63dd462bc409d6f82df86f109e7220a18ff5d224500b2dde56ecd7a500c50417",
    "files": [
      {
        "name": "0-e667c7494087cb2323097fb44ef80e6e9d2fb5cc89c46c45b48276f6d7042397.woff2",
        "uri": "/api/library/fonts/font-63dd462bc4/files/0-e667c7494087cb2323097fb44ef80e6e9d2fb5cc89c46c45b48276f6d7042397.woff2",
        "bytes": 3230480,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-a697203819",
    "excalidrawId": 10241,
    "name": "汉仪雪君体简",
    "family": "汉仪雪君体简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3090900,
    "preview": "/font-previews/font-a697203819.webp",
    "metrics": {
      "unitsPerEm": 512,
      "ascender": 409,
      "descender": -102,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪雪君体简.ttf",
    "sourceSha256": "a69720381988be4f16edd480c0473a7f79afb26a317996c48eac92693b0449d7",
    "files": [
      {
        "name": "0-9a9f82fbe3927bdb0cf6a06d38b72df0b7539f32b6619b6f34f956b5b567f5ca.woff2",
        "uri": "/api/library/fonts/font-a697203819/files/0-9a9f82fbe3927bdb0cf6a06d38b72df0b7539f32b6619b6f34f956b5b567f5ca.woff2",
        "bytes": 80536,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-3ad418b78c4831cb0c7b577d7e81c2975c83b1d6842e2de71196d6f766de28d3.woff2",
        "uri": "/api/library/fonts/font-a697203819/files/1-3ad418b78c4831cb0c7b577d7e81c2975c83b1d6842e2de71196d6f766de28d3.woff2",
        "bytes": 3010364,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-a91d5eba74",
    "excalidrawId": 10242,
    "name": "汉仪雪君体繁",
    "family": "汉仪雪君体繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4841300,
    "preview": "/font-previews/font-a91d5eba74.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪雪君体繁.TTF",
    "sourceSha256": "a91d5eba74838569cac0fc5314fec962f1c85b6fcafb0b3418674ede2adad957",
    "files": [
      {
        "name": "0-04aeb90ce0b1250a5a2cb58459fa15967b28134d8e97bd325058e7f5ca431ac1.woff2",
        "uri": "/api/library/fonts/font-a91d5eba74/files/0-04aeb90ce0b1250a5a2cb58459fa15967b28134d8e97bd325058e7f5ca431ac1.woff2",
        "bytes": 106112,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-d1f08f776d54642a25543eb381517b96f22803f76e16f38464f39cdecdc57a8c.woff2",
        "uri": "/api/library/fonts/font-a91d5eba74/files/1-d1f08f776d54642a25543eb381517b96f22803f76e16f38464f39cdecdc57a8c.woff2",
        "bytes": 4735188,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-e5fac6a8b5",
    "excalidrawId": 10243,
    "name": "汉仪颐和园体",
    "family": "汉仪颐和园体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3163600,
    "preview": "/font-previews/font-e5fac6a8b5.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 862,
      "descender": -162,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪颐和园体.ttf",
    "sourceSha256": "e5fac6a8b55b872464ecaed95b75f30f8b2c8c4334d2cc70075afa76e0e92a5a",
    "files": [
      {
        "name": "0-762db0080a7fa0f9de1cc9d094503d15585ee1bb56362e915b053122fc996bdf.woff2",
        "uri": "/api/library/fonts/font-e5fac6a8b5/files/0-762db0080a7fa0f9de1cc9d094503d15585ee1bb56362e915b053122fc996bdf.woff2",
        "bytes": 20456,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+2014,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2103,U+2116,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3002,U+3008-3011,U+3014-3017,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-1cac08161f82f7b03d35d1fcd10d792255748c1dfe3a32f08376bb977bc1bd0a.woff2",
        "uri": "/api/library/fonts/font-e5fac6a8b5/files/1-1cac08161f82f7b03d35d1fcd10d792255748c1dfe3a32f08376bb977bc1bd0a.woff2",
        "bytes": 1453848,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-490998bd2a66b7a1c5d3631fce6b7c3d4a4e5a1d11bbef3b4a98fe7fb831b157.woff2",
        "uri": "/api/library/fonts/font-e5fac6a8b5/files/2-490998bd2a66b7a1c5d3631fce6b7c3d4a4e5a1d11bbef3b4a98fe7fb831b157.woff2",
        "bytes": 1689296,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-37d94553a6",
    "excalidrawId": 10244,
    "name": "汉仪颜楷繁",
    "family": "汉仪颜楷繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3172084,
    "preview": "/font-previews/font-37d94553a6.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪颜楷繁.TTF",
    "sourceSha256": "37d94553a68f3e6b67ba7c36641e55bf5d6fcee05a91db433b7539c8d91c82af",
    "files": [
      {
        "name": "0-35a1548024bb34138c0ad11bc3e9cc4e9c49204685f8ba87d7664d7baeca8350.woff2",
        "uri": "/api/library/fonts/font-37d94553a6/files/0-35a1548024bb34138c0ad11bc3e9cc4e9c49204685f8ba87d7664d7baeca8350.woff2",
        "bytes": 3172084,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-45731c89a5",
    "excalidrawId": 10245,
    "name": "汉仪魏碑繁",
    "family": "汉仪魏碑繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4815544,
    "preview": "/font-previews/font-45731c89a5.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉仪魏碑繁.TTF",
    "sourceSha256": "45731c89a56aa7b9d12e08e7c4dd9ca908d2f761c00e48f2540b45f953cab467",
    "files": [
      {
        "name": "0-c54a2f8c21a3e7588b0c008119dbb90c71e3d074dab61b54422b0c35e5476744.woff2",
        "uri": "/api/library/fonts/font-45731c89a5/files/0-c54a2f8c21a3e7588b0c008119dbb90c71e3d074dab61b54422b0c35e5476744.woff2",
        "bytes": 100156,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-39e444f904c85960d274f03e33e5acf12d0fca8e0c8abda4ca93743d4d329245.woff2",
        "uri": "/api/library/fonts/font-45731c89a5/files/1-39e444f904c85960d274f03e33e5acf12d0fca8e0c8abda4ca93743d4d329245.woff2",
        "bytes": 4715388,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "w-a0a9c0",
    "excalidrawId": 10246,
    "name": "汉仪黄科榜书 W",
    "family": "汉仪黄科榜书 W",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 29164216,
    "preview": "/font-previews/w-a0a9c0.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1271,
      "descender": -289,
      "lineHeight": 1.45
    },
    "source": "其余512款\\其余512款\\汉仪黄科榜书 W.ttf",
    "sourceSha256": "a0a9c02cf49e4988cd5ad4504b0a9bba4c20516a98fa92fa43afb48d76f5b892",
    "files": [
      {
        "name": "0-f75450dc25e7e659546c0674841bc88d32ee77d8fb5881157305cdd6a0216f42.woff2",
        "uri": "/api/library/fonts/w-a0a9c0/files/0-f75450dc25e7e659546c0674841bc88d32ee77d8fb5881157305cdd6a0216f42.woff2",
        "bytes": 392888,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+03C0,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2248,U+2260,U+2264-2265,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-5a941ac63a08db90a6e444390a5d91636c8ba646e6aa56b8c84a0013cd5a3c4d.woff2",
        "uri": "/api/library/fonts/w-a0a9c0/files/1-5a941ac63a08db90a6e444390a5d91636c8ba646e6aa56b8c84a0013cd5a3c4d.woff2",
        "bytes": 5607120,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5B99"
      },
      {
        "name": "2-b3732eeeabb4f14725b7de162c63649a2a878700d5c0b2685e788bf542ce31c8.woff2",
        "uri": "/api/library/fonts/w-a0a9c0/files/2-b3732eeeabb4f14725b7de162c63649a2a878700d5c0b2685e788bf542ce31c8.woff2",
        "bytes": 5979140,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5B9A-6A80"
      },
      {
        "name": "3-ba9226842b2e3b610982761b7d8bd4a0d91d7218e388236a65e61942c0cbb224.woff2",
        "uri": "/api/library/fonts/w-a0a9c0/files/3-ba9226842b2e3b610982761b7d8bd4a0d91d7218e388236a65e61942c0cbb224.woff2",
        "bytes": 5636680,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6A84-7B4F"
      },
      {
        "name": "4-3e536fe1c31b0ba120edfc0d3512f3909c9bdbff52991ff4fc4969954452b9dc.woff2",
        "uri": "/api/library/fonts/w-a0a9c0/files/4-3e536fe1c31b0ba120edfc0d3512f3909c9bdbff52991ff4fc4969954452b9dc.woff2",
        "bytes": 5656040,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7B50-8C23"
      },
      {
        "name": "5-b032a648c1dffb91bdfc1b89b7f231c93dedbb4b5632745cc641bbb5505ce4a3.woff2",
        "uri": "/api/library/fonts/w-a0a9c0/files/5-b032a648c1dffb91bdfc1b89b7f231c93dedbb4b5632745cc641bbb5505ce4a3.woff2",
        "bytes": 5892348,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8C24-9FA0"
      }
    ]
  },
  {
    "slug": "font-61cbd09c3e",
    "excalidrawId": 10247,
    "name": "汉标儒雅楷书",
    "family": "汉标儒雅楷书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2728108,
    "preview": "/font-previews/font-61cbd09c3e.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2136,
      "descender": -544,
      "lineHeight": 1.309
    },
    "source": "其余512款\\其余512款\\汉标儒雅楷书.ttf",
    "sourceSha256": "61cbd09c3e54f720efb31b718ecac4823d9610b2244adf325ea99a2c625fa82e",
    "files": [
      {
        "name": "0-34ebe778a57f8c6bc5bdd58ea62b5e789beb5d2bb0b4a33e5d0927d3455bbc37.woff2",
        "uri": "/api/library/fonts/font-61cbd09c3e/files/0-34ebe778a57f8c6bc5bdd58ea62b5e789beb5d2bb0b4a33e5d0927d3455bbc37.woff2",
        "bytes": 2728108,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-df4f128127",
    "excalidrawId": 10248,
    "name": "汉标卡拉记号体",
    "family": "汉标卡拉记号体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2254056,
    "preview": "/font-previews/font-df4f128127.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2136,
      "descender": -544,
      "lineHeight": 1.309
    },
    "source": "其余512款\\其余512款\\汉标卡拉记号体.ttf",
    "sourceSha256": "df4f1281277ef6f020a38f23e91920488e8a843053efe691d9cb4e9f254cfa44",
    "files": [
      {
        "name": "0-be95b2ed1a60d581abd6eb01c1d58197fef903720283d76830aeb86351c2595f.woff2",
        "uri": "/api/library/fonts/font-df4f128127/files/0-be95b2ed1a60d581abd6eb01c1d58197fef903720283d76830aeb86351c2595f.woff2",
        "bytes": 2254056,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-c00dae5be6",
    "excalidrawId": 10249,
    "name": "汉标墨荫体",
    "family": "汉标墨荫体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2905236,
    "preview": "/font-previews/font-c00dae5be6.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2136,
      "descender": -544,
      "lineHeight": 1.309
    },
    "source": "其余512款\\其余512款\\汉标墨荫体.ttf",
    "sourceSha256": "c00dae5be6b2cfce9c262a15ff4941fe560f36e4b5daa1bbb3067a39d52f0ad7",
    "files": [
      {
        "name": "0-ba4c0e745b6e6dc0f7b023237620a9a472c48cfe97dbb0c28de1b4ff2cae05f3.woff2",
        "uri": "/api/library/fonts/font-c00dae5be6/files/0-ba4c0e745b6e6dc0f7b023237620a9a472c48cfe97dbb0c28de1b4ff2cae05f3.woff2",
        "bytes": 2905236,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-e89c700b8d",
    "excalidrawId": 10250,
    "name": "汉标大德中国繁",
    "family": "汉标大德中国繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3051256,
    "preview": "/font-previews/font-e89c700b8d.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2136,
      "descender": -544,
      "lineHeight": 1.309
    },
    "source": "其余512款\\其余512款\\汉标大德中国繁.ttf",
    "sourceSha256": "e89c700b8d38c3f2aaa29c6cc55aa835e27c54ba8532d16a8015757ef9336fe2",
    "files": [
      {
        "name": "0-a41a8f93cbe8ed7f6e87b56113f35daa6eb1f832aaa58bfbd68ccfccb5260818.woff2",
        "uri": "/api/library/fonts/font-e89c700b8d/files/0-a41a8f93cbe8ed7f6e87b56113f35daa6eb1f832aaa58bfbd68ccfccb5260818.woff2",
        "bytes": 3051256,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-b063ec0702",
    "excalidrawId": 10251,
    "name": "汉标太极体",
    "family": "汉标太极体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2559020,
    "preview": "/font-previews/font-b063ec0702.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2136,
      "descender": -544,
      "lineHeight": 1.309
    },
    "source": "其余512款\\其余512款\\汉标太极体.ttf",
    "sourceSha256": "b063ec0702888bf76204b278e7f48d5a27ff52bc106b43297db67c0c622bb37b",
    "files": [
      {
        "name": "0-0aa22d425c1083fab0bb08de916ecfbb2d5a587ae2f4f7d23e3269a41d98c3dc.woff2",
        "uri": "/api/library/fonts/font-b063ec0702/files/0-0aa22d425c1083fab0bb08de916ecfbb2d5a587ae2f4f7d23e3269a41d98c3dc.woff2",
        "bytes": 2559020,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-4591a6a074",
    "excalidrawId": 10252,
    "name": "汉标学步体",
    "family": "汉标学步体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2336048,
    "preview": "/font-previews/font-4591a6a074.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2136,
      "descender": -544,
      "lineHeight": 1.309
    },
    "source": "其余512款\\其余512款\\汉标学步体.ttf",
    "sourceSha256": "4591a6a0745b4a4f53052d3e5731b858d33ef364b97b926af977614744463583",
    "files": [
      {
        "name": "0-4f5432a12db9db7b11e4a9280dc6291415e646fcfc2aaf81dce66589bb729f84.woff2",
        "uri": "/api/library/fonts/font-4591a6a074/files/0-4f5432a12db9db7b11e4a9280dc6291415e646fcfc2aaf81dce66589bb729f84.woff2",
        "bytes": 2336048,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-5135fd800b",
    "excalidrawId": 10253,
    "name": "汉标智造国楷",
    "family": "汉标智造国楷",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3710456,
    "preview": "/font-previews/font-5135fd800b.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2136,
      "descender": -544,
      "lineHeight": 1.309
    },
    "source": "其余512款\\其余512款\\汉标智造国楷.ttf",
    "sourceSha256": "5135fd800b0fde9d8dd2ecef4ef5ca51e21d88c93c15d4621bc44fe3ec6e42b2",
    "files": [
      {
        "name": "0-3e759574c6763c19b64fd949508969f6899e24d4c7e558ad4e48777b97f6fb28.woff2",
        "uri": "/api/library/fonts/font-5135fd800b/files/0-3e759574c6763c19b64fd949508969f6899e24d4c7e558ad4e48777b97f6fb28.woff2",
        "bytes": 114808,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-4a4546837f2a24dd1bc268ae6374c0eb54768ec568ddb5f8888a8bf7968fb0aa.woff2",
        "uri": "/api/library/fonts/font-5135fd800b/files/1-4a4546837f2a24dd1bc268ae6374c0eb54768ec568ddb5f8888a8bf7968fb0aa.woff2",
        "bytes": 3595648,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-2c1b4a7227",
    "excalidrawId": 10254,
    "name": "汉标榜样毛笔拼音",
    "family": "汉标榜样毛笔拼音",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2557568,
    "preview": "/font-previews/font-2c1b4a7227.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2136,
      "descender": -544,
      "lineHeight": 1.309
    },
    "source": "其余512款\\其余512款\\汉标榜样毛笔拼音.ttf",
    "sourceSha256": "2c1b4a7227b51297b72776ab0746c876f22f6dbacb3259179a96c96e3b4e0184",
    "files": [
      {
        "name": "0-fac54dbc7e28eb6d20eb33e8970f3528bd01f614c5f6a4ddbdbb0715be8e8881.woff2",
        "uri": "/api/library/fonts/font-2c1b4a7227/files/0-fac54dbc7e28eb6d20eb33e8970f3528bd01f614c5f6a4ddbdbb0715be8e8881.woff2",
        "bytes": 2557568,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-ce2186e1bf",
    "excalidrawId": 10255,
    "name": "汉标清新洒脱体",
    "family": "汉标清新洒脱体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3057552,
    "preview": "/font-previews/font-ce2186e1bf.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2136,
      "descender": -544,
      "lineHeight": 1.309
    },
    "source": "其余512款\\其余512款\\汉标清新洒脱体.ttf",
    "sourceSha256": "ce2186e1bf945d8da6e2e72ea3926785e841ea6349e5af6196faec282c8b38c9",
    "files": [
      {
        "name": "0-3a192b51d2e1c3def95790224ed9156b5312a84d9de99fa9fd0cc94261a79b7b.woff2",
        "uri": "/api/library/fonts/font-ce2186e1bf/files/0-3a192b51d2e1c3def95790224ed9156b5312a84d9de99fa9fd0cc94261a79b7b.woff2",
        "bytes": 3057552,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-4bca6b4e6a",
    "excalidrawId": 10256,
    "name": "汉标熟宣毛笔体",
    "family": "汉标熟宣毛笔体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3892056,
    "preview": "/font-previews/font-4bca6b4e6a.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1716,
      "descender": -418,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\汉标熟宣毛笔体.ttf",
    "sourceSha256": "4bca6b4e6a0e410901ba91318c9183a0876cf5137d4a0a015b4493ee5a500e51",
    "files": [
      {
        "name": "0-4c9af67f9fad0d4dc09ca614b5f51d496106e044d98248749caa6cf792ba3194.woff2",
        "uri": "/api/library/fonts/font-4bca6b4e6a/files/0-4c9af67f9fad0d4dc09ca614b5f51d496106e044d98248749caa6cf792ba3194.woff2",
        "bytes": 165628,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-0caba39a7cc9392cec9b1605d39fe13504338cedb6fd5d125fa832b5d2a2874f.woff2",
        "uri": "/api/library/fonts/font-4bca6b4e6a/files/1-0caba39a7cc9392cec9b1605d39fe13504338cedb6fd5d125fa832b5d2a2874f.woff2",
        "bytes": 3726428,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-7f05b420ca",
    "excalidrawId": 10257,
    "name": "汉标精工阿叶体",
    "family": "汉标精工阿叶体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2522968,
    "preview": "/font-previews/font-7f05b420ca.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2136,
      "descender": -544,
      "lineHeight": 1.309
    },
    "source": "其余512款\\其余512款\\汉标精工阿叶体.ttf",
    "sourceSha256": "7f05b420caee5b488111d119858c9fa7306ae503bc9e5943ed6ee77c548aa507",
    "files": [
      {
        "name": "0-0bdbf2318173f75b6c3d43dff1d89e07e65b8f0821e430818bf857c422015370.woff2",
        "uri": "/api/library/fonts/font-7f05b420ca/files/0-0bdbf2318173f75b6c3d43dff1d89e07e65b8f0821e430818bf857c422015370.woff2",
        "bytes": 2522968,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-e905d942c3",
    "excalidrawId": 10258,
    "name": "汉标老梁行楷",
    "family": "汉标老梁行楷",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2841044,
    "preview": "/font-previews/font-e905d942c3.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2136,
      "descender": -544,
      "lineHeight": 1.309
    },
    "source": "其余512款\\其余512款\\汉标老梁行楷.ttf",
    "sourceSha256": "e905d942c3aad4f5300fb1b95eddaa8347718045c35002055f5fa0195dd26b5a",
    "files": [
      {
        "name": "0-b3122c3a68db79b3961675cef9770ea9f6bc70be055f164f69403d32afaf8d1d.woff2",
        "uri": "/api/library/fonts/font-e905d942c3/files/0-b3122c3a68db79b3961675cef9770ea9f6bc70be055f164f69403d32afaf8d1d.woff2",
        "bytes": 2841044,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-80accf196f",
    "excalidrawId": 10259,
    "name": "汉标西红市首字体",
    "family": "汉标西红市首字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 11511804,
    "preview": "/font-previews/font-80accf196f.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2136,
      "descender": -544,
      "lineHeight": 1.309
    },
    "source": "其余512款\\其余512款\\汉标西红市首字体.ttf",
    "sourceSha256": "80accf196f6865cd14770604020085817866540bcd754ee7bfb693fb0a21cde7",
    "files": [
      {
        "name": "0-e23572f1629e49c725426161ac8c5690081e3ab0da4c16dc6486c1e531e6b543.woff2",
        "uri": "/api/library/fonts/font-80accf196f/files/0-e23572f1629e49c725426161ac8c5690081e3ab0da4c16dc6486c1e531e6b543.woff2",
        "bytes": 166520,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-35310c503501f4a740655b4b1d74fca34048df61de2cc0f79aaa427d1b8ef044.woff2",
        "uri": "/api/library/fonts/font-80accf196f/files/1-35310c503501f4a740655b4b1d74fca34048df61de2cc0f79aaa427d1b8ef044.woff2",
        "bytes": 3956600,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-4819d4efbec1214c9c08be7e3523d7eb4377618ace6b2a0fe1ae872124ac0628.woff2",
        "uri": "/api/library/fonts/font-80accf196f/files/2-4819d4efbec1214c9c08be7e3523d7eb4377618ace6b2a0fe1ae872124ac0628.woff2",
        "bytes": 3629732,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-3cf7121d5d56854b3902cd956097ad96c28748c04a6e2c4464ffd403dd5880a8.woff2",
        "uri": "/api/library/fonts/font-80accf196f/files/3-3cf7121d5d56854b3902cd956097ad96c28748c04a6e2c4464ffd403dd5880a8.woff2",
        "bytes": 3758952,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-a1d693a895",
    "excalidrawId": 10260,
    "name": "汉标转运体字体",
    "family": "汉标转运体字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2207384,
    "preview": "/font-previews/font-a1d693a895.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2136,
      "descender": -544,
      "lineHeight": 1.309
    },
    "source": "其余512款\\其余512款\\汉标转运体字体.ttf",
    "sourceSha256": "a1d693a8950d91fb7da90a066cb3c5b6d0e1180f37955770ff06dd4f0900534d",
    "files": [
      {
        "name": "0-dc8cddf12e524dd473564330e7da03dd9fefbb895ac75747c07fb060db13fa16.woff2",
        "uri": "/api/library/fonts/font-a1d693a895/files/0-dc8cddf12e524dd473564330e7da03dd9fefbb895ac75747c07fb060db13fa16.woff2",
        "bytes": 2207384,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-55256be109",
    "excalidrawId": 10261,
    "name": "汉标高光毛笔",
    "family": "汉标高光毛笔",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 14488316,
    "preview": "/font-previews/font-55256be109.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2136,
      "descender": -544,
      "lineHeight": 1.309
    },
    "source": "其余512款\\其余512款\\汉标高光毛笔.ttf",
    "sourceSha256": "55256be1093343528808ac02ec5ae82e354f91f2b784134c37eb7a5629bb4b71",
    "files": [
      {
        "name": "0-378f9a76e61ea537a08a2ee5951626569593996bdef14e7992073b2e760ffb9d.woff2",
        "uri": "/api/library/fonts/font-55256be109/files/0-378f9a76e61ea537a08a2ee5951626569593996bdef14e7992073b2e760ffb9d.woff2",
        "bytes": 146708,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-88e7a873500fa4d50b535ac9e59a23d9aa58764a70036c0c9757d84d5466b5de.woff2",
        "uri": "/api/library/fonts/font-55256be109/files/1-88e7a873500fa4d50b535ac9e59a23d9aa58764a70036c0c9757d84d5466b5de.woff2",
        "bytes": 3520208,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-b6feeccc337522f8bfd1b3119385553e5c68160e9f46b753d3d50e90a4732b26.woff2",
        "uri": "/api/library/fonts/font-55256be109/files/2-b6feeccc337522f8bfd1b3119385553e5c68160e9f46b753d3d50e90a4732b26.woff2",
        "bytes": 4062088,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-b5b0e85571b87e72fd23091fa6378968d33fa31586478747ec24d9ba3a88d589.woff2",
        "uri": "/api/library/fonts/font-55256be109/files/3-b5b0e85571b87e72fd23091fa6378968d33fa31586478747ec24d9ba3a88d589.woff2",
        "bytes": 3573776,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-ac30108a479a8059ae61a4b0e3c6710faeec3f6264c5d713439b5e6aca8ef771.woff2",
        "uri": "/api/library/fonts/font-55256be109/files/4-ac30108a479a8059ae61a4b0e3c6710faeec3f6264c5d713439b5e6aca8ef771.woff2",
        "bytes": 3185536,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "font-e3a41fb0d5",
    "excalidrawId": 10262,
    "name": "汉标高清馆诗繁",
    "family": "汉标高清馆诗繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4253352,
    "preview": "/font-previews/font-e3a41fb0d5.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2136,
      "descender": -544,
      "lineHeight": 1.309
    },
    "source": "其余512款\\其余512款\\汉标高清馆诗繁.ttf",
    "sourceSha256": "e3a41fb0d567b685a5a7b01caa7a7e281e1c69b40569949737e908f77a5b02b1",
    "files": [
      {
        "name": "0-2aeea98ab7cb2048fef5f108247b141b5bff5bb88ee2812f0b5bb0062268ba0d.woff2",
        "uri": "/api/library/fonts/font-e3a41fb0d5/files/0-2aeea98ab7cb2048fef5f108247b141b5bff5bb88ee2812f0b5bb0062268ba0d.woff2",
        "bytes": 135812,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-5788a8607266c127e1e841eb5860b3a1497b76a4611d571ce2142843eebff5b8.woff2",
        "uri": "/api/library/fonts/font-e3a41fb0d5/files/1-5788a8607266c127e1e841eb5860b3a1497b76a4611d571ce2142843eebff5b8.woff2",
        "bytes": 4117540,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-05e6eed799",
    "excalidrawId": 10263,
    "name": "江户文字 1",
    "family": "江户文字 1",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 714240,
    "preview": "/font-previews/font-05e6eed799.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2048,
      "descender": -246,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\江户文字.ttc",
    "sourceSha256": "05e6eed799fc3237343f8b61805e4ebfca91b89f6a33dc0fda26be062c9d90e0",
    "files": [
      {
        "name": "0-a3a05a40573ee4c7a394184736c93a78a827fad7841b7efa3595cc6519c08933.woff2",
        "uri": "/api/library/fonts/font-05e6eed799/files/0-a3a05a40573ee4c7a394184736c93a78a827fad7841b7efa3595cc6519c08933.woff2",
        "bytes": 714240,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-05e6eed799-2",
    "excalidrawId": 10264,
    "name": "江户文字 2",
    "family": "江户文字 2",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 714640,
    "preview": "/font-previews/font-05e6eed799-2.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2048,
      "descender": -246,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\江户文字.ttc#1",
    "sourceSha256": "05e6eed799fc3237343f8b61805e4ebfca91b89f6a33dc0fda26be062c9d90e0",
    "files": [
      {
        "name": "0-95c42dd0373cbac0c24398f7fc4b5b8863c21a42a105b9592cba829987d0b585.woff2",
        "uri": "/api/library/fonts/font-05e6eed799-2/files/0-95c42dd0373cbac0c24398f7fc4b5b8863c21a42a105b9592cba829987d0b585.woff2",
        "bytes": 714640,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-6d0e19bfee",
    "excalidrawId": 10265,
    "name": "江西拙楷手写楷体",
    "family": "江西拙楷手写楷体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2712912,
    "preview": "/font-previews/font-6d0e19bfee.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1043,
      "descender": -266,
      "lineHeight": 1.309
    },
    "source": "其余512款\\其余512款\\江西拙楷手写楷体.ttf",
    "sourceSha256": "6d0e19bfee5b481b69cdf338ee848c48a4775ca4ed999606eb59a2feb26a9d22",
    "files": [
      {
        "name": "0-7c295ce85ba4ecf7e9b905762458d4bee7e8664f073b25be11b7b23d97cf7f1d.woff2",
        "uri": "/api/library/fonts/font-6d0e19bfee/files/0-7c295ce85ba4ecf7e9b905762458d4bee7e8664f073b25be11b7b23d97cf7f1d.woff2",
        "bytes": 18852,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-005D,U+005F,U+0061-007B,U+007D-007E,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+00FC,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+203B,U+221E,U+2248,U+2260,U+2264-2265,U+3001-3002,U+3008-300D,U+3010-3011,U+FF01-FF03,U+FF05-FF0A,U+FF0C-FF0F,U+FF1A-FF1B,U+FF1F-FF20,U+FF3B-FF3D,U+FF5B,U+FF5D"
      },
      {
        "name": "1-5c693971bdcc759603b82f4c2d12cb557ff552ac43c7e1e52dd622e9fb9ac395.woff2",
        "uri": "/api/library/fonts/font-6d0e19bfee/files/1-5c693971bdcc759603b82f4c2d12cb557ff552ac43c7e1e52dd622e9fb9ac395.woff2",
        "bytes": 2694060,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-018e8e16c0",
    "excalidrawId": 10266,
    "name": "沙孟海书法字体",
    "family": "沙孟海书法字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 553372,
    "preview": "/font-previews/font-018e8e16c0.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 221,
      "descender": -69,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\沙孟海书法字体.ttf",
    "sourceSha256": "018e8e16c065df6662adcd29dc4d616992c49dba422ef6a6f5107fc044ed36f4",
    "files": [
      {
        "name": "0-acbb81594d81c03d54d5dd432ecae082a05befe555328d0025aa6ed626683331.woff2",
        "uri": "/api/library/fonts/font-018e8e16c0/files/0-acbb81594d81c03d54d5dd432ecae082a05befe555328d0025aa6ed626683331.woff2",
        "bytes": 553372,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-89b2b972ab",
    "excalidrawId": 10267,
    "name": "海派腔调奶油简",
    "family": "海派腔调奶油简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4184640,
    "preview": "/font-previews/font-89b2b972ab.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 901,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\海派腔调奶油简.otf",
    "sourceSha256": "89b2b972ab577d75ff52d2356930401315dd7268a97b07f914bd27c5c61d2442",
    "files": [
      {
        "name": "0-92818875324fb6dfc1b1e2848a08803ef6fd53af311998901b19277720944893.woff2",
        "uri": "/api/library/fonts/font-89b2b972ab/files/0-92818875324fb6dfc1b1e2848a08803ef6fd53af311998901b19277720944893.woff2",
        "bytes": 307312,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-3c156315e50837392f5c6c5e430a477409498de92a9160d69e2fa1c3f272543c.woff2",
        "uri": "/api/library/fonts/font-89b2b972ab/files/1-3c156315e50837392f5c6c5e430a477409498de92a9160d69e2fa1c3f272543c.woff2",
        "bytes": 3877328,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-b8c59c7cdd",
    "excalidrawId": 10268,
    "name": "演示佛系体",
    "family": "演示佛系体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 7358488,
    "preview": "/font-previews/font-b8c59c7cdd.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\演示佛系体.ttf",
    "sourceSha256": "b8c59c7cddb8723a8f9c53ce0bd2a949d10241ddc88569c1cbb0eb4d889861d2",
    "files": [
      {
        "name": "0-8ea66c93a95b66dcb73a465ead031f37b3b34b16ce91b41202b9e236fd9f2a7e.woff2",
        "uri": "/api/library/fonts/font-b8c59c7cdd/files/0-8ea66c93a95b66dcb73a465ead031f37b3b34b16ce91b41202b9e236fd9f2a7e.woff2",
        "bytes": 74608,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-0022,U+002C-002E,U+0030-0039,U+003F,U+0041-005A,U+0061-007A,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2030,U+2032-2033,U+203B,U+2103,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3005,U+3008-3011,U+3013-3017,U+FF01-FF0C,U+FF0F,U+FF1A-FF20,U+FF3B-FF40,U+FF5B-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-2fc9852031e9faf7b9e09111e6afa4e160c17ebb534853190eb0f06ea6b144b3.woff2",
        "uri": "/api/library/fonts/font-b8c59c7cdd/files/1-2fc9852031e9faf7b9e09111e6afa4e160c17ebb534853190eb0f06ea6b144b3.woff2",
        "bytes": 3439592,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-2756bcd13d549f8de5bd5c5ef378984a74459f2e29a234f049e8e0b045d30371.woff2",
        "uri": "/api/library/fonts/font-b8c59c7cdd/files/2-2756bcd13d549f8de5bd5c5ef378984a74459f2e29a234f049e8e0b045d30371.woff2",
        "bytes": 3844288,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-fac1f0ec04",
    "excalidrawId": 10269,
    "name": "演示夏行楷",
    "family": "演示夏行楷",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4920004,
    "preview": "/font-previews/font-fac1f0ec04.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\演示夏行楷.ttf",
    "sourceSha256": "fac1f0ec044b63aa45c0775c17a2f03cbf6427b4bd7b93da87dde9e7e2020cfc",
    "files": [
      {
        "name": "0-3e003a353ea817028540f936aabb259422c521ef11a93ca3d4d31890a625a544.woff2",
        "uri": "/api/library/fonts/font-fac1f0ec04/files/0-3e003a353ea817028540f936aabb259422c521ef11a93ca3d4d31890a625a544.woff2",
        "bytes": 14880,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-0029,U+002B-007E,U+2014,U+3000-3003,U+3005,U+3008-300B,U+FF01-FF5E"
      },
      {
        "name": "1-1e016a5edaa8fb2300febb18f36f595d09a9fa030470a3a856f1538be38a162f.woff2",
        "uri": "/api/library/fonts/font-fac1f0ec04/files/1-1e016a5edaa8fb2300febb18f36f595d09a9fa030470a3a856f1538be38a162f.woff2",
        "bytes": 4905124,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-0c2c7998ca",
    "excalidrawId": 10270,
    "name": "演示春风楷",
    "family": "演示春风楷",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4767144,
    "preview": "/font-previews/font-0c2c7998ca.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\演示春风楷.ttf",
    "sourceSha256": "0c2c7998ca39dd2be38e302a457198ea6e573af2834ccd84015fe714f9569cca",
    "files": [
      {
        "name": "0-09dc95c99fb11d8d35f35ffcbcb796d944da003fa51592dab12b011a8733dc85.woff2",
        "uri": "/api/library/fonts/font-0c2c7998ca/files/0-09dc95c99fb11d8d35f35ffcbcb796d944da003fa51592dab12b011a8733dc85.woff2",
        "bytes": 14636,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-0029,U+002B-007E,U+2014,U+3000-3003,U+3005,U+3008-300B,U+FF01-FF5E"
      },
      {
        "name": "1-8bdce24ba8dd8ee64a2bd491b29262a5ac20cd8452aa0ebaeffb3d2fb205ae2d.woff2",
        "uri": "/api/library/fonts/font-0c2c7998ca/files/1-8bdce24ba8dd8ee64a2bd491b29262a5ac20cd8452aa0ebaeffb3d2fb205ae2d.woff2",
        "bytes": 4752508,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-d70a79d2c0",
    "excalidrawId": 10271,
    "name": "演示秋鸿楷",
    "family": "演示秋鸿楷",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6905716,
    "preview": "/font-previews/font-d70a79d2c0.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\演示秋鸿楷.ttf",
    "sourceSha256": "d70a79d2c04b6099a92c665dfe142dbf289b93b7ceade76945295647ccfc2928",
    "files": [
      {
        "name": "0-5a72f77622289093e3f2aa72f3c47d5e7ddaa3b90d97d30b30831743fc665ca8.woff2",
        "uri": "/api/library/fonts/font-d70a79d2c0/files/0-5a72f77622289093e3f2aa72f3c47d5e7ddaa3b90d97d30b30831743fc665ca8.woff2",
        "bytes": 14328,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-0029,U+002B-007E,U+2014,U+3000-3003,U+3008-300B,U+FF01-FF5E"
      },
      {
        "name": "1-0a7ecc4f78954fc3c349dd171d9eafc3034c3a3a0acee338e4f594c430998265.woff2",
        "uri": "/api/library/fonts/font-d70a79d2c0/files/1-0a7ecc4f78954fc3c349dd171d9eafc3034c3a3a0acee338e4f594c430998265.woff2",
        "bytes": 3737000,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-d753b3c1c96ab62b90f00d03ee8bc0988d4ddfd67d25be855e6270e37ea9aa71.woff2",
        "uri": "/api/library/fonts/font-d70a79d2c0/files/2-d753b3c1c96ab62b90f00d03ee8bc0988d4ddfd67d25be855e6270e37ea9aa71.woff2",
        "bytes": 3154388,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-249eaf69fb",
    "excalidrawId": 10272,
    "name": "潮字社凌崩坍塌",
    "family": "潮字社凌崩坍塌",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4877756,
    "preview": "/font-previews/font-249eaf69fb.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\潮字社凌崩坍塌.ttf",
    "sourceSha256": "249eaf69fbd88b42e6fc77a397f4f2c926ac1418822ee13b442f5ba4d6f9ce8c",
    "files": [
      {
        "name": "0-e9dc03a25dd7ec56db98cc6c5aef9863ece5f8ba1c5fa2eee22ecb85f543fe54.woff2",
        "uri": "/api/library/fonts/font-249eaf69fb/files/0-e9dc03a25dd7ec56db98cc6c5aef9863ece5f8ba1c5fa2eee22ecb85f543fe54.woff2",
        "bytes": 70696,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00B7,U+2014,U+2018-2019,U+201C-201D,U+2026,U+203B,U+3000-3002,U+3008-3011,U+3014-3015,U+FF01,U+FF05-FF06,U+FF08-FF09,U+FF0C-FF0D,U+FF1A-FF1B,U+FF1F,U+FF3B,U+FF3D,U+FF5B,U+FF5D,U+FFE5"
      },
      {
        "name": "1-4e1761aa38649cef414a8d42481c5e36dc47d6dd1977a7b876afa48b212afccb.woff2",
        "uri": "/api/library/fonts/font-249eaf69fb/files/1-4e1761aa38649cef414a8d42481c5e36dc47d6dd1977a7b876afa48b212afccb.woff2",
        "bytes": 4807060,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9F9F"
      }
    ]
  },
  {
    "slug": "font-49649f491a",
    "excalidrawId": 10273,
    "name": "潮字社凌渡鲲鹏体简",
    "family": "潮字社凌渡鲲鹏体简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 10435896,
    "preview": "/font-previews/font-49649f491a.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "详情页前38款\\详情页前38款\\潮字社凌渡鲲鹏体简.ttf",
    "sourceSha256": "49649f491afc03811ec9ae4b8fbc88763e4d6763026a7288350b06915b32f8cc",
    "files": [
      {
        "name": "0-b89199b5b6a63c4393c6b9a77e089193e17c461ed0b504a3b1db9609c1fb9dd3.woff2",
        "uri": "/api/library/fonts/font-49649f491a/files/0-b89199b5b6a63c4393c6b9a77e089193e17c461ed0b504a3b1db9609c1fb9dd3.woff2",
        "bytes": 414652,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-4ccb754389393ff69d1bea0b63bdc25f9508f5652d08da8c6bfc96ff62339d59.woff2",
        "uri": "/api/library/fonts/font-49649f491a/files/1-4ccb754389393ff69d1bea0b63bdc25f9508f5652d08da8c6bfc96ff62339d59.woff2",
        "bytes": 1892604,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5B99"
      },
      {
        "name": "2-ff85501140d83868fe38fe8bf96e5301e90a89b816a97e51ae0899cf96f53267.woff2",
        "uri": "/api/library/fonts/font-49649f491a/files/2-ff85501140d83868fe38fe8bf96e5301e90a89b816a97e51ae0899cf96f53267.woff2",
        "bytes": 2014816,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5B9A-6A80"
      },
      {
        "name": "3-5324fc5a89b988a0cb609039c430641ca6ea8fd7b8fb1170be15ca75082b227d.woff2",
        "uri": "/api/library/fonts/font-49649f491a/files/3-5324fc5a89b988a0cb609039c430641ca6ea8fd7b8fb1170be15ca75082b227d.woff2",
        "bytes": 2030932,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6A84-7B4F"
      },
      {
        "name": "4-eaefb988099e0a01d6b4d46f9b0a7198190d20b86a2c8847641cfcb9f7420add.woff2",
        "uri": "/api/library/fonts/font-49649f491a/files/4-eaefb988099e0a01d6b4d46f9b0a7198190d20b86a2c8847641cfcb9f7420add.woff2",
        "bytes": 2002644,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7B50-8C23"
      },
      {
        "name": "5-e17b76469f605daf4f2bac6d07f2231fca9a6955083071ec52ea8731249dad3c.woff2",
        "uri": "/api/library/fonts/font-49649f491a/files/5-e17b76469f605daf4f2bac6d07f2231fca9a6955083071ec52ea8731249dad3c.woff2",
        "bytes": 2080248,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8C24-9FA0"
      }
    ]
  },
  {
    "slug": "font-d5cb768043",
    "excalidrawId": 10274,
    "name": "潮字社凌渡鲲鹏体繁",
    "family": "潮字社凌渡鲲鹏体繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 10435888,
    "preview": "/font-previews/font-d5cb768043.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\潮字社凌渡鲲鹏体繁.ttf",
    "sourceSha256": "d5cb7680433faf9d0d860ca3564314e31dfd48bfa5634b0d4176fd65b6156e85",
    "files": [
      {
        "name": "0-38ad4f38a4babec4c4e906b90f548bce23647df7803b692ead50dd663c6c2b77.woff2",
        "uri": "/api/library/fonts/font-d5cb768043/files/0-38ad4f38a4babec4c4e906b90f548bce23647df7803b692ead50dd663c6c2b77.woff2",
        "bytes": 414664,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-36d6d3e58162bb8e9e5511b348d36f5b4cfa726683a9a39a8eb0c13564145dc9.woff2",
        "uri": "/api/library/fonts/font-d5cb768043/files/1-36d6d3e58162bb8e9e5511b348d36f5b4cfa726683a9a39a8eb0c13564145dc9.woff2",
        "bytes": 1892596,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5B99"
      },
      {
        "name": "2-eb2b8a5ebc89c39d2c8a5b019b3b6f6f5a032a661681a054776c463adf1120db.woff2",
        "uri": "/api/library/fonts/font-d5cb768043/files/2-eb2b8a5ebc89c39d2c8a5b019b3b6f6f5a032a661681a054776c463adf1120db.woff2",
        "bytes": 2014816,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5B9A-6A80"
      },
      {
        "name": "3-ac1264171014f1fc0c2b2a27728e2d47585aa354837dcb8143dcd0ec72b37c24.woff2",
        "uri": "/api/library/fonts/font-d5cb768043/files/3-ac1264171014f1fc0c2b2a27728e2d47585aa354837dcb8143dcd0ec72b37c24.woff2",
        "bytes": 2030928,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6A84-7B4F"
      },
      {
        "name": "4-793fda26c549cc00fffc84f4750a47d53ff654ca0f9df9c2adb2cddbdf5dc938.woff2",
        "uri": "/api/library/fonts/font-d5cb768043/files/4-793fda26c549cc00fffc84f4750a47d53ff654ca0f9df9c2adb2cddbdf5dc938.woff2",
        "bytes": 2002640,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7B50-8C23"
      },
      {
        "name": "5-30196f637c8169f81fca73672bd7fe72923904e6d2f3e7988aea8fd081ced4f6.woff2",
        "uri": "/api/library/fonts/font-d5cb768043/files/5-30196f637c8169f81fca73672bd7fe72923904e6d2f3e7988aea8fd081ced4f6.woff2",
        "bytes": 2080244,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8C24-9FA0"
      }
    ]
  },
  {
    "slug": "font-d7f5eaab2b",
    "excalidrawId": 10275,
    "name": "潮字社国风睿楷",
    "family": "潮字社国风睿楷",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1658212,
    "preview": "/font-previews/font-d7f5eaab2b.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\潮字社国风睿楷.ttf",
    "sourceSha256": "d7f5eaab2bb21139d8fc4d446c0a0a5ae79b797654f2682718f13bd90a04e4c9",
    "files": [
      {
        "name": "0-339ee496c454fcbd2cefce222216c1e04d15642c00256ab34bbd7d7a8cc96731.woff2",
        "uri": "/api/library/fonts/font-d7f5eaab2b/files/0-339ee496c454fcbd2cefce222216c1e04d15642c00256ab34bbd7d7a8cc96731.woff2",
        "bytes": 1658212,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-33c820c250",
    "excalidrawId": 10276,
    "name": "潮字社放浪简",
    "family": "潮字社放浪简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6917632,
    "preview": "/font-previews/font-33c820c250.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\潮字社放浪简.ttf",
    "sourceSha256": "33c820c250d36eac3988fe46c661fc6b14c2e46c52276c46b6d5d5451a766c61",
    "files": [
      {
        "name": "0-3a71b51b788e39e9ac80068dda2fba5128d40e3ed01005be233c2a8e5613b4c9.woff2",
        "uri": "/api/library/fonts/font-33c820c250/files/0-3a71b51b788e39e9ac80068dda2fba5128d40e3ed01005be233c2a8e5613b4c9.woff2",
        "bytes": 209572,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-5e9b1711462c7c0ebb53bd363d956de3b5d2e67cc26d2bafd6fc0bc510d43d9c.woff2",
        "uri": "/api/library/fonts/font-33c820c250/files/1-5e9b1711462c7c0ebb53bd363d956de3b5d2e67cc26d2bafd6fc0bc510d43d9c.woff2",
        "bytes": 2180736,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-7ef3df96d4c465b4161e38cbcd55a3976897f675366d4471cb50a7bd6487c23b.woff2",
        "uri": "/api/library/fonts/font-33c820c250/files/2-7ef3df96d4c465b4161e38cbcd55a3976897f675366d4471cb50a7bd6487c23b.woff2",
        "bytes": 2163800,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-70866c56e7e5a9dcc44cdcca46ae3e8e8fb6d8c503691ce518ad0de506e25852.woff2",
        "uri": "/api/library/fonts/font-33c820c250/files/3-70866c56e7e5a9dcc44cdcca46ae3e8e8fb6d8c503691ce518ad0de506e25852.woff2",
        "bytes": 2363524,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-f7b5efd005",
    "excalidrawId": 10277,
    "name": "潮字社放浪繁",
    "family": "潮字社放浪繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6917628,
    "preview": "/font-previews/font-f7b5efd005.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\潮字社放浪繁.ttf",
    "sourceSha256": "f7b5efd005ed74149989a20b1cec3b67c9087048274016c2337e08e2803791fb",
    "files": [
      {
        "name": "0-596d8ed4cf6aa94eab933a7c6a7de8e156cf8868e2e6cef8862af7653df596d9.woff2",
        "uri": "/api/library/fonts/font-f7b5efd005/files/0-596d8ed4cf6aa94eab933a7c6a7de8e156cf8868e2e6cef8862af7653df596d9.woff2",
        "bytes": 209572,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-14e6b3e38939dca919d0fea53363808ad0a97d4416cd5e7627403175d20ea4fe.woff2",
        "uri": "/api/library/fonts/font-f7b5efd005/files/1-14e6b3e38939dca919d0fea53363808ad0a97d4416cd5e7627403175d20ea4fe.woff2",
        "bytes": 2180728,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-426daef0953dd671eefb7ce0d5824ed64937969013a1d8304ba1e1893654379f.woff2",
        "uri": "/api/library/fonts/font-f7b5efd005/files/2-426daef0953dd671eefb7ce0d5824ed64937969013a1d8304ba1e1893654379f.woff2",
        "bytes": 2163800,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-2139ed5258e996a9678e9df24e2d2ad6b26505f5db6ec394a498d58e865c73ff.woff2",
        "uri": "/api/library/fonts/font-f7b5efd005/files/3-2139ed5258e996a9678e9df24e2d2ad6b26505f5db6ec394a498d58e865c73ff.woff2",
        "bytes": 2363528,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-5a617ed39c",
    "excalidrawId": 10278,
    "name": "潮字社时光简",
    "family": "潮字社时光简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5230328,
    "preview": "/font-previews/font-5a617ed39c.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\潮字社时光简.ttf",
    "sourceSha256": "5a617ed39c6d2b3ebbe6abc6dc79fc18883815ce436a52286f38b8487dc66b2b",
    "files": [
      {
        "name": "0-b6892144428cd55e87c4a155e5e2d2c26c470b6c116a36bed2c1eb321a46c78e.woff2",
        "uri": "/api/library/fonts/font-5a617ed39c/files/0-b6892144428cd55e87c4a155e5e2d2c26c470b6c116a36bed2c1eb321a46c78e.woff2",
        "bytes": 194864,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-b991d0e3a95357a5e9197bdd693c39c9752b334f2b58205336838b87de352f8e.woff2",
        "uri": "/api/library/fonts/font-5a617ed39c/files/1-b991d0e3a95357a5e9197bdd693c39c9752b334f2b58205336838b87de352f8e.woff2",
        "bytes": 2424848,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-2cadfb6bca2aaa3b203ac2f4be463a2763480bcf7eea55ddf4ff058672106ebb.woff2",
        "uri": "/api/library/fonts/font-5a617ed39c/files/2-2cadfb6bca2aaa3b203ac2f4be463a2763480bcf7eea55ddf4ff058672106ebb.woff2",
        "bytes": 2610616,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-20169dd14b",
    "excalidrawId": 10279,
    "name": "潮字社时光繁",
    "family": "潮字社时光繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5230308,
    "preview": "/font-previews/font-20169dd14b.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\潮字社时光繁.ttf",
    "sourceSha256": "20169dd14bacd7c0e745102d0bae2d8061aa74a4f6487bb0f60db6ece9c9172d",
    "files": [
      {
        "name": "0-3021be764984da95477240d1b1748ae5ea7b5c51b407622563be35d307f19c76.woff2",
        "uri": "/api/library/fonts/font-20169dd14b/files/0-3021be764984da95477240d1b1748ae5ea7b5c51b407622563be35d307f19c76.woff2",
        "bytes": 194852,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-2e099dd01751c31e8d8ba10da8eb182887e83f8a4c97bc2917d0558649076d45.woff2",
        "uri": "/api/library/fonts/font-20169dd14b/files/1-2e099dd01751c31e8d8ba10da8eb182887e83f8a4c97bc2917d0558649076d45.woff2",
        "bytes": 2424840,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-77229245861263d8b4613ace041c0dc1a93e16832d010256c2b4352ab31b800f.woff2",
        "uri": "/api/library/fonts/font-20169dd14b/files/2-77229245861263d8b4613ace041c0dc1a93e16832d010256c2b4352ab31b800f.woff2",
        "bytes": 2610616,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-45a12da91c",
    "excalidrawId": 10280,
    "name": "潮字社曾玉波楚風繁",
    "family": "潮字社曾玉波楚風繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6708920,
    "preview": "/font-previews/font-45a12da91c.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\潮字社曾玉波楚風繁.ttf",
    "sourceSha256": "45a12da91c01ce078b177c2283e618e888781af3c7f39b8a8344fd5392a77d14",
    "files": [
      {
        "name": "0-82b3cca4be64c2cf319f47fd17ed5882276fc4cc148f0714bbc5f223fd075360.woff2",
        "uri": "/api/library/fonts/font-45a12da91c/files/0-82b3cca4be64c2cf319f47fd17ed5882276fc4cc148f0714bbc5f223fd075360.woff2",
        "bytes": 281260,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-81984b92a55d0ada3abb79d6c53d289d89a0008708db207638a5c6db94600fa0.woff2",
        "uri": "/api/library/fonts/font-45a12da91c/files/1-81984b92a55d0ada3abb79d6c53d289d89a0008708db207638a5c6db94600fa0.woff2",
        "bytes": 1924112,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-ed758576d866e9e97d4bfd380f52b4ecb0b250c9c991c758999a58a5cac767e0.woff2",
        "uri": "/api/library/fonts/font-45a12da91c/files/2-ed758576d866e9e97d4bfd380f52b4ecb0b250c9c991c758999a58a5cac767e0.woff2",
        "bytes": 2201312,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-ac83fc10d96e761cccf77bea9c9b6345fe691ed34667d387a69c94e297e875b5.woff2",
        "uri": "/api/library/fonts/font-45a12da91c/files/3-ac83fc10d96e761cccf77bea9c9b6345fe691ed34667d387a69c94e297e875b5.woff2",
        "bytes": 2302236,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-85e63991a6",
    "excalidrawId": 10281,
    "name": "潮字社曾玉波楚风简",
    "family": "潮字社曾玉波楚风简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6708816,
    "preview": "/font-previews/font-85e63991a6.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "详情页前38款\\详情页前38款\\潮字社曾玉波楚风简.ttf",
    "sourceSha256": "85e63991a67d02b0eaf500f0b27992050666bb7ad851241acaac9de690906d27",
    "files": [
      {
        "name": "0-d6249046f89956a08619062bf83abc9cead7dfbde84ec922aed369d4089c4125.woff2",
        "uri": "/api/library/fonts/font-85e63991a6/files/0-d6249046f89956a08619062bf83abc9cead7dfbde84ec922aed369d4089c4125.woff2",
        "bytes": 281152,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-cef8cb01f5c2abf4ba684fef4c219fb6ee41b85e03f19c6203c7da7c4d808a59.woff2",
        "uri": "/api/library/fonts/font-85e63991a6/files/1-cef8cb01f5c2abf4ba684fef4c219fb6ee41b85e03f19c6203c7da7c4d808a59.woff2",
        "bytes": 1924112,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-8872c26f89ecfee00a412e2372aab9a38b76f42623d003140817158335873dc1.woff2",
        "uri": "/api/library/fonts/font-85e63991a6/files/2-8872c26f89ecfee00a412e2372aab9a38b76f42623d003140817158335873dc1.woff2",
        "bytes": 2201316,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-0a9498e564b8868c96ff95dd972d8f0c2ed1bb4a38c6645c3f368c94cb62c8b9.woff2",
        "uri": "/api/library/fonts/font-85e63991a6/files/3-0a9498e564b8868c96ff95dd972d8f0c2ed1bb4a38c6645c3f368c94cb62c8b9.woff2",
        "bytes": 2302236,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-102596fb26",
    "excalidrawId": 10282,
    "name": "潮字社月のウサギ",
    "family": "潮字社月のウサギ",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2132940,
    "preview": "/font-previews/font-102596fb26.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\潮字社月のウサギ.ttf",
    "sourceSha256": "102596fb26342046223f6b220c300b4a873b04187df92b387f597b042ccf7b8a",
    "files": [
      {
        "name": "0-aed186899e91fc62e3f48b6bda76896f714b8bbccb0df8ccd83f3c088638707b.woff2",
        "uri": "/api/library/fonts/font-102596fb26/files/0-aed186899e91fc62e3f48b6bda76896f714b8bbccb0df8ccd83f3c088638707b.woff2",
        "bytes": 151604,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-281a0d9a78ba5e70350c8d304792325fa9089a621fa34af1a7413cc965d94891.woff2",
        "uri": "/api/library/fonts/font-102596fb26/files/1-281a0d9a78ba5e70350c8d304792325fa9089a621fa34af1a7413cc965d94891.woff2",
        "bytes": 1981336,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9F3B"
      }
    ]
  },
  {
    "slug": "font-f7db86238c",
    "excalidrawId": 10283,
    "name": "潮字社潮重",
    "family": "潮字社潮重",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4946960,
    "preview": "/font-previews/font-f7db86238c.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\潮字社潮重.ttf",
    "sourceSha256": "f7db86238ce82d9c8f74062df5e36c4af289a8b5959fe2e4cfc98f142fb5067e",
    "files": [
      {
        "name": "0-ea78ee30656440d41b115019eb1fe27b32859cb9e5f0479da458b023422904b4.woff2",
        "uri": "/api/library/fonts/font-f7db86238c/files/0-ea78ee30656440d41b115019eb1fe27b32859cb9e5f0479da458b023422904b4.woff2",
        "bytes": 6740,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00B7,U+2014,U+2018-2019,U+201C-201D,U+2026,U+203B,U+3000-3002,U+3008-3011,U+3014-3015,U+FF01,U+FF05-FF06,U+FF08-FF09,U+FF0C-FF0D,U+FF1A-FF1B,U+FF1F,U+FF3B,U+FF3D,U+FF5B,U+FF5D,U+FFE5"
      },
      {
        "name": "1-696068ff1f1f57c41168b1797bfd136cfbf0fa6ca8c81eed4e75d14a7d34fbaf.woff2",
        "uri": "/api/library/fonts/font-f7db86238c/files/1-696068ff1f1f57c41168b1797bfd136cfbf0fa6ca8c81eed4e75d14a7d34fbaf.woff2",
        "bytes": 4940220,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9F9F"
      }
    ]
  },
  {
    "slug": "font-757d1b571f",
    "excalidrawId": 10284,
    "name": "潮字社眷风简粗体",
    "family": "潮字社眷风简粗体",
    "category": "hand",
    "styles": [
      "Bold"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1819760,
    "preview": "/font-previews/font-757d1b571f.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\潮字社眷风简粗体.ttf",
    "sourceSha256": "757d1b571f823c5d07e209ce3d27b7cfcf1315fa0c5c3252e1a68be0f6ff7467",
    "files": [
      {
        "name": "0-d46bef6b52a4df72f48d135d7b21847aa0c7f8a5b3a3c038a981b1377ecb56b3.woff2",
        "uri": "/api/library/fonts/font-757d1b571f/files/0-d46bef6b52a4df72f48d135d7b21847aa0c7f8a5b3a3c038a981b1377ecb56b3.woff2",
        "bytes": 1819760,
        "weight": "700",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-5c44116d63",
    "excalidrawId": 10285,
    "name": "潮字社眷风简细体",
    "family": "潮字社眷风简细体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1720412,
    "preview": "/font-previews/font-5c44116d63.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\潮字社眷风简细体.ttf",
    "sourceSha256": "5c44116d63e02303c203f33374a0bca09dd8cd2b5f80de84b14ba9c90b7669aa",
    "files": [
      {
        "name": "0-ad3f55103fa148d5557e1d0b2868d48cbc9900a67cd40e6b24da360dda44896f.woff2",
        "uri": "/api/library/fonts/font-5c44116d63/files/0-ad3f55103fa148d5557e1d0b2868d48cbc9900a67cd40e6b24da360dda44896f.woff2",
        "bytes": 1720412,
        "weight": "300",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-d3a384ded3",
    "excalidrawId": 10286,
    "name": "潮字社眷风简闪常规",
    "family": "潮字社眷风简闪常规",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1786220,
    "preview": "/font-previews/font-d3a384ded3.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\潮字社眷风简闪常规.ttf",
    "sourceSha256": "d3a384ded3c0b95a901fa3efe0475b44d5fe4de8e42fbb6aa213d8d967e654e1",
    "files": [
      {
        "name": "0-a9f87f5e276e16a03893dbcef753e73d1e5a8322586c0444c4199e9caf6c7e21.woff2",
        "uri": "/api/library/fonts/font-d3a384ded3/files/0-a9f87f5e276e16a03893dbcef753e73d1e5a8322586c0444c4199e9caf6c7e21.woff2",
        "bytes": 1786220,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-0ce5ca8b0a",
    "excalidrawId": 10287,
    "name": "潮字社风云简",
    "family": "潮字社风云简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 7992608,
    "preview": "/font-previews/font-0ce5ca8b0a.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\潮字社风云简.ttf",
    "sourceSha256": "0ce5ca8b0a14c59ba0408900b0d9c903b3ae766395f16ddd8b8c78d7c1904fec",
    "files": [
      {
        "name": "0-96d23c97c0c970bfce63e803ca2e81cb5848b59f58cd57aa4ac671a0e583dd55.woff2",
        "uri": "/api/library/fonts/font-0ce5ca8b0a/files/0-96d23c97c0c970bfce63e803ca2e81cb5848b59f58cd57aa4ac671a0e583dd55.woff2",
        "bytes": 176792,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-f8d2dfc12ae886074a3cceeda4139a70576f14fab0e1aa1f188575bc65f10bc4.woff2",
        "uri": "/api/library/fonts/font-0ce5ca8b0a/files/1-f8d2dfc12ae886074a3cceeda4139a70576f14fab0e1aa1f188575bc65f10bc4.woff2",
        "bytes": 1853424,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-e4a6b9be8d65d2c76a3cef7c08d2340ffd043cb76e5f2a73489c16e412e9d339.woff2",
        "uri": "/api/library/fonts/font-0ce5ca8b0a/files/2-e4a6b9be8d65d2c76a3cef7c08d2340ffd043cb76e5f2a73489c16e412e9d339.woff2",
        "bytes": 2058440,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-9e7526299bf36cac4413e32cb32ee4074b3484c1cf3ce01df2967aecea3100bd.woff2",
        "uri": "/api/library/fonts/font-0ce5ca8b0a/files/3-9e7526299bf36cac4413e32cb32ee4074b3484c1cf3ce01df2967aecea3100bd.woff2",
        "bytes": 1989376,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-b135debcfae2d8b533565342725853a5e5f9d13ee01fa9398cc2ce00a37d97a5.woff2",
        "uri": "/api/library/fonts/font-0ce5ca8b0a/files/4-b135debcfae2d8b533565342725853a5e5f9d13ee01fa9398cc2ce00a37d97a5.woff2",
        "bytes": 1914576,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "font-261807ef81",
    "excalidrawId": 10288,
    "name": "潮字社风云繁",
    "family": "潮字社风云繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 7959004,
    "preview": "/font-previews/font-261807ef81.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\潮字社风云繁.ttf",
    "sourceSha256": "261807ef815fa4ae2cba9e214c5bf373a2e7619dc0321320c1858bc331947707",
    "files": [
      {
        "name": "0-87e70c394229e4c92dddfd3fa05b5d8569d8205225a86c9b059b06a4879c1347.woff2",
        "uri": "/api/library/fonts/font-261807ef81/files/0-87e70c394229e4c92dddfd3fa05b5d8569d8205225a86c9b059b06a4879c1347.woff2",
        "bytes": 282560,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-b6c9a8dbbb68da3e547d4686385292d9e66392f44d083e4e78985c915ba62995.woff2",
        "uri": "/api/library/fonts/font-261807ef81/files/1-b6c9a8dbbb68da3e547d4686385292d9e66392f44d083e4e78985c915ba62995.woff2",
        "bytes": 1838744,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-9f6fe89d0067466369e844fd6d03ba50450074027c353f8fada492345f073392.woff2",
        "uri": "/api/library/fonts/font-261807ef81/files/2-9f6fe89d0067466369e844fd6d03ba50450074027c353f8fada492345f073392.woff2",
        "bytes": 1867344,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-f26fbd35a2c7e3b9e616a02e8af3851684a0ad0fb1094d69132607e718d28806.woff2",
        "uri": "/api/library/fonts/font-261807ef81/files/3-f26fbd35a2c7e3b9e616a02e8af3851684a0ad0fb1094d69132607e718d28806.woff2",
        "bytes": 1948088,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-a0b66a56039f45f5e33a39cc3e84bbca5665073233433bd413b24abc4ca02e3f.woff2",
        "uri": "/api/library/fonts/font-261807ef81/files/4-a0b66a56039f45f5e33a39cc3e84bbca5665073233433bd413b24abc4ca02e3f.woff2",
        "bytes": 2022268,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "font-b3ff3d9d18",
    "excalidrawId": 10289,
    "name": "灵动指书手机字体",
    "family": "灵动指书手机字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2232548,
    "preview": "/font-previews/font-b3ff3d9d18.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 958,
      "descender": -214,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\灵动指书手机字体.ttf",
    "sourceSha256": "b3ff3d9d18e33aad43c61a624536179e4d5bce5dad8ee944793f103c76442719",
    "files": [
      {
        "name": "0-6c1ca6671e184b4f7c11ded70e29af83788a6e7824c54066446f10375264cb76.woff2",
        "uri": "/api/library/fonts/font-b3ff3d9d18/files/0-6c1ca6671e184b4f7c11ded70e29af83788a6e7824c54066446f10375264cb76.woff2",
        "bytes": 76148,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+30FB,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-f0bb149a6ec415061066a92c81cde72f68bdc5ed40d3e549b0c0546abb7ae33c.woff2",
        "uri": "/api/library/fonts/font-b3ff3d9d18/files/1-f0bb149a6ec415061066a92c81cde72f68bdc5ed40d3e549b0c0546abb7ae33c.woff2",
        "bytes": 917532,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-a8e5bdecbe708e6ee8596289dcf68ce763f0b6c84466416ea95ce13febf77eec.woff2",
        "uri": "/api/library/fonts/font-b3ff3d9d18/files/2-a8e5bdecbe708e6ee8596289dcf68ce763f0b6c84466416ea95ce13febf77eec.woff2",
        "bytes": 1238868,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-7a2f1ab19a",
    "excalidrawId": 10290,
    "name": "田氏木枝体繁",
    "family": "田氏木枝体繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1410768,
    "preview": "/font-previews/font-7a2f1ab19a.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\田氏木枝体繁.ttf",
    "sourceSha256": "7a2f1ab19a424f97ff7c0889a510eb7b1d6935623d968d68942dac6d9ad086af",
    "files": [
      {
        "name": "0-e74a2438a203c2948a9c0e2a39b4cafb1e14b9e6648dc9a3644ae990e5924d46.woff2",
        "uri": "/api/library/fonts/font-7a2f1ab19a/files/0-e74a2438a203c2948a9c0e2a39b4cafb1e14b9e6648dc9a3644ae990e5924d46.woff2",
        "bytes": 130156,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2015,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+30FB,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-ee71b0d805f21333875ea81f34acaafcd2b3ce31f2f97882ac469705664e449b.woff2",
        "uri": "/api/library/fonts/font-7a2f1ab19a/files/1-ee71b0d805f21333875ea81f34acaafcd2b3ce31f2f97882ac469705664e449b.woff2",
        "bytes": 1280612,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-351e0b0699",
    "excalidrawId": 10291,
    "name": "田英章毛笔楷书",
    "family": "田英章毛笔楷书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1352536,
    "preview": "/font-previews/font-351e0b0699.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 221,
      "descender": -69,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\田英章毛笔楷书.ttf",
    "sourceSha256": "351e0b0699cd68e0db52525d5554286b6f570e7704e7a2b043ecc44d0b69b934",
    "files": [
      {
        "name": "0-f515b7ac51878289b1fca46bd337f43c07f73fb60435fe2e022b4cb401c249e7.woff2",
        "uri": "/api/library/fonts/font-351e0b0699/files/0-f515b7ac51878289b1fca46bd337f43c07f73fb60435fe2e022b4cb401c249e7.woff2",
        "bytes": 1352536,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-4943cf1ec6",
    "excalidrawId": 10292,
    "name": "电影海报字体",
    "family": "电影海报字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6552756,
    "preview": "/font-previews/font-4943cf1ec6.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 885,
      "descender": -255,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\电影海报字体.TTF",
    "sourceSha256": "4943cf1ec66bbc6495199b2550bf5fc82f6551c9fe4d22aaff6640a4252f20f9",
    "files": [
      {
        "name": "0-b4e9f66236d1594e60c494d2f703fba1c4fcf9b24f89ef851e839022862a926f.woff2",
        "uri": "/api/library/fonts/font-4943cf1ec6/files/0-b4e9f66236d1594e60c494d2f703fba1c4fcf9b24f89ef851e839022862a926f.woff2",
        "bytes": 53116,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-061dcd97ea0dabf92434c5b2cd9cc057b4f99e0dda96344fb02ed9f58f487723.woff2",
        "uri": "/api/library/fonts/font-4943cf1ec6/files/1-061dcd97ea0dabf92434c5b2cd9cc057b4f99e0dda96344fb02ed9f58f487723.woff2",
        "bytes": 3431956,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-1545c4fde84f8df9fad2ac01cf9a88a1aea705c4f7ceddb33c2df683242da893.woff2",
        "uri": "/api/library/fonts/font-4943cf1ec6/files/2-1545c4fde84f8df9fad2ac01cf9a88a1aea705c4f7ceddb33c2df683242da893.woff2",
        "bytes": 3067684,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-119715f1c4",
    "excalidrawId": 10293,
    "name": "白舟まめ吉书体",
    "family": "白舟まめ吉书体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2189772,
    "preview": "/font-previews/font-119715f1c4.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\白舟まめ吉书体.ttf",
    "sourceSha256": "119715f1c40ec2073acc493f37fe3cd3c6dc0d334c29de8ee2020eb559bb77c4",
    "files": [
      {
        "name": "0-36e146eeeedafb93a769249037be8e24e872298fcbcee72dd38b845b694768dc.woff2",
        "uri": "/api/library/fonts/font-119715f1c4/files/0-36e146eeeedafb93a769249037be8e24e872298fcbcee72dd38b845b694768dc.woff2",
        "bytes": 148580,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0021-005B,U+005D-005F,U+0061-007D,U+00A7-00A8,U+00B0-00B1,U+00D7,U+00F7,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2015,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2190-2193,U+2208,U+221A,U+221D-221E,U+2220,U+2227-222B,U+2234-2235,U+223D,U+2260-2261,U+22A5,U+2312,U+2460-2469,U+2500-2503,U+250C,U+250F-2510,U+2513-2514,U+2517-2518,U+251B-251D,U+2520,U+2523-2525,U+2528,U+252B-252C,U+252F-2530,U+2533-2534,U+2537-2538,U+253B-253C,U+253F,U+2542,U+254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3005,U+3008-3011,U+3013-3015,U+3041-3093,U+30A1-30F6,U+30FB,U+FF01,U+FF03-FF06,U+FF08-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-c761b691d0668b5be0ac75133f9b70be8a7877a7c04ecf78aa134d1f12a41374.woff2",
        "uri": "/api/library/fonts/font-119715f1c4/files/1-c761b691d0668b5be0ac75133f9b70be8a7877a7c04ecf78aa134d1f12a41374.woff2",
        "bytes": 2041192,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-25ee78ce58",
    "excalidrawId": 10294,
    "name": "白舟まめ楽",
    "family": "白舟まめ楽",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2640412,
    "preview": "/font-previews/font-25ee78ce58.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\白舟まめ楽.otf",
    "sourceSha256": "25ee78ce586d6cf80ed182cc29967a57c2190b6fb31a80d2f4b7906286fb2823",
    "files": [
      {
        "name": "0-e19ba8da0461b53c4f06d2e2113864dcf17883ca461c09f30f586f420cce4d15.woff2",
        "uri": "/api/library/fonts/font-25ee78ce58/files/0-e19ba8da0461b53c4f06d2e2113864dcf17883ca461c09f30f586f420cce4d15.woff2",
        "bytes": 232356,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+2211,U+221A,U+221D-221E,U+2220,U+2227-222B,U+222E,U+2234-2235,U+223D,U+2260-2261,U+22A5,U+2312,U+2460-2469,U+2474-2490,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3015,U+3041-3093,U+30A1-30F6,U+30FB,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-6f91ea0eb6a84754c7ef9f4db13eb0b4be8814219354e3850e5faa6bb5dc5879.woff2",
        "uri": "/api/library/fonts/font-25ee78ce58/files/1-6f91ea0eb6a84754c7ef9f4db13eb0b4be8814219354e3850e5faa6bb5dc5879.woff2",
        "bytes": 2408056,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "std-r",
    "excalidrawId": 10295,
    "name": "白舟京円かな太 Std R",
    "family": "白舟京円かな太 Std R",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2843860,
    "preview": "/font-previews/std-r.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\白舟京円かな太 Std R.otf",
    "sourceSha256": "1b24c1e154b77f348012f433d3dde1520255d13f18408741af7e758c4ebc2b18",
    "files": [
      {
        "name": "0-0121e577ebc85be5f67ffc7d4d16a5e33b73ca6635bf6e1f1cb5d6d1ecdc9ce4.woff2",
        "uri": "/api/library/fonts/std-r/files/0-0121e577ebc85be5f67ffc7d4d16a5e33b73ca6635bf6e1f1cb5d6d1ecdc9ce4.woff2",
        "bytes": 315012,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+2211,U+221A,U+221D-221E,U+2220,U+2227-222B,U+222E,U+2234-2235,U+223D,U+2260-2261,U+22A5,U+2312,U+2460-2469,U+2474-2490,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3015,U+3041-3093,U+30A1-30F6,U+30FB,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-22554f465de881bdf6a7ffef0ab7e365cbe6f15e00d2b7b32d22b2edbab712ab.woff2",
        "uri": "/api/library/fonts/std-r/files/1-22554f465de881bdf6a7ffef0ab7e365cbe6f15e00d2b7b32d22b2edbab712ab.woff2",
        "bytes": 2528848,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-516cfc34b7",
    "excalidrawId": 10296,
    "name": "白舟武骨",
    "family": "白舟武骨",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2538848,
    "preview": "/font-previews/font-516cfc34b7.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\白舟武骨.ttf",
    "sourceSha256": "516cfc34b70e59a21c782cbd5b7d206f991d0f64629302f95e990db7c0c7dec5",
    "files": [
      {
        "name": "0-cd1d7cf12fb0b6dfdab2e8dc5850486ddc74b5d3e840c5a9326aa6f75c7d707d.woff2",
        "uri": "/api/library/fonts/font-516cfc34b7/files/0-cd1d7cf12fb0b6dfdab2e8dc5850486ddc74b5d3e840c5a9326aa6f75c7d707d.woff2",
        "bytes": 155984,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0021-005B,U+005D-005F,U+0061-007D,U+00A7-00A8,U+00B0-00B1,U+00D7,U+00F7,U+2015,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-2169,U+2190-2193,U+2208,U+2211,U+221A,U+221D-221E,U+2220,U+2227-222B,U+222E,U+2234-2235,U+223D,U+2260-2261,U+22A5,U+2312,U+2460-2469,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3005,U+3008-3011,U+3013-3015,U+3041-3093,U+30A1-30F6,U+30FB,U+FF01,U+FF03-FF06,U+FF08-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-f15efe2cea4fa59a3eebbdc0073bc045219d4909133b991ecfb639bce9ec5378.woff2",
        "uri": "/api/library/fonts/font-516cfc34b7/files/1-f15efe2cea4fa59a3eebbdc0073bc045219d4909133b991ecfb639bce9ec5378.woff2",
        "bytes": 2382864,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-4e6fefcddc",
    "excalidrawId": 10297,
    "name": "白舟花墨",
    "family": "白舟花墨",
    "category": "hand",
    "styles": [
      "Bold"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4034236,
    "preview": "/font-previews/font-4e6fefcddc.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "详情页前38款\\详情页前38款\\白舟花墨.otf",
    "sourceSha256": "4e6fefcddc10d6e734ee852b5bd30c40c6aadf256a8de7cfedda02291f9af66b",
    "files": [
      {
        "name": "0-c05c24ce781d6901a91a60e50549e116246d6c8b9460cbc39538a7c2c9df6edd.woff2",
        "uri": "/api/library/fonts/font-4e6fefcddc/files/0-c05c24ce781d6901a91a60e50549e116246d6c8b9460cbc39538a7c2c9df6edd.woff2",
        "bytes": 453652,
        "weight": "900",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+2211,U+221A,U+221D-221E,U+2220,U+2227-222B,U+222E,U+2234-2235,U+223D,U+2260-2261,U+22A5,U+2312,U+2460-2469,U+2474-2490,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3015,U+3041-3093,U+30A1-30F6,U+30FB,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-f6da24d0228baf9593d59007050b1a79dcb6935492d5ef968246dee72f527692.woff2",
        "uri": "/api/library/fonts/font-4e6fefcddc/files/1-f6da24d0228baf9593d59007050b1a79dcb6935492d5ef968246dee72f527692.woff2",
        "bytes": 1704908,
        "weight": "900",
        "style": "normal",
        "unicodeRange": "U+4E00-6BB5"
      },
      {
        "name": "2-87b8f1c96c645a6c144de32f3e979c9315aec68c1cf819e59673279c26a42b92.woff2",
        "uri": "/api/library/fonts/font-4e6fefcddc/files/2-87b8f1c96c645a6c144de32f3e979c9315aec68c1cf819e59673279c26a42b92.woff2",
        "bytes": 1875676,
        "weight": "900",
        "style": "normal",
        "unicodeRange": "U+6BB7-9FA0"
      }
    ]
  },
  {
    "slug": "font-d402564fb5",
    "excalidrawId": 10298,
    "name": "白舟隼風書体",
    "family": "白舟隼風書体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1501392,
    "preview": "/font-previews/font-d402564fb5.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\白舟隼風書体.ttf",
    "sourceSha256": "d402564fb5314fb8da9a467ddd124d9c2404f48358ec57e3a5bf7f3205c8b3cc",
    "files": [
      {
        "name": "0-285bc0ce6aff1949d04581013e72a68d2953be93e583632bb594c3f8747907e9.woff2",
        "uri": "/api/library/fonts/font-d402564fb5/files/0-285bc0ce6aff1949d04581013e72a68d2953be93e583632bb594c3f8747907e9.woff2",
        "bytes": 1501392,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-e099b839e8",
    "excalidrawId": 10299,
    "name": "白舟髭隷",
    "family": "白舟髭隷",
    "category": "hand",
    "styles": [
      "Bold"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2300136,
    "preview": "/font-previews/font-e099b839e8.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "详情页前38款\\详情页前38款\\白舟髭隷.otf",
    "sourceSha256": "e099b839e8477057140cdfa29f752d65943b54d299f089b72677b14103d5452c",
    "files": [
      {
        "name": "0-4c5cc8d7de85f3ba4763495fa167239e65d449077ac9e602caf239c83d826999.woff2",
        "uri": "/api/library/fonts/font-e099b839e8/files/0-4c5cc8d7de85f3ba4763495fa167239e65d449077ac9e602caf239c83d826999.woff2",
        "bytes": 137488,
        "weight": "700",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+2211,U+221A,U+221D-221E,U+2220,U+2227-222B,U+222E,U+2234-2235,U+223D,U+2260-2261,U+22A5,U+2312,U+2460-2469,U+2474-2490,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3015,U+3041-3093,U+30A1-30F6,U+30FB,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-1c7447ddaf506a230428319895754761d80f7644679f1179f0066082576b7148.woff2",
        "uri": "/api/library/fonts/font-e099b839e8/files/1-1c7447ddaf506a230428319895754761d80f7644679f1179f0066082576b7148.woff2",
        "bytes": 2162648,
        "weight": "700",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-fe8c4615f2",
    "excalidrawId": 10300,
    "name": "禅意雪松体",
    "family": "禅意雪松体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3095408,
    "preview": "/font-previews/font-fe8c4615f2.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 819,
      "descender": -204,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\禅意雪松体.ttf",
    "sourceSha256": "fe8c4615f23fc39fb2d28c683565695d587dafdba51863dd9d5eabd588abd251",
    "files": [
      {
        "name": "0-ec4cf48c4c70d12212e131afad4235c966a52478adcb9aaf6ebe88216e5667d5.woff2",
        "uri": "/api/library/fonts/font-fe8c4615f2/files/0-ec4cf48c4c70d12212e131afad4235c966a52478adcb9aaf6ebe88216e5667d5.woff2",
        "bytes": 138008,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-80667acdfbfcb2c7c8d238da74dacb4972a731cd739253d64dc656084900e7ca.woff2",
        "uri": "/api/library/fonts/font-fe8c4615f2/files/1-80667acdfbfcb2c7c8d238da74dacb4972a731cd739253d64dc656084900e7ca.woff2",
        "bytes": 2957400,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-c720ec83e8",
    "excalidrawId": 10301,
    "name": "禹卫书法云墨简体",
    "family": "禹卫书法云墨简体",
    "category": "hand",
    "styles": [
      "Medium"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 8659856,
    "preview": "/font-previews/font-c720ec83e8.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 929,
      "descender": -351,
      "lineHeight": 1.28
    },
    "source": "详情页前38款\\详情页前38款\\禹卫书法云墨简体.ttf",
    "sourceSha256": "c720ec83e8098af2f6831cd62038d0faabfc80c3d6413e7e33c39c42fa6b46fe",
    "files": [
      {
        "name": "0-9b003e161a11358ef4fd2dedc9ebef0800fea4110547c69a8b579a2de843a088.woff2",
        "uri": "/api/library/fonts/font-c720ec83e8/files/0-9b003e161a11358ef4fd2dedc9ebef0800fea4110547c69a8b579a2de843a088.woff2",
        "bytes": 101472,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-1fd8229b7f3f5f56ba1206f97646d5f218667609680af69141da7c4c4c7c9e23.woff2",
        "uri": "/api/library/fonts/font-c720ec83e8/files/1-1fd8229b7f3f5f56ba1206f97646d5f218667609680af69141da7c4c4c7c9e23.woff2",
        "bytes": 2611592,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-1d849b7c699bd006464e7d4b0ed794a39cb3fdf794d18ec1810a2a0d3ac48b6c.woff2",
        "uri": "/api/library/fonts/font-c720ec83e8/files/2-1d849b7c699bd006464e7d4b0ed794a39cb3fdf794d18ec1810a2a0d3ac48b6c.woff2",
        "bytes": 2907976,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-b942573dbd347792c143e9972452410d57f52f758a5d146b4c7d40430316c4ea.woff2",
        "uri": "/api/library/fonts/font-c720ec83e8/files/3-b942573dbd347792c143e9972452410d57f52f758a5d146b4c7d40430316c4ea.woff2",
        "bytes": 3038816,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-6eb9b558d4",
    "excalidrawId": 10302,
    "name": "禹卫书法行书简体",
    "family": "禹卫书法行书简体",
    "category": "hand",
    "styles": [
      "Medium"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4076052,
    "preview": "/font-previews/font-6eb9b558d4.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 954,
      "descender": -396,
      "lineHeight": 1.35
    },
    "source": "其余512款\\其余512款\\禹卫书法行书简体.ttf",
    "sourceSha256": "6eb9b558d47aac6090b4db9b127711c52bceef48eceee5a8532670d7514253b0",
    "files": [
      {
        "name": "0-69758388f45040b5204033ae5bb71b97040ac4d73518cb60ed078e0de28a6c73.woff2",
        "uri": "/api/library/fonts/font-6eb9b558d4/files/0-69758388f45040b5204033ae5bb71b97040ac4d73518cb60ed078e0de28a6c73.woff2",
        "bytes": 24744,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00B7,U+2014,U+2018-2019,U+201C-201D,U+2026,U+3001-3002,U+3008-3011,U+3013-3017,U+FF01,U+FF0C,U+FF10-FF1B,U+FF1F,U+FF21-FF5A"
      },
      {
        "name": "1-0683a34ba7006dcd95597061ca2180f924c2e0adacd8b1e1ae06e85131e583d2.woff2",
        "uri": "/api/library/fonts/font-6eb9b558d4/files/1-0683a34ba7006dcd95597061ca2180f924c2e0adacd8b1e1ae06e85131e583d2.woff2",
        "bytes": 4051308,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-2f85fb4542",
    "excalidrawId": 10303,
    "name": "禹卫书法行书繁体",
    "family": "禹卫书法行书繁体",
    "category": "hand",
    "styles": [
      "Medium"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2663116,
    "preview": "/font-previews/font-2f85fb4542.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 954,
      "descender": -396,
      "lineHeight": 1.35
    },
    "source": "其余512款\\其余512款\\禹卫书法行书繁体.ttf",
    "sourceSha256": "2f85fb4542fec37e7c4f82df9e98748b1083e3352d4d3ad7fc8fc5ee82e93b1b",
    "files": [
      {
        "name": "0-960f2b0508b8fe21bff329f449cab7e461c9fd6308c895c9bc60a6c86d68ab9e.woff2",
        "uri": "/api/library/fonts/font-2f85fb4542/files/0-960f2b0508b8fe21bff329f449cab7e461c9fd6308c895c9bc60a6c86d68ab9e.woff2",
        "bytes": 24752,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00B7,U+2014,U+2018-2019,U+201C-201D,U+2026,U+3001-3002,U+3008-3011,U+3013-3017,U+FF01,U+FF0C,U+FF10-FF1B,U+FF1F,U+FF21-FF5A"
      },
      {
        "name": "1-5c71a3c3fc25063e6524896f28898b3914cdb43b1317264f9ae4f156f9003ff4.woff2",
        "uri": "/api/library/fonts/font-2f85fb4542/files/1-5c71a3c3fc25063e6524896f28898b3914cdb43b1317264f9ae4f156f9003ff4.woff2",
        "bytes": 2638364,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-5c0204a706",
    "excalidrawId": 10304,
    "name": "禹卫书法隶书简体",
    "family": "禹卫书法隶书简体",
    "category": "hand",
    "styles": [
      "Medium"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6885408,
    "preview": "/font-previews/font-5c0204a706.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 825,
      "descender": -226,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\禹卫书法隶书简体.ttf",
    "sourceSha256": "5c0204a70628db9b3d9ec91dd4e2c759655ecaf1d7a3707c6385cafcf051392d",
    "files": [
      {
        "name": "0-eb1a59cd7b8be056f79330954534eac8fe6d25f26b7704f7528a00404994fb43.woff2",
        "uri": "/api/library/fonts/font-5c0204a706/files/0-eb1a59cd7b8be056f79330954534eac8fe6d25f26b7704f7528a00404994fb43.woff2",
        "bytes": 26540,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00B7,U+2014,U+2018-2019,U+201C-201D,U+2026,U+3001-3002,U+3008-3011,U+3013-3017,U+FF01,U+FF0C,U+FF10-FF1B,U+FF1F,U+FF21-FF3A,U+FF41-FF5A"
      },
      {
        "name": "1-0f53dc820bdf9b5c97730c26aa55adfdb75efc6dcbd7fbf6180161583b331f87.woff2",
        "uri": "/api/library/fonts/font-5c0204a706/files/1-0f53dc820bdf9b5c97730c26aa55adfdb75efc6dcbd7fbf6180161583b331f87.woff2",
        "bytes": 3242300,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+4E00-7315"
      },
      {
        "name": "2-5cebb32bc7f79ce21afd28436375a15188fd4f1f1bc30f96307b3a7399f8e0df.woff2",
        "uri": "/api/library/fonts/font-5c0204a706/files/2-5cebb32bc7f79ce21afd28436375a15188fd4f1f1bc30f96307b3a7399f8e0df.woff2",
        "bytes": 3616568,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+7316-9FA0"
      }
    ]
  },
  {
    "slug": "font-51e6ee7f99",
    "excalidrawId": 10305,
    "name": "禹卫书法隶书繁体",
    "family": "禹卫书法隶书繁体",
    "category": "hand",
    "styles": [
      "Medium"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4915440,
    "preview": "/font-previews/font-51e6ee7f99.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 825,
      "descender": -226,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\禹卫书法隶书繁体.ttf",
    "sourceSha256": "51e6ee7f99caa692f53eaeaa80f605e4259c41e9c1af82335d62ffc904bb0e88",
    "files": [
      {
        "name": "0-65595c34f108da5a2fd56719c4cadb442c7ede29d4ec1e8517b5ad28c01a7778.woff2",
        "uri": "/api/library/fonts/font-51e6ee7f99/files/0-65595c34f108da5a2fd56719c4cadb442c7ede29d4ec1e8517b5ad28c01a7778.woff2",
        "bytes": 26540,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00B7,U+2014,U+2018-2019,U+201C-201D,U+2026,U+3001-3002,U+3008-3011,U+3013-3017,U+FF01,U+FF0C,U+FF10-FF1B,U+FF1F,U+FF21-FF3A,U+FF41-FF5A"
      },
      {
        "name": "1-0933de1aa0202d417af93f70f59d508b94aadce7817c01fe90f1a4bf8ff9f551.woff2",
        "uri": "/api/library/fonts/font-51e6ee7f99/files/1-0933de1aa0202d417af93f70f59d508b94aadce7817c01fe90f1a4bf8ff9f551.woff2",
        "bytes": 1493360,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+4E00-6233"
      },
      {
        "name": "2-f9247de0cc53c1f1342e65e83ffb69f9169a8d56a58048a9fa99804873b60c96.woff2",
        "uri": "/api/library/fonts/font-51e6ee7f99/files/2-f9247de0cc53c1f1342e65e83ffb69f9169a8d56a58048a9fa99804873b60c96.woff2",
        "bytes": 1642668,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+6234-795E"
      },
      {
        "name": "3-e2429dedbed82cbfc460f243c3a5cc16de9a05bdb2f7a4966d0775c38bbfffea.woff2",
        "uri": "/api/library/fonts/font-51e6ee7f99/files/3-e2429dedbed82cbfc460f243c3a5cc16de9a05bdb2f7a4966d0775c38bbfffea.woff2",
        "bytes": 1752872,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+795F-9FA0"
      }
    ]
  },
  {
    "slug": "font-ef6e8b897d",
    "excalidrawId": 10306,
    "name": "稚行书体",
    "family": "稚行书体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1872728,
    "preview": "/font-previews/font-ef6e8b897d.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\稚行书体.ttf",
    "sourceSha256": "ef6e8b897d91629712df95540df7e3d56f668ae7759e04e88e05d6b0463a8d65",
    "files": [
      {
        "name": "0-cd15d37f8a89e262b6b6692492e969eb162c4a19f7cfe2a2f3722abad0935aff.woff2",
        "uri": "/api/library/fonts/font-ef6e8b897d/files/0-cd15d37f8a89e262b6b6692492e969eb162c4a19f7cfe2a2f3722abad0935aff.woff2",
        "bytes": 1872728,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-44c1708032",
    "excalidrawId": 10307,
    "name": "站酷妙典和风体",
    "family": "站酷妙典和风体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4382376,
    "preview": "/font-previews/font-44c1708032.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 859,
      "descender": -141,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\站酷妙典和风体.ttf",
    "sourceSha256": "44c1708032b7226525576ace146bdf1ab629e3d4baffa6d3c5f49add9abfadc3",
    "files": [
      {
        "name": "0-67b759f756ed5e6f286167f5fdf1cd6be34a23c09809e0b10777237ee86871ef.woff2",
        "uri": "/api/library/fonts/font-44c1708032/files/0-67b759f756ed5e6f286167f5fdf1cd6be34a23c09809e0b10777237ee86871ef.woff2",
        "bytes": 186116,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-a8487b2d45fa7157971ef8ade7b79b21838d0cac39cf0ad233befe45b23ade9e.woff2",
        "uri": "/api/library/fonts/font-44c1708032/files/1-a8487b2d45fa7157971ef8ade7b79b21838d0cac39cf0ad233befe45b23ade9e.woff2",
        "bytes": 1961864,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-e37f85ffc8f109d3f8f62a1a8a7c94c47fff67f418412b2e259e5f37c8abc7f7.woff2",
        "uri": "/api/library/fonts/font-44c1708032/files/2-e37f85ffc8f109d3f8f62a1a8a7c94c47fff67f418412b2e259e5f37c8abc7f7.woff2",
        "bytes": 2234396,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-44217473cc",
    "excalidrawId": 10308,
    "name": "站酷鸿远御风体",
    "family": "站酷鸿远御风体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6450644,
    "preview": "/font-previews/font-44217473cc.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 951,
      "descender": -446,
      "lineHeight": 1.397
    },
    "source": "其余512款\\其余512款\\站酷鸿远御风体.ttf",
    "sourceSha256": "44217473cc818732bee8f1284648230efbde62fa6ee479bb4253c3b2b257b6f1",
    "files": [
      {
        "name": "0-e9c7c2afc4f96bd0762e68df2f6e1edebb63b6f76cb521ffe9313051705e44e1.woff2",
        "uri": "/api/library/fonts/font-44217473cc/files/0-e9c7c2afc4f96bd0762e68df2f6e1edebb63b6f76cb521ffe9313051705e44e1.woff2",
        "bytes": 193188,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-4645f1a057a4f04bea1e6f81278b88a2dc02643fba4c32e4288b27d971fbcae5.woff2",
        "uri": "/api/library/fonts/font-44217473cc/files/1-4645f1a057a4f04bea1e6f81278b88a2dc02643fba4c32e4288b27d971fbcae5.woff2",
        "bytes": 1921508,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-61fdac280ef287d8c76240d31a7e5eca5472753f9a11139892f04f3d904f6283.woff2",
        "uri": "/api/library/fonts/font-44217473cc/files/2-61fdac280ef287d8c76240d31a7e5eca5472753f9a11139892f04f3d904f6283.woff2",
        "bytes": 2109440,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-66d3ef1b58fab9179e7e3833ead4ee726bb95f55c38c9484fc17ac6ef06dcdc4.woff2",
        "uri": "/api/library/fonts/font-44217473cc/files/3-66d3ef1b58fab9179e7e3833ead4ee726bb95f55c38c9484fc17ac6ef06dcdc4.woff2",
        "bytes": 2226508,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-9b6961a2d3",
    "excalidrawId": 10309,
    "name": "章草",
    "family": "章草",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1299124,
    "preview": "/font-previews/font-9b6961a2d3.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\章草.ttf",
    "sourceSha256": "9b6961a2d34ea817d58935e24ad13cfc7895821e3d2f6f3c21922d6ad2856524",
    "files": [
      {
        "name": "0-dc4979cbfce611a5d1eb95bde6688377bdd37d736a5d75fc36d9b234fda4653d.woff2",
        "uri": "/api/library/fonts/font-9b6961a2d3/files/0-dc4979cbfce611a5d1eb95bde6688377bdd37d736a5d75fc36d9b234fda4653d.woff2",
        "bytes": 1299124,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-41fd550c0c",
    "excalidrawId": 10310,
    "name": "繁启体",
    "family": "繁启体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2686336,
    "preview": "/font-previews/font-41fd550c0c.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 221,
      "descender": -91,
      "lineHeight": 1.219
    },
    "source": "其余512款\\其余512款\\繁启体.TTF",
    "sourceSha256": "41fd550c0cbd263402bc2871d7ca9f23391afcafbd2efa40d87578f17b90ff44",
    "files": [
      {
        "name": "0-078dab0de795e0cc72a88405d1bf7dfd6e205d91bcaf9f9685994eb69c6370ad.woff2",
        "uri": "/api/library/fonts/font-41fd550c0c/files/0-078dab0de795e0cc72a88405d1bf7dfd6e205d91bcaf9f9685994eb69c6370ad.woff2",
        "bytes": 51356,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-13d18ebff5efd83f61008f968b11d4c7f4eddb48fb39f1367ed644643b832cd9.woff2",
        "uri": "/api/library/fonts/font-41fd550c0c/files/1-13d18ebff5efd83f61008f968b11d4c7f4eddb48fb39f1367ed644643b832cd9.woff2",
        "bytes": 2634980,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-c1d12e95af",
    "excalidrawId": 10311,
    "name": "纯书法字体",
    "family": "纯书法字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3372292,
    "preview": "/font-previews/font-c1d12e95af.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 850,
      "descender": -150,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\纯书法字体.ttf",
    "sourceSha256": "c1d12e95afcf0f6d69bbbbf54ec76fd6f89007ac11a91bbe03231a94430c970f",
    "files": [
      {
        "name": "0-b7fcdbcdfa73ebe65bb22fa614568598d152fba68bfa887cc76228bd6ec56600.woff2",
        "uri": "/api/library/fonts/font-c1d12e95af/files/0-b7fcdbcdfa73ebe65bb22fa614568598d152fba68bfa887cc76228bd6ec56600.woff2",
        "bytes": 96936,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A7,U+03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-4d7513cc4a72c665bfcededef4b57115d74a6d1c9d4db7040d7a09733811fbd4.woff2",
        "uri": "/api/library/fonts/font-c1d12e95af/files/1-4d7513cc4a72c665bfcededef4b57115d74a6d1c9d4db7040d7a09733811fbd4.woff2",
        "bytes": 3275356,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-d7becc7a02",
    "excalidrawId": 10312,
    "name": "胡敬礼毛笔行书简",
    "family": "胡敬礼毛笔行书简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5114724,
    "preview": "/font-previews/font-d7becc7a02.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 922,
      "descender": -214,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\胡敬礼毛笔行书简.TTF",
    "sourceSha256": "d7becc7a02df1bfd43957c9f7e21d62670bbfebedb9dc78091d61a82298c3c4b",
    "files": [
      {
        "name": "0-858395e36c56caa773749d8d9c196bf943ae5a0a86166bf697cdddcd4bf656a2.woff2",
        "uri": "/api/library/fonts/font-d7becc7a02/files/0-858395e36c56caa773749d8d9c196bf943ae5a0a86166bf697cdddcd4bf656a2.woff2",
        "bytes": 48912,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-fa5a7e94a01044f191075d5c9ebc7b5e72139e22e133d47f1248cab029185c4c.woff2",
        "uri": "/api/library/fonts/font-d7becc7a02/files/1-fa5a7e94a01044f191075d5c9ebc7b5e72139e22e133d47f1248cab029185c4c.woff2",
        "bytes": 2368496,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-288c889279538cd9332334110be455e73323e7184974716a8223f7710ed1c44c.woff2",
        "uri": "/api/library/fonts/font-d7becc7a02/files/2-288c889279538cd9332334110be455e73323e7184974716a8223f7710ed1c44c.woff2",
        "bytes": 2697316,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-9f775fea13",
    "excalidrawId": 10313,
    "name": "胡敬礼毛笔行书繁",
    "family": "胡敬礼毛笔行书繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4871076,
    "preview": "/font-previews/font-9f775fea13.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 961,
      "descender": -245,
      "lineHeight": 1.206
    },
    "source": "其余512款\\其余512款\\胡敬礼毛笔行书繁.TTF",
    "sourceSha256": "9f775fea13980abb487877943f24689795cb80175b738b1cb64105fa8506154b",
    "files": [
      {
        "name": "0-aaffeb36a0b10b6788e767f4db638eda7de466d5f9758df5e2b9c3807f8593ae.woff2",
        "uri": "/api/library/fonts/font-9f775fea13/files/0-aaffeb36a0b10b6788e767f4db638eda7de466d5f9758df5e2b9c3807f8593ae.woff2",
        "bytes": 48908,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-55604f1b5745db2e41fca54c2a26bd9397822a5d637248546815c97f70edd12f.woff2",
        "uri": "/api/library/fonts/font-9f775fea13/files/1-55604f1b5745db2e41fca54c2a26bd9397822a5d637248546815c97f70edd12f.woff2",
        "bytes": 4822168,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-1c4c90f0ae",
    "excalidrawId": 10314,
    "name": "腾祥伯当草书繁",
    "family": "腾祥伯当草书繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2801372,
    "preview": "/font-previews/font-1c4c90f0ae.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2007,
      "descender": -451,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\腾祥伯当草书繁.TTF",
    "sourceSha256": "1c4c90f0ae9a71133bc56addf26b7674fe5d97023e19bf40184d2fb2f4957b68",
    "files": [
      {
        "name": "0-6ff48909ad59100e56741e55f7e9da8c084cfc1337726000aebdb11ab0a45aab.woff2",
        "uri": "/api/library/fonts/font-1c4c90f0ae/files/0-6ff48909ad59100e56741e55f7e9da8c084cfc1337726000aebdb11ab0a45aab.woff2",
        "bytes": 2801372,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-dbdb98c91f",
    "excalidrawId": 10315,
    "name": "腾祥伯当行楷简",
    "family": "腾祥伯当行楷简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4833668,
    "preview": "/font-previews/font-dbdb98c91f.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2007,
      "descender": -451,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\腾祥伯当行楷简.TTF",
    "sourceSha256": "dbdb98c91f24d95a7f0c490b2ac26dc94ded3c0e2bdd50bf12801bf1a96127f7",
    "files": [
      {
        "name": "0-2257d1fcfcecdb31c20a49b8eacd70dbb4b6c46cc88da2a167f2f723dce403ae.woff2",
        "uri": "/api/library/fonts/font-dbdb98c91f/files/0-2257d1fcfcecdb31c20a49b8eacd70dbb4b6c46cc88da2a167f2f723dce403ae.woff2",
        "bytes": 94732,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-2fa769fa37705d33f4e148821a8172cb1a909638b6133506698d6689105012f1.woff2",
        "uri": "/api/library/fonts/font-dbdb98c91f/files/1-2fa769fa37705d33f4e148821a8172cb1a909638b6133506698d6689105012f1.woff2",
        "bytes": 4738936,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-7f2e42c027",
    "excalidrawId": 10316,
    "name": "腾祥伯当行楷繁",
    "family": "腾祥伯当行楷繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5192712,
    "preview": "/font-previews/font-7f2e42c027.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2007,
      "descender": -451,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\腾祥伯当行楷繁.TTF",
    "sourceSha256": "7f2e42c0274c56646da1aa46ef5bfe3ff791b8fae187759bfef55c779a92665b",
    "files": [
      {
        "name": "0-56980b226df8654d1ca5c1b439958c963690cdc7730f0618ef6345da11397fcf.woff2",
        "uri": "/api/library/fonts/font-7f2e42c027/files/0-56980b226df8654d1ca5c1b439958c963690cdc7730f0618ef6345da11397fcf.woff2",
        "bytes": 94732,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-ed51d884f66bb05e3138ead4c352d3211cf11b84fffa5fcc97984d42a953610c.woff2",
        "uri": "/api/library/fonts/font-7f2e42c027/files/1-ed51d884f66bb05e3138ead4c352d3211cf11b84fffa5fcc97984d42a953610c.woff2",
        "bytes": 5097980,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-8eb28c3425",
    "excalidrawId": 10317,
    "name": "腾祥范笑歌楷书简",
    "family": "腾祥范笑歌楷书简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3633564,
    "preview": "/font-previews/font-8eb28c3425.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2007,
      "descender": -451,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\腾祥范笑歌楷书简.TTF",
    "sourceSha256": "8eb28c3425d14452c0f36b67663860a61608532cf30aa768630856b5a28fd2d9",
    "files": [
      {
        "name": "0-f6b5b190e7663e94a0e341c818ea33fc0067c9730ef26f50d19fac4a15340474.woff2",
        "uri": "/api/library/fonts/font-8eb28c3425/files/0-f6b5b190e7663e94a0e341c818ea33fc0067c9730ef26f50d19fac4a15340474.woff2",
        "bytes": 87960,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-bd24d695e96e0aecc75a85a77d4ef3ddada97e75711b0641de25a76f89d6de75.woff2",
        "uri": "/api/library/fonts/font-8eb28c3425/files/1-bd24d695e96e0aecc75a85a77d4ef3ddada97e75711b0641de25a76f89d6de75.woff2",
        "bytes": 3545604,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-a104d72b41",
    "excalidrawId": 10318,
    "name": "腾祥范笑歌楷书繁",
    "family": "腾祥范笑歌楷书繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3897504,
    "preview": "/font-previews/font-a104d72b41.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2007,
      "descender": -451,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\腾祥范笑歌楷书繁.TTF",
    "sourceSha256": "a104d72b4185fed6515818fe7a1c8b16aaf3b677fc59d533cf6337061fce455f",
    "files": [
      {
        "name": "0-cdc9a8e7e87f0a21d2bb2819d16783ed53251a8a670e111313105b9e2106b3d4.woff2",
        "uri": "/api/library/fonts/font-a104d72b41/files/0-cdc9a8e7e87f0a21d2bb2819d16783ed53251a8a670e111313105b9e2106b3d4.woff2",
        "bytes": 87960,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-698d52aecd668edb216f4d37dfae42dd21e71e3e9c6206d054e6f5be8f4ebb43.woff2",
        "uri": "/api/library/fonts/font-a104d72b41/files/1-698d52aecd668edb216f4d37dfae42dd21e71e3e9c6206d054e6f5be8f4ebb43.woff2",
        "bytes": 3809544,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-96e49a888b",
    "excalidrawId": 10319,
    "name": "腾祥范笑歌简牍简",
    "family": "腾祥范笑歌简牍简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3294592,
    "preview": "/font-previews/font-96e49a888b.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2007,
      "descender": -451,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\腾祥范笑歌简牍简.TTF",
    "sourceSha256": "96e49a888b4f7006ee214259af244c17e6ae6661a6f6e505fa78e9aac829d6b6",
    "files": [
      {
        "name": "0-47ecceaf46a2b5a20f13f877c0a6fdeb7f25b06e68f8fa5bfc536c9454756d25.woff2",
        "uri": "/api/library/fonts/font-96e49a888b/files/0-47ecceaf46a2b5a20f13f877c0a6fdeb7f25b06e68f8fa5bfc536c9454756d25.woff2",
        "bytes": 87792,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-6e14dd53c1fb8e802c4ae86323e4b75564d33f26340547e45a3dfd761f5379c2.woff2",
        "uri": "/api/library/fonts/font-96e49a888b/files/1-6e14dd53c1fb8e802c4ae86323e4b75564d33f26340547e45a3dfd761f5379c2.woff2",
        "bytes": 3206800,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-a7262de3bb",
    "excalidrawId": 10320,
    "name": "腾祥范笑歌简牍繁",
    "family": "腾祥范笑歌简牍繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3617296,
    "preview": "/font-previews/font-a7262de3bb.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2007,
      "descender": -451,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\腾祥范笑歌简牍繁.TTF",
    "sourceSha256": "a7262de3bb44db0fdb6ee191cec47f9c2757b3a457de87260c7ea038d635d0bc",
    "files": [
      {
        "name": "0-72e2ada36492150954aad86ab6e903a414172371379b551ed6d584f93ad692aa.woff2",
        "uri": "/api/library/fonts/font-a7262de3bb/files/0-72e2ada36492150954aad86ab6e903a414172371379b551ed6d584f93ad692aa.woff2",
        "bytes": 87792,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-c96ebea94033e814e4f92e3c34c4671cf0a1baed8f6172d6206c17ed8c013d0a.woff2",
        "uri": "/api/library/fonts/font-a7262de3bb/files/1-c96ebea94033e814e4f92e3c34c4671cf0a1baed8f6172d6206c17ed8c013d0a.woff2",
        "bytes": 3529504,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-9d3dbb8f46",
    "excalidrawId": 10321,
    "name": "腾祥铁山楷书简",
    "family": "腾祥铁山楷书简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5812024,
    "preview": "/font-previews/font-9d3dbb8f46.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2007,
      "descender": -451,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\腾祥铁山楷书简.ttf",
    "sourceSha256": "9d3dbb8f46801066924a63373ab33951904339f87d5504eefb143052a08b45a4",
    "files": [
      {
        "name": "0-6c7c680ddd34eb673fea49cca0478b678024a6e965caa09006de9b16e3d60c93.woff2",
        "uri": "/api/library/fonts/font-9d3dbb8f46/files/0-6c7c680ddd34eb673fea49cca0478b678024a6e965caa09006de9b16e3d60c93.woff2",
        "bytes": 94128,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-e106ad05c81c06034f489f0a73e376338e4028d25182541ab6cd321b372e70fa.woff2",
        "uri": "/api/library/fonts/font-9d3dbb8f46/files/1-e106ad05c81c06034f489f0a73e376338e4028d25182541ab6cd321b372e70fa.woff2",
        "bytes": 5717896,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-757f4a02c6",
    "excalidrawId": 10322,
    "name": "腾祥铁山楷书繁",
    "family": "腾祥铁山楷书繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6192472,
    "preview": "/font-previews/font-757f4a02c6.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2007,
      "descender": -451,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\腾祥铁山楷书繁.ttf",
    "sourceSha256": "757f4a02c65113649536026e69d930f78e044bb11c6bbebbfc03fc6d1bb3b990",
    "files": [
      {
        "name": "0-e4022ef76d63e5ea9abbef1257e1444294433cf10afae7df2232e94954e9ee53.woff2",
        "uri": "/api/library/fonts/font-757f4a02c6/files/0-e4022ef76d63e5ea9abbef1257e1444294433cf10afae7df2232e94954e9ee53.woff2",
        "bytes": 94128,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-e511c5803502a9af03b4b3c4d94d98ab9341fec92704a7bb604448bf65d288bd.woff2",
        "uri": "/api/library/fonts/font-757f4a02c6/files/1-e511c5803502a9af03b4b3c4d94d98ab9341fec92704a7bb604448bf65d288bd.woff2",
        "bytes": 6098344,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-156cffb164",
    "excalidrawId": 10323,
    "name": "良怀行书",
    "family": "良怀行书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4207296,
    "preview": "/font-previews/font-156cffb164.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 802,
      "descender": -289,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\良怀行书.otf",
    "sourceSha256": "156cffb164cf2d38dd2861b51214cb4f1a53a938620da21877da6988e83d6658",
    "files": [
      {
        "name": "0-719c1091be9a825ddeff4851782acda5ce32d94ce5fbf36ffeea3b2d7ae0a5a4.woff2",
        "uri": "/api/library/fonts/font-156cffb164/files/0-719c1091be9a825ddeff4851782acda5ce32d94ce5fbf36ffeea3b2d7ae0a5a4.woff2",
        "bytes": 74000,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-1a963f9f9148edf8fb2c0f5c64881512d2c3e68ba16a1afd2c9b96968aa9bdc3.woff2",
        "uri": "/api/library/fonts/font-156cffb164/files/1-1a963f9f9148edf8fb2c0f5c64881512d2c3e68ba16a1afd2c9b96968aa9bdc3.woff2",
        "bytes": 4133296,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-4b8fdcc436",
    "excalidrawId": 10324,
    "name": "苏州精致体",
    "family": "苏州精致体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 315840,
    "preview": "/font-previews/font-4b8fdcc436.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 220,
      "descender": -36,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\苏州精致体.ttf",
    "sourceSha256": "4b8fdcc4360cc227abeaf6fcb1ed3680667891b4b6cd4bf46dc0a4fa54b7baa1",
    "files": [
      {
        "name": "0-33c0d8f578ab97433991beed8f1e04e9371f0e81d31e8af5611a108d02763206.woff2",
        "uri": "/api/library/fonts/font-4b8fdcc436/files/0-33c0d8f578ab97433991beed8f1e04e9371f0e81d31e8af5611a108d02763206.woff2",
        "bytes": 315840,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-d62b636cf0",
    "excalidrawId": 10325,
    "name": "苏新诗古印宋简",
    "family": "苏新诗古印宋简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6110104,
    "preview": "/font-previews/font-d62b636cf0.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\苏新诗古印宋简.ttf",
    "sourceSha256": "d62b636cf0d51ef5a0e38f9ddcdeca9a8843aebcbd65b30e0452ee8fd0c6a29c",
    "files": [
      {
        "name": "0-1adba4cce11facafc50af2d5042d9dae0e847626bf2273cada779a367686e109.woff2",
        "uri": "/api/library/fonts/font-d62b636cf0/files/0-1adba4cce11facafc50af2d5042d9dae0e847626bf2273cada779a367686e109.woff2",
        "bytes": 177288,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-f2145ec61ab391c6caf5f28145e5233630fb67d0acb7a4b14f336c8e24f9c632.woff2",
        "uri": "/api/library/fonts/font-d62b636cf0/files/1-f2145ec61ab391c6caf5f28145e5233630fb67d0acb7a4b14f336c8e24f9c632.woff2",
        "bytes": 5932816,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-61cc2eebb4",
    "excalidrawId": 10326,
    "name": "苏新诗柳楷简",
    "family": "苏新诗柳楷简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2044984,
    "preview": "/font-previews/font-61cc2eebb4.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\苏新诗柳楷简.ttf",
    "sourceSha256": "61cc2eebb4a6affa8c13a9fdb31f18090bd5d3427c46aee53b43ef12a6649516",
    "files": [
      {
        "name": "0-ba8c823ec64dffde149285c53bf430a56eab4c5475576df48290e998f03c7158.woff2",
        "uri": "/api/library/fonts/font-61cc2eebb4/files/0-ba8c823ec64dffde149285c53bf430a56eab4c5475576df48290e998f03c7158.woff2",
        "bytes": 86284,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-23482764420cc9f9f05e6d014d5da8ea3d0aed538a33257151cb3aef9a174fd3.woff2",
        "uri": "/api/library/fonts/font-61cc2eebb4/files/1-23482764420cc9f9f05e6d014d5da8ea3d0aed538a33257151cb3aef9a174fd3.woff2",
        "bytes": 1958700,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-117c365b62",
    "excalidrawId": 10327,
    "name": "茶卡瘦金简体",
    "family": "茶卡瘦金简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1971044,
    "preview": "/font-previews/font-117c365b62.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 222,
      "descender": -78,
      "lineHeight": 1.172
    },
    "source": "其余512款\\其余512款\\茶卡瘦金简体.ttf",
    "sourceSha256": "117c365b625accb11431a16f1e9127b7ccb516c36f19b4c8e7e7d9aab59bd4e2",
    "files": [
      {
        "name": "0-7e21fcbfca3e7a7c3ff8d3617327f3dadbe3eb359654a251dc21ebb59a2bff3d.woff2",
        "uri": "/api/library/fonts/font-117c365b62/files/0-7e21fcbfca3e7a7c3ff8d3617327f3dadbe3eb359654a251dc21ebb59a2bff3d.woff2",
        "bytes": 49952,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-c706cdf1a4b0b5263eb9f4a012dbff4a2710108f770e10c6dac938fa0313c73e.woff2",
        "uri": "/api/library/fonts/font-117c365b62/files/1-c706cdf1a4b0b5263eb9f4a012dbff4a2710108f770e10c6dac938fa0313c73e.woff2",
        "bytes": 1921092,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-b5f60abc74",
    "excalidrawId": 10328,
    "name": "草檀斋毛泽东字体",
    "family": "草檀斋毛泽东字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1115480,
    "preview": "/font-previews/font-b5f60abc74.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\草檀斋毛泽东字体.TTF",
    "sourceSha256": "b5f60abc74c30c1622fe954a768388f16458cc358f14e2ad2ddf333502bb3f2a",
    "files": [
      {
        "name": "0-0f07c041b107022ef229a0d65fa161b8f336c35cfd89787e0ff5b12360079770.woff2",
        "uri": "/api/library/fonts/font-b5f60abc74/files/0-0f07c041b107022ef229a0d65fa161b8f336c35cfd89787e0ff5b12360079770.woff2",
        "bytes": 1115480,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-5360c8c838",
    "excalidrawId": 10329,
    "name": "華康文徵明體",
    "family": "華康文徵明體",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1613240,
    "preview": "/font-previews/font-5360c8c838.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 820,
      "descender": -204,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\華康文徵明體.TTF",
    "sourceSha256": "5360c8c8388058f00ec485c1a59997042872ba19212e563ac021b8942441f51d",
    "files": [
      {
        "name": "0-7233dddad96c539872ac951965d89cf593c0c873aa988820f5ff10d7306472d4.woff2",
        "uri": "/api/library/fonts/font-5360c8c838/files/0-7233dddad96c539872ac951965d89cf593c0c873aa988820f5ff10d7306472d4.woff2",
        "bytes": 53348,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2032-2033,U+203B,U+2103,U+2116,U+2160-2169,U+2190-2193,U+221A,U+221E,U+2220,U+2225,U+2229-222B,U+222E,U+2234-2235,U+2260-2261,U+2299,U+22A5,U+2460-2469,U+2474-247D,U+2500-2502,U+250C,U+2510,U+2514,U+2518,U+251C-251D,U+2524-2525,U+252C,U+2534,U+253C,U+253F,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3014-3015,U+3041-3093,U+30A1-30F6,U+3105-3129,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-6b286da6ff6397955c34d63899671887a27790d02b3c91b8563b848b95873974.woff2",
        "uri": "/api/library/fonts/font-5360c8c838/files/1-6b286da6ff6397955c34d63899671887a27790d02b3c91b8563b848b95873974.woff2",
        "bytes": 714956,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6CE5"
      },
      {
        "name": "2-dc4798f0074840b07f1a14ecb04159c53af1c981342d9478eef3728e68147d7e.woff2",
        "uri": "/api/library/fonts/font-5360c8c838/files/2-dc4798f0074840b07f1a14ecb04159c53af1c981342d9478eef3728e68147d7e.woff2",
        "bytes": 844936,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6CE8-9FA0"
      }
    ]
  },
  {
    "slug": "font-b664a38e6b",
    "excalidrawId": 10330,
    "name": "華康歐陽詢體",
    "family": "華康歐陽詢體",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1600096,
    "preview": "/font-previews/font-b664a38e6b.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 820,
      "descender": -204,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\華康歐陽詢體.TTF",
    "sourceSha256": "b664a38e6b4e96a643cb1a0a26ef8f7adaacdea17a3feb7f9b251378d724b25e",
    "files": [
      {
        "name": "0-59dd0d449d6c3a22dcfe5a471c698394a5b359fe1ada0dc78e75075d424ec849.woff2",
        "uri": "/api/library/fonts/font-b664a38e6b/files/0-59dd0d449d6c3a22dcfe5a471c698394a5b359fe1ada0dc78e75075d424ec849.woff2",
        "bytes": 43420,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2032-2033,U+203B,U+2103,U+2116,U+2160-2169,U+2190-2193,U+221A,U+221E,U+2220,U+2225,U+2229-222B,U+222E,U+2234-2235,U+2260-2261,U+2299,U+22A5,U+2460-2469,U+2474-247D,U+2500-2502,U+250C,U+2510,U+2514,U+2518,U+251C-251D,U+2524-2525,U+252C,U+2534,U+253C,U+253F,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3014-3015,U+3041-3093,U+30A1-30F6,U+3105-3129,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-b99429434c110a7a65208506d42640f7533bd5557edc3822d8a5edf4ac4ef6bc.woff2",
        "uri": "/api/library/fonts/font-b664a38e6b/files/1-b99429434c110a7a65208506d42640f7533bd5557edc3822d8a5edf4ac4ef6bc.woff2",
        "bytes": 709440,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6CE5"
      },
      {
        "name": "2-26fe4b2061c8a8f20baf192d61c586a3b1b92446e374ad958743eee9deb0f3cd.woff2",
        "uri": "/api/library/fonts/font-b664a38e6b/files/2-26fe4b2061c8a8f20baf192d61c586a3b1b92446e374ad958743eee9deb0f3cd.woff2",
        "bytes": 847236,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6CE8-9FA0"
      }
    ]
  },
  {
    "slug": "font-3741648d47",
    "excalidrawId": 10331,
    "name": "蒙纳繁古印",
    "family": "蒙纳繁古印",
    "category": "hand",
    "styles": [
      "Bold"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2194512,
    "preview": "/font-previews/font-3741648d47.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 893,
      "descender": -127,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\蒙纳繁古印.otf",
    "sourceSha256": "3741648d47a07d3fe67869172f7b7aa116575c2fa08c263e5c0fb260094d9088",
    "files": [
      {
        "name": "0-6aaca11971ac095be60987753a7568da0ea77c23381a56ad3ef6e963938ff6ec.woff2",
        "uri": "/api/library/fonts/font-3741648d47/files/0-6aaca11971ac095be60987753a7568da0ea77c23381a56ad3ef6e963938ff6ec.woff2",
        "bytes": 119948,
        "weight": "700",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2018-2019,U+201C-201D,U+2026,U+2032,U+203B,U+2103,U+2116,U+2160-2169,U+2190-2193,U+221A,U+221E,U+2220,U+2225,U+2229-222B,U+222E,U+2234-2235,U+2260-2261,U+22A5,U+2460-2469,U+2474-247D,U+2500,U+2502,U+250C,U+2510,U+2514,U+2518,U+251C,U+2524,U+252C,U+2534,U+253C,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3014-3015,U+3041-3093,U+30A1-30F6,U+3105-3129,U+FF01-FF3F,U+FF41-FF5D"
      },
      {
        "name": "1-923e20a8b4c6af9ea6d2c70718ac3b1e1712167cd80ba2f07aadf480ff3df4f7.woff2",
        "uri": "/api/library/fonts/font-3741648d47/files/1-923e20a8b4c6af9ea6d2c70718ac3b1e1712167cd80ba2f07aadf480ff3df4f7.woff2",
        "bytes": 2074564,
        "weight": "700",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-b7beef1ec8",
    "excalidrawId": 10332,
    "name": "蒙纳繁舒同",
    "family": "蒙纳繁舒同",
    "category": "hand",
    "styles": [
      "Medium"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2211088,
    "preview": "/font-previews/font-b7beef1ec8.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 893,
      "descender": -127,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\蒙纳繁舒同.OTF",
    "sourceSha256": "b7beef1ec8f74bf83512595116e0cadbac35cea59de89cec30b892dc803cd775",
    "files": [
      {
        "name": "0-c40c702ee38c279799fe6d73a84b386866e58b4ee323d91e9f43edf08d9ccb90.woff2",
        "uri": "/api/library/fonts/font-b7beef1ec8/files/0-c40c702ee38c279799fe6d73a84b386866e58b4ee323d91e9f43edf08d9ccb90.woff2",
        "bytes": 108368,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2018-2019,U+201C-201D,U+2026,U+2032,U+203B,U+2103,U+2116,U+2160-2169,U+2190-2193,U+221A,U+221E,U+2220,U+2225,U+2229-222B,U+222E,U+2234-2235,U+2260-2261,U+22A5,U+2460-2469,U+2474-247D,U+2500,U+2502,U+250C,U+2510,U+2514,U+2518,U+251C,U+2524,U+252C,U+2534,U+253C,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3014-3015,U+3041-3093,U+30A1-30F6,U+3105-3129,U+FF01-FF3F,U+FF41-FF5D"
      },
      {
        "name": "1-0990e306ac58a605b5c89240a03eff349b7a0a864f90e34efb4e12e5c12c2983.woff2",
        "uri": "/api/library/fonts/font-b7beef1ec8/files/1-0990e306ac58a605b5c89240a03eff349b7a0a864f90e34efb4e12e5c12c2983.woff2",
        "bytes": 2102720,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-445fede910",
    "excalidrawId": 10333,
    "name": "蒙纳隶书简",
    "family": "蒙纳隶书简",
    "category": "hand",
    "styles": [
      "Bold"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2035056,
    "preview": "/font-previews/font-445fede910.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 893,
      "descender": -127,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\蒙纳隶书简.OTF",
    "sourceSha256": "445fede910d61d9eea8e114d78de6e51aac5cf9bda8fcc89393ffcd303057b98",
    "files": [
      {
        "name": "0-7dc0f33ef0f07f86f067b658df9aa5dafbdbe446f401791341b5fa9c7a6d0ef5.woff2",
        "uri": "/api/library/fonts/font-445fede910/files/0-7dc0f33ef0f07f86f067b658df9aa5dafbdbe446f401791341b5fa9c7a6d0ef5.woff2",
        "bytes": 2035056,
        "weight": "700",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-f8d82cbdb6",
    "excalidrawId": 10334,
    "name": "蒙纳隶书繁",
    "family": "蒙纳隶书繁",
    "category": "hand",
    "styles": [
      "Bold"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1925792,
    "preview": "/font-previews/font-f8d82cbdb6.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 893,
      "descender": -127,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\蒙纳隶书繁.OTF",
    "sourceSha256": "f8d82cbdb6d42bf3faf0ff9836d8ae18c1228eb68c71b7be38b46fa92faedd1b",
    "files": [
      {
        "name": "0-76cd6a764939b9b53ed872d079d4b4190a0cfc9a5c294bf784d3352a511dac98.woff2",
        "uri": "/api/library/fonts/font-f8d82cbdb6/files/0-76cd6a764939b9b53ed872d079d4b4190a0cfc9a5c294bf784d3352a511dac98.woff2",
        "bytes": 96160,
        "weight": "700",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2018-2019,U+201C-201D,U+2026,U+2032,U+203B,U+2103,U+2116,U+2160-2169,U+2190-2193,U+221A,U+221E,U+2220,U+2225,U+2229-222B,U+222E,U+2234-2235,U+2260-2261,U+22A5,U+2460-2469,U+2474-247D,U+2500,U+2502,U+250C,U+2510,U+2514,U+2518,U+251C,U+2524,U+252C,U+2534,U+253C,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3014-3015,U+3041-3093,U+30A1-30F6,U+3105-3129,U+FF01-FF3F,U+FF41-FF5D"
      },
      {
        "name": "1-724d16fcfb08912d969bfda3025c4ca562c0f97026071943d7f8120b1d977c9c.woff2",
        "uri": "/api/library/fonts/font-f8d82cbdb6/files/1-724d16fcfb08912d969bfda3025c4ca562c0f97026071943d7f8120b1d977c9c.woff2",
        "bytes": 1829632,
        "weight": "700",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-226162d23c",
    "excalidrawId": 10335,
    "name": "蒙纳颜楷繁",
    "family": "蒙纳颜楷繁",
    "category": "hand",
    "styles": [
      "Bold"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1806476,
    "preview": "/font-previews/font-226162d23c.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 893,
      "descender": -127,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\蒙纳颜楷繁.OTF",
    "sourceSha256": "226162d23c982b85d65c03ba198098680c5c59d9bf9ae172708701eab41c7814",
    "files": [
      {
        "name": "0-f5c755eb5d2fa8b83794b8f3a0636e577af40c3eaa7510285229abf9d2b04497.woff2",
        "uri": "/api/library/fonts/font-226162d23c/files/0-f5c755eb5d2fa8b83794b8f3a0636e577af40c3eaa7510285229abf9d2b04497.woff2",
        "bytes": 1806476,
        "weight": "700",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-24541cd776",
    "excalidrawId": 10336,
    "name": "蔡云汉天真娃娃书法字体",
    "family": "蔡云汉天真娃娃书法字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3133432,
    "preview": "/font-previews/font-24541cd776.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 860,
      "descender": -219,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\蔡云汉天真娃娃书法字体.ttf",
    "sourceSha256": "24541cd776a3cbf62c5f755c66d5a5163c2e81a1b91c7a2d21d705d1b16c6bf3",
    "files": [
      {
        "name": "0-0286d9efd046d6a4ef7f4b723ce342d7edfac11903add6ec84bc8820f42fb05f.woff2",
        "uri": "/api/library/fonts/font-24541cd776/files/0-0286d9efd046d6a4ef7f4b723ce342d7edfac11903add6ec84bc8820f42fb05f.woff2",
        "bytes": 45612,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-0b7e80f40b91527565b8b2fc6f9bf9d67a2573d8ca57770de500d6f9f01e8c31.woff2",
        "uri": "/api/library/fonts/font-24541cd776/files/1-0b7e80f40b91527565b8b2fc6f9bf9d67a2573d8ca57770de500d6f9f01e8c31.woff2",
        "bytes": 3087820,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-e0657c14d9",
    "excalidrawId": 10337,
    "name": "钟齐蔡云汉毛笔行书",
    "family": "蔡云汉毛笔行书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4506992,
    "preview": "/font-previews/font-e0657c14d9.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 860,
      "descender": -289,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\钟齐蔡云汉毛笔行书.TTF",
    "sourceSha256": "e0657c14d99e2c6221eae12f5843d85e553b5fa2a6143995574972e2637b544c",
    "files": [
      {
        "name": "0-369f81c6d04433bddca93b06e42de398b31b77bd024a3292142d41dc85f504bb.woff2",
        "uri": "/api/library/fonts/font-e0657c14d9/files/0-369f81c6d04433bddca93b06e42de398b31b77bd024a3292142d41dc85f504bb.woff2",
        "bytes": 53396,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-4bef4970e461fc190f2b3d0527b0350c58fc2c59d9e85759817cb171ef6913cd.woff2",
        "uri": "/api/library/fonts/font-e0657c14d9/files/1-4bef4970e461fc190f2b3d0527b0350c58fc2c59d9e85759817cb171ef6913cd.woff2",
        "bytes": 4453596,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-379ac29c4d",
    "excalidrawId": 10338,
    "name": "蔡云汉清叶书法字体",
    "family": "蔡云汉清叶书法字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2632040,
    "preview": "/font-previews/font-379ac29c4d.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 860,
      "descender": -219,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\蔡云汉清叶书法字体.TTF",
    "sourceSha256": "379ac29c4df8308645d309cb9a2e13f02348e73200fbb71e285532f51cb7efa1",
    "files": [
      {
        "name": "0-703737909a4d20d2a9ace5e22201bab2f923118b98f9b260caf3aeeb217676c3.woff2",
        "uri": "/api/library/fonts/font-379ac29c4d/files/0-703737909a4d20d2a9ace5e22201bab2f923118b98f9b260caf3aeeb217676c3.woff2",
        "bytes": 45612,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-bffa9e40a6750f4ad6eebf6190045ec02a4427b7a6deac8b600bf234820d4d49.woff2",
        "uri": "/api/library/fonts/font-379ac29c4d/files/1-bffa9e40a6750f4ad6eebf6190045ec02a4427b7a6deac8b600bf234820d4d49.woff2",
        "bytes": 2586428,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-0469cf41da",
    "excalidrawId": 10339,
    "name": "蔡云汉清悠书法字体",
    "family": "蔡云汉清悠书法字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3383844,
    "preview": "/font-previews/font-0469cf41da.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 860,
      "descender": -289,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\蔡云汉清悠书法字体.TTF",
    "sourceSha256": "0469cf41daf50cfaaccf9ecda938cd9dd3dc86771e81ff6418b6420f57efb1f4",
    "files": [
      {
        "name": "0-2ceb48298f63126a2fbbcf1e06495ef67643ebb9413823a653212d3091c5c9c1.woff2",
        "uri": "/api/library/fonts/font-0469cf41da/files/0-2ceb48298f63126a2fbbcf1e06495ef67643ebb9413823a653212d3091c5c9c1.woff2",
        "bytes": 53400,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-5f27306154a0f5ec714d06934e0746a357ef3c7003575f744995be81493e0834.woff2",
        "uri": "/api/library/fonts/font-0469cf41da/files/1-5f27306154a0f5ec714d06934e0746a357ef3c7003575f744995be81493e0834.woff2",
        "bytes": 3330444,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-9e3bc2375f",
    "excalidrawId": 10340,
    "name": "蔡云汉简体行书书法字体",
    "family": "蔡云汉简体行书书法字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3735456,
    "preview": "/font-previews/font-9e3bc2375f.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 860,
      "descender": -289,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\蔡云汉简体行书书法字体.TTF",
    "sourceSha256": "9e3bc2375f0c1119f809069723e1f4457303278d3bd431f0711d62278dc2902f",
    "files": [
      {
        "name": "0-76f119289f9af769499f2d409857f2f93b96dfe62c22cae48a5b73d444e729c5.woff2",
        "uri": "/api/library/fonts/font-9e3bc2375f/files/0-76f119289f9af769499f2d409857f2f93b96dfe62c22cae48a5b73d444e729c5.woff2",
        "bytes": 53408,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-d32ae7111ee820575d6b77b4e652c63d17639b1e2f882753eb6264b1cbb5157a.woff2",
        "uri": "/api/library/fonts/font-9e3bc2375f/files/1-d32ae7111ee820575d6b77b4e652c63d17639b1e2f882753eb6264b1cbb5157a.woff2",
        "bytes": 3682048,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-55cb8bb33c",
    "excalidrawId": 10341,
    "name": "蝉羽胡杨体",
    "family": "蝉羽胡杨体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5608716,
    "preview": "/font-previews/font-55cb8bb33c.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 819,
      "descender": -204,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\蝉羽胡杨体.ttf",
    "sourceSha256": "55cb8bb33c012f9004e4f24da69d2aa9708ec8b7b094aa858dd63ed40dbe0acb",
    "files": [
      {
        "name": "0-65399846b41e3c7e55b0b56235b73ca4d68e40a03fa86e5622413414f4de35b5.woff2",
        "uri": "/api/library/fonts/font-55cb8bb33c/files/0-65399846b41e3c7e55b0b56235b73ca4d68e40a03fa86e5622413414f4de35b5.woff2",
        "bytes": 92400,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-8fff9484a94cad2b5606bdaad127607f60387dc966e331a8a3c08051e92a647b.woff2",
        "uri": "/api/library/fonts/font-55cb8bb33c/files/1-8fff9484a94cad2b5606bdaad127607f60387dc966e331a8a3c08051e92a647b.woff2",
        "bytes": 2797752,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-085e579ffa369163410f07ae51de9743fd35728d5947e1ced36ed1e4210f6af5.woff2",
        "uri": "/api/library/fonts/font-55cb8bb33c/files/2-085e579ffa369163410f07ae51de9743fd35728d5947e1ced36ed1e4210f6af5.woff2",
        "bytes": 2718564,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-19f20079e7",
    "excalidrawId": 10342,
    "name": "衡山毛筆草書",
    "family": "衡山毛筆草書",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1533956,
    "preview": "/font-previews/font-19f20079e7.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\衡山毛筆草書.TTF",
    "sourceSha256": "19f20079e7ba99870405c9a87ec0c2012d0e38f8475d76d8604424e718dc6325",
    "files": [
      {
        "name": "0-fa122dcb75e96e4af61ba5c5d5d748d01e4fdd8a46437d14a756b3c46f5b79ae.woff2",
        "uri": "/api/library/fonts/font-19f20079e7/files/0-fa122dcb75e96e4af61ba5c5d5d748d01e4fdd8a46437d14a756b3c46f5b79ae.woff2",
        "bytes": 74972,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2015,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+30FB,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-746f7beac0ed83e5e22531e9eeb700af5836c64ba2994114dd58ed3339fa9e5f.woff2",
        "uri": "/api/library/fonts/font-19f20079e7/files/1-746f7beac0ed83e5e22531e9eeb700af5836c64ba2994114dd58ed3339fa9e5f.woff2",
        "bytes": 1458984,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-9368f107fe",
    "excalidrawId": 10343,
    "name": "谭体",
    "family": "谭体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2338164,
    "preview": "/font-previews/font-9368f107fe.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 221,
      "descender": -57,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\谭体.ttf",
    "sourceSha256": "9368f107fe240737a464868799aaedc46137f2b1c5b607c9600d4b6affa0d5bc",
    "files": [
      {
        "name": "0-2fafa3e10d3fecfabd16e8563d50bae32a58ff0c8fa877d1f07bc94a99c6b8ae.woff2",
        "uri": "/api/library/fonts/font-9368f107fe/files/0-2fafa3e10d3fecfabd16e8563d50bae32a58ff0c8fa877d1f07bc94a99c6b8ae.woff2",
        "bytes": 56508,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-1cbf305160526bf0de3b57705147a1cba5ede339b7f7bb02ed264d28650ba6b7.woff2",
        "uri": "/api/library/fonts/font-9368f107fe/files/1-1cbf305160526bf0de3b57705147a1cba5ede339b7f7bb02ed264d28650ba6b7.woff2",
        "bytes": 755492,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-98b06539b1fa52039f5a49b879f07634b77f57a779a7d4cd6d785d81513eb4e8.woff2",
        "uri": "/api/library/fonts/font-9368f107fe/files/2-98b06539b1fa52039f5a49b879f07634b77f57a779a7d4cd6d785d81513eb4e8.woff2",
        "bytes": 727248,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-f7b7b1b3581061527f81d4aea018aed1e221ff224eb09faa1af4a00526d7ee30.woff2",
        "uri": "/api/library/fonts/font-9368f107fe/files/3-f7b7b1b3581061527f81d4aea018aed1e221ff224eb09faa1af4a00526d7ee30.woff2",
        "bytes": 798916,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-77644998fe",
    "excalidrawId": 10344,
    "name": "赵孟頫楷书",
    "family": "赵孟頫楷书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1072760,
    "preview": "/font-previews/font-77644998fe.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\赵孟頫楷书.TTF",
    "sourceSha256": "77644998fe9f316d246018be095e7542e7dd7d074a1034cffde015be27c5c30e",
    "files": [
      {
        "name": "0-177c3e044240c7b137fdac95ca0a57f9d332d018baa618b89fed310df23375f4.woff2",
        "uri": "/api/library/fonts/font-77644998fe/files/0-177c3e044240c7b137fdac95ca0a57f9d332d018baa618b89fed310df23375f4.woff2",
        "bytes": 1072760,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-1c845d5a46",
    "excalidrawId": 10345,
    "name": "蹂躏太行",
    "family": "蹂躏太行",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1457196,
    "preview": "/font-previews/font-1c845d5a46.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\蹂躏太行.ttf",
    "sourceSha256": "1c845d5a46a74085475e6ce107690f44fb90a6ef423c08f3709862f00bfe14b9",
    "files": [
      {
        "name": "0-5fe1a71616b49d43f7ebb3e7a69a35837a573f8ca7b4b0150c2e15895b2d6a10.woff2",
        "uri": "/api/library/fonts/font-1c845d5a46/files/0-5fe1a71616b49d43f7ebb3e7a69a35837a573f8ca7b4b0150c2e15895b2d6a10.woff2",
        "bytes": 1457196,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-1ffa68f8b4",
    "excalidrawId": 10346,
    "name": "迷你简柏青",
    "family": "迷你简柏青",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3000040,
    "preview": "/font-previews/font-1ffa68f8b4.webp",
    "metrics": {
      "unitsPerEm": 512,
      "ascender": 409,
      "descender": -102,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\迷你简柏青.ttf",
    "sourceSha256": "1ffa68f8b4a505081b4e15fbc6453b4a303a30b7e673b8afdef64f57c6d57b6f",
    "files": [
      {
        "name": "0-9bc2589abcc99c76a46e8036195e2d4841a56c52bbbea315c445b12f9ed929b0.woff2",
        "uri": "/api/library/fonts/font-1ffa68f8b4/files/0-9bc2589abcc99c76a46e8036195e2d4841a56c52bbbea315c445b12f9ed929b0.woff2",
        "bytes": 86472,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-294f9d6f28c07a58c9626cfcc88b7ea38b65185f25e5961cde87afb4b35bcbee.woff2",
        "uri": "/api/library/fonts/font-1ffa68f8b4/files/1-294f9d6f28c07a58c9626cfcc88b7ea38b65185f25e5961cde87afb4b35bcbee.woff2",
        "bytes": 2913568,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-f2ffff22ea",
    "excalidrawId": 10347,
    "name": "迷你繁赵楷",
    "family": "迷你繁赵楷",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1072760,
    "preview": "/font-previews/font-f2ffff22ea.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\迷你繁赵楷.ttf",
    "sourceSha256": "f2ffff22ea1802e2ba814f9a60f71746ad67ed382a29881073be5e72803c296c",
    "files": [
      {
        "name": "0-b9b990fc7c6cda2f176bff106e2b9a09bd4aa6c0c2fa2895374ec527b8925ec7.woff2",
        "uri": "/api/library/fonts/font-f2ffff22ea/files/0-b9b990fc7c6cda2f176bff106e2b9a09bd4aa6c0c2fa2895374ec527b8925ec7.woff2",
        "bytes": 1072760,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-19550f5a38",
    "excalidrawId": 10348,
    "name": "造字工坊默语体",
    "family": "造字工坊默语体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1705788,
    "preview": "/font-previews/font-19550f5a38.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\造字工坊默语体.ttf",
    "sourceSha256": "19550f5a38286a0b1b9d8efecc12f3782210c7c7552eabab7580309ede7e77a5",
    "files": [
      {
        "name": "0-a6a49b907c1c32367944321f384a7a30cd5c9aaae72f1eae419361ea80b047ee.woff2",
        "uri": "/api/library/fonts/font-19550f5a38/files/0-a6a49b907c1c32367944321f384a7a30cd5c9aaae72f1eae419361ea80b047ee.woff2",
        "bytes": 12676,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00B0,U+00B7,U+2014,U+2018-2019,U+201C-201D,U+2026,U+3000-3002,U+3005,U+3008-3011,U+3016-3017,U+306E,U+30FB,U+FF01,U+FF04,U+FF08-FF09,U+FF0C,U+FF1A-FF1B,U+FF1F,U+FFE5"
      },
      {
        "name": "1-223fa089b9299133dbdeec77e131c9739d854682913806f0693e894514ccfde1.woff2",
        "uri": "/api/library/fonts/font-19550f5a38/files/1-223fa089b9299133dbdeec77e131c9739d854682913806f0693e894514ccfde1.woff2",
        "bytes": 1693112,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-16a4390d57",
    "excalidrawId": 10349,
    "name": "邯郸-刘书锋太极体",
    "family": "邯郸-刘书锋太极体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1818532,
    "preview": "/font-previews/font-16a4390d57.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\邯郸-刘书锋太极体.TTF",
    "sourceSha256": "16a4390d575f92795ae32bf5a4d7f443d47443a8bb15e021a4bc504a334d2976",
    "files": [
      {
        "name": "0-f112508310cb10d082d51a32400975f2b7fbd825932cd1e9522a46eaa5abb4a7.woff2",
        "uri": "/api/library/fonts/font-16a4390d57/files/0-f112508310cb10d082d51a32400975f2b7fbd825932cd1e9522a46eaa5abb4a7.woff2",
        "bytes": 1818532,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-f2154a5934",
    "excalidrawId": 10350,
    "name": "邯郸-韩鹏毛遂体",
    "family": "邯郸-韩鹏毛遂体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1371440,
    "preview": "/font-previews/font-f2154a5934.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\邯郸-韩鹏毛遂体.TTF",
    "sourceSha256": "f2154a59341210263a5a4d8e2581e014778df6d63c75f58ad97e014d5d4d8e64",
    "files": [
      {
        "name": "0-499a422d1fc930a7aed452a520a5c67ef4f87687e18020156c2c365249107525.woff2",
        "uri": "/api/library/fonts/font-f2154a5934/files/0-499a422d1fc930a7aed452a520a5c67ef4f87687e18020156c2c365249107525.woff2",
        "bytes": 1371440,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-7dc0f0a073",
    "excalidrawId": 10351,
    "name": "金梅新书法国际码",
    "family": "金梅新书法国际码",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1081444,
    "preview": "/font-previews/font-7dc0f0a073.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 210,
      "descender": -46,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\金梅新书法国际码.ttf",
    "sourceSha256": "7dc0f0a073092a94f6253cb7d954ca5b5f79bda1b7281019791b7118e1034d01",
    "files": [
      {
        "name": "0-3eedf22840f9098d195dae5aad0c707f8c35c5c3fee3b111ded9e6e5145b167d.woff2",
        "uri": "/api/library/fonts/font-7dc0f0a073/files/0-3eedf22840f9098d195dae5aad0c707f8c35c5c3fee3b111ded9e6e5145b167d.woff2",
        "bytes": 1081444,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-12a81854a0",
    "excalidrawId": 10352,
    "name": "金梅新毛行国际码",
    "family": "金梅新毛行国际码",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1141528,
    "preview": "/font-previews/font-12a81854a0.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 210,
      "descender": -46,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\金梅新毛行国际码.ttf",
    "sourceSha256": "12a81854a0c3568559ffa3f15e79cfae1761a51b4c8c716e5b48262dbc22a707",
    "files": [
      {
        "name": "0-923149874ddb61d60a15ea9ca7dc8b1ea9bc6f4cd602d5442ec3447061cd60c2.woff2",
        "uri": "/api/library/fonts/font-12a81854a0/files/0-923149874ddb61d60a15ea9ca7dc8b1ea9bc6f4cd602d5442ec3447061cd60c2.woff2",
        "bytes": 1141528,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-3659734161",
    "excalidrawId": 10353,
    "name": "金梅新毛隶国际码",
    "family": "金梅新毛隶国际码",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1079276,
    "preview": "/font-previews/font-3659734161.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 210,
      "descender": -46,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\金梅新毛隶国际码.ttf",
    "sourceSha256": "3659734161854b1767f337c792ae374e029cddcf23796f846fd956393e488fbf",
    "files": [
      {
        "name": "0-e8a599f98a98bdd51cb7a153c40343848a87f8ac15faf0183a985b2305c39fb1.woff2",
        "uri": "/api/library/fonts/font-3659734161/files/0-e8a599f98a98bdd51cb7a153c40343848a87f8ac15faf0183a985b2305c39fb1.woff2",
        "bytes": 1079276,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-9231bb0151",
    "excalidrawId": 10354,
    "name": "金梅碑楷九宮實心",
    "family": "金梅碑楷九宮實心",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1165056,
    "preview": "/font-previews/font-9231bb0151.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 210,
      "descender": -46,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\金梅碑楷九宮實心.TTF",
    "sourceSha256": "9231bb01516b91e054ca9af18d1c436bc2e26dc1d35a7dc921c345851e5ba8f3",
    "files": [
      {
        "name": "0-65e7c283d725fdf99c12576d8dd80a2bb8ccdd274b7b1acff1f338e490efcc2b.woff2",
        "uri": "/api/library/fonts/font-9231bb0151/files/0-65e7c283d725fdf99c12576d8dd80a2bb8ccdd274b7b1acff1f338e490efcc2b.woff2",
        "bytes": 1165056,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-5cacd40931",
    "excalidrawId": 10355,
    "name": "钟齐志莽行书",
    "family": "钟齐志莽行书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2386180,
    "preview": "/font-previews/font-5cacd40931.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 872,
      "descender": -224,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\钟齐志莽行书.TTF",
    "sourceSha256": "5cacd409314ca9a88b80e3e65483c77cd39b0835d554c327001b5a9d32f6554b",
    "files": [
      {
        "name": "0-cb8c7eb4063e1094c14d81c1fbc4dc75e82fa9408ba5fd79c6e8a473ae1e5a99.woff2",
        "uri": "/api/library/fonts/font-5cacd40931/files/0-cb8c7eb4063e1094c14d81c1fbc4dc75e82fa9408ba5fd79c6e8a473ae1e5a99.woff2",
        "bytes": 2386180,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-eefdcbea59",
    "excalidrawId": 10356,
    "name": "钟齐李洤标准草书符号",
    "family": "钟齐李洤标准草书符号",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2285180,
    "preview": "/font-previews/font-eefdcbea59.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 860,
      "descender": -289,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\钟齐李洤标准草书符号.TTF",
    "sourceSha256": "eefdcbea591a4e8a419d8e62bb7bd2eaf3265cb3f4111da998f9732d29e7aa5a",
    "files": [
      {
        "name": "0-0db5644d0db267347da7d6b19c71ab6a26fc26f6325bab5a33b8eb1809ffce28.woff2",
        "uri": "/api/library/fonts/font-eefdcbea59/files/0-0db5644d0db267347da7d6b19c71ab6a26fc26f6325bab5a33b8eb1809ffce28.woff2",
        "bytes": 2285180,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-4b60cc9892",
    "excalidrawId": 10357,
    "name": "钟齐段宁行书",
    "family": "钟齐段宁行书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3444560,
    "preview": "/font-previews/font-4b60cc9892.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 800,
      "descender": -289,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\钟齐段宁行书.TTF",
    "sourceSha256": "4b60cc989254a221d7c1bfb112e43016c985624d3ac8292a9df316266cb2aca0",
    "files": [
      {
        "name": "0-1b691344282a0c4fdc026bcd60a9324dfc742d5219091db859173506ede077f1.woff2",
        "uri": "/api/library/fonts/font-4b60cc9892/files/0-1b691344282a0c4fdc026bcd60a9324dfc742d5219091db859173506ede077f1.woff2",
        "bytes": 61192,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-70bc3e78a3f3441d340feb20f43e8f0d7e12b88c08292cb51012e131f1c9a074.woff2",
        "uri": "/api/library/fonts/font-4b60cc9892/files/1-70bc3e78a3f3441d340feb20f43e8f0d7e12b88c08292cb51012e131f1c9a074.woff2",
        "bytes": 3383368,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-f01fb9f35c",
    "excalidrawId": 10358,
    "name": "钟齐流江毛笔草体",
    "family": "钟齐流江毛笔草体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2235972,
    "preview": "/font-previews/font-f01fb9f35c.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 221,
      "descender": -54,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\钟齐流江毛笔草体.TTF",
    "sourceSha256": "f01fb9f35c2b1bddd9bda6037cf696dc86a9dad5ddfb52c19c4ff7fcee0c437f",
    "files": [
      {
        "name": "0-d71b4248d717ef6aa76e14978715cb5aff92ab2c59196a7a730d033ca3f3fd86.woff2",
        "uri": "/api/library/fonts/font-f01fb9f35c/files/0-d71b4248d717ef6aa76e14978715cb5aff92ab2c59196a7a730d033ca3f3fd86.woff2",
        "bytes": 2235972,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-7a233a1056",
    "excalidrawId": 10359,
    "name": "钟齐流江毛草 商用",
    "family": "钟齐流江毛草 商用",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2448996,
    "preview": "/font-previews/font-7a233a1056.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\钟齐流江毛草 商用.ttf",
    "sourceSha256": "7a233a1056ec1e0294517419cd3d01d8e3895d61ea2c1052fdd715e38731f022",
    "files": [
      {
        "name": "0-10922c92abd0509e5477d65e241e9122997ecf6b403780401a9b02052b8e9e6b.woff2",
        "uri": "/api/library/fonts/font-7a233a1056/files/0-10922c92abd0509e5477d65e241e9122997ecf6b403780401a9b02052b8e9e6b.woff2",
        "bytes": 2448996,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-ea553a9fd8",
    "excalidrawId": 10360,
    "name": "钟齐王庆华毛笔简体",
    "family": "钟齐王庆华毛笔简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2783300,
    "preview": "/font-previews/font-ea553a9fd8.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\钟齐王庆华毛笔简体.TTF",
    "sourceSha256": "ea553a9fd8a37e2196a7d4e33f92041a1063b1b21781d1146d205740b8cce31d",
    "files": [
      {
        "name": "0-1be1e7b130edac615146e38974a0bde05e283d244fb351d1e96ced8109b354ee.woff2",
        "uri": "/api/library/fonts/font-ea553a9fd8/files/0-1be1e7b130edac615146e38974a0bde05e283d244fb351d1e96ced8109b354ee.woff2",
        "bytes": 51920,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+30FB,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-9862f9aa95bc04835d7ac84a3ada9c52a015e001ac1ea4dc5ac2890e13977bfc.woff2",
        "uri": "/api/library/fonts/font-ea553a9fd8/files/1-9862f9aa95bc04835d7ac84a3ada9c52a015e001ac1ea4dc5ac2890e13977bfc.woff2",
        "bytes": 2731380,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-b55746fb4a",
    "excalidrawId": 10361,
    "name": "钟齐翰墨毛笔",
    "family": "钟齐翰墨毛笔",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2783448,
    "preview": "/font-previews/font-b55746fb4a.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\钟齐翰墨毛笔.TTF",
    "sourceSha256": "b55746fb4acc3246f9a505a04fbaa98b655b96979c1b6d0cc86caef190451fc5",
    "files": [
      {
        "name": "0-bed33ae54779371a7df4c6871635b66280b48e48155a7b85315b2911cb46e659.woff2",
        "uri": "/api/library/fonts/font-b55746fb4a/files/0-bed33ae54779371a7df4c6871635b66280b48e48155a7b85315b2911cb46e659.woff2",
        "bytes": 51832,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+30FB,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-0a344a0727a9671182fdb41566857a60717fe4eaa407fc78ccca6c70811d169c.woff2",
        "uri": "/api/library/fonts/font-b55746fb4a/files/1-0a344a0727a9671182fdb41566857a60717fe4eaa407fc78ccca6c70811d169c.woff2",
        "bytes": 2731616,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-572a6ea36a",
    "excalidrawId": 10362,
    "name": "锐字云字库行草体",
    "family": "锐字云字库行草体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2577952,
    "preview": "/font-previews/font-572a6ea36a.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -284,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\锐字云字库行草体.TTF",
    "sourceSha256": "572a6ea36a2f52287180f85cfb285526106013779ff49cccea342b3c09cdd50b",
    "files": [
      {
        "name": "0-0253b17b76c65eebcee5819ee721f0cf03d87350b55c50a703f93b28f8bee16a.woff2",
        "uri": "/api/library/fonts/font-572a6ea36a/files/0-0253b17b76c65eebcee5819ee721f0cf03d87350b55c50a703f93b28f8bee16a.woff2",
        "bytes": 63084,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-998b513c4bada77975112dce3eee47d637f5ab7af22d91411a878188001a1824.woff2",
        "uri": "/api/library/fonts/font-572a6ea36a/files/1-998b513c4bada77975112dce3eee47d637f5ab7af22d91411a878188001a1824.woff2",
        "bytes": 2514868,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-66977867b1",
    "excalidrawId": 10363,
    "name": "陆柬之行书字体",
    "family": "陆柬之行书字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 688344,
    "preview": "/font-previews/font-66977867b1.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\陆柬之行书字体.ttf",
    "sourceSha256": "66977867b13dc3e432ef8ca49571e4e2f33b1ceb47b9082596fca0c596751efb",
    "files": [
      {
        "name": "0-4425961eef950329c10d14df9fc17d8b9c41ea84fae0a0bccd0419d572ef7cd8.woff2",
        "uri": "/api/library/fonts/font-66977867b1/files/0-4425961eef950329c10d14df9fc17d8b9c41ea84fae0a0bccd0419d572ef7cd8.woff2",
        "bytes": 688344,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-11b48da534",
    "excalidrawId": 10364,
    "name": "陈继世古韵简体",
    "family": "陈继世古韵简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2384840,
    "preview": "/font-previews/font-11b48da534.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 226,
      "descender": -63,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\陈继世古韵简体.TTF",
    "sourceSha256": "11b48da534c5a823f72301be617a124ef83e3b8bc13a2f84f40344c2cce48434",
    "files": [
      {
        "name": "0-855c27aab4ed1c58109743afa4207aca73cc620c844a118b32b435d2031cbc4b.woff2",
        "uri": "/api/library/fonts/font-11b48da534/files/0-855c27aab4ed1c58109743afa4207aca73cc620c844a118b32b435d2031cbc4b.woff2",
        "bytes": 2384840,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-afc04d2377",
    "excalidrawId": 10365,
    "name": "陈继世行楷简体",
    "family": "陈继世行楷简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1643368,
    "preview": "/font-previews/font-afc04d2377.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 226,
      "descender": -63,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\陈继世行楷简体.ttf",
    "sourceSha256": "afc04d23770edb9243a46877287e2355e54e8846a6382858a3b929d53a289d61",
    "files": [
      {
        "name": "0-88a8186a350bb2ab1765a1434575467e511ae48af13755ddb808d9ab29abe02c.woff2",
        "uri": "/api/library/fonts/font-afc04d2377/files/0-88a8186a350bb2ab1765a1434575467e511ae48af13755ddb808d9ab29abe02c.woff2",
        "bytes": 1643368,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-7511c13780",
    "excalidrawId": 10366,
    "name": "陌默山魂手迹",
    "family": "陌默山魂手迹",
    "category": "hand",
    "styles": [
      "Medium"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5004200,
    "preview": "/font-previews/font-7511c13780.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 800,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\陌默山魂手迹.ttf",
    "sourceSha256": "7511c13780f57e2eb51339acefc1f1ac5b32233fa7d6077a5218a9fc8a7b3b1e",
    "files": [
      {
        "name": "0-f0ea22bf4382a1e6434005c6436725d725ab1cb5e54f94b7a14ce7a16edd3ac4.woff2",
        "uri": "/api/library/fonts/font-7511c13780/files/0-f0ea22bf4382a1e6434005c6436725d725ab1cb5e54f94b7a14ce7a16edd3ac4.woff2",
        "bytes": 94304,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2015,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+30FB,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-d84c8626b32277f1e4a579b0dd408c3971f7d496ff0311e6e2993cca9e463349.woff2",
        "uri": "/api/library/fonts/font-7511c13780/files/1-d84c8626b32277f1e4a579b0dd408c3971f7d496ff0311e6e2993cca9e463349.woff2",
        "bytes": 4909896,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "cliffpro",
    "excalidrawId": 10367,
    "name": "風涯毛筆字CliffPro",
    "family": "風涯毛筆字CliffPro",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6837940,
    "preview": "/font-previews/cliffpro.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\風涯毛筆字CliffPro.ttf",
    "sourceSha256": "afd5f533bb16a0fa0d4f547e463db945490cf6cf8115278823807f224679cd0d",
    "files": [
      {
        "name": "0-5b2427231cb79db9fd1745f13bf226c741dc263a27b6cbb048bfa57b2e1ee83a.woff2",
        "uri": "/api/library/fonts/cliffpro/files/0-5b2427231cb79db9fd1745f13bf226c741dc263a27b6cbb048bfa57b2e1ee83a.woff2",
        "bytes": 584128,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2015,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+30FB,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-a59b08bc8ac462be4484ac4b30182ec3cab12ec2871008de2999637c1c9aae5a.woff2",
        "uri": "/api/library/fonts/cliffpro/files/1-a59b08bc8ac462be4484ac4b30182ec3cab12ec2871008de2999637c1c9aae5a.woff2",
        "bytes": 1186312,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-59BE"
      },
      {
        "name": "2-4bea61c7ef50b45a29c30ff47d76ab04110144f840240649d7ced03b58567697.woff2",
        "uri": "/api/library/fonts/cliffpro/files/2-4bea61c7ef50b45a29c30ff47d76ab04110144f840240649d7ced03b58567697.woff2",
        "bytes": 1313864,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+59C6-6635"
      },
      {
        "name": "3-17879be3b01bd20e01ca4d9b28b53ef966f593f831c9e410853be9143d60139a.woff2",
        "uri": "/api/library/fonts/cliffpro/files/3-17879be3b01bd20e01ca4d9b28b53ef966f593f831c9e410853be9143d60139a.woff2",
        "bytes": 1223484,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6636-7511"
      },
      {
        "name": "4-cdbe9c8489b7e33c916297f11858c699ae3c12ca1f83348c37612ac2d735fcaa.woff2",
        "uri": "/api/library/fonts/cliffpro/files/4-cdbe9c8489b7e33c916297f11858c699ae3c12ca1f83348c37612ac2d735fcaa.woff2",
        "bytes": 1232224,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7513-83A9"
      },
      {
        "name": "5-61e64d3f445795238ac30ea5d5ed715530f904cfe42e49f0036e2f2cdd5b17a9.woff2",
        "uri": "/api/library/fonts/cliffpro/files/5-61e64d3f445795238ac30ea5d5ed715530f904cfe42e49f0036e2f2cdd5b17a9.woff2",
        "bytes": 1297928,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+83AA-9FA0"
      }
    ]
  },
  {
    "slug": "font-fa87b8df2f",
    "excalidrawId": 10368,
    "name": "風雲",
    "family": "風雲",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 714768,
    "preview": "/font-previews/font-fa87b8df2f.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2048,
      "descender": -246,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\風雲.ttf",
    "sourceSha256": "fa87b8df2f0740839bc75dbe54ef7e86dfb4851d9c0f1db801bec05b0fcd406a",
    "files": [
      {
        "name": "0-f2e5cbe2171bcb73080a34abbcfe909960c799e1fdfa4b56fe16df1ee2855ec7.woff2",
        "uri": "/api/library/fonts/font-fa87b8df2f/files/0-f2e5cbe2171bcb73080a34abbcfe909960c799e1fdfa4b56fe16df1ee2855ec7.woff2",
        "bytes": 714768,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-7b80709268",
    "excalidrawId": 10369,
    "name": "魚石行書",
    "family": "魚石行書",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 986796,
    "preview": "/font-previews/font-7b80709268.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\魚石行書.TTF",
    "sourceSha256": "7b80709268078f46d1327260ff12cb033a02c933685f7ef56464b69eeb7fb86d",
    "files": [
      {
        "name": "0-6384373a1523791b4928df88160504a2e7f5e1a32b49b28519eb20f529caa1ad.woff2",
        "uri": "/api/library/fonts/font-7b80709268/files/0-6384373a1523791b4928df88160504a2e7f5e1a32b49b28519eb20f529caa1ad.woff2",
        "bytes": 986796,
        "weight": "5",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-30a8a25748",
    "excalidrawId": 10370,
    "name": "鸿雷板书简体-商用",
    "family": "鸿雷板书简体-商用",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4138900,
    "preview": "/font-previews/font-30a8a25748.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\鸿雷板书简体-商用.ttf",
    "sourceSha256": "30a8a257480dbe55fd872722fb6ec52a7939ea0d34ddfcedbdf3595430d62d6b",
    "files": [
      {
        "name": "0-10ea04d5299ab9ac8a9ba205a1c7b4d35b275222c6c3458a1333f2cfe10d03c3.woff2",
        "uri": "/api/library/fonts/font-30a8a25748/files/0-10ea04d5299ab9ac8a9ba205a1c7b4d35b275222c6c3458a1333f2cfe10d03c3.woff2",
        "bytes": 13924,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-002B,U+002F-007E,U+2014,U+201C-201D,U+3000-3003,U+3008-3011,U+3013-3017,U+FF01-FF0F,U+FF1A-FF20,U+FF3B-FF40,U+FF5B-FF5E"
      },
      {
        "name": "1-d56ae95e86789e1c9dca75500e111a580c56715b7fead1c78b674b9ee8fdf250.woff2",
        "uri": "/api/library/fonts/font-30a8a25748/files/1-d56ae95e86789e1c9dca75500e111a580c56715b7fead1c78b674b9ee8fdf250.woff2",
        "bytes": 2018328,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-68eb228f5e9437c81c93e24b412355efc0c8f51d24d6fd1079fddf8dd89f1f11.woff2",
        "uri": "/api/library/fonts/font-30a8a25748/files/2-68eb228f5e9437c81c93e24b412355efc0c8f51d24d6fd1079fddf8dd89f1f11.woff2",
        "bytes": 2106648,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-1d59e3c1e6",
    "excalidrawId": 10371,
    "name": "黄庭坚书法字体",
    "family": "黄庭坚书法字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3777188,
    "preview": "/font-previews/font-1d59e3c1e6.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 820,
      "descender": -204,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\黄庭坚书法字体.TTF",
    "sourceSha256": "1d59e3c1e6b262fcca63dd8f277d3437734e8ee22b5d3f24dcfeee5bdfbbcdfb",
    "files": [
      {
        "name": "0-b3d31f57c2e49f9f871996409827e13bd74c4b40e64cc797666f178077bf38be.woff2",
        "uri": "/api/library/fonts/font-1d59e3c1e6/files/0-b3d31f57c2e49f9f871996409827e13bd74c4b40e64cc797666f178077bf38be.woff2",
        "bytes": 53784,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3"
      },
      {
        "name": "1-aec81bfbcef844552efdceb521d9bf55b1af61957fdd1bf52c8babbbfccc4062.woff2",
        "uri": "/api/library/fonts/font-1d59e3c1e6/files/1-aec81bfbcef844552efdceb521d9bf55b1af61957fdd1bf52c8babbbfccc4062.woff2",
        "bytes": 3723404,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-dfa8165329",
    "excalidrawId": 10372,
    "name": "黎凡草书简",
    "family": "黎凡草书简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3704568,
    "preview": "/font-previews/font-dfa8165329.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\黎凡草书简.ttf",
    "sourceSha256": "dfa8165329a482ab961ce73cdac0baab31d38250fb941f7cf82723569017e505",
    "files": [
      {
        "name": "0-0dea19ee53e2502875f20ca7fb00f6e307249e055667d3e3539f9e51d477a1a1.woff2",
        "uri": "/api/library/fonts/font-dfa8165329/files/0-0dea19ee53e2502875f20ca7fb00f6e307249e055667d3e3539f9e51d477a1a1.woff2",
        "bytes": 85928,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-5016ce18993fb0733daa73fc912911a2dca386fa68e8700da543f6db8e1cb363.woff2",
        "uri": "/api/library/fonts/font-dfa8165329/files/1-5016ce18993fb0733daa73fc912911a2dca386fa68e8700da543f6db8e1cb363.woff2",
        "bytes": 3618640,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-9ce9bada6c",
    "excalidrawId": 10373,
    "name": "黎凡草书繁",
    "family": "黎凡草书繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3732252,
    "preview": "/font-previews/font-9ce9bada6c.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1638,
      "descender": -409,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\黎凡草书繁.ttf",
    "sourceSha256": "9ce9bada6c412a5f197755ca706ab84ab88156d8c6b25f57ba64a433599ee234",
    "files": [
      {
        "name": "0-1009d8485646d209db80acbe35147afbbec7f817604d70f377260a3f92eb41f6.woff2",
        "uri": "/api/library/fonts/font-9ce9bada6c/files/0-1009d8485646d209db80acbe35147afbbec7f817604d70f377260a3f92eb41f6.woff2",
        "bytes": 85928,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-ae19f5639d86c63a1d886f148f5ea6c1e0dfa7b9ad94ae4fbcc4af6c9691a7a3.woff2",
        "uri": "/api/library/fonts/font-9ce9bada6c/files/1-ae19f5639d86c63a1d886f148f5ea6c1e0dfa7b9ad94ae4fbcc4af6c9691a7a3.woff2",
        "bytes": 3646324,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-994974b0c0",
    "excalidrawId": 10374,
    "name": "默陌狂飞侠客体",
    "family": "默陌狂飞侠客体",
    "category": "hand",
    "styles": [
      "Medium"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5854636,
    "preview": "/font-previews/font-994974b0c0.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 800,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\默陌狂飞侠客体.ttf",
    "sourceSha256": "994974b0c064b555f5350fed0e1599d34e0eef97e20ca0c40c9cb3b0ea827d0c",
    "files": [
      {
        "name": "0-be2c47495535a9c5db3e8059e034a1d2cd8809b72f3cf90fea2b3004d1288acc.woff2",
        "uri": "/api/library/fonts/font-994974b0c0/files/0-be2c47495535a9c5db3e8059e034a1d2cd8809b72f3cf90fea2b3004d1288acc.woff2",
        "bytes": 91600,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2015,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+30FB,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-2ff5cd4725c9038f1c10fd17cebe3e68488de79a6f42df5861d9dc07368ee221.woff2",
        "uri": "/api/library/fonts/font-994974b0c0/files/1-2ff5cd4725c9038f1c10fd17cebe3e68488de79a6f42df5861d9dc07368ee221.woff2",
        "bytes": 2695048,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-55bae09aa4132191f9316d548939451eabd6b1a17f0ee0320218ff44aafe61a8.woff2",
        "uri": "/api/library/fonts/font-994974b0c0/files/2-55bae09aa4132191f9316d548939451eabd6b1a17f0ee0320218ff44aafe61a8.woff2",
        "bytes": 3067988,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-144544c2f7",
    "excalidrawId": 10375,
    "name": "默陌绿妖体",
    "family": "默陌绿妖体",
    "category": "hand",
    "styles": [
      "Medium"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4896108,
    "preview": "/font-previews/font-144544c2f7.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 800,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\默陌绿妖体.ttf",
    "sourceSha256": "144544c2f7f754c6a399fc6633642c22b82519a06b65fac179e0edbb88d8f8b6",
    "files": [
      {
        "name": "0-548ffc054a6606d9cdac27792afb4c06b62f1382f671d7c1c6b75beb47175307.woff2",
        "uri": "/api/library/fonts/font-144544c2f7/files/0-548ffc054a6606d9cdac27792afb4c06b62f1382f671d7c1c6b75beb47175307.woff2",
        "bytes": 137176,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2015,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+30FB,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-d98d0fccf00a7e873e2261b54916752e45f535936daacee2130c2caeb7c95c17.woff2",
        "uri": "/api/library/fonts/font-144544c2f7/files/1-d98d0fccf00a7e873e2261b54916752e45f535936daacee2130c2caeb7c95c17.woff2",
        "bytes": 2229152,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-f974fc8b50ab998ed8822ef814dcdef52b5a12a8c428bff5dfef370614f767f0.woff2",
        "uri": "/api/library/fonts/font-144544c2f7/files/2-f974fc8b50ab998ed8822ef814dcdef52b5a12a8c428bff5dfef370614f767f0.woff2",
        "bytes": 2529780,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-e04aa853c6",
    "excalidrawId": 10376,
    "name": "默陌老屋手迹",
    "family": "默陌老屋手迹",
    "category": "hand",
    "styles": [
      "Medium"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4743324,
    "preview": "/font-previews/font-e04aa853c6.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 800,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\默陌老屋手迹.ttf",
    "sourceSha256": "e04aa853c63758efed97d91faf7d42f5c47f25dc3ef4d056c590ff61279f2599",
    "files": [
      {
        "name": "0-1f3f33c2e5e4b50ef2a355ea1f587d1be49d7d494045126056210bdb9396f793.woff2",
        "uri": "/api/library/fonts/font-e04aa853c6/files/0-1f3f33c2e5e4b50ef2a355ea1f587d1be49d7d494045126056210bdb9396f793.woff2",
        "bytes": 102364,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2015,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+30FB,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-a3d10ad3138c827711e20b37dc3873881edf3143b477d3b660f2987b40c17c8e.woff2",
        "uri": "/api/library/fonts/font-e04aa853c6/files/1-a3d10ad3138c827711e20b37dc3873881edf3143b477d3b660f2987b40c17c8e.woff2",
        "bytes": 2169944,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-3157f37d68831e7f0ee6a42ae0254c3ed632ef87ecffab42677c061c1c2dcf0e.woff2",
        "uri": "/api/library/fonts/font-e04aa853c6/files/2-3157f37d68831e7f0ee6a42ae0254c3ed632ef87ecffab42677c061c1c2dcf0e.woff2",
        "bytes": 2471016,
        "weight": "500",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-1b4a8679b4",
    "excalidrawId": 10377,
    "name": "默陌肥圆手写体",
    "family": "默陌肥圆手写体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2946324,
    "preview": "/font-previews/font-1b4a8679b4.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 800,
      "descender": -236,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\默陌肥圆手写体.TTF",
    "sourceSha256": "1b4a8679b47206d8464ad261354fb305519341cc9bdfa933b222738a5ee45566",
    "files": [
      {
        "name": "0-a6da5b5fb63828a2138526ff4a4a879658af3bcb35ddae6f0decfc02c81e4938.woff2",
        "uri": "/api/library/fonts/font-1b4a8679b4/files/0-a6da5b5fb63828a2138526ff4a4a879658af3bcb35ddae6f0decfc02c81e4938.woff2",
        "bytes": 56804,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-bd999dc908c8b38ae3af660a5f1bea81430d4440c078cfb53c801e87d7e55f8d.woff2",
        "uri": "/api/library/fonts/font-1b4a8679b4/files/1-bd999dc908c8b38ae3af660a5f1bea81430d4440c078cfb53c801e87d7e55f8d.woff2",
        "bytes": 2889520,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "ttf",
    "excalidrawId": 10378,
    "name": "龙书势如破竹简 TTF",
    "family": "龙书势如破竹简 TTF",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 8313984,
    "preview": "/font-previews/ttf.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\龙书势如破竹简 TTF.ttf",
    "sourceSha256": "58320ae9f8c6e40f84bc3a979c02afc432fe31ce22bc0818d4edc6a5c37bdd64",
    "files": [
      {
        "name": "0-442ac268d979eaca89f99778f1e49eacea08cdd1d4c888168e10bf4314d699a9.woff2",
        "uri": "/api/library/fonts/ttf/files/0-442ac268d979eaca89f99778f1e49eacea08cdd1d4c888168e10bf4314d699a9.woff2",
        "bytes": 138016,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-a5d9f8ec05b8a7177e18b1b26c366231d4b9bd4ed34b2b5cb0b04a6afddd11f1.woff2",
        "uri": "/api/library/fonts/ttf/files/1-a5d9f8ec05b8a7177e18b1b26c366231d4b9bd4ed34b2b5cb0b04a6afddd11f1.woff2",
        "bytes": 2452564,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-91987cfdbfa6f5f50a41c718bebb141dd88c3308c75bb7933be9de907835d5ef.woff2",
        "uri": "/api/library/fonts/ttf/files/2-91987cfdbfa6f5f50a41c718bebb141dd88c3308c75bb7933be9de907835d5ef.woff2",
        "bytes": 2714240,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-fd78f853662cd70e57175f071031b78a5276347781322e6f1281497521bf491a.woff2",
        "uri": "/api/library/fonts/ttf/files/3-fd78f853662cd70e57175f071031b78a5276347781322e6f1281497521bf491a.woff2",
        "bytes": 3009164,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-a4b8be4ebd",
    "excalidrawId": 10379,
    "name": "龙书飘缈峰简",
    "family": "龙书飘缈峰简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 8599308,
    "preview": "/font-previews/font-a4b8be4ebd.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\龙书飘缈峰简.ttf",
    "sourceSha256": "a4b8be4ebda637f9bf4b14feb3784cd50299bf884e930560fd0a327d1e6208d3",
    "files": [
      {
        "name": "0-4626b84f7df4c22a4a50edff148bf6029845cf193a5d777e8a0fd422e0f2fbff.woff2",
        "uri": "/api/library/fonts/font-a4b8be4ebd/files/0-4626b84f7df4c22a4a50edff148bf6029845cf193a5d777e8a0fd422e0f2fbff.woff2",
        "bytes": 255876,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-e2efd9f4d0b7d13d698931c216f6438feb4765812b3944a7d0c3d21d87c8f240.woff2",
        "uri": "/api/library/fonts/font-a4b8be4ebd/files/1-e2efd9f4d0b7d13d698931c216f6438feb4765812b3944a7d0c3d21d87c8f240.woff2",
        "bytes": 2415048,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-262b67b1dbea9cdb277ee83c093d5185c0c69f21de728b339224d2670d6aff88.woff2",
        "uri": "/api/library/fonts/font-a4b8be4ebd/files/2-262b67b1dbea9cdb277ee83c093d5185c0c69f21de728b339224d2670d6aff88.woff2",
        "bytes": 2765508,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-9b889613771c19a16bb2912f7e0e53669b45ecfa20dfc913eca459c54d7baa49.woff2",
        "uri": "/api/library/fonts/font-a4b8be4ebd/files/3-9b889613771c19a16bb2912f7e0e53669b45ecfa20dfc913eca459c54d7baa49.woff2",
        "bytes": 3162876,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "aa-4c62fe",
    "excalidrawId": 10380,
    "name": "Aa新华惊马体",
    "family": "Aa新华惊马体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 18105192,
    "preview": "/font-previews/aa.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 937,
      "descender": -272,
      "lineHeight": 1.209
    },
    "source": "详情页前38款\\详情页前38款\\Aa新华惊马体.ttf",
    "sourceSha256": "4c62fef2add0d74ee9fb16a664a791c9c8af6bda8b2d5a3c31ba37aaafa9f21f",
    "files": [
      {
        "name": "0-f22a3fbe989cc80a02f1aa843c4c3170a25d3db22909831e64fe36d003592965.woff2",
        "uri": "/api/library/fonts/aa-4c62fe/files/0-f22a3fbe989cc80a02f1aa843c4c3170a25d3db22909831e64fe36d003592965.woff2",
        "bytes": 151008,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-67aa086c4977571cb13d9a3fc5aea398bb8907b66eef692aeff5f452d610056e.woff2",
        "uri": "/api/library/fonts/aa-4c62fe/files/1-67aa086c4977571cb13d9a3fc5aea398bb8907b66eef692aeff5f452d610056e.woff2",
        "bytes": 3348400,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5B99"
      },
      {
        "name": "2-bb91eaf2ee2cdb4d001725521dc438b27f1dc6b9480eda4b675a76b253a7aa31.woff2",
        "uri": "/api/library/fonts/aa-4c62fe/files/2-bb91eaf2ee2cdb4d001725521dc438b27f1dc6b9480eda4b675a76b253a7aa31.woff2",
        "bytes": 3464876,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5B9A-6A80"
      },
      {
        "name": "3-27cbfde4821a812bc4b169c7b79c46f0f8c381a05cd53ac02c3d01dd345ac31c.woff2",
        "uri": "/api/library/fonts/aa-4c62fe/files/3-27cbfde4821a812bc4b169c7b79c46f0f8c381a05cd53ac02c3d01dd345ac31c.woff2",
        "bytes": 3735316,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6A84-7B4F"
      },
      {
        "name": "4-649a971be6bc1463be68a1bf3fddb22394fc40c9e984babaffab89c271054f39.woff2",
        "uri": "/api/library/fonts/aa-4c62fe/files/4-649a971be6bc1463be68a1bf3fddb22394fc40c9e984babaffab89c271054f39.woff2",
        "bytes": 3661708,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7B50-8C23"
      },
      {
        "name": "5-af91d410604d4b2deb5f3d802c84d91ca5e0d1a68090474065bcbcc619d2e705.woff2",
        "uri": "/api/library/fonts/aa-4c62fe/files/5-af91d410604d4b2deb5f3d802c84d91ca5e0d1a68090474065bcbcc619d2e705.woff2",
        "bytes": 3743884,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8C24-9FA0"
      }
    ]
  },
  {
    "slug": "aa-8c8c25",
    "excalidrawId": 10381,
    "name": "Aa竹林醉",
    "family": "Aa竹林醉",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 10296148,
    "preview": "/font-previews/aa-8c8c25.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 937,
      "descender": -272,
      "lineHeight": 1.209
    },
    "source": "详情页前38款\\详情页前38款\\Aa竹林醉.ttf",
    "sourceSha256": "8c8c25571b39032d7a987db5bb9705d8647d84b91e9932ebb6894f9a78232ee8",
    "files": [
      {
        "name": "0-ffb0a06d82d0a3b9f0dbe66a7b68f5c7f6fb261e15c6832bb79005da4aadb3d4.woff2",
        "uri": "/api/library/fonts/aa-8c8c25/files/0-ffb0a06d82d0a3b9f0dbe66a7b68f5c7f6fb261e15c6832bb79005da4aadb3d4.woff2",
        "bytes": 268728,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-be430830c7482e0bd489f2dbd8316753dbaeffd6b221481c6620cddf2275d13a.woff2",
        "uri": "/api/library/fonts/aa-8c8c25/files/1-be430830c7482e0bd489f2dbd8316753dbaeffd6b221481c6620cddf2275d13a.woff2",
        "bytes": 1765924,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5B99"
      },
      {
        "name": "2-6044b65daff83a5843c8d7339f3f01ad1c9d217eccdd6f3846ac5e402b9239c0.woff2",
        "uri": "/api/library/fonts/aa-8c8c25/files/2-6044b65daff83a5843c8d7339f3f01ad1c9d217eccdd6f3846ac5e402b9239c0.woff2",
        "bytes": 1945420,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5B9A-6A80"
      },
      {
        "name": "3-141826c0fbd037e3ca7b8c7168dbb7e3d20a8b4cb40a714db08fecf2102d4d54.woff2",
        "uri": "/api/library/fonts/aa-8c8c25/files/3-141826c0fbd037e3ca7b8c7168dbb7e3d20a8b4cb40a714db08fecf2102d4d54.woff2",
        "bytes": 2000764,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6A84-7B4F"
      },
      {
        "name": "4-439a5bd0484131b8c7c66c8b148b2f971936cf1afe63aab148fc043104f9fbb4.woff2",
        "uri": "/api/library/fonts/aa-8c8c25/files/4-439a5bd0484131b8c7c66c8b148b2f971936cf1afe63aab148fc043104f9fbb4.woff2",
        "bytes": 2121044,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7B50-8C23"
      },
      {
        "name": "5-885f5409c379adff3a8e6eddfbda777be17372fa6ecf4f3a4598c35bece40d56.woff2",
        "uri": "/api/library/fonts/aa-8c8c25/files/5-885f5409c379adff3a8e6eddfbda777be17372fa6ecf4f3a4598c35bece40d56.woff2",
        "bytes": 2194268,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8C24-9FA0"
      }
    ]
  },
  {
    "slug": "fc",
    "excalidrawId": 10382,
    "name": "FCひげ文字",
    "family": "FCひげ文字",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1332148,
    "preview": "/font-previews/fc.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 220,
      "descender": -36,
      "lineHeight": 1.15
    },
    "source": "详情页前38款\\详情页前38款\\FCひげ文字.ttf",
    "sourceSha256": "7c4f1fb76877233121a3ffe3e7106c85e7f01010ecd18d2f00cd73b0ca9aafb2",
    "files": [
      {
        "name": "0-d9519e07e11c50db649fc6673b069a755d0684126379f759bf8987b894cdb4d8.woff2",
        "uri": "/api/library/fonts/fc/files/0-d9519e07e11c50db649fc6673b069a755d0684126379f759bf8987b894cdb4d8.woff2",
        "bytes": 96464,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A7-00A8,U+00B0-00B1,U+00D7,U+00F7,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2015,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-2169,U+2190-2193,U+2208,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2235,U+223D,U+2260-2261,U+22A5,U+2312,U+2460-2469,U+2500-2503,U+250C,U+250F-2510,U+2513-2514,U+2517-2518,U+251B-251D,U+2520,U+2523-2525,U+2528,U+252B-252C,U+252F-2530,U+2533-2534,U+2537-2538,U+253B-253C,U+253F,U+2542,U+254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3015,U+3041-3093,U+30A1-30F6,U+30FB,U+FF01,U+FF03-FF06,U+FF08-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-c20aadd1447ba24a1ce7411c7738a9372296168a840770323adb6fa61f890a6d.woff2",
        "uri": "/api/library/fonts/fc/files/1-c20aadd1447ba24a1ce7411c7738a9372296168a840770323adb6fa61f890a6d.woff2",
        "bytes": 1235684,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "hyshangweishoushuw",
    "excalidrawId": 10383,
    "name": "HYShangWeiShouShuW",
    "family": "HYShangWeiShouShuW",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6543408,
    "preview": "/font-previews/hyshangweishoushuw.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 873,
      "descender": -423,
      "lineHeight": 1.296
    },
    "source": "详情页前38款\\详情页前38款\\HYShangWeiShouShuW.ttf",
    "sourceSha256": "10d1edb6d0472815311c1707ce442042eb40e974b7ab1ab238700afac55c0424",
    "files": [
      {
        "name": "0-4dfc764a24f4109273f36c2c57499fb7609d89366410c8c5c1fe2fffbc9fb086.woff2",
        "uri": "/api/library/fonts/hyshangweishoushuw/files/0-4dfc764a24f4109273f36c2c57499fb7609d89366410c8c5c1fe2fffbc9fb086.woff2",
        "bytes": 201052,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00E9,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2160-216B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3002,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F4,U+3105-3129,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-c54d9b06a6616b518fcc641aee4aa7e0c8f9102b5e8a945fd56eacce94eaca37.woff2",
        "uri": "/api/library/fonts/hyshangweishoushuw/files/1-c54d9b06a6616b518fcc641aee4aa7e0c8f9102b5e8a945fd56eacce94eaca37.woff2",
        "bytes": 2465408,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-0f1bd830f7e19d31f96f96a3b72c5045fdbcdeb7338555ae97bd30970fc9c8c5.woff2",
        "uri": "/api/library/fonts/hyshangweishoushuw/files/2-0f1bd830f7e19d31f96f96a3b72c5045fdbcdeb7338555ae97bd30970fc9c8c5.woff2",
        "bytes": 1861828,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-d8e3c0e88c103d26f873877481ce6fb43a0c55ec053aebe5b8a652847b2e3b8b.woff2",
        "uri": "/api/library/fonts/hyshangweishoushuw/files/3-d8e3c0e88c103d26f873877481ce6fb43a0c55ec053aebe5b8a652847b2e3b8b.woff2",
        "bytes": 2015120,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-cc2dfc3dcf",
    "excalidrawId": 10384,
    "name": "南构葛玉芳行书",
    "family": "南构葛玉芳行书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2595972,
    "preview": "/font-previews/font-cc2dfc3dcf.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 920,
      "descender": -311,
      "lineHeight": 1.231
    },
    "source": "详情页前38款\\详情页前38款\\南构葛玉芳行书.ttf",
    "sourceSha256": "cc2dfc3dcf5e762911bb9d1bcc3a2ea530e2c8742e06a6d95ff53f76a64e95d2",
    "files": [
      {
        "name": "0-e920961ec81046219022f865307c7ffe03fcdb639b39516922380c65d84b690b.woff2",
        "uri": "/api/library/fonts/font-cc2dfc3dcf/files/0-e920961ec81046219022f865307c7ffe03fcdb639b39516922380c65d84b690b.woff2",
        "bytes": 2595972,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-a739da58c6",
    "excalidrawId": 10385,
    "name": "叶根友千秋字体",
    "family": "叶根友千秋字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2397324,
    "preview": "/font-previews/font-a739da58c6.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "详情页前38款\\详情页前38款\\叶根友千秋字体.ttf",
    "sourceSha256": "a739da58c6bdb94f69bc727826c2f8ed7780008ee186d2692b03d25cc79bf4c4",
    "files": [
      {
        "name": "0-5062e24e769742e8ac4d0d4a00d0eb92a9f50c29c0141880976542cba5a528b1.woff2",
        "uri": "/api/library/fonts/font-a739da58c6/files/0-5062e24e769742e8ac4d0d4a00d0eb92a9f50c29c0141880976542cba5a528b1.woff2",
        "bytes": 2397324,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-3f5d816568",
    "excalidrawId": 10386,
    "name": "向佳红毛笔行书",
    "family": "向佳红毛笔行书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2384376,
    "preview": "/font-previews/font-3f5d816568.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 870,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "详情页前38款\\详情页前38款\\向佳红毛笔行书.ttf",
    "sourceSha256": "3f5d8165683c6aae2fc714687b24e0969a8c74b1cc858674fbf6282ad42ea657",
    "files": [
      {
        "name": "0-b382b7351a1cd08b3e51b4f027e349354d0c4623c2fde1250f40166732b9a8dd.woff2",
        "uri": "/api/library/fonts/font-3f5d816568/files/0-b382b7351a1cd08b3e51b4f027e349354d0c4623c2fde1250f40166732b9a8dd.woff2",
        "bytes": 2384376,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "138",
    "excalidrawId": 10387,
    "name": "字魂138号-霸燃手书",
    "family": "字魂138号-霸燃手书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 17045652,
    "preview": "/font-previews/138.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "详情页前38款\\详情页前38款\\字魂138号-霸燃手书.ttf",
    "sourceSha256": "dd82f12c3d7519bf0509afcd901f69c5a6b51f519e37557aad4ec2e900d1ac16",
    "files": [
      {
        "name": "0-cac1650a5733e86be0501207d05ab8ab089cf74b5a1130b3687ed12d43cfa650.woff2",
        "uri": "/api/library/fonts/138/files/0-cac1650a5733e86be0501207d05ab8ab089cf74b5a1130b3687ed12d43cfa650.woff2",
        "bytes": 112224,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007B,U+007D-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-194ccc3f84b3a29ef7f1f9f2e7d9961783c925efb973718228cddca3b7f31f63.woff2",
        "uri": "/api/library/fonts/138/files/1-194ccc3f84b3a29ef7f1f9f2e7d9961783c925efb973718228cddca3b7f31f63.woff2",
        "bytes": 3069864,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5B99"
      },
      {
        "name": "2-8b4a738a3d7f283d3b0933cab681efdd59984ebbcc8a57baa06f34a0ac541d28.woff2",
        "uri": "/api/library/fonts/138/files/2-8b4a738a3d7f283d3b0933cab681efdd59984ebbcc8a57baa06f34a0ac541d28.woff2",
        "bytes": 3389772,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5B9A-6A80"
      },
      {
        "name": "3-12b6f5083f38837bbbab483d5c202eb73eea15229b993ef74f2868ea1e0b3f64.woff2",
        "uri": "/api/library/fonts/138/files/3-12b6f5083f38837bbbab483d5c202eb73eea15229b993ef74f2868ea1e0b3f64.woff2",
        "bytes": 3486508,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6A84-7B4F"
      },
      {
        "name": "4-8eadfbd75d33d92cfe04c456149bcb5db54ccb3118914d9d2f5d8791a082cc29.woff2",
        "uri": "/api/library/fonts/138/files/4-8eadfbd75d33d92cfe04c456149bcb5db54ccb3118914d9d2f5d8791a082cc29.woff2",
        "bytes": 3335320,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7B50-8C23"
      },
      {
        "name": "5-022d37286a1e0589da3786746182207807e9c9f804a644ac4b1c5c8f754b3ccb.woff2",
        "uri": "/api/library/fonts/138/files/5-022d37286a1e0589da3786746182207807e9c9f804a644ac4b1c5c8f754b3ccb.woff2",
        "bytes": 3651964,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8C24-9FA0"
      }
    ]
  },
  {
    "slug": "180",
    "excalidrawId": 10388,
    "name": "字魂180号-浩然手书",
    "family": "字魂180号-浩然手书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9789548,
    "preview": "/font-previews/180.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "详情页前38款\\详情页前38款\\字魂180号-浩然手书.ttf",
    "sourceSha256": "0357e1de0fb81f014b2a98cdf24d0bd8cc124a639983612268e4a241c2d18a3b",
    "files": [
      {
        "name": "0-cea4bbd11a8e4c4fa71c1b7e6ab7222f2df0c7ce92b23378a660487a68e0f14a.woff2",
        "uri": "/api/library/fonts/180/files/0-cea4bbd11a8e4c4fa71c1b7e6ab7222f2df0c7ce92b23378a660487a68e0f14a.woff2",
        "bytes": 49984,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-3e25d41167b3f3e61546a367936d616128cba16ae8dda45da96c2ccd6a46b7c3.woff2",
        "uri": "/api/library/fonts/180/files/1-3e25d41167b3f3e61546a367936d616128cba16ae8dda45da96c2ccd6a46b7c3.woff2",
        "bytes": 3185592,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-3775f33b847fe5c6f1db136672cc1645b76a796d82c9a322316c4d40b9c9cf15.woff2",
        "uri": "/api/library/fonts/180/files/2-3775f33b847fe5c6f1db136672cc1645b76a796d82c9a322316c4d40b9c9cf15.woff2",
        "bytes": 3034428,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-8f36289fb814d7ffd4b563d00d2b492ec0e81986152e385bf2e8b4d21e169fb3.woff2",
        "uri": "/api/library/fonts/180/files/3-8f36289fb814d7ffd4b563d00d2b492ec0e81986152e385bf2e8b4d21e169fb3.woff2",
        "bytes": 3519544,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-f51aa4f65c",
    "excalidrawId": 10389,
    "name": "方正字迹惊鸿体",
    "family": "方正字迹惊鸿体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6973368,
    "preview": "/font-previews/font-f51aa4f65c.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 859,
      "descender": -264,
      "lineHeight": 1.15
    },
    "source": "详情页前38款\\详情页前38款\\方正字迹惊鸿体.TTF",
    "sourceSha256": "f51aa4f65c7a21987a7f299f666036920bd0856ce015a67eacea998c8589704e",
    "files": [
      {
        "name": "0-9f88c11ea65f76c08cde15d615cc5a5c5be81960d68e171b1334a5c913967970.woff2",
        "uri": "/api/library/fonts/font-f51aa4f65c/files/0-9f88c11ea65f76c08cde15d615cc5a5c5be81960d68e171b1334a5c913967970.woff2",
        "bytes": 192252,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-fb14dc30ffa922fdbfc13e525ba9b709297a6fd8c387e1d10223f6e642c170e7.woff2",
        "uri": "/api/library/fonts/font-f51aa4f65c/files/1-fb14dc30ffa922fdbfc13e525ba9b709297a6fd8c387e1d10223f6e642c170e7.woff2",
        "bytes": 2209236,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-a5f5c19821ff1b8a3365c4c58e9f6b18bd57931b2aa4ae5f035ddbe6051c9371.woff2",
        "uri": "/api/library/fonts/font-f51aa4f65c/files/2-a5f5c19821ff1b8a3365c4c58e9f6b18bd57931b2aa4ae5f035ddbe6051c9371.woff2",
        "bytes": 2393700,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-915d92aac6174513d6f41c429d0642c9549eacc5e2f3090deff050c968b96954.woff2",
        "uri": "/api/library/fonts/font-f51aa4f65c/files/3-915d92aac6174513d6f41c429d0642c9549eacc5e2f3090deff050c968b96954.woff2",
        "bytes": 2178180,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-00a6ce7c94",
    "excalidrawId": 10390,
    "name": "方正显仁简体",
    "family": "方正显仁简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1406796,
    "preview": "/font-previews/font-00a6ce7c94.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -36,
      "lineHeight": 1.15
    },
    "source": "详情页前38款\\详情页前38款\\方正显仁简体.ttf",
    "sourceSha256": "00a6ce7c942e4b5c8b00f668946861fe9d5f9e6dcd6d8abe473f64144b4c0770",
    "files": [
      {
        "name": "0-f9b8e2b8d6af81a67d94d0cdc8be3afd30a204462f9a7909fe869619ff21391b.woff2",
        "uri": "/api/library/fonts/font-00a6ce7c94/files/0-f9b8e2b8d6af81a67d94d0cdc8be3afd30a204462f9a7909fe869619ff21391b.woff2",
        "bytes": 1406796,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-0a06dbf98c",
    "excalidrawId": 10391,
    "name": "方正榜书行简体",
    "family": "方正榜书行简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2497424,
    "preview": "/font-previews/font-0a06dbf98c.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 231,
      "descender": -57,
      "lineHeight": 1.15
    },
    "source": "详情页前38款\\详情页前38款\\方正榜书行简体.ttf",
    "sourceSha256": "0a06dbf98cbe55d80ada724680087b3e9f78c60d32ec8ed71c522b0c95349ece",
    "files": [
      {
        "name": "0-0d441fc21af516e0c78eb508b837e37081918cd5f64d2b0a04641e48dcfc18a1.woff2",
        "uri": "/api/library/fonts/font-0a06dbf98c/files/0-0d441fc21af516e0c78eb508b837e37081918cd5f64d2b0a04641e48dcfc18a1.woff2",
        "bytes": 59724,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-03ff2ebeca2dbe0e1b119466db3965cc3e8dbba54fa7696b4b6fb70cb4965ce6.woff2",
        "uri": "/api/library/fonts/font-0a06dbf98c/files/1-03ff2ebeca2dbe0e1b119466db3965cc3e8dbba54fa7696b4b6fb70cb4965ce6.woff2",
        "bytes": 2437700,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-034eaad7e2",
    "excalidrawId": 10392,
    "name": "汉仪趣报简",
    "family": "汉仪趣报简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5082544,
    "preview": "/font-previews/font-034eaad7e2.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 991,
      "descender": -235,
      "lineHeight": 1.226
    },
    "source": "详情页前38款\\详情页前38款\\汉仪趣报简.ttf",
    "sourceSha256": "034eaad7e2b6b053adc6932f13dac447eb8d4a1653303839a307e8b3b5a759fb",
    "files": [
      {
        "name": "0-2b0ed26ab755d09a587b4c84332596942ff95ac0e1638d238f53f996584d7271.woff2",
        "uri": "/api/library/fonts/font-034eaad7e2/files/0-2b0ed26ab755d09a587b4c84332596942ff95ac0e1638d238f53f996584d7271.woff2",
        "bytes": 43980,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2190-2193,U+2248,U+2260,U+2264-2265,U+2299,U+2312,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-706ad8310b0cda27450e0e02970a1ef15fc2be178ce08d1665ece28e1e9ae929.woff2",
        "uri": "/api/library/fonts/font-034eaad7e2/files/1-706ad8310b0cda27450e0e02970a1ef15fc2be178ce08d1665ece28e1e9ae929.woff2",
        "bytes": 5038564,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-9006dde999",
    "excalidrawId": 10393,
    "name": "汉仪迪升英雄体",
    "family": "汉仪迪升英雄体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 10015584,
    "preview": "/font-previews/font-9006dde999.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1146,
      "descender": -402,
      "lineHeight": 1.45
    },
    "source": "详情页前38款\\详情页前38款\\汉仪迪升英雄体.ttf",
    "sourceSha256": "9006dde999c24d6646fb48c93c2d3183aad8a06f3c6284461c56c869d13b0410",
    "files": [
      {
        "name": "0-c2a66b8ff4aedc3ea0e70fd83927b21788dbf8bbe55769b4f26d7156cac0a005.woff2",
        "uri": "/api/library/fonts/font-9006dde999/files/0-c2a66b8ff4aedc3ea0e70fd83927b21788dbf8bbe55769b4f26d7156cac0a005.woff2",
        "bytes": 384776,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-3fc7a5f77b570090c731e8647b7075b03044114ceffbeeef535ef803ef3ef2a9.woff2",
        "uri": "/api/library/fonts/font-9006dde999/files/1-3fc7a5f77b570090c731e8647b7075b03044114ceffbeeef535ef803ef3ef2a9.woff2",
        "bytes": 1983784,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5B99"
      },
      {
        "name": "2-f2e92ed881a30829721f892536b01417cd297a1a81188d9cac79308673fd8e43.woff2",
        "uri": "/api/library/fonts/font-9006dde999/files/2-f2e92ed881a30829721f892536b01417cd297a1a81188d9cac79308673fd8e43.woff2",
        "bytes": 1867908,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5B9A-6A80"
      },
      {
        "name": "3-b5e5a64148cb17cfcfa99050f8272267529406bf6c07cf352a926fe5d5ecf1a5.woff2",
        "uri": "/api/library/fonts/font-9006dde999/files/3-b5e5a64148cb17cfcfa99050f8272267529406bf6c07cf352a926fe5d5ecf1a5.woff2",
        "bytes": 1836920,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6A84-7B4F"
      },
      {
        "name": "4-f573ead032e931092b4cbefbd8969b5f21f959f75f6b92aa6ada3f502f4e5ccc.woff2",
        "uri": "/api/library/fonts/font-9006dde999/files/4-f573ead032e931092b4cbefbd8969b5f21f959f75f6b92aa6ada3f502f4e5ccc.woff2",
        "bytes": 1997640,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7B50-8C23"
      },
      {
        "name": "5-833bef445dbd9fa626365f07ef01823587068c01863684fa316931a65cf10759.woff2",
        "uri": "/api/library/fonts/font-9006dde999/files/5-833bef445dbd9fa626365f07ef01823587068c01863684fa316931a65cf10759.woff2",
        "bytes": 1944556,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8C24-9FA0"
      }
    ]
  },
  {
    "slug": "font-3e475f2bd5",
    "excalidrawId": 10394,
    "name": "汉标精工喜事体",
    "family": "汉标精工喜事体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 14878968,
    "preview": "/font-previews/font-3e475f2bd5.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2136,
      "descender": -544,
      "lineHeight": 1.309
    },
    "source": "详情页前38款\\详情页前38款\\汉标精工喜事体.ttf",
    "sourceSha256": "3e475f2bd508c3b6a276d131c84aba80df2127f250df1f00dcd6161582df7040",
    "files": [
      {
        "name": "0-49d71b7042ef98ff962395bb62cb900266fa31c89113a7a9f6a0e6ffa4eb8b49.woff2",
        "uri": "/api/library/fonts/font-3e475f2bd5/files/0-49d71b7042ef98ff962395bb62cb900266fa31c89113a7a9f6a0e6ffa4eb8b49.woff2",
        "bytes": 160828,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-3c7083869e282fbdc9167204093fc5972595a5c449b42429e430de3a89505963.woff2",
        "uri": "/api/library/fonts/font-3e475f2bd5/files/1-3c7083869e282fbdc9167204093fc5972595a5c449b42429e430de3a89505963.woff2",
        "bytes": 4166636,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-f12a1e71d26e4e288627a95ba43969ffed039f5755a477230a5f64d386b7e4e8.woff2",
        "uri": "/api/library/fonts/font-3e475f2bd5/files/2-f12a1e71d26e4e288627a95ba43969ffed039f5755a477230a5f64d386b7e4e8.woff2",
        "bytes": 3641648,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-ef6cfc6ac916c504543093520fbf8de1599796d1f920cfabffc94acc81f8d57b.woff2",
        "uri": "/api/library/fonts/font-3e475f2bd5/files/3-ef6cfc6ac916c504543093520fbf8de1599796d1f920cfabffc94acc81f8d57b.woff2",
        "bytes": 3314180,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-bd1b60ae6a2e199c44d78bb3c942da4104ec2064571eba4569aa4ceed81f0be6.woff2",
        "uri": "/api/library/fonts/font-3e475f2bd5/files/4-bd1b60ae6a2e199c44d78bb3c942da4104ec2064571eba4569aa4ceed81f0be6.woff2",
        "bytes": 3595676,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "font-324168fbe2",
    "excalidrawId": 10395,
    "name": "汉标高清锐毛",
    "family": "汉标高清锐毛",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3666392,
    "preview": "/font-previews/font-324168fbe2.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2136,
      "descender": -544,
      "lineHeight": 1.309
    },
    "source": "详情页前38款\\详情页前38款\\汉标高清锐毛.ttf",
    "sourceSha256": "324168fbe2faca69017c1ada7d145386caefe4247ed3b4c392e2dd5ce1cec0b8",
    "files": [
      {
        "name": "0-9f26d1e34b0a2ffdf1248912e0e46c3d0be4f2163d1fe59b79cf71a19582bf9b.woff2",
        "uri": "/api/library/fonts/font-324168fbe2/files/0-9f26d1e34b0a2ffdf1248912e0e46c3d0be4f2163d1fe59b79cf71a19582bf9b.woff2",
        "bytes": 114496,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-f8d1948ae14772d62873e38a1089b3b4fd99dc6ade822bd51dbbbe0c1a8ebcbc.woff2",
        "uri": "/api/library/fonts/font-324168fbe2/files/1-f8d1948ae14772d62873e38a1089b3b4fd99dc6ade822bd51dbbbe0c1a8ebcbc.woff2",
        "bytes": 3551896,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-edd188be2a",
    "excalidrawId": 10396,
    "name": "潮字社曾玉波手书简体",
    "family": "潮字社曾玉波手书简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6286240,
    "preview": "/font-previews/font-edd188be2a.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "详情页前38款\\详情页前38款\\潮字社曾玉波手书简体.ttf",
    "sourceSha256": "edd188be2af0eca5d1978134b2cf4ddafaf42df0e817832f3aa45d22dd387d87",
    "files": [
      {
        "name": "0-4bb1ff10a9532789f9b7264ae6afae62d03490ad9b204eb18d0ad0fbb0d93aa8.woff2",
        "uri": "/api/library/fonts/font-edd188be2a/files/0-4bb1ff10a9532789f9b7264ae6afae62d03490ad9b204eb18d0ad0fbb0d93aa8.woff2",
        "bytes": 258876,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-5f15bd03ec99b46e39854cc31951cf62a3ec9c3ae789229424089e27a3cfbb95.woff2",
        "uri": "/api/library/fonts/font-edd188be2a/files/1-5f15bd03ec99b46e39854cc31951cf62a3ec9c3ae789229424089e27a3cfbb95.woff2",
        "bytes": 1884552,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-d88b6152e96337c8c9c50487a6f46679b116ecb7008456c5c8021e6b572d2167.woff2",
        "uri": "/api/library/fonts/font-edd188be2a/files/2-d88b6152e96337c8c9c50487a6f46679b116ecb7008456c5c8021e6b572d2167.woff2",
        "bytes": 2041268,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-e37fb324b31a8261a574d57895f0af8cc888cf87926da28e7345343bd4248ab3.woff2",
        "uri": "/api/library/fonts/font-edd188be2a/files/3-e37fb324b31a8261a574d57895f0af8cc888cf87926da28e7345343bd4248ab3.woff2",
        "bytes": 2101544,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-831f8eba3d",
    "excalidrawId": 10397,
    "name": "潮字社混元简繁",
    "family": "潮字社混元简繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 15652024,
    "preview": "/font-previews/font-831f8eba3d.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "详情页前38款\\详情页前38款\\潮字社混元简繁.ttf",
    "sourceSha256": "831f8eba3d2182b1f67e06b0b4827dedda99f7eb19f48e023a4d1f4bab811acc",
    "files": [
      {
        "name": "0-0e4543d444fd18350c53811c998ce40a0de07665e8851d076782101803c0f7bd.woff2",
        "uri": "/api/library/fonts/font-831f8eba3d/files/0-0e4543d444fd18350c53811c998ce40a0de07665e8851d076782101803c0f7bd.woff2",
        "bytes": 470760,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-a8779f792c7fa2e90ef39026dd473aa988f79b5f5d4a9a6b08a41694a7db142d.woff2",
        "uri": "/api/library/fonts/font-831f8eba3d/files/1-a8779f792c7fa2e90ef39026dd473aa988f79b5f5d4a9a6b08a41694a7db142d.woff2",
        "bytes": 2603808,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5B99"
      },
      {
        "name": "2-1c27c5b5d48fe65f5fab1118ecec75c072976474b63865309f47fee79fc8ae75.woff2",
        "uri": "/api/library/fonts/font-831f8eba3d/files/2-1c27c5b5d48fe65f5fab1118ecec75c072976474b63865309f47fee79fc8ae75.woff2",
        "bytes": 3044204,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5B9A-6A80"
      },
      {
        "name": "3-882e5e7bb90b8ce86500859a77a5eae6d88bbcccd1a46a959d3367818119d69d.woff2",
        "uri": "/api/library/fonts/font-831f8eba3d/files/3-882e5e7bb90b8ce86500859a77a5eae6d88bbcccd1a46a959d3367818119d69d.woff2",
        "bytes": 3332600,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6A84-7B4F"
      },
      {
        "name": "4-183a2523e6f530827f4e1c7e57ec3e5533cc73fb89d44fb3290da3a82664e78e.woff2",
        "uri": "/api/library/fonts/font-831f8eba3d/files/4-183a2523e6f530827f4e1c7e57ec3e5533cc73fb89d44fb3290da3a82664e78e.woff2",
        "bytes": 3288660,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7B50-8C23"
      },
      {
        "name": "5-4290139d437fafa95997126747331480333547d58c5adeffb39025cf2b4f4218.woff2",
        "uri": "/api/library/fonts/font-831f8eba3d/files/5-4290139d437fafa95997126747331480333547d58c5adeffb39025cf2b4f4218.woff2",
        "bytes": 2911992,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8C24-9FA0"
      }
    ]
  },
  {
    "slug": "font-5dd88d7fea",
    "excalidrawId": 10398,
    "name": "潮字社虎头啸繁",
    "family": "潮字社虎头啸繁",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5406024,
    "preview": "/font-previews/font-5dd88d7fea.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "详情页前38款\\详情页前38款\\潮字社虎头啸繁.otf",
    "sourceSha256": "5dd88d7feaa101a185a8f1d46cff4f6f2e268f2e6ae4a6426effbb93b1381ce1",
    "files": [
      {
        "name": "0-5dc572e498197143db67106d68ed47f5b11959da58b88af029a741be398a8545.woff2",
        "uri": "/api/library/fonts/font-5dd88d7fea/files/0-5dc572e498197143db67106d68ed47f5b11959da58b88af029a741be398a8545.woff2",
        "bytes": 188052,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-026a32da9860203327070f2a71dc074abdd3082dfc64311af85681926d09d87a.woff2",
        "uri": "/api/library/fonts/font-5dd88d7fea/files/1-026a32da9860203327070f2a71dc074abdd3082dfc64311af85681926d09d87a.woff2",
        "bytes": 5217972,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-20d2c90122",
    "excalidrawId": 10399,
    "name": "白舟まめ福",
    "family": "白舟まめ福",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2256372,
    "preview": "/font-previews/font-20d2c90122.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "详情页前38款\\详情页前38款\\白舟まめ福.otf",
    "sourceSha256": "20d2c901228646668f282305f50124d59d29ffe531bf4934f74c0890d68788fb",
    "files": [
      {
        "name": "0-651bbd9e947b61155b80a1d59108bf5bdf65c9f3a74391aa046c120a6d0c9005.woff2",
        "uri": "/api/library/fonts/font-20d2c90122/files/0-651bbd9e947b61155b80a1d59108bf5bdf65c9f3a74391aa046c120a6d0c9005.woff2",
        "bytes": 203280,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+2211,U+221A,U+221D-221E,U+2220,U+2227-222B,U+222E,U+2234-2235,U+223D,U+2260-2261,U+22A5,U+2312,U+2460-2469,U+2474-2490,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3015,U+3041-3093,U+30A1-30F6,U+30FB,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-dbcc20ff7fa1788ddf8fe5034aaaa91c8ca554019635a4b79ab209c7f26bd4c2.woff2",
        "uri": "/api/library/fonts/font-20d2c90122/files/1-dbcc20ff7fa1788ddf8fe5034aaaa91c8ca554019635a4b79ab209c7f26bd4c2.woff2",
        "bytes": 2053092,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-d55f55da27",
    "excalidrawId": 10400,
    "name": "百家造字杜怀健行隶",
    "family": "百家造字杜怀健行隶",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5661260,
    "preview": "/font-previews/font-d55f55da27.webp",
    "metrics": {
      "unitsPerEm": 512,
      "ascender": 449,
      "descender": -96,
      "lineHeight": 1.15
    },
    "source": "详情页前38款\\详情页前38款\\百家造字杜怀健行隶.ttf",
    "sourceSha256": "d55f55da27542f80441332f0b9cc2e394a5278f76c82eb259e7f32f70ab9f387",
    "files": [
      {
        "name": "0-19373b5021f4f0a577bad76ad19f68b14d3b5e0cfe92036b704e5c071e5c3a32.woff2",
        "uri": "/api/library/fonts/font-d55f55da27/files/0-19373b5021f4f0a577bad76ad19f68b14d3b5e0cfe92036b704e5c071e5c3a32.woff2",
        "bytes": 10444,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+2236,U+3000-3003,U+3008-3011,U+3014-3017,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-254702476164b75451bfaf42229148caa08115685d5d32987839912a04aac6df.woff2",
        "uri": "/api/library/fonts/font-d55f55da27/files/1-254702476164b75451bfaf42229148caa08115685d5d32987839912a04aac6df.woff2",
        "bytes": 2868644,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-c43444a9cf0b79fa44c62a2bbda250eeba64918fee09827ebd9943be8a0a3ff5.woff2",
        "uri": "/api/library/fonts/font-d55f55da27/files/2-c43444a9cf0b79fa44c62a2bbda250eeba64918fee09827ebd9943be8a0a3ff5.woff2",
        "bytes": 2782172,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-bd8f99ccbe",
    "excalidrawId": 10401,
    "name": "站酷妙典风云体",
    "family": "站酷妙典风云体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9434692,
    "preview": "/font-previews/font-bd8f99ccbe.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 859,
      "descender": -376,
      "lineHeight": 1.235
    },
    "source": "详情页前38款\\详情页前38款\\站酷妙典风云体.ttf",
    "sourceSha256": "bd8f99ccbeafa27713cff7aa0bc6dd9e211b56346168b728631f4471f421f448",
    "files": [
      {
        "name": "0-078d703a02ee8af823b54df98af82940d68b13953f2d2aec9fb467f3378c862c.woff2",
        "uri": "/api/library/fonts/font-bd8f99ccbe/files/0-078d703a02ee8af823b54df98af82940d68b13953f2d2aec9fb467f3378c862c.woff2",
        "bytes": 390688,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-0bf7a9b30ece14e35a06528557a55b291ebcf67db9bcaf2e18835d5111613a6b.woff2",
        "uri": "/api/library/fonts/font-bd8f99ccbe/files/1-0bf7a9b30ece14e35a06528557a55b291ebcf67db9bcaf2e18835d5111613a6b.woff2",
        "bytes": 1680344,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5B99"
      },
      {
        "name": "2-4e16b6d15c58289a5097a7cdc570f202fc140b86416d265bcbdb2aa897f321d5.woff2",
        "uri": "/api/library/fonts/font-bd8f99ccbe/files/2-4e16b6d15c58289a5097a7cdc570f202fc140b86416d265bcbdb2aa897f321d5.woff2",
        "bytes": 1788272,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5B9A-6A80"
      },
      {
        "name": "3-6d5c8e81713314a58e6dbdc7b391c9c09d25105336b39ad5ac73f54c9d8ce468.woff2",
        "uri": "/api/library/fonts/font-bd8f99ccbe/files/3-6d5c8e81713314a58e6dbdc7b391c9c09d25105336b39ad5ac73f54c9d8ce468.woff2",
        "bytes": 1804284,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6A84-7B4F"
      },
      {
        "name": "4-728f5de14f7a6bb775685af6f4138bb79df76795d3a3b6f50d15a4e78c6ee150.woff2",
        "uri": "/api/library/fonts/font-bd8f99ccbe/files/4-728f5de14f7a6bb775685af6f4138bb79df76795d3a3b6f50d15a4e78c6ee150.woff2",
        "bytes": 1871568,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7B50-8C23"
      },
      {
        "name": "5-d10f72239f3e5e3d5ac9456302d05234e822be9fce437adf90e0747152101f63.woff2",
        "uri": "/api/library/fonts/font-bd8f99ccbe/files/5-d10f72239f3e5e3d5ac9456302d05234e822be9fce437adf90e0747152101f63.woff2",
        "bytes": 1899536,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8C24-9FA0"
      }
    ]
  },
  {
    "slug": "font-0cdc8fd4cd",
    "excalidrawId": 10402,
    "name": "造字工坊昔风体",
    "family": "造字工坊昔风体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1251884,
    "preview": "/font-previews/font-0cdc8fd4cd.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -120,
      "lineHeight": 1.15
    },
    "source": "详情页前38款\\详情页前38款\\造字工坊昔风体.ttf",
    "sourceSha256": "0cdc8fd4cd96a0455b5c913a75678b99fc4a749ead17865a859fb70d8d8ec964",
    "files": [
      {
        "name": "0-44d41d07201ec6cfb94021b5172b70db4c75a27125a552edacef188e41febd4f.woff2",
        "uri": "/api/library/fonts/font-0cdc8fd4cd/files/0-44d41d07201ec6cfb94021b5172b70db4c75a27125a552edacef188e41febd4f.woff2",
        "bytes": 12136,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00B0,U+00B7,U+2014,U+2018-2019,U+201C-201D,U+2026,U+3000-3002,U+3005,U+3008-3011,U+3016-3017,U+306E,U+30FB,U+FF01,U+FF04,U+FF08-FF09,U+FF0C,U+FF1A-FF1B,U+FF1F,U+FFE5"
      },
      {
        "name": "1-c1614ac2931946e1c21fb1f89578408577b1ad9601448cf6b01cd41787221c2f.woff2",
        "uri": "/api/library/fonts/font-0cdc8fd4cd/files/1-c1614ac2931946e1c21fb1f89578408577b1ad9601448cf6b01cd41787221c2f.woff2",
        "bytes": 1239748,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-a567df7127",
    "excalidrawId": 10403,
    "name": "字酷堂郑板桥行书体",
    "family": "字酷堂郑板桥行书体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2474868,
    "preview": "/font-previews/font-a567df7127.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 220,
      "descender": -36,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字酷堂郑板桥行书体.TTF",
    "sourceSha256": "a567df7127d6239c0caf1b814d4f1dc9405f3e7d7ec722087e6946a5ec4873de",
    "files": [
      {
        "name": "0-485f822a653de59017c92ed2b26bdc44a2948c6ce2a9d3295b53e46cfb106726.woff2",
        "uri": "/api/library/fonts/font-a567df7127/files/0-485f822a653de59017c92ed2b26bdc44a2948c6ce2a9d3295b53e46cfb106726.woff2",
        "bytes": 45904,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-14b8151de16a8349328a725672f40544e4a4c08fe38748add0ecb71389f4334f.woff2",
        "uri": "/api/library/fonts/font-a567df7127/files/1-14b8151de16a8349328a725672f40544e4a4c08fe38748add0ecb71389f4334f.woff2",
        "bytes": 2428964,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-67600d8147",
    "excalidrawId": 10404,
    "name": "字酷堂黄楷体",
    "family": "字酷堂黄楷体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1007364,
    "preview": "/font-previews/font-67600d8147.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 220,
      "descender": -35,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字酷堂黄楷体.ttf",
    "sourceSha256": "67600d81478945baf9fbe4f69b687d9561f7a9c4dde679afb0339933c823e0a0",
    "files": [
      {
        "name": "0-e2ee7f6e785f42b18371ef45096f4aac3103179e11efb8c2bc64692067a41c50.woff2",
        "uri": "/api/library/fonts/font-67600d8147/files/0-e2ee7f6e785f42b18371ef45096f4aac3103179e11efb8c2bc64692067a41c50.woff2",
        "bytes": 1007364,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-4f8cf492ec",
    "excalidrawId": 10405,
    "name": "字酷堂黄自元楷体",
    "family": "字酷堂黄自元楷体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "A a 0 1 2 3",
    "formats": "WOFF2",
    "bytes": 217312,
    "preview": "/font-previews/font-4f8cf492ec.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 220,
      "descender": -36,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字酷堂黄自元楷体.ttf",
    "sourceSha256": "4f8cf492ec37b2c5564d9b5982af6d8cb8d3a250cff753ba07301b69e2b8d3fe",
    "files": [
      {
        "name": "0-7f8c54bc8554e7717c86606945ade86e322390110a88a3bb11394070c9af8386.woff2",
        "uri": "/api/library/fonts/font-4f8cf492ec/files/0-7f8c54bc8554e7717c86606945ade86e322390110a88a3bb11394070c9af8386.woff2",
        "bytes": 217312,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "101",
    "excalidrawId": 10406,
    "name": "字魂101号-小确幸",
    "family": "字魂101号-小确幸",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 7169772,
    "preview": "/font-previews/101.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂101号-小确幸.ttf",
    "sourceSha256": "ac8992285d9204123fa6744299ce59c648e4b73fabed0a5a60f0ac7eff5677fc",
    "files": [
      {
        "name": "0-69c6441ae107a5c7e3a8c826631dcaa7bc144c4fee7408dc09aeb59d7367a8d9.woff2",
        "uri": "/api/library/fonts/101/files/0-69c6441ae107a5c7e3a8c826631dcaa7bc144c4fee7408dc09aeb59d7367a8d9.woff2",
        "bytes": 33856,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-21f43bd76c389da0576531b78ed3600582465b83fbc6610136f370c322b060b8.woff2",
        "uri": "/api/library/fonts/101/files/1-21f43bd76c389da0576531b78ed3600582465b83fbc6610136f370c322b060b8.woff2",
        "bytes": 3402920,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-d541d6105e6bf8f83e11c0529bfc6720d04bb936107a2c2c0ae2b124babb6e69.woff2",
        "uri": "/api/library/fonts/101/files/2-d541d6105e6bf8f83e11c0529bfc6720d04bb936107a2c2c0ae2b124babb6e69.woff2",
        "bytes": 3732996,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "110",
    "excalidrawId": 10407,
    "name": "字魂110号-武林江湖体",
    "family": "字魂110号-武林江湖体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9085536,
    "preview": "/font-previews/110.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 800,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字魂110号-武林江湖体.ttf",
    "sourceSha256": "e60dde5ff384ae5abeea47d5d6e62f135cc8352fc90afe30e465e84d99d31b12",
    "files": [
      {
        "name": "0-b849352f1996b749b26cf3b22e44f2db5cfc77f8d058095c4556cebeb1ef5d65.woff2",
        "uri": "/api/library/fonts/110/files/0-b849352f1996b749b26cf3b22e44f2db5cfc77f8d058095c4556cebeb1ef5d65.woff2",
        "bytes": 27900,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-0026,U+0028-003F,U+0041-005B,U+005D,U+0060-007E,U+2014,U+201C-201D,U+2026,U+3001-3002,U+300A-300D,U+FF01,U+FF03-FF05,U+FF08-FF0A,U+FF0C,U+FF0F,U+FF1A-FF1C,U+FF1E-FF1F,U+FF3B,U+FF3D,U+FF5B-FF5D,U+FFE5"
      },
      {
        "name": "1-2f4b6b10873c7a6dcf0e5dcddcc3fa69ff4302d40cb58811e35a5c9281138302.woff2",
        "uri": "/api/library/fonts/110/files/1-2f4b6b10873c7a6dcf0e5dcddcc3fa69ff4302d40cb58811e35a5c9281138302.woff2",
        "bytes": 2744116,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-de33ca4db661867b0886520cec64daae8af520c64e57f5540ea7cc7a53e5b470.woff2",
        "uri": "/api/library/fonts/110/files/2-de33ca4db661867b0886520cec64daae8af520c64e57f5540ea7cc7a53e5b470.woff2",
        "bytes": 3113452,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-ce0be1f5fb06879f02eacba566f8b4d74ad587f30e8404d500bf4123176e8d1d.woff2",
        "uri": "/api/library/fonts/110/files/3-ce0be1f5fb06879f02eacba566f8b4d74ad587f30e8404d500bf4123176e8d1d.woff2",
        "bytes": 3200068,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "111",
    "excalidrawId": 10408,
    "name": "字魂111号-金榜招牌体",
    "family": "字魂111号-金榜招牌体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2916252,
    "preview": "/font-previews/111.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂111号-金榜招牌体.ttf",
    "sourceSha256": "e4108ec46eca9ae6831df10efea7df194f17c202daa80f0d72696368d4fa5c90",
    "files": [
      {
        "name": "0-fb88314b61294fb00638a3da9e314b00339f8745a9605ba2d5fe290db877a6f7.woff2",
        "uri": "/api/library/fonts/111/files/0-fb88314b61294fb00638a3da9e314b00339f8745a9605ba2d5fe290db877a6f7.woff2",
        "bytes": 11080,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-2b71f02474a9b53c6b60b34193d8d2920d71d95ed0d11c3f8a3bbd74a19a6e7a.woff2",
        "uri": "/api/library/fonts/111/files/1-2b71f02474a9b53c6b60b34193d8d2920d71d95ed0d11c3f8a3bbd74a19a6e7a.woff2",
        "bytes": 2905172,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "114",
    "excalidrawId": 10409,
    "name": "字魂114号-新潮广告体",
    "family": "字魂114号-新潮广告体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2672280,
    "preview": "/font-previews/114.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂114号-新潮广告体.ttf",
    "sourceSha256": "215daf499cd1bef0627c6c04fda302538add22e30fae48916a7559b095a1cc3b",
    "files": [
      {
        "name": "0-c50d070e6032546436729ce9346b678ad22563b5fd9825b1b855349beb4b358d.woff2",
        "uri": "/api/library/fonts/114/files/0-c50d070e6032546436729ce9346b678ad22563b5fd9825b1b855349beb4b358d.woff2",
        "bytes": 2672280,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "121",
    "excalidrawId": 10410,
    "name": "字魂121号-山海手书",
    "family": "字魂121号-山海手书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 7753268,
    "preview": "/font-previews/121.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂121号-山海手书.ttf",
    "sourceSha256": "1fdb6ea664b39bbaea4b9aea7333f981cc9230c26b0b30662140c7ce70bff97a",
    "files": [
      {
        "name": "0-50a7a4242a0be3fafcf9036c71cb83edcdbd69f2fe1cbd713398ea636ed99483.woff2",
        "uri": "/api/library/fonts/121/files/0-50a7a4242a0be3fafcf9036c71cb83edcdbd69f2fe1cbd713398ea636ed99483.woff2",
        "bytes": 41004,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-5733238d426cd313a8e684322e7d5393efb16f1c128dc2f2c82c04938a6d0015.woff2",
        "uri": "/api/library/fonts/121/files/1-5733238d426cd313a8e684322e7d5393efb16f1c128dc2f2c82c04938a6d0015.woff2",
        "bytes": 2364600,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-5812dc4ac737b211221a15bea6065495b0250b6b25ed664f44010dfca7030b2a.woff2",
        "uri": "/api/library/fonts/121/files/2-5812dc4ac737b211221a15bea6065495b0250b6b25ed664f44010dfca7030b2a.woff2",
        "bytes": 2619456,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-19c87a4cc7fc91ce4deedf5dd62f0323d95c0d003fc2102e53fb185c2d9f3cf7.woff2",
        "uri": "/api/library/fonts/121/files/3-19c87a4cc7fc91ce4deedf5dd62f0323d95c0d003fc2102e53fb185c2d9f3cf7.woff2",
        "bytes": 2728208,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "123",
    "excalidrawId": 10411,
    "name": "字魂123号-功夫体",
    "family": "字魂123号-功夫体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6445380,
    "preview": "/font-previews/123.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 800,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字魂123号-功夫体.ttf",
    "sourceSha256": "b98321685630312aea69abbe05307787ed6ea06efcb14a3754bb6064dc59e113",
    "files": [
      {
        "name": "0-a8a75780f29b04c15d90ed2454657ab1fa93bb0bcb5b338585d46abfa0f9db9f.woff2",
        "uri": "/api/library/fonts/123/files/0-a8a75780f29b04c15d90ed2454657ab1fa93bb0bcb5b338585d46abfa0f9db9f.woff2",
        "bytes": 32908,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-a328731dbeea104a4329b5cd684d3a2168e0189f4ac8e7b5e25c38ade0315861.woff2",
        "uri": "/api/library/fonts/123/files/1-a328731dbeea104a4329b5cd684d3a2168e0189f4ac8e7b5e25c38ade0315861.woff2",
        "bytes": 3017236,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-b5c3956ddda9720fe5eb3f2ca8a243fe0aba6a1bcf6e7594d14e3e9e004dac77.woff2",
        "uri": "/api/library/fonts/123/files/2-b5c3956ddda9720fe5eb3f2ca8a243fe0aba6a1bcf6e7594d14e3e9e004dac77.woff2",
        "bytes": 3395236,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "140",
    "excalidrawId": 10412,
    "name": "字魂140号-狂傲行书",
    "family": "字魂140号-狂傲行书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5634496,
    "preview": "/font-previews/140.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 750,
      "descender": -250,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字魂140号-狂傲行书.ttf",
    "sourceSha256": "2143d54466f42717d568f80a0df5a816cb840ab8648de1679c64867819c98c51",
    "files": [
      {
        "name": "0-c5e3a07b07195b894c151d7e5b163c13f382fa008dd615a018a21181ea80e8ea.woff2",
        "uri": "/api/library/fonts/140/files/0-c5e3a07b07195b894c151d7e5b163c13f382fa008dd615a018a21181ea80e8ea.woff2",
        "bytes": 40080,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007B,U+007D-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-2472a72c147897f8d6baa4d9c82e62589b9967f73498a213a5c8041cea176b1d.woff2",
        "uri": "/api/library/fonts/140/files/1-2472a72c147897f8d6baa4d9c82e62589b9967f73498a213a5c8041cea176b1d.woff2",
        "bytes": 2580876,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-045381f1ae13032d00c05e6e2de05b07656a00a5379b362915a39352eef87bf2.woff2",
        "uri": "/api/library/fonts/140/files/2-045381f1ae13032d00c05e6e2de05b07656a00a5379b362915a39352eef87bf2.woff2",
        "bytes": 3013540,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "146",
    "excalidrawId": 10413,
    "name": "字魂146号-悠然字哉体",
    "family": "字魂146号-悠然字哉体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9582564,
    "preview": "/font-previews/146.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂146号-悠然字哉体.ttf",
    "sourceSha256": "fff64f4494821af447e4093d3d88de1595f2b9b986c263efa58dd8e0fd1d6fba",
    "files": [
      {
        "name": "0-c58f4dab9a4a6b1f7673289535022b559d8246dcb50774504af9b6e66077d009.woff2",
        "uri": "/api/library/fonts/146/files/0-c58f4dab9a4a6b1f7673289535022b559d8246dcb50774504af9b6e66077d009.woff2",
        "bytes": 34076,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007B,U+007D-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-8226496d1357743e37f857f5fb3ed8b3f4be88bd90b0746a133e9737228bb57a.woff2",
        "uri": "/api/library/fonts/146/files/1-8226496d1357743e37f857f5fb3ed8b3f4be88bd90b0746a133e9737228bb57a.woff2",
        "bytes": 2266736,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-2cabfb4a6219cc881ebaeb7d8a148e895faf96aed27b95582e026a620ef706ab.woff2",
        "uri": "/api/library/fonts/146/files/2-2cabfb4a6219cc881ebaeb7d8a148e895faf96aed27b95582e026a620ef706ab.woff2",
        "bytes": 2353604,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-908bcd8efabda7a6ca77f1eced7a43c9d6e81cfcc9ebac188e6739aa6ae7dbb8.woff2",
        "uri": "/api/library/fonts/146/files/3-908bcd8efabda7a6ca77f1eced7a43c9d6e81cfcc9ebac188e6739aa6ae7dbb8.woff2",
        "bytes": 2397824,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-b1c59e40eb4ed3b98dc57aa1bfb5e8846c5d6cfe7f170a4354d8bbfda0658d07.woff2",
        "uri": "/api/library/fonts/146/files/4-b1c59e40eb4ed3b98dc57aa1bfb5e8846c5d6cfe7f170a4354d8bbfda0658d07.woff2",
        "bytes": 2530324,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "168",
    "excalidrawId": 10414,
    "name": "字魂168号-小茉莉",
    "family": "字魂168号-小茉莉",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4062004,
    "preview": "/font-previews/168.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂168号-小茉莉.ttf",
    "sourceSha256": "69c2b4e9df494845d02e992eb4e0358709eb6e88490ee75cbff91588b1eb9cfc",
    "files": [
      {
        "name": "0-fb4cb8e9c501327eeecec9407272eefe0d18b3be70559ca49d76e73b8cf2fb17.woff2",
        "uri": "/api/library/fonts/168/files/0-fb4cb8e9c501327eeecec9407272eefe0d18b3be70559ca49d76e73b8cf2fb17.woff2",
        "bytes": 27216,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-ab395facbc0852c9706f9f1779c5c8a9085331a71b6e4cc744af4bc12b50066e.woff2",
        "uri": "/api/library/fonts/168/files/1-ab395facbc0852c9706f9f1779c5c8a9085331a71b6e4cc744af4bc12b50066e.woff2",
        "bytes": 4034788,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "170",
    "excalidrawId": 10415,
    "name": "字魂170号-俊逸手书",
    "family": "字魂170号-俊逸手书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 10224300,
    "preview": "/font-previews/170.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂170号-俊逸手书.ttf",
    "sourceSha256": "682bd5ccf1c2b05de28b572b614ab3b59c79efe235c2b5ae3f8114817c0ab2ec",
    "files": [
      {
        "name": "0-3dbfbba004ab4e15c4a5e2a83881d26fe3dfd3a9089372e8415b2075125f7536.woff2",
        "uri": "/api/library/fonts/170/files/0-3dbfbba004ab4e15c4a5e2a83881d26fe3dfd3a9089372e8415b2075125f7536.woff2",
        "bytes": 67596,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007B,U+007D-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-2c20040df7d1e962378aea307072cda3cb6043702d73e84a92381249013f56c5.woff2",
        "uri": "/api/library/fonts/170/files/1-2c20040df7d1e962378aea307072cda3cb6043702d73e84a92381249013f56c5.woff2",
        "bytes": 2244964,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-c4a738213829fcfd2d23df8389a48dc92332b06d35672a063e97a4b2c5707799.woff2",
        "uri": "/api/library/fonts/170/files/2-c4a738213829fcfd2d23df8389a48dc92332b06d35672a063e97a4b2c5707799.woff2",
        "bytes": 2540604,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-41788cf815a917029cbec6553323ca73e291772220d3dd64d887e43c6b49f603.woff2",
        "uri": "/api/library/fonts/170/files/3-41788cf815a917029cbec6553323ca73e291772220d3dd64d887e43c6b49f603.woff2",
        "bytes": 2579476,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-09e7cf5591aa18610bb67e34a70c2f48f7999715fa719ef661c26c54d973364f.woff2",
        "uri": "/api/library/fonts/170/files/4-09e7cf5591aa18610bb67e34a70c2f48f7999715fa719ef661c26c54d973364f.woff2",
        "bytes": 2791660,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "177",
    "excalidrawId": 10416,
    "name": "字魂177号-蓬莱手书",
    "family": "字魂177号-蓬莱手书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5746888,
    "preview": "/font-previews/177.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂177号-蓬莱手书.ttf",
    "sourceSha256": "d6df7b56fdcaef82a79f059ada4f43c9703d8319636cffcc593a976d6917d867",
    "files": [
      {
        "name": "0-61d179fd83e628210e5689def91b6f78a4c817639051e057e2f895c91a2fc186.woff2",
        "uri": "/api/library/fonts/177/files/0-61d179fd83e628210e5689def91b6f78a4c817639051e057e2f895c91a2fc186.woff2",
        "bytes": 245116,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-0396,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-0425,U+0427-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-253E,U+2540-2544,U+2546-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF0F,U+FF1A-FF20,U+FF3B-FF40,U+FF5B-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-d0cfd92803f85a76582ab4ab77d68c0dcb1d5b819805b015c46aa82c0a85b76b.woff2",
        "uri": "/api/library/fonts/177/files/1-d0cfd92803f85a76582ab4ab77d68c0dcb1d5b819805b015c46aa82c0a85b76b.woff2",
        "bytes": 2540240,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7315"
      },
      {
        "name": "2-1722c7504afdba8de8d574680352fc503bcd7acdc16026023e337621c6ba5b9f.woff2",
        "uri": "/api/library/fonts/177/files/2-1722c7504afdba8de8d574680352fc503bcd7acdc16026023e337621c6ba5b9f.woff2",
        "bytes": 2961532,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7316-9FA0"
      }
    ]
  },
  {
    "slug": "17",
    "excalidrawId": 10417,
    "name": "字魂17号-萌趣果冻体",
    "family": "字魂17号-萌趣果冻体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1655932,
    "preview": "/font-previews/17.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 810,
      "descender": -190,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字魂17号-萌趣果冻体.ttf",
    "sourceSha256": "51a0f61c04e289093485f9db0ecfc1cd724e1e8638276c8f2d256bd9d5438cc0",
    "files": [
      {
        "name": "0-6d2d9bda69cf37eb0add530994c9088bf2afebe9660ac475b442ae122f25fd1b.woff2",
        "uri": "/api/library/fonts/17/files/0-6d2d9bda69cf37eb0add530994c9088bf2afebe9660ac475b442ae122f25fd1b.woff2",
        "bytes": 1655932,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "185",
    "excalidrawId": 10418,
    "name": "字魂185号-状元榜书",
    "family": "字魂185号-状元榜书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2201676,
    "preview": "/font-previews/185.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂185号-状元榜书.ttf",
    "sourceSha256": "2265c7b25db07e1eeee5713e96a5f9904bfa8b1619ff496fb7713e65ec8df885",
    "files": [
      {
        "name": "0-d41b4c6b1b34e54493ea05223c1e45f075cc88db6fb2ead0fb443b88b012e77a.woff2",
        "uri": "/api/library/fonts/185/files/0-d41b4c6b1b34e54493ea05223c1e45f075cc88db6fb2ead0fb443b88b012e77a.woff2",
        "bytes": 2201676,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "19",
    "excalidrawId": 10419,
    "name": "字魂19号-行云飞白体",
    "family": "字魂19号-行云飞白体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5700980,
    "preview": "/font-previews/19.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂19号-行云飞白体.ttf",
    "sourceSha256": "dda33d4f6d5b052a0b2ac162e2b541f4ff10b41281a268725a8565b72c982bf4",
    "files": [
      {
        "name": "0-75aabcca3c8f4ed36a859bd2cfc7a691f61fe70644be5b511f48a9298b663c36.woff2",
        "uri": "/api/library/fonts/19/files/0-75aabcca3c8f4ed36a859bd2cfc7a691f61fe70644be5b511f48a9298b663c36.woff2",
        "bytes": 53064,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-4bf2af3a6f25933e3b7ec50d9e23d58a20590148f82af755c697bd1eaa86d87e.woff2",
        "uri": "/api/library/fonts/19/files/1-4bf2af3a6f25933e3b7ec50d9e23d58a20590148f82af755c697bd1eaa86d87e.woff2",
        "bytes": 2626744,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-4c287179594635de362a1c0e8c7022b7aa71009e378d754be8e342c176389aaa.woff2",
        "uri": "/api/library/fonts/19/files/2-4c287179594635de362a1c0e8c7022b7aa71009e378d754be8e342c176389aaa.woff2",
        "bytes": 3021172,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "206",
    "excalidrawId": 10420,
    "name": "字魂206号-江汉手书",
    "family": "字魂206号-江汉手书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 7095148,
    "preview": "/font-previews/206.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂206号-江汉手书.ttf",
    "sourceSha256": "d1d65ade7cb4dba77472fc871b50a0cf4b14c428caf91a6351204d196548dfb5",
    "files": [
      {
        "name": "0-6bf889fa567e9a62dc5133e9cb3160c5925674a401ce594615487b2d2834c2f9.woff2",
        "uri": "/api/library/fonts/206/files/0-6bf889fa567e9a62dc5133e9cb3160c5925674a401ce594615487b2d2834c2f9.woff2",
        "bytes": 31508,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-26002836af05d85f0ca3deba5fc86312a81e80d4c7728a6bf43b65332c66f617.woff2",
        "uri": "/api/library/fonts/206/files/1-26002836af05d85f0ca3deba5fc86312a81e80d4c7728a6bf43b65332c66f617.woff2",
        "bytes": 3411248,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-ddc60adccea091f81588cfe65b67a91917b450719bf5df155f547eafaba782ff.woff2",
        "uri": "/api/library/fonts/206/files/2-ddc60adccea091f81588cfe65b67a91917b450719bf5df155f547eafaba782ff.woff2",
        "bytes": 3652392,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "210",
    "excalidrawId": 10421,
    "name": "字魂210号-国风少年体",
    "family": "字魂210号-国风少年体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 8379800,
    "preview": "/font-previews/210.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂210号-国风少年体.ttf",
    "sourceSha256": "bd7f089d90359adbaf1f7ff24ffe26ff1929695f478a3bb1183cd1d9854bac51",
    "files": [
      {
        "name": "0-455a9a196eb1ac5f3dec2eaaeb3b6fe3bfabf6d38f16c455bb763296d3d126d5.woff2",
        "uri": "/api/library/fonts/210/files/0-455a9a196eb1ac5f3dec2eaaeb3b6fe3bfabf6d38f16c455bb763296d3d126d5.woff2",
        "bytes": 278172,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-20be7ae2dd51d667cf01e06e128ad601f9a4f4bc1cde4cd946fe816d47b077d5.woff2",
        "uri": "/api/library/fonts/210/files/1-20be7ae2dd51d667cf01e06e128ad601f9a4f4bc1cde4cd946fe816d47b077d5.woff2",
        "bytes": 1843116,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-271a3d900476411bba60e05f1ecefe00eed0df7794556c3e0772455d83554d4f.woff2",
        "uri": "/api/library/fonts/210/files/2-271a3d900476411bba60e05f1ecefe00eed0df7794556c3e0772455d83554d4f.woff2",
        "bytes": 2020792,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-69b93d97aa73f4032078e64b5ebb2ee74ce708d6316fa9b3625223f261bce48a.woff2",
        "uri": "/api/library/fonts/210/files/3-69b93d97aa73f4032078e64b5ebb2ee74ce708d6316fa9b3625223f261bce48a.woff2",
        "bytes": 2061732,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-fb22b7fcddbe4000ffba28529d80e6f988170b3cd319caf7fd83c4d78da08bd1.woff2",
        "uri": "/api/library/fonts/210/files/4-fb22b7fcddbe4000ffba28529d80e6f988170b3cd319caf7fd83c4d78da08bd1.woff2",
        "bytes": 2175988,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "213",
    "excalidrawId": 10422,
    "name": "字魂213号-琉璃宋",
    "family": "字魂213号-琉璃宋",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 10797832,
    "preview": "/font-previews/213.webp",
    "metrics": {
      "unitsPerEm": 950,
      "ascender": 940,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂213号-琉璃宋.ttf",
    "sourceSha256": "1ec4ee09e2f67e48c0fe6ef8b2dad4432b1e4b467141bf50df72e0b587bd3dfd",
    "files": [
      {
        "name": "0-d8e8244c545ef164d0a7ce501ddee610dc86b637a06b11ef13575e0beef288e4.woff2",
        "uri": "/api/library/fonts/213/files/0-d8e8244c545ef164d0a7ce501ddee610dc86b637a06b11ef13575e0beef288e4.woff2",
        "bytes": 119512,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-58410351b8ca2e7f40de9780d95ad2938018c868dd4b98ffd725ae51d83f5d07.woff2",
        "uri": "/api/library/fonts/213/files/1-58410351b8ca2e7f40de9780d95ad2938018c868dd4b98ffd725ae51d83f5d07.woff2",
        "bytes": 1974416,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5B9A"
      },
      {
        "name": "2-cb5353cce60f2c8e243f9c285cec53c8bf81be5d03866a2b1b4ca48659e224a8.woff2",
        "uri": "/api/library/fonts/213/files/2-cb5353cce60f2c8e243f9c285cec53c8bf81be5d03866a2b1b4ca48659e224a8.woff2",
        "bytes": 2100520,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5B9B-6A80"
      },
      {
        "name": "3-dda0d1595d15cd05bc773b82bdd97ded332adc80bd589a73462f2f5905017468.woff2",
        "uri": "/api/library/fonts/213/files/3-dda0d1595d15cd05bc773b82bdd97ded332adc80bd589a73462f2f5905017468.woff2",
        "bytes": 2124792,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6A84-7B4F"
      },
      {
        "name": "4-b488e8301374c9063ea7e030537187b996876830b4ec25f418ef8ff764703e36.woff2",
        "uri": "/api/library/fonts/213/files/4-b488e8301374c9063ea7e030537187b996876830b4ec25f418ef8ff764703e36.woff2",
        "bytes": 2193312,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7B50-8C22"
      },
      {
        "name": "5-001a6380c108ea4f354494d0bc274233a7267994436be57cbae71926bbdab100.woff2",
        "uri": "/api/library/fonts/213/files/5-001a6380c108ea4f354494d0bc274233a7267994436be57cbae71926bbdab100.woff2",
        "bytes": 2285280,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8C23-9FA0"
      }
    ]
  },
  {
    "slug": "225",
    "excalidrawId": 10423,
    "name": "字魂225号-暮云手书",
    "family": "字魂225号-暮云手书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 7789468,
    "preview": "/font-previews/225.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂225号-暮云手书.ttf",
    "sourceSha256": "2a8e983f85917ac2ba0771aee8e3d58d9304ad7bc352ff8c4c49f5fb47610cd9",
    "files": [
      {
        "name": "0-508b12ba784045f1a0173a3891a1c0ee448ee8dc7b733bb16bab45c4dae4c5a2.woff2",
        "uri": "/api/library/fonts/225/files/0-508b12ba784045f1a0173a3891a1c0ee448ee8dc7b733bb16bab45c4dae4c5a2.woff2",
        "bytes": 74852,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+2500,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-b13f77b1cfeec4a731f7122389b39877c174eaaf9b92186c19fdb91ba5c9bac5.woff2",
        "uri": "/api/library/fonts/225/files/1-b13f77b1cfeec4a731f7122389b39877c174eaaf9b92186c19fdb91ba5c9bac5.woff2",
        "bytes": 2344008,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6534"
      },
      {
        "name": "2-97057d1f63b652a9e3ec8ad0b2e645d34609cbee75100d67221007f751f68df0.woff2",
        "uri": "/api/library/fonts/225/files/2-97057d1f63b652a9e3ec8ad0b2e645d34609cbee75100d67221007f751f68df0.woff2",
        "bytes": 2569688,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6535-80EC"
      },
      {
        "name": "3-e8ff74c0ff0cf8830d17232f254ae4658d35a252ed46f22bd5f3a8c6a57b7d76.woff2",
        "uri": "/api/library/fonts/225/files/3-e8ff74c0ff0cf8830d17232f254ae4658d35a252ed46f22bd5f3a8c6a57b7d76.woff2",
        "bytes": 2800920,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80ED-9FA0"
      }
    ]
  },
  {
    "slug": "226",
    "excalidrawId": 10424,
    "name": "字魂226号-国潮手书（混沌版）",
    "family": "字魂226号-国潮手书（混沌版）",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2968980,
    "preview": "/font-previews/226.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂226号-国潮手书（混沌版）.ttf",
    "sourceSha256": "4564afee73bdc046050e2a3e884d92acfa82c7a25a33b8ae4d39284d02e67153",
    "files": [
      {
        "name": "0-f84d9acc5f66b86f7977b5dbbaf215c4a09280ff0150ccdc4476ee8817b43caf.woff2",
        "uri": "/api/library/fonts/226/files/0-f84d9acc5f66b86f7977b5dbbaf215c4a09280ff0150ccdc4476ee8817b43caf.woff2",
        "bytes": 18912,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-1d3af3bf2f817e576326de2d79e72bd1aa72af7e6cfd9d846af9672d452f15ff.woff2",
        "uri": "/api/library/fonts/226/files/1-1d3af3bf2f817e576326de2d79e72bd1aa72af7e6cfd9d846af9672d452f15ff.woff2",
        "bytes": 2950068,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "239",
    "excalidrawId": 10425,
    "name": "字魂239号-御风手书",
    "family": "字魂239号-御风手书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 8747636,
    "preview": "/font-previews/239.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂239号-御风手书.ttf",
    "sourceSha256": "9f152d7f145e261541b911fe0b6dd3212628d53128da7b2811dd06cc492c5981",
    "files": [
      {
        "name": "0-5444bd91f54d7146aeab5278dbf7c64f5742109342ddf671dea53aaa9b484d92.woff2",
        "uri": "/api/library/fonts/239/files/0-5444bd91f54d7146aeab5278dbf7c64f5742109342ddf671dea53aaa9b484d92.woff2",
        "bytes": 218792,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-bdaa299431fdf96151a647e8a51311c0a3d44edc853c1ec543b669392336fcd1.woff2",
        "uri": "/api/library/fonts/239/files/1-bdaa299431fdf96151a647e8a51311c0a3d44edc853c1ec543b669392336fcd1.woff2",
        "bytes": 1832076,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-546655d9417aa3ff181bd46c1cb14d1f4bfef80ca69291013d8202fd8ad32396.woff2",
        "uri": "/api/library/fonts/239/files/2-546655d9417aa3ff181bd46c1cb14d1f4bfef80ca69291013d8202fd8ad32396.woff2",
        "bytes": 2240264,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-83a1835bac0aae2803285c99c8f603595d9087504339b7385fac680aa483403a.woff2",
        "uri": "/api/library/fonts/239/files/3-83a1835bac0aae2803285c99c8f603595d9087504339b7385fac680aa483403a.woff2",
        "bytes": 2163308,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-eafeadbeec264be0eb1808c4fcc3bd7c4ac48e03f3f54bc5168b176f31493d34.woff2",
        "uri": "/api/library/fonts/239/files/4-eafeadbeec264be0eb1808c4fcc3bd7c4ac48e03f3f54bc5168b176f31493d34.woff2",
        "bytes": 2293196,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "240",
    "excalidrawId": 10426,
    "name": "字魂240号-清梦手书",
    "family": "字魂240号-清梦手书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9170252,
    "preview": "/font-previews/240.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂240号-清梦手书.ttf",
    "sourceSha256": "8b2cec60fe0faeb2fe235a8bf1ca8ca6e4fed7e790c52fe9d31e441b62a5b0e1",
    "files": [
      {
        "name": "0-df1257ac631aa9c19c9bac391c8a9f01954b7498e1f83db331e172ff032754f8.woff2",
        "uri": "/api/library/fonts/240/files/0-df1257ac631aa9c19c9bac391c8a9f01954b7498e1f83db331e172ff032754f8.woff2",
        "bytes": 231664,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-e1448407b1ff0bc039f7bec9a11f04406affb6c646c24a3bc9282aaa7ec9d11a.woff2",
        "uri": "/api/library/fonts/240/files/1-e1448407b1ff0bc039f7bec9a11f04406affb6c646c24a3bc9282aaa7ec9d11a.woff2",
        "bytes": 2292064,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-5a143229e50066030c98084f01d0fece3ba4d750530c3cf3d684bb0dbb17b8a0.woff2",
        "uri": "/api/library/fonts/240/files/2-5a143229e50066030c98084f01d0fece3ba4d750530c3cf3d684bb0dbb17b8a0.woff2",
        "bytes": 2361552,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-8f55bc80d94e528bc6dff2decfc62abb6d31d5e44973619b162a6764dbf74101.woff2",
        "uri": "/api/library/fonts/240/files/3-8f55bc80d94e528bc6dff2decfc62abb6d31d5e44973619b162a6764dbf74101.woff2",
        "bytes": 2156296,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-b2738e0b93d79e7c59d416a5513a0ae2de7e1ec2e333c3f2c830cdc5e170a2cb.woff2",
        "uri": "/api/library/fonts/240/files/4-b2738e0b93d79e7c59d416a5513a0ae2de7e1ec2e333c3f2c830cdc5e170a2cb.woff2",
        "bytes": 2128676,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "245",
    "excalidrawId": 10427,
    "name": "字魂245号-飞羽行书",
    "family": "字魂245号-飞羽行书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 8727764,
    "preview": "/font-previews/245.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂245号-飞羽行书.ttf",
    "sourceSha256": "0ef02293d6ef943927b5f0df5625cd0e252abc4795590853a2e3c03fa77adc37",
    "files": [
      {
        "name": "0-37fb81cecab0a29d5e531e043a2a712c35de63f5b4a1a95232fd4949abcd00d9.woff2",
        "uri": "/api/library/fonts/245/files/0-37fb81cecab0a29d5e531e043a2a712c35de63f5b4a1a95232fd4949abcd00d9.woff2",
        "bytes": 280660,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-23e86f76f98a5dba01a24efe771d33093dab8d606700a94d5fe0ff441fbe5cc1.woff2",
        "uri": "/api/library/fonts/245/files/1-23e86f76f98a5dba01a24efe771d33093dab8d606700a94d5fe0ff441fbe5cc1.woff2",
        "bytes": 1813108,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-2e43f3f853e59135cf8e4075e0024ebd51746945bb8c451b8df4b74e3f69a78f.woff2",
        "uri": "/api/library/fonts/245/files/2-2e43f3f853e59135cf8e4075e0024ebd51746945bb8c451b8df4b74e3f69a78f.woff2",
        "bytes": 2136548,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-70066d17139df13e211dfb478d7ae4465900ef13d23fd775c8c3c4a54afdf595.woff2",
        "uri": "/api/library/fonts/245/files/3-70066d17139df13e211dfb478d7ae4465900ef13d23fd775c8c3c4a54afdf595.woff2",
        "bytes": 2127212,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-312f664f401e7b9103d85a7d699ce7d4e66dd8305fc02ac3127362414c8ccd57.woff2",
        "uri": "/api/library/fonts/245/files/4-312f664f401e7b9103d85a7d699ce7d4e66dd8305fc02ac3127362414c8ccd57.woff2",
        "bytes": 2370236,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "24",
    "excalidrawId": 10428,
    "name": "字魂24号-镇魂手书",
    "family": "字魂24号-镇魂手书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 11324612,
    "preview": "/font-previews/24.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂24号-镇魂手书.ttf",
    "sourceSha256": "f4e28d87a72b865de98cb6f987ca71a54c144b060b8efd6ccc625ac2b2fcc7c5",
    "files": [
      {
        "name": "0-05a048c723647d7a82471ebcea6ee56baa76e6125a66ac2a420493ac1d507430.woff2",
        "uri": "/api/library/fonts/24/files/0-05a048c723647d7a82471ebcea6ee56baa76e6125a66ac2a420493ac1d507430.woff2",
        "bytes": 147016,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-bf0312a8b72e3d2a08b234ba5474d1e6621912f3d4085ac9385d704afac99f33.woff2",
        "uri": "/api/library/fonts/24/files/1-bf0312a8b72e3d2a08b234ba5474d1e6621912f3d4085ac9385d704afac99f33.woff2",
        "bytes": 2475280,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F6A"
      },
      {
        "name": "2-fe6d87862175f3342c5d86b2b4d1da151f933bc5f36653da6c075d04cfceb305.woff2",
        "uri": "/api/library/fonts/24/files/2-fe6d87862175f3342c5d86b2b4d1da151f933bc5f36653da6c075d04cfceb305.woff2",
        "bytes": 2835536,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6C-7317"
      },
      {
        "name": "3-2ce7c23d8e33e51a3a217ad02ce8d4e1478e2a62060a3a9b1b1b73a47bb0956b.woff2",
        "uri": "/api/library/fonts/24/files/3-2ce7c23d8e33e51a3a217ad02ce8d4e1478e2a62060a3a9b1b1b73a47bb0956b.woff2",
        "bytes": 2893040,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+731B-8709"
      },
      {
        "name": "4-5b14d362234cb1e67731f30e3aa8a5bc5cd119e42e8bb691303c9464c8cae050.woff2",
        "uri": "/api/library/fonts/24/files/4-5b14d362234cb1e67731f30e3aa8a5bc5cd119e42e8bb691303c9464c8cae050.woff2",
        "bytes": 2973740,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+870A-9FA0"
      }
    ]
  },
  {
    "slug": "34",
    "excalidrawId": 10429,
    "name": "字魂34号-少年和风体",
    "family": "字魂34号-少年和风体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 7287180,
    "preview": "/font-previews/34.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 800,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字魂34号-少年和风体.ttf",
    "sourceSha256": "39ba724b7ac8daa7a0af0e472a14a40dca7c48c2aff9a905484dfbdbe18bcfb7",
    "files": [
      {
        "name": "0-5b3318617df26c5ca815d0cf4d8662b71b9fb2d184d215a55b65bd670408a140.woff2",
        "uri": "/api/library/fonts/34/files/0-5b3318617df26c5ca815d0cf4d8662b71b9fb2d184d215a55b65bd670408a140.woff2",
        "bytes": 40944,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007B,U+007D-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-4f3fee6ff9a61ee182337ab320e3c836261be3ed2d0799c982252f1d8df06b18.woff2",
        "uri": "/api/library/fonts/34/files/1-4f3fee6ff9a61ee182337ab320e3c836261be3ed2d0799c982252f1d8df06b18.woff2",
        "bytes": 3402024,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-2a4bd6950d70813677b2da78494368a2305b8b4c9c043214fa9feef2b7cf1e27.woff2",
        "uri": "/api/library/fonts/34/files/2-2a4bd6950d70813677b2da78494368a2305b8b4c9c043214fa9feef2b7cf1e27.woff2",
        "bytes": 3844212,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "43",
    "excalidrawId": 10430,
    "name": "字魂43号-国潮手书",
    "family": "字魂43号-国潮手书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 8765860,
    "preview": "/font-previews/43.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂43号-国潮手书.ttf",
    "sourceSha256": "4b45aa253e6b775f623ef6fe017100b572fdd3e49d17da08224ee16552edb9d8",
    "files": [
      {
        "name": "0-6781e28b94ec9ac00f2eadb55f701f69a7ae768fcd14511c12386a3c551761d3.woff2",
        "uri": "/api/library/fonts/43/files/0-6781e28b94ec9ac00f2eadb55f701f69a7ae768fcd14511c12386a3c551761d3.woff2",
        "bytes": 42436,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-5a97d1eacee0aafeb7b404dd0af4c4f5d6564817a4d4a5331f9b4ed985f1d3b9.woff2",
        "uri": "/api/library/fonts/43/files/1-5a97d1eacee0aafeb7b404dd0af4c4f5d6564817a4d4a5331f9b4ed985f1d3b9.woff2",
        "bytes": 2748424,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-bf3e21127992b78df954ae0b57f8896e63c0db7fec8b487ff496ac9e9ed464a8.woff2",
        "uri": "/api/library/fonts/43/files/2-bf3e21127992b78df954ae0b57f8896e63c0db7fec8b487ff496ac9e9ed464a8.woff2",
        "bytes": 2899552,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-77d92f0eafbe2ab68ca6f63716e55bb2887bdd681aee6c4b5f935cee58495bd3.woff2",
        "uri": "/api/library/fonts/43/files/3-77d92f0eafbe2ab68ca6f63716e55bb2887bdd681aee6c4b5f935cee58495bd3.woff2",
        "bytes": 3075448,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "49",
    "excalidrawId": 10431,
    "name": "字魂49号-逍遥行书",
    "family": "字魂49号-逍遥行书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 12873860,
    "preview": "/font-previews/49.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂49号-逍遥行书.ttf",
    "sourceSha256": "c175838dd53604d7850371134a3a6086d8df5bd1c125f595210b7fbc37bf6da1",
    "files": [
      {
        "name": "0-54060ac728450c009e626e0dc2ddcc1afe4e68452ad9301818117eb7446e1790.woff2",
        "uri": "/api/library/fonts/49/files/0-54060ac728450c009e626e0dc2ddcc1afe4e68452ad9301818117eb7446e1790.woff2",
        "bytes": 41960,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-71765a0342a7b9ad22b9fe30199ead6d29739d5b3f366cf885b3ff42de12e55c.woff2",
        "uri": "/api/library/fonts/49/files/1-71765a0342a7b9ad22b9fe30199ead6d29739d5b3f366cf885b3ff42de12e55c.woff2",
        "bytes": 2399884,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5B99"
      },
      {
        "name": "2-4e7b80cbc240859c7b2e344879d326e2564b269bf26304e03cc032f53b4c38b4.woff2",
        "uri": "/api/library/fonts/49/files/2-4e7b80cbc240859c7b2e344879d326e2564b269bf26304e03cc032f53b4c38b4.woff2",
        "bytes": 2487568,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5B9A-6A80"
      },
      {
        "name": "3-eb74a6a0f5e36c969052de1bf1ca4c0b9dfe06b4b0de181f4d1b0e115d126523.woff2",
        "uri": "/api/library/fonts/49/files/3-eb74a6a0f5e36c969052de1bf1ca4c0b9dfe06b4b0de181f4d1b0e115d126523.woff2",
        "bytes": 2529664,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6A84-7B4F"
      },
      {
        "name": "4-823e1a8948b78836e6e91798bad69bd688fb78fc325e7d83f024839b1aedf719.woff2",
        "uri": "/api/library/fonts/49/files/4-823e1a8948b78836e6e91798bad69bd688fb78fc325e7d83f024839b1aedf719.woff2",
        "bytes": 2505592,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7B50-8C23"
      },
      {
        "name": "5-635e9b4728bcbc9f634bb75dd6c9e22690162cb4a7533b5bd3a3f6cc3e6bae61.woff2",
        "uri": "/api/library/fonts/49/files/5-635e9b4728bcbc9f634bb75dd6c9e22690162cb4a7533b5bd3a3f6cc3e6bae61.woff2",
        "bytes": 2909192,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8C24-9FA0"
      }
    ]
  },
  {
    "slug": "50",
    "excalidrawId": 10432,
    "name": "字魂50号-白鸽天行体",
    "family": "字魂50号-白鸽天行体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9768592,
    "preview": "/font-previews/50.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂50号-白鸽天行体.ttf",
    "sourceSha256": "50744c6a8a94177cff21649c99c003d898a0ccef99b3fe2e1c5f9074ec5c7bab",
    "files": [
      {
        "name": "0-130b95bf92dc642502effadc84656f611792ac9f7dfc7d65eed1557f745d26de.woff2",
        "uri": "/api/library/fonts/50/files/0-130b95bf92dc642502effadc84656f611792ac9f7dfc7d65eed1557f745d26de.woff2",
        "bytes": 93568,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+2500,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-38636f3363d5f47095e39d6f07da0475dc6683b147e5eb418a826831997ed1c4.woff2",
        "uri": "/api/library/fonts/50/files/1-38636f3363d5f47095e39d6f07da0475dc6683b147e5eb418a826831997ed1c4.woff2",
        "bytes": 2817656,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-21bd64fe7756c0253e7dbb20d6c058b0594bc0021c32d47953e979ef63de9dbb.woff2",
        "uri": "/api/library/fonts/50/files/2-21bd64fe7756c0253e7dbb20d6c058b0594bc0021c32d47953e979ef63de9dbb.woff2",
        "bytes": 3225220,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-5c25e0f6e6462bdde029f99bcf20ff4a27f9444152e0e1bfade21f73a46d9704.woff2",
        "uri": "/api/library/fonts/50/files/3-5c25e0f6e6462bdde029f99bcf20ff4a27f9444152e0e1bfade21f73a46d9704.woff2",
        "bytes": 3632148,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "52",
    "excalidrawId": 10433,
    "name": "字魂52号-阿开漫画体",
    "family": "字魂52号-阿开漫画体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4201768,
    "preview": "/font-previews/52.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂52号-阿开漫画体.ttf",
    "sourceSha256": "8a4286f732b44b9fd05a660bcb70e6baa983d3d497bc18448b5f10d0e0555e5d",
    "files": [
      {
        "name": "0-c2f1ab48adb1bc6aa53dc159cf2d0823fb194f27bd0f2b499e1f403ce1d2b214.woff2",
        "uri": "/api/library/fonts/52/files/0-c2f1ab48adb1bc6aa53dc159cf2d0823fb194f27bd0f2b499e1f403ce1d2b214.woff2",
        "bytes": 17476,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-934854aebd331a8893ddcd170028a9bd82caa021d8af42ba9a12bef951bda691.woff2",
        "uri": "/api/library/fonts/52/files/1-934854aebd331a8893ddcd170028a9bd82caa021d8af42ba9a12bef951bda691.woff2",
        "bytes": 4184292,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "53",
    "excalidrawId": 10434,
    "name": "字魂53号-云霄体",
    "family": "字魂53号-云霄体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4500844,
    "preview": "/font-previews/53.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂53号-云霄体.ttf",
    "sourceSha256": "f0e232b5278114f9dad50bce3c51239f2019a9257d0decda86cd74afdf6639c1",
    "files": [
      {
        "name": "0-5e582ddae0b90e8a891681387930f99473c7838017921c3cefdb15bea1ef39ea.woff2",
        "uri": "/api/library/fonts/53/files/0-5e582ddae0b90e8a891681387930f99473c7838017921c3cefdb15bea1ef39ea.woff2",
        "bytes": 26184,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-7e2469e708eaad9eff26ce5d3f987d1a6cef92ef05a26e09cb0d4b705e8fb082.woff2",
        "uri": "/api/library/fonts/53/files/1-7e2469e708eaad9eff26ce5d3f987d1a6cef92ef05a26e09cb0d4b705e8fb082.woff2",
        "bytes": 4474660,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "55",
    "excalidrawId": 10435,
    "name": "字魂55号-龙吟手书",
    "family": "字魂55号-龙吟手书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 7628576,
    "preview": "/font-previews/55.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 800,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字魂55号-龙吟手书.ttf",
    "sourceSha256": "9ba478a8d492770e4251d2fa2f9ba92188727c2182f3aa4dc9f9563b38fecc75",
    "files": [
      {
        "name": "0-db594b81d8e5787a0da9f3d94db4c0b942e9b7f0e83c0f9f7da55a978411f781.woff2",
        "uri": "/api/library/fonts/55/files/0-db594b81d8e5787a0da9f3d94db4c0b942e9b7f0e83c0f9f7da55a978411f781.woff2",
        "bytes": 32928,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-003F,U+0041-005B,U+005D,U+005F-007E,U+02C9,U+2014,U+2018-2019,U+201C-201D,U+2026,U+2033,U+3001-3002,U+3008-300D,U+FF01,U+FF04,U+FF08-FF09,U+FF0C,U+FF1A-FF1B,U+FF1F,U+FFE3,U+FFE5"
      },
      {
        "name": "1-3c5ed31037f8e106b68fed6ced8c26083e1d85f9f8420577bbaa779f73450908.woff2",
        "uri": "/api/library/fonts/55/files/1-3c5ed31037f8e106b68fed6ced8c26083e1d85f9f8420577bbaa779f73450908.woff2",
        "bytes": 2368616,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6534"
      },
      {
        "name": "2-43ee3669396c0c39bc8ad005020249b1899b478830ce181471fec1e5faed2444.woff2",
        "uri": "/api/library/fonts/55/files/2-43ee3669396c0c39bc8ad005020249b1899b478830ce181471fec1e5faed2444.woff2",
        "bytes": 2540092,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6535-80EB"
      },
      {
        "name": "3-f8cda091ddb1cbb38fcd3d4581ce898b3909fa93d9ad8afba5703b98b7613b5d.woff2",
        "uri": "/api/library/fonts/55/files/3-f8cda091ddb1cbb38fcd3d4581ce898b3909fa93d9ad8afba5703b98b7613b5d.woff2",
        "bytes": 2686940,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EC-9FA0"
      }
    ]
  },
  {
    "slug": "56",
    "excalidrawId": 10436,
    "name": "字魂56号-洪亮毛笔隶书简体",
    "family": "字魂56号-洪亮毛笔隶书简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2126092,
    "preview": "/font-previews/56.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂56号-洪亮毛笔隶书简体.ttf",
    "sourceSha256": "069321f661463413a2fb78a1d9a9edafbdb075705df8854302c1c64278f409a6",
    "files": [
      {
        "name": "0-caf948785e7e3426d85a4939fdd86bd634f6de78b44f4c3166bc15eece28c0a8.woff2",
        "uri": "/api/library/fonts/56/files/0-caf948785e7e3426d85a4939fdd86bd634f6de78b44f4c3166bc15eece28c0a8.woff2",
        "bytes": 2126092,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "62",
    "excalidrawId": 10437,
    "name": "字魂62号-瘦金体",
    "family": "字魂62号-瘦金体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2827180,
    "preview": "/font-previews/62.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂62号-瘦金体.ttf",
    "sourceSha256": "47187ab5a5114e37936d91172da9b8b6a68a110af534928115577877b411074a",
    "files": [
      {
        "name": "0-68727a33fbdb840af2dfe769703693dd7f7f00cfadf1cbb2e202d4f2a77e56e0.woff2",
        "uri": "/api/library/fonts/62/files/0-68727a33fbdb840af2dfe769703693dd7f7f00cfadf1cbb2e202d4f2a77e56e0.woff2",
        "bytes": 2827180,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "64",
    "excalidrawId": 10438,
    "name": "字魂64号-萌趣软糖体",
    "family": "字魂64号-萌趣软糖体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2467840,
    "preview": "/font-previews/64.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂64号-萌趣软糖体.ttf",
    "sourceSha256": "d9c71b5c7b566223c76b6fbac3f5a8dc34c721500378456aff1e1ea93c3d168e",
    "files": [
      {
        "name": "0-ffeca557b071a7aaa8a2f05f1b3aa361ef4983c530a0bf2c841f89f1a7f9196a.woff2",
        "uri": "/api/library/fonts/64/files/0-ffeca557b071a7aaa8a2f05f1b3aa361ef4983c530a0bf2c841f89f1a7f9196a.woff2",
        "bytes": 20760,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007B,U+007D-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-4730185ae660907b329bc6b7bf83d38454c4454d29113cf676475396beba45fd.woff2",
        "uri": "/api/library/fonts/64/files/1-4730185ae660907b329bc6b7bf83d38454c4454d29113cf676475396beba45fd.woff2",
        "bytes": 2447080,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "71",
    "excalidrawId": 10439,
    "name": "字魂71号-御守锦书",
    "family": "字魂71号-御守锦书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 6851364,
    "preview": "/font-previews/71.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂71号-御守锦书.ttf",
    "sourceSha256": "e5124bc4e5aa43a71f39d769eb03a6558f2bbdd6219254c5ea7856e4ca2487fc",
    "files": [
      {
        "name": "0-9c9b37799bb88a765b4b05d821cc6a9c6af7b6f5b140b252d62958b102ae9ca0.woff2",
        "uri": "/api/library/fonts/71/files/0-9c9b37799bb88a765b4b05d821cc6a9c6af7b6f5b140b252d62958b102ae9ca0.woff2",
        "bytes": 23176,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-2730bcc02f6ba296cc6cfe31518871cc4f14d4b5e705cd858699ead14d55e3be.woff2",
        "uri": "/api/library/fonts/71/files/1-2730bcc02f6ba296cc6cfe31518871cc4f14d4b5e705cd858699ead14d55e3be.woff2",
        "bytes": 3173840,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-9633229eb51d3c41aa71e9560c556261d199d27e8f9b25449eab5ba3892e2664.woff2",
        "uri": "/api/library/fonts/71/files/2-9633229eb51d3c41aa71e9560c556261d199d27e8f9b25449eab5ba3892e2664.woff2",
        "bytes": 3654348,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "74",
    "excalidrawId": 10440,
    "name": "字魂74号-飞墨手书",
    "family": "字魂74号-飞墨手书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 7754084,
    "preview": "/font-previews/74.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 850,
      "descender": -150,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字魂74号-飞墨手书.ttf",
    "sourceSha256": "1e116dcbb6f98764d45aae9e73a48ac0b21b6b129e6287d23b8b2f75c6380ba8",
    "files": [
      {
        "name": "0-2064c42695a72ed72ea5ff665c0252057b5c1b11f121dd62a018d38a09e76054.woff2",
        "uri": "/api/library/fonts/74/files/0-2064c42695a72ed72ea5ff665c0252057b5c1b11f121dd62a018d38a09e76054.woff2",
        "bytes": 55488,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-003F,U+0041-005B,U+005D,U+005F,U+0061-007E,U+2018,U+201C-201D,U+2026,U+3001-3002,U+3008-300D,U+FF01,U+FF08-FF09,U+FF0C,U+FF1A-FF1B,U+FF1F,U+FFE3,U+FFE5"
      },
      {
        "name": "1-15b424757fdc8454ab005ba0edc2d5f1eb414e8baf55053e46da254210f030de.woff2",
        "uri": "/api/library/fonts/74/files/1-15b424757fdc8454ab005ba0edc2d5f1eb414e8baf55053e46da254210f030de.woff2",
        "bytes": 2310620,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-e0c75ee8890232e43e793187c5046a39b728db0a5266ab5d531e307bf70e1537.woff2",
        "uri": "/api/library/fonts/74/files/2-e0c75ee8890232e43e793187c5046a39b728db0a5266ab5d531e307bf70e1537.woff2",
        "bytes": 2544712,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-470e4f05ab126351536c2d0dcc8ae8663b000e4c74850e1a53fdc712182de66f.woff2",
        "uri": "/api/library/fonts/74/files/3-470e4f05ab126351536c2d0dcc8ae8663b000e4c74850e1a53fdc712182de66f.woff2",
        "bytes": 2843264,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "79",
    "excalidrawId": 10441,
    "name": "字魂79号-萌趣奶油体",
    "family": "字魂79号-萌趣奶油体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4672200,
    "preview": "/font-previews/79.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂79号-萌趣奶油体.ttf",
    "sourceSha256": "a75ecee0ea53efa6e450294f3a1c66e60c30be87d3491657a0c2a80a057cda41",
    "files": [
      {
        "name": "0-d1302561c81f2632b60a026e52e26aef2ed0e85d2d2ff7178baf4ff70280739e.woff2",
        "uri": "/api/library/fonts/79/files/0-d1302561c81f2632b60a026e52e26aef2ed0e85d2d2ff7178baf4ff70280739e.woff2",
        "bytes": 18852,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-b12574166c2d436ace61eb15f7c455280b8659a898438069c3d38e6f4b276792.woff2",
        "uri": "/api/library/fonts/79/files/1-b12574166c2d436ace61eb15f7c455280b8659a898438069c3d38e6f4b276792.woff2",
        "bytes": 4653348,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "80",
    "excalidrawId": 10442,
    "name": "字魂80号-萌趣小鱼体",
    "family": "字魂80号-萌趣小鱼体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 8325572,
    "preview": "/font-previews/80.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂80号-萌趣小鱼体.ttf",
    "sourceSha256": "2c2d96f0b29a8c56802b0906566ef75ff695cb6a7ed299ce4152f6bfd6c5241d",
    "files": [
      {
        "name": "0-bdc8d530395efe2d00e5cea519b1039859f823c1537a0efff45d2a1b712d134f.woff2",
        "uri": "/api/library/fonts/80/files/0-bdc8d530395efe2d00e5cea519b1039859f823c1537a0efff45d2a1b712d134f.woff2",
        "bytes": 48544,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+2605,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-1901fcb7970c35ff9eedd7ac17ecb3ce3eefffba5887de093c9453a370e2c58d.woff2",
        "uri": "/api/library/fonts/80/files/1-1901fcb7970c35ff9eedd7ac17ecb3ce3eefffba5887de093c9453a370e2c58d.woff2",
        "bytes": 2593396,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-16d817b120e78e61531589c50284905a3e4ace849695006f386fe9a3e7a7abe4.woff2",
        "uri": "/api/library/fonts/80/files/2-16d817b120e78e61531589c50284905a3e4ace849695006f386fe9a3e7a7abe4.woff2",
        "bytes": 2805284,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-edc1a7ec8b83db459cad6edf98a3df580fdcfc10d4810c91a583787574b935d8.woff2",
        "uri": "/api/library/fonts/80/files/3-edc1a7ec8b83db459cad6edf98a3df580fdcfc10d4810c91a583787574b935d8.woff2",
        "bytes": 2878348,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "88",
    "excalidrawId": 10443,
    "name": "字魂88号-漆书",
    "family": "字魂88号-漆书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2909316,
    "preview": "/font-previews/88.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 850,
      "descender": -150,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字魂88号-漆书.ttf",
    "sourceSha256": "4183b554111c0eba9795a3760c749fae5262455577cdb741639fe6342b178dc5",
    "files": [
      {
        "name": "0-9ea6e4d4ab193c10a559d8526ca83a74744bd53cdfaf0ddd41d1df95cb3ba14c.woff2",
        "uri": "/api/library/fonts/88/files/0-9ea6e4d4ab193c10a559d8526ca83a74744bd53cdfaf0ddd41d1df95cb3ba14c.woff2",
        "bytes": 2909316,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "96",
    "excalidrawId": 10444,
    "name": "字魂96号-虎啸手书",
    "family": "字魂96号-虎啸手书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9951016,
    "preview": "/font-previews/96.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 800,
      "descender": -200,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字魂96号-虎啸手书.ttf",
    "sourceSha256": "e14ea9a9e6206d69d3e413e4c954e086512ff8d8cf3e1f8972dc5ed270ff1061",
    "files": [
      {
        "name": "0-f9c8d0204c7e7c1f8277d59ec32d9cdac406f555e088f037d3ef5dd2d8ba5a35.woff2",
        "uri": "/api/library/fonts/96/files/0-f9c8d0204c7e7c1f8277d59ec32d9cdac406f555e088f037d3ef5dd2d8ba5a35.woff2",
        "bytes": 73504,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-27be1a9fafeb4562917137dc40e14fa7d4610c8e0c3881f5e54209203d35fc7a.woff2",
        "uri": "/api/library/fonts/96/files/1-27be1a9fafeb4562917137dc40e14fa7d4610c8e0c3881f5e54209203d35fc7a.woff2",
        "bytes": 2923872,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-14e0772c6fce98794310311ff2b8e365ebc52dea27bc55660c2117c237bcdb56.woff2",
        "uri": "/api/library/fonts/96/files/2-14e0772c6fce98794310311ff2b8e365ebc52dea27bc55660c2117c237bcdb56.woff2",
        "bytes": 3250688,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-f331959ad19b9b8bd4b4d51907195a424f03486a2e7d54d0f8c56b4a97923985.woff2",
        "uri": "/api/library/fonts/96/files/3-f331959ad19b9b8bd4b4d51907195a424f03486a2e7d54d0f8c56b4a97923985.woff2",
        "bytes": 3702952,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "99",
    "excalidrawId": 10445,
    "name": "字魂99号-仝斌手书",
    "family": "字魂99号-仝斌手书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3501712,
    "preview": "/font-previews/99.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -200,
      "lineHeight": 1.2
    },
    "source": "其余512款\\其余512款\\字魂99号-仝斌手书.ttf",
    "sourceSha256": "4c2c3bb965ce0d55aa6a82158b725a15ff1e1797a3bf7283e7613dea3ddef5be",
    "files": [
      {
        "name": "0-f7eaf398932462a02988c794c3cb46e330300843cc8db2fc89e76eecf676acb5.woff2",
        "uri": "/api/library/fonts/99/files/0-f7eaf398932462a02988c794c3cb46e330300843cc8db2fc89e76eecf676acb5.woff2",
        "bytes": 28796,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00F7,U+02C7,U+02C9,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2211,U+221A,U+221E,U+2225,U+2227-2228,U+222E,U+2248,U+2260,U+2264-2265,U+226E-226F,U+3001-3003,U+3008-3011,U+3014-3017,U+FF01-FF0A,U+FF0C-FF0F,U+FF1A-FF1C,U+FF1E-FF20,U+FF3B-FF40,U+FF5B,U+FF5D,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-a6554148a2bcb7d9c458e67ed03ec28f60cf6eac6ab9b6501b66f185c3786419.woff2",
        "uri": "/api/library/fonts/99/files/1-a6554148a2bcb7d9c458e67ed03ec28f60cf6eac6ab9b6501b66f185c3786419.woff2",
        "bytes": 3472916,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-75f04c2114",
    "excalidrawId": 10446,
    "name": "字魂漆书",
    "family": "字魂漆书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2911292,
    "preview": "/font-previews/font-75f04c2114.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 850,
      "descender": -150,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\字魂漆书.ttf",
    "sourceSha256": "75f04c211495a87c98071d8bf06c608dbd56032c7766724a5b7829fd5964597d",
    "files": [
      {
        "name": "0-d11938f4e6a0d98e288f01849dd9b9f41d1ff65715eda71fd4771de3eadd5715.woff2",
        "uri": "/api/library/fonts/font-75f04c2114/files/0-d11938f4e6a0d98e288f01849dd9b9f41d1ff65715eda71fd4771de3eadd5715.woff2",
        "bytes": 2911292,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-1b9ee8de87",
    "excalidrawId": 10447,
    "name": "孙过庭草书",
    "family": "孙过庭草书",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1224360,
    "preview": "/font-previews/font-1b9ee8de87.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 218,
      "descender": -38,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\孙过庭草书.TTF",
    "sourceSha256": "1b9ee8de875bae21946bbc1f2cda64b3165072a9760146ace2e0389e422938c7",
    "files": [
      {
        "name": "0-6dc7bb04dadda44292f15381071d981cd9d4e3ecb8f9c2ec7d71270817ef3454.woff2",
        "uri": "/api/library/fonts/font-1b9ee8de87/files/0-6dc7bb04dadda44292f15381071d981cd9d4e3ecb8f9c2ec7d71270817ef3454.woff2",
        "bytes": 1224360,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-06b2048c59",
    "excalidrawId": 10448,
    "name": "庞门正道粗书体",
    "family": "庞门正道粗书体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4905872,
    "preview": "/font-previews/font-06b2048c59.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 975,
      "descender": -410,
      "lineHeight": 1.385
    },
    "source": "其余512款\\其余512款\\庞门正道粗书体.ttf",
    "sourceSha256": "06b2048c592b1dae43b7ab895c941fbc7cfe11060da1c0cb8e68cb178ae6735a",
    "files": [
      {
        "name": "0-36d711819970f98b6879ce2f2c727478c7217f869adc943b46695e3ac166ee6c.woff2",
        "uri": "/api/library/fonts/font-06b2048c59/files/0-36d711819970f98b6879ce2f2c727478c7217f869adc943b46695e3ac166ee6c.woff2",
        "bytes": 93680,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0411-042F,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3005,U+3008-3011,U+3013-3017,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-90190ce4e69bd9e236c61d4f6fd322f8d0b3393fefa85f59cdd6c374bb6ddd82.woff2",
        "uri": "/api/library/fonts/font-06b2048c59/files/1-90190ce4e69bd9e236c61d4f6fd322f8d0b3393fefa85f59cdd6c374bb6ddd82.woff2",
        "bytes": 2387668,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-fbfcea0aec10e301a86b4d4bc110be5437ea56708f5444cc1de9495441161bd9.woff2",
        "uri": "/api/library/fonts/font-06b2048c59/files/2-fbfcea0aec10e301a86b4d4bc110be5437ea56708f5444cc1de9495441161bd9.woff2",
        "bytes": 2424524,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-b284864e63",
    "excalidrawId": 10449,
    "name": "微米有行",
    "family": "微米有行",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9535292,
    "preview": "/font-previews/font-b284864e63.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 229,
      "descender": -67,
      "lineHeight": 1.156
    },
    "source": "其余512款\\其余512款\\微米有行.otf",
    "sourceSha256": "b284864e6308030c7e4d771d6254936f36df45a942c05293584e8d7c2673f119",
    "files": [
      {
        "name": "0-513aef6b6aaf0cffa57974fe09b7884472a57d408d1f75092b4f1d99a1bee8b6.woff2",
        "uri": "/api/library/fonts/font-b284864e63/files/0-513aef6b6aaf0cffa57974fe09b7884472a57d408d1f75092b4f1d99a1bee8b6.woff2",
        "bytes": 190592,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-12f8a4a03e1f3225ab88be044a1cf8ef7ced45a894a1ae5e2e473160bc8386b9.woff2",
        "uri": "/api/library/fonts/font-b284864e63/files/1-12f8a4a03e1f3225ab88be044a1cf8ef7ced45a894a1ae5e2e473160bc8386b9.woff2",
        "bytes": 2049932,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-f1fa9b8fdc7f7cc7fc9193472c04527d049f4679df5c2f3a1afdcd93fdc9b938.woff2",
        "uri": "/api/library/fonts/font-b284864e63/files/2-f1fa9b8fdc7f7cc7fc9193472c04527d049f4679df5c2f3a1afdcd93fdc9b938.woff2",
        "bytes": 2725064,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-a94c68fc2c5743bd263a3d6ef983e7fd31783e8b51ad892f4580b08301718369.woff2",
        "uri": "/api/library/fonts/font-b284864e63/files/3-a94c68fc2c5743bd263a3d6ef983e7fd31783e8b51ad892f4580b08301718369.woff2",
        "bytes": 2205468,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-1a9c78da49c50020a6947c93a70f82942c6970af5f59ce9e95c94e8edf4e14da.woff2",
        "uri": "/api/library/fonts/font-b284864e63/files/4-1a9c78da49c50020a6947c93a70f82942c6970af5f59ce9e95c94e8edf4e14da.woff2",
        "bytes": 2364236,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "font-d084187fba",
    "excalidrawId": 10450,
    "name": "悟空大字库",
    "family": "悟空大字库",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2678752,
    "preview": "/font-previews/font-d084187fba.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 1200,
      "descender": 8,
      "lineHeight": 1.25
    },
    "source": "其余512款\\其余512款\\悟空大字库.TTF",
    "sourceSha256": "d084187fbab54049323e3e3fccd287857e4b3ec826c50c3b9ea8455af6d57488",
    "files": [
      {
        "name": "0-5cf5fd225a5b88c148918c5e59dc5352a40f5b73d77446f6c9997f8841bf0e28.woff2",
        "uri": "/api/library/fonts/font-d084187fba/files/0-5cf5fd225a5b88c148918c5e59dc5352a40f5b73d77446f6c9997f8841bf0e28.woff2",
        "bytes": 62584,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+30FB,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-d31b96468620636bdd97b3d41acb6aac4a58551d725fdd70bb9e8089bf408593.woff2",
        "uri": "/api/library/fonts/font-d084187fba/files/1-d31b96468620636bdd97b3d41acb6aac4a58551d725fdd70bb9e8089bf408593.woff2",
        "bytes": 1208612,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-7f0ad88c2a08113a61bd4d4f7dee9ba1688714772566b9cf68d42360fa2d99ee.woff2",
        "uri": "/api/library/fonts/font-d084187fba/files/2-7f0ad88c2a08113a61bd4d4f7dee9ba1688714772566b9cf68d42360fa2d99ee.woff2",
        "bytes": 1407556,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-d25b8fb09c",
    "excalidrawId": 10451,
    "name": "文悦新恒古雅宋",
    "family": "文悦新恒古雅宋",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 4633728,
    "preview": "/font-previews/font-d25b8fb09c.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1000,
      "descender": -240,
      "lineHeight": 1.24
    },
    "source": "其余512款\\其余512款\\文悦新恒古雅宋.otf",
    "sourceSha256": "d25b8fb09c00d7f508aeaf9996ad0031da447fb4f06a69cd5b53d1f3005d0917",
    "files": [
      {
        "name": "0-555bf74113d360b6538c90dafab7f2133517ee7dba8fdbbc15aaf69b6b699225.woff2",
        "uri": "/api/library/fonts/font-d25b8fb09c/files/0-555bf74113d360b6538c90dafab7f2133517ee7dba8fdbbc15aaf69b6b699225.woff2",
        "bytes": 14852,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00B0,U+00B7,U+2014,U+2018-2019,U+201C-201D,U+2026,U+3000-3002,U+3008-300F,U+FF01,U+FF08-FF09,U+FF0C,U+FF0F,U+FF1A-FF1B,U+FF1F"
      },
      {
        "name": "1-eb6976b81e2691ec9e753355a50e2f055e29604f49dd3d73001f7c3449a93725.woff2",
        "uri": "/api/library/fonts/font-d25b8fb09c/files/1-eb6976b81e2691ec9e753355a50e2f055e29604f49dd3d73001f7c3449a93725.woff2",
        "bytes": 4618876,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-dd527cda3e",
    "excalidrawId": 10452,
    "name": "文鼎花瓣體",
    "family": "文鼎花瓣體",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1297088,
    "preview": "/font-previews/font-dd527cda3e.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 900,
      "descender": -123,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\文鼎花瓣體.ttf",
    "sourceSha256": "dd527cda3eefe1c2632c7c54de441d8ba04d03b63037aef691e0e08234102bfe",
    "files": [
      {
        "name": "0-9878d7527723d5672c141a082ede371e0011b2232ae0482816d901494e3a8c44.woff2",
        "uri": "/api/library/fonts/font-dd527cda3e/files/0-9878d7527723d5672c141a082ede371e0011b2232ae0482816d901494e3a8c44.woff2",
        "bytes": 1297088,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-24daf3e4be",
    "excalidrawId": 10453,
    "name": "新华霜剑体",
    "family": "新华霜剑体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 8729256,
    "preview": "/font-previews/font-24daf3e4be.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 937,
      "descender": -272,
      "lineHeight": 1.209
    },
    "source": "其余512款\\其余512款\\新华霜剑体.ttf",
    "sourceSha256": "24daf3e4be210124ee20f2942d727791569c3d800288f12db1a0261dce211aba",
    "files": [
      {
        "name": "0-e9d1c2c91ddbdfaebb78ae1cee3c735884296d648f18cd04df344e7d64e77192.woff2",
        "uri": "/api/library/fonts/font-24daf3e4be/files/0-e9d1c2c91ddbdfaebb78ae1cee3c735884296d648f18cd04df344e7d64e77192.woff2",
        "bytes": 150012,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-59123be22aee62e9f955875ab4cd91750aaa8564c9f5cee5b77d1cd4dc1b928c.woff2",
        "uri": "/api/library/fonts/font-24daf3e4be/files/1-59123be22aee62e9f955875ab4cd91750aaa8564c9f5cee5b77d1cd4dc1b928c.woff2",
        "bytes": 2594080,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-d8616513364f9002723ba419ea4c55fe1813f159bf460437f74b0491cc254549.woff2",
        "uri": "/api/library/fonts/font-24daf3e4be/files/2-d8616513364f9002723ba419ea4c55fe1813f159bf460437f74b0491cc254549.woff2",
        "bytes": 2932652,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-05ddf001dfa07bbf0e82d8a18366d8961202c43ed793f6d8c51d201ef5ad5e72.woff2",
        "uri": "/api/library/fonts/font-24daf3e4be/files/3-05ddf001dfa07bbf0e82d8a18366d8961202c43ed793f6d8c51d201ef5ad5e72.woff2",
        "bytes": 3052512,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-592d5664f0",
    "excalidrawId": 10454,
    "name": "新唐人简篆体",
    "family": "新唐人简篆体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 866608,
    "preview": "/font-previews/font-592d5664f0.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\新唐人简篆体.ttf",
    "sourceSha256": "592d5664f0aed8cd87b79438124731db17935ccce0bd6c6bbb5138fb072d7ba8",
    "files": [
      {
        "name": "0-c8eed024871d645bbea2533bf15eafc605e1ba1974ccf728165bd2bcc3d4e81f.woff2",
        "uri": "/api/library/fonts/font-592d5664f0/files/0-c8eed024871d645bbea2533bf15eafc605e1ba1974ccf728165bd2bcc3d4e81f.woff2",
        "bytes": 866608,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-0289237467",
    "excalidrawId": 10455,
    "name": "新蒂文征明体",
    "family": "新蒂文征明体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2160268,
    "preview": "/font-previews/font-0289237467.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2821,
      "descender": -946,
      "lineHeight": 1.45
    },
    "source": "其余512款\\其余512款\\新蒂文征明体.TTF",
    "sourceSha256": "02892374674aa491f336a3813a098c157b8ad635af1e490aa1721fed1cbe96bb",
    "files": [
      {
        "name": "0-32eafce3e4ce2641dd6f4c828565bf376e3e199ba8ae9ca35a1ebcbe594561f9.woff2",
        "uri": "/api/library/fonts/font-0289237467/files/0-32eafce3e4ce2641dd6f4c828565bf376e3e199ba8ae9ca35a1ebcbe594561f9.woff2",
        "bytes": 2160268,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-38f87bc1fd",
    "excalidrawId": 10456,
    "name": "新蒂赵孟頫",
    "family": "新蒂赵孟頫",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1479876,
    "preview": "/font-previews/font-38f87bc1fd.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 267,
      "descender": -68,
      "lineHeight": 1.309
    },
    "source": "其余512款\\其余512款\\新蒂赵孟頫.TTF",
    "sourceSha256": "38f87bc1fdac5502bf9d2dbf2f493747a999f00113202ef0d9e01c87c7fcd2e3",
    "files": [
      {
        "name": "0-0ab4b3ff69758082a44c231172dbae169be444d86ac6a7dc558e53827057b6ce.woff2",
        "uri": "/api/library/fonts/font-38f87bc1fd/files/0-0ab4b3ff69758082a44c231172dbae169be444d86ac6a7dc558e53827057b6ce.woff2",
        "bytes": 48928,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+30FB,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-389d59f0cd3daf5e7dfb7bb1a08c13a2f3c804a88c0895a5ef4adb1b6628b939.woff2",
        "uri": "/api/library/fonts/font-38f87bc1fd/files/1-389d59f0cd3daf5e7dfb7bb1a08c13a2f3c804a88c0895a5ef4adb1b6628b939.woff2",
        "bytes": 429808,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-ce54a1c2d1c553afcdd3fe1d2f259f2dd3c0534a074379aeae2dcd50258a5ff2.woff2",
        "uri": "/api/library/fonts/font-38f87bc1fd/files/2-ce54a1c2d1c553afcdd3fe1d2f259f2dd3c0534a074379aeae2dcd50258a5ff2.woff2",
        "bytes": 482700,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-4d5d70c12a76ba9c98e9f05a3eb8da9256e74d641b2a57b4ab2ea82ceba32ba7.woff2",
        "uri": "/api/library/fonts/font-38f87bc1fd/files/3-4d5d70c12a76ba9c98e9f05a3eb8da9256e74d641b2a57b4ab2ea82ceba32ba7.woff2",
        "bytes": 518440,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-923341eac1",
    "excalidrawId": 10457,
    "name": "新蒂赵孟頫体简",
    "family": "新蒂赵孟頫体简",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1938840,
    "preview": "/font-previews/font-923341eac1.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 1400,
      "descender": -500,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\新蒂赵孟頫体简.ttf",
    "sourceSha256": "923341eac19318de5988c9ba3669a465a05837f8e3e252d5816412df1c1db26d",
    "files": [
      {
        "name": "0-79f47fb328ffc799144989ee45e00ac198b960d414cc3e2ce2e888fa57ae2fed.woff2",
        "uri": "/api/library/fonts/font-923341eac1/files/0-79f47fb328ffc799144989ee45e00ac198b960d414cc3e2ce2e888fa57ae2fed.woff2",
        "bytes": 57272,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+02C7,U+02C9,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+30FB,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-3b71824c317c5c26f04c5891edc17a8a53ea5f276ef8dc2001d1aa0d938fcbb3.woff2",
        "uri": "/api/library/fonts/font-923341eac1/files/1-3b71824c317c5c26f04c5891edc17a8a53ea5f276ef8dc2001d1aa0d938fcbb3.woff2",
        "bytes": 1881568,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-502f5eeabb",
    "excalidrawId": 10458,
    "name": "新蒂金钟体",
    "family": "新蒂金钟体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2310948,
    "preview": "/font-previews/font-502f5eeabb.webp",
    "metrics": {
      "unitsPerEm": 2048,
      "ascender": 2786,
      "descender": -1170,
      "lineHeight": 1.45
    },
    "source": "其余512款\\其余512款\\新蒂金钟体.otf",
    "sourceSha256": "502f5eeabb63cbb71636e2de7276d49afc38ecde023be258c674bf7acabe0294",
    "files": [
      {
        "name": "0-c5726d479bae67f962196fef1a2eb6ee27b876920af586dd4d0e56494f8d5bed.woff2",
        "uri": "/api/library/fonts/font-502f5eeabb/files/0-c5726d479bae67f962196fef1a2eb6ee27b876920af586dd4d0e56494f8d5bed.woff2",
        "bytes": 24448,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+02C7,U+02C9,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+25CB,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-142ca2994665a139d25b88d903af44d152b0544d4c37aa859dba21813fb784cd.woff2",
        "uri": "/api/library/fonts/font-502f5eeabb/files/1-142ca2994665a139d25b88d903af44d152b0544d4c37aa859dba21813fb784cd.woff2",
        "bytes": 2286500,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-1f8ff47800",
    "excalidrawId": 10459,
    "name": "方圆京门匾体",
    "family": "方圆京门匾体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1640212,
    "preview": "/font-previews/font-1f8ff47800.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方圆京门匾体.ttf",
    "sourceSha256": "1f8ff47800c2a5e445783bef073210485a83e782c115dc188f12c43eb2f0d065",
    "files": [
      {
        "name": "0-6a9de9eea53172ec189d33894f14529e6b2e8a116deeccc738309fae3500e5be.woff2",
        "uri": "/api/library/fonts/font-1f8ff47800/files/0-6a9de9eea53172ec189d33894f14529e6b2e8a116deeccc738309fae3500e5be.woff2",
        "bytes": 202200,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2015,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+30FB,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-c63db0abc76d6dd33c52f42dac5cff37dfc1a1bf8184ec7cdfaf38ac894be074.woff2",
        "uri": "/api/library/fonts/font-1f8ff47800/files/1-c63db0abc76d6dd33c52f42dac5cff37dfc1a1bf8184ec7cdfaf38ac894be074.woff2",
        "bytes": 1438012,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-cf4c66d564",
    "excalidrawId": 10460,
    "name": "方圆侍书体",
    "family": "方圆侍书体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1114212,
    "preview": "/font-previews/font-cf4c66d564.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方圆侍书体.ttf",
    "sourceSha256": "cf4c66d564cebac74bcc36b64076c24dccd7d0e5a60db42cd0dd762b9b2d5cd2",
    "files": [
      {
        "name": "0-f7dfea88743fc5ffed4e8102788dbff50e96db893a18305f03c6f6f2bfd3019b.woff2",
        "uri": "/api/library/fonts/font-cf4c66d564/files/0-f7dfea88743fc5ffed4e8102788dbff50e96db893a18305f03c6f6f2bfd3019b.woff2",
        "bytes": 1114212,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-8ee3cd6b77",
    "excalidrawId": 10461,
    "name": "方圆醉侯体",
    "family": "方圆醉侯体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1693816,
    "preview": "/font-previews/font-8ee3cd6b77.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方圆醉侯体.ttf",
    "sourceSha256": "8ee3cd6b779df40d24652d69b99db56baa2d046c9112e34c828b5ab136752b2f",
    "files": [
      {
        "name": "0-5ab2395a51463775f3dc985338d5c69fe1485d06ac4aaf1694af1c26ebca26f7.woff2",
        "uri": "/api/library/fonts/font-8ee3cd6b77/files/0-5ab2395a51463775f3dc985338d5c69fe1485d06ac4aaf1694af1c26ebca26f7.woff2",
        "bytes": 98592,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2015,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+30FB,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-603d5d1623a055c09f09a042f3a736fd72deb2d2daa997c03a2e2f6ad8eb1a0d.woff2",
        "uri": "/api/library/fonts/font-8ee3cd6b77/files/1-603d5d1623a055c09f09a042f3a736fd72deb2d2daa997c03a2e2f6ad8eb1a0d.woff2",
        "bytes": 1595224,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-0f833819c8",
    "excalidrawId": 10462,
    "name": "方圆隼風体 常规",
    "family": "方圆隼風体 常规",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1501380,
    "preview": "/font-previews/font-0f833819c8.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方圆隼風体 常规.ttf",
    "sourceSha256": "0f833819c87e7c3fbeee5c6be2963c9db883e0808bf6eed159f00dfcac67fffa",
    "files": [
      {
        "name": "0-006f29cf97d79193c8203d179cc8773ee3418adad50ce73b85f4c97100ceb02a.woff2",
        "uri": "/api/library/fonts/font-0f833819c8/files/0-006f29cf97d79193c8203d179cc8773ee3418adad50ce73b85f4c97100ceb02a.woff2",
        "bytes": 1501380,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-87180467ac",
    "excalidrawId": 10463,
    "name": "方園太極草書",
    "family": "方園太極草書",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 589224,
    "preview": "/font-previews/font-87180467ac.webp",
    "metrics": {
      "unitsPerEm": 1024,
      "ascender": 880,
      "descender": -144,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方園太極草書.ttf",
    "sourceSha256": "87180467ace06ae50896bef630e38f787dbbbe77eb9f752f8c064c405bb3ef2e",
    "files": [
      {
        "name": "0-ef0705dddf6c7c23de0f13888894cd29d0586789a294f8ea448c62af040b8f05.woff2",
        "uri": "/api/library/fonts/font-87180467ac/files/0-ef0705dddf6c7c23de0f13888894cd29d0586789a294f8ea448c62af040b8f05.woff2",
        "bytes": 589224,
        "weight": "400",
        "style": "normal"
      }
    ]
  },
  {
    "slug": "font-e3a9582689",
    "excalidrawId": 10464,
    "name": "方正丁子同行简体",
    "family": "方正丁子同行简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3666104,
    "preview": "/font-previews/font-e3a9582689.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 861,
      "descender": -228,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正丁子同行简体.TTF",
    "sourceSha256": "e3a95826895321628f984df3a887aa91d119cd98388a2e43eac5073db7b7b3e6",
    "files": [
      {
        "name": "0-29f985c3ad5ce795f504579022a77024f6c98f1ed75dd2f8abe70ad78cf637fe.woff2",
        "uri": "/api/library/fonts/font-e3a9582689/files/0-29f985c3ad5ce795f504579022a77024f6c98f1ed75dd2f8abe70ad78cf637fe.woff2",
        "bytes": 159260,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-249d8315ef2497aefa87d74cab232070b5f829833488b9ab8d428b9203a5b36d.woff2",
        "uri": "/api/library/fonts/font-e3a9582689/files/1-249d8315ef2497aefa87d74cab232070b5f829833488b9ab8d428b9203a5b36d.woff2",
        "bytes": 3506844,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-1e0c3df438",
    "excalidrawId": 10465,
    "name": "方正仿郭简体",
    "family": "方正仿郭简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "春 风 得 意 花 好 月 圆",
    "formats": "WOFF2",
    "bytes": 2627852,
    "preview": "/font-previews/font-1e0c3df438.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 232,
      "descender": -73,
      "lineHeight": 1.191
    },
    "source": "其余512款\\其余512款\\方正仿郭简体.TTF",
    "sourceSha256": "1e0c3df438e6e85e7f7bb87fa7a47937000b17df9b582d861016103783c364ac",
    "files": [
      {
        "name": "0-d6432be1ff42ac9a71d22f1a57788960dfd79a170ae64f5dd786e23d865727dc.woff2",
        "uri": "/api/library/fonts/font-1e0c3df438/files/0-d6432be1ff42ac9a71d22f1a57788960dfd79a170ae64f5dd786e23d865727dc.woff2",
        "bytes": 47956,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-843d8082c48f4ea0623abc268f2cde9a69db2c977d04621f1b3294863449eeb1.woff2",
        "uri": "/api/library/fonts/font-1e0c3df438/files/1-843d8082c48f4ea0623abc268f2cde9a69db2c977d04621f1b3294863449eeb1.woff2",
        "bytes": 2579896,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-9f336d1579",
    "excalidrawId": 10466,
    "name": "方正华隶简体",
    "family": "方正华隶简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1664880,
    "preview": "/font-previews/font-9f336d1579.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 229,
      "descender": -71,
      "lineHeight": 1.172
    },
    "source": "其余512款\\其余512款\\方正华隶简体.TTF",
    "sourceSha256": "9f336d1579bda82839bf9131fc7f63723b6d8dd0e7046965c5c1a4d1f97c7362",
    "files": [
      {
        "name": "0-9b461dd67c8a00d03a5699b266344eb3f18f7e5b167995984f786f2b998015ae.woff2",
        "uri": "/api/library/fonts/font-9f336d1579/files/0-9b461dd67c8a00d03a5699b266344eb3f18f7e5b167995984f786f2b998015ae.woff2",
        "bytes": 47300,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-875a971adf76cdcdff789bd90030434edd0ee0cf6df8a047f4fdfb1c2a244125.woff2",
        "uri": "/api/library/fonts/font-9f336d1579/files/1-875a971adf76cdcdff789bd90030434edd0ee0cf6df8a047f4fdfb1c2a244125.woff2",
        "bytes": 1617580,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-b6eebc64fd",
    "excalidrawId": 10467,
    "name": "方正华隶繁体",
    "family": "方正华隶繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 1869292,
    "preview": "/font-previews/font-b6eebc64fd.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 229,
      "descender": -71,
      "lineHeight": 1.172
    },
    "source": "其余512款\\其余512款\\方正华隶繁体.TTF",
    "sourceSha256": "b6eebc64fd29055a61e508a20452c82c91d0a68174fdee0e78af2bcbf5242d6b",
    "files": [
      {
        "name": "0-8f63f3355d5fe55b45eaad5b062bcd0d81f47ff445a80f0c8f86019c394a3b9a.woff2",
        "uri": "/api/library/fonts/font-b6eebc64fd/files/0-8f63f3355d5fe55b45eaad5b062bcd0d81f47ff445a80f0c8f86019c394a3b9a.woff2",
        "bytes": 47304,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-409e5e67dbca63ac550f01563e02681ea31dd79b64a7b3330087789846e12128.woff2",
        "uri": "/api/library/fonts/font-b6eebc64fd/files/1-409e5e67dbca63ac550f01563e02681ea31dd79b64a7b3330087789846e12128.woff2",
        "bytes": 1821988,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-5ed0c1b8a4",
    "excalidrawId": 10468,
    "name": "方正古隶简体",
    "family": "方正古隶简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2262200,
    "preview": "/font-previews/font-5ed0c1b8a4.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 221,
      "descender": -72,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正古隶简体.TTF",
    "sourceSha256": "5ed0c1b8a4d2ba24b2797f5f0e9d49745b20737800f447e5caca0886b9343a0e",
    "files": [
      {
        "name": "0-2bd9b759c06988e39b106c2be35de361fb7492e445d87565d45ae7d3ca763dd2.woff2",
        "uri": "/api/library/fonts/font-5ed0c1b8a4/files/0-2bd9b759c06988e39b106c2be35de361fb7492e445d87565d45ae7d3ca763dd2.woff2",
        "bytes": 51836,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-96a3ceb0d915df8ae76e5ae7d1a0de85195b69898d18cfba05665dc760073ebe.woff2",
        "uri": "/api/library/fonts/font-5ed0c1b8a4/files/1-96a3ceb0d915df8ae76e5ae7d1a0de85195b69898d18cfba05665dc760073ebe.woff2",
        "bytes": 2210364,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-7182f5cd46",
    "excalidrawId": 10469,
    "name": "方正古隶繁体",
    "family": "方正古隶繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2610956,
    "preview": "/font-previews/font-7182f5cd46.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 221,
      "descender": -72,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正古隶繁体.TTF",
    "sourceSha256": "7182f5cd46a73cb786a0e10950fa6b382cf8937f0020c024e7a644667b0b2de1",
    "files": [
      {
        "name": "0-0623e2c7cb597a8982e52712716a49a80e43a0355c731df97e31b9402646ef73.woff2",
        "uri": "/api/library/fonts/font-7182f5cd46/files/0-0623e2c7cb597a8982e52712716a49a80e43a0355c731df97e31b9402646ef73.woff2",
        "bytes": 51816,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-39c543c4a7febcfd91368fc2a3336e3ecbf22af585d34e8f18c1d0ee1968552c.woff2",
        "uri": "/api/library/fonts/font-7182f5cd46/files/1-39c543c4a7febcfd91368fc2a3336e3ecbf22af585d34e8f18c1d0ee1968552c.woff2",
        "bytes": 2559140,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-ebcc76fd88",
    "excalidrawId": 10470,
    "name": "方正吕建德字体",
    "family": "方正吕建德字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3035456,
    "preview": "/font-previews/font-ebcc76fd88.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 865,
      "descender": -246,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正吕建德字体.ttf",
    "sourceSha256": "ebcc76fd88a94e7ca16c3ef9a0b023f014b87168dcba6b52947bbb15ad49bf1a",
    "files": [
      {
        "name": "0-ecc97c33383c67e4c86dcccae169be7be8f8ddb7ecbc068dadc94492485a0a8b.woff2",
        "uri": "/api/library/fonts/font-ebcc76fd88/files/0-ecc97c33383c67e4c86dcccae169be7be8f8ddb7ecbc068dadc94492485a0a8b.woff2",
        "bytes": 99324,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-837adf8c104bf56ce24f17e0e0822157aeb2b415d39d76d53aeda63718c2d52b.woff2",
        "uri": "/api/library/fonts/font-ebcc76fd88/files/1-837adf8c104bf56ce24f17e0e0822157aeb2b415d39d76d53aeda63718c2d52b.woff2",
        "bytes": 2936132,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-27ad22f6dd",
    "excalidrawId": 10471,
    "name": "方正启笛简体",
    "family": "方正启笛简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3207348,
    "preview": "/font-previews/font-27ad22f6dd.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 224,
      "descender": -54,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正启笛简体.TTF",
    "sourceSha256": "27ad22f6ddcc0ffd76c0b654a855b418e0a2daaeea243e0c9b15c0ddbeab6112",
    "files": [
      {
        "name": "0-5dd3c541a3578443a439027755ae594a359e7e48921228c945f56f5c6595b39b.woff2",
        "uri": "/api/library/fonts/font-27ad22f6dd/files/0-5dd3c541a3578443a439027755ae594a359e7e48921228c945f56f5c6595b39b.woff2",
        "bytes": 53664,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-9690b221032c80258efc4c020fa4ef66961887a1a0c61fd25160303dbf090a3b.woff2",
        "uri": "/api/library/fonts/font-27ad22f6dd/files/1-9690b221032c80258efc4c020fa4ef66961887a1a0c61fd25160303dbf090a3b.woff2",
        "bytes": 3153684,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-f309303ea6",
    "excalidrawId": 10472,
    "name": "方正启笛繁体",
    "family": "方正启笛繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3458628,
    "preview": "/font-previews/font-f309303ea6.webp",
    "metrics": {
      "unitsPerEm": 256,
      "ascender": 227,
      "descender": -54,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正启笛繁体.TTF",
    "sourceSha256": "f309303ea6cc654ac4e5a1a43858bbf46e0838582653fddbde3821e05f55cef3",
    "files": [
      {
        "name": "0-c45d569543b919d1c9e6fc55ffa67c16feab2a4fe6b2fe691948466b9b7a760a.woff2",
        "uri": "/api/library/fonts/font-f309303ea6/files/0-c45d569543b919d1c9e6fc55ffa67c16feab2a4fe6b2fe691948466b9b7a760a.woff2",
        "bytes": 53664,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-3f22d5fe671162c49f5f29015b8189b6dd9db8e8f2ce7bf24fcb5927b34e5bf8.woff2",
        "uri": "/api/library/fonts/font-f309303ea6/files/1-3f22d5fe671162c49f5f29015b8189b6dd9db8e8f2ce7bf24fcb5927b34e5bf8.woff2",
        "bytes": 3404964,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-ed68c667eb",
    "excalidrawId": 10473,
    "name": "方正字迹-仿欧简体",
    "family": "方正字迹-仿欧简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 2815180,
    "preview": "/font-previews/font-ed68c667eb.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 860,
      "descender": -148,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-仿欧简体.TTF",
    "sourceSha256": "ed68c667eb1344a228332e96ea776d9f9faf53d07c31648593cf5efdcb37ce3c",
    "files": [
      {
        "name": "0-9379bcce5d34d5934ffedfc6514c277b345a61e27c37aabe0d52c541b1312cb3.woff2",
        "uri": "/api/library/fonts/font-ed68c667eb/files/0-9379bcce5d34d5934ffedfc6514c277b345a61e27c37aabe0d52c541b1312cb3.woff2",
        "bytes": 60808,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-af6ad33ef9457f2306c6cb3d8756a2edad063eb66cbe2ebcc5c81603a60b9f6b.woff2",
        "uri": "/api/library/fonts/font-ed68c667eb/files/1-af6ad33ef9457f2306c6cb3d8756a2edad063eb66cbe2ebcc5c81603a60b9f6b.woff2",
        "bytes": 2754372,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-9dd6bb7ab7",
    "excalidrawId": 10474,
    "name": "方正字迹-仿欧繁体",
    "family": "方正字迹-仿欧繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3076296,
    "preview": "/font-previews/font-9dd6bb7ab7.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 860,
      "descender": -148,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-仿欧繁体.TTF",
    "sourceSha256": "9dd6bb7ab7cbc3d8d1a1e742daf39408e116d166e099ae91f38d2ae88ed35161",
    "files": [
      {
        "name": "0-557bbb62a013282aaa3ac69136b1cfb889847afbd566d7aeec3cda8864e0dc9e.woff2",
        "uri": "/api/library/fonts/font-9dd6bb7ab7/files/0-557bbb62a013282aaa3ac69136b1cfb889847afbd566d7aeec3cda8864e0dc9e.woff2",
        "bytes": 60808,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-d3e47430b230fd687a3c4228febc311b8777cadf2a4c8f98be331426066892d7.woff2",
        "uri": "/api/library/fonts/font-9dd6bb7ab7/files/1-d3e47430b230fd687a3c4228febc311b8777cadf2a4c8f98be331426066892d7.woff2",
        "bytes": 3015488,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-44089fefcf",
    "excalidrawId": 10475,
    "name": "方正字迹-仿颜简体",
    "family": "方正字迹-仿颜简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5135672,
    "preview": "/font-previews/font-44089fefcf.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 860,
      "descender": -230,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-仿颜简体.TTF",
    "sourceSha256": "44089fefcfb7a6f43c623ebd98d1c9d4d78a16be595a8234d13bfbc715ff3a60",
    "files": [
      {
        "name": "0-03f673ad43c45cde8b3f18dd440094d68eb5537886d202dc88f0e34cd7b8f6b7.woff2",
        "uri": "/api/library/fonts/font-44089fefcf/files/0-03f673ad43c45cde8b3f18dd440094d68eb5537886d202dc88f0e34cd7b8f6b7.woff2",
        "bytes": 61024,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-447898f965e78881ea03c6a729bd5c44d8a0de47ba07b7f93d9d4c59e76a0196.woff2",
        "uri": "/api/library/fonts/font-44089fefcf/files/1-447898f965e78881ea03c6a729bd5c44d8a0de47ba07b7f93d9d4c59e76a0196.woff2",
        "bytes": 2318964,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-362a6c13a4319cfc4b731ea7660e61b0df75b921443d1c4c1e1dbe5af7758143.woff2",
        "uri": "/api/library/fonts/font-44089fefcf/files/2-362a6c13a4319cfc4b731ea7660e61b0df75b921443d1c4c1e1dbe5af7758143.woff2",
        "bytes": 2755684,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-aea56e2bf3",
    "excalidrawId": 10476,
    "name": "方正字迹-仿颜繁体",
    "family": "方正字迹-仿颜繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5518880,
    "preview": "/font-previews/font-aea56e2bf3.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 860,
      "descender": -230,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-仿颜繁体.TTF",
    "sourceSha256": "aea56e2bf3fce8651b2a27bdc579ac7f4c551217c75c28c364ad8eec5a473d14",
    "files": [
      {
        "name": "0-fd3d80b237d83c0c2899204c849837f8185c6fb0d66bf8fab20c3f2735739a0c.woff2",
        "uri": "/api/library/fonts/font-aea56e2bf3/files/0-fd3d80b237d83c0c2899204c849837f8185c6fb0d66bf8fab20c3f2735739a0c.woff2",
        "bytes": 61024,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-ee84a189c9559532ce5f8f5bd6746377093768e22d858b46b5ee75c3ec1664bd.woff2",
        "uri": "/api/library/fonts/font-aea56e2bf3/files/1-ee84a189c9559532ce5f8f5bd6746377093768e22d858b46b5ee75c3ec1664bd.woff2",
        "bytes": 2513668,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-489129edbdc4936fe414ea5e1d67d4f31bfcb5d122f8fb5ba311a7be157b1bb8.woff2",
        "uri": "/api/library/fonts/font-aea56e2bf3/files/2-489129edbdc4936fe414ea5e1d67d4f31bfcb5d122f8fb5ba311a7be157b1bb8.woff2",
        "bytes": 2944188,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-76b899fbcc",
    "excalidrawId": 10477,
    "name": "方正字迹-佛君包装简体",
    "family": "方正字迹-佛君包装简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 7898080,
    "preview": "/font-previews/font-76b899fbcc.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 874,
      "descender": -215,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-佛君包装简体.TTF",
    "sourceSha256": "76b899fbcc7029176f49cc44dbea9bef7d5074ca0578c4cd6d56c5d4f3cda68e",
    "files": [
      {
        "name": "0-33debb2b613fe6da7e4d5289559699c6f3c7344334ac27d317bee5f3ba543823.woff2",
        "uri": "/api/library/fonts/font-76b899fbcc/files/0-33debb2b613fe6da7e4d5289559699c6f3c7344334ac27d317bee5f3ba543823.woff2",
        "bytes": 64676,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-abc294775be7d5945005a62e0d9f1146c1d6f457fe91137b5745942797d9ef38.woff2",
        "uri": "/api/library/fonts/font-76b899fbcc/files/1-abc294775be7d5945005a62e0d9f1146c1d6f457fe91137b5745942797d9ef38.woff2",
        "bytes": 2076008,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-6535"
      },
      {
        "name": "2-cd49ed221ed4b48740421572d966736a1bbfc69562785e1e41951083e0762b99.woff2",
        "uri": "/api/library/fonts/font-76b899fbcc/files/2-cd49ed221ed4b48740421572d966736a1bbfc69562785e1e41951083e0762b99.woff2",
        "bytes": 2645868,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+6536-80ED"
      },
      {
        "name": "3-da2da886b70bc8c925a62cf0ecbd2eed3c6e33ba42f7e09feafd42e422bc0441.woff2",
        "uri": "/api/library/fonts/font-76b899fbcc/files/3-da2da886b70bc8c925a62cf0ecbd2eed3c6e33ba42f7e09feafd42e422bc0441.woff2",
        "bytes": 3111528,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+80EF-9FA0"
      }
    ]
  },
  {
    "slug": "font-fb30e5dd85",
    "excalidrawId": 10478,
    "name": "方正字迹-佩安硬笔繁体",
    "family": "方正字迹-佩安硬笔繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5458704,
    "preview": "/font-previews/font-fb30e5dd85.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 969,
      "descender": -271,
      "lineHeight": 1.24
    },
    "source": "其余512款\\其余512款\\方正字迹-佩安硬笔繁体.TTF",
    "sourceSha256": "fb30e5dd85fe7ca247a150e86255505ee6feb388ef8cf325cbb8e32d2a53549e",
    "files": [
      {
        "name": "0-e7a9d1c5d2fd98dd3c7773987cb43c1dc75b4b6e71a95d9e98669c9244570865.woff2",
        "uri": "/api/library/fonts/font-fb30e5dd85/files/0-e7a9d1c5d2fd98dd3c7773987cb43c1dc75b4b6e71a95d9e98669c9244570865.woff2",
        "bytes": 98704,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-8e347a93e95a0ac4a78f3f38f404b2d8f2741262644d369164b8f93637f43b90.woff2",
        "uri": "/api/library/fonts/font-fb30e5dd85/files/1-8e347a93e95a0ac4a78f3f38f404b2d8f2741262644d369164b8f93637f43b90.woff2",
        "bytes": 2568424,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-8c7bfcc79bcb1bef87a3b20414a3dc977588139a79a4ad13de7bb7ed5cfa4673.woff2",
        "uri": "/api/library/fonts/font-fb30e5dd85/files/2-8c7bfcc79bcb1bef87a3b20414a3dc977588139a79a4ad13de7bb7ed5cfa4673.woff2",
        "bytes": 2791576,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-711e18b460",
    "excalidrawId": 10479,
    "name": "方正字迹-俊坡简牍繁体",
    "family": "方正字迹-俊坡简牍繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3263076,
    "preview": "/font-previews/font-711e18b460.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -157,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-俊坡简牍繁体.TTF",
    "sourceSha256": "711e18b460d6910f260e3dad0dfcfb19afe539a19dd69fe3bf3f84f5d2055466",
    "files": [
      {
        "name": "0-eed217e838c57e8e09b1117201c7925fcbeaf5514e4bb72da8fbc5d9ec0678db.woff2",
        "uri": "/api/library/fonts/font-711e18b460/files/0-eed217e838c57e8e09b1117201c7925fcbeaf5514e4bb72da8fbc5d9ec0678db.woff2",
        "bytes": 46144,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-2fd427ea849ad940cf1d3680ffde62f0226ea8aea300172c27a121652979b5bb.woff2",
        "uri": "/api/library/fonts/font-711e18b460/files/1-2fd427ea849ad940cf1d3680ffde62f0226ea8aea300172c27a121652979b5bb.woff2",
        "bytes": 3216932,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-177bacb2a9",
    "excalidrawId": 10480,
    "name": "方正字迹-元童楷隶简体",
    "family": "方正字迹-元童楷隶简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5137420,
    "preview": "/font-previews/font-177bacb2a9.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 860,
      "descender": -140,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-元童楷隶简体.TTF",
    "sourceSha256": "177bacb2a9d6bdcc08b5a9b9dade477ba489eeba871b956a587b4f399579fbee",
    "files": [
      {
        "name": "0-809cc56c27bb72a3c361a559ae76f1fc15b2f6b95757709911841bf31edfb5ca.woff2",
        "uri": "/api/library/fonts/font-177bacb2a9/files/0-809cc56c27bb72a3c361a559ae76f1fc15b2f6b95757709911841bf31edfb5ca.woff2",
        "bytes": 52216,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-8846f6c4a6daac4e12d81548a6c654a487dfbdc852f4a787adb27d9860f4c7de.woff2",
        "uri": "/api/library/fonts/font-177bacb2a9/files/1-8846f6c4a6daac4e12d81548a6c654a487dfbdc852f4a787adb27d9860f4c7de.woff2",
        "bytes": 5085204,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-83b51ee538",
    "excalidrawId": 10481,
    "name": "方正字迹-元童楷隶繁体",
    "family": "方正字迹-元童楷隶繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 5515320,
    "preview": "/font-previews/font-83b51ee538.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 860,
      "descender": -140,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-元童楷隶繁体.TTF",
    "sourceSha256": "83b51ee538dab416fdfa366935cc6fbc01404b5438f1b6a9f64cd468bfa1099b",
    "files": [
      {
        "name": "0-fd0061809c4dc8d83575b2e143da5761f58c0cc11497a9e943ad87885c289403.woff2",
        "uri": "/api/library/fonts/font-83b51ee538/files/0-fd0061809c4dc8d83575b2e143da5761f58c0cc11497a9e943ad87885c289403.woff2",
        "bytes": 52212,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-2073b03517d91cb41aa42eb1a93e7c9b160c8008c3549f9d9593e9efb7821433.woff2",
        "uri": "/api/library/fonts/font-83b51ee538/files/1-2073b03517d91cb41aa42eb1a93e7c9b160c8008c3549f9d9593e9efb7821433.woff2",
        "bytes": 2568900,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-7316"
      },
      {
        "name": "2-386949712e1749fbb319dd53f92c9fafb9ed72db811d19cbb752bf43da57b603.woff2",
        "uri": "/api/library/fonts/font-83b51ee538/files/2-386949712e1749fbb319dd53f92c9fafb9ed72db811d19cbb752bf43da57b603.woff2",
        "bytes": 2894208,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-9FA0"
      }
    ]
  },
  {
    "slug": "font-20406e4f39",
    "excalidrawId": 10482,
    "name": "方正字迹-典雅楷体简体",
    "family": "方正字迹-典雅楷体简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9873228,
    "preview": "/font-previews/font-20406e4f39.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 934,
      "descender": -140,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-典雅楷体简体.TTF",
    "sourceSha256": "20406e4f39e476356f4e981bf4edfc71f8c0999e7fe2635aa8b9b93023aa3924",
    "files": [
      {
        "name": "0-185e6114369ed334a8c9d3e230c5cf03f567190ae8bd7d712f0dde9d2e37b51d.woff2",
        "uri": "/api/library/fonts/font-20406e4f39/files/0-185e6114369ed334a8c9d3e230c5cf03f567190ae8bd7d712f0dde9d2e37b51d.woff2",
        "bytes": 63748,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-de78799c3284116e7c315d79173ab7cab254591f091f535855cec0ac46ae1373.woff2",
        "uri": "/api/library/fonts/font-20406e4f39/files/1-de78799c3284116e7c315d79173ab7cab254591f091f535855cec0ac46ae1373.woff2",
        "bytes": 2231920,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-511b1db985243a036b0d330c2dee901afbd31064a8f4394c274f6e85fc14e602.woff2",
        "uri": "/api/library/fonts/font-20406e4f39/files/2-511b1db985243a036b0d330c2dee901afbd31064a8f4394c274f6e85fc14e602.woff2",
        "bytes": 2466544,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-aa4edf98b3aa9bdfbef83c1e049955591a17bb3dd56212c680aa03cb81663579.woff2",
        "uri": "/api/library/fonts/font-20406e4f39/files/3-aa4edf98b3aa9bdfbef83c1e049955591a17bb3dd56212c680aa03cb81663579.woff2",
        "bytes": 2474272,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-d3743d72eda4b94ac4371a320c0ba871e8e33bdcdfa97e0f566d7779b9fbefe2.woff2",
        "uri": "/api/library/fonts/font-20406e4f39/files/4-d3743d72eda4b94ac4371a320c0ba871e8e33bdcdfa97e0f566d7779b9fbefe2.woff2",
        "bytes": 2636744,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "font-3a626e7fd4",
    "excalidrawId": 10483,
    "name": "方正字迹-典雅楷体繁体",
    "family": "方正字迹-典雅楷体繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 10213264,
    "preview": "/font-previews/font-3a626e7fd4.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 934,
      "descender": -140,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-典雅楷体繁体.TTF",
    "sourceSha256": "3a626e7fd47c438913df87ea90a80b393b006a68c58a4c7a027cc3bdfa407e21",
    "files": [
      {
        "name": "0-de3e5d5b965cfab8452a26d3739159cefb89912568a45ca5b97daaa6e860488e.woff2",
        "uri": "/api/library/fonts/font-3a626e7fd4/files/0-de3e5d5b965cfab8452a26d3739159cefb89912568a45ca5b97daaa6e860488e.woff2",
        "bytes": 63748,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-5902a4d5c77625908957bc8afe6b7fb7ec9fcf85ad44a79802525bdca2d59de6.woff2",
        "uri": "/api/library/fonts/font-3a626e7fd4/files/1-5902a4d5c77625908957bc8afe6b7fb7ec9fcf85ad44a79802525bdca2d59de6.woff2",
        "bytes": 2322056,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-11712c867404ecbe4702c5be8a1ffbbe88be0b7379239d7c6fd0d3d0b5751940.woff2",
        "uri": "/api/library/fonts/font-3a626e7fd4/files/2-11712c867404ecbe4702c5be8a1ffbbe88be0b7379239d7c6fd0d3d0b5751940.woff2",
        "bytes": 2531408,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-8b71842943f470a4ea0dc98da0236223e6a30d0e686cfaa175d674ef1984f476.woff2",
        "uri": "/api/library/fonts/font-3a626e7fd4/files/3-8b71842943f470a4ea0dc98da0236223e6a30d0e686cfaa175d674ef1984f476.woff2",
        "bytes": 2552680,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-44e97e087ed4a8718971964a831510c60d19151d28d4c1dbd4308d8c92fef66d.woff2",
        "uri": "/api/library/fonts/font-3a626e7fd4/files/4-44e97e087ed4a8718971964a831510c60d19151d28d4c1dbd4308d8c92fef66d.woff2",
        "bytes": 2743372,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  },
  {
    "slug": "font-51bfb70fde",
    "excalidrawId": 10484,
    "name": "方正字迹-冯金城简体",
    "family": "方正字迹-冯金城简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3806248,
    "preview": "/font-previews/font-51bfb70fde.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 950,
      "descender": -140,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-冯金城简体.TTF",
    "sourceSha256": "51bfb70fdec326e77247a66f3c12a382c6b8546d0c41b00f78b16e8f04a17eef",
    "files": [
      {
        "name": "0-c4b01df8b90ae54eb224cc32fb332f17ce0cd9c1c5ce5dcc7332b11d8aaa8212.woff2",
        "uri": "/api/library/fonts/font-51bfb70fde/files/0-c4b01df8b90ae54eb224cc32fb332f17ce0cd9c1c5ce5dcc7332b11d8aaa8212.woff2",
        "bytes": 78108,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-a11e78fc73feb60ab41d0b162383d10611694ec63d922a1cdfe9ededb4822271.woff2",
        "uri": "/api/library/fonts/font-51bfb70fde/files/1-a11e78fc73feb60ab41d0b162383d10611694ec63d922a1cdfe9ededb4822271.woff2",
        "bytes": 3728140,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-65e154aa4f",
    "excalidrawId": 10485,
    "name": "方正字迹-吕建德字体",
    "family": "方正字迹-吕建德字体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3035532,
    "preview": "/font-previews/font-65e154aa4f.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 865,
      "descender": -246,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-吕建德字体.ttf",
    "sourceSha256": "65e154aa4f9b0b125715c0cfa68111bdc2e32464739db6f4ccce7bda57b5f685",
    "files": [
      {
        "name": "0-f5944b687766a15885365565c3d9c152ac9eb0a78abcf06e539cef5c9a92fb00.woff2",
        "uri": "/api/library/fonts/font-65e154aa4f/files/0-f5944b687766a15885365565c3d9c152ac9eb0a78abcf06e539cef5c9a92fb00.woff2",
        "bytes": 99364,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3001-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-9a6badc89c0194ea74cb718d829c3ba4c5686e0f91b4a43e0b424bafdf71af39.woff2",
        "uri": "/api/library/fonts/font-65e154aa4f/files/1-9a6badc89c0194ea74cb718d829c3ba4c5686e0f91b4a43e0b424bafdf71af39.woff2",
        "bytes": 2936168,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-b4b9e20fbe",
    "excalidrawId": 10486,
    "name": "方正字迹-吕建德行楷简体",
    "family": "方正字迹-吕建德行楷简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3035228,
    "preview": "/font-previews/font-b4b9e20fbe.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -238,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-吕建德行楷简体.TTF",
    "sourceSha256": "b4b9e20fbe01625310e3d4728adce0ef148be790ddca5ecc03aa98d6ba48f9c7",
    "files": [
      {
        "name": "0-978ef140829d372a66d0ac40b8fbd22d73f6d61cb81a565837f4347da1f0d1db.woff2",
        "uri": "/api/library/fonts/font-b4b9e20fbe/files/0-978ef140829d372a66d0ac40b8fbd22d73f6d61cb81a565837f4347da1f0d1db.woff2",
        "bytes": 99172,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-0e5e77338068705b96fcf8a4bc234260958fa1bf5a1c80f48e5f652562696889.woff2",
        "uri": "/api/library/fonts/font-b4b9e20fbe/files/1-0e5e77338068705b96fcf8a4bc234260958fa1bf5a1c80f48e5f652562696889.woff2",
        "bytes": 2936056,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-10c8c3ea21",
    "excalidrawId": 10487,
    "name": "方正字迹-吕建德行楷繁体",
    "family": "方正字迹-吕建德行楷繁体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 3285356,
    "preview": "/font-previews/font-10c8c3ea21.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 880,
      "descender": -238,
      "lineHeight": 1.15
    },
    "source": "其余512款\\其余512款\\方正字迹-吕建德行楷繁体.TTF",
    "sourceSha256": "10c8c3ea219edf8ebaaa8554a789c1b31ba66219b6f9214c62090674c08c71dc",
    "files": [
      {
        "name": "0-41f9a394b80db3f72f9941914261f01b56e6ef8f617c8ab8b549c4df7bcd13ce.woff2",
        "uri": "/api/library/fonts/font-10c8c3ea21/files/0-41f9a394b80db3f72f9941914261f01b56e6ef8f617c8ab8b549c4df7bcd13ce.woff2",
        "bytes": 99172,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014,U+2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-a8d9e4cbc35ffdbc00d4a9f5cca76a012e0081e8a211ac90cb032e43337a0d23.woff2",
        "uri": "/api/library/fonts/font-10c8c3ea21/files/1-a8d9e4cbc35ffdbc00d4a9f5cca76a012e0081e8a211ac90cb032e43337a0d23.woff2",
        "bytes": 3186184,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-9FA0"
      }
    ]
  },
  {
    "slug": "font-33af908153",
    "excalidrawId": 10488,
    "name": "方正字迹-吕建德魏碑简体",
    "family": "方正字迹-吕建德魏碑简体",
    "category": "hand",
    "styles": [
      "Regular"
    ],
    "sample": "永 和 九 年 山 水 清 音",
    "formats": "WOFF2",
    "bytes": 9269448,
    "preview": "/font-previews/font-33af908153.webp",
    "metrics": {
      "unitsPerEm": 1000,
      "ascender": 1040,
      "descender": -140,
      "lineHeight": 1.18
    },
    "source": "其余512款\\其余512款\\方正字迹-吕建德魏碑简体.TTF",
    "sourceSha256": "33af9081535ae6690be83cd8bc2ab613159fe540618a04eef16505e6b532334f",
    "files": [
      {
        "name": "0-b90a37c2f24867cffc5aa7313287f781d72804a5c545cefc4c934114193ce846.woff2",
        "uri": "/api/library/fonts/font-33af908153/files/0-b90a37c2f24867cffc5aa7313287f781d72804a5c545cefc4c934114193ce846.woff2",
        "bytes": 63096,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+0020-007E,U+00A4,U+00A7-00A8,U+00B0-00B1,U+00B7,U+00D7,U+00E0-00E1,U+00E8-00EA,U+00EC-00ED,U+00F2-00F3,U+00F7,U+00F9-00FA,U+00FC,U+0101,U+0113,U+011B,U+012B,U+014D,U+016B,U+01CE,U+01D0,U+01D2,U+01D4,U+01D6,U+01D8,U+01DA,U+01DC,U+02C7,U+02C9,U+0391-03A1,U+03A3-03A9,U+03B1-03C1,U+03C3-03C9,U+0401,U+0410-044F,U+0451,U+2014-2016,U+2018-2019,U+201C-201D,U+2026,U+2030,U+2032-2033,U+203B,U+2103,U+2116,U+2160-216B,U+2190-2193,U+2208,U+220F,U+2211,U+221A,U+221D-221E,U+2220,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2260-2261,U+2264-2265,U+226E-226F,U+2299,U+22A5,U+2312,U+2460-2469,U+2474-249B,U+2500-254B,U+25A0-25A1,U+25B2-25B3,U+25C6-25C7,U+25CB,U+25CE-25CF,U+2605-2606,U+2640,U+2642,U+3000-3003,U+3005,U+3008-3011,U+3013-3017,U+3041-3093,U+30A1-30F6,U+3105-3129,U+3220-3229,U+FF01-FF5E,U+FFE0-FFE1,U+FFE3,U+FFE5"
      },
      {
        "name": "1-16a25a34db0824e42211ae47e6b424f401a06b622c697ee3493a67d0bf95bd5f.woff2",
        "uri": "/api/library/fonts/font-33af908153/files/1-16a25a34db0824e42211ae47e6b424f401a06b622c697ee3493a67d0bf95bd5f.woff2",
        "bytes": 2054032,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+4E00-5F69"
      },
      {
        "name": "2-9f149ba74169b682e6271265554a24d5b793b958603a1115eab225fae203958d.woff2",
        "uri": "/api/library/fonts/font-33af908153/files/2-9f149ba74169b682e6271265554a24d5b793b958603a1115eab225fae203958d.woff2",
        "bytes": 2320256,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+5F6A-7316"
      },
      {
        "name": "3-25a1607bdeb7bc44dedff5fad5520ced23907af9b463b8a317a8d1d585670f9f.woff2",
        "uri": "/api/library/fonts/font-33af908153/files/3-25a1607bdeb7bc44dedff5fad5520ced23907af9b463b8a317a8d1d585670f9f.woff2",
        "bytes": 2375176,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+7317-8708"
      },
      {
        "name": "4-493a5118a620b7f1c90b7f6a30ec3346c51c038ed7fae1d4127c8d1a0832ad5c.woff2",
        "uri": "/api/library/fonts/font-33af908153/files/4-493a5118a620b7f1c90b7f6a30ec3346c51c038ed7fae1d4127c8d1a0832ad5c.woff2",
        "bytes": 2456888,
        "weight": "400",
        "style": "normal",
        "unicodeRange": "U+8709-9FA0"
      }
    ]
  }
];
/* END GENERATED FONTS */

/** 自定义字体数字 id 的起点；内置字体（1..9、100、1000）永远小于它 */
export const LIBRARY_FONT_ID_MIN = 10000;

/** 场景里实际用到的字体：`id` 是元素 `fontFamily` 的值，`slug` 是账号收藏/存储的稳定键 */
export type SceneFontRef = { id: number; slug: string };

// 489 条目录按 id / slug 建索引一次，避免每次扫描文本元素都线性 find
let fontsBySlug: Map<string, LibraryFont> | null = null;
let fontsById: Map<number, LibraryFont> | null = null;

function slugIndex(): Map<string, LibraryFont> {
  if (!fontsBySlug) fontsBySlug = new Map(LIBRARY_FONTS.map((font) => [font.slug, font]));
  return fontsBySlug;
}

function idIndex(): Map<number, LibraryFont> {
  if (!fontsById) fontsById = new Map(LIBRARY_FONTS.map((font) => [font.excalidrawId, font]));
  return fontsById;
}

export function isLibraryFontSlug(value: string): boolean {
  return slugIndex().has(value);
}

export function libraryFontOfSlug(slug: string): LibraryFont | undefined {
  return slugIndex().get(slug);
}

export function libraryFontOfExcalidrawId(id: number): LibraryFont | undefined {
  return idIndex().get(id);
}

/**
 * 从场景元素里收集「实际用到的自定义字体」映射，供快照/本地缓存随场景一起落盘。
 *
 * - 只看未删除的 text 元素；`fontFamily` 小于 `LIBRARY_FONT_ID_MIN` 的是内置字体，不需要携带；
 * - 目录里查不到的 id 不返回（客户端只能展示未知字体提示，无法据此拉取字形）；
 * - 按数字 id 升序去重，保证同一场景每次生成的清单稳定。
 */
export function sceneFontManifest(elements: readonly unknown[]): SceneFontRef[] {
  const ids = new Set<number>();
  for (const raw of elements) {
    if (!raw || typeof raw !== 'object') continue;
    const element = raw as { type?: unknown; isDeleted?: unknown; fontFamily?: unknown };
    if (element.type !== 'text' || element.isDeleted === true) continue;
    const id = typeof element.fontFamily === 'number' ? element.fontFamily : Number(element.fontFamily);
    if (Number.isFinite(id) && id >= LIBRARY_FONT_ID_MIN) ids.add(id);
  }

  const manifest: SceneFontRef[] = [];
  for (const id of [...ids].sort((a, b) => a - b)) {
    const font = libraryFontOfExcalidrawId(id);
    if (font) manifest.push({ id, slug: font.slug });
  }
  return manifest;
}
