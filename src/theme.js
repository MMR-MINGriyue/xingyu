/* ───────────────────────── 星谕 · 单一 CSS 层（方案 C：收敛 + 观感统一） ─────────────────────────
   落地前是 13 段模板字符串（TOKENS / FACE_CSS / UI / SHELL / LAYOUT_B / APP_SPEC / SPREAD_A /
   MOBILE_POLISH / CEREMONY_SHARE_CSS / BRAND_CSS / DIRECTION_A_CSS / GILDED_SKIN_CSS / PartnerTab 自带段），
   同一选择器分散在多层、优先级纯靠注入顺序。现已合并为本文件唯一一段 APP_CSS：
   · 每个选择器只保留一条规则，取值 = 落地前实测的最终生效值；
   · 优先级不再依赖拼接顺序；MOBILE_POLISH 的裸选择器统一收进同一层；
   · 观感按用户选定的方案 C 统一：标题/卡片标题金色、圆角 6/12/16、卡片内边距 16、
     触摸 48/44/44/56/54、字号阶梯 12/14/16/20/22、金色收敛为主金 #E8C979 / 亮金 #F5E1A8 / 暗金 #6E6238。
   不动：确定性内核（tarot-engine / corpus-tarot / prompt-tarot）、xingyu.pwa.archive.v1 存档键与字段、
   SW 逻辑、六 hash 路由、78 张牌面位图、翻牌 3D 动画、顶部品牌栏与主舞台星轨光晕、reduced-motion 降级。 */
