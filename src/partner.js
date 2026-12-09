/**
 * 星谕 · 双人对照（克制版）· 本地数据层
 *
 * 设计纪律（与竞品分析口径一致）：
 *  - 双人对照仅存本机、双方各自输入，输出「沟通问题 + 边界练习」，
 *    而非「灵魂伴侣 / 合盘定论」；这是文化反思工具，不是关系占卜。
 *  - 不联网、不外发；localStorage 全程 try/catch，隐私模式 / 配额耗尽时安全降级。
 *  - id 与 createdAt 是用户行为时刻，不参与任何确定性计算，不进任何 hash。
 *  - buildPrompts 是纯函数：同样的输入 → 同样的提示，不读取时钟/存储。
 */
import { DISCLAIMER_TEXT } from './corpus-tarot.js';

export const PARTNER_KEY = 'xingyu.pwa.partner.v1';
export const MAX_ENTRIES = 10;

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
    return 'pt-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  } catch (_) {
    return 'pt-' + Math.random().toString(36).slice(2);
  }
}

function str(v, max) {
  if (typeof v !== 'string') return '';
  return max > 0 ? v.slice(0, max) : v;
}

function mood(v) {
  return Number.isInteger(v) && v >= 1 && v <= 5 ? v : 0;
}

/** 白名单：只保留约定字段，多余字段 / 坏类型整条丢弃或归零 */
export function normSession(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = str(raw.id);
  if (!id) return null;
  const prompts = Array.isArray(raw.prompts)
    ? raw.prompts.map((p) => {
        if (!p || typeof p !== 'object') return null;
        const pid = str(p.id);
        const text = str(p.text);
        if (!pid || !text) return null;
        const out = { id: pid, text };
        // kind / ruleId 是 buildPrompts 的可追溯标签，属于白名单内的可选字段
        if (p.kind === 'question' || p.kind === 'boundary') out.kind = p.kind;
        const rid = str(p.ruleId);
        if (rid) out.ruleId = rid;
        return out;
      }).filter(Boolean)
    : [];
  return {
    id,
    createdAt: str(raw.createdAt),
    labelA: str(raw.labelA, 40),
    labelB: str(raw.labelB, 40),
    question: str(raw.question, 200),
    cardA: str(raw.cardA, 80),
    cardB: str(raw.cardB, 80),
    moodA: mood(raw.moodA),
    moodB: mood(raw.moodB),
    prompts,
    note: str(raw.note, 500),
    disclaimer: str(raw.disclaimer, 200),
  };
}

/** 全部会话（新→旧）；坏数据整条跳过 */
export function listSessions() {
  const store = ls();
  if (!store) return [];
  let arr;
  try { arr = JSON.parse(store.getItem(PARTNER_KEY) || '[]'); }
  catch (_) { return []; }
  if (!Array.isArray(arr)) return [];
  const out = [];
  for (const raw of arr) {
    const s = normSession(raw);
    if (s) out.push(s);
  }
  out.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  return out;
}

function persist(arr) {
  const store = ls();
  if (!store) return false;
  try {
    store.setItem(PARTNER_KEY, JSON.stringify(arr));
    emit();
    return true;
  } catch (_) {
    // 配额耗尽：从最旧开始逐条丢弃重试，保住最近一次的对照
    const work = arr.slice();
    while (work.length > 1) {
      work.pop();
      try {
        store.setItem(PARTNER_KEY, JSON.stringify(work));
        emit();
        return true;
      } catch (_) { /* 继续丢 */ }
    }
    return false;
  }
}

/** 存一条对照，返回落库后的记录（含 id / createdAt）；失败返回 null */
export function saveSession(session) {
  const rec = normSession({ ...(session || {}), id: makeId(), createdAt: new Date().toISOString() });
  const arr = listSessions();
  arr.unshift(rec);
  if (!persist(arr.slice(0, MAX_ENTRIES))) return null;
  return rec;
}

export function getSession(id) {
  return listSessions().find((s) => s.id === id) || null;
}

export function removeSession(id) {
  persist(listSessions().filter((s) => s.id !== id));
}

export function clearSessions() {
  persist([]);
}

export function subscribe(fn) {
  if (typeof fn === 'function') listeners.add(fn);
  return () => listeners.delete(fn);
}

/** 导出为 JSON 文本（全部或指定 id），纯本地拼装 */
export function exportJson(id) {
  const sessions = id ? listSessions().filter((s) => s.id === id) : listSessions();
  return JSON.stringify(
    { app: '星谕', tool: 'partner', version: 1, exportedAt: new Date().toISOString(), sessions },
    null,
    2,
  );
}

/* ── 提示模板表：只按「心情差」 loosely 分档，不做任何配对本领推断 ── */
const TEMPLATES = {
  sync: {
    questions: [
      '你们各自最想被理解的一件小事是什么？',
      '最近一次觉得「被听见」，是因为对方说了什么或做了什么？',
      '如果用一句话表达对这段关系的期待，你会怎么说？',
    ],
    cardQuestion: '你们各自选的那张牌，让你联想到关系里的哪一面？',
    boundary: '各用一分钟说完「我需要什么」，再交换；任何一方都可以随时说「先停一下」。',
  },
  mild: {
    questions: [
      '当你们对同一件事感受不同，你希望对方先听见哪一部分？',
      '有什么小事，是对方做了你就会觉得「被在意」的？',
      '你愿意为这次对话放下的一个假设是什么？',
    ],
    cardQuestion: '你们各自选的那张牌，和此刻想聊的事有什么联系？',
    boundary: '先各自写下一条「我能接受的让步」和一条「我不能越过的线」，再彼此交换。',
  },
  gap: {
    questions: [
      '当你们心情不同步时，怎样用一个小动作让对方知道？',
      '你希望对方在你情绪低落时怎么回应，才不会觉得被推开？',
      '如果暂时无法达成一致，什么方式能让你们都好受一点？',
    ],
    cardQuestion: '你们各自选的那张牌，能不能当作一个「换一种说法」的提醒？',
    boundary: '约定一个暂停词；任一方说出它时，双方停十分钟再继续，不追问、不翻旧账。',
  },
};

function band(a, b) {
  const x = mood(a) || 3;
  const y = mood(b) || 3;
  const diff = Math.abs(x - y);
  return diff <= 1 ? 'sync' : diff === 2 ? 'mild' : 'gap';
}

/**
 * 纯函数：两人各自输入的牌与心情 → 2-3 个开放问题 + 1 个边界练习。
 * 无吉凶、无合盘、无分数、无预测；结果带 ruleId 便于追溯，带统一免责声明。
 */
export function buildPrompts(session) {
  const s = session && typeof session === 'object' ? session : {};
  const key = band(s.moodA, s.moodB);
  const t = TEMPLATES[key];
  const hasCards = !!str(s.cardA) && !!str(s.cardB);
  const texts = t.questions.slice();
  if (hasCards) texts[2] = t.cardQuestion;
  const prompts = texts.map((text, i) => ({
    id: 'q' + (i + 1),
    text,
    kind: 'question',
    ruleId: 'partner.q.' + key + '.' + (i + 1) + (hasCards && i === 2 ? '.card' : ''),
  }));
  prompts.push({
    id: 'b1',
    text: t.boundary,
    kind: 'boundary',
    ruleId: 'partner.b.' + key,
  });
  return { prompts, disclaimer: DISCLAIMER_TEXT };
}

export const _internal = {
  PARTNER_KEY, MAX_ENTRIES, listeners, makeId, normSession, persist,
  buildPrompts, band, TEMPLATES, DISCLAIMER_TEXT,
};
