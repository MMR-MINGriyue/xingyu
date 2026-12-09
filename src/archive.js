/**
 * 观象 · 本地存档（纯 Client，localStorage）
 *
 * 纪律：
 *  - 只存用户主动存档的「盘面快照」：输入 + 盘面数据 + 解读 + 指纹；
 *  - 不联网、不外发、不参与任何 compute；与 art-config 一样 try/catch 包 localStorage，
 *    隐私模式 / 配额耗尽时安全降级，绝不抛错打断排盘；
 *  - id 与 createdAt 用的是用户行为时刻，不是确定性计算的一部分，不进任何 chartHash。
 */
// PWA 专属 key：宿主 DSH 里的观象/星谕插件用 'guanxiang.archive.v1'，
// 同一浏览器若同时访问两者，同名会互相覆盖存档；这里隔离命名空间。
export const ARCHIVE_KEY = 'xingyu.pwa.archive.v1';
export const MAX_ENTRIES = 30;

const listeners = new Set();

function emit() {
  for (const fn of [...listeners]) {
    try { fn(); } catch (_) { /* 单个订阅者失败不影响其它 */ }
  }
}

function ls() {
  try { return typeof localStorage !== 'undefined' ? localStorage : null; }
  catch (_) { return null; }
}

function makeId() {
  try {
    return 'gx-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  } catch (_) {
    return 'gx-' + Math.random().toString(36).slice(2);
  }
}

function normEntry(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = typeof raw.id === 'string' ? raw.id : '';
  if (!id) return null;
  return {
    id,
    art: typeof raw.art === 'string' ? raw.art : '',
    artLabel: typeof raw.artLabel === 'string' ? raw.artLabel : (raw.art || ''),
    title: typeof raw.title === 'string' ? raw.title : '',
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : '',
    input: raw.input && typeof raw.input === 'object' ? raw.input : {},
    chartData: raw.chartData != null ? raw.chartData : null,
    reading: raw.reading && typeof raw.reading === 'object' ? raw.reading : null,
    chartHash: typeof raw.chartHash === 'string' ? raw.chartHash : '',
    note: typeof raw.note === 'string' ? raw.note : '',
    microAction: typeof raw.microAction === 'string' ? raw.microAction : '',
    moodRating: Number.isInteger(raw.moodRating) && raw.moodRating >= 0 && raw.moodRating <= 5 ? raw.moodRating : 0,
    feedback: raw.feedback === 'useful' || raw.feedback === 'useless' ? raw.feedback : null,
  };
}

/** 全部存档（新→旧），可按 art 过滤；坏数据整条跳过 */
export function listEntries(filterArt) {
  const store = ls();
  if (!store) return [];
  let arr;
  try { arr = JSON.parse(store.getItem(ARCHIVE_KEY) || '[]'); }
  catch (_) { return []; }
  if (!Array.isArray(arr)) return [];
  const out = [];
  for (const raw of arr) {
    const e = normEntry(raw);
    if (e && (!filterArt || e.art === filterArt)) out.push(e);
  }
  out.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  return out;
}

function persist(arr) {
  const store = ls();
  if (!store) return false;
  try {
    store.setItem(ARCHIVE_KEY, JSON.stringify(arr));
    emit();
    return true;
  } catch (_) {
    // 配额耗尽：从最旧开始逐条丢弃重试，保住最近的存档
    const work = arr.slice();
    while (work.length > 1) {
      work.pop();
      try {
        store.setItem(ARCHIVE_KEY, JSON.stringify(work));
        emit();
        return true;
      } catch (_) { /* 继续丢 */ }
    }
    return false;
  }
}

/** 存一条快照，返回落库后的记录（含 id / createdAt） */
export function saveEntry(entry) {
  const rec = normEntry({ ...(entry || {}), id: makeId(), createdAt: new Date().toISOString() });
  const arr = listEntries();
  arr.unshift(rec);
  // 修复：persist 失败（配额耗尽且降级也失败）时不得谎报落库成功
  if (!persist(arr.slice(0, MAX_ENTRIES))) return null;
  return rec;
}

export function getEntry(id) {
  return listEntries().find((e) => e.id === id) || null;
}

export function removeEntry(id) {
  persist(listEntries().filter((e) => e.id !== id));
}

export function clearEntries() {
  persist([]);
}

export function subscribe(fn) {
  if (typeof fn === 'function') listeners.add(fn);
  return () => listeners.delete(fn);
}

/** 导出为 JSON 文本（全部或指定 id），纯本地拼装 */
export function exportJson(id) {
  const entries = id ? listEntries().filter((e) => e.id === id) : listEntries();
  return JSON.stringify(
    { app: '观象', version: 1, exportedAt: new Date().toISOString(), entries },
    null,
    2,
  );
}

export const _internal = { ARCHIVE_KEY, MAX_ENTRIES, listeners, makeId, normEntry, persist };
