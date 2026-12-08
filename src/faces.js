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

/**
 * 安全读取牌面清单：文件不存在 / 网络失败 / 非法 JSON 一律返回 null。
 * 浏览器只能异步取文件，故返回 Promise；不缓存结果，模块加载时无任何副作用。
 */
export async function readFaceManifest() {
  try {
    const res = await fetch('cards/manifest.json', { cache: 'force-cache' });
    if (!res || !res.ok) return null;
    const data = await res.json();
    return data && typeof data === 'object' ? data : null;
  } catch (_) {
    return null;
  }
}
