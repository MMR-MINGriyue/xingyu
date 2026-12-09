import React from 'react';
import { createArchiveViews } from './ui-archive.js';
import * as archive from './archive.js';
import { DISCLAIMER_TEXT } from './corpus-tarot.js';
import { deckCss } from './deck-themes.js';

/* 记录页自带列表/详情实现，这里只取 ui-archive 的样式（其导出是工厂函数） */
export const ARCHIVE_CSS = createArchiveViews(React, archive, DISCLAIMER_TEXT).CSS;

/* 卡组皮肤：六套 .gx-deck-<id>{--gf-*} 作用域规则，牌面全部继承，
   不写 :root/body，不影响 tab 外壳配色。 */
export const DECK_CSS = deckCss();

/* FACE_CSS 仍由 ui-tarot 提供（SVG 兜底用），app.jsx 注入时按需取用 */
export { FACE_CSS } from './ui-tarot.js';

/* ───────────────────────── 主题 token（星谕深蓝银白） ───────────────────────── */
export const TOKENS = `
:root{
  --dsw-alias-bg-base:#0B1730; --dsw-alias-bg-layer-1:#122145; --dsw-alias-bg-layer-2:#1A2E58;
  --dsw-alias-bg-overlay:#16284C; --dsw-alias-border-l1:#2A4470; --dsw-alias-border-l2:#5B82B8;
  --dsw-alias-border-subtle:#20365B; --dsw-alias-border-strong:#5B82B8;
  --dsw-alias-brand-primary:#DCE6F5; --dsw-alias-label-primary:#EAF1FB; --dsw-alias-label-secondary:#9FB2D0;
  --dsw-alias-state-error-primary:#FF8A8A; --dsw-alias-state-success-primary:#8FD6C2;
  --dsw-alias-state-warn-primary:#E8C979; --dsw-alias-state-idle-primary:#7A8EAC;
  --dsw-alias-text-primary:#EAF1FB; --dsw-alias-text-muted:#9FB2D0; --dsw-alias-text-on-accent:#0B1730;
  --dsw-alias-bg-primary:#0B1730; --dsw-alias-bg-secondary:#122145; --dsw-alias-bg-tertiary:#1A2E58;
  --dsw-alias-bg-hover:#1A2E58; --dsw-alias-accent:#DCE6F5;
  --dsw-alias-font-family:Georgia,"Songti SC","STSong",serif;
  --dsw-alias-font-mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
  --dsw-font-body:Georgia,"Songti SC","STSong",serif;
  --dsw-font-title:Georgia,"Songti SC","STSong",serif;
}
`;

/* ───────────────────────── APP 骨架（底部 5 tab） ───────────────────────── */
export const SHELL = `
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;height:100%;background:#0B1730;color:#EAF1FB;
  font-family:Georgia,"Songti SC","STSong",serif;
  -webkit-text-size-adjust:100%;overscroll-behavior:none}
.pwa-root{display:flex;flex-direction:column;height:100%;max-width:520px;margin:0 auto;
  background:radial-gradient(circle at 18% 8%,rgba(220,230,245,.07),transparent 38%),
             radial-gradient(circle,rgba(220,230,245,.13) .7px,transparent 1px) 0 0/42px 42px,
             linear-gradient(160deg,#0B1730,#101F3D 62%,#0A1428)}
.pwa-main{flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;
  padding:14px 16px calc(18px + env(safe-area-inset-bottom))}
.pwa-nav{flex:0 0 auto;display:grid;grid-template-columns:repeat(6,1fr);
  border-top:1px solid #20365B;background:rgba(11,23,48,.94);
  padding:4px 4px calc(4px + env(safe-area-inset-bottom))}
.pwa-tab{appearance:none;border:0;background:none;color:#7A8EAC;font:inherit;
  display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 0 5px;
  font-size:11.5px;letter-spacing:.06em;cursor:pointer;border-radius:8px}
.pwa-tab .ic{font-size:19px;line-height:1}
.pwa-tab.on{color:#EAF1FB}
.pwa-tab.on .ic{text-shadow:0 0 10px rgba(220,230,245,.55)}
.pwa-install{display:flex;align-items:center;gap:10px;margin:0 0 12px;padding:9px 12px;
  border:1px solid #2A4470;border-radius:10px;background:rgba(18,33,69,.78);font-size:12.5px}
.pwa-install b{flex:1 1 auto;font-weight:500}
.pwa-crash{padding:28px 18px;text-align:center}
.pwa-crash h2{font-size:16px;margin:0 0 8px;font-weight:500}
.pwa-crash pre{font-size:11px;color:#FF8A8A;white-space:pre-wrap;word-break:break-all;
  background:#122145;border-radius:8px;padding:10px;margin:10px 0}
.pwa-crash p{font-size:12.5px;color:#9FB2D0;line-height:1.7}
`;

