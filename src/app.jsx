import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import * as archive from './archive.js';

import { h, loadJson, LS_SETTINGS } from './shared.js';
import {
  TOKENS, SHELL, UI, ARCHIVE_CSS, TABS, tabFromHash, LAYOUT_B, APP_SPEC, SPREAD_A, MOBILE_POLISH, CEREMONY_SHARE_CSS, BRAND_CSS,
} from './theme.js';
import { BrandWordmark, BRAND_EN, BRAND_SIGNATURE } from './brand.jsx';
import { FACE_CSS } from './ui-tarot.js';
import { DISCLAIMER_TEXT, _internal as corpusInternal } from './corpus-tarot.js';
const cardName = corpusInternal.cardName;

import TodayTab from './tabs/TodayTab.jsx';
import DivineTab from './tabs/DivineTab.jsx';
import DeckTab from './tabs/DeckTab.jsx';
import RecordsTab from './tabs/RecordsTab.jsx';
import PartnerTab from './tabs/PartnerTab.jsx';
import SettingsTab from './tabs/SettingsTab.jsx';

/* App 外壳：路由 / settings / tick / nav。DECK_CSS 不再注入——AI 图不吃 CSS 变量。 */

/* ───────────────────────── 兜底组件 ───────────────────────── */
class ErrorBoundary extends React.Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  render() {
    if (!this.state.err) return this.props.children;
    return h('div', { className: 'pwa-root' },
      h('div', { className: 'pwa-crash' },
        h('h2', null, '出了点问题'),
        h('pre', null, String((this.state.err && this.state.err.message) || this.state.err)),
        h('p', null, '存档只存在本机，不会因为这次出错而丢失。'),
        h('button', { className: 'pwa-btn primary', onClick: () => location.reload() }, '重新载入'),
      ));
  }
}

function InstallBanner() {
  const [ev, setEv] = useState(null);
  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setEv(e); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);
  if (!ev) return null;
  return h('div', { className: 'pwa-install' },
    h('b', null, '把星谕装到主屏幕，离线可用'),
    h('button', { className: 'pwa-btn', onClick: async () => { ev.prompt(); await ev.userChoice; setEv(null); } }, '安装'),
    h('button', { className: 'pwa-btn', onClick: () => setEv(null) }, '稍后'),
  );
}

/* ───────────────────────── 视觉A · 可复用仪式步骤组件 ─────────────────────────
   CeremonySteps({ steps })：steps = [{ label, n? }]，渲染 ①②③ 鎏金连线步骤。
   纯新增、不改 DivineTab；其内联 .sp-step 后续可换用本组件。
   通过 window.__xingyuCeremonySteps 暴露给未来调用方。 */
function CeremonySteps({ steps = [] }) {
  return h('div', { className: 'cer-steps' },
    steps.map((s, i) => h('div', { key: i, className: 'cer-step' },
      h('span', { className: 'n' }, s.n != null ? String(s.n) : String(i + 1)),
      h('div', { className: 't' }, s.label),
    )),
  );
}
if (typeof window !== 'undefined') window.__xingyuCeremonySteps = CeremonySteps;

/* ───────────────────────── 视觉A · 星谕分享卡（DOM + 复制文案，无 canvas） ─────────────────────────
   ShareCard({ entry, onClose })：entry 为 archive 记录（可为空→占位）。
   免责声明角标固定显示；复制文案随卡内容一起带走 DISCLAIMER_TEXT。 */
function shareCaption(entry) {
  const d = entry || {};
  const data = d.chartData || {};
  const positions = Array.isArray(data.positions) ? data.positions : [];
  const cards = positions.map((p) => cardName(p.cardId) + (p.orientation === 'reversed' ? '（逆）' : '')).join(' · ') || '待抽牌';
  const spreadId = (d.input && d.input.spreadId) || '';
  const spreadName = ({ single: '单张指引', 'three-card': '三张牌阵', 'celtic-cross': '凯尔特十字' })[spreadId] || spreadId || '星谕';
  const date = (d.createdAt || '').slice(0, 10) || '';
  const line = (d.reading && Array.isArray(d.reading.items) && d.reading.items[0] && d.reading.items[0].text)
    || (d.title || '一次安静的自我反思，从一张牌开始。');
  return [
    '【星谕分享卡】',
    BRAND_EN + ' · ' + BRAND_SIGNATURE,
    '牌阵：' + spreadName,
    '牌面：' + cards,
    date ? '日期：' + date : '',
    '解读：' + line,
    d.chartHash ? '指纹：' + d.chartHash : '',
    DISCLAIMER_TEXT,
  ].filter(Boolean).join('\n');
}

