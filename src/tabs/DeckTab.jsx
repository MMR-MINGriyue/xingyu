import React, { useState, useMemo } from 'react';
import { DECK, KEYWORD_TAGS, lookupMeaning } from '../tarot-engine.js';
import { TAROT_ELEM_CN } from '../ui-tarot.js';
import { faceUrl } from '../faces.js';
import { h, CardSlot, cardTitle, useSheet, faceFallback } from '../shared.js';
import { SUIT_FILTERS } from '../theme.js';

/* ───────────────────────── 牌库 ───────────────────────── */
export default function DeckTab() {
  const [filter, setFilter] = useState('all');
  const [openId, setOpenId] = useState(null);
  const cards = useMemo(() => DECK.filter((c) => {
    if (filter === 'all') return true;
    if (filter === 'major') return c.category === 'major';
    return c.suit === filter;
  }), [filter]);

  const detail = openId ? lookupMeaning(openId) : null;
  /* 关闭语义统一在 useSheet 里：遮罩、Esc、关闭按钮、系统返回键走同一条路径 */
  const closeSheet = useSheet(openId, () => setOpenId(null));

  return h('div', null,
    h('h1', { className: 'pwa-title' }, '牌库'),
    h('p', { className: 'pwa-sub' }, `78 张 · 当前 ${cards.length} 张`),
    h('div', { className: 'pwa-filter' },
      SUIT_FILTERS.map((f) => h('button', {
        key: f.id, className: 'pwa-chip' + (filter === f.id ? ' on' : ''),
        onClick: () => setFilter(f.id),
      }, f.label))),
    h('div', { className: 'pwa-deck' },
      cards.map((c) => h(CardSlot, {
        key: c.id, cardId: c.id, reversed: false, faceUp: true, lazy: true,
        keywords: KEYWORD_TAGS[c.id], onClick: () => setOpenId(c.id),
      }))),
    openId ? h('div', { className: 'pwa-detail', role: 'dialog', 'aria-modal': 'true',
      'aria-label': '牌面详情', onClick: closeSheet },
      h('div', { className: 'pwa-detail-in', onClick: (e) => e.stopPropagation() },
        h('div', { className: 'pwa-card-slot' },
          h('div', { className: 'gx-card-face' },
            h('img', {
              src: faceUrl(openId), className: 'gx-face-img', alt: cardTitle(openId),
              decoding: 'async',
              /* 与牌库列表一致：图加载失败落 SVG 兜底，而不是留一块空白 */
              onError: (e) => faceFallback(e, openId, false),
            }))),
        h('div', { style: { textAlign: 'center', fontSize: '17px', color: '#EAF1FB', margin: '0 0 4px', letterSpacing: '.1em' } },
          cardTitle(openId)),
        detail ? h('div', null,
          h('div', { className: 'pwa-meta', style: { textAlign: 'center', margin: '0 0 12px' } },
            `${detail.category === 'major' ? '大阿卡那' : detail.category === 'court' ? '宫廷牌' : '数字牌'} · 元素 ${TAROT_ELEM_CN[detail.element] || detail.element} · 编号 ${detail.number}`),
          h('div', { className: 'pwa-kv' }, h('span', null, '关键词'), h('b', null, (detail.keywords || []).join(' · '))),
          h('div', { className: 'pwa-kv' }, h('span', null, '正位倾向'), h('b', null, detail.uprightTendencyId || '—')),
          h('div', { className: 'pwa-kv' }, h('span', null, '逆位倾向'), h('b', null, detail.reversedTendencyId || '—')),
          h('div', { className: 'pwa-kv' }, h('span', null, '出处'), h('b', null, detail.sourceRef || '—')),
        ) : null,
        h('button', { className: 'pwa-btn block', style: { marginTop: '14px' }, onClick: closeSheet }, '关闭'),
      ),
    ) : null,
    h('p', { className: 'pwa-hint' }, '78 张原创 AI 插画 · 星夜鎏金牌组'),
  );
}
