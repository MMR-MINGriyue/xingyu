# 星谕 · Star Oracle（PWA）

星谕的**独立手机端塔罗 APP**，与宿主 DSH 里的 `@local/guanxiang-west` 插件共用同一套确定性内核，但**不依赖 DSH**：装到手机主屏幕后断网也能完整抽牌、翻牌、看解读、存档。

当前只做塔罗（占星已移出本 APP，保留在西包插件里）。版本 **v3.0 · 塔罗专属**。

## 怎么跑

```powershell
npm install          # 只装 react / react-dom / esbuild
npm run build        # src/ → app.js，并按 app.js 的 SHA1 重写 sw.js 缓存名
npm run serve        # 静态服务器，默认 http://127.0.0.1:8787（可用 $env:PORT 改）
```

手机访问（两种方式，任选其一）：

- **adb reverse（推荐，Service Worker 可用）**：手机 USB 连接电脑后执行 `adb reverse tcp:8787 tcp:8787`，
  手机浏览器打开 `http://127.0.0.1:8787/`。走本机回环，视为安全上下文，SW 与离线安装都能正常注册。
- **局域网直连（仅看界面，无法离线）**：`HOST=0.0.0.0 npm run serve`（PowerShell 用 `$env:HOST='0.0.0.0'; npm run serve`），
  手机与电脑同一局域网，用 `http://<电脑IP>:8787/` 打开。**注意**：默认只监听 `127.0.0.1`，
  不设 `HOST` 时手机连不上；且非 HTTPS 的局域网地址不是安全上下文，Service Worker 不会注册，离线与安装到主屏幕都不可用。

> **Service Worker 只在 `http(s)` 下注册**。`file://` 直接双击 `index.html` 能看界面，但不会离线缓存。
>
> **改代码后看不到效果**：SW 会优先给旧缓存。要么换端口起新 origin（`$env:PORT=8813`），要么在 DevTools → Application → Service Workers 里 Unregister。

## 装到主屏幕

- **Android / 桌面 Chrome**：首次访问会出现「把星谕装到主屏幕」横幅，点「安装」走系统安装框。
- **iOS Safari**：不支持 `beforeinstallprompt`，需手动「分享 → 添加到主屏幕」（Safari 已由 `viewport-fit=cover` + 安全区内边距适配刘海屏）。

## 六个 tab

| tab | 深链 | 内容 |
|---|---|---|
| ☾ 今日 | `#today` | 每日一牌：抽一张 → 「未翻开」→ 点开翻牌 → 关键词 + 9 条解读 → 一句话心情 → 存入记录。种子由日期决定，同一天重开拿到同一张；连续天数按本机日期往前数 |
| ✦ 占卜 | `#divine` | 分步流程：选牌阵 → 写所问之事 → 洗牌 → 逐张翻牌（或全部翻开）→ 四视角解读 → 翻完**自动存**（按盘面指纹去重） |
| ❖ 牌库 | `#deck` | 78 张全览，按 全部 / 大阿卡那 / 权杖 / 圣杯 / 宝剑 / 星币 过滤，每张带 AI 插画 + 牌名 + 2 个关键词 |
| ▤ 记录 | `#records` | 本机存档列表（最多 30 条），展开看详情、导出 JSON、删除、清空 |
| ◇ 对照 | `#partner` | 双人对照（opt-in）：双方称呼/牌/心情/想聊的事 → 开放问题与边界练习，输入只存本机；不判断对错、不预测关系走向 |
| ⚙ 设置 | `#settings` | AI 牌面预览、启用逆位、固定随机种子（可重放）、版本与引擎信息 |

URL hash 会随 tab 切换同步，**支持系统返回键逐级后退**（`pushState` + `popstate`/`hashchange` 监听），刷新页面保持当前 tab。

### 玩法主线：日常仪式 + 分步占卜

- **今日一牌（仪式感）**：进入当天只需一次点按。抽牌即写一条当日 history，未翻牌时只显示牌背与「未翻开」（不剧透），翻牌后才揭示 AI 牌面、关键词和解读。翻牌后可写一句话心情（≤140 字）单独保存；「存入记录」是手动按钮。连续天数从今天（没抽则从昨天）往前数有记录的天数。
- **占卜（完整解读）**：`pick → shuffle → reveal → done` 四步。牌阵三种——单张指引（1）/ 三张牌阵（3，过去·现在·未来）/ 凯尔特十字（10，手机改 4 列阵型永不横向溢出）。可逐张翻牌或一次全翻，翻完自动跑解读并**按 chartHash 去重存档**（同一盘面不会重复入库）；「已存入记录」按钮随即置灰。解读可切 **整体 / 位置 / 逐牌 / 统计** 四个视角，不重算盘面。
- **星尘翻牌仪式（v4 占卜体验）**：占卜页的牌位用双面 3D 结构替代旧的「二选一」图片——牌背常驻缓慢旋转的星尘光环，翻开瞬间牌面鎏金描边 + 光晕，用真实 CSS `rotateY` 过渡完成翻转（旧 `pwaFlip` 动画首尾同为 0° 等于没翻，已移除）。未翻开时正面整块 `aria-hidden` 且图片 `alt` 置空——**无障碍树也不会剧透牌名**，翻牌后才揭示。其它 tab 不传 `ceremony`，行为完全不变。
- **存档隔离**：存档只进本机浏览器 `xingyu.pwa.archive.v1`（最多 30 条），与 DSH 插件的 `guanxiang.archive.v1` 不互相覆盖。今日历史、设置、每日牌分别在 `xingyu.pwa.tarot.history.v1` / `.settings.v1` / `.daily.v1`。