/* ───────────────────────── 通用组件样式 ───────────────────────── */
export const UI = `
.pwa-title{font-size:21px;letter-spacing:.14em;margin:2px 0 3px;font-weight:500;color:#EAF1FB;
  text-shadow:0 0 18px rgba(220,230,245,.28)}
.pwa-sub{font-size:12px;color:#9FB2D0;letter-spacing:.08em;margin:0 0 14px}
.pwa-card{border:1px solid #2A4470;border-radius:12px;background:rgba(18,33,69,.78);
  box-shadow:inset 0 0 0 1px rgba(220,230,245,.04);padding:14px;margin:0 0 12px}
.pwa-card-t{font-size:13px;letter-spacing:.1em;color:#DCE6F5;margin:0 0 10px;font-weight:500}
.pwa-hint{font-size:12px;color:#9FB2D0;line-height:1.7;margin:6px 0 0}
/* 卡组选择器：每个按钮里放一张真实牌面缩略图（愚者），所见即所得 */
.pwa-kits{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px;margin-top:12px}
.pwa-kit{appearance:none;background:transparent;border:1px solid #2A4470;border-radius:12px;
  padding:8px 8px 9px;cursor:pointer;font:inherit;text-align:left;transition:border-color .14s ease,transform .14s ease}
.pwa-kit:hover{border-color:#5B82B8;transform:translateY(-1px)}
.pwa-kit.on{border-color:#DCE6F5;box-shadow:0 0 0 1px rgba(220,230,245,.35),0 0 16px rgba(220,230,245,.14)}
.pwa-kit-face{display:block;border-radius:6px;overflow:hidden;line-height:0;
  background:var(--gf-bg,#122145);background-image:var(--gf-tex,none);
  border:1px solid var(--gf-frame,#5B82B8);box-shadow:inset 0 0 0 1px var(--gf-inner,#2A4470)}
.pwa-kit-face svg{width:100%;height:auto;display:block}
.pwa-kit-meta{display:block;margin-top:7px}
.pwa-kit-meta b{display:block;font-size:12px;font-weight:500;color:#EAF1FB;letter-spacing:.04em}
.pwa-kit-meta i{display:block;margin-top:2px;font-style:normal;font-size:10px;line-height:1.45;color:#9FB2D0}
.pwa-btn{appearance:none;border:1px solid #5B82B8;border-radius:10px;background:transparent;
  color:#DCE6F5;font:inherit;font-size:14px;padding:10px 16px;cursor:pointer;letter-spacing:.06em}
.pwa-btn.primary{background:#DCE6F5;color:#0B1730;border-color:#DCE6F5;font-weight:600}
.pwa-btn.block{display:block;width:100%}
.pwa-btn[disabled]{opacity:.4;cursor:default}
.pwa-row{display:flex;gap:8px}
.pwa-row > .pwa-btn{flex:1 1 0}
.pwa-field{margin:0 0 11px}
.pwa-field > label{display:block;font-size:12px;color:#9FB2D0;margin:0 0 5px;letter-spacing:.05em}
.pwa-input,.pwa-select,.pwa-textarea{width:100%;border:1px solid #2A4470;border-radius:9px;
  background:#0B1730;color:#EAF1FB;font:inherit;font-size:16px;padding:9px 10px}
.pwa-textarea{min-height:66px;resize:vertical;line-height:1.6}
.pwa-input:focus,.pwa-select:focus,.pwa-textarea:focus{outline:none;border-color:#6E9BD8}
.pwa-switch{display:flex;align-items:center;gap:9px;font-size:13px;color:#EAF1FB;padding:4px 0}
.pwa-switch input{width:18px;height:18px;accent-color:#6E9BD8}
.pwa-chip{display:inline-block;border:1px solid #2A4470;border-radius:999px;padding:4px 11px;
  font-size:12px;color:#9FB2D0;margin:0 6px 6px 0;cursor:pointer;background:transparent;font-family:inherit}
.pwa-chip.on{border-color:#6E9BD8;color:#EAF1FB;background:rgba(110,155,216,.16)}
.pwa-err{border:1px solid #FF8A8A;border-radius:10px;padding:9px 12px;color:#FF8A8A;font-size:12.5px;margin:0 0 11px}
.pwa-meta{font-size:10.5px;color:#7A8EAC;font-family:ui-monospace,Menlo,Consolas,monospace;
  word-break:break-all;line-height:1.6;margin:8px 0 0}
.pwa-empty{text-align:center;padding:44px 18px;color:#9FB2D0}
.pwa-empty .big{font-size:34px;opacity:.5;margin:0 0 10px}
.pwa-empty p{font-size:13px;line-height:1.8;margin:0}

/* 解读条目（序号 + 首条总览突出，与 DSH 插件同口径）
   入场动画＝B「鎏金剧场」：逐条左滑淡入 + 鎏金左边框。
   翻牌保持 A「星尘呼吸」原样（见下方 ceremony 段），两者混搭。 */
.pwa-reading{counter-reset:rd}
.pwa-reading .it{counter-increment:rd;position:relative;padding:11px 12px 11px 38px;
  border:1px solid #20365B;border-left:2px solid #E8C979;border-radius:10px;
  background:#122145;margin:0 0 8px;
  animation:pwaReadingIn .48s cubic-bezier(.22,.8,.3,1) both}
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
  left:12px;top:13px;font-size:11px;color:#DCE6F5;opacity:.6}
.pwa-reading .it:first-child{border-left:3px solid #F5E1A8;
  background:linear-gradient(90deg,#1E3358,#122145)}
.pwa-reading .it .t{font-size:13px;color:#EAF1FB;margin:0 0 5px;font-weight:500;letter-spacing:.04em}
.pwa-reading .it .x{font-size:12.5px;line-height:1.78;color:#C6D4EA;margin:0}
.pwa-reading .it .b{display:inline-block;margin-top:7px;font-size:9.5px;padding:2px 7px;
  border-radius:6px;background:rgba(220,230,245,.06);color:#7A8EAC;
  font-family:ui-monospace,Menlo,Consolas,monospace;word-break:break-all}

/* 牌面（AI 图：object-fit cover；SVG 兜底尺寸由容器定） */
.gx-face-img{width:100%;height:100%;object-fit:cover;display:block}
.pwa-cards{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.pwa-card-slot{width:104px}
.pwa-card-slot .gx-card-face{width:104px}
.pwa-card-slot .gx-face-svg{width:104px;height:156px;display:block}
.pwa-card-slot .gx-face-img{width:104px;height:156px}
.pwa-card-slot.rev .gx-card-face{transform:rotate(180deg)}
.pwa-card-slot .cap{font-size:11px;color:#9FB2D0;text-align:center;margin:5px 0 0;letter-spacing:.05em}
.pwa-card-slot .cap i{display:block;font-style:normal;font-size:10px;color:#7A8EAC;margin:0 0 2px;letter-spacing:.08em}
.pwa-card-slot .cap b{display:block;color:#EAF1FB;font-size:12px;font-weight:500}
.pwa-card-slot .cap b.masked{color:#7A8EAC;font-weight:400;letter-spacing:.1em}
.pwa-card-slot .cap span{display:block;margin:2px 0 0}
/* ── 星尘翻牌仪式（占卜流程 A 方向）：双面 3D 真翻转 + 光环 + 鎏金描边 ── */
.pwa-card-slot.ceremony{perspective:900px}
.pwa-card-slot.ceremony .gx-flipper{position:relative;width:104px;height:156px;
  transform-style:preserve-3d;transition:transform .62s cubic-bezier(.2,.7,.25,1)}
.pwa-card-slot.ceremony .gx-flipper.up{transform:rotateY(180deg)}
.pwa-card-slot.ceremony .gx-fp-face{position:absolute;inset:0;overflow:hidden;
  border-radius:8px;backface-visibility:hidden;-webkit-backface-visibility:hidden;
  box-shadow:0 6px 22px rgba(0,0,0,.5)}
.pwa-card-slot.ceremony .gx-fp-back::after{content:'';position:absolute;inset:0;
  background:conic-gradient(from 0deg,transparent,rgba(216,178,122,.32),transparent 42%);
  animation:gxHalo 3.4s linear infinite;pointer-events:none}
.pwa-card-slot.ceremony .gx-fp-front{transform:rotateY(180deg);
  box-shadow:0 6px 22px rgba(0,0,0,.5),inset 0 0 0 1px rgba(216,178,122,.55),0 0 18px rgba(216,178,122,.2)}
.pwa-card-slot.ceremony .gx-fp-front img.rev{transform:rotate(180deg)}
.pwa-cross .pwa-card-slot.ceremony .gx-flipper{width:100%;height:auto;aspect-ratio:2/3}
@keyframes gxHalo{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){
  .pwa-card-slot.ceremony .gx-flipper{transition:none}
  .pwa-card-slot.ceremony .gx-fp-back::after{animation:none}
  .pwa-reading .it{animation:none}
}

/* 十字阵型（手机版：4 列自适应，永不横向溢出）
   传统布局：1 现状居中 / 2 挑战横跨其上 / 3 根基在下 / 4 过去在左 / 5 可能在 上 / 6 近前在右 / 7-10 权杖柱在右 */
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
/* 中心格叠了两张牌：现状的说明移到牌面上方，挑战的说明留在下方并加实底衬垫，两者不再重叠 */
.pwa-cross .pwa-card-slot:nth-child(1){display:flex;flex-direction:column-reverse}
.pwa-cross .pwa-card-slot:nth-child(1) .cap{margin:0 0 6px}
.pwa-cross .pwa-card-slot:nth-child(2) .cap{margin-top:-18px;position:relative;z-index:3;background:rgba(11,23,48,.92);border-radius:6px;padding:3px 2px}

/* 牌库 */
.pwa-filter{display:flex;flex-wrap:wrap;gap:0;margin:0 0 12px}
.pwa-deck{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.pwa-deck .pwa-card-slot{width:auto}
.pwa-deck .pwa-card-slot .gx-card-face,
.pwa-deck .pwa-card-slot .gx-face-svg{width:100%;height:auto;aspect-ratio:2/3}
.pwa-deck .pwa-card-slot .gx-face-img{width:100%;height:auto;aspect-ratio:2/3}
.pwa-detail{position:fixed;inset:0;z-index:20;background:rgba(7,15,34,.94);
  display:flex;align-items:center;justify-content:center;padding:18px}
.pwa-detail-in{width:100%;max-width:380px;max-height:100%;overflow-y:auto;
  border:1px solid #2A4470;border-radius:14px;background:#0B1730;padding:18px}
.pwa-detail-in .pwa-card-slot{width:150px;margin:0 auto 12px}
.pwa-detail-in .pwa-card-slot .gx-card-face,
.pwa-detail-in .pwa-card-slot .gx-face-svg{width:150px;height:225px}
.pwa-detail-in .pwa-card-slot .gx-face-img{width:150px;height:225px}

/* 记录 */
.pwa-rec{display:flex;align-items:center;gap:11px;border:1px solid #20365B;border-radius:11px;
  background:#122145;padding:11px 12px;margin:0 0 8px;cursor:pointer;text-align:left;width:100%;
  font-family:inherit;color:inherit}
.pwa-rec .tx{flex:1 1 auto;min-width:0}
.pwa-rec .tx b{display:block;font-size:13px;color:#EAF1FB;font-weight:500;margin:0 0 3px;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pwa-rec .tx span{font-size:11px;color:#7A8EAC;font-family:ui-monospace,Menlo,Consolas,monospace}
.pwa-rec .tag{flex:0 0 auto;font-size:10.5px;border:1px solid #2A4470;border-radius:999px;
  padding:2px 8px;color:#9FB2D0}
.pwa-disc{font-size:11px;color:#7A8EAC;line-height:1.75;border-top:1px solid #20365B;
  padding-top:10px;margin:14px 0 0}
.pwa-kv{display:flex;justify-content:space-between;gap:10px;font-size:12px;padding:5px 0;
  border-bottom:1px dashed rgba(32,54,91,.8)}
.pwa-kv span{color:#9FB2D0;flex:0 0 auto}
.pwa-kv b{color:#EAF1FB;font-weight:400;text-align:right;word-break:break-all}
`;

