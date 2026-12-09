<div align="center">

# 桜花白板 · SakuraWhiteboard

**一块打开就能画的无限画布，也是一套能私有化部署的实时协作系统。**

Excalidraw 渲染 · 元素级实时同步 · 团队空间与权限 · 可管理分享 · 工程图素材库与字体 · 版本历史 · 画布评论 · 演示模式

[开发文档](docs/实时协作白板_开发文档.md) · [快速开始](#快速开始) · [功能清单](#功能清单)

</div>

![首页](docs/images/01-home.png)

## 为什么是它

大多数在线白板要么「谁拿到链接都能改」，要么数据留在别人的服务里。SakuraWhiteboard 把协作链路端到端做通：元素级 op、LWW 冲突收敛、断线补拉、空间角色、可吊销分享会话、图片资产、回收站与运维任务，全部自研，可以整套跑在自己的服务器上。

同时它不只是一个空画布——内置 **59 个主题包 / 5465 个素材**、**489 款可携字体**、**78 条工程图模板**和 **103 个可复用元件**，从微服务拓扑、状态机到 CI/CD 与用户旅程，打开素材库就能拼出一张能开会的图。

## 功能清单

| 模块 | 已经做到 |
|---|---|
| **实时协作** | Socket.IO + Redis Adapter 多实例扇出；op 先落库再广播，`seq` 单调递增；断线按 `since` 补拉，跨度过大回落整板快照；`version` + `versionNonce` LWW 收敛 |
| **演示模式** | 按 Frame 顺序播放；演示者切换帧后观众可跟随视角；激光笔点位独立合帧广播；演示状态存 Redis（6 小时过期），只读访客可观看、owner / editor 才能发起 |
| **素材库** | 59 个目录主题包 / 5465 个素材、6 个表情包、6 个手账主题、78 条工程模板、103 个元件；素材册 / 我的收藏 / 我的包三视图；搜索、类型筛选、排序、分页与包详情 |
| **字体** | 素材册 489 款字体；登录账号与游客本机最多同时「添加到账号」20 款；场景与快照记录实际用到的字体 id → slug，换账号/换机器打开时按板级授权自动显示；「一键补齐」只装本板缺口，超限时逐款说明 |
| **素材公开与导入** | 本地导入四步向导；本地包可逐张上传公开到素材册，支持草稿 / 已公开 / 已下线与被添加计数 |
| **分享与权限** | 分享链接升级为可吊销的授权会话：`view / edit / comment / copy / export / download` 能力位、可选访问密码、备注名、8 小时 `wb_share` 会话与访问审计 |
| **白板管理** | 新建白板时可选空白 / 工程模板 / 素材主题包；置顶、手动拖拽排序、搜索、归档、右键菜单、批量选择、30 天回收站、缩略图、服务端快照 |
| **版本历史与评论** | 逐 op / 回滚 / 快照时间轴，支持按元素追溯作者与内容摘要；owner / editor 可回滚到任意历史 seq（回滚本身也进历史）。画布评论支持元素锚点与固定坐标，回复成串、@ 提醒；登录用户有通知中心与按类型开关的站内 / 邮件通知 |
| **账号体系** | 邮箱密码（argon2id）+ Redis 会话；GitHub / Google OAuth；找回密码、邮箱验证、改密、销号；未登录游客每人一块独立草稿板（首次进入自动创建），登录后仍可认领历史游客板 |
| **空间** | 团队空间 `owner / editor / viewer`；7 天邀请链接；退出、转让、解散；成员角色调整与移除 |
| **编辑体验** | 多标签写者选举；GIF 动图分层播放；AI 文本生成可编辑图表（节点 / 连线可继续改）与 AI 配图；全站时辰主题 + 顶栏时辰胶囊手动覆盖 |
| **导出** | PNG / SVG（可透明）纯客户端生成；PDF / PPTX 由客户端渲染 PNG 后交服务端封装，按 `export` 能力位授权；支持整张画布、按 Frame 一页一页，大板自动分块并走异步导出任务 |
| **存储与运维** | 本地磁盘或 S3 兼容驱动；图片魔数校验、秒传、配额；资产 GC、游客 GC、回收站清理与存储对账 |

## 素材库

> 59 个主题包，5465 个素材。不是几张示例图，而是一套按工程图分类整理的可添加素材册。

![素材册](docs/images/04-library.png)

- **素材册**：按封面浏览全部目录包，卡片直接显示条目数、体积与「被添加」次数；搜索、类型筛选（表情包 / 手账素材 / 工程模板）与排序都在同一页完成。
- **我的收藏**：添加到本机后即可在画板侧栏使用；换设备登录按账号拉回，游客记录保留 30 天。
- **我的包**：本地导入包的状态中心，支持公开、重新公开、下线与删除。

| 包详情 | 主题总览 |
|---|---|
| ![包详情](docs/images/05-library-pack.png) | ![主题总览](docs/images/06-downloads.png) |

**公开到素材册**：本地导入的包不必只留在自己的浏览器里。点「公开」后逐张上传原图，全部完成才能上架；其他用户能在素材册里看到、添加，包主随时可以下线。素材原图走与图片资产相同的存储驱动，支持本地磁盘与 S3 兼容对象存储。

## 字体

素材册提供 **489 款字体**，分为无衬线 / 衬线 / 手写 / 展示 / 等宽五类。字体文件不做公开静态托管：只对「已添加到账号」的会话，或「与当前白板确实相关」的请求开放。

- **添加到账号**：登录账号按 `user_id` 永久保存，游客按签名 `wb_gid` 保存 30 天；同一身份最多同时添加 20 款。
- **一键补齐**：从画板底部的缺字提示出发，只安装本板实际用到的缺口；达到上限时逐款说明哪几款没装、当前占用多少，不静默超装。
- **跨账号打开**：服务端快照与本地缓存都记录场景实际用到的字体 id → slug。打开别人保存的板或旧快照时，客户端按这份映射走板级字体地址把字形注册进画布，**只为显示，不写入你的账号**，因此不占 20 款名额。
- **导出侧**：PDF / PNG / PPTX 都是位图，没有字体可嵌；SVG 导出由 Excalidraw 内联子集化 woff2。

## 实时协作与分享

| 多人同时在线 | 分享面板 |
|---|---|
| ![多人协作](docs/images/08-collaboration.png) | ![分享](docs/images/10-share.png) |

协作不是「把整份文档每 50ms 发一遍」：画布改动先 diff 成元素级 op，50ms 合并后提交；服务端校验、落库、分配 `seq`，再广播给房间内其他连接。远端更新按 LWW 合并后写入画布，不抢本地焦点、不打断正在进行的拖拽。

分享链接也不是「拿到 token 就永久能改」：

- token 只用于换取 8 小时 HttpOnly `wb_share` 会话，之后 REST 与 WebSocket 都只认会话，token 不再反复出现在请求头、join payload 或访问日志里；
- 能力位可单独开关 `edit / comment / copy / export / download`，`view` 是底线；只读链接默认带 `comment`，可以评论但不能改画布；
- 可选访问密码（argon2id），改密码会吊销该链接的所有旧会话；
- 吊销链接会立即清掉会话并踢掉在线连接；
- 换取会话、密码失败、下载、复制、导出都会写 `share_access_log`，列表里能看到最近来源与异常标记。

## 历史、评论与通知

**版本历史**把三种来源合并成一条时间轴：逐条 op、回滚事件和自动快照。任何能读到白板的人都能查看和按元素追溯；只有 owner / editor 能回滚，回滚会写入新的 op（与普通编辑共用 `seq` 空间），事件本身也进入历史，因此可以继续回滚到回滚之前。

**画布评论**支持元素锚点（元素移动后按实时位置重算）和固定场景坐标；元素被删除时评论保留但标记失效。回复归到同一条串，输入 `@昵称` 会解析成站内提醒。

**通知中心**只对登录用户开放（游客没有收件箱，也不显示铃铛）：评论、回复、@、邀请、编辑申请、权限变更都会生成带 `targetUrl` 的站内通知；站内与邮件是两条独立通道，可按类型关闭，邮件另做频率节流。

## 白板与主题

| 我的白板 | 编辑器 |
|---|---|
| ![我的白板](docs/images/02-boards.png) | ![编辑器](docs/images/03-editor.png) |

**我的白板**：新建时可选空白、工程模板或素材主题包（模板 / 整包内容会在画布就绪后插入）；按用户保存的置顶与手动排序、标题搜索、归档、右键菜单、批量选择、拖拽到边缘自动滚动；缩略图离开白板时生成并上传，换设备后从服务端取回。未登录游客进入后直接拿到自己的草稿板，列表侧只保留本机最近打开。

**编辑器**：左侧工具栏、顶部在线协作者 / 连接状态 / 素材库 / 导出 / 分享、右侧属性面板。模板与元件以 Excalidraw 原生库条目插入，可反复使用、单个改动不影响模板本身。

**时辰主题**：全站跟随本机时间在黎明 / 日间 / 黄昏 / 夜间之间平滑换色；需要当下演示或截图时，可用顶栏时辰胶囊手动切到「晨 / 昼 / 暮 / 夜」，手动值只存本机、最短保持 30 分钟，到下一个时辰边界自动恢复。

![夜间主题](docs/images/09-theme-night.png)

## 导出与演示

**导出**分两条路径：

- PNG / SVG 完全在浏览器生成，游客与只读成员也能用；SVG 会把用到的字体子集内联进去。
- PDF / PPTX 先把每页渲染成 PNG，再交服务端封装。服务端只检查 `export` 能力位：登录协作者（含只读成员）默认具备；分享访客要看链接是否开启 `export`，与是不是 owner 无关。
- 默认导出整张画布（内容包围盒）；也可以按 Frame 一页一页导出。画布过大时客户端自动分块，提交 `POST /api/boards/:id/exports` 创建异步任务（返回 202 + 任务 id），之后可离开页面：`GET /api/boards/:id/exports/:jobId` 查进度与失败原因，`GET /api/boards/:id/exports/:jobId/file` 在任意设备取回结果；任务结果 24 小时过期。
- 小画布 PDF 仍走同步接口 `POST /api/boards/:id/export/pdf`；渲染前按内容包围盒估算，超过单图 24MP 上限就自动分块改走异步任务，而不是要求用户降低清晰度。

**演示模式**按 Frame 顺序播放。演示者切换帧时，观众可选择跟随视角；激光笔点位单独合帧广播，不混进元素 op。演示状态存 Redis 6 小时，跨实例加入的观众也能看到当前进度；只读访客只能观看。

## 账号与访问

![登录页](docs/images/07-login.png)

- 邮箱密码注册登录，密码 10–32 位，服务端用 argon2id 哈希；会话在 Redis，Cookie 为 HttpOnly。
- GitHub / Google OAuth：未配置的应用不显示入口；支持登录后绑定与解绑，只剩一种登录方式时禁止解绑。
- 找回密码与邮箱验证令牌一次性、24 小时有效；未配置 SMTP 时链接写日志，本地开发也能走通。
- 游客无需注册：首次进入自动获得一块独立草稿板（每个 `wb_gid` 最多一块，重复进入复用同一块）；登录后可把历史游客板认领到账号下。公共演示沙盒 `pub_temp_001` 仍然保留。
- 回收站是唯一需要登录的页面，未登录会带 `returnTo` 跳登录并在成功后回跳。

## 快速开始

### 依赖

- Node.js 20+（CI 使用 Node 22）与 npm（workspaces）
- PostgreSQL 16 与 Redis 7（Docker 或本机实例）

### 本地开发

```bash
npm install
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env
```

`.env` 至少确认 `DATABASE_URL`、`REDIS_URL`、`SESSION_SECRET`、`GUEST_COOKIE_SECRET`（≥32 字节）。OAuth 与 SMTP 不填也能启动，对应入口会自动隐藏 / 邮件落到日志。

```bash
docker compose -f deploy/docker-compose.yml up -d postgres redis
npm run migrate
npm run dev
```

打开 <http://127.0.0.1:5173>。Vite 已把 `/api`、`/socket.io` 代理到 `127.0.0.1:8080`，开发时只访问 5173。

### 容器方式

```bash
docker compose -f deploy/docker-compose.yml up -d --build
```

打开 <http://localhost:8080>。镜像内先跑迁移，再由 API 同源托管前端构建产物。

### 常用命令

```bash
npm run dev         # 前端 HMR(5173) + 后端 watch(8080)
npm run dev:server  # 只起后端
npm run dev:web     # 只起前端
npm run migrate     # 执行数据库迁移（幂等）
npm test            # server + web 单元测试（Vitest）
npm run e2e         # 浏览器端到端测试（服务没起会自动拉起）
npm run typecheck   # shared 构建后对 server / web 做 tsc 检查
npm run build       # shared → server → web 构建
```

运维任务默认 dry-run，`--apply --yes` 才真正执行：

```bash
npm run trash:gc -w @whiteboard/server
npm run guest:gc -w @whiteboard/server
npm run asset:gc -w @whiteboard/server -- --grace-hours=24
npm run storage:audit -w @whiteboard/server -- --driver=local
```

## 技术架构

```mermaid
flowchart LR
  B["浏览器<br/>React 18 + Excalidraw 0.18"]
  A["Express API<br/>REST + 静态托管"]
  S["Socket.IO /board<br/>仅 WebSocket"]
  P[("PostgreSQL 16<br/>34 张业务/运维表")]
  R[("Redis 7<br/>会话 / seq / presence / 广播")]
  D[("本地磁盘或 S3<br/>图片 / 缩略图 / 头像 / 公开素材包 / 字体分块")]

  B -->|"/api"| A
  B <-->|"WebSocket"| S
  S --> P
  S --> R
  A --> P
  A --> R
  A --> D
```

一次编辑的路径：

```text
画布 onChange → diff 成元素级 op → 50ms 批合并 → op:submit
  → 服务端校验 / 落库 / 分配 seq → op:apply 广播 → 对端 LWW 合并回放
```

- **前端**：Vite 7 + React 18 + TypeScript + Excalidraw 0.18，Socket.IO 客户端。
- **后端**：Express 4 + TypeScript，Socket.IO，PostgreSQL 16，Redis 7，S3 SDK，pdf-lib，pptxgenjs，nodemailer。
- **部署**：npm workspaces 单仓，Docker Compose 起 PostgreSQL / Redis / API；前端构建产物由 API 同源托管。

## 目录结构

```text
apps/
  web/                前端：页面、Excalidraw 画布、协作管线、素材库、缓存与自绘 UI
  server/             后端：REST、Socket.IO、权限、图片资产、迁移与运维任务
packages/
  shared/             前后端共享：协议类型、op schema、错误码、角色与限额
deploy/
  docker-compose.yml  PostgreSQL / Redis / API / 自动迁移
test/                 浏览器端到端测试用例与运行器
docs/
  images/             README 截图
  实时协作白板_开发文档.md   开发文档（接口契约、数据模型、决策记录）
```

## 已知边界

- 生产对象存储只在本地 `rclone serve s3` 上联调过，云厂商桶尚未实机验证；本地磁盘驱动是验收最完整的路径。
- 资产 GC 默认只出报告，调度真正回收需要 `ASSET_GC_APPLY=true` 且 `NODE_ENV=production`。
- PNG / SVG 在浏览器生成；PDF / PPTX 仍是「客户端渲染 PNG → 服务端封装」的位图产物，没有服务端矢量渲染、文本不可复制，也不嵌字体。
- 异步导出任务在 API 进程内执行（`setImmediate`），没有独立队列或断点续跑；进程重启会中断正在组装的任务，任务记录 24 小时后清理。
- 实时同步走 WebSocket（Socket.IO），没有 SSE 接口。
- 演示状态是板级单例：同一块板同一时刻只有一个演示者，观众跟随的是演示者上报的视口；不做录制与回放。
- 评论锚定的元素被删除后，评论保留但标记失效；目前不做评论迁移或批量清理。
- 通知只发给登录用户；邮件通知依赖 SMTP，未配置时只写日志，并按用户 + 类型做频率节流。
- 字体每个身份最多同时添加 20 款；板级字体接口只对「能读该板」且「字体确实被该板文本使用」的请求开放。旧板里若出现当前目录已下线的字体 id，只能按未知字体提示并回退默认字形。
- 图片上传仅登录用户可用：游客直接返回 401，只读访客返回 403；游客仍可使用内置素材与表情包。
- 游客草稿板每个签名游客最多一块，保留期与游客板一致（30 天未编辑软删、软删满 7 天硬删）；公共临时板只能 `POST /api/public-board/reset` 清空。
- 生命周期任务运行在 API 进程内，多副本靠 PostgreSQL advisory lock 去重，没有独立任务队列。
- AI 图表 / AI 配图依赖 `ZHIPU_API_KEY`，未配置时入口不可用；模型输出会做结构与长度校验，失败按语义错误返回，不保证一次成图。
- OAuth 只支持 GitHub 与 Google。
- 未配置 SMTP 时，找回密码 / 邮箱验证链接写服务端日志，上线需配置真实 SMTP。
- 图片限额（单张 5MB / 单板 50MB）是 `packages/shared` 中的常量，暂不可配置。
- 移动端窄屏下 Excalidraw 工具岛约 20px 裁切，未修复。
- `last_edited_at` 采用 5s 合并回写，列表「最近编辑」最多延迟约 5 秒。

## 文档

- [开发文档](docs/实时协作白板_开发文档.md)（v1.14）：定位与范围、核心机制、数据模型、权限、接口、页面组件、里程碑、未实现清单与决策记录。
- [视觉方案](docs/视觉方案.md)：首页与配色方向的早期设计稿，仅作历史参考。
- [.env.example](.env.example)：全部环境变量与注释。
- [test/](test/)：逐页端到端用例（白板列表、拖拽、缩略图、主题、权限、编辑器、回收站、改名、登出、认领、账号、OAuth、导出、评论与历史）。
- [.github/workflows/ci.yml](.github/workflows/ci.yml)：typecheck / test / build 三个独立 job。

## License

MIT