## 牌面：78 张原创 AI 插画

牌面不再是程序化 SVG，而是**一套预先生成、去水印的 AI 插画**：78 张牌 + 1 张牌背，全部 WebP 存在 `cards/`，由 `cards/manifest.json` 描述。

- `faces.js` 的 `faceUrl(cardId)` 把规范牌 id 映射到 `cards/<id>.webp`；构建期把 79 个资源写进 `sw.js` 预缓存列表，实现离线牌面。
- `CardSlot` 优先渲染 WebP；万一图片加载失败（`onError`），回退到 `ui-tarot.js` 里的程序化 SVG 牌面，保证不白屏。
- 牌背状态**绝不显示牌名**（否则翻牌仪式等于剧透）；位置名不是秘密，始终显示。
- 资源由 `src/prepare_cards.py` 从源 PNG 批量转成 WebP（267.8 MB → 24.7 MB，省 90.8%）。生成走「星夜鎏金」深蓝底统一风格，敏感词做了规避改写，逐张生成以避开并发审核连坐冷却。
- **四花色精修（v2 牌面）**：小阿卡那 56 张（四花色 ×14）在原 AI 插画上叠加花色专属徽记——顶/底元素色带 + 顶部花色符号框（权杖火·暖橙 / 圣杯水·蓝 / 宝剑风·淡紫 / 星币土·金），提升花色辨识度。徽记只落在顶部安全区（y48–180），**中部主体画面完全不碰**（量化验证 diff>12 像素占比 0.000%，仅 WebP 二次编码噪声）。原图备份在 `cards/original/`，精修幂等可重跑；manifest 版本 `xingyu-faces-v2-suits`。
- **宫廷牌等级徽记（v3 牌面）**：16 张宫廷牌（四花色 × 侍从/骑士/王后/国王）在花色徽记之外，于**底部安全区（y1420–1490）**叠加等级带——四等级用色阶 + 王冠几何 + 1–4 圆点区分：侍从银灰（菱形）/ 骑士青铜（盔 V）/ 王后玫瑰金（圆顶冠）/ 国王黄金（尖顶王冠）。选的是「底部等级带」方案；顶部花色徽记与中部主体画面都不碰（量化验证中部 diff>12 像素占比 0.000%）。原图快照 `cards/original-v2/`，精修幂等可重跑；manifest 版本 `xingyu-faces-v3-court-rank`。
- **缓存版本含牌面字节**：`build.mjs` 计算 SW 缓存名时把 79 张牌面的**实际字节**一并纳入哈希（`app.js + manifest + 79 card files`）。这样换牌面后缓存版本必变（如 `b09f814945` → `e7b981efc6` → `d3c5faead0`（含宫廷牌等级带）→ `a82d1e0672`（含星尘翻牌仪式）），装机手机会主动换图，不会再被旧 SW 缓存挡住。

> 牌面图像随 APP 一起分发，不内嵌受版权保护的牌组；牌义只存规则 id 与短标签，不复制牌义书原文。

## 架构

```
src/
  app.jsx               外壳：token / 手机适配 / 六 tab 路由 / ErrorBoundary / 安装引导
  theme.js              单一 APP_CSS（全部样式，已由 13 段收敛为 1 段）+ 常量（TABS / SPREAD_META / LENS_OPTIONS / SUIT_FILTERS）
  shared.js             h / localStorage 读写 / TODAY / streakOf / CardSlot（AI 图 + SVG 兜底）
  faces.js              AI 牌面资源入口（faceUrl，纯函数无副作用）
  tarot-engine.js       确定性内核（不读系统时钟、不联网；随机只来自显式 seed）
  corpus-tarot.js       规则库解读（只存规则 id 与短标签，不复制牌义书原文）
  prompt-tarot.js       提示词构建（内核保留能力，APP 界面不暴露）
  ui-tarot.js           78 张 SVG 兜底牌面 + 牌背 + 牌名校验 + SPREAD_PRESETS
  archive.js            localStorage 存档层（key xingyu.pwa.archive.v1，上限 30）
  tabs/
    TodayTab.jsx        今日一牌（仪式 / 连续天数 / 心情）
    DivineTab.jsx       占卜分步流程（自动存 + chartHash 去重 + 四视角）
    DeckTab.jsx         牌库 78 张浏览与筛选
    RecordsTab.jsx      记录页
    SettingsTab.jsx     设置页（AI 牌面预览 / 逆位 / 种子）
  core-smoke.js         内核冒烟（可 node 直接 import 调用）
  prepare_cards.py      PNG → WebP 牌面转换
cards/                  79 张 WebP 牌面 + manifest.json
build.mjs               esbuild 打包 + sw.js 缓存名重写 + 牌面资源写入预缓存
serve.mjs               零依赖静态服务器（全量 no-cache，缓存交给 SW）
make-icons.py           生成 icons/（Pillow）
```