function ShareCard({ entry, onClose }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const d = entry || {};
  const data = d.chartData || {};
  const positions = Array.isArray(data.positions) ? data.positions : [];
  const cards = positions.map((p) => cardName(p.cardId) + (p.orientation === 'reversed' ? '（逆）' : '')).join(' · ') || '待抽牌';
  const arcana = positions.length ? (positions[0].cardId.startsWith('major.') ? '大阿卡那' : '小阿卡那') : '—';
  const spreadId = (d.input && d.input.spreadId) || '';
  const spreadName = ({ single: '单张指引', 'three-card': '三张牌阵', 'celtic-cross': '凯尔特十字' })[spreadId] || spreadId || '星谕';
  const date = (d.createdAt || '').slice(0, 10) || '—';
  const line = (d.reading && Array.isArray(d.reading.items) && d.reading.items[0] && d.reading.items[0].text)
    || (d.title || '一次安静的自我反思，从一张牌开始。');

  const copy = async () => {
    const text = shareCaption(entry);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch (_) { setCopied(false); }
  };

  return h('div', { className: 'share-mask', role: 'presentation', onClick: (e) => { if (e.target === e.currentTarget) onClose(); } },
    h('div', { className: 'share-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': '星谕分享卡' },
      h(BrandWordmark),
      h('div', { className: 'share-rule' }),
      h('div', { className: 'share-card-name' }, cards),
      h('div', { className: 'share-arcana' }, arcana + ' · ' + spreadName),
      h('div', { className: 'share-meta' },
        h('span', null, '日期 ' + date),
        h('span', null, BRAND_EN),
      ),
      h('p', { className: 'share-line' }, line),
      d.chartHash ? h('div', { className: 'share-hash' }, 'fp · ' + d.chartHash) : null,
      h('div', { className: 'share-disc' }, DISCLAIMER_TEXT),
      h('div', { className: 'share-badge' }, '✦ 星谕 · ' + DISCLAIMER_TEXT),
      h('div', { className: 'share-actions' },
        h('button', { className: 'pwa-btn primary', onClick: copy }, copied ? '已复制 ✓' : '复制文案'),
        h('button', { className: 'pwa-btn', onClick: onClose }, '关闭'),
      ),
    ),
  );
}

/* ───────────────────────── App ───────────────────────── */
const scrollMemo = {};   // 切 tab 保留滚动位置：只记不渲染，不动各页 hook
function App() {
  const [tab, setTab] = useState(tabFromHash);
  const [settings, setSettings] = useState(() => loadJson(LS_SETTINGS, { allowReversed: true, useSeed: false, seed: '', deck: 'starblue' }));
  const [tick, setTick] = useState(0);
  const mainRef = useRef(null);
  useLayoutEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = scrollMemo[tab] || 0;
  }, [tab]);

  useEffect(() => {
    const sync = () => setTab(tabFromHash());
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => { window.removeEventListener('popstate', sync); window.removeEventListener('hashchange', sync); };
  }, []);

  useEffect(() => archive.subscribe(() => setTick((v) => v + 1)), []);

  /* 视觉A：分享卡开关与数据。新增 hook 追加在原 hook 之后，原顺序不变。 */
  const [shareOpen, setShareOpen] = useState(false);
  const [shareEntry, setShareEntry] = useState(null);

  const go = (id) => { setTab(id); history.pushState(null, '', '#' + id); };
  const saveEntry = (e) => archive.saveEntry(e);
  /* 分享卡：取最新一条 tarot 存档，无则占位卡 */
  const openShare = () => {
    let latest = null;
    try { const list = archive.listEntries('tarot'); latest = list && list.length ? list[0] : null; } catch (_) { /* 存档不可用时用占位 */ }
    setShareEntry(latest);
    setShareOpen(true);
  };

  let body = null;
  if (tab === 'today') body = h(TodayTab, { settings, saveEntry, go });
  else if (tab === 'divine') body = h(DivineTab, { settings, saveEntry, go });
  else if (tab === 'deck') body = h(DeckTab, null);
  else if (tab === 'records') body = h(RecordsTab, { tick });
  else if (tab === 'partner') body = h(PartnerTab, null);
  else body = h(SettingsTab, { settings, setSettings });

  return h('div', { className: 'pwa-root layout-b' },
    h('style', null, TOKENS + FACE_CSS + ARCHIVE_CSS + UI + SHELL + LAYOUT_B + APP_SPEC + SPREAD_A + MOBILE_POLISH + CEREMONY_SHARE_CSS + BRAND_CSS),
    h('main', { className: 'pwa-main', key: tab, ref: mainRef, onScroll: (e) => { scrollMemo[tab] = e.currentTarget.scrollTop; } },
      h(InstallBanner, null),
      body,
    ),
    /* 视觉A：悬浮分享卡触发按钮（所有 tab 可见，≥44px 触摸目标） */
    h('button', { className: 'share-fab', onClick: openShare, 'aria-label': '打开星谕分享卡' }, '✦ 分享卡'),
    h('nav', { className: 'pwa-nav' },
      TABS.map((t) => h('button', {
        key: t.id, className: 'pwa-tab' + (tab === t.id ? ' on' : ''),
        onClick: () => go(t.id),
      }, h('span', { className: 'ic' }, t.ic), t.label)),
    ),
    shareOpen ? h(ShareCard, { entry: shareEntry, onClose: () => setShareOpen(false) }) : null,
  );
}

createRoot(document.getElementById('root')).render(h(ErrorBoundary, null, h(App, null)));

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
}