export const APP_CSS = `
/* ══ 0 · token（仅保留仍被引用的 --dsw-alias-*；宿主遗留的死变量已删） ══ */
:root{
  --dsw-alias-bg-base:#0B1730; --dsw-alias-bg-layer-1:#122145; --dsw-alias-bg-layer-2:#1A2E58;
  --dsw-alias-border-l1:#2A4470; --dsw-alias-border-l2:#5B82B8; --dsw-alias-border-subtle:#20365B;
  --dsw-alias-brand-primary:#DCE6F5; --dsw-alias-label-primary:#EAF1FB; --dsw-alias-label-secondary:#9FB2D0;
  --dsw-alias-state-error-primary:#FF8A8A; --dsw-alias-state-warn-primary:#E8C979;
  --dsw-alias-font-family:Georgia,"Songti SC","STSong",serif;
  --dsw-alias-font-mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
}

/* ══ 1 · 骨架（.layout-b 开关 class 已不再被 CSS 引用，样式直接写在 .pwa-root 上） ══ */
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;height:100%;background:#0B1730;color:#EAF1FB;
  font-family:Georgia,"Songti SC","STSong",serif;-webkit-text-size-adjust:100%;
  overscroll-behavior:none;overscroll-behavior-y:contain}
.pwa-root{
  --safe-t:env(safe-area-inset-top,0px); --safe-b:env(safe-area-inset-bottom,0px);
  --safe-l:env(safe-area-inset-left,0px); --safe-r:env(safe-area-inset-right,0px);
  display:flex;flex-direction:column;width:100%;max-width:none;margin:0;
  height:100dvh;min-height:100dvh;
  padding-left:var(--safe-l);padding-right:var(--safe-r);padding-top:var(--safe-t);
  background:radial-gradient(circle at 18% 8%,rgba(220,230,245,.07),transparent 38%),
             radial-gradient(circle,rgba(220,230,245,.13) .7px,transparent 1px) 0 0/42px 42px,
             linear-gradient(160deg,#0B1730,#101F3D 62%,#0A1428)}
@media(min-width:720px){.pwa-root{max-width:520px;margin:0 auto;box-shadow:0 0 0 1px #20365B}}
.pwa-main{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;
  -webkit-overflow-scrolling:touch;padding:16px 14px 20px}
/* 底部六宫格导航 */
.pwa-nav{flex:0 0 auto;display:grid;grid-template-columns:repeat(6,1fr);gap:2px;
  min-height:calc(64px + var(--safe-b,0px));padding:4px 4px calc(4px + var(--safe-b,0px));
  border-top:1px solid #34507A;background:linear-gradient(180deg,#0B1730,#07101F)}
.pwa-tab{appearance:none;border:0;background:none;font:inherit;color:#A9BAD4;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;
  min-height:54px;padding:4px 2px;font-size:12px;line-height:1.2;letter-spacing:.06em;
  border-radius:12px;position:relative;cursor:pointer}
.pwa-tab .ic{font-size:19px;line-height:1}
.pwa-tab.on{color:#F5E1A8}
.pwa-tab.on .ic{text-shadow:0 0 10px rgba(232,201,121,.5)}
.pwa-tab.on::after{content:'';position:absolute;left:50%;bottom:2px;transform:translateX(-50%);
  width:20px;height:3px;border-radius:2px;background:#E8C979;box-shadow:0 0 8px rgba(232,201,121,.55)}
.pwa-tab:active{background:rgba(232,201,121,.12)}
:is(.pwa-tab,.pwa-btn,.pwa-chip,.pwa-rec):focus-visible{outline:2px solid #E8C979;outline-offset:2px}
/* 安装横幅 / 崩溃兜底 */
.pwa-install{display:flex;align-items:center;gap:10px;margin:0 0 12px;padding:10px 12px;
  border:1px solid #2A4470;border-radius:10px;background:rgba(18,33,69,.78);font-size:12px}
.pwa-install b{flex:1 1 auto;font-weight:500}
.pwa-crash{padding:28px 18px;text-align:center}
.pwa-crash h2{font-size:16px;margin:0 0 8px;font-weight:500}
.pwa-crash pre{font-size:12px;color:#FF8A8A;white-space:pre-wrap;word-break:break-all;
  background:#122145;border-radius:8px;padding:10px;margin:10px 0}
.pwa-crash p{font-size:14px;color:#9FB2D0;line-height:1.7}

/* ══ 2 · 顶部品牌栏（方案 C 明确不动） ══ */
.app-bar{display:flex;align-items:center;justify-content:center;min-height:64px;
  padding:8px 14px;border-bottom:1px solid #2A4470;
  background:linear-gradient(180deg,#07101F,#0B1730);flex:0 0 auto;position:relative}
.brand-mark{text-align:center;font-family:var(--dsw-alias-font-family,Georgia,"Songti SC","STSong",serif)}
.brand-mark .brand-cn{font-size:26px;letter-spacing:.34em;text-indent:.34em;line-height:1.15;color:#F5E1A8}
.brand-mark .brand-en{font-size:12px;letter-spacing:.32em;text-indent:.32em;color:#E8C979;margin-top:4px}
.brand-mark .brand-sig{font-size:12px;letter-spacing:.06em;color:#9FB2D0;margin-top:8px}
.brand-mark .brand-sig b{color:#E8C979;font-weight:400}
.brand-mark-compact .brand-cn{font-size:16px}
.brand-mark-compact .brand-en{font-size:12px}
.brand-mark-compact .brand-sig{display:none}
/* 顶部品牌栏字标：必须写在 .brand-mark 基础规则之后（同为 0-2-0 特异性，靠顺序取胜） */
.app-bar .brand-mark{display:grid;grid-template-columns:auto auto;grid-template-rows:auto auto;
  column-gap:10px;text-align:left;max-width:100%}
.app-bar .brand-cn{font-size:22px;line-height:1.1;letter-spacing:.22em;text-indent:.22em}
.app-bar .brand-en{font-size:12px;line-height:1.1;letter-spacing:.2em;text-indent:.2em;margin:2px 0 0}
.app-bar .brand-sig{grid-column:1/-1;font-size:12px;color:#A9BAD4;letter-spacing:.08em;
  margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.app-bar .brand-sig b{color:#E8C979;font-weight:400}
@media(max-width:359px){.app-bar .brand-en{letter-spacing:.12em;text-indent:.12em}}

/* ══ 3 · 标题 / 卡片 / 文本 ══ */
.pwa-title{font-size:22px;line-height:1.3;letter-spacing:.1em;margin:2px 0 3px;font-weight:500;
  color:#F5E1A8;text-shadow:0 0 18px rgba(232,201,121,.26)}
.pwa-sub{font-size:12px;line-height:1.6;color:#A9BAD4;letter-spacing:.1em;margin:0 0 14px}
.pwa-card{border:1px solid #2A4470;border-radius:16px;background:rgba(18,33,69,.78);
  box-shadow:inset 0 0 0 1px rgba(220,230,245,.04);padding:16px;margin:0 0 12px}
.pwa-card-t{font-size:14px;letter-spacing:.1em;color:#E8C979;margin:0 0 10px;font-weight:500}
.pwa-table .pwa-card-t{letter-spacing:.2em;margin-bottom:12px}
.hero-stage .pwa-card-t{letter-spacing:.16em}
.pwa-hint{font-size:14px;line-height:1.75;color:#A9BAD4;margin:6px 0 0}
.pwa-trust-card{border-left:2px solid #E8C979}

/* ══ 4 · 按钮 / 表单 ══ */
.pwa-btn{appearance:none;border:1px solid #6E6238;border-radius:12px;background:transparent;
  color:#F5E1A8;font:inherit;font-size:14px;line-height:1.2;padding:10px 16px;min-height:44px;
  cursor:pointer;letter-spacing:.06em}
.pwa-btn.primary{background:#E8C979;color:#0B1730;border-color:#E8C979;font-weight:600;
  min-height:48px;font-size:15px;letter-spacing:.08em;border-radius:12px;
  box-shadow:0 8px 20px rgba(232,201,121,.14)}
.pwa-btn.block{display:block;width:100%}
.pwa-btn[disabled]{opacity:.4;cursor:default}
.pwa-btn:active{transform:translateY(1px)}
.pwa-row{display:flex;gap:8px}
.pwa-row > .pwa-btn{flex:1 1 0}
.pwa-row.sticky-tools{position:sticky;bottom:0;z-index:2;background:#0B1730;padding:8px 0;margin-top:8px}
.pwa-field{margin:0 0 11px}
.pwa-field > label{display:block;font-size:12px;color:#A9BAD4;margin:0 0 5px;letter-spacing:.05em}
.pwa-input,.pwa-textarea{width:100%;border:1px solid #2A4470;border-radius:9px;
  background:#0B1730;color:#EAF1FB;font:inherit;font-size:16px;padding:9px 10px;min-height:44px}
.pwa-textarea{min-height:66px;resize:vertical;line-height:1.6}
.pwa-input:focus,.pwa-textarea:focus{outline:none;border-color:#6E9BD8}
.pwa-switch{display:flex;align-items:center;gap:9px;font-size:14px;color:#EAF1FB;
  padding:6px 0;min-height:44px}
input[type=checkbox]{accent-color:#E8C979}
.pwa-switch input{width:26px;height:26px}

/* ══ 5 · chip / 提示 / 空态 ══ */
.pwa-chip{display:inline-flex;align-items:center;justify-content:center;border:1px solid #2A4470;
  border-radius:999px;padding:10px 14px;min-height:44px;font-size:14px;line-height:1.2;
  color:#A9BAD4;margin:0 6px 6px 0;cursor:pointer;background:rgba(18,33,69,.6);font-family:inherit}
.pwa-chip.on{border-color:#E8C979;color:#F5E1A8;background:rgba(232,201,121,.14)}
.pwa-err{border:1px solid #FF8A8A;border-radius:10px;padding:9px 12px;color:#FF8A8A;
  font-size:14px;margin:0 0 11px}
.pwa-meta{font-size:12px;color:#A9BAD4;font-family:ui-monospace,Menlo,Consolas,monospace;
  word-break:break-all;line-height:1.6;margin:8px 0 0}
.pwa-empty{text-align:center;padding:44px 18px;color:#9FB2D0}
.pwa-empty .big{font-size:34px;opacity:.5;margin:0 0 10px}
.pwa-empty p{font-size:14px;line-height:1.8;margin:0}

/* ══ 6 · 解读条目（逐条左滑淡入 + 鎏金左边框；几何沿用现状，未改） ══ */
.pwa-reading{counter-reset:rd;border-top:1px solid #2A4470;padding-top:12px;margin-top:2px}
.pwa-reading .it{counter-increment:rd;position:relative;padding:11px 12px 11px 14px;
  border-left:2px solid #5B5030;background:linear-gradient(90deg,rgba(232,201,121,.07),transparent);
  margin:0 0 8px;animation:pwaReadingIn .48s cubic-bezier(.22,.8,.3,1) both}
.pwa-reading .it:nth-child(1){animation-delay:.04s}
.pwa-reading .it:nth-child(2){animation-delay:.09s}
.pwa-reading .it:nth-child(3){animation-delay:.14s}
.pwa-reading .it:nth-child(4){animation-delay:.19s}
.pwa-reading .it:nth-child(5){animation-delay:.24s}
.pwa-reading .it:nth-child(6){animation-delay:.29s}
.pwa-reading .it:nth-child(7){animation-delay:.34s}
.pwa-reading .it:nth-child(8){animation-delay:.39s}
.pwa-reading .it:nth-child(9){animation-delay:.44s}
.pwa-reading .it:nth-child(10){animation-delay:.49s}
.pwa-reading .it:nth-child(11){animation-delay:.54s}
.pwa-reading .it:nth-child(12){animation-delay:.59s}
@keyframes pwaReadingIn{from{opacity:0;transform:translateX(16px)}to{opacity:1;transform:translateX(0)}}
.pwa-reading .it::before{content:counter(rd,decimal-leading-zero);position:absolute;
  left:12px;top:13px;font-size:12px;color:#E8C979;opacity:.85}
.pwa-reading .it:first-child{border-left:3px solid #E8C979;
  background:linear-gradient(90deg,rgba(232,201,121,.14),transparent)}
.pwa-reading .it .t{font-size:14px;color:#EAF1FB;margin:0 0 5px;font-weight:500;letter-spacing:.04em}
.pwa-reading .it .x{font-size:14px;line-height:1.78;color:#C6D4EA;margin:0}
.pwa-reading .it .b{display:inline-block;margin-top:7px;font-size:12px;padding:2px 7px;
  border-radius:6px;background:rgba(220,230,245,.06);color:#A9BAD4;
  font-family:ui-monospace,Menlo,Consolas,monospace;word-break:break-all}

/* ══ 7 · 牌面容器（AI 位图 + SVG 兜底） ══ */
.gx-face-img{width:100%;height:100%;object-fit:cover;display:block}
.gx-card-face{position:relative;isolation:isolate;border:1px solid rgba(232,201,121,.55);
  border-radius:6px;background:#122145;
  background-image:radial-gradient(circle at 20% 30%,rgba(220,230,245,.10) 0,transparent 2px),
    radial-gradient(circle at 75% 65%,rgba(220,230,245,.08) 0,transparent 1.5px);
  padding:6px;transition:transform .15s ease;
  box-shadow:inset 0 0 0 1px rgba(245,225,168,.16),0 0 0 1px rgba(110,98,56,.4),
    0 8px 22px rgba(0,0,0,.55),0 0 18px rgba(232,201,121,.16)}
/* 金属内框 + 四角铆点：盖在位图四边，不遮牌面主体 */
.gx-card-face::after{content:'';position:absolute;inset:4px;z-index:2;pointer-events:none;
  border:1px solid #6E6238;border-radius:3px;
  background:
    radial-gradient(circle at 5px 5px,rgba(245,225,168,.95) 0 1.3px,transparent 1.7px),
    radial-gradient(circle at calc(100% - 5px) 5px,rgba(245,225,168,.95) 0 1.3px,transparent 1.7px),
    radial-gradient(circle at 5px calc(100% - 5px),rgba(245,225,168,.95) 0 1.3px,transparent 1.7px),
    radial-gradient(circle at calc(100% - 5px) calc(100% - 5px),rgba(245,225,168,.95) 0 1.3px,transparent 1.7px)}
.gx-face-svg{width:100%;height:auto;display:block}
.gx-face-inner{stroke:#2A4470;stroke-width:1;fill:none}
.gx-face-num{fill:#DCE6F5;font-family:"Songti SC","STSong","SimSun",serif;font-size:15px;letter-spacing:.05em}
.gx-face-name{fill:#EAF1FB;font-family:"Songti SC","STSong","SimSun",serif;font-size:12px}
.gx-face-line{fill:none;stroke:#DCE6F5;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;
  filter:drop-shadow(0 0 2px rgba(220,230,245,.35))}
.gx-face-line.thin{stroke-width:1.3}
.gx-face-line.gx-face-bold{stroke-width:2.6}
.gx-face-dot{fill:#DCE6F5;filter:drop-shadow(0 0 2px rgba(220,230,245,.5))}
.gx-face-pipbg{fill:rgba(220,230,245,.025);stroke:#2A4470;stroke-width:.6}
.gx-face-corner{fill:none;stroke:#DCE6F5;stroke-width:1;opacity:.75}
.gx-face-divider{stroke:#5B82B8;stroke-width:.7;opacity:.8}
.gx-face-rivet{fill:#DCE6F5;opacity:0}
.gx-face-emblem{fill:#0B1730;stroke:#DCE6F5;stroke-width:.9}
.gx-face-emblem-txt{fill:#DCE6F5;font-family:"Songti SC","STSong","SimSun",serif;font-size:8px}
.gx-face-frame{stroke:#5B82B8;stroke-width:2;fill:#122145}
.gx-face-ring{fill:none;stroke:#DCE6F5;stroke-width:.8;opacity:.28}
.gx-face-ring.faint{opacity:.13}
.gx-face-tick{stroke:#DCE6F5;stroke-width:2.1;stroke-linecap:round;
  filter:drop-shadow(0 0 2px rgba(220,230,245,.45))}
.pwa-card-slot{width:104px}
.pwa-card-slot .gx-card-face{width:104px}
.pwa-card-slot .gx-face-svg{width:104px;height:156px;display:block}
.pwa-card-slot .gx-face-img{width:104px;height:156px}
.pwa-card-slot.tap{min-width:96px;min-height:144px}
.pwa-card-slot.rev .gx-card-face{transform:rotate(180deg)}
.pwa-card-slot .cap{font-size:12px;color:#9FB2D0;text-align:center;margin:5px 0 0;letter-spacing:.05em}
.pwa-card-slot .cap i{display:block;font-style:normal;font-size:12px;color:#7A8EAC;margin:0 0 2px;letter-spacing:.08em}
.pwa-card-slot .cap b{display:block;color:#EAF1FB;font-size:12px;font-weight:500}
.pwa-card-slot .cap b.masked{color:#7A8EAC;font-weight:400;letter-spacing:.1em}
.pwa-card-slot .cap span{display:block;margin:2px 0 0}
/* ── 星尘翻牌仪式：双面 3D 真翻转 + 光环 + 鎏金描边（方案 C 明确不动动画本身） ── */
.pwa-card-slot.ceremony{perspective:900px}
.pwa-card-slot.ceremony .gx-flipper{position:relative;width:104px;height:156px;
  transform-style:preserve-3d;transition:transform .62s cubic-bezier(.2,.7,.25,1)}
.pwa-card-slot.ceremony .gx-flipper.up{transform:rotateY(180deg)}
.pwa-card-slot.ceremony .gx-fp-face{position:absolute;inset:0;overflow:hidden;border-radius:8px;
  backface-visibility:hidden;-webkit-backface-visibility:hidden;
  box-shadow:0 6px 22px rgba(0,0,0,.5);border:1px solid rgba(232,201,121,.5)}
.pwa-card-slot.ceremony .gx-fp-back::after{content:'';position:absolute;inset:0;
  background:conic-gradient(from 0deg,transparent,rgba(216,178,122,.32),transparent 42%);
  animation:gxHalo 3.4s linear infinite;pointer-events:none}
.pwa-card-slot.ceremony .gx-fp-front{transform:rotateY(180deg);
  box-shadow:0 6px 22px rgba(0,0,0,.55),inset 0 0 0 1px rgba(232,201,121,.5),0 0 20px rgba(232,201,121,.26)}
.pwa-card-slot.ceremony .gx-fp-front img.rev{transform:rotate(180deg)}
.pwa-cross .pwa-card-slot.ceremony .gx-flipper{width:100%;height:auto;aspect-ratio:2/3}
@keyframes gxHalo{to{transform:rotate(360deg)}}

/* ══ 8 · 十字阵型（4 列自适应，永不横向溢出） ══ */
.pwa-cross{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px 8px;max-width:440px;margin:0 auto}
.pwa-cross .pwa-card-slot{width:auto}
.pwa-cross .pwa-card-slot .gx-card-face,
.pwa-cross .pwa-card-slot .gx-face-svg{width:100%;height:auto;aspect-ratio:2/3}
.pwa-cross .pwa-card-slot .gx-face-img{width:100%;height:auto;aspect-ratio:2/3}
.pwa-cross .pwa-card-slot:nth-child(1){grid-column:2;grid-row:2}
.pwa-cross .pwa-card-slot:nth-child(2){grid-column:2;grid-row:2;z-index:2;align-self:center}
.pwa-cross .pwa-card-slot:nth-child(3){grid-column:2;grid-row:3}
.pwa-cross .pwa-card-slot:nth-child(4){grid-column:1;grid-row:2;align-self:center}
.pwa-cross .pwa-card-slot:nth-child(5){grid-column:2;grid-row:1}
.pwa-cross .pwa-card-slot:nth-child(6){grid-column:3;grid-row:2;align-self:center}
.pwa-cross .pwa-card-slot:nth-child(7){grid-column:4;grid-row:1}
.pwa-cross .pwa-card-slot:nth-child(8){grid-column:4;grid-row:2}
.pwa-cross .pwa-card-slot:nth-child(9){grid-column:4;grid-row:3}
.pwa-cross .pwa-card-slot:nth-child(10){grid-column:4;grid-row:4}
/* 挑战牌横跨：只转牌面，说明文字保持正向可读 */
.pwa-cross .pwa-card-slot:nth-child(2) .gx-card-face{transform:rotate(90deg) scale(.78)}
/* 中心格叠了两张牌：现状说明移到牌面上方，挑战说明留在下方并加实底衬垫 */
.pwa-cross .pwa-card-slot:nth-child(1){display:flex;flex-direction:column-reverse}
.pwa-cross .pwa-card-slot:nth-child(1) .cap{margin:0 0 6px}
.pwa-cross .pwa-card-slot:nth-child(2) .cap{margin-top:-18px;position:relative;z-index:3;
  background:rgba(11,23,48,.92);border-radius:6px;padding:3px 2px}

/* ══ 9 · 牌库 / 详情 sheet ══ */
.pwa-filter{display:flex;flex-wrap:wrap;gap:8px;position:sticky;top:0;z-index:3;
  background:#07101F;padding:8px 0;margin:-8px 0 12px}
.pwa-deck{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
@media(min-width:400px){.pwa-deck{grid-template-columns:repeat(3,minmax(0,1fr))}}
.pwa-deck .pwa-card-slot{width:auto}
.pwa-deck .pwa-card-slot .gx-card-face,
.pwa-deck .pwa-card-slot .gx-face-svg{width:100%;height:auto;aspect-ratio:2/3}
.pwa-deck .pwa-card-slot .gx-face-img{width:100%;height:auto;aspect-ratio:2/3}
/* 牌库收藏陈列：整排卡片统一鎏金画框 + 菱格暗纹底 */
.pwa-deck .pwa-card-slot .gx-card-face{
  background:repeating-linear-gradient(45deg,rgba(232,201,121,.04) 0,rgba(232,201,121,.04) 1px,transparent 1px,transparent 11px),
    linear-gradient(160deg,#1A1610,#0A0908)}
.pwa-deck .pwa-card-slot .gx-face-img{opacity:.97}
.pwa-deck .pwa-card-slot.tap:active .gx-card-face{
  box-shadow:0 0 0 1px rgba(245,225,168,.55),0 0 22px rgba(232,201,121,.35)}
.pwa-detail{position:fixed;inset:var(--safe-t,0px) 0 var(--safe-b,0px) 0;z-index:20;
  background:rgba(7,15,34,.94);display:flex;align-items:flex-end;justify-content:center;padding:14px}
.pwa-detail-in{width:100%;max-width:480px;max-height:100%;overflow-y:auto;
  border:1px solid #2A4470;border-radius:16px 16px 0 0;background:#0B1730;
  padding:16px 16px calc(16px + var(--safe-b,0px))}
.pwa-detail::after{content:'';position:sticky;bottom:0;display:block;width:44px;height:4px;
  border-radius:2px;background:rgba(234,241,251,.4);margin:0 auto 8px}
.pwa-detail-in .pwa-card-slot{width:150px;margin:0 auto 12px}
.pwa-detail-in .pwa-card-slot .gx-card-face,
.pwa-detail-in .pwa-card-slot .gx-face-svg{width:150px;height:225px}
.pwa-detail-in .pwa-card-slot .gx-face-img{width:150px;height:225px}

/* ══ 10 · 记录 / 键值 / 免责 ══ */
.pwa-rec{display:flex;align-items:center;gap:11px;border:1px solid #2A4470;border-radius:12px;
  background:linear-gradient(90deg,#0B1730,#122145);padding:11px 12px;margin:0 0 8px;
  min-height:56px;cursor:pointer;text-align:left;width:100%;font-family:inherit;color:inherit}
.pwa-rec .tx{flex:1 1 auto;min-width:0}
.pwa-rec .tx b{display:block;font-size:14px;color:#EAF1FB;font-weight:500;margin:0 0 3px;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pwa-rec .tx span{font-size:12px;color:#A9BAD4;font-family:ui-monospace,Menlo,Consolas,monospace}
.pwa-rec .tag{flex:0 0 auto;font-size:12px;border:1px solid #6E6238;border-radius:999px;
  padding:2px 8px;color:#E8C979}
.pwa-disc{font-size:12px;color:#A9BAD4;line-height:1.75;border-top:1px solid #20365B;
  padding-top:10px;margin:14px 0 0}
.pwa-kv{display:flex;justify-content:space-between;gap:10px;font-size:14px;padding:5px 0;
  min-height:48px;border-bottom:1px dashed rgba(32,54,91,.8)}
.pwa-kv span{color:#9FB2D0;flex:0 0 auto}
.pwa-kv b{color:#EAF1FB;font-weight:400;text-align:right;word-break:break-all}

/* ══ 11 · 仪式主舞台（方案 C 明确不动星轨光晕） ══ */
.pwa-table{position:relative;overflow:hidden;border:1px solid #2A4470;border-radius:16px;
  background:radial-gradient(circle at 50% 30%,rgba(232,201,121,.17),transparent 62%),linear-gradient(160deg,#101F3D,#0A1428);
  padding:16px;text-align:center;margin-bottom:12px}
.hero-stage{position:relative;overflow:hidden;border:1px solid #6E6238;border-radius:16px;
  background:radial-gradient(circle at 50% 28%,rgba(232,201,121,.18),transparent 58%),
    linear-gradient(160deg,#101F3D,#0A1428);padding:16px;text-align:center;margin:0 0 12px}
.hero-stage::after{content:'';position:absolute;left:50%;top:46%;width:min(200px,64vw);
  aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;border:1px solid rgba(232,201,121,.28);
  box-shadow:0 0 36px rgba(232,201,121,.1),inset 0 0 22px rgba(232,201,121,.06);pointer-events:none}
.hero-stage .hero-kicker{position:relative;z-index:1;font-size:12px;color:#E8C979;
  letter-spacing:.18em;margin-bottom:8px}
.hero-stage .pwa-stage,.hero-stage .pwa-spread{position:relative;z-index:1}
.hero-stage .pwa-meta{margin-top:12px}
.pwa-stage{position:relative;display:block}
.pwa-stage::after{content:'';position:absolute;left:50%;top:50%;width:min(196px,70vw);
  height:auto;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;
  border:1px solid rgba(232,201,121,.3);
  box-shadow:0 0 42px rgba(232,201,121,.12),inset 0 0 30px rgba(232,201,121,.09);pointer-events:none}
.pwa-stage .gx-card-face,.pwa-stage .gx-flipper{position:relative;z-index:2;max-width:min(150px,45vw)}
.pwa-stage .cap b{font-size:15px;letter-spacing:.14em;color:#EAF1FB}
/* 分步操作条：今日 抽牌→翻牌→心情；占卜 选阵→洗牌→翻牌→解读 */
.ritual-steps{display:flex;align-items:center;gap:4px;margin:0 0 12px;flex-wrap:wrap}
.ritual-steps .rs-step{display:flex;align-items:center;gap:5px}
.ritual-steps .rs-n{flex:0 0 26px;width:26px;height:26px;border-radius:50%;
  border:1px solid #6E6238;background:#122145;color:#E8C979;font-size:12px;line-height:24px;text-align:center}
.ritual-steps .rs-n.on{background:#E8C979;color:#0B1730;border-color:#E8C979}
.ritual-steps .rs-t{font-size:12px;color:#A9BAD4;letter-spacing:.08em;white-space:nowrap}
.ritual-steps .rs-sep{flex:1 1 10px;min-width:10px;height:1px;background:linear-gradient(90deg,#6E6238,transparent)}

/* ══ 12 · 占卜页牌阵（三张牌阵步骤圆点骑鎏金连线 / 单张指引居中金晕） ══ */
.pwa-spread{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}
.sp-three{position:relative}
.sp-three::before{content:'';position:absolute;left:10%;right:10%;top:10px;height:1px;
  background:linear-gradient(90deg,transparent,rgba(232,201,121,.42) 16%,rgba(232,201,121,.42) 84%,transparent);
  pointer-events:none}
.sp-three .sp-step{position:relative;width:118px;padding-top:12px}
.sp-three .sp-step .step{position:absolute;top:0;left:50%;transform:translateX(-50%);z-index:2;
  width:20px;height:20px;border-radius:50%;background:#1A2E58;border:1px solid #E8C979;
  color:#E8C979;font-size:12px;line-height:18px;text-align:center;
  font-family:ui-monospace,Menlo,Consolas,monospace}
.sp-three .pwa-card-slot{width:118px}
.sp-three .pwa-card-slot .gx-card-face{width:118px}
.sp-three .pwa-card-slot .gx-face-svg{width:118px;height:177px}
.sp-three .pwa-card-slot .gx-face-img{width:118px;height:177px}
.sp-three .pwa-card-slot.ceremony .gx-flipper{width:118px;height:177px}
.sp-single{position:relative;justify-content:center;padding:16px 0 6px}
.sp-single::before{content:'';position:absolute;left:50%;top:calc(50% - 4px);width:210px;height:210px;
  transform:translate(-50%,-50%);border-radius:50%;pointer-events:none;
  background:radial-gradient(circle,rgba(232,201,121,.2),transparent 66%)}
.sp-single .pwa-card-slot{position:relative;z-index:1;width:140px}
.sp-single .pwa-card-slot .gx-card-face{width:140px}
.sp-single .pwa-card-slot .gx-face-svg{width:140px;height:210px}
.sp-single .pwa-card-slot .gx-face-img{width:140px;height:210px}
.sp-single .pwa-card-slot.ceremony .gx-flipper{width:140px;height:210px}
@media (max-width:359px){
  .sp-three .sp-step{width:31%}
  .sp-three .pwa-card-slot,.sp-three .pwa-card-slot .gx-card-face,
  .sp-single .pwa-card-slot,.sp-single .pwa-card-slot .gx-card-face{width:100%}
  .sp-three .pwa-card-slot .gx-face-svg,.sp-three .pwa-card-slot .gx-face-img,
  .sp-single .pwa-card-slot .gx-face-svg,.sp-single .pwa-card-slot .gx-face-img{width:100%;height:auto;aspect-ratio:2/3}
  .sp-three .pwa-card-slot.ceremony .gx-flipper,.sp-single .pwa-card-slot.ceremony .gx-flipper{width:100%;height:auto;aspect-ratio:2/3}
}

/* ══ 13 · 分享卡（鎏金典藏：近黑底 + 菱格暗纹 + 烫金内框） ══ */
.share-fab{position:fixed;right:14px;bottom:calc(78px + env(safe-area-inset-bottom,0px));z-index:8;
  min-height:48px;padding:10px 16px;border:1px solid #E8C979;border-radius:999px;
  background:rgba(11,23,48,.96);color:#E8C979;font:inherit;font-size:14px;letter-spacing:.06em;
  cursor:pointer;box-shadow:0 0 16px rgba(232,201,121,.2)}
.share-mask{position:fixed;inset:0;z-index:30;background:rgba(7,15,34,.94);
  display:flex;align-items:center;justify-content:center;padding:18px}
.share-card{position:relative;width:100%;max-width:360px;max-height:100%;overflow-y:auto;
  border:1px solid rgba(232,201,121,.65);border-radius:16px;padding:22px 20px 18px;
  background:
    repeating-linear-gradient(45deg,rgba(232,201,121,.035) 0,rgba(232,201,121,.035) 1px,transparent 1px,transparent 11px),
    repeating-linear-gradient(-45deg,rgba(232,201,121,.035) 0,rgba(232,201,121,.035) 1px,transparent 1px,transparent 11px),
    radial-gradient(circle at 50% 18%,rgba(232,201,121,.2),transparent 62%),
    linear-gradient(160deg,#1A1610,#0A0908 72%);
  box-shadow:0 0 38px rgba(232,201,121,.2),inset 0 0 0 1px rgba(245,225,168,.22);
  color:#EAF1FB;font-family:var(--dsw-alias-font-family,Georgia,"Songti SC","STSong",serif)}
.share-card .share-rule{height:1px;margin:12px 0 16px;
  background:linear-gradient(90deg,transparent,rgba(232,201,121,.7),transparent)}
.share-card .share-card-name{font-size:20px;letter-spacing:.1em;color:#EDE3C8;text-align:center;
  text-shadow:0 0 14px rgba(232,201,121,.3)}
.share-card .share-arcana{font-size:12px;color:#F5E1A8;text-align:center;letter-spacing:.14em;margin-top:5px}
.share-card .share-meta{margin-top:16px;display:flex;justify-content:space-between;gap:10px;
  font-size:12px;color:#9FB2D0;border-bottom:1px dashed #2A4470;padding-bottom:10px}
.share-card .share-line{margin-top:12px;font-size:14px;line-height:1.8;color:#C6D4EA}
.share-card .share-hash{margin-top:12px;font-size:12px;color:#7A8EAC;
  font-family:var(--dsw-alias-font-mono,ui-monospace,Menlo,Consolas,monospace);word-break:break-all}
.share-card .share-disc{margin-top:16px;padding-top:10px;border-top:1px solid #2A4470;
  font-size:12px;line-height:1.7;color:#9FB2D0}
/* 固定免责角标：不随卡片内容滚动 */
.share-card .share-badge{position:sticky;bottom:0;display:block;margin-top:12px;
  font-size:12px;line-height:1.5;color:#E8C979;letter-spacing:.04em}
.share-card .brand-mark .brand-cn{font-size:20px;letter-spacing:.24em;text-indent:.24em;
  text-shadow:0 0 18px rgba(232,201,121,.3)}
.share-card .brand-mark .brand-en{margin-top:3px}
.share-card .brand-mark .brand-sig{margin-top:6px;font-size:12px}
.share-actions{display:flex;gap:10px;margin-top:14px}
.share-actions .pwa-btn{flex:1 1 0}

/* ══ 14 · 双人对照（原 PartnerTab 自带段，已并入本层；色值仍走 --dsw-alias-* token） ══ */
.pwa-partner{font-size:14px;color:var(--dsw-alias-label-primary);line-height:1.6}
.pwa-partner *{box-sizing:border-box}
.pwa-partner h1{font-size:20px;letter-spacing:.08em;margin:2px 0 4px;font-weight:500;color:var(--dsw-alias-label-primary)}
.pwa-partner h2{font-size:14px;margin:0 0 8px;font-weight:500;color:var(--dsw-alias-brand-primary)}
.pwa-partner p{margin:6px 0}
.pwa-partner-card{border:1px solid var(--dsw-alias-border-l1);border-radius:12px;
  background:var(--dsw-alias-bg-layer-1);padding:16px;margin:0 0 12px}
.pwa-partner-hint{font-size:12px;color:var(--dsw-alias-label-secondary)}
.pwa-partner-intro{font-size:14px;line-height:1.85;color:var(--dsw-alias-label-primary);margin:8px 0 14px}
.pwa-partner-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px}
.pwa-partner-field{margin:0 0 10px}
.pwa-partner-field label{display:block;font-size:12px;color:var(--dsw-alias-label-secondary);margin:0 0 4px}
.pwa-partner input,.pwa-partner textarea{width:100%;min-height:44px;font-size:16px;padding:9px 10px;
  border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-base);
  color:var(--dsw-alias-label-primary);font-family:inherit}
.pwa-partner textarea{min-height:72px;resize:vertical;line-height:1.6}
.pwa-partner input:focus,.pwa-partner textarea:focus{outline:2px solid var(--dsw-alias-state-warn-primary);outline-offset:1px}
.pwa-partner-btn{appearance:none;min-height:44px;padding:10px 14px;font-size:14px;font-family:inherit;
  border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:transparent;
  color:var(--dsw-alias-brand-primary);cursor:pointer}
.pwa-partner-btn.primary{background:var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-bg-base);
  border-color:var(--dsw-alias-state-warn-primary);font-weight:600}
.pwa-partner-btn[disabled]{opacity:.45;cursor:default}
.pwa-partner-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.pwa-partner-actions .pwa-partner-btn{flex:1 1 132px}
.pwa-partner-moods{display:flex;gap:6px;flex-wrap:wrap}
.pwa-partner-mood{appearance:none;min-width:44px;min-height:44px;border:1px solid var(--dsw-alias-border-l1);
  border-radius:9px;background:transparent;color:var(--dsw-alias-label-secondary);
  font-family:inherit;font-size:14px;cursor:pointer}
.pwa-partner-mood.on{border-color:var(--dsw-alias-state-warn-primary);
  color:var(--dsw-alias-state-warn-primary);background:var(--dsw-alias-bg-layer-2)}
.pwa-partner-item{border:1px solid var(--dsw-alias-border-subtle);border-left:3px solid var(--dsw-alias-state-warn-primary);
  border-radius:9px;background:var(--dsw-alias-bg-layer-2);padding:11px 12px;margin:0 0 8px}
.pwa-partner-rule{font-size:12px;color:var(--dsw-alias-state-warn-primary);
  font-family:ui-monospace,Menlo,Consolas,monospace;word-break:break-all}
.pwa-partner-item p{font-size:14px;margin:5px 0 0;color:var(--dsw-alias-label-primary)}
.pwa-partner-history{display:flex;align-items:center;gap:8px;border:1px solid var(--dsw-alias-border-subtle);
  border-radius:9px;background:var(--dsw-alias-bg-layer-2);padding:9px 10px;margin:0 0 7px}
.pwa-partner-history .tx{flex:1 1 auto;min-width:0;font-size:12px;color:var(--dsw-alias-label-primary)}
.pwa-partner-history .tx small{display:block;font-size:12px;color:var(--dsw-alias-label-secondary)}
.pwa-partner-history .pwa-partner-btn{min-height:44px;padding:8px 10px;font-size:12px}
.pwa-partner-msg{font-size:12px;color:var(--dsw-alias-state-error-primary);margin:8px 0 0}
.pwa-partner-foot{font-size:12px;color:var(--dsw-alias-label-secondary);
  border-top:1px solid var(--dsw-alias-border-subtle);padding-top:10px;margin:14px 0 0}
.pwa-partner-foot p{margin:4px 0;font-size:12px;line-height:1.7}
@media (max-width:359px){.pwa-partner-grid{grid-template-columns:1fr}}

/* ══ 15 · 动效降级（合并原 8 处） ══ */
@media (prefers-reduced-motion:reduce){
  .gx-card-face{transition:none}
  .pwa-card-slot.ceremony .gx-flipper{transition:none}
  .pwa-card-slot.ceremony .gx-fp-back::after{animation:none}
  .pwa-reading .it{animation:none}
  .sp-single::before{display:none}
  .share-card,.share-fab{transition:none;animation:none}
  .pwa-btn:active{transform:none}
  .pwa-tab.on::after{box-shadow:none}
  .pwa-deck .pwa-card-slot.tap:active .gx-card-face{box-shadow:none}
  .pwa-partner *{animation:none!important;transition:none!important}
}
`;