**与 DSH 插件的关键差异**

| | DSH 插件（guanxiang-west） | 本 PWA |
|---|---|---|
| 运行时 | 宿主提供 React / slots / 主题 token | 自带 React 18.3.1 + 自定义 token |
| 入口 | `sidebar.panellist` + `main` 座位 | `index.html` + hash 路由 |
| 术数范围 | 塔罗 + 占星 | **只塔罗** |
| 存档 key | `guanxiang.archive.v1` | `xingyu.pwa.archive.v1`（**隔离，不互相覆盖**） |
| 主题 | 跟随宿主 `colorScheme` | 锁定深蓝银白（`.pwa-root` 作用域）；AI 牌面统一星夜鎏金 |
| 手机适配 | 桌面双栏 | 520px 单栏 + 安全区 + 16px 输入框（防 iOS 自动缩放） |
| 界面口径 | 含提示词导出与计算溯源 | **移除提示词导出与溯源**（内核保留，界面不暴露） |
| 牌面 | 程序化 SVG（卡组可换肤） | **78 张原创 AI 插画 WebP**（换肤能力已移除，不可切换卡组） |

## 手机适配细节

- APP 默认开启 `.layout-b`：`.pwa-root` **手机全宽**（`width:100%;max-width:none`）+ 四边安全区，**仅 ≥720px 平板才限宽 520px 居中**；`gx-layout` 强制单栏，`gx-side` 取消 sticky。
- 凯尔特十字阵型在手机上改为 `repeat(4, minmax(0, 1fr))` + `max-width:460px`——**永不横向溢出**（桌面版是 132px 固定列）。
- 所有输入框 `font-size:16px`（iOS 对 <16px 的输入框会自动放大整页）。
- `env(safe-area-inset-*)` 用于页头、导航、主区。
- `ErrorBoundary` 兜底任何渲染期异常（显示错误原文 + 「重新载入」），存档不会丢。

## 页面与动画

从三个方向里选定**混搭：A 的翻牌 + B 的解读入场**。

- **翻牌（A 星尘呼吸）**：沿用现有占卜仪式 `.gx-flipper`——双面 3D 平滑翻转 `.62s cubic-bezier(.2,.7,.25,1)`、牌背常驻 3.4s 缓慢旋转的星尘光环、翻开瞬间牌面鎏金描边 + 柔光。未翻开时正面整块 `aria-hidden` + 空 `alt`，无障碍树不剧透牌名。
- **解读入场（B 鎏金剧场）**：`.pwa-reading .it` 逐条左滑淡入（`@keyframes pwaReadingIn`：`translateX(16px)→0`、`opacity 0→1`、`.48s`），第 1–12 条按 `nth-child` 设 40ms 递增延迟形成错峰；解读卡左边框改鎏金 `#E8C979`，首条总览用更亮的 `#F5E1A8`。今日页与占卜页共用同一 `.pwa-reading`，一处 CSS 全覆盖。
- **无障碍**：`prefers-reduced-motion: reduce` 下关闭解读入场动画（翻牌 transition / 光环此前已关）。
- 三方向对比预览见 `preview-polish.html`（真牌面自动循环播放），截图归档 `divination-design/polish-concepts.png`；落地后实拍 `divination-design/polish-reading-anim.png`。

## 页面排版布局

六页排版从 A/B/C 三方向里选定 **B · 沉浸牌桌**（15 个手机框 = 5 页 × 3 方向的对比预览见 `preview-layouts.html`）。

