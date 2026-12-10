import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import * as archive from './archive.js';

import { h, loadJson, LS_SETTINGS } from './shared.js';
import { APP_CSS, TABS, tabFromHash } from './theme.js';
import { BrandWordmark, BRAND_EN, BRAND_SIGNATURE } from './brand.jsx';
import { DISCLAIMER_TEXT, _internal as corpusInternal } from './corpus-tarot.js';
const cardName = corpusInternal.cardName;

import TodayTab from './tabs/TodayTab.jsx';
import DivineTab from './tabs/DivineTab.jsx';
import DeckTab from './tabs/DeckTab.jsx';
import RecordsTab from './tabs/RecordsTab.jsx';
import PartnerTab from './tabs/PartnerTab.jsx';
import SettingsTab from './tabs/SettingsTab.jsx';

/* App 外壳：路由 / settings / tick / nav。
   样式只有一条注入：theme.js 的单一 APP_CSS（原 13 段模板字符串已收敛合并，
   每个选择器只留一条规则，优先级不再依赖拼接顺序）。
   AI 牌面是位图不吃 CSS 变量，卡组皮肤变量已全部移除。 */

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

/* ───────────────────────── 视觉A · 星谕分享卡（DOM + 复制文案，无 canvas） ─────────────────────────
   ShareCard({ entry, onClose })：entry 为 archive 记录（可为空→占位）。
   免责声明角标固定显示；复制文案随卡内容一起带走 DISCLAIMER_TEXT。 */
/* 分享文案取「第一张牌」那一条（牌阵概览太长、统计条无画面感）；旧存档回退到第一条 */
function shareLine(d) {
  const items = d.reading && Array.isArray(d.reading.items) ? d.reading.items.filter((it) => it && typeof it.text === 'string') : [];
  const firstCard = items.find((it) => typeof it.id === 'string' && it.id.indexOf('tarot.position.') === 0) || items[0];
  return (firstCard && firstCard.text) || (d.title || '一次安静的自我反思，从一张牌开始。');
}

function shareCaption(entry) {
  const d = entry || {};
  const data = d.chartData || {};
  const positions = Array.isArray(data.positions) ? data.positions : [];
  const cards = positions.map((p) => cardName(p.cardId) + (p.orientation === 'reversed' ? '（逆）' : '')).join(' · ') || '待抽牌';
  const spreadId = (d.input && d.input.spreadId) || '';
  const spreadName = ({ single: '单张指引', 'three-card': '三张牌阵', 'celtic-cross': '凯尔特十字' })[spreadId] || spreadId || '星谕';
  const date = (d.createdAt || '').slice(0, 10) || '';
  const line = shareLine(d);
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
  const line = shareLine(d);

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
      d.chartHash ? h('div', { className: 'share-hash' }, '指纹 · ' + d.chartHash) : null,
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
  const [settings, setSettings] = useState(() => loadJson(LS_SETTINGS, { allowReversed: true, useSeed: false, seed: '' }));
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

  /* archive.subscribe() 返回解绑函数，箭头体直接返回它，React 把它当 cleanup 用（卸载时解绑） */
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
    h('style', null, APP_CSS),
    h('header', { className: 'app-bar' }, h(BrandWordmark, null)),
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
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((e) => {
      /* 注册失败不再静默：离线能力不可用时至少在控制台留下原因 */
      console.warn('[星谕] Service Worker 注册失败，离线模式不可用：', e && e.message ? e.message : e);
    });
  });
  /* SW 预缓存有个别牌面缺失时会 postMessage 过来，不能再吞掉 */
  navigator.serviceWorker.addEventListener('message', (ev) => {
    const d = ev && ev.data;
    if (d && d.type === 'precache-incomplete') {
      window.__xingyuPrecacheMissing = d.missing;
      console.warn('[星谕] 离线预缓存不完整，缺失 ' + d.missing.length + ' 张牌面：', d.missing);
    }
  });
}
