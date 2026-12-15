/**
 * 素材库目录项：2026-11-29 导入的五套手账、2026-12-01 导入的
 * E:\BaiduNetdiskDownload 十四个主题包，2026-12-04 导入的
 * 「12-2 手帐」十五套与「手帐素材」下十二套未入库素材包，
 * 以及同日晚间从 E:\BaiduNetdiskDownload\表情包 导入的六个表情包，
 * 2026-12-05 从 E:\BaiduNetdiskDownload\new 导入的六个手账素材包，
 * 2026-12-07 从 E:\BaiduNetdiskDownload\12-6、12-7 导入的十八个表情包，
 * 以及 2026-12-09 从 E:\BaiduNetdiskDownload\12-7 补导入的十二个表情包。
 * 以及 2026-12-09 从 E:\BaiduNetdiskDownload\「素材在这里」导入的十八个白边素材包。
 * 以及 2026-12-13 从 E:\BaiduNetdiskDownload\12-13\表情包 导入的六个表情包。
 * 以及 2026-12-13 从 E:\BaiduNetdiskDownload\12-13\手帐素材 导入的六个手账素材包。
 * 以及 2026-12-15 从 E:\BaiduNetdiskDownload\12-15 导入的六个表情包。
 *
 * 与 `handbook.ts` 的区别：这里只生成「素材库目录项」，不写 localStorage、
 * 不进画板侧栏；用户在素材库里添加后才由持久化层决定是否进入侧栏。
 * 原图随应用打包在 `public/handbook/<slug>/`，缩略图仍由网格懒生成。
 */
import type { CatalogThemeSeed } from "./handbookCatalog.generated";
import type { EmojiAsset, EmojiTheme } from "./types";

type CatalogConfig = {
  label: string;
  short: string;
  guide: string;
  guideLong: string;
  tags: string[];
};