/* ───────────────────────── B 沉浸牌桌布局叠加层 ───────────────────────── */
export const LAYOUT_B = `
/* ══ B 沉浸牌桌 · 布局叠加层（靠后注入覆盖；只用 .layout-b 作用域，不动既有动画/引擎） ══ */
.layout-b .pwa-title{font-size:17px;letter-spacing:.18em;color:#E8C979;text-shadow:0 0 18px rgba(232,201,121,.26)}
.layout-b .pwa-sub{letter-spacing:.1em;color:#9FB2D0}
/* 牌桌容器：径向金晕 + 深渐变 + 大圆角 */
.layout-b .pwa-table{position:relative;overflow:hidden;border:1px solid #2A4470;border-radius:16px;
  background:radial-gradient(circle at 50% 30%,rgba(232,201,121,.17),transparent 62%),linear-gradient(160deg,#101F3D,#0A1428);
  padding:18px 12px 14px;text-align:center;margin-bottom:12px}
.layout-b .pwa-table .pwa-card-t{font-size:13px;color:#E8C979;letter-spacing:.2em;margin-bottom:12px}
/* 金色光环：伪元素造景，无需新增 DOM 节点 */
.layout-b .pwa-stage{position:relative;display:block}
.layout-b .pwa-stage::after{content:'';position:absolute;left:50%;top:50%;width:212px;height:212px;
  transform:translate(-50%,-50%);border-radius:50%;border:1px solid rgba(232,201,121,.3);
  box-shadow:0 0 42px rgba(232,201,121,.12),inset 0 0 30px rgba(232,201,121,.09);pointer-events:none}
.layout-b .pwa-stage .gx-card-face,.layout-b .pwa-stage .gx-flipper{position:relative;z-index:2}
/* 牌名大字 */
.layout-b .pwa-stage .cap b{font-size:15px;letter-spacing:.14em;color:#EAF1FB}
/* 解读区 sheet 化（只改颜色/边框/间距，保留 pwaReadingIn 入场动画） */
.layout-b .pwa-reading{border-top:1px solid #2A4470;padding-top:12px;margin-top:2px}
.layout-b .pwa-reading .it{border:0;border-left:2px solid #5B5030;border-radius:0;
  background:linear-gradient(90deg,rgba(232,201,121,.07),transparent);margin-bottom:8px;padding-left:14px}
.layout-b .pwa-reading .it::before{color:#E8C979;opacity:.85}
.layout-b .pwa-reading .it:first-child{border-left:3px solid #E8C979;
  background:linear-gradient(90deg,rgba(232,201,121,.14),transparent)}
/* 主按钮鎏金 */
.layout-b .pwa-btn.primary{background:#E8C979;color:#0B1730;border-color:#E8C979;font-weight:600}
/* 牌库 4 列 */
.layout-b .pwa-deck{grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}
/* 记录行金调 */
.layout-b .pwa-rec{background:linear-gradient(90deg,#101F3D,#122145);border-radius:10px}
.layout-b .pwa-rec .tag{border-color:#5B5030;color:#E8C979}
/* 底栏 / chip 选中金 */
.layout-b .pwa-tab.on{color:#E8C979}
.layout-b .pwa-tab.on .ic{text-shadow:0 0 10px rgba(232,201,121,.5)}
.layout-b .pwa-chip.on{border-color:#E8C979;color:#F5E1A8;background:rgba(232,201,121,.14)}
`;