- **实现方式**：不动任何组件逻辑/hook/引擎/既有动画——在 `pwa-root` 加 `layout-b` 开关 class + 一份 `.layout-b` 作用域的纯 CSS 叠加层（当时是 `src/theme.js` 的独立 `LAYOUT_B` 段，靠后注入覆盖颜色/圆角/列数；**样式收敛后已并入单一 `APP_CSS`，段名不再存在**）。今日页「今日之牌」卡与设置页「牌面」卡各加 `pwa-table`（径向金晕 `radial-gradient(...rgba(232,201,121,.16)...)`）与 `pwa-stage`（金色光环伪元素）造牌桌氛围；解读区 sheet 化（金左框 + 渐变底，保留入场动画）；牌库由 3 列改 **4 列**；按钮/标签/筛选 chip 的高亮态统一鎏金 `#E8C979`。
- **零回归**：翻牌 3D 仪式、解读错峰入场、防剧透 `aria-hidden`、存档去重全部原样保留；ErrorBoundary 崩溃页的 `pwa-root` 未被误加 class（用带 `style` 行的唯一锚点精确命中）。
- **构建**：`app.js` 253487 B（+2938），SW 缓存 `xingyu-v2-c0daf2dcf7`，79 张牌面资源齐全；`node --check` 通过。
- **真机验证**：新 origin（8831 端口避 SW 缓存）逐页走查——今日页抽牌→翻牌→9 条解读 sheet 正常、牌库 78 张 4 列、设置页牌桌预览正常。PIL 采样：深底 `#0B1730` 占 95.3% / `#101F3D` 占 96.8%，均色 (15.9, 28.1, 53.1) 深蓝，金色为半透明光环点缀（纯金 0.02% 符合预期）。

## APP 规范重做（B 沉浸规范版 · v3）

用户指出上一版「B 沉浸牌桌」只是换皮肤、不符合手机 APP 规范。**UI 设计师**逐行审查六页 + 外壳 + README + Android 配置，确认七类违规：①安全区只处理 bottom、顶部/左右缺失；②触摸目标普遍 <44×44（tab/chip/安装条/复选框/牌位）；③`.pwa-root` 520px 居中像网页盒子、APK 应全宽；④字号大量低于下限（标题 17px / 辅助 12px / 依据 9.5px / tab 11.5px）；⑤`#7A8EAC` 对深底仅 3.4:1 不达 WCAG；⑥滚动层级乱（切 tab 丢滚动、弹层未吃安全区、无 dialog 语义/系统返回关闭）；⑦牌库 4 列在 320px 下每卡约 70px 读不清、凯尔特十字牌位太小。

按一贯偏好，先出两套**都符合 APP 规范**的预览（A 稳妥规范版 / B 沉浸规范版，10 个手机框 = 5 页 × 2 方案）供挑选，用户选定 **B · 沉浸规范版**。落地以**纯 CSS 规范层 + 外壳语义**为主，不动引擎/存档/牌面/翻牌动画：

- **CSS 规范层**（当时是 `src/theme.js` 的独立 `APP_SPEC` 段，最后注入覆盖 `LAYOUT_B`；**样式收敛后已并入单一 `APP_CSS`**）：全宽 + 四边 `env(safe-area-inset-*)`；底部 tab bar 48px 触摸 + 选中鎏金指示条 + 按压态 + `:focus-visible` 焦点环；按钮/筛选/记录行 ≥44px、开关 24px 且整行可点；字号标题 22 / 正文 14 / 辅助 12 / 输入保持 16；辅助色提亮到 `#A9BAD4`（对比度达标）；牌库回 2 列（≥400px 才 3 列）+ 筛选条吸顶；详情改底部 sheet（吃安全区、上圆角、手势条留白）；记录工具条吸底；今日牌光环改 `min(196px,70vw)` 自适应。
- **外壳语义**（`src/app.jsx`）：`scrollMemo` 在切 tab 时保留各页滚动位置（只记不渲染、不动各页 hook）；安装条按钮去掉内联小字号样式，统一走 44px 规范。
- **弹层语义**（`src/tabs/DeckTab.jsx` / `RecordsTab.jsx`）：详情弹层加 `role="dialog" aria-modal="true" aria-label`；`pushState` + `popstate`/`Esc` 让 Android 系统返回键优先关弹层而非退出 App。
- **原生配置**：`index.html` 删除 `maximum-scale=1,user-scalable=no`（违反 WCAG 1.4.4）；`styles.xml` 由 `Theme.AppCompat.Light.DarkActionBar` 改 `DayNight.NoActionBar` + `windowLightStatusBar=false` + 状态栏/导航栏 `#0B1730`，与 Web 深底对齐。
- **零回归**：翻牌 3D 仪式、解读错峰入场、防剧透、存档去重、78 张牌面全部原样保留；无 `:root`/`body` 全局配色污染。
- **构建与验证**：`app.js` 258988 B、`node --check` 通过、SW 缓存 `xingyu-v2-2ba094e0eb`（79 张牌面齐全）。新 origin（8848 端口避旧 SW 缓存）真机走查：主流程抽牌→翻牌→9 条解读→牌库 78 张→弹层 `dialog` 语义与关闭全部正常；CSS 探针量化：`.pwa-root` 320px 全宽 / `maxWidth:none`、`pwa-nav` 56px / `pwa-tab` 48px / `pwa-title` 22px / `pwa-btn` 44px、`overflowY:auto`、**`scrollWidth=clientWidth=320`（零横向溢出）**。对比预览 `preview-app-specs.html`、截图归档 `divination-design/app-specs-compare.png` / `app-spec-applied-today.png`。

