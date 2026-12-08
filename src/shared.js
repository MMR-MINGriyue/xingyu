import React from 'react';
import { tarotFaceSvg, tarotCardBackSvg, tarotCardName } from './ui-tarot.js';
import { faceUrl } from './faces.js';

export const h = React.createElement;

export const LS_HISTORY = 'xingyu.pwa.tarot.history.v1';
export const LS_SETTINGS = 'xingyu.pwa.tarot.settings.v1';
export const LS_DAILY = 'xingyu.pwa.tarot.daily.v1';
export const TODAY = () => new Date().toISOString().slice(0, 10);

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

/* ───────────────────────── 牌面组件 ───────────────────────── */
/* 牌背状态绝不显示牌名（否则翻牌仪式等于剧透）；位置名不是秘密，始终显示 */
export function CardSlot({ cardId, reversed, faceUp, position, keywords, onClick, ceremony }) {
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
          h('img', { src: faceUrl('back'), className: 'gx-face-img', alt: '' }),
        ),
        /* 未翻开时正面整块 aria-hidden + 空 alt，避免无障碍树剧透牌名 */
        h('div', { className: 'gx-fp-face gx-fp-front', 'aria-hidden': faceUp ? undefined : true },
          h('img', {
            src: faceUrl(cardId),
            className: 'gx-face-img' + (reversed ? ' rev' : ''),
            alt: faceUp ? cardTitle(cardId) : '',
            onError: (e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentNode.appendChild(
                tarotFaceSvg(h, { cardId, orientation: reversed ? 'reversed' : 'upright' }),
              );
            },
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
            onError: (e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentNode.appendChild(
                tarotFaceSvg(h, { cardId, orientation: reversed ? 'reversed' : 'upright' }),
              );
            },
          }))
      : h('div', { className: 'gx-card-face' },
          h('img', { src: faceUrl('back'), className: 'gx-face-img' })),
    cap,
  );
}