/* ───────────────────────── APP 规范层（B 沉浸规范版 · 最后注入） ─────────────────────────
   依 UI 设计师逐行审查补齐移动端 APP 规范。全部以 .layout-b 作用域覆盖 LAYOUT_B，
   不写 :root/body 配色、不改引擎/存档/牌面/翻牌动画。                              */
export const APP_SPEC = `
/* 全宽 + 四边安全区（不写死 520px 网页盒子） */
html,body{overscroll-behavior-y:contain;-webkit-text-size-adjust:100%}
.layout-b.pwa-root{
  --safe-t:env(safe-area-inset-top,0px); --safe-b:env(safe-area-inset-bottom,0px);
  --safe-l:env(safe-area-inset-left,0px); --safe-r:env(safe-area-inset-right,0px);
  width:100%;max-width:none;margin:0;
  height:100dvh;min-height:100dvh;
  padding-left:var(--safe-l);padding-right:var(--safe-r);padding-top:var(--safe-t)}
.layout-b .pwa-main{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;
  -webkit-overflow-scrolling:touch;padding:16px 14px 20px}
/* 底部 tab bar：48px 触摸 + 选中指示条 + 按压态，只吃一次底部安全区 */
.layout-b .pwa-nav{flex:0 0 auto;display:grid;grid-template-columns:repeat(6,1fr);gap:2px;
  min-height:calc(56px + var(--safe-b));padding:4px 6px calc(4px + var(--safe-b));
  border-top:1px solid #34507A;background:rgba(11,23,48,.98)}
.layout-b .pwa-tab{min-height:48px;justify-content:center;gap:2px;padding:4px 2px;
  font-size:12px;line-height:1.2;border-radius:12px;position:relative;color:#A9BAD4}
.layout-b .pwa-tab .ic{font-size:18px}
.layout-b .pwa-tab.on::after{content:'';position:absolute;left:50%;bottom:2px;
  transform:translateX(-50%);width:20px;height:3px;border-radius:2px;background:#E8C979}
.layout-b .pwa-tab:active{background:rgba(232,201,121,.12)}
.layout-b :is(.pwa-tab,.pwa-btn,.pwa-chip,.pwa-rec,.gx-arc-btn):focus-visible{
  outline:2px solid #E8C979;outline-offset:2px}
@media(min-width:720px){.layout-b.pwa-root{max-width:520px;margin:0 auto;box-shadow:0 0 0 1px #20365B}}
/* 字号：标题 22 / 正文 14 / 辅助 12 / 输入保持 16（防 iOS 自动缩放） */
.layout-b .pwa-title{font-size:22px;line-height:1.3;letter-spacing:.06em}
.layout-b .pwa-sub,.layout-b .pwa-hint{font-size:13px;line-height:1.6;color:#A9BAD4}
.layout-b .pwa-card-t{font-size:14px}
.layout-b .pwa-field > label{font-size:13px;color:#A9BAD4}
.layout-b .pwa-meta,.layout-b .pwa-rec .tx span,.layout-b .pwa-rec .tag,
.layout-b .pwa-disc,.layout-b .pwa-reading .it .b{font-size:12px;color:#A9BAD4}
.layout-b .pwa-kv{font-size:14px;min-height:48px}
.layout-b .pwa-kit-meta i{font-size:11px;color:#A9BAD4}
/* 触摸目标：按钮/筛选/记录行 ≥44px，开关 24px 且整行可点 */
.layout-b .pwa-btn,.layout-b .pwa-chip,.layout-b .pwa-rec,.layout-b .pwa-install button{
  min-height:44px;padding-top:10px;padding-bottom:10px;font-size:14px;line-height:1.2}
.layout-b .pwa-chip{display:inline-flex;align-items:center;justify-content:center;
  padding-left:14px;padding-right:14px}
.layout-b .pwa-kv.has-switch{min-height:56px}
.layout-b input[type=checkbox]{width:24px;height:24px;accent-color:#E8C979}
.layout-b .pwa-card-slot.tap{min-width:96px;min-height:144px}
.layout-b .pwa-install{padding:10px 12px}
/* 牌库回 2 列（≥400px 才 3 列），筛选条吸顶 */
.layout-b .pwa-deck{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
@media(min-width:400px){.layout-b .pwa-deck{grid-template-columns:repeat(3,minmax(0,1fr))}}
.layout-b .pwa-filter{position:sticky;top:0;z-index:3;background:#0B1730;
  padding:6px 0;margin:-6px 0 10px}
/* 详情改底部 sheet：吃安全区、圆角只在上边、底部手势条留白 */
.layout-b .pwa-detail{inset:var(--safe-t) 0 var(--safe-b) 0;padding:14px;align-items:flex-end}
.layout-b .pwa-detail-in{max-height:100%;width:100%;max-width:480px;
  border-radius:18px 18px 0 0;padding:18px 16px calc(18px + var(--safe-b));overflow-y:auto}
.layout-b .pwa-detail::after{content:'';position:sticky;bottom:0;display:block;
  width:44px;height:4px;border-radius:2px;background:rgba(234,241,251,.4);margin:0 auto 8px}
/* 记录页工具条吸底，主操作不被长列表压走 */
.layout-b .pwa-row.sticky-tools{position:sticky;bottom:0;z-index:2;
  background:#0B1730;padding:8px 0;margin-top:8px}
/* 今日牌光环自适应，避免 320px 屏挤压 */
.layout-b .pwa-stage::after{width:min(196px,70vw);height:auto;aspect-ratio:1}
.layout-b .pwa-stage .gx-card-face,.layout-b .pwa-stage .gx-flipper{max-width:min(150px,45vw)}
`;