/* ───────────────────────── 常量 ───────────────────────── */
export const TABS = [
  { id: 'today', ic: '☾', label: '今日' },
  { id: 'divine', ic: '✦', label: '占卜' },
  { id: 'deck', ic: '❖', label: '牌库' },
  { id: 'records', ic: '▤', label: '记录' },
  { id: 'partner', ic: '◇', label: '对照' },
  { id: 'settings', ic: '⚙', label: '设置' },
];
export function tabFromHash() {
  const id = (location.hash || '').replace('#', '');
  return TABS.some((t) => t.id === id) ? id : 'today';
}

export const SPREAD_META = {
  single: { name: '单张指引', desc: '一张牌，回答一个具体的问题。', count: 1 },
  'three-card': { name: '三张牌阵', desc: '过去 · 现在 · 未来，看一件事的来龙去脉。', count: 3 },
  'celtic-cross': { name: '凯尔特十字', desc: '十张牌，从现状到综合取向的完整展开。', count: 10 },
};
/* 位置条与逐牌条已合并为同一条目，「逐牌」视角不再单独提供；corpus 仍接受 lens='cards' 兼容旧存档 */
export const LENS_OPTIONS = [
  { id: 'structure', label: '整体' },
  { id: 'positions', label: '牌位' },
  { id: 'statistics', label: '统计' },
];
export const SUIT_FILTERS = [
  { id: 'all', label: '全部' },
  { id: 'major', label: '大阿卡那' },
  { id: 'wands', label: '权杖' },
  { id: 'cups', label: '圣杯' },
  { id: 'swords', label: '宝剑' },
  { id: 'pentacles', label: '星币' },
];