## 解读文案去技术腔（B · 中度自然读感 · v2）

真实引擎样本暴露两个问题：①文案满是给开发者看的技术腔（「正位只表示逆位流取值为 0」「引用 id 为 tarot.kw.wands.page.u」「同一 seed 与同一版本重算」）；②13 条解读的 `title` 全为空，而 APP 的 `.pwa-reading` 渲染 `it.title`，导致每条只有序号+正文。

按一贯偏好先看三档对比（A 轻度去技术词 / B 中度自然读感 / C 深度读者视角，同一真实盘面 13 条各写一版，保留全部事实数值与依据），用户选定 **B · 中度自然读感**。落地为模板层改造、非硬编码这 13 条，任意盘面都自然：

- **`src/corpus-tarot.js`**：新增本地中文牌名映射（`MAJOR_NAMES`/`SUIT_NAMES`/`COURT_NAMES`/`ELEM_CN`/`NUM_CN`/`SPREAD_NAMES` + `cardName(id)`，不反向 import ui 以免循环依赖）；`ELEMENT_GLOSS`/`ORIENTATION_GLOSS`/`MEANING_TAG_GLOSS`/`SUIT_GLOSS` 常量换自然语气；每条 `push()` 第 4 参传 `{title:...}`（item 已 spread extra，零改 push 签名）并重写正文模板。例：旧「正位只表示逆位流取值为 0」→ 新「正位只是牌面朝向，不代表结果好坏」；旧「同一 seed 与同一版本重算」→ 新「只要种子和版本不变，重抽会得到一模一样的结果」。
- **`src/prompt-tarot.js`**：解读草稿标题由 `it.id` 改为 `it.title || it.id`，有标题时括注 id——外部 AI 看到友好标题、仍保留技术 id 可追溯；正文用 `it.text` 自动联动。
- **零回归**：文案不进 `chartHash`（`sha256:6131384fe…` 未变），牌序黄金向量、正逆位、统计、免责全部原样；`core-smoke` EXIT=0（prompt 因新增标题 8189→8283 字）。
- **构建与真机验证**：`app.js` 259397 B、`node --check` 通过、SW 缓存 `xingyu-v2-1459328d83`（79 张牌面齐全）。新 origin（8837 端口避旧 SW 缓存）走查：今日页抽牌→翻牌，9 条解读全部带标题（牌阵概览 / 单张指引·星币侍从 / 关于星币侍从 / 正逆位 / 大阿卡那 / 花色分布 / 元素分布 / 可复现性 / 边界说明），正文自然语气、牌名中文化、序号 01–09 与依据行完整。三档对比 `divination-design/tarot-copy-compare.html` / `.png`，落地实拍 `tarot-reading-v2.png`。

## 已验证

在真实浏览器（非静态预览）逐页走查，六 tab 全部通过：