/* ───────────────────────── A 仪式台 · 占卜页牌阵精修（最后注入） ─────────────────────────
   用户选定 A 方向：三张牌阵加大牌位 + 步骤圆点鎏金连接线；单张指引居中金晕。
   只作用于 .pwa-spread（占卜页新容器），十字阵 .pwa-cross / 今日页 / 牌库完全不动。 */
export const SPREAD_A = `
.pwa-spread{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}
/* 三张牌阵：步骤圆点骑在鎏金连接线上，牌位加大到 118px */
.sp-three{position:relative}
.sp-three::before{content:'';position:absolute;left:10%;right:10%;top:10px;height:1px;
  background:linear-gradient(90deg,transparent,rgba(232,201,121,.42) 16%,rgba(232,201,121,.42) 84%,transparent);
  pointer-events:none}
.sp-three .sp-step{position:relative;width:118px;padding-top:12px}
.sp-three .sp-step .step{position:absolute;top:0;left:50%;transform:translateX(-50%);z-index:2;
  width:20px;height:20px;border-radius:50%;background:#1A2E58;border:1px solid #E8C979;
  color:#E8C979;font-size:11px;line-height:18px;text-align:center;
  font-family:ui-monospace,Menlo,Consolas,monospace}
.sp-three .pwa-card-slot{width:118px}
.sp-three .pwa-card-slot .gx-card-face{width:118px}
.sp-three .pwa-card-slot .gx-face-svg{width:118px;height:177px}
.sp-three .pwa-card-slot .gx-face-img{width:118px;height:177px}
.sp-three .pwa-card-slot.ceremony .gx-flipper{width:118px;height:177px}
/* 单张指引：居中 + 径向金晕 */
.sp-single{position:relative;justify-content:center;padding:16px 0 6px}
.sp-single::before{content:'';position:absolute;left:50%;top:calc(50% - 4px);width:210px;height:210px;
  transform:translate(-50%,-50%);border-radius:50%;pointer-events:none;
  background:radial-gradient(circle,rgba(232,201,121,.2),transparent 66%)}
.sp-single .pwa-card-slot{position:relative;z-index:1;width:140px}
.sp-single .pwa-card-slot .gx-card-face{width:140px}
.sp-single .pwa-card-slot .gx-face-svg{width:140px;height:210px}
.sp-single .pwa-card-slot .gx-face-img{width:140px;height:210px}
.sp-single .pwa-card-slot.ceremony .gx-flipper{width:140px;height:210px}
/* 窄屏（<360px）回退：牌位改流式，永不横向溢出 */
@media (max-width:359px){
  .sp-three .sp-step{width:31%}
  .sp-three .pwa-card-slot,.sp-three .pwa-card-slot .gx-card-face,
  .sp-single .pwa-card-slot,.sp-single .pwa-card-slot .gx-card-face{width:100%}
  .sp-three .pwa-card-slot .gx-face-svg,.sp-three .pwa-card-slot .gx-face-img,
  .sp-single .pwa-card-slot .gx-face-svg,.sp-single .pwa-card-slot .gx-face-img{width:100%;height:auto;aspect-ratio:2/3}
  .sp-three .pwa-card-slot.ceremony .gx-flipper,.sp-single .pwa-card-slot.ceremony .gx-flipper{width:100%;height:auto;aspect-ratio:2/3}
}
@media (prefers-reduced-motion:reduce){.sp-single::before{display:none}}
`;

