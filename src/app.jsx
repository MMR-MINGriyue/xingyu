import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import * as archive from './archive.js';

import { h, loadJson, LS_SETTINGS } from './shared.js';
import {
  TOKENS, SHELL, UI, ARCHIVE_CSS, TABS, tabFromHash,
} from './theme.js';
import { FACE_CSS } from './ui-tarot.js';

import TodayTab from './tabs/TodayTab.jsx';
import DivineTab from './tabs/DivineTab.jsx';
import DeckTab from './tabs/DeckTab.jsx';
import RecordsTab from './tabs/RecordsTab.jsx';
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
    h('button', { className: 'pwa-btn', style: { padding: '6px 11px', fontSize: '12px' }, onClick: async () => { ev.prompt(); await ev.userChoice; setEv(null); } }, '安装'),
    h('button', { className: 'pwa-btn', style: { padding: '6px 11px', fontSize: '12px' }, onClick: () => setEv(null) }, '稍后'),
  );
}

/* ───────────────────────── App ───────────────────────── */
function App() {
  const [tab, setTab] = useState(tabFromHash);
  const [settings, setSettings] = useState(() => loadJson(LS_SETTINGS, { allowReversed: true, useSeed: false, seed: '', deck: 'starblue' }));
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const sync = () => setTab(tabFromHash());
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => { window.removeEventListener('popstate', sync); window.removeEventListener('hashchange', sync); };
  }, []);

  useEffect(() => archive.subscribe(() => setTick((v) => v + 1)), []);

  const go = (id) => { setTab(id); history.pushState(null, '', '#' + id); };
  const saveEntry = (e) => archive.saveEntry(e);

  let body = null;
  if (tab === 'today') body = h(TodayTab, { settings, saveEntry, go });
  else if (tab === 'divine') body = h(DivineTab, { settings, saveEntry, go });
  else if (tab === 'deck') body = h(DeckTab, null);
  else if (tab === 'records') body = h(RecordsTab, { tick });
  else body = h(SettingsTab, { settings, setSettings });

  return h('div', { className: 'pwa-root' },
    h('style', null, TOKENS + FACE_CSS + ARCHIVE_CSS + UI + SHELL),
    h('main', { className: 'pwa-main', key: tab },
      h(InstallBanner, null),
      body,
    ),
    h('nav', { className: 'pwa-nav' },
      TABS.map((t) => h('button', {
        key: t.id, className: 'pwa-tab' + (tab === t.id ? ' on' : ''),
        onClick: () => go(t.id),
      }, h('span', { className: 'ic' }, t.ic), t.label)),
    ),
  );
}

createRoot(document.getElementById('root')).render(h(ErrorBoundary, null, h(App, null)));

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
}
