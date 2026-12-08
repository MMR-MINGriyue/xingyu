# 星谕 · Star Oracle（PWA）

星谕的**独立手机端塔罗 APP**，与宿主 DSH 里的 `@local/guanxiang-west` 插件共用同一套确定性内核，但**不依赖 DSH**：装到手机主屏幕后断网也能完整抽牌、翻牌、看解读、存档。

当前只做塔罗（占星已移出本 APP，保留在西包插件里）。版本 **v3.0 · 塔罗专属**。

## 怎么跑

```powershell
npm install          # 只装 react / react-dom / esbuild
npm run build        # src/ → app.js，并按 app.js 的 SHA1 重写 sw.js 缓存名
npm run serve        # 静态服务器，默认 http://127.0.0.1:8787（可用 $env:PORT 改）
```

手机访问：与电脑同一局域网，用 `http://<电脑IP>:8787/` 打开。

> **Service Worker 只在 `http(s)` 下注册**。`file://` 直接双击 `index.html` 能看界面，但不会离线缓存。
>
> **改代码后看不到效果**：SW 会优先给旧缓存。要么换端口起新 origin（`$env:PORT=8813`），要么在 DevTools → Application → Service Workers 里 Unregister。

## 装到主屏幕

- **Android / 桌面 Chrome**：首次访问会出现「把星谕装到主屏幕」横幅，点「安装」走系统安装框。
- **iOS Safari**：不支持 `beforeinstallprompt`，需手动「分享 → 添加到主屏幕」（Safari 已由 `viewport-fit=cover` + 安全区内边距适配刘海屏）。

## 五个 tab

| tab | 深链 | 内容 |
|---|---|---|
| ☾ 今日 | `#today` | 每日一牌：抽一张 → 「未翻开」→ 点开翻牌 → 关键词 + 9 条解读 → 一句话心情 → 存入记录。种子由日期决定，同一天重开拿到同一张；连续天数按本机日期往前数 |
| ✦ 占卜 | `#divine` | 分步流程：选牌阵 → 写所问之事 → 洗牌 → 逐张翻牌（或全部翻开）→ 四视角解读 → 翻完**自动存**（按盘面指纹去重） |
| ❖ 牌库 | `#deck` | 78 张全览，按 全部 / 大阿卡那 / 权杖 / 圣杯 / 宝剑 / 星币 过滤，每张带 AI 插画 + 牌名 + 2 个关键词 |
| ▤ 记录 | `#records` | 本机存档列表（最多 30 条），展开看详情、导出 JSON、删除、清空 |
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
  app.jsx               外壳：token / 手机适配 / 五 tab 路由 / ErrorBoundary / 安装引导
  theme.js              token + 外壳 CSS + 常量（TABS / SPREAD_META / LENS_OPTIONS / SUIT_FILTERS）
  shared.js             h / localStorage 读写 / TODAY / streakOf / CardSlot（AI 图 + SVG 兜底）
  faces.js              AI 牌面资源入口（faceUrl / readFaceManifest，纯函数无副作用）
  deck-themes.js        卡组皮肤定义（源码保留，app.jsx 已不再注入——AI 图不吃 CSS 变量）
  tarot-engine.js       确定性内核（不读系统时钟、不联网；随机只来自显式 seed）
  corpus-tarot.js       规则库解读（只存规则 id 与短标签，不复制牌义书原文）
  prompt-tarot.js       提示词构建（内核保留能力，APP 界面不暴露）
  ui-tarot.js           78 张 SVG 兜底牌面 + 牌背 + 牌名校验 + SPREAD_PRESETS
  ui-archive.js         记录视图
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

- `.pwa-root` 限宽 520px 居中；`gx-layout` 强制单栏，`gx-side` 取消 sticky。
- 凯尔特十字阵型在手机上改为 `repeat(4, minmax(0, 1fr))` + `max-width:460px`——**永不横向溢出**（桌面版是 132px 固定列）。
- 所有输入框 `font-size:16px`（iOS 对 <16px 的输入框会自动放大整页）。
- `env(safe-area-inset-*)` 用于页头、导航、主区。
- `ErrorBoundary` 兜底任何渲染期异常（显示错误原文 + 「重新载入」），存档不会丢。

## 已验证

在真实浏览器（非静态预览）逐页走查，五 tab 全部通过：

| 项 | 结果 |
|---|---|
| 内核一致性 | `core-smoke`：三张牌阵 seed 20261113 牌序 `wands.page / wands.09 / major.01`、`chartHash sha256:6131384f…`、13 条解读、`prompt.tarot@v1`——与黄金向量精确一致，内核零回归 |
| 五 tab 路由 | `#today` / `#divine` / `#deck` / `#records` / `#settings` 直达正确页面，返回键逐级后退 |
| 今日一牌 | 空态 → 抽牌后显示「未翻开」→ 翻牌揭示 AI 牌面（星币侍从）→ 一句话心情「已记下」→ 9 条带序号解读 → 存入记录；连续天数 0→1 |
| 占卜全流程 | 洗牌 → 三牌位逐张翻牌 3/3 → AI 牌面（宝剑骑士/星币四逆/权杖四逆）→ 13 条带序号解读 → 4 视角切换 → **「已存入记录」置灰**（自动存生效） |
| 星尘翻牌 + 防剧透 | 开全新 origin（8924 端口避开旧 SW 缓存）实测：0/3 状态无障碍树只有「过去/现在/未来」+「未翻开」，**牌名完全不出现**；翻一张后 `image "宝剑骑士"` + 关键词「果断·冲刺」正常回归；新旧内核自检 `core-smoke` EXIT=0，SW 缓存 `xingyu-v2-a82d1e0672` |
| 自动存 + 去重 | 记录页确认落库共 1 条，指纹与占卜页一致（`sha256:9d2…`）；同一盘面重复占卜不新增 |
| 牌库 | 78 张全览 + 6 个花色筛选生效（如大阿卡那 78→22），每张带 AI 插画 + 牌名 + 2 关键词，底注「78 张原创 AI 插画 · 星夜鎏金牌组」 |
| 设置页 | AI 牌面预览（major.17）+ 启用逆位 + 固定种子 + 版本信息；占星与卡组换肤入口均已移除 |
| 完全离线 | SW 预缓存 79 个牌面资源，停服后重新导航页面完整渲染、点「洗牌」跑出完整结果 |

截图归档于 `D:\workspace\divination-design\`：`app-refactor-today.png` / `app-refactor-deck.png` / `app-refactor-settings.png`。

## 已知边界

- 界面不显示提示词导出与计算溯源（`prompt-tarot.js` 内核能力保留，未删）。
- 牌面：78 张 + 牌背共 79 张 AI 生成 WebP（星夜鎏金统一风格、已去水印），小阿卡那 56 张叠加了花色专属徽记（v2）、其中 16 张宫廷牌另叠加底部等级带（v3），随 APP 分发；单张加载失败回退程序化 SVG。生成时的敏感词规避、逐张冷却策略与四花色精修见 `prepare_cards.py` 与工作记录。
- 卡组换肤能力已从界面移除（`deck-themes.js` 源码保留但不再注入），牌面只有一套 AI 插画，不可切换皮肤。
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
| `src/` | Web 内核：React 五 tab + 确定性塔罗引擎 + 规则库解读 |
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