/* ───────────────────────── 手机适配打磨层（最后注入） ─────────────────────────
   逐页审查探针（320/360/390px）发现的两类真实问题，纯 CSS 修复：
   ① 牌库卡关键词行 11px < 12px 下限（78 张牌全中）——提到 12px；
   ② 设置页触摸目标不达标：pwa-switch 行高 38px、checkbox 24px、种子输入框 24px
      ——开关行 min-height 44px + checkbox 26px + input 高 44px（16px 字号防 iOS 缩放）。
   只覆盖布局问题，不动组件逻辑/hook/动画。 */
export const MOBILE_POLISH = `
/* 牌库与所有卡位的关键词行：11px → 12px（辅助文字下限） */
.pwa-card-slot .cap span{font-size:12px}
/* 设置页开关行：整行可点 ≥44px，checkbox 加大到 26px，点按区贴合行高 */
.pwa-switch{min-height:44px;padding:6px 0}
.layout-b .pwa-switch input,.pwa-switch input{width:26px;height:26px}
/* 种子输入框：高 44px、字号 16px（防 iOS 聚焦自动放大） */
.pwa-input{min-height:44px;font-size:16px}
`;

/* ───────────────────────── 视觉A · 星夜鎏金 · 分享卡 + 复用仪式步骤 + 可信卡 ─────────────────────────
   追加在 MOBILE_POLISH 之后注入（不覆盖既有移动端打磨）。
   仅用已有 token / 既有金 #E8C979 · #F5E1A8；无新色值、无医疗/预测承诺。 */