export const CATALOG_CONFIG: Record<string, CatalogConfig> = {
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
  "christmas-backgrounds-frames": {
    label: "圣诞背景边框",
    short: "背景边框",
    guide: "圣诞主题的背景与边框，PNG 免扣：适合节日手账、贺卡和封面。",
    guideLong:
      "圣诞主题的背景图与边框，PNG 透明底方便叠加。适合节日手账、贺卡、封面和分区装饰；配色温暖，不抢主体。",
    tags: ["圣诞", "背景", "边框", "节日", "手账"],
  },
  "christmas-palette-01": {
    label: "圣诞配色 01",
    short: "配色01",
    guide: "圣诞海报的配色、元素与金色版本：适合节日拼贴、封面和配色参考。",
    guideLong:
      "同一套圣诞海报的 JPG 原图、金色点缀版和 PNG 免扣元素。适合节日拼贴、封面、卡片和配色参考；三种版本可以分开取用。",
    tags: ["圣诞", "配色", "海报", "拼贴", "节日"],
  },
  "christmas-palette-02": {
    label: "圣诞配色 02",
    short: "配色02",
    guide: "圣诞海报的配色、元素与金色版本：适合节日拼贴、封面和配色参考。",
    guideLong:
      "同一套圣诞海报的 JPG 原图、金色点缀版和 PNG 免扣元素。适合节日拼贴、封面、卡片和配色参考；三种版本可以分开取用。",
    tags: ["圣诞", "配色", "海报", "拼贴", "节日"],
  },
  "christmas-palette-03": {
    label: "圣诞配色 03",
    short: "配色03",
    guide: "圣诞海报的配色、元素与金色版本：适合节日拼贴、封面和配色参考。",
    guideLong:
      "同一套圣诞海报的 JPG 原图、金色点缀版和 PNG 免扣元素。适合节日拼贴、封面、卡片和配色参考；三种版本可以分开取用。",
    tags: ["圣诞", "配色", "海报", "拼贴", "节日"],
  },
  "christmas-palette-04": {
    label: "圣诞配色 04",
    short: "配色04",
    guide: "圣诞海报的配色、元素与金色版本：适合节日拼贴、封面和配色参考。",
    guideLong:
      "同一套圣诞海报的 JPG 原图、金色点缀版和 PNG 免扣元素。适合节日拼贴、封面、卡片和配色参考；三种版本可以分开取用。",
    tags: ["圣诞", "配色", "海报", "拼贴", "节日"],
  },
  "christmas-palette-05": {
    label: "圣诞配色 05",
    short: "配色05",
    guide: "圣诞海报的配色、元素与金色版本：适合节日拼贴、封面和配色参考。",
    guideLong:
      "同一套圣诞海报的 JPG 原图、金色点缀版和 PNG 免扣元素。适合节日拼贴、封面、卡片和配色参考；三种版本可以分开取用。",
    tags: ["圣诞", "配色", "海报", "拼贴", "节日"],
  },
  "christmas-palette-06": {
    label: "圣诞配色 06",
    short: "配色06",
    guide: "圣诞海报的配色、元素与金色版本：适合节日拼贴、封面和配色参考。",
    guideLong:
      "同一套圣诞海报的 JPG 原图、金色点缀版和 PNG 免扣元素。适合节日拼贴、封面、卡片和配色参考；三种版本可以分开取用。",
    tags: ["圣诞", "配色", "海报", "拼贴", "节日"],
  },
  "christmas-palette-07": {
    label: "圣诞配色 07",
    short: "配色07",
    guide: "圣诞海报的配色、元素与金色版本：适合节日拼贴、封面和配色参考。",
    guideLong:
      "同一套圣诞海报的 JPG 原图、金色点缀版和 PNG 免扣元素。适合节日拼贴、封面、卡片和配色参考；三种版本可以分开取用。",
    tags: ["圣诞", "配色", "海报", "拼贴", "节日"],
  },
  "christmas-palette-08": {
    label: "圣诞配色 08",
    short: "配色08",
    guide: "圣诞海报的配色、元素与金色版本：适合节日拼贴、封面和配色参考。",
    guideLong:
      "同一套圣诞海报的 JPG 原图、金色点缀版和 PNG 免扣元素。适合节日拼贴、封面、卡片和配色参考；三种版本可以分开取用。",
    tags: ["圣诞", "配色", "海报", "拼贴", "节日"],
  },
  "christmas-elements": {
    label: "圣诞装饰元素",
    short: "圣诞元素",
    guide: "圣诞花环、礼物与星星等装饰元素：适合拼贴和页面点缀。",
    guideLong:
      "圣诞花环、礼物、星星和节日小物组成的免扣元素。适合手账拼贴、卡片点缀、封面和留白装饰；透明底方便叠放。",
    tags: ["圣诞", "元素", "装饰", "拼贴", "手账"],
  },
  "bakery-food-cuts": {
    label: "烘焙小食",
    short: "烘焙",
    guide: "面包、三明治与西式小食的免扣图：适合食谱、菜单和手账拼贴。",
    guideLong:
      "吐司、三明治、面条和西式小食的透明免扣图。适合食谱卡片、菜单、餐饮手账和拼贴；食物细节完整，放大也耐看。",
    tags: ["食物", "烘焙", "免扣", "菜单", "手账"],
  },
  "christmas-florals": {
    label: "圣诞花饰",
    short: "花饰",
    guide: "圣诞花环与花卉免扣图：适合手账拼贴、贺卡和封面点缀。",
    guideLong:
      "圣诞花环、花卉和枝叶组成的免扣素材。适合手账拼贴、贺卡、封面和留白处的小装饰；透明底和暖色花材很适合节日纸面。",
    tags: ["圣诞", "花卉", "花环", "拼贴", "手账"],
  },
  "plaid-floral-wallpaper": {
    label: "格纹碎花壁纸",
    short: "格纹壁纸",
    guide: "格纹与碎花壁纸底图：适合手账背景、拼贴底衬和封面。",
    guideLong:
      "格纹质感与碎花图案的壁纸底图。适合手账背景、拼贴底衬、分区背景和封面；图案密度适中，压字或叠元素都清楚。",
    tags: ["格纹", "碎花", "壁纸", "背景", "手账"],
  },
  "cartoon-handdrawn-cuts": {
    label: "卡通手绘免扣",
    short: "卡通免扣",
    guide: "可爱卡通手绘元素：适合手账、便签和页面点缀。",
    guideLong:
      "可爱卡通风格的手绘免扣元素。适合手账、便签、留言卡和页面点缀；线条软萌，日常记录和聊天配图都好用。",
    tags: ["卡通", "手绘", "免扣", "可爱", "手账"],
  },
  "gothic-lineart": {
    label: "哥特线稿",
    short: "哥特线稿",
    guide: "136 款哥特风线条插画：适合暗色手账、拼贴和封面。",
    guideLong:
      "哥特风的线条插画与装饰图案。适合暗色手账、拼贴、封面和卡片装饰；黑白线条干净，叠在彩色纸面上也不乱。",
    tags: ["哥特", "线稿", "插画", "暗色", "手账"],
  },
  "viewfinder-frames": {
    label: "取景器边框",
    short: "取景框",
    guide: "相机取景器造型的边框：适合照片拼贴、手账封面和留念卡。",
    guideLong:
      "相机取景器造型的边框与免抠图。适合照片拼贴、手账封面、旅行记录和留念卡；把照片套进去就有胶片感。",
    tags: ["边框", "取景器", "照片", "拼贴", "手账"],
  },
  "ballet-vector-cuts": {
    label: "芭蕾风免扣",
    short: "芭蕾",
    guide: "芭蕾舞者与丝带元素：适合优雅手账、卡片和拼贴。",
    guideLong:
      "芭蕾舞者、丝带和轻盈装饰组成的免扣素材。适合优雅手账、卡片、封面和拼贴；线条纤细，适合留白较多的版面。",
    tags: ["芭蕾", "丝带", "免扣", "优雅", "手账"],
  },
  "purple-background-textures": {
    label: "紫色背景纹理",
    short: "紫纹理",
    guide: "紫色渐变与纹理底图：适合暗色手账、封面和分区背景。",
    guideLong:
      "紫色系的渐变、纹理与背景底图。适合暗色手账、封面、分区背景和拼贴底衬；饱和度柔和，压字也清楚。",
    tags: ["紫色", "背景", "纹理", "暗色", "手账"],
  },
  "pink-laser-heart-frames": {
    label: "粉色镭射爱心边框",
    short: "镭射边框",
    guide: "粉色镭射爱心与边框元素：适合地雷系手账、卡片和封面。",
    guideLong:
      "粉色镭射质感的爱心、边框和装饰元素，共七套。适合地雷系手账、卡片、封面和拼贴；亮面质感很有存在感。",
    tags: ["粉色", "镭射", "爱心", "边框", "地雷系"],
  },
  "dreamy-pastoral-decor": {
    label: "梦幻田园装饰",
    short: "田园",
    guide: "清新田园风背景、边框与插画：适合春日手账和拼贴。",
    guideLong:
      "田园风的背景、边框和植物插画。适合春日手账、野餐记录、卡片和拼贴；浅色花草让版面轻盈又耐看。",
    tags: ["田园", "清新", "背景", "插画", "手账"],
  },
  "fresh-plaid-backgrounds": {
    label: "清新格纹底图",
    short: "格纹底图",
    guide: "清新格纹底图：适合手账背景、便签和分区底衬。",
    guideLong:
      "清新配色的格纹底图，共四组。适合手账背景、便签、分区底衬和封面；低饱和格纹不抢内容，叠字或贴元素都合适。",
    tags: ["格纹", "底图", "背景", "清新", "手账"],
  },
  "retro-collage-lace": {
    label: "复古拼贴蕾丝",
    short: "复古蕾丝",
    guide: "复古拼贴风的蕾丝、蝴蝶结与边框：适合暗色手账和拼贴。",
    guideLong:
      "复古拼贴风的蕾丝、蝴蝶结、手帕与边框元素。适合暗色手账、卡片、封面和大幅拼贴；旧纸质感很有层次。",
    tags: ["复古", "蕾丝", "拼贴", "边框", "手账"],
  },
  "lace-patterns": {
    label: "蕾丝花纹",
    short: "蕾丝",
    guide: "精细蕾丝花纹：适合边框、底衬和封面装饰。",
    guideLong:
      "精细的蕾丝花纹素材，共 56 款。适合手账边框、底衬、封面和卡片装饰；透明底方便叠在任意纸面上。",
    tags: ["蕾丝", "花纹", "边框", "底衬", "手账"],
  },
  "gothic-ornament-frames": {
    label: "复古哥特花纹边框",
    short: "哥特花纹",
    guide: "哥特风欧式花纹与边框：适合复古手账、卡片和封面。",
    guideLong:
      "哥特风的欧式花纹、边框和做旧纹理。适合复古手账、卡片、封面和拼贴；深色装饰很适合压住大幅版面。",
    tags: ["哥特", "花纹", "边框", "复古", "手账"],
  },
  "lace-ribbon-frames": {
    label: "蕾丝蝴蝶结边框",
    short: "蝴蝶结边框",
    guide: "蕾丝、蝴蝶结与丝带边框：适合手账分区和卡片装饰。",
    guideLong:
      "蕾丝、蝴蝶结和丝带组成的边框元素。适合手账分区、卡片装饰、封面和拼贴；透明底适合叠在照片或纸面上。",
    tags: ["蕾丝", "蝴蝶结", "丝带", "边框", "手账"],
  },
  "forest-plant-cuts": {
    label: "森林幻象植物",
    short: "森林植物",
    guide: "森林植物免扣素材：适合自然系手账、拼贴和背景点缀。",
    guideLong:
      "森林里的植物、枝叶和自然元素免扣图。适合自然系手账、植物观察、拼贴和背景点缀；细节丰富，适合放大使用。",
    tags: ["森林", "植物", "免扣", "自然", "手账"],
  },
  "retro-paper-collage": {
    label: "复古文艺拼贴",
    short: "文艺拼贴",
    guide: "复古纸张、背景、边框与物件：适合文艺手账和大幅拼贴。",
    guideLong:
      "复古文艺风的纸张、背景、边框和拼贴物件。适合文艺手账、旅行记录、大幅拼贴和封面；旧纸与印刷质感很适合做底衬。",
    tags: ["复古", "拼贴", "纸张", "文艺", "手账"],
  },
  "binders-and-folders": {
    label: "复古收纳夹",
    short: "收纳夹",
    guide: "活页夹、文件夹与信封袋造型的免扣图：适合做手账分页、收纳盒封面。",
    guideLong:
      "活页夹、文件夹、信封袋等收纳造型的复古免扣素材。适合做手账分页、收纳盒封面、拼贴底衬和分区挡板；做旧纸感与牛皮色调，叠在任何纸面都有复古氛围。",
    tags: ["复古", "收纳", "活页夹", "信封", "手账"],
  },

  "papers-and-pages": {
    label: "复古纸页",
    short: "纸页",
    guide: "旧书页、撕纸与便签底图：适合做底衬、拼贴和留白过渡。",
    guideLong:
      "复古做旧的书页、纸张、便签和纸片底图。适合做手账底衬、拼贴铺垫、照片卡纸和留白过渡；旧纸纹理印刷细致，压字或叠元素都很出效果。",
    tags: ["复古", "纸张", "底衬", "拼贴", "手账"],
  },

  "notes-and-documents": {
    label: "便签文档",
    short: "便签",
    guide: "手写感便签、票据与文档造型：适合做留言条、清单和拼贴。",
    guideLong:
      "复古手写感便签、票据、信封、文档等造型素材。适合做留言条、清单、待办卡、拼贴元素和日记边角；做旧纸张与邮票印刷感，适合文艺风格版面。",
    tags: ["复古", "便签", "文档", "票据", "手账"],
  },

  "envelopes-and-stamps": {
    label: "信封邮票",
    short: "信封邮票",
    guide: "复古信封与邮票造型：适合做日记边角、拼贴元素和封面点缀。",
    guideLong:
      "复古信封、邮票、邮戳和邮政造型免扣素材。适合做日记边角、拼贴元素、封面点缀和旅行记录；做旧纸感与邮戳印章，营造远方旅行的氛围感。",
    tags: ["复古", "信封", "邮票", "邮政", "手账"],
  },

  "tape-and-details": {
    label: "胶带小物",
    short: "胶带小物",
    guide: "复古胶带、订书钉与回形针小物：适合做点缀和手账装饰。",
    guideLong:
      "复古胶带、订书钉、回形针、别针等小物造型免扣素材。适合做手账边角点缀、拼贴连线、装饰小图标和日记角落；细节精致，小尺寸放着很耐看。",
    tags: ["复古", "胶带", "小物", "装饰", "手账"],
  },

  "lace": {
    label: "复古蕾丝",
    short: "蕾丝",
    guide: "复古蕾丝花纹与花边造型：适合做边框、底衬和大幅拼贴。",
    guideLong:
      "复古风格的蕾丝花纹、花边、蝴蝶结和网纱造型免扣素材。适合做边框、底衬、大幅拼贴、封面装饰和角落点缀；蕾丝纹理精致，大幅使用也不会显得杂乱。",
    tags: ["复古", "蕾丝", "花边", "边框", "手账"],
  },

  "quotes": {
    label: "复古文字条",
    short: "文字条",
    guide: "复古英文短句与文字长条：适合做标题、引言和装饰。",
    guideLong:
      "复古风格的英文短句、标语和文字长条免扣素材。适合做标题、引言、封面文字、拼贴元素和装饰小条；字体复古印刷感，压在任意纸面上都不抢主图。",
    tags: ["复古", "文字", "英文", "标语", "手账"],
  },

  "jili-1-3": {
    label: "吉利兔 1-3 合集",
    short: "吉利兔",
    guide: "粉色吉利兔配韩文短句：适合撒娇、夸夸和日常聊天。",
    guideLong:
      "粉色兔子「吉利」的 1-3 合集，举手、比心、流泪等小动作配「귀여워」等韩文短句。适合撒娇、夸夸、报备和日常聊天；手绘线条干净，做手账贴纸也很合适。",
    tags: ["兔子", "韩系", "可爱", "文字", "撒娇"],
  },

  "l330": {
    label: "L330 水果团子",
    short: "水果团子",
    guide: "3D 水果造型的小团子：适合打招呼、卖萌和表情回复。",
    guideLong:
      "青苹果、草莓等水果造型的 3D 小团子，圆润的果冻质感和呆萌表情。适合打招呼、卖萌、道谢和表情回复；干净的白底抠图放进聊天或手账都很清爽。",
    tags: ["3D", "水果", "可爱", "卖萌", "表情"],
  },

  "larme-my-melody": {
    label: "LARME × My Melody",
    short: "My Melody",
    guide: "My Melody 静态与动态贴纸：适合聊天、撒娇和手账点缀。",
    guideLong:
      "LARME 联名 My Melody 的表情合集，含去字动态、日文动态与静态三组。适合聊天、撒娇、道谢和手账点缀；GIF 动图活泼，静态版更适合拼贴和打印。",
    tags: ["My Melody", "三丽鸥", "动态", "日系", "联名"],
  },

  "monamhee-friends-life": {
    label: "MONAMHEE 好友日常",
    short: "MONAMHEE",
    guide: "毛绒小猫的好友日常：适合拥抱、撒娇和闺蜜聊天。",
    guideLong:
      "MONAMHEE 的毛绒小猫好友组合，穿灯笼裤的棕猫与黑猫配「안아줘요」等韩文短句。适合拥抱、撒娇、闺蜜聊天和日常报备；毛绒质感很软萌。",
    tags: ["猫", "韩系", "毛绒", "好友", "撒娇"],
  },

  "zanmang-loopy-ver10": {
    label: "Zanmang Loopy 10",
    short: "Loopy",
    guide: "粉色海狸 Loopy 的 3D 表情：适合撒娇、委屈和日常回复。",
    guideLong:
      "Zanmang Loopy 第 10 弹的 3D 粉色海狸表情，开心、流泪、发呆等小情绪都有。适合撒娇、委屈、道谢和日常回复；圆润的 3D 质感很讨喜。",
    tags: ["Loopy", "海狸", "3D", "可爱", "表情"],
  },

  "sylvanian-cutout-2": {
    label: "森贝儿抠图 2",
    short: "森贝儿",
    guide: "森贝儿家族场景抠图：适合手账拼贴、故事感和装饰。",
    guideLong:
      "森贝儿家族（Sylvanian Families）第二弹场景抠图，小猪、蜜蜂、蜂蜜罐等生活小场景。适合手账拼贴、故事感排版、装饰和打印剪贴；写实质感很适合做场景卡。",
    tags: ["森贝儿", "场景", "抠图", "手账", "装饰"],
  },

  "pastel-3d-objects": {
    label: "奶油立体小物",
    short: "立体小物",
    guide: "奶油质感的 3D 小物与动物：适合手账点缀、贴纸和日常配图。",
    guideLong:
      "圆润的 3D 奶油质感小物：水果、甜品、猫熊海豹和音乐符号等。适合手账点缀、分区装饰、贴纸拼贴和日常配图；柔和的粉彩色放在纸面上很清爽。",
    tags: ["3D", "立体", "奶油", "小物", "手账"],
  },

  "awai-blue-stickers": {
    label: "水色少女贴纸",
    short: "水色少女",
    guide: "淡蓝水彩的少女与萌物贴纸：适合手账拼贴、留言和封面。",
    guideLong:
      "淡蓝与白色水彩的动漫少女、猫狗萌物和韩文短句贴纸。适合手账拼贴、留言卡、封面和心情记录；清透的水色叠在纸面上很轻盈。",
    tags: ["水彩", "淡蓝", "少女", "贴纸", "手账"],
  },

  "melody-pink-stickers": {
    label: "Melody 粉红手账",
    short: "Melody",
    guide: "My Melody 粉红贴纸与边框：适合手账装饰、留言和封面。",
    guideLong:
      "My Melody 与蝴蝶结、糖果、蛋糕、彩旗、丝带和对话框组成的粉色贴纸。适合手账装饰、留言卡、封面和分区点缀；粉白配色甜而不腻。",
    tags: ["My Melody", "三丽鸥", "粉色", "贴纸", "手账"],
  },

  "angel-blue-icons": {
    label: "天使病系图标",
    short: "天使水蓝",
    guide: "水蓝天使与病系小图标：适合暗色手账、拼贴和情绪记录。",
    guideLong:
      "水蓝色的天使光环、翅膀、爱心、药丸、注射器和「天使」等病系小图标。适合暗色手账、拼贴、情绪记录和封面点缀；冷调水蓝配病娇元素很有辨识度。",
    tags: ["天使", "病系", "水蓝", "图标", "手账"],
  },

  "rainbow-tape-strips": {
    label: "彩虹胶带分割线",
    short: "胶带条",
    guide: "彩虹色系的胶带与分割线条：适合手账分区、页边和拼贴。",
    guideLong:
      "92 款细长胶带与分割线条，涵盖条纹、波点、爱心、星星、格纹、天空、飞机和小房子等图案。适合手账分区、页边装饰、标题下划线和拼贴；长条造型做分隔很省事。",
    tags: ["胶带", "分割线", "彩虹", "条纹", "手账"],
  },

  "sweet-dessert-cafe": {
    label: "韩系甜品咖啡",
    short: "甜品咖啡",
    guide: "韩系咖啡与甜品插画：适合食谱、探店记录和手账拼贴。",
    guideLong:
      "韩文标注的咖啡、蛋糕、马卡龙、华夫饼和冰沙等手绘甜品插画。适合食谱卡片、探店记录、菜单和手账拼贴；写实又温柔的配色很有咖啡馆氛围。",
    tags: ["韩系", "甜品", "咖啡", "插画", "手账"],
  },

  "dog-lies-down": {
    label: "躺平小狗",
    short: "躺平狗",
    guide: "黑白小狗的躺平日常：适合打招呼、犯困和日常撒娇。",
    guideLong:
      "黑白配色的小狗，躺着、发呆、裹被子和说「휴ㅎㅎ」的日常片段。适合打招呼、犯困、报备休息和撒娇；软乎乎的线条放进聊天或手账都很松弛。",
    tags: ["小狗", "躺平", "可爱", "日常", "撒娇"],
  },

  "chuguming-pink": {
    label: "Chuguming 粉兔",
    short: "Chuguming",
    guide: "粉色头盔兔的韩文短句：适合撒娇、吐槽和突然冒泡。",
    guideLong:
      "戴粉色头盔的吉利兔，比心、疑问和「갑자기 나타나!」等韩文短句。适合撒娇、吐槽、突然冒泡和日常聊天；粉白配色轻快又有点小毒舌。",
    tags: ["兔子", "粉色", "韩系", "撒娇", "文字"],
  },

  "meomeo-couple-6": {
    label: "Meomeo 情侣 6",
    short: "Meomeo 情侣",
    guide: "毛绒猫咪情侣的贴贴日常：适合恋爱报备、约饭和撒娇。",
    guideLong:
      "两只毛绒白猫的拥抱、贴贴和「밥 먹으러 가자」等韩文短句。适合情侣聊天、约饭报备、撒娇和闺蜜斗图；软绒质感很甜但不腻。",
    tags: ["猫", "情侣", "韩系", "撒娇", "日常"],
  },

  "k1502": {
    label: "圣诞小熊日常",
    short: "圣诞熊",
    guide: "圣诞小熊与森林伙伴的冬日日常：适合节日祝福和手账配图。",
    guideLong:
      "小熊、小鹿和女孩在圣诞季的日常：送礼物、喝热可可、海边散步和花环合照。适合节日祝福、冬日手账和暖心问候；红绿配色热闹又温和。",
    tags: ["圣诞", "小熊", "冬日", "节日", "手账"],
  },

  "mini-opanchu-usagi": {
    label: "Opanchu 迷你兔",
    short: "Opanchu",
    guide: "粉色迷你兔的大头表情：适合卖萌、无语和表情回复。",
    guideLong:
      "Opanchu Usagi 的粉色大头兔，爱心眼、无语脸、喝饮料等夸张表情。适合卖萌、撒娇、无语和表情回复；粗线条和大头比例很有辨识度。",
    tags: ["兔子", "粉色", "表情", "卖萌", "日系"],
  },

  "soft-fluffy-fairy": {
    label: "软绵小仙女",
    short: "小仙女",
    guide: "软绵粉彩的小仙女贴纸：适合晚安、治愈和手账点缀。",
    guideLong:
      "粉彩水彩的小仙女、星月、花篮和吊床，闭眼微笑的治愈表情。适合晚安、抱抱、治愈系聊天和手账点缀；半透明的水彩感很轻盈。",
    tags: ["小仙女", "粉彩", "治愈", "晚安", "手账"],
  },

  "ttyottyo-four-cut": {
    label: "Ttyottyo 四格",
    short: "四格",
    guide: "四格大头贴里的白兔日常：适合记录、拼贴和照片框。",
    guideLong:
      "Ttyottyo 的四格大头贴，白兔在不同配色的相框里做小动作。适合手账记录、照片拼贴、人生四格和封面装饰；做成贴纸会很有拍立得的感觉。",
    tags: ["四格", "大头贴", "白兔", "拼贴", "手账"],
  },

  "l1054": {
    label: "Hello Kitty 粉心",
    short: "Kitty",
    guide: "Hello Kitty 与泰迪熊的粉色爱心：适合甜系聊天和手账装饰。",
    guideLong:
      "Hello Kitty 抱着泰迪熊、粉色爱心、樱花和小花边。适合甜系聊天、告白、闺蜜分享和手账装饰；粉白配色经典又耐看。",
    tags: ["Hello Kitty", "三丽鸥", "粉色", "爱心", "贴纸"],
  },

  "l478": {
    label: "草莓甜点拼贴",
    short: "草莓拼贴",
    guide: "草莓、甜点和格纹的实物拼贴：适合食谱、探店和手账底图。",
    guideLong:
      "草莓、草莓大福、糖葫芦、樱桃和格纹布纹的实物拼贴。适合食谱卡片、甜品探店、手账底图和拼贴装饰；写实质感很适合做小插图。",
    tags: ["草莓", "甜品", "拼贴", "格纹", "手账"],
  },

  "jirai-neon-icons": {
    label: "地雷系霓虹图标",
    short: "霓虹图标",
    guide: "粉色霓虹描边小图标：适合地雷系手账、拼贴和界面装饰。",
    guideLong:
      "粉色霓虹描边的心形、星星、兔子、药丸和闪光小图标，共 200 款。适合地雷系手账、深色背景、界面拼贴和分区点缀；发光线条在暗色底上很抓眼。",
    tags: ["地雷系", "霓虹", "图标", "粉色", "拼贴"],
  },

  "youyou-family": {
    label: "幽幽家族",
    short: "幽幽",
    guide: "日系软糯小幽灵的表情包：适合吐槽、加油和日常回复。",
    guideLong:
      "「幽幽家族」的软糯小幽灵和布丁小生物，配「ねーん」「がんば」等日文短句。适合吐槽、加油、无奈和日常回复；白白软软的形象很有亲和力。",
    tags: ["幽灵", "日系", "可爱", "文字", "表情"],
  },

  "sylvanian-static-collection": {
    label: "森贝儿静态合集",
    short: "森贝儿",
    guide: "森贝儿家族的静态肖像与场景：适合手账拼贴和故事感排版。",
    guideLong:
      "森贝儿家族的兔子、松鼠和小熊，穿礼服、拿气球、送花和举牌加油。适合手账拼贴、故事感排版、卡片和打印剪贴；写实又温馨。",
    tags: ["森贝儿", "静态", "场景", "手账", "装饰"],
  },

  "mini-chubby-rabbit-bbanggle": {
    label: "Bbanggle 胖脸颊兔",
    short: "Bbanggle",
    guide: "胖脸颊白兔抱爱心的表情：适合撒娇、抱抱和日常回复。",
    guideLong:
      "Bbanggle 的白兔扁脸和大脸颊，抱爱心、害羞、发呆和比心。适合撒娇、抱抱、道谢和日常回复；简单线条配上粉红脸颊，软萌又安静。",
    tags: ["兔子", "白兔", "爱心", "撒娇", "表情"],
  },

  "flap-flap-bunny": {
    label: "扑扑耳兔 1004",
    short: "扑扑兔",
    guide: "蓝色长耳兔的扑耳表情：适合卖萌、无语和聊天回复。",
    guideLong:
      "蓝色长耳兔「flap flap」系列，甩耳朵、比耶和「메롱」等韩文短句，含韩文与无字两版。适合卖萌、无语、吐槽和聊天回复；水蓝色很清爽。",
    tags: ["兔子", "蓝色", "韩系", "卖萌", "文字"],
  },

  "moving-fuwamochi-usachan": {
    label: "Moving 软绵兔",
    short: "软绵兔",
    guide: "软绵兔兔与布丁的静态动态对照：适合晚安、抱抱和治愈聊天。",
    guideLong:
      "fuwamochi usachan 的粉白软绵兔，抱布丁、发呆和害羞，含动态 GIF 与静态 PNG。适合晚安、抱抱、撒娇和治愈系聊天；低饱和粉彩很温柔。",
    tags: ["兔子", "软绵", "动态", "治愈", "晚安"],
  },

  "love-death": {
    label: "Love Death 地雷兔",
    short: "Love Death",
    guide: "粉黑地雷系兔子的情绪短句：适合深夜聊天、吐槽和个性手账。",
    guideLong:
      "粉黑配色的地雷系兔子，配「回神終了」「好想談戀愛」等中文短句和蝴蝶结、爱心元素。适合深夜聊天、吐槽、情绪记录和个性手账；Y2K 感很强。",
    tags: ["地雷系", "兔子", "Y2K", "文字", "表情"],
  },

  "newjeans": {
    label: "NewJeans 少女",
    short: "NewJeans",
    guide: "NewJeans 成员的粉丝插画：适合追星聊天、封面和手账。",
    guideLong:
      "NewJeans 五位成员的粉丝向插画，猫耳、抱枕和舞台造型等。适合追星聊天、群聊斗图、手账封面和应援物；画风清爽，成员特征好认。",
    tags: ["NewJeans", "偶像", "少女", "追星", "插画"],
  },

  "hyaluronic-duck": {
    label: "玻尿酸小黄鸭",
    short: "小黄鸭",
    guide: "3D 小黄鸭的英文短句：适合打招呼、夸夸和表情回复。",
    guideLong:
      "毛绒质感的 3D 小黄鸭，戴帽子、吃拉面、举牌「Hello」「CONGRATS」和「MORNING!」。适合打招呼、夸夸、早安和表情回复；亮黄色很醒目。",
    tags: ["小黄鸭", "3D", "英文", "可爱", "表情"],
  },

  "normal-life-badduk-2": {
    label: "黑猫 Badduk 2",
    short: "Badduk",
    guide: "黑猫 Badduk 的懒散日常：适合打招呼、发呆和日常回复。",
    guideLong:
      "红心脑袋的黑猫 Badduk，扑跳、发呆、犯困和撒娇的日常动作。适合打招呼、吐槽、犯困报备和日常回复；黑白红三色很醒目。",
    tags: ["黑猫", "Badduk", "可爱", "日常", "表情"],
  },

  "teeny-tiny-mini-kedaengee-2": {
    label: "迷你粉团 Kedaengee 2",
    short: "Kedaengee",
    guide: "粉色小团子的软萌表情：适合撒娇、卖萌和日常回复。",
    guideLong:
      "粉色小团子 Kedaengee，头顶小花、吐舌头和追网球，表情软糯。适合撒娇、卖萌、开心和日常回复；粉彩配色很治愈。",
    tags: ["粉色", "小团子", "可爱", "卖萌", "表情"],
  },

  "the-quirky-seal": {
    label: "古怪海豹",
    short: "古怪海豹",
    guide: "线条海豹的夸张反应：适合吐槽、抓狂和日常回复。",
    guideLong:
      "简笔线条的白色海豹，尖叫、画圈和做出夸张反应。适合吐槽、抓狂、无语和日常回复；黑白线条配一点红色很抓眼。",
    tags: ["海豹", "线条", "搞笑", "反应", "表情"],
  },

  "hamster-dazzling-moves": {
    label: "仓鼠闪亮动作",
    short: "闪亮仓鼠",
    guide: "白仓鼠的卖力小动作：适合加油、耍宝和日常回复。",
    guideLong:
      "圆滚滚的白仓鼠，挥棍、吊公交拉环和背小包，动作卖力又憨。适合加油、耍宝、通勤吐槽和日常回复；浅色系很清爽。",
    tags: ["仓鼠", "动作", "搞笑", "日常", "表情"],
  },

  "teeny-tiny-hamster": {
    label: "迷你仓鼠静态",
    short: "迷你仓鼠",
    guide: "奶白小仓鼠的静态表情：适合卖萌、犯困和聊天回复。",
    guideLong:
      "奶白色的小仓鼠，戴耳机、吐舌头和小手比划，静态表情软乎乎的。适合卖萌、犯困、听歌和日常回复；干净线条很耐看。",
    tags: ["仓鼠", "静态", "可爱", "卖萌", "表情"],
  },

  "alien-or-cat": {
    label: "外星猫 Alien Cat",
    short: "外星猫",
    guide: "荧光绿外星猫的搞怪表情：适合吐槽、装酷和群聊斗图。",
    guideLong:
      "荧光绿的外星猫，戴红色波浪眼镜、打领带、拎公文包，还会流泪装可怜。适合吐槽、装酷、上班梗和群聊斗图；Y2K 感很强。",
    tags: ["外星猫", "绿色", "搞怪", "Y2K", "表情"],
  },

  "hello-frog-7": {
    label: "Hello Frog 7",
    short: "青蛙",
    guide: "绿色小青蛙的贴贴日常：适合表白、抱抱和情侣聊天。",
    guideLong:
      "亮绿色的小青蛙，抱心、贴贴和门后探头送爱心。适合表白、抱抱、情侣聊天和闺蜜斗图；极简线条配粉色爱心很甜。",
    tags: ["青蛙", "爱心", "情侣", "贴贴", "表情"],
  },

  "potato-puppy-gamja-2": {
    label: "土豆小狗 Gamja 2",
    short: "土豆狗",
    guide: "奶油色小狗的夸张情绪：适合大哭、开心和日常撒娇。",
    guideLong:
      "奶油色的土豆小狗 Gamja，张嘴大哭、抱心卖萌和眯眼撒娇。适合大哭、开心、撒娇和日常回复；软糯配色很讨喜。",
    tags: ["小狗", "土豆", "撒娇", "情绪", "表情"],
  },

  "the-little-cat-salon": {
    label: "小猫理发店",
    short: "猫咪沙龙",
    guide: "小猫理发店的日常：适合换发型、夸夸和日常回复。",
    guideLong:
      "理发店旋转灯、绿色围布下的小猫和音符，围绕剪发与造型展开。适合换发型、夸夸、服务场景和日常回复；暖色系很有生活感。",
    tags: ["小猫", "理发店", "日常", "生活", "表情"],
  },

  "moving-ddiringguri": {
    label: "Ddiringguri 绿团子",
    short: "Ddiringguri",
    guide: "3D 绿团子的情绪反应：适合吐槽、装乖和日常回复。",
    guideLong:
      "3D 质感的绿色小团子 Ddiringguri，流泪、戴草莓帽和红框眼镜，表情丰富。适合吐槽、装乖、卖萌和日常回复；圆润造型很好捏。",
    tags: ["绿团子", "3D", "搞怪", "情绪", "表情"],
  },

  "tuktakpotato-2": {
    label: "Tuktakpotato 土豆 2",
    short: "土豆",
    guide: "3D 土豆人的搞怪手势：适合吐槽、点赞和日常回复。",
    guideLong:
      "戴黑框眼镜的 3D 土豆人 Tuktakpotato，竖手指、比心和大笑。适合吐槽、点赞、撒娇和日常回复；土黄色配红心很有记忆点。",
    tags: ["土豆", "3D", "搞怪", "手势", "表情"],
  },

  "esther-bunny-little": {
    label: "Esther Bunny Little",
    short: "Esther Bunny",
    guide: "粉色蝴蝶结兔兔的甜美日常：适合道谢、贴贴和闺蜜聊天。",
    guideLong:
      "粉色和黄色的小兔 Esther Bunny，戴大蝴蝶结、抱爱心的「さんきゅ」道谢表情。适合道谢、贴贴、闺蜜聊天和甜系手账；粉彩线条很柔软。",
    tags: ["兔子", "蝴蝶结", "粉色", "道谢", "表情"],
  },

  "tangyi-white-border": {
    label: "唐怡白边素材合集",
    short: "唐怡",
    guide: "唐怡的白色描边免抠素材：适合手账分区、拼贴和封面装饰。",
    guideLong:
      "唐怡的白色描边免抠合集，含月份素材、底纹、边角、蝴蝶结、蕾丝框、心形与少量泳池照片。适合手账分区、拼贴、封面和页边装饰；白色描边叠在彩色纸面上很干净。",
    tags: ["白边", "免抠", "手账", "拼贴", "底纹"],
  },

  "xiaomeng-white-border": {
    label: "小蒙白边贴纸",
    short: "小蒙",
    guide: "白色描边的小猫、云朵与小物：适合手账点缀和拼贴。",
    guideLong:
      "小蒙的白色描边贴纸，含睡觉小猫、爱心、云朵、铅笔、尺子和对话气泡等。适合手账点缀、拼贴、页边和分区；极简白线放大看也很细腻。",
    tags: ["白边", "贴纸", "小猫", "小物", "手账"],
  },

  "timo-cream-doodles": {
    label: "提莫奶油涂鸦",
    short: "提莫",
    guide: "奶油风的白色描边小物：适合手账拼贴和封面。",
    guideLong:
      "提莫的白色描边小素材，含小熊、兔子、相机、蝴蝶结、眼镜和星星等。适合手账拼贴、封面、分区和留白点缀；奶油感线条软萌百搭。",
    tags: ["白边", "涂鸦", "奶油", "可爱", "手账"],
  },

  "tsuki-white-border": {
    label: "月の白边素材",
    short: "月白边",
    guide: "月的小猫云朵白边素材：适合手账页边和拼贴。",
    guideLong:
      "月的白色描边素材，含小猫、云朵、小物和细长分割线。适合手账页边、拼贴、分区和封面；白线干净，叠在粉色或彩色纸面上很轻盈。",
    tags: ["白边", "小猫", "云朵", "手账", "日系"],
  },

  "chestnut-mini-icons": {
    label: "栗子迷你小图标",
    short: "栗子",
    guide: "彩色与黑透的迷你小图标：适合手账点缀和清单。",
    guideLong:
      "栗子素材的迷你小图标，分彩色与黑透两组，含星星、爱心、蝴蝶结、甜点和小动物。适合手账点缀、清单、行程表和拼贴；尺寸小，做项目符号很顺手。",
    tags: ["小图标", "彩色", "黑透", "手账", "点缀"],
  },

  "sweet-pastel-doodles": {
    label: "甜の粉彩涂鸦",
    short: "甜の",
    guide: "粉彩描边的兔子与小动物：适合手账拼贴和心情记录。",
    guideLong:
      "甜の的粉彩描边小动物，含兔子、小鸡、小熊、星星、爱心和花朵。适合手账拼贴、心情记录、留言卡和封面；柔和粉彩很治愈。",
    tags: ["粉彩", "涂鸦", "兔子", "治愈", "手账"],
  },

  "sweet-white-border": {
    label: "甜の白边素材",
    short: "甜白边",
    guide: "白色描边的甜点与蝴蝶结：适合手账分区和封面。",
    guideLong:
      "甜の的白色描边素材，含西瓜、蝴蝶结、花朵、汽车、星星、爱心和纸飞机等。适合手账分区、封面、页边和拼贴；白线造型简洁好搭配。",
    tags: ["白边", "甜点", "蝴蝶结", "手账", "可爱"],
  },

  "cinnamoroll-white-border": {
    label: "玉桂狗白边贴纸",
    short: "玉桂狗",
    guide: "玉桂狗（大耳狗）的白边表情：适合手账拼贴和聊天配图。",
    guideLong:
      "玉桂狗（Cinnamoroll）的白色描边表情，含笑脸、睡觉、抱花、彩虹和甜点等。适合手账拼贴、封面、聊天配图和分区；白边造型软萌，叠色纸很清爽。",
    tags: ["玉桂狗", "三丽鸥", "白边", "贴纸", "手账"],
  },

  "cinnamoroll-colored": {
    label: "玉桂狗上色贴纸",
    short: "玉桂上色",
    guide: "玉桂狗（大耳狗）的粉彩上色贴纸：适合手账装饰和封面。",
    guideLong:
      "玉桂狗（Cinnamoroll）的粉彩上色贴纸，含气球、蛋糕、皇冠、茶杯、彩虹和雨伞等。适合手账装饰、封面、留言卡和拼贴；浅粉浅蓝配色很温柔。",
    tags: ["玉桂狗", "三丽鸥", "上色", "贴纸", "手账"],
  },

  "white-border-batch-1": {
    label: "白边素材一辑",
    short: "白边一辑",
    guide: "动漫少女与兔子头的白边素材：适合手账拼贴和封面。",
    guideLong:
      "白色描边的动漫少女头像与兔子头素材，分小图与兔子两组。适合手账拼贴、封面、页边和聊天配图；线条轻巧，适合叠在浅色纸面上。",
    tags: ["白边", "少女", "兔子", "拼贴", "手账"],
  },

  "white-border-batch-3": {
    label: "白边素材三辑",
    short: "白边三辑",
    guide: "细白线的小瓶、小猫与小物：适合手账页边和底纹。",
    guideLong:
      "细白线勾画的小瓶、小猫、小物与点线装饰。适合手账页边、底纹、分区和拼贴；线条极细，适合做低调的底层装饰。",
    tags: ["白边", "细线", "小物", "底纹", "手账"],
  },

  "white-border-batch-5": {
    label: "白边素材五辑",
    short: "白边五辑",
    guide: "迷你白边兔子与小动物：适合手账点缀和贴纸。",
    guideLong:
      "迷你尺寸的白边兔子、小熊和小动物，部分带一点彩色点缀。适合手账点缀、清单、贴纸拼贴和页边；小尺寸排成一行很可爱。",
    tags: ["白边", "迷你", "兔子", "贴纸", "手账"],
  },

  "sanrio-white-border": {
    label: "三丽鸥白边贴纸",
    short: "三丽鸥",
    guide: "Hello Kitty、Melody、Kuromi 的白边与上色贴纸：适合手账封面和拼贴。",
    guideLong:
      "三丽鸥角色的白边与粉彩上色贴纸，含 Hello Kitty、My Melody、Kuromi 和蝴蝶结、甜点等。适合手账封面、拼贴、留言卡和分区；角色齐全，甜系版面很好用。",
    tags: ["三丽鸥", "Hello Kitty", "白边", "贴纸", "手账"],
  },

  "materials-vol-5": {
    label: "素材第五期",
    short: "第五期",
    guide: "奶油素材小窝第五期的白边小图：适合手账拼贴和页边。",
    guideLong:
      "奶油素材小窝第五期的白边小图，含兔子、爱心、小物和细线装饰。适合手账拼贴、页边、分区和封面；白线干净，适合做轻量点缀。",
    tags: ["白边", "奶油", "小图", "拼贴", "手账"],
  },

  "paolu-icons-2": {
    label: "跑路素材二辑",
    short: "跑路二辑",
    guide: "爱心、蝴蝶结、糖果等白边小图标：适合手账点缀。",
    guideLong:
      "跑路素材二辑的白边小图标，含爱心、蝴蝶结、糖果、胡萝卜、彩虹和棒棒糖等。适合手账点缀、清单、贴纸和页边；小图标很百搭。",
    tags: ["白边", "图标", "爱心", "糖果", "手账"],
  },

  "paolu-icons-3": {
    label: "跑路素材三辑",
    short: "跑路三辑",
    guide: "数量丰富的白边小图与兔子：适合手账拼贴和分区。",
    guideLong:
      "跑路素材三辑的白边小图合集，含兔子、草莓、甜点、星星、花朵和小物等。适合手账拼贴、分区、清单和页边；素材量大，挑选用起来很自由。",
    tags: ["白边", "小图", "兔子", "拼贴", "手账"],
  },

  "paolu-icons-6": {
    label: "跑路素材六辑",
    short: "跑路六辑",
    guide: "白边小动物与甜品图标：适合手账点缀和留言卡。",
    guideLong:
      "跑路素材六辑的白边小动物与甜品图标，含兔子、小熊、冰淇淋、花朵、蛋糕和爱心等。适合手账点缀、留言卡、清单和拼贴；线条圆润可爱。",
    tags: ["白边", "小动物", "甜品", "手账", "可爱"],
  },
  "my-mom-is-the-best-daughter": {
    label: "白团子出门日常",
    short: "白团子",
    guide: "白色绒团子的撒娇与出门日常：适合报备、打招呼和表情回复。",
    guideLong: "白色绒团子抱着奶油酥、门后探头、比心和大哭，配「다녀오겠어요」等韩文短句。适合出门报备、打招呼、撒娇和日常回复；粉腮与奶油色很软萌。",
    tags: ["白团子", "韩系", "日常", "撒娇", "表情"],
  },

  "mochinyami-friends-graffiti": {
    label: "MOCHINYAMI 涂鸦猫",
    short: "Mochinyami",
    guide: "橘白小猫与伙伴的涂鸦表情：适合打招呼、撒娇和闺蜜聊天。",
    guideLong: "MOCHINYAMI 与朋友们的涂鸦风手绘，橘白小猫配粉色爱心、腮红和歪头小动作。适合打招呼、撒娇、闺蜜聊天和日常回复；粗线条涂鸦很有手账感。",
    tags: ["猫", "涂鸦", "手绘", "可爱", "表情"],
  },

  "sugar-cubs-love": {
    label: "糖熊情侣",
    short: "糖熊",
    guide: "粉绿小熊的抱抱与赖床：适合情侣聊天、撒娇和晚安。",
    guideLong: "粉色与橄榄绿两只糖熊的抱抱、亲亲、赖床和举牌，配「起きて～」「ぎゅっ」等日文短句。适合情侣聊天、撒娇、道晚安和日常回复；毛绒质感很温柔。",
    tags: ["熊", "情侣", "日系", "撒娇", "动态"],
  },

  "l1132": {
    label: "焦糖 Kitty 夏日",
    short: "焦糖 Kitty",
    guide: "焦糖色 Hello Kitty 的夏日造型：适合夏日问候和甜系手账。",
    guideLong: "焦糖肤色的 Hello Kitty 戴粉色扶桑花、穿条纹泳装，闭眼和比心的小表情。适合夏日问候、旅行手账、甜系聊天和封面装饰；暖棕配亮粉很有度假感。",
    tags: ["Hello Kitty", "三丽鸥", "夏日", "焦糖", "贴纸"],
  },

  "l1168": {
    label: "粉耳白兔",
    short: "粉耳兔",
    guide: "粉耳白兔的撒星星与小情绪：适合打招呼、夸夸和日常回复。",
    guideLong: "白色小兔甩耳朵、比耶、撒星星和流泪，偶尔和灰猫同框，配「OK」等短句。适合打招呼、夸夸、安慰和日常回复；极简线条配粉色耳朵很清爽。",
    tags: ["兔子", "白色", "星星", "可爱", "表情"],
  },

  "tomogames-yukkuri-3": {
    label: "Yukkuri 橙猫 Part3",
    short: "Yukkuri",
    guide: "橙发 Yukkuri 的点赞与爱心：适合群聊斗图、吐槽和表情回复。",
    guideLong: "TomoGames 的 Yukkuri 第三弹，橙发猫耳角色流泪、戴发夹，配点赞和爱心小图标。适合群聊斗图、吐槽、点赞和表情回复；东方梗与夸张表情很有辨识度。",
    tags: ["Yukkuri", "东方", "橙发", "搞怪", "表情"],
  },
  "cat-hand-gestures": {
    label: "猫咪手势",
    short: "猫爪",
    guide: "白猫爪的比心与剪刀手：适合打招呼、卖萌和手账点缀。",
    guideLong: "白色猫爪张开肉垫、比心、竖剪刀手、鼓肌肉和踩奶，配红色小爱心。适合打招呼、卖萌、撒娇和手账点缀；软乎乎的粉色肉垫很讨喜。",
    tags: ["猫爪", "手势", "可爱", "贴纸", "手账"],
  },

  "color-pop-alphabet": {
    label: "彩糖字母贴纸",
    short: "彩糖字母",
    guide: "彩色几何底上的字母贴纸：适合手账标题、分页和拼贴。",
    guideLong: "爱心、圆形、方形和花朵等彩色几何底，搭配立体字母，高饱和撞色。适合手账标题、分页标签、封面和拼贴；GIF 版还带轻微动态。",
    tags: ["字母", "彩色", "贴纸", "标题", "手账"],
  },

  "splash-watercolor-deco": {
    label: "水彩花卉装饰",
    short: "水彩花卉",
    guide: "水彩晕染的花朵与枝叶：适合手账拼贴、封面和留白点缀。",
    guideLong: "水彩晕染的郁金香、花朵、叶子、浆果枝和装饰小物，颜色清透。适合手账拼贴、封面、分区和留白点缀；水彩边缘自然，叠在纸面上很轻盈。",
    tags: ["水彩", "花卉", "植物", "拼贴", "手账"],
  },

  "sanrio-pitatto-friends": {
    label: "三丽鸥贴贴好友",
    short: "贴贴好友",
    guide: "三丽鸥角色中英日三语贴纸：适合聊天配图、手账和留言卡。",
    guideLong: "帕恰狗、玉桂狗、美乐蒂和库洛米等三丽鸥角色的毛绒贴贴造型，同一表情配中文、日文和英文三种文字。适合聊天配图、手账、留言卡和封面；三语版本很实用。",
    tags: ["三丽鸥", "多语言", "毛绒", "贴纸", "手账"],
  },

  "l1156": {
    label: "库洛米甜品小恶魔",
    short: "库洛米",
    guide: "库洛米与甜品礼盒的俏皮贴纸：适合手账拼贴和聊天配图。",
    guideLong: "库洛米（Kuromi）抱气球、捧蛋糕、拆礼盒、拿信封和举甜点，眨眼与坏笑的小表情。适合手账拼贴、留言卡、封面和聊天配图；黑紫配亮粉很抓眼。",
    tags: ["库洛米", "三丽鸥", "甜品", "贴纸", "手账"],
  },

  "miffy-daily-onomatopoeia": {
    label: "米菲日常拟声",
    short: "米菲",
    guide: "米菲兔的日常动作与拟声：适合手账记录、留言和聊天配图。",
    guideLong: "米菲（miffy）探头、躲猫猫、打伞、发呆和穿围裙的日常，配日语拟声与简单色块。适合手账记录、留言卡、封面和聊天配图；极简线条很耐看。",
    tags: ["米菲", "兔子", "日系", "拟声", "手账"],
  },
  "k2024": {
    label: "奶油小熊韩文",
    short: "奶油熊",
    guide: "奶油色小熊的韩文日常：适合打招呼、撒娇和聊天配图。",
    guideLong:
      "奶油色与浅棕的圆滚滚小熊，抱枕头、眨眼、比心和配韩文短句（곰 하、안아줘 等），另带静态版。适合打招呼、撒娇、报备和聊天配图；软糯的勾线很百搭。",
    tags: ["熊", "韩系", "可爱", "表情", "动态"],
  },
  "office-cat-nana": {
    label: "上班猫娜娜",
    short: "上班猫",
    guide: "黑猫娜娜的上班日常：适合打工吐槽、摸鱼和早晚问候。",
    guideLong:
      "黑猫娜娜坐在办公椅上、抱咖啡杯、敲键盘和缩进沙发，配黄眼与冷淡表情，另带静态版。适合打工吐槽、摸鱼、加班和早晚问候；黑白配色放进聊天很干净。",
    tags: ["猫", "上班", "职场", "表情", "黑白"],
  },
  "l1181": {
    label: "像素三丽鸥",
    short: "像素三丽鸥",
    guide: "像素风三丽鸥角色：适合手账拼贴、聊天配图和复古点缀。",
    guideLong:
      "美乐蒂、玉桂狗等三丽鸥角色的像素点阵造型，粉蓝紫渐变配色，配爱心、星星与蝴蝶结。适合手账拼贴、聊天配图、复古点缀和封面装饰；像素边缘很有辨识度。",
    tags: ["三丽鸥", "像素", "可爱", "动态", "粉彩"],
  },
  "slightly-surreal-sanrio": {
    label: "超现实三丽鸥",
    short: "超现实",
    guide: "略微超现实的三丽鸥短剧：适合搞怪聊天、吐槽和表情包。",
    guideLong:
      "三丽鸥角色与穿红裙的小婴儿同框的搞怪短剧，夸张表情、大哭和突然凑近的镜头，配中英日三语文字。适合搞怪聊天、吐槽、惊讶回复和表情包；超现实画风很有记忆点。",
    tags: ["三丽鸥", "搞怪", "多语言", "表情", "动态"],
  },
  "animated-dog-emoji": {
    label: "毛绒小狗",
    short: "小狗",
    guide: "毛茸茸小狗的撒娇日常：适合打招呼、撒娇和晚安。",
    guideLong:
      "奶白与浅棕的毛绒小狗，摇尾巴、抱爱心、吃布丁，配音符与小星星，另带静态版。适合打招呼、撒娇、道谢和晚安；圆润的笔触很治愈。",
    tags: ["小狗", "毛绒", "可爱", "动态", "撒娇"],
  },
  "fuwamochi-usachan": {
    label: "软糯兔兔",
    short: "糯兔",
    guide: "软糯白兔的安静小表情：适合晚安、害羞和温柔回复。",
    guideLong:
      "奶白带粉晕的软糯兔子，抱奶瓶、眨眼、害羞和发呆，线条极细。适合晚安、害羞、温柔回复和手账点缀；低饱和的粉色很清透。",
    tags: ["兔子", "软糯", "治愈", "可爱", "粉彩"],
  },
};

