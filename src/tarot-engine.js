/**
 * 观象 · 塔罗（western-tarot）确定性抽牌引擎
 *
 * 纯函数、无副作用、不读系统时钟、不联网、无外部依赖（塔罗无时间字段，不引 astro.js）。
 * 实现依据：D:\workspace\divination-design\calc\tarot.md（§1–§9）
 *
 * 口径纪律：
 *  - 随机只来自显式 seed 或由 question|spreadId|deckId 做的 FNV-1a/64 非密码学派生；
 *    seed 必入 Chart.data.seed 与 Snapshot.seed，重放只读持久化值；
 *  - 洗牌流与逆位流严格双流分离：allowReversed=false 时不初始化、不消耗逆位流，
 *    因此开关逆位不改变牌序（核心不变量）；
 *  - provenance 严格 10 步、顺序即计算顺序；visualTokens 只输出语义角色，绝无色值；
 *  - 牌义只存规则 id / 短标签 / 出处，不复制牌义书原文，不内嵌牌面图像。
 */

export const ENGINE_VERSION = 'guanxiang-tarot@0.1.0';
export const RULE_SET_VERSION = 'tarot/western@1/deck:rws-1909:v1/meanings:tarot.rws@v1/majorElement:tarot.majorElement.rws@v1';
export const RNG_VERSION = 'splitmix64-v1';
export const SCHEMA_VERSION = 'tarot-chart/1';
export const DECK_VERSION = 'rws-1909';
export const CORPUS_VERSION = 'tarot.rws@v1';
export const MAJOR_ELEMENT_VERSION = 'tarot.majorElement.rws@v1';
export const DISCLAIMER_ID = 'guanxiang.disclaimer.base';

/** 逆位流域分隔符（版本化常量，进 Config / Snapshot） */
export const DOMAIN_SEP = '0xA0761D6478BD642F';

/** splitmix64-v1 常量：BigInt 全模 2^64 */
export const MASK64 = 0xFFFFFFFFFFFFFFFFn;
const TWO64 = 1n << 64n;
const GOLDEN = 0x9E3779B97F4A7C15n;
const MIX1 = 0xBF58476D1CE4E5B9n;
const MIX2 = 0x94D049BB133111EBn;
const DOMAIN_SEP_BIG = 0xA0761D6478BD642Fn;

const SUITS = ['wands', 'cups', 'swords', 'pentacles'];
const COURTS = ['page', 'knight', 'queen', 'king'];
const SUIT_ELEMENT = { wands: 'fire', cups: 'water', swords: 'air', pentacles: 'earth' };

/**
 * 大阿卡那元素表（版本化，避免硬编码流派分歧）。
 * 愚者 / 审判 / 世界等在不同体系归属不同，换表即换 ruleSetVersion。
 */
export const MAJOR_ELEMENT = [
  'air',   // 00 愚者
  'air',   // 01 魔术师
  'water', // 02 女祭司
  'earth', // 03 皇后
  'fire',  // 04 皇帝
  'earth', // 05 教皇
  'air',   // 06 恋人
  'water', // 07 战车
  'fire',  // 08 力量
  'earth', // 09 隐者
  'fire',  // 10 命运之轮
  'air',   // 11 正义
  'water', // 12 倒吊人
  'water', // 13 转变
  'fire',  // 14 节制
  'earth', // 15 恶魔
  'fire',  // 16 高塔
  'air',   // 17 星星
  'water', // 18 月亮
  'fire',  // 19 太阳
  'fire',  // 20 审判
  'earth', // 21 世界
];

/**
 * 78 张规范牌组顺序（§3.1，顺序是哈希与重放的一部分）。
 * 每项 { id, category, suit, number, element }。
 */
export const DECK = (() => {
  const out = [];
  for (let i = 0; i <= 21; i++) {
    out.push({
      id: 'major.' + String(i).padStart(2, '0'),
      category: 'major',
      suit: null,
      number: i,
      element: MAJOR_ELEMENT[i],
    });
  }
  for (const suit of SUITS) {
    for (let i = 1; i <= 10; i++) {
      out.push({
        id: suit + '.' + String(i).padStart(2, '0'),
        category: 'pip',
        suit,
        number: i,
        element: SUIT_ELEMENT[suit],
      });
    }
    COURTS.forEach((court, idx) => {
      out.push({
        id: suit + '.' + court,
        category: 'court',
        suit,
        number: 11 + idx,
        element: SUIT_ELEMENT[suit],
      });
    });
  }
  return Object.freeze(out);
})();

/** 牌阵注册表（§3.2）：只存位置语义，不写吉凶断语。 */
export const SPREADS = Object.freeze({
  single: {
    k: 1,
    positions: [{ index: 0, name: '单张指引', meaningTag: 'core' }],
  },
  'three-card': {
    k: 3,
    positions: [
      { index: 0, name: '过去', meaningTag: 'past' },
      { index: 1, name: '现在', meaningTag: 'present' },
      { index: 2, name: '未来', meaningTag: 'future' },
    ],
  },
  'celtic-cross': {
    k: 10,
    positions: [
      { index: 0, name: '现状', meaningTag: 'present' },
      { index: 1, name: '挑战', meaningTag: 'challenge' },
      { index: 2, name: '根基', meaningTag: 'foundation' },
      { index: 3, name: '过去', meaningTag: 'past' },
      { index: 4, name: '可能', meaningTag: 'conscious' },
      { index: 5, name: '近前', meaningTag: 'near-future' },
      { index: 6, name: '自我', meaningTag: 'self' },
      { index: 7, name: '环境', meaningTag: 'environment' },
      { index: 8, name: '希望与关切', meaningTag: 'hopes' },
      { index: 9, name: '综合取向', meaningTag: 'outcome' },
    ],
  },
});