export const CEREMONY_SHARE_CSS = `
/* 战略A 可信卡：鎏金小标 + 左金线，沿用 .pwa-card 骨架 */
.pwa-trust-card{border-left:2px solid #E8C979}
.pwa-trust-card .pwa-card-t{color:#E8C979}
/* 分享触发按钮：吸底悬浮 ≥44px */
.share-fab{position:fixed;right:14px;bottom:calc(74px + env(safe-area-inset-bottom,0px));z-index:8;
  min-height:44px;padding:10px 16px;border:1px solid #E8C979;border-radius:999px;
  background:rgba(11,23,48,.96);color:#E8C979;font:inherit;font-size:14px;letter-spacing:.06em;
  cursor:pointer;box-shadow:0 0 16px rgba(232,201,121,.2)}
/* 分享遮罩 + 卡片：深蓝鎏金高定 */
.share-mask{position:fixed;inset:0;z-index:30;background:rgba(7,15,34,.94);
  display:flex;align-items:center;justify-content:center;padding:18px}
.share-card{position:relative;width:100%;max-width:360px;max-height:100%;overflow-y:auto;
  border:1px solid #E8C979;border-radius:16px;padding:22px 20px 18px;
  background:radial-gradient(circle at 50% 22%,rgba(232,201,121,.16),transparent 60%),linear-gradient(160deg,#122145,#0B1730 70%);
  box-shadow:0 0 34px rgba(232,201,121,.14),inset 0 0 0 1px rgba(245,225,168,.18);
  color:#EAF1FB;font-family:var(--dsw-alias-font-family,Georgia,"Songti SC","STSong",serif)}
.share-card .share-wordmark{font-size:20px;letter-spacing:.24em;color:#F5E1A8;text-align:center;
  text-shadow:0 0 18px rgba(232,201,121,.3)}
.share-card .share-rule{height:1px;margin:12px 0 16px;
  background:linear-gradient(90deg,transparent,rgba(232,201,121,.55),transparent)}
.share-card .share-card-name{font-size:20px;letter-spacing:.1em;color:#EAF1FB;text-align:center}
.share-card .share-arcana{font-size:12px;color:#E8C979;text-align:center;letter-spacing:.14em;margin-top:5px}
.share-card .share-meta{margin-top:16px;display:flex;justify-content:space-between;gap:10px;
  font-size:12px;color:#9FB2D0;border-bottom:1px dashed #2A4470;padding-bottom:10px}
.share-card .share-line{margin-top:12px;font-size:13px;line-height:1.8;color:#C6D4EA}
.share-card .share-hash{margin-top:12px;font-size:12px;color:#7A8EAC;
  font-family:var(--dsw-alias-font-mono,ui-monospace,Menlo,Consolas,monospace);word-break:break-all}
.share-card .share-disc{margin-top:16px;padding-top:10px;border-top:1px solid #2A4470;
  font-size:12px;line-height:1.7;color:#9FB2D0}
/* 固定免责角标：不随卡片内容滚动 */
.share-card .share-badge{position:sticky;bottom:0;display:block;margin-top:12px;
  font-size:12px;line-height:1.5;color:#E8C979;letter-spacing:.04em}
.share-actions{display:flex;gap:10px;margin-top:14px}
.share-actions .pwa-btn{flex:1 1 0}
/* 复用仪式步骤：①②③ 鎏金连线，沿用 SPREAD_A 的 .sp-three 视觉语言。
   DivineTab 后续可把自己的 .sp-step/.step 换成本组件；此处纯新增，不改占卜页。 */
.cer-steps{position:relative;display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.cer-steps::before{content:'';position:absolute;left:10%;right:10%;top:10px;height:1px;
  background:linear-gradient(90deg,transparent,rgba(232,201,121,.42) 16%,rgba(232,201,121,.42) 84%,transparent);
  pointer-events:none}
.cer-steps .cer-step{position:relative;width:96px;padding-top:12px}
.cer-steps .cer-step .n{position:absolute;top:0;left:50%;transform:translateX(-50%);z-index:2;
  width:20px;height:20px;border-radius:50%;background:#1A2E58;border:1px solid #E8C979;
  color:#E8C979;font-size:12px;line-height:18px;text-align:center;
  font-family:var(--dsw-alias-font-mono,ui-monospace,Menlo,Consolas,monospace)}
.cer-steps .cer-step .t{font-size:12px;color:#9FB2D0;text-align:center;margin-top:5px}
@media (prefers-reduced-motion:reduce){
  .share-card,.share-fab{transition:none;animation:none}
}
`;