| 项 | 结果 |
|---|---|
| 内核一致性 | `core-smoke`：三张牌阵 seed 20261113 牌序 `wands.page / wands.09 / major.01`、`chartHash sha256:6131384f…`、13 条解读、`prompt.tarot@v1`——与黄金向量精确一致，内核零回归 |
| 六 tab 路由 | `#today` / `#divine` / `#deck` / `#records` / `#partner` / `#settings` 直达正确页面，返回键逐级后退 |
| 今日一牌 | 空态 → 抽牌后显示「未翻开」→ 翻牌揭示 AI 牌面（星币侍从）→ 一句话心情「已记下」→ 9 条带序号解读 → 存入记录；连续天数 0→1 |
| 占卜全流程 | 洗牌 → 三牌位逐张翻牌 3/3 → AI 牌面（宝剑骑士/星币四逆/权杖四逆）→ 13 条带序号解读 → 4 视角切换 → **「已存入记录」置灰**（自动存生效） |
| 星尘翻牌 + 防剧透 | 开全新 origin（8924 端口避开旧 SW 缓存）实测：0/3 状态无障碍树只有「过去/现在/未来」+「未翻开」，**牌名完全不出现**；翻一张后 `image "宝剑骑士"` + 关键词「果断·冲刺」正常回归；新旧内核自检 `core-smoke` EXIT=0，SW 缓存 `xingyu-v2-a82d1e0672` |
| 自动存 + 去重 | 记录页确认落库共 1 条，指纹与占卜页一致（`sha256:9d2…`）；同一盘面重复占卜不新增 |
| 牌库 | 78 张全览 + 6 个花色筛选生效（如大阿卡那 78→22），每张带 AI 插画 + 牌名 + 2 关键词，底注「78 张原创 AI 插画 · 星夜鎏金牌组」 |
| 设置页 | AI 牌面预览（major.17）+ 启用逆位 + 固定种子 + 版本信息；占星与卡组换肤入口均已移除 |
| 完全离线 | SW 预缓存 79 个牌面资源，停服后重新导航页面完整渲染、点「洗牌」跑出完整结果 |
| 页面与动画 | 真机新 origin（8822 端口避 SW 缓存）走查：抽今日牌 → 翻牌 A 仪式 3D 平滑翻转 → 9 条解读按 B 鎏金左滑错峰入场（序号 01–09、鎏金依据行完整）；`core-smoke` EXIT=0 内核零回归，动画 CSS 已入 `app.js` |
| 页面排版布局（B 沉浸牌桌） | 真机新 origin（8831 端口避 SW 缓存）逐页走查：今日页抽牌→翻牌→9 条解读 sheet、牌库 78 张 4 列、设置页牌桌预览全部正常；PIL 采样深底 `#0B1730` 95.3% / `#101F3D` 96.8%，均色深蓝；`node --check` 通过、`layout-b` 层已入 `app.js` |
| APP 规范重做（B 沉浸规范版） | UI 设计师逐行审查后按七类违规重做；两套规范预览供挑选、用户选 B。真机新 origin（8848 端口）走查主流程 + 弹层 `dialog` 语义 + 关闭正常；CSS 探针量化 `.pwa-root` 全宽 320px / `pwa-tab` 48px / `pwa-title` 22px / `pwa-btn` 44px / `scrollWidth=clientWidth=320` 零横向溢出 / `overflowY:auto`；切 tab 滚动保持、系统返回关弹层已接入；`node --check` 通过、`APP_SPEC` 已入 `app.js`（258988 B；**注：样式收敛后 `APP_SPEC` 已并入单一 `APP_CSS`**） |
| 解读文案 v2（B 自然读感） | 三档对比用户选 B：corpus-tarot.js 加中文牌名映射 + GLOSS 自然语气 + 每条 push 补 `title`（item 已 spread extra，零改签名）；prompt-tarot.js 标题用 title 并括注 id。13 条 title 全补齐、正文去技术腔、牌名中文化；core-smoke EXIT=0、`chartHash` 未变（文案不进指纹）、prompt 8189→8283。真机新 origin（8837 端口）抽牌→翻牌，9 条带标题解读全部正常 |
| 牌阵精修（A 仪式台） | 三方向预览（真实牌面）用户选 A：`theme.js` 新增 `SPREAD_A` 样式层（**现并入单一 `APP_CSS`**；三张牌阵 `.sp-three` 牌位 118px + ①②③步骤圆点骑鎏金连线、单张 `.sp-single` 140px 居中径向金晕、<360px 流式回退），`DivineTab.jsx` 三张/单张容器换 `.pwa-spread` 结构、十字阵保持 `.pwa-cross` 原阵型；`app.js` 262384 B、SW 缓存 `xingyu-v2-2c18d64e36`、`core-smoke` EXIT=0。真机走查三牌阵：三张牌步骤圆点+连线生效、单张金晕居中、凯尔特十字（挑战横跨等）零回归，无横向溢出。截图 `spread-concept-{a,b,c}.png`（预览）与 `spread-a-{three,single,cross}-applied.png`（落地实拍） |
| 手机适配打磨（探针驱动） | 新增 `probe-mobile.mjs` 回归探针（playwright headless chromium，320/360/390px × 六 tab（探针覆盖五个主 tab，partner 另行人工核对），量化 overflowX/smallTouch/smallFont/tooWide）：首轮发现牌库 78×11px 关键词行 + 设置页 switch 38px/checkbox 24px/种子输入 24px 三类问题（今日/占卜/记录零问题、无横向溢出）。`theme.js` 新增 `MOBILE_POLISH` 层（**现并入单一 `APP_CSS`，且选择器已加 `.layout-b` 前缀**；cap 关键词 12px、switch 行 44px+checkbox 26px、`.pwa-input` 44px+16px 字号防 iOS 缩放，specificity 覆盖 `.layout-b` 规则），`app.jsx` 注入链末尾追加。`app.js` 263046 B、SW 缓存 `xingyu-v2-0ba105bc9b`、`core-smoke` EXIT=0、复查探针 **TOTAL-ISSUES 0**（checkbox 豁免：由 ≥44px 父行承担点按区，符合 HIG）。15 张走查截图 `mobile-walk-{320,360,390}-{today,divine,deck,records,settings}.png` 归档 |

