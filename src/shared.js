import React, { useState, useEffect, useRef, useCallback } from 'react';
import { tarotFaceSvg, tarotCardName } from './ui-tarot.js';
import { faceUrl } from './faces.js';

export const h = React.createElement;

export const LS_HISTORY = 'xingyu.pwa.tarot.history.v1';
export const LS_SETTINGS = 'xingyu.pwa.tarot.settings.v1';
export const LS_DAILY = 'xingyu.pwa.tarot.daily.v1';
/* 日期口径统一为「本机本地日期」：streakOf() 与 RecordsTab 的 dateKey() 都用本地年月日，
   若这里用 UTC，东八区 00:00–08:00 抽的牌会记到昨天 key，连续天数显示 0、7 日回看看不到。 */
export const TODAY = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export function loadJson(key, fallback) {
  try { const s = localStorage.getItem(key); return s ? { ...fallback, ...JSON.parse(s) } : fallback; }
  catch (_) { return fallback; }
}
export function saveJson(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* 隐私模式等：静默降级 */ }
}
export function fmtTime(iso) {
  try {
    const d = new Date(iso);
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  } catch (_) { return iso; }
}
export function cardTitle(cardId) { return tarotCardName(cardId); }

/** 从今天往前数连续有记录的天数；今天没记录则从昨天算起。 */
export function streakOf(history) {
  if (!history || typeof history !== 'object') return 0;
  const base = new Date();
  let n = 0;
  // 今天没有则把起点退到昨天，避免「每天第一次抽牌前」就断签
  if (!history[TODAY()]) base.setDate(base.getDate() - 1);
  for (;;) {
    const key = `${base.getFullYear()}-${String(base.getMonth() + 1).padStart(2, '0')}-${String(base.getDate()).padStart(2, '0')}`;
    if (!history[key]) break;
    n += 1;
    base.setDate(base.getDate() - 1);
  }
  return n;
}

/* ───────────────────────── 弹层（详情页）关闭语义 ─────────────────────────
   打开时 pushState({sheet})，让 Android 系统返回键优先关弹层而不是退出应用；
   关闭必须走 close()：若历史栈里有我们压入的 sheet 就 history.back()（由 popstate 收尾），
   否则直接回调。遮罩点击、Esc、关闭按钮、删除后关闭全部走同一条路径——
   过去各页遮罩直接 setOpenId(null)，历史栈里残留一条记录，用户再按返回键会多退一次。 */
export function useSheet(openId, onClose) {
  const cb = useRef(onClose);
  cb.current = onClose;
  const isOpen = useRef(false);
  isOpen.current = !!openId;
  const close = useCallback(() => {
    if (history.state && history.state.sheet) history.back();
    else cb.current();
  }, []);
  useEffect(() => {
    if (!openId) return undefined;
    /* 已在弹层里换开另一条时不重复压栈 */
    if (!(history.state && history.state.sheet)) history.pushState({ sheet: openId }, '');
    const onPop = () => cb.current();
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('popstate', onPop);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('keydown', onKey);
    };
  }, [openId, close]);
  /* 组件带着弹层卸载（切 tab）时，把压入的历史记录弹掉，否则用户要按两次返回键 */
  useEffect(() => () => {
    if (isOpen.current && history.state && history.state.sheet) history.back();
  }, []);
  return close;
}

/* ───────────────────────── 牌面组件 ───────────────────────── */
/* 牌背状态绝不显示牌名（否则翻牌仪式等于剧透）；位置名不是秘密，始终显示 */
/* 牌面图加载失败时原地换成程序化 SVG 兜底（原图隐藏）。
   注意：这段是 DOM 直改，只在 onError 里执行一次，不参与 React 渲染；
   图片被替换后 React 不再重渲染该子树（CardSlot 的 props 变化才会重渲染）。 */
export function faceFallback(e, cardId, reversed) {
  const img = e.currentTarget;
  if (!img || img.dataset.fallback === '1') return;
  img.dataset.fallback = '1';
  img.style.display = 'none';
  if (img.parentNode) {
    img.parentNode.appendChild(tarotFaceSvg(h, { cardId, orientation: reversed ? 'reversed' : 'upright' }));
  }
}

export function CardSlot({ cardId, reversed, faceUp, position, keywords, onClick, ceremony, lazy }) {
  const cls = 'pwa-card-slot'
    + (reversed && faceUp ? ' rev' : '')
    + (onClick ? ' tap' : '')
    + (ceremony ? ' ceremony' : '');
  const cap = h('div', { className: 'cap' },
    position ? h('i', null, position) : null,
    faceUp
      ? h('b', null, cardTitle(cardId) + (reversed ? '（逆位）' : ''))
      : h('b', { className: 'masked' }, '未翻开'),
    faceUp && keywords && keywords.length
      ? h('span', null, keywords.slice(0, 2).join(' · '))
      : null,
  );
  /* 占卜流程：双面 3D 结构。faceUp 切换时由 CSS transition 真实翻转，
     牌背常驻星尘光环，翻开瞬间牌面鎏金描边+光晕。其它 tab 不传 ceremony，行为不变。 */
  if (ceremony) {
    return h('div', { className: cls, onClick: onClick || undefined },
      h('div', { className: 'gx-flipper' + (faceUp ? ' up' : '') },
        h('div', { className: 'gx-fp-face gx-fp-back' },
          h('img', { src: faceUrl('back'), className: 'gx-face-img', alt: '', decoding: 'async' }),
        ),
        /* 未翻开时正面整块 aria-hidden + 空 alt，避免无障碍树剧透牌名 */
        h('div', { className: 'gx-fp-face gx-fp-front', 'aria-hidden': faceUp ? undefined : true },
          h('img', {
            src: faceUrl(cardId),
            className: 'gx-face-img' + (reversed ? ' rev' : ''),
            alt: faceUp ? cardTitle(cardId) : '',
            decoding: 'async',
            onError: (e) => faceFallback(e, cardId, reversed),
          }),
        ),
      ),
      cap,
    );
  }
  return h('div', { className: cls, onClick: onClick || undefined },
    faceUp
      ? h('div', { className: 'gx-card-face' },
          h('img', {
            src: faceUrl(cardId),
            className: 'gx-face-img',
            alt: cardTitle(cardId),
            /* lazy 只给牌库这类长列表用；占卜/今日的牌必须立刻加载，否则翻牌会闪 */
            loading: lazy ? 'lazy' : undefined,
            decoding: 'async',
            onError: (e) => faceFallback(e, cardId, reversed),
          }))
      : h('div', { className: 'gx-card-face' },
          h('img', { src: faceUrl('back'), className: 'gx-face-img', alt: '牌背', decoding: 'async' })),
    cap,
  );
}