/**
 * 目录项里的表情包 slug；其余目录项（CONFIG 中的其他 slug）归手账素材。
 *
 * 放在这里而不是 `categories.ts`：CONFIG 已经是目录 slug 的完整清单，
 * 分类判断不必再为了拿 slug 而把 4MB 的生成目录静态拽进入口 bundle。
 */
const CATALOG_EMOJI_SLUGS = new Set([
  "jili-1-3",
  "l330",
  "larme-my-melody",
  "monamhee-friends-life",
  "zanmang-loopy-ver10",
  "sylvanian-cutout-2",
  "dog-lies-down",
  "chuguming-pink",
  "meomeo-couple-6",
  "k1502",
  "mini-opanchu-usagi",
  "soft-fluffy-fairy",
  "ttyottyo-four-cut",
  "l1054",
  "l478",
  "jirai-neon-icons",
  "youyou-family",
  "sylvanian-static-collection",
  "mini-chubby-rabbit-bbanggle",
  "flap-flap-bunny",
  "moving-fuwamochi-usachan",
  "love-death",
  "newjeans",
  "hyaluronic-duck",
  "normal-life-badduk-2",
  "teeny-tiny-mini-kedaengee-2",
  "the-quirky-seal",
  "hamster-dazzling-moves",
  "teeny-tiny-hamster",
  "alien-or-cat",
  "hello-frog-7",
  "potato-puppy-gamja-2",
  "the-little-cat-salon",
  "moving-ddiringguri",
  "tuktakpotato-2",
  "esther-bunny-little",
  "my-mom-is-the-best-daughter",
  "mochinyami-friends-graffiti",
  "sugar-cubs-love",
  "l1132",
  "l1168",
  "tomogames-yukkuri-3",
  "k2024",
  "office-cat-nana",
  "l1181",
  "slightly-surreal-sanrio",
  "animated-dog-emoji",
  "fuwamochi-usachan",
]);

