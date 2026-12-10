/**
 * 观象 · 本地存档（纯 Client，localStorage）
 *
 * 纪律：
 *  - 只存用户主动存档的「盘面快照」：输入 + 盘面数据 + 解读 + 指纹；
 *  - 不联网、不外发、不参与任何 compute；localStorage 读写一律 try/catch，
 *    隐私模式 / 配额耗尽时安全降级，绝不抛错打断排盘；
 *  - id 与 createdAt 用的是用户行为时刻，不是确定性计算的一部分，不进任何 chartHash。
 */
// PWA 专属 key：宿主 DSH 里的观象/星谕插件用 'guanxiang.archive.v1'，
// 同一浏览器若同时访问两者，同名会互相覆盖存档；这里隔离命名空间。
export const ARCHIVE_KEY = 'xingyu.pwa.archive.v1';
/* 存档损坏（JSON 解析失败 / 不是数组）时，把原始字符串原样挪到这里再覆盖，
   避免「读路径静默返回 [] → 下一次保存把 30 条历史整体覆盖成 1 条」。 */
export const ARCHIVE_BAK_KEY = ARCHIVE_KEY + '.bak';
export const MAX_ENTRIES = 30;

/* 最近一次写入的结果，供 UI 如实告知用户（失败 / 被裁剪 / 遇到损坏存档） */
let lastReport = { ok: true, dropped: 0, corrupt: false };
export function lastSaveReport() { return { ...lastReport }; }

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

/* 读原始存档：解析失败或不是数组时标记 corrupt，并保留原始字符串供备份。 */
function readStore() {
  const store = ls();
  if (!store) return { arr: [], corrupt: false, raw: null };
  let raw = null;
  try { raw = store.getItem(ARCHIVE_KEY); } catch (_) { return { arr: [], corrupt: false, raw: null }; }
  if (raw == null || raw === '') return { arr: [], corrupt: false, raw: null };
  let arr;
  try { arr = JSON.parse(raw); } catch (_) { return { arr: [], corrupt: true, raw }; }
  if (!Array.isArray(arr)) return { arr: [], corrupt: true, raw };
  return { arr, corrupt: false, raw };
}

function normalizeAll(arr, filterArt) {
  const out = [];
  for (const raw of arr) {
    const e = normEntry(raw);
    if (e && (!filterArt || e.art === filterArt)) out.push(e);
  }
  out.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  return out;
}

/** 全部存档（新→旧），可按 art 过滤；坏数据整条跳过 */
export function listEntries(filterArt) {
  return normalizeAll(readStore().arr, filterArt);
}

/** 同 listEntries，但额外告知「存档是否损坏」——UI 用它提示用户，而不是静默显示空列表。 */
export function readState(filterArt) {
  const st = readStore();
  return { entries: normalizeAll(st.arr, filterArt), corrupt: st.corrupt };
}

/* 覆盖写入前调用：存档已损坏则先把原始字符串备份，再继续写。 */
function backupIfCorrupt(st) {
  if (!st.corrupt || !st.raw) return false;
  const store = ls();
  if (!store) return false;
  try { store.setItem(ARCHIVE_BAK_KEY, st.raw); return true; } catch (_) { return false; }
}

/* 写入；返回 { ok, dropped }：dropped>0 表示配额耗尽导致最旧的若干条被丢弃。 */
function persist(arr) {
  const store = ls();
  if (!store) return { ok: false, dropped: 0 };
  try {
    store.setItem(ARCHIVE_KEY, JSON.stringify(arr));
    emit();
    return { ok: true, dropped: 0 };
  } catch (_) {
    // 配额耗尽：从最旧开始逐条丢弃重试，保住最近的存档
    const work = arr.slice();
    while (work.length > 1) {
      work.pop();
      try {
        store.setItem(ARCHIVE_KEY, JSON.stringify(work));
        emit();
        return { ok: true, dropped: arr.length - work.length };
      } catch (_) { /* 继续丢 */ }
    }
    return { ok: false, dropped: 0 };
  }
}

/** 存一条快照，返回落库后的记录（含 id / createdAt）；落库失败返回 null。 */
export function saveEntry(entry) {
  const rec = normEntry({ ...(entry || {}), id: makeId(), createdAt: new Date().toISOString() });
  if (!rec) { lastReport = { ok: false, dropped: 0, corrupt: false }; return null; }
  const st = readStore();
  const backedUp = backupIfCorrupt(st);
  const arr = normalizeAll(st.arr);
  arr.unshift(rec);
  // 修复：persist 失败（配额耗尽且降级也失败）时不得谎报落库成功
  const res = persist(arr.slice(0, MAX_ENTRIES));
  lastReport = { ok: res.ok, dropped: res.dropped, corrupt: st.corrupt || backedUp };
  if (!res.ok) return null;
  return rec;
}

export function getEntry(id) {
  return listEntries().find((e) => e.id === id) || null;
}

export function removeEntry(id) {
  const st = readStore();
  backupIfCorrupt(st);
  const res = persist(normalizeAll(st.arr).filter((e) => e.id !== id));
  lastReport = { ok: res.ok, dropped: res.dropped, corrupt: st.corrupt };
  return res.ok;
}

export function clearEntries() {
  const st = readStore();
  backupIfCorrupt(st);
  const res = persist([]);
  lastReport = { ok: res.ok, dropped: res.dropped, corrupt: st.corrupt };
  return res.ok;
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
