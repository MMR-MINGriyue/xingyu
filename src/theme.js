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
.pwa-nav{flex:0 0 auto;display:grid;grid-template-columns:repeat(5,1fr);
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

/* 解读条目（序号 + 首条总览突出，与 DSH 插件同口径） */
.pwa-reading{counter-reset:rd}
.pwa-reading .it{counter-increment:rd;position:relative;padding:11px 12px 11px 38px;
  border:1px solid #20365B;border-left:2px solid #6E9BD8;border-radius:10px;
  background:#122145;margin:0 0 8px}
.pwa-reading .it::before{content:counter(rd,decimal-leading-zero);position:absolute;
  left:12px;top:13px;font-size:11px;color:#DCE6F5;opacity:.6}
.pwa-reading .it:first-child{border-left:3px solid #EAF1FB;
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

/* ───────────────────────── 常量 ───────────────────────── */
export const TABS = [
  { id: 'today', ic: '☾', label: '今日' },
  { id: 'divine', ic: '✦', label: '占卜' },
  { id: 'deck', ic: '❖', label: '牌库' },
  { id: 'records', ic: '▤', label: '记录' },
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