截图归档于 `D:\workspace\divination-design\`：`app-refactor-today.png` / `app-refactor-deck.png` / `app-refactor-settings.png` / `polish-concepts.png`（动画三方向对比）/ `polish-reading-anim.png`（动画落地实拍）/ `layout-concepts-overview.png`（排版三方向对比）/ `layout-b-today.png` / `layout-b-deck.png` / `layout-b-settings.png`（B 沉浸牌桌三页实拍）/ `app-specs-compare.png`（两套 APP 规范预览对比）/ `app-spec-applied-today.png`（APP 规范落地实拍）/ `tarot-copy-compare.png`（三档文案对比）/ `tarot-reading-v2.png`（文案 v2 落地实拍）/ `mobile-walk-{320,360,390}-{today,divine,deck,records,settings}.png`（手机适配打磨 15 张走查）。

## 已知边界

- 界面不显示提示词导出与计算溯源（`prompt-tarot.js` 内核能力保留，未删）。
- 牌面：78 张 + 牌背共 79 张 AI 生成 WebP（星夜鎏金统一风格、已去水印），小阿卡那 56 张叠加了花色专属徽记（v2）、其中 16 张宫廷牌另叠加底部等级带（v3），随 APP 分发；单张加载失败回退程序化 SVG。生成时的敏感词规避、逐张冷却策略与四花色精修见 `prepare_cards.py` 与工作记录。
- 牌面只有一套 AI 插画，不可切换皮肤：卡组皮肤（`deck-themes.js`）、旧记录视图（`ui-archive.js`）、`art-config.js` 均无引用方，已整文件删除。SVG 兜底牌面里的 `--gf-*` 变量只剩缺省回退值，不再有作用域覆盖。
- 存档只在本机浏览器（localStorage），换设备 / 清浏览器数据会丢——记录页支持导出 JSON 备份。
- 今日一牌按本机日期判定，跨时区旅行或改系统时间会重新可抽。
- 改代码后重新构建，**Service Worker 会继续提供旧缓存的 `app.js`**（截图字节数与哈希完全不变就是征兆）。排障办法：换一个端口起服务器（新 origin 就没有旧 SW），或先在浏览器里注销旧 SW。

## 合规

本工具用于文化研习与自我反思，不构成预测或任何决策依据。牌义只存规则 id 与短标签，不复制牌义书原文；牌面图像为原创 AI 插画，未内嵌受版权保护的牌组。

## 独立 APP 打包（Capacitor + GitHub Actions）

星谕现在可以作为真正的安卓 APP 安装到手机。Web 内核（React + 排盘引擎 + 79 张牌面）完全复用，只是套了一层 Capacitor 原生壳；打包放到 GitHub Actions 云端完成，本机不需要 JDK 和 Android SDK。

### 云端自动构建（已配置）

本仓库已关联 `https://github.com/MMR-MINGriyue/xingyu.git`，并内置工作流 `.github/workflows/build-apk.yml`。

1. 推送到 `main` 分支后，打开仓库网页的 **Actions** 标签页，工作流 `Build Xingyu APK` 会自动跑（也可点 **Run workflow** 手动触发）。
2. 若从新机器重新克隆后要再次推送：

   ```bash
   git remote add origin https://github.com/MMR-MINGriyue/xingyu.git
   git branch -M main
   git push -u origin main
   ```

### 下载 APK

1. 等运行结束（首次约 5–10 分钟，Gradle 要下载依赖）。
2. 在本次运行页面往下拉，找到 **Artifacts → xingyu-debug-apk**，点击下载得到 `app-debug.apk`。
3. 把 APK 传到安卓手机，点开安装。若提示「未知来源」，在系统设置里允许该安装来源即可（debug 包未签名上架，属正常现象）。

### 本地同步（可选）

改了牌面或界面后，重新生成 Web 产物并同步到原生工程：

```bash
npm run cap:sync     # 重建 app.js + 同步 www + cap sync android
```

然后提交并推送，云端会重新出包。若只在本地浏览器跑 PWA，仍用 `npm run build` + `npm run serve`。

### 工程结构

| 路径 | 作用 |
| --- | --- |
| `src/` | Web 内核：React 六 tab + 确定性塔罗引擎 + 规则库解读 |
| `cards/*.webp` | 79 张 AI 牌面（22 大阿卡那 + 56 小阿卡那 + 牌背），打包用压缩版 |
| `sync-www.mjs` | 把运行必需文件同步到 `www/`（排除原始大图快照） |
| `capacitor.config.json` | Capacitor 配置：appId `com.xingyu.staroracle`，webDir `www` |
| `android/` | Capacitor 生成的原生安卓工程 |
| `.github/workflows/build-apk.yml` | 云端构建并上传 APK 的工作流 |

### 说明

- APP 完全离线：所有计算和解读在本地完成，不联网、不外发数据。
- `www/` 与 `android/app/src/main/assets/public/` 是生成物，已加入 `.gitignore`，无需提交。
- debug 包可直接安装调试；若要上架应用商店，需要另配 release 签名密钥，那是后续步骤。