/** 目录项是否归「手账素材」（目录里除表情包外的主题） */
export function isCatalogHandbookSlug(slug: string | null | undefined): boolean {
  return Boolean(slug && slug in CATALOG_CONFIG && !CATALOG_EMOJI_SLUGS.has(slug));
}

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
  const config = CATALOG_CONFIG[seed.slug];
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
    animated: item.format === "gif" || item.frames > 1,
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
    animated: assets.some((asset) => asset.animated),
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

/**
 * 完整素材清单按包拆成静态 JSON（`public/catalog/<slug>.json`，由
 * `scripts/covers/split_catalog_packs.ts` 生成）。
 *
 * 以前打开任一包详情都要拉 2.51MB / 639KB gzip 的完整 chunk 并展开 11,285 条素材；
 * 现在只取当前包（平均 22KB 原始），已添加的目录项也只取自己那几个包。
 * 素材册首屏仍用轻量索引（handbookCatalog.index.generated）渲染卡片。
 */
const cached = new Map<string, EmojiTheme>();
const inflight = new Map<string, Promise<EmojiTheme | null>>();

/** 已加载的目录项：只在素材库页面出现，不参与 `listThemes()`（画板侧栏） */
export function listCatalogThemes(): EmojiTheme[] {
  return [...cached.values()];
}

