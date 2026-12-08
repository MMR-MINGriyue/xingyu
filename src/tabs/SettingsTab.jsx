import React from 'react';
import { faceUrl } from '../faces.js';
import { DISCLAIMER_TEXT } from '../corpus-tarot.js';
import { h, saveJson, LS_SETTINGS } from '../shared.js';

/* ───────────────────────── 设置 ───────────────────────── */
export default function SettingsTab({ settings, setSettings }) {
  const upd = (patch) => { const next = { ...settings, ...patch }; setSettings(next); saveJson(LS_SETTINGS, next); };
  return h('div', null,
    h('h1', { className: 'pwa-title' }, '设置'),
    h('p', { className: 'pwa-sub' }, '只影响本机显示与抽牌方式'),

    h('div', { className: 'pwa-card' },
      h('div', { className: 'pwa-card-t' }, '牌面'),
      h('div', { style: { display: 'flex', gap: '14px', alignItems: 'center' } },
        h('img', {
          src: faceUrl('major.17'), alt: '星夜鎏金牌面预览',
          style: { width: '96px', height: '144px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #5B82B8', display: 'block' },
        }),
        h('div', null,
          h('div', { style: { fontSize: '14px', color: '#EAF1FB', letterSpacing: '.06em' } }, '星夜鎏金'),
          h('p', { className: 'pwa-hint', style: { margin: '6px 0 0' } }, '78 张原创 AI 插画'),
        ),
      ),
    ),

    h('div', { className: 'pwa-card' },
      h('div', { className: 'pwa-card-t' }, '抽牌'),
      h('label', { className: 'pwa-switch' },
        h('input', { type: 'checkbox', checked: settings.allowReversed, onChange: (e) => upd({ allowReversed: e.target.checked }) }),
        '启用逆位'),
      h('p', { className: 'pwa-hint' }, '关闭时所有牌都是正位。'),
      h('label', { className: 'pwa-switch', style: { marginTop: '8px' } },
        h('input', { type: 'checkbox', checked: settings.useSeed, onChange: (e) => upd({ useSeed: e.target.checked }) }),
        '固定随机种子（可重放）'),
      settings.useSeed
        ? h('div', { className: 'pwa-field', style: { marginTop: '8px' } },
            h('label', null, '种子'),
            h('input', {
              className: 'pwa-input', value: settings.seed,
              placeholder: '例如：20240501',
              onChange: (e) => upd({ seed: e.target.value }),
            }),
            h('p', { className: 'pwa-hint' }, '同一组「问题 + 牌阵 + 种子」永远抽出同一组牌。'),
          )
        : null,
    ),

    h('div', { className: 'pwa-card' },
      h('div', { className: 'pwa-card-t' }, '关于'),
      h('div', { className: 'pwa-kv' }, h('span', null, '版本'), h('b', null, 'v3.0 · 塔罗专属')),
      h('div', { className: 'pwa-kv' }, h('span', null, '引擎'), h('b', null, 'guanxiang-tarot@0.1.0')),
      h('div', { className: 'pwa-kv' }, h('span', null, '随机'), h('b', null, 'splitmix64-v1')),
      h('div', { className: 'pwa-kv' }, h('span', null, '牌组'), h('b', null, 'RWS-1909 语义表')),
      h('div', { className: 'pwa-kv' }, h('span', null, '联网'), h('b', null, '全程不联网')),
      h('p', { className: 'pwa-disc' }, DISCLAIMER_TEXT),
    ),
  );
}