/* ───────────────────────── 方向B · 品牌字标同源 ─────────────────────────
   统一「中文大字标 + 英文小字标 + 一句话签名」三段结构；
   仅用既有金 #E8C979 / #F5E1A8 与 token，不新增色值、不写 :root/body。 */
export const BRAND_CSS = `
.brand-mark{text-align:center;font-family:var(--dsw-alias-font-family,Georgia,"Songti SC","STSong",serif)}
.brand-mark .brand-cn{font-size:26px;letter-spacing:.34em;text-indent:.34em;line-height:1.15;color:#F5E1A8}
.brand-mark .brand-en{font-size:12px;letter-spacing:.32em;text-indent:.32em;color:#E8C979;margin-top:4px}
.brand-mark .brand-sig{font-size:12px;letter-spacing:.06em;color:#9FB2D0;margin-top:8px}
.brand-mark .brand-sig b{color:#E8C979;font-weight:400}
/* 分享卡内沿用原字标位置尺寸，包在 .brand-mark 里 */
.share-card .brand-mark .brand-cn{font-size:20px;letter-spacing:.24em;text-indent:.24em;
  text-shadow:0 0 18px rgba(232,201,121,.3)}
.share-card .brand-mark .brand-en{margin-top:3px}
.share-card .brand-mark .brand-sig{margin-top:6px;font-size:12px}
/* 紧凑模式：favicon/角标等小尺寸场景预留 */
.brand-mark-compact .brand-cn{font-size:16px}
.brand-mark-compact .brand-en{font-size:12px}
.brand-mark-compact .brand-sig{display:none}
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
export const LENS_OPTIONS = [
  { id: 'structure', label: '整体' },
  { id: 'positions', label: '位置' },
  { id: 'cards', label: '逐牌' },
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