/** 加载单个包；重复调用复用同一个 Promise，静态 JSON 缺失时抛错 */
export function loadCatalogTheme(slug: string): Promise<EmojiTheme | null> {
  const hit = cached.get(slug);
  if (hit) return Promise.resolve(hit);
  if (!(slug in CATALOG_CONFIG)) return Promise.resolve(null);
  let task = inflight.get(slug);
  if (!task) {
    const base = import.meta.env.BASE_URL || "/";
    task = fetch(`${base}catalog/${slug}.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`目录包 ${slug} 加载失败（${res.status}）`);
        return res.json() as Promise<CatalogThemeSeed>;
      })
      .then((seed) => {
        const theme = buildTheme(seed);
        if (theme) cached.set(slug, theme);
        return theme;
      })
      .finally(() => inflight.delete(slug));
    inflight.set(slug, task);
  }
  return task;
}

/** 批量加载（已添加的目录项）；单个包失败只丢自己，不影响其他包进侧栏 */
export async function loadCatalogThemesFor(slugs: readonly string[]): Promise<EmojiTheme[]> {
  const results = await Promise.all(
    [...new Set(slugs)].map((slug) =>
      loadCatalogTheme(slug).catch((err) => {
        console.warn("[library] 目录包加载失败", slug, err);
        return null;
      }),
    ),
  );
  return results.filter((theme): theme is EmojiTheme => Boolean(theme));
}

export function catalogThemeOfSlug(slug: string | null): EmojiTheme | null {
  if (!slug) return null;
  return cached.get(slug) ?? null;
}

/** 素材 id（`sakura.emoji.<slug>.<seq>`）→ 包 slug；不是目录素材时返回 null */
export function catalogSlugOfAssetId(id: string): string | null {
  const match = /^sakura\.emoji\.([a-z0-9-]+)\.\d+$/.exec(id);
  return match && match[1] in CATALOG_CONFIG ? match[1] : null;
}

/** Excalidraw fileId（`emoji_sakura_emoji_<slug>_<seq>`）→ 包 slug */
export function catalogSlugOfFileId(fileId: string): string | null {
  const match = /^emoji_sakura_emoji_([a-z0-9-]+)_\d+$/.exec(fileId);
  return match && match[1] in CATALOG_CONFIG ? match[1] : null;
}