/**
 * 关键词短标签（自写中性语，仅作可索引的短标签，非牌义书原文）。
 * 每条三词，供 positions[].keywords 使用；完整倾向 id 另存，不复制牌义文本。
 */
export const KEYWORD_TAGS = Object.freeze({
  'major.00': ['起步', '自由', '探索'],
  'major.01': ['行动', '专注', '表达'],
  'major.02': ['直觉', '静观', '内省'],
  'major.03': ['孕育', '丰盛', '感受'],
  'major.04': ['结构', '秩序', '担当'],
  'major.05': ['学习', '传承', '规范'],
  'major.06': ['关系', '选择', '价值'],
  'major.07': ['推进', '意志', '方向'],
  'major.08': ['耐心', '勇气', '调和'],
  'major.09': ['独处', '审视', '内寻'],
  'major.10': ['变化', '周期', '转机'],
  'major.11': ['权衡', '责任', '公正'],
  'major.12': ['延缓', '换位', '观察'],
  'major.13': ['结束', '转化', '更新'],
  'major.14': ['调和', '节奏', '适度'],
  'major.15': ['束缚', '惯性', '觉察'],
  'major.16': ['突变', '松动', '重建'],
  'major.17': ['希望', '平静', '指引'],
  'major.18': ['朦胧', '潜意识', '辨认'],
  'major.19': ['明朗', '活力', '看见'],
  'major.20': ['回顾', '召唤', '更新'],
  'major.21': ['完成', '整合', '阶段'],
  'wands.01': ['发起', '热情', '行动'],
  'wands.02': ['规划', '远景', '选择'],
  'wands.03': ['拓展', '推进', '视野'],
  'wands.04': ['庆祝', '阶段', '共享'],
  'wands.05': ['竞争', '分歧', '立场'],
  'wands.06': ['胜利', '认可', '前进'],
  'wands.07': ['坚守', '防御', '回应'],
  'wands.08': ['消息', '快速', '传递'],
  'wands.09': ['韧性', '戒备', '坚持'],
  'wands.10': ['负担', '收束', '责任'],
  'wands.page': ['消息', '好奇', '尝试'],
  'wands.knight': ['行动', '冲劲', '探索'],
  'wands.queen': ['自信', '感召', '主导'],
  'wands.king': ['领导', '远见', '推动'],
  'cups.01': ['情感', '开端', '感受'],
  'cups.02': ['联结', '互换', '和谐'],
  'cups.03': ['欢聚', '支持', '共享'],
  'cups.04': ['低落', '审视', '抽离'],
  'cups.05': ['失落', '遗憾', '接纳'],
  'cups.06': ['回忆', '照料', '延续'],
  'cups.07': ['选择', '想象', '取舍'],
  'cups.08': ['离开', '转向', '释然'],
  'cups.09': ['满足', '安稳', '愉悦'],
  'cups.10': ['圆满', '归属', '和乐'],
  'cups.page': ['倾诉', '感受', '讯息'],
  'cups.knight': ['浪漫', '追求', '表达'],
  'cups.queen': ['共情', '包容', '细腻'],
  'cups.king': ['情绪', '沉稳', '体察'],
  'swords.01': ['决断', '清晰', '启动'],
  'swords.02': ['僵持', '权衡', '回避'],
  'swords.03': ['伤痛', '澄清', '界线'],
  'swords.04': ['停顿', '休息', '调整'],
  'swords.05': ['争执', '比较', '立场'],
  'swords.06': ['过渡', '离岸', '变迁'],
  'swords.07': ['警惕', '策略', '独行'],
  'swords.08': ['受限', '警觉', '克制'],
  'swords.09': ['忧虑', '思辨', '思虑'],
  'swords.10': ['结束', '冲击', '沉淀'],
  'swords.page': ['观察', '讯息', '求证'],
  'swords.knight': ['果断', '冲刺', '直率'],
  'swords.queen': ['洞察', '审慎', '清明'],
  'swords.king': ['理性', '裁断', '客观'],
  'pentacles.01': ['机会', '落地', '起步'],
  'pentacles.02': ['平衡', '灵活', '节奏'],
  'pentacles.03': ['协作', '技艺', '共建'],
  'pentacles.04': ['积攒', '保守', '拥有'],
  'pentacles.05': ['匮乏', '支援', '考验'],
  'pentacles.06': ['给予', '互助', '回应'],
  'pentacles.07': ['耐心', '评估', '耕耘'],
  'pentacles.08': ['精进', '技艺', '打磨'],
  'pentacles.09': ['自立', '积累', '安稳'],
  'pentacles.10': ['根基', '传承', '稳定'],
  'pentacles.page': ['学习', '务实', '讯息'],
  'pentacles.knight': ['稳健', '执行', '积累'],
  'pentacles.queen': ['照料', '务实', '丰足'],
  'pentacles.king': ['经营', '成果', '稳健'],
});

