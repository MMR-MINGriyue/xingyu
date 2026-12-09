import React from 'react';
import { h } from './shared.js';

/* ───────────────────────── 品牌字标同源（方向 B） ─────────────────────────
   统一「中文大字标 + 英文小字标 + 一句话签名」三段结构，供分享卡 / 设置页复用。
   纯展示组件：不联网、不读存档、不碰内核；签名中的免责词与 DISCLAIMER 口径一致。
   东线玄玑可用同一组件换 BRAND_CN/BRAND_EN/BRAND_SIG 常量实现同源。 */
export const BRAND_CN = '星谕';
export const BRAND_EN = 'STAR ORACLE';
export const BRAND_SIG_PARTS = ['离线', '确定性', '文化研习'];
export const BRAND_SIGNATURE = BRAND_SIG_PARTS.join(' · ');

export function BrandWordmark({ className = '', compact = false }) {
  const cls = 'brand-mark' + (compact ? ' brand-mark-compact' : '') + (className ? ' ' + className : '');
  return h('div', { className: cls },
    h('div', { className: 'brand-cn' }, BRAND_CN),
    h('div', { className: 'brand-en' }, BRAND_EN),
    h('div', { className: 'brand-sig' },
      BRAND_SIG_PARTS[0], ' · ', BRAND_SIG_PARTS[1], ' · ', h('b', null, BRAND_SIG_PARTS[2])),
  );
}
