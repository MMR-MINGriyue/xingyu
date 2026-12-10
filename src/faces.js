/**
 * 星谕 · AI 牌面资源入口（xingyu-faces-v1）
 *
 * 纯函数、无副作用、不 import React：
 * 把 tarot-engine 规范牌 id 映射到预缓存 WebP 路径。
 * 资源由 cards/manifest.json 描述（78 张牌 + back），构建期注入 sw.js 预缓存列表。
 */

export const FACES_VERSION = 'xingyu-faces-v1';

/** 牌 id → WebP 相对路径（相对站点根，与 manifest.cards[*].file 一致）。 */
export function faceUrl(cardId) {
  return `cards/${cardId}.webp`;
}