export const DEFAULT_CONFIG = Object.freeze({
  rngVersion: RNG_VERSION,
  reversalDomainSeparator: DOMAIN_SEP,
  allowDuplicateCards: false,
  cutCardEnabled: false,
  significatorEnabled: false,
  extraCardsPolicy: 'none',
  corpusVersion: CORPUS_VERSION,
  'deck.imageLicense': 'unspecified',
  'seed.normalize': 'fnv1a64',
  'seed.autoPersist': true,
  reversalBias: null,
});

const ALLOWED_CONFIG_KEYS = new Set(Object.keys(DEFAULT_CONFIG));

// ---------------------------------------------------------------- 基础工具

export function mod(x, m) {
  return ((x % m) + m) % m;
}

export class TarotError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'TarotError';
    this.code = code;
  }
}

function fail(code, message) {
  throw new TarotError(code, message);
}

function round6(x) {
  return Math.round(x * 1e6) / 1e6;
}

/** majorRatio 输出口径按 §2 示例取 4 位小数（如 1/3 → 0.3333）。 */
function round4(x) {
  return Math.round(x * 1e4) / 1e4;
}

/** 紧凑规范化 JSON：键字典序、浮点 round6、数组保序、undefined 跳过。 */
export function canonicalJson(value) {
  if (value === null || typeof value !== 'object') {
    if (typeof value === 'number') return Number.isFinite(value) ? String(round6(value)) : 'null';
    if (typeof value === 'bigint') return value.toString();
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return '[' + value.map(canonicalJson).join(',') + ']';
  const keys = Object.keys(value).sort();
  const parts = [];
  for (const k of keys) {
    if (value[k] === undefined) continue;
    parts.push(JSON.stringify(k) + ':' + canonicalJson(value[k]));
  }
  return '{' + parts.join(',') + '}';
}

/** UTF-8 字节序列（含代理对处理），供 SHA-256 与 FNV-1a/64 共用。 */
function utf8Bytes(text) {
  const bytes = [];
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    let c = s.charCodeAt(i);
    if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
      const d = s.charCodeAt(i + 1);
      if (d >= 0xdc00 && d <= 0xdfff) {
        c = 0x10000 + ((c - 0xd800) << 10) + (d - 0xdc00);
        i++;
      }
    }
    if (c < 0x80) bytes.push(c);
    else if (c < 0x800) bytes.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else bytes.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return bytes;
}

const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

/** 纯 JS SHA-256，返回 64 位小写十六进制。 */
export function sha256Hex(text) {
  const bytes = utf8Bytes(text);
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  const hi = Math.floor(bitLen / 0x100000000);
  const lo = bitLen >>> 0;
  bytes.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255);
  bytes.push((lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);

  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = new Array(64);
  for (let off = 0; off < bytes.length; off += 64) {
    for (let i = 0; i < 16; i++) {
      const j = off + i * 4;
      w[i] = ((bytes[j] << 24) | (bytes[j + 1] << 16) | (bytes[j + 2] << 8) | bytes[j + 3]) >>> 0;
    }
    for (let i = 16; i < 64; i++) {
      const s0 = ((w[i - 15] >>> 7) | (w[i - 15] << 25)) ^ ((w[i - 15] >>> 18) | (w[i - 15] << 14)) ^ (w[i - 15] >>> 3);
      const s1 = ((w[i - 2] >>> 17) | (w[i - 2] << 15)) ^ ((w[i - 2] >>> 19) | (w[i - 2] << 13)) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, hh = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      hh = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + hh) >>> 0;
  }
  return [h0, h1, h2, h3, h4, h5, h6, h7].map((x) => x.toString(16).padStart(8, '0')).join('');
}

/** FNV-1a/64（UTF-8 字节），返回 BigInt（已模 2^64）。 */
export function fnv1a64(str) {
  let h = 0xcbf29ce484222325n;
  for (const b of utf8Bytes(str)) {
    h ^= BigInt(b);
    h = (h * 0x100000001b3n) & MASK64;
  }
  return h & MASK64;
}

/** mix64（splitmix64 的终混），用于派生逆位流种子。 */
export function mix64(z) {
  let x = BigInt(z) & MASK64;
  x = ((x ^ (x >> 30n)) * MIX1) & MASK64;
  x = ((x ^ (x >> 27n)) * MIX2) & MASK64;
  return (x ^ (x >> 31n)) & MASK64;
}

/**
 * splitmix64-v1 随机流：nextU64() + 无偏 randBelow(m)。
 * 全部运算 BigInt 全模 2^64；randBelow 用拒绝采样，rejections 记录被拒次数。
 */
export function createSplitMix64(seed) {
  let s = BigInt(seed) & MASK64;
  const rng = {
    rejections: 0,
    nextU64() {
      s = (s + GOLDEN) & MASK64;
      let z = s;
      z = ((z ^ (z >> 30n)) * MIX1) & MASK64;
      z = ((z ^ (z >> 27n)) * MIX2) & MASK64;
      return (z ^ (z >> 31n)) & MASK64;
    },
    randBelow(m) {
      const mm = BigInt(m);
      if (mm <= 0n) fail('E_TAROT_RNG_RANGE', 'randBelow(m) 要求 m > 0');
      const L = TWO64 - (TWO64 % mm);
      for (;;) {
        const u = rng.nextU64();
        if (u < L) return Number(u % mm);
        rng.rejections++;
      }
    },
  };
  return rng;
}

/** 枚举规范牌组（返回全新数组，避免外部篡改 DECK）。 */
export function enumerateDeck() {
  return DECK.map((c) => ({ ...c }));
}