- **CI 踩坑记录（2026-12，已解决）**：`android-actions/setup-android@v3` 在 2026-09 后默认安装 Google 已从 SDK 仓库移除的废弃包 `tools`，会以 `Failed to find package 'tools'` 失败；改用 runner 预装 SDK 后，也不要硬编码 `cmdline-tools/latest/bin`（实际是 `16.0` 等版本目录）。当前 workflow 用 `find` 探测真实 sdkmanager 路径、只接受许可，platform/build-tools 交给 AGP 按 `variables.gradle` 自动下载——run#3 已验证可产出 APK（app-debug.apk，约 33 MB，含 AndroidManifest/classes.dex/resources.arsc）。


---

## v4.0：竞品方向落地——可信显性化 + 轻反思闭环 + 克制双人 + 星夜鎏金高定（2026-12-09）

按竞品分析（见 `D:\workspace\divination-design\竞品分析.md`）用户拍板的四方向落地：战略 A/B/C 全选 + 视觉 A 星夜鎏金仪式高定。全部本地实现，不联网、不外发、不引入医疗/预测承诺。

- **第 6 个 tab「对照」**：`theme.js TABS` 加 `{id:'partner',ic:'◇',label:'对照'}`，导航栅格 `.pwa-nav` 由 `repeat(5,1fr)` 改 `repeat(6,1fr)`（当时基础 + `.layout-b` 两处，**样式收敛后只剩一处**）；`app.jsx` 接入 `PartnerTab`。320/390px 走查六个 tab 全在、零横向溢出。
- **战略 A 可信卡**：设置页 3 张 `.pwa-trust-card`——「关网也能用」「数据只在本机」「同日同牌」（chartHash 可核对），均为代码中可验证事实。
- **战略 B 轻反思闭环**：`archive.js` 白名单加 `microAction/moodRating(0–5)/feedback(useful|useless)`；`TodayTab` 抽牌翻牌后出现「轻反思 · 今天的一个小动作」卡（微行动输入 + 1–5 自评 + 有用反馈 + 可折叠 1 分钟稳定提示，按钮 ≥44px、aria 标注、无动画尊重 reduced-motion）；`RecordsTab` 加「近 7 日回看」卡（每天一行牌名/心情/微行动，空日标「未抽牌」）。两处均「只存本机」。
- **战略 C 克制双人对照**：新 `src/partner.js`（键 `xingyu.pwa.partner.v1`、10 条上限、白名单归一化、订阅/导出/降级）+ `src/tabs/PartnerTab.jsx`（opt-in 门控 → 双方称呼/牌/心情 1–5/想聊的事 → `buildPrompts` 生成开放问题与边界练习，每条带 ruleId；保存/载入/删除/导出）。口径：不判断对错、不给合盘结论、不预测关系走向；每屏显示「双方输入只存这台设备，不上传」+ 免责。`selftest-partner.mjs` **51/0**。
- **视觉 A 星夜鎏金高定**：`theme.js` 新导出 `CEREMONY_SHARE_CSS`（**现并入单一 `APP_CSS`**）；`app.jsx` 加 `ShareCard`（role=dialog、Esc/遮罩/按钮三路关闭、复制文案含免责、固定免责角标 `.share-badge`）+ 全局悬浮 `.share-fab`（取最新 tarot 存档，无则占位）+ 可复用 `CeremonySteps({steps})`（**已于第二批死代码清理时删除，步骤条改由各 tab 内联 `ritualSteps`/`ceremonyLabels` 渲染**）。仅用既有鎏金 #E8C979/#F5E1A8，无新色值。
- **构建/部署**：修复视觉 agent 误从 `corpus-tarot.js` 顶层 import `cardName`（实际只在 `_internal`）→ 改 `corpusInternal.cardName`。`node build.mjs` BUILD-OK，`app.js` 293552 B；`node sync-www.mjs` 把 www/ 同步到 293552 B；`npx cap sync android` 把 `android/.../public/app.js` 同步到 293552 B（三处一致）。
- **验证**：selftest-partner 51/0、core-smoke EXIT=0；真实浏览器走查 `_verify_landing.mjs`（用后删）320/390 两档 **30/0**——六 tab、无横向溢出（0px）、可信卡 3 张、反思卡（抽牌翻牌后）、7 日回看、对照 opt-in + 双栏、分享卡 FAB 打开 + 免责角标、零运行时错误。截图归档 `D:\workspace\divination-design\landing-{settings,today,partner,share}-390.png`。
- **纪律**：不写 `:root/body` 污染宿主；新 hook 全部追加在既有 hook 之后不重排；不动引擎/corpus 计算逻辑；`h` 采用带默认值的解构以兼容直接调用。

> **真机目视**：自动化只覆盖 DOM/布局/无溢出；配色观感、分享卡实际排版仍需你在支持图像的环境目视确认。