/** 解析牌阵定义；positions 显式覆盖时做严格校验。 */
export function resolveSpread(spreadId, positions) {
  if (typeof spreadId !== 'string' || spreadId.trim() === '') {
    fail('E_TAROT_SPREAD_EMPTY', 'spreadId 不能为空');
  }
  const id = spreadId.trim().toLowerCase();
  if (positions === undefined || positions === null) {
    const def = SPREADS[id];
    if (!def) fail('E_TAROT_SPREAD_UNKNOWN', '未知 spreadId：' + spreadId);
    return {
      id,
      k: def.k,
      positions: def.positions.map((p) => ({ ...p })),
      source: 'corpus',
    };
  }
  if (!Array.isArray(positions) || positions.length === 0) {
    fail('E_TAROT_SPREAD_EMPTY', 'positions 必须是非空数组');
  }
  const k = positions.length;
  const seen = new Set();
  const out = positions.map((p, i) => {
    if (!p || typeof p !== 'object' ||
        !Number.isInteger(p.index) || p.index !== i ||
        typeof p.name !== 'string' || p.name.trim() === '' ||
        typeof p.meaningTag !== 'string' || p.meaningTag.trim() === '') {
      fail('E_TAROT_POSITIONS_INVALID', `positions[${i}] 须为 {index:${i}, name, meaningTag}`);
    }
    if (seen.has(p.index)) fail('E_TAROT_POSITIONS_DUP', 'positions.index 重复：' + p.index);
    seen.add(p.index);
    return { index: p.index, name: p.name, meaningTag: p.meaningTag };
  });
  return { id, k, positions: out, source: 'input' };
}

/**
 * seed 规整：字符串（十进制 / 0x 十六进制 / 任意文本按 FNV-1a/64）→ uint64 BigInt。
 * 不做任何时钟读取；任意文本走 FNV 属非密码学派生，须在 notes 留痕。
 */
export function normalizeSeed(raw, cfg) {
  const mode = (cfg && cfg['seed.normalize']) || 'fnv1a64';
  if (raw === undefined || raw === null) return { value: null, source: 'missing', original: null };
  let v;
  if (typeof raw === 'bigint') {
    v = raw & MASK64;
  } else if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw < 0 || Math.trunc(raw) !== raw) {
      fail('E_TAROT_SEED_INVALID', 'randomSeed 数值须为非负整数');
    }
    v = BigInt(Math.trunc(raw)) & MASK64;
  } else if (typeof raw === 'string') {
    const s = raw.trim();
    if (s === '') fail('E_TAROT_SEED_INVALID', 'randomSeed 字符串不能为空');
    if (/^0[xX][0-9a-fA-F]+$/.test(s) || /^\d+$/.test(s)) {
      v = BigInt(s) & MASK64;
    } else if (mode === 'identity') {
      fail('E_TAROT_SEED_INVALID', 'seed.normalize=identity 时字符串种子只能为十进制或 0x 十六进制');
    } else {
      v = fnv1a64(s);
    }
  } else {
    fail('E_TAROT_SEED_INVALID', 'randomSeed 只能是 string / number / bigint');
  }
  return { value: v, source: 'explicit', original: String(raw) };
}

function parseDomainSep(raw) {
  if (raw === undefined || raw === null) return DOMAIN_SEP_BIG;
  if (typeof raw === 'bigint') return raw & MASK64;
  if (typeof raw === 'number' && Number.isSafeInteger(raw) && raw >= 0) return BigInt(raw) & MASK64;
  if (typeof raw === 'string') {
    const s = raw.trim();
    if (/^0[xX][0-9a-fA-F]+$/.test(s) || /^\d+$/.test(s)) return BigInt(s) & MASK64;
  }
  fail('E_TAROT_CONFIG_UNKNOWN_KEY', 'reversalDomainSeparator 须为 uint64 数值或 0x 十六进制字符串');
  return DOMAIN_SEP_BIG;
}

/** 牌义查表：只返回 id / 短标签 / 出处，不返回整段牌义文本。 */
export function lookupMeaning(cardId) {
  const card = DECK.find((c) => c.id === cardId);
  if (!card) fail('E_TAROT_CORPUS_MISSING', '牌组枚举缺项：' + cardId);
  const tags = KEYWORD_TAGS[cardId];
  if (!tags) fail('E_TAROT_CORPUS_MISSING', '牌义短标签缺项：' + cardId);
  return {
    cardId,
    keywords: tags.slice(),
    element: card.element,
    number: card.number,
    category: card.category,
    suit: card.suit,
    uprightTendencyId: 'tarot.kw.' + cardId + '.u',
    reversedTendencyId: 'tarot.kw.' + cardId + '.r',
    sourceRef: CORPUS_VERSION + '#' + cardId,
  };
}

// ---------------------------------------------------------------- compute

/**
 * computeTarot(input) → Chart
 * 纯函数：给定 input 必得同一组牌与同一组正逆位；不读时钟、不读 UI、不联网。
 */
export function computeTarot(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    fail('E_INPUT_INVALID', 'input 必须为对象');
  }

  const notes = [];
  const provenance = [];
  const visualTokens = [];

  function prov(step, basis, ruleId, version, extra) {
    provenance.push({
      step,
      basis,
      ruleId,
      version: version || RULE_SET_VERSION,
      ...(extra || {}),
    });
  }

  // ---- Config：未知键一律报错，绝不静默忽略
  const rawConfig = { ...(input.config || {}) };
  if (input.rngVersion !== undefined) rawConfig.rngVersion = input.rngVersion;
  if (input.DOMAIN_SEP !== undefined) rawConfig.reversalDomainSeparator = input.DOMAIN_SEP;
  for (const k of Object.keys(rawConfig)) {
    if (!ALLOWED_CONFIG_KEYS.has(k)) fail('E_TAROT_CONFIG_UNKNOWN_KEY', '未知 Config 键：' + k);
  }
  const cfg = { ...DEFAULT_CONFIG, ...rawConfig };

  // ---- rngVersion
  if (cfg.rngVersion === undefined || cfg.rngVersion === null || cfg.rngVersion === '') {
    fail('E_TAROT_RNG_VERSION_MISSING', 'rngVersion 缺失');
  }
  if (typeof cfg.rngVersion !== 'string') fail('E_TAROT_RNG_VERSION_MISSING', 'rngVersion 须为字符串');
  const rngVersion = cfg.rngVersion.trim().toLowerCase();
  if (rngVersion !== RNG_VERSION) {
    fail(
      'E_TAROT_RNG_VERSION_UNSUPPORTED',
      '仅支持 rngVersion=' + RNG_VERSION + '，收到 ' + rngVersion + '；需以选定洗牌算法校准',
    );
  }
  cfg.rngVersion = rngVersion;

  // ---- reversalMethod / drawMethod
  const reversalMethod = typeof cfg.reversalMethod === 'string'
    ? cfg.reversalMethod.trim().toLowerCase()
    : 'independent';
  if (!['independent', 'flip-after-draw', 'none'].includes(reversalMethod)) {
    fail('E_TAROT_REVERSAL_UNKNOWN', 'reversalMethod 非法：' + cfg.reversalMethod);
  }
  const methodFromInput = typeof input.reversalMethod === 'string'
    ? input.reversalMethod.trim().toLowerCase()
    : null;
  const effectiveMethodInput = methodFromInput || reversalMethod;
  if (!['independent', 'flip-after-draw', 'none'].includes(effectiveMethodInput)) {
    fail('E_TAROT_REVERSAL_UNKNOWN', 'reversalMethod 非法：' + input.reversalMethod);
  }
  const drawMethod = typeof input.drawMethod === 'string'
    ? input.drawMethod.trim().toLowerCase()
    : 'fisher-yates-permute';
  if (!['fisher-yates-permute', 'fisher-yates-draw'].includes(drawMethod)) {
    fail('E_TAROT_DRAWMETHOD_UNKNOWN', 'drawMethod 非法：' + input.drawMethod);
  }

  // ---- question（只进 inputHash，不进 RNG、不进 chartHash）
  const question = input.question == null ? '' : String(input.question);
  if (question.length > 512) fail('E_TAROT_QUESTION_TOO_LONG', 'question 长度不得超过 512');

  // ---- deckId
  const deckId = typeof input.deckId === 'string' && input.deckId.trim() !== ''
    ? input.deckId.trim().toLowerCase()
    : DECK_VERSION;
  if (deckId !== DECK_VERSION) fail('E_TAROT_DECK_UNKNOWN', '未知 deckId：' + input.deckId);
  if (DECK.length !== 78) fail('E_TAROT_DECK_COUNT_INVALID', '牌组张数须为 78，实为 ' + DECK.length);

  // ---- corpusVersion
  if (cfg.corpusVersion !== CORPUS_VERSION) {
    fail('E_TAROT_CORPUS_MISSING', '未知 corpusVersion：' + cfg.corpusVersion);
  }

  // ---- 非标准玩法：需另开 ruleSetVersion，本版本明确拒绝而非静默忽略
  for (const key of ['allowDuplicateCards', 'cutCardEnabled', 'significatorEnabled']) {
    if (cfg[key] === true) {
      fail('E_TAROT_CONFIG_UNKNOWN_KEY', key + '=true 需另开 ruleSetVersion（本版本未实现）');
    }
  }
  if (cfg.extraCardsPolicy !== 'none') {
    fail('E_TAROT_CONFIG_UNKNOWN_KEY', 'extraCardsPolicy 非默认需另开 ruleSetVersion');
  }
  if (cfg.reversalBias !== null && cfg.reversalBias !== undefined) {
    fail('E_TAROT_CONFIG_UNKNOWN_KEY', 'reversalBias 非等概需另开 ruleSetVersion');
  }
  if (!['fnv1a64', 'identity'].includes(cfg['seed.normalize'])) {
    fail('E_TAROT_CONFIG_UNKNOWN_KEY', 'seed.normalize 非法：' + cfg['seed.normalize']);
  }

  // ---- spread / positions
  const spread = resolveSpread(input.spreadId == null ? 'single' : input.spreadId, input.positions);
  const k = spread.k;
  if (k < 1 || k > DECK.length) {
    fail('E_TAROT_SPREAD_OVERFLOW', '牌阵位置数 k 须在 1..78 之间，实为 ' + k);
  }

  // ---- seed（显式优先；缺省走确定性派生，禁止读系统时钟）
  const normalized = normalizeSeed(input.randomSeed, cfg);
  let seedU64;
  let seedSource;
  let seedOriginal;
  if (normalized.value === null) {
    if (cfg['seed.autoPersist'] === false) {
      fail('E_TAROT_RNG_SEED_MISSING', 'seed.autoPersist=false 且未提供 randomSeed');
    }
    const basis = question + '|' + spread.id + '|' + deckId;
    seedU64 = fnv1a64(basis);
    seedSource = 'derived';
    seedOriginal = null;
    notes.push('未指定 randomSeed：按 question|spreadId|deckId 做 FNV-1a/64 派生（非密码学派生，重放可复现）。');
  } else {
    seedU64 = normalized.value;
    seedSource = normalized.source;
    seedOriginal = normalized.original;
    if (typeof input.randomSeed === 'number' && !Number.isSafeInteger(input.randomSeed)) {
      notes.push('randomSeed 为超过 2^53 的 number，可能存在精度损失；建议改用字符串或 bigint 传入。');
    }
  }
  const seedStr = seedU64.toString(10);

  // ---- 逆位开关（allowReversed=false 优先；reversalMethod=none 等价关逆位）
  const allowReversedRaw = input.allowReversed === true;
  let effectiveReversed = allowReversedRaw && effectiveMethodInput !== 'none';
  if (!allowReversedRaw) {
    notes.push('allowReversed=false：reversalMethod 视为 none，逆位随机流不初始化、不消耗。');
  } else if (effectiveMethodInput === 'none') {
    notes.push('reversalMethod=none 等价关逆位：逆位随机流不初始化、不消耗。');
  }
  const effectiveMethod = effectiveReversed ? effectiveMethodInput : 'none';

  const domainSepBig = parseDomainSep(cfg.reversalDomainSeparator);
  const domainSepHex = '0x' + domainSepBig.toString(16).toUpperCase().padStart(16, '0');
  cfg.reversalDomainSeparator = domainSepHex;

  if (drawMethod === 'fisher-yates-draw') {
    notes.push('drawMethod=fisher-yates-draw：边洗边抽与整副排列版消耗随机数的次序不同，旧 seed 基线不适用，需以选定洗牌算法校准。');
  }
  if (cfg['deck.imageLicense'] === 'unspecified') {
    notes.push('牌面图像未内嵌、未分发；渲染须用授权资源包或占位语义图形（deck.imageLicense 未声明）。');
  }

  // ============================================================ provenance 1
  prov(
    'tarot.input.normalize',
    `defaults 补齐：question=<已存档，只进 inputHash，不进 chartHash/provenance>，spreadId=${spread.id}，deckId=${deckId}，k=${k}，` +
      `allowReversed=${allowReversedRaw}，reversalMethod=${effectiveMethodInput}，drawMethod=${drawMethod}，` +
      `seed 来源=${seedSource}，规整后 uint64=${seedStr}${seedOriginal !== null ? `（原始 ${seedOriginal}）` : ''}`,
    'tarot.input@v1',
    undefined,
    {
      input: {
        question: '<存档字段，仅进 inputHash>',
        spreadId: spread.id,
        deckId,
        k,
        allowReversed: allowReversedRaw,
        reversalMethod: effectiveMethodInput,
        drawMethod,
        seedSource,
        seed: seedStr,
      },
    },
  );

  // ============================================================ provenance 2
  prov(
    'tarot.deck.enumerate',
    `deckId=${deckId}，N=${DECK.length}，deck[] 顺序摘要：头 ${DECK.slice(0, 3).map((c) => c.id).join(',')} … ` +
      `尾 ${DECK.slice(-3).map((c) => c.id).join(',')}；牌组版本=${DECK_VERSION}`,
    'tarot.deck@' + DECK_VERSION,
    undefined,
    { config: { deckVersion: DECK_VERSION, count: DECK.length, majorElementVersion: MAJOR_ELEMENT_VERSION } },
  );

  // ============================================================ provenance 3
  prov(
    'tarot.spread.resolve',
    `spreadId=${spread.id} → positions[] 来源=${spread.source}，k=${k}，` +
      `meaningTag 列表=[${spread.positions.map((p) => p.meaningTag).join(',')}]`,
    'tarot.spread.' + spread.id + '@v1',
    undefined,
    { output: spread.positions.map((p) => ({ ...p })) },
  );

  // ============================================================ provenance 4
  const reversalSeed = mix64(seedU64 ^ domainSepBig);
  prov(
    'tarot.rng.init',
    `rngVersion=${rngVersion}，主种子=${seedStr}，DOMAIN_SEP=${domainSepHex}，` +
      (effectiveReversed
        ? `初始化 reversalStream，逆位种子=mix64(seed XOR DOMAIN_SEP)=${reversalSeed.toString(10)}`
        : '未初始化逆位流（allowReversed=false / reversalMethod=none）'),
    'tarot.rng@' + rngVersion,
    RNG_VERSION,
    {
      config: {
        shuffleSeed: seedStr,
        reversalInitialized: effectiveReversed,
        reversalSeed: effectiveReversed ? reversalSeed.toString(10) : null,
        DOMAIN_SEP: domainSepHex,
      },
    },
  );

  // ============================================================ provenance 5
  const shuffleStream = createSplitMix64(seedU64);
  const a = enumerateDeck().map((c) => c.id);
  const shuffleLog = [];
  if (drawMethod === 'fisher-yates-permute') {
    for (let i = DECK.length - 1; i >= 1; i--) {
      const j = shuffleStream.randBelow(i + 1);
      shuffleLog.push({ i, n: i + 1, j });
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
  } else {
    for (let pos = 0; pos < k; pos++) {
      const off = shuffleStream.randBelow(DECK.length - pos);
      const j = pos + off;
      shuffleLog.push({ i: pos, n: DECK.length - pos, j });
      const tmp = a[pos];
      a[pos] = a[j];
      a[j] = tmp;
    }
  }
  const shuffleRejections = shuffleStream.rejections;
  prov(
    'tarot.rng.shuffle',
    `drawMethod=${drawMethod}，完整洗牌序列 (i,n,j) 共 ${shuffleLog.length} 步，前 7 步=` +
      JSON.stringify(shuffleLog.slice(0, 7)) +
      `，randBelow 拒绝采样次数=${shuffleRejections}，perm[0..${k - 1}]=[${a.slice(0, k).join(',')}]`,
    'tarot.shuffle@v1',
    undefined,
    {
      output: {
        steps: shuffleLog,
        stepsHash: 'sha256:' + sha256Hex(canonicalJson(shuffleLog)),
        rejections: shuffleRejections,
        permHead: a.slice(0, k),
      },
    },
  );

  // ============================================================ provenance 6
  prov(
    'tarot.draw.positions',
    `每位 pos → perm 下标 pos → cardId：${spread.positions.map((p, i) => `${p.index}:${a[i]}`).join('、')}；` +
      `不放回约束=${drawMethod === 'fisher-yates-permute'}，allowDuplicateCards=${cfg.allowDuplicateCards}`,
    'tarot.draw@v1',
    undefined,
    { output: spread.positions.map((p, i) => ({ index: p.index, permIndex: i, cardId: a[i] })) },
  );

  // ============================================================ provenance 7
  const reversalStream = effectiveReversed ? createSplitMix64(reversalSeed) : null;
  const rSeq = [];
  for (let i = 0; i < k; i++) rSeq.push(reversalStream ? reversalStream.randBelow(2) : 0);
  prov(
    'tarot.reversal',
    effectiveReversed
      ? `allowReversed=true，reversalMethod=${effectiveMethod}，逆位流每位取值 r=[${rSeq.join(',')}]，` +
        `orientation=[${rSeq.map((r) => (r === 1 ? 'reversed' : 'upright')).join(',')}]`
      : `allowReversed=false / reversalMethod=none：未初始化逆位流，全部 upright`,
    'tarot.reversal@v1',
    undefined,
    { output: { initialized: !!reversalStream, r: effectiveReversed ? rSeq : [] } },
  );

  // ============================================================ provenance 8
  const meanings = spread.positions.map((p, i) => lookupMeaning(a[i]));
  prov(
    'tarot.corpus.lookup',
    `corpusVersion=${CORPUS_VERSION}，逐 cardId 关键词/元素/数字/正逆位倾向 id/sourceRef：` +
      meanings.map((m) => `${m.cardId}:${m.keywords.join('/')}|${m.element}|${m.number}|${m.uprightTendencyId}`).join('；'),
    'tarot.meanings@' + CORPUS_VERSION,
    undefined,
    { output: meanings },
  );

  // ============================================================ 位置构造
  const positions = spread.positions.map((p, i) => {
    const m = meanings[i];
    const orientation = rSeq[i] === 1 ? 'reversed' : 'upright';
    return {
      index: p.index,
      name: p.name,
      meaningTag: p.meaningTag,
      cardId: m.cardId,
      orientation,
      keywords: m.keywords.slice(),
      element: m.element,
      number: m.number,
      uprightTendencyId: m.uprightTendencyId,
      reversedTendencyId: m.reversedTendencyId,
      corpusRef: m.sourceRef,
      comboTag: `${p.meaningTag}|${m.cardId}|${orientation}`,
      elementPositionTag: `${m.element}|${p.meaningTag}`,
      suitPositionTag: `${m.suit || 'major'}|${p.meaningTag}`,
    };
  });

  // ============================================================ 派生统计
  const majorCount = positions.filter((p) => p.cardId.startsWith('major.')).length;
  const suitCounts = { wands: 0, cups: 0, swords: 0, pentacles: 0 };
  const elementCounts = { fire: 0, water: 0, air: 0, earth: 0 };
  for (const p of positions) {
    if (p.cardId.startsWith('major.')) continue;
    const suit = p.cardId.split('.')[0];
    if (suit in suitCounts) suitCounts[suit]++;
    if (p.element in elementCounts) elementCounts[p.element]++;
  }
  // 大阿卡那元素按 corpus 表计入元素分布
  for (const p of positions) {
    if (p.cardId.startsWith('major.') && p.element in elementCounts) elementCounts[p.element]++;
  }
  const reversedCount = positions.filter((p) => p.orientation === 'reversed').length;
  const statistics = {
    majorCount,
    majorRatio: round4(majorCount / k),
    suitCounts,
    elementCounts,
    reversedCount,
  };

  prov(
    'tarot.statistics',
    `majorCount=${majorCount}（cardId 以 major. 开头计数），majorRatio=round4(${majorCount}/${k})=${statistics.majorRatio}，` +
      `suitCounts=${canonicalJson(suitCounts)}（大阿卡那不计花色），` +
      `elementCounts=${canonicalJson(elementCounts)}（大阿卡那按 ${MAJOR_ELEMENT_VERSION} 计入），` +
      `reversedCount=${reversedCount}；全部为纯描述性统计，不含倾向性结论`,
    'tarot.stats@v1',
    undefined,
    { output: statistics },
  );

  // ============================================================ provenance 10 / visualTokens
  for (const p of positions) {
    const m = meanings[p.index];
    const cardToken = m.category === 'major' ? 'card.major' : m.category === 'court' ? 'card.court' : 'card.pip';
    const pieces = [cardToken];
    if (m.suit) pieces.push('suit.' + m.suit);
    pieces.push('element.' + m.element);
    pieces.push('number.' + m.number);
    pieces.push(p.orientation === 'reversed' ? 'reversed' : 'upright');
    pieces.push('position.' + p.meaningTag);
    for (const t of pieces) if (!visualTokens.includes(t)) visualTokens.push(t);
  }
  prov(
    'tarot.visualTokens',
    `输出 token 全集=[${visualTokens.join(',')}]；只含语义角色（card.major/court/pip、suit.*、element.*、number.*、reversed/upright、position.*），` +
      `绝不含色值；牌面图像未内嵌、未分发，deck.imageLicense=${cfg['deck.imageLicense']}`,
    'tarot.visualTokens@v1',
    undefined,
    { output: visualTokens.slice() },
  );

  // ============================================================ inputHash / chartHash / Snapshot
  const canonicalInput = {
    question,
    spreadId: spread.id,
    positions: spread.positions,
    k,
    deckId,
    corpusVersion: cfg.corpusVersion,
    seed: seedStr,
    seedSource,
    seedNormalize: cfg['seed.normalize'],
    allowReversed: allowReversedRaw,
    effectiveReversed,
    reversalMethod: effectiveMethodInput,
    drawMethod,
    rngVersion,
    DOMAIN_SEP: domainSepHex,
    allowDuplicateCards: cfg.allowDuplicateCards,
    cutCardEnabled: cfg.cutCardEnabled,
    significatorEnabled: cfg.significatorEnabled,
    extraCardsPolicy: cfg.extraCardsPolicy,
    deckImageLicense: cfg['deck.imageLicense'],
  };
  const inputHash = 'sha256:' + sha256Hex(canonicalJson(canonicalInput));
  const configFingerprint = sha256Hex(canonicalJson(cfg)).slice(0, 16);

  const snapshot = {
    engineVersion: ENGINE_VERSION,
    ruleSetVersion: RULE_SET_VERSION,
    rngVersion,
    deckVersion: DECK_VERSION,
    corpusVersion: CORPUS_VERSION,
    majorElementVersion: MAJOR_ELEMENT_VERSION,
    seed: seedStr,
    inputHash,
    chartHash: null,
    configFingerprint,
    schemaVersion: SCHEMA_VERSION,
    allowReversed: allowReversedRaw,
    effectiveReversed,
    reversalMethod: effectiveMethodInput,
    effectiveReversalMethod: effectiveMethod,
    drawMethod,
    DOMAIN_SEP: domainSepHex,
    allowDuplicateCards: cfg.allowDuplicateCards,
    cutCardEnabled: cfg.cutCardEnabled,
    significatorEnabled: cfg.significatorEnabled,
    extraCardsPolicy: cfg.extraCardsPolicy,
    seedSource,
  };

  const data = {
    schemaVersion: SCHEMA_VERSION,
    spread: {
      id: spread.id,
      k,
      ruleId: 'tarot.spread.' + spread.id + '@v1',
      source: spread.source,
      positions: spread.positions.map((p) => ({ ...p })),
    },
    deck: {
      id: deckId,
      count: DECK.length,
      corpusVersion: CORPUS_VERSION,
      majorElementVersion: MAJOR_ELEMENT_VERSION,
    },
    seed: seedStr,
    notes,
    positions,
    statistics,
    // Chart.data 保留与 Chart 顶层同一数组引用（不复制、不双份漂移）
    provenance,
    visualTokens,
    meta: {
      engineVersion: ENGINE_VERSION,
      ruleSetVersion: RULE_SET_VERSION,
      rngVersion,
      deckVersion: DECK_VERSION,
      corpusVersion: CORPUS_VERSION,
      seed: seedStr,
      inputHash,
      chartHash: null,
      configFingerprint,
      snapshot,
    },
  };

  // chartHash 只覆盖盘面：排除 meta.chartHash 自身、meta.snapshot 与 meta.inputHash
  // （inputHash 含 question，而 question 只进 inputHash，不得进入 chartHash）。
  const chartForHash = {
    ...data,
    meta: { ...data.meta },
  };
  delete chartForHash.meta.chartHash;
  delete chartForHash.meta.snapshot;
  delete chartForHash.meta.inputHash;
  const chartHash = 'sha256:' + sha256Hex(canonicalJson(chartForHash));
  data.meta.chartHash = chartHash;
  snapshot.chartHash = chartHash;

  return {
    module: 'tarot',
    layoutKind: 'spread',
    data,
    provenance,
    visualTokens,
    disclaimerId: DISCLAIMER_ID,
  };
}

export const _internal = {
  MASK64,
  GOLDEN,
  MIX1,
  MIX2,
  DOMAIN_SEP_BIG,
  SUITS,
  COURTS,
  SUIT_ELEMENT,
  ALLOWED_CONFIG_KEYS,
  mod,
  round6,
  round4,
  canonicalJson,
  utf8Bytes,
  sha256Hex,
  fnv1a64,
  mix64,
  createSplitMix64,
  enumerateDeck,
  resolveSpread,
  normalizeSeed,
  parseDomainSep,
  lookupMeaning,
  DECK,
  SPREADS,
  KEYWORD_TAGS,
  MAJOR_ELEMENT,
  DEFAULT_CONFIG,
};
