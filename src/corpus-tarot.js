/**
 * 观象 · 塔罗规则库解读层
 *
 * 设计纪律（与八字、梅花、紫微、六爻解读层一致）：
 *  - 只做「结构化转述 + 传统术语释义」，不下吉凶断语；
 *  - 每条结论必须带 basis（可追溯到 provenance step 或 corpus ruleId），
 *    无法追溯的条目整条丢弃，不允许无依据的自由发挥；
 *  - 不输出宿命论、疾病灾祸、财务盈亏一类断言；
 *  - 语料为自写中性释义，不复制牌义书原文，不含牌面图像。
 *
 * 牌义来源只存 rule id / 短标签 / 出处（由引擎写入 Chart.data.positions），
 * 本层只把这些既得字段转述成可复核的结构说明。
 *
 * 文案口径 v3（精简·全中文）：
 *  - 条目合并：位置条与逐牌条合成一条、统计四条合成一条、边界说明并入牌阵概览，
 *    单张 / 三张 / 十字阵由 9 / 13 / 27 条降为 3 / 5 / 12 条；
 *  - 「可复现性」不再占正文条目，改为界面里默认折叠的「核对信息」（种子 + 指纹）；
 *  - 依据行改用中文（item.basisCn），英文 step / ruleId 仍保留在 item.basis 供导出提示词核对；
 *  - 事实字段（牌名/关键词/元素/数值/指纹/basis）一个不少，只改「怎么说」与「说几条」。
 */

const DISCLAIMER_ID = 'guanxiang.disclaimer.base';
const DISCLAIMER_TEXT = '本工具用于文化研习与自我反思，不构成预测或任何决策依据。';
const CORPUS_VERSION = 'corpus.tarot.rule@v0';

/* ── 中文牌名 / 牌阵名（本地映射，不反向 import ui 以免循环依赖） ── */
const MAJOR_NAMES = ['愚者','魔术师','女祭司','女皇','皇帝','教皇','恋人','战车','力量','隐者',
  '命运之轮','正义','倒吊人','死神','节制','恶魔','高塔','星星','月亮','太阳','审判','世界'];
const SUIT_NAMES = { wands:'权杖', cups:'圣杯', swords:'宝剑', pentacles:'星币' };
const COURT_NAMES = { page:'侍从', knight:'骑士', queen:'王后', king:'国王' };
const ELEM_CN = { fire:'火', water:'水', air:'风', earth:'土' };
const NUM_CN = ['','一','二','三','四','五','六','七','八','九','十'];
const SPREAD_NAMES = { single:'单张', 'three-card':'三张牌', 'celtic-cross':'凯尔特十字' };

function cardName(id) {
  const m = /^(major|wands|cups|swords|pentacles)\.(.*)$/.exec(id || '');
  if (!m) return id || '';
  if (m[1] === 'major') {
    const i = parseInt(m[2], 10);
    return MAJOR_NAMES[i] || ('大阿卡那 ' + m[2]);
  }
  const suit = SUIT_NAMES[m[1]] || m[1];
  if (COURT_NAMES[m[2]]) return suit + COURT_NAMES[m[2]];
  const num = parseInt(m[2], 10);
  return suit + (NUM_CN[num] || m[2]);
}

/** 元素的中性释义（自然语气） */
const ELEMENT_GLOSS = {
  fire: '火元素常与行动、意志和外在表达相连',
  water: '水元素常与感受、关系和内在流动相连',
  air: '风元素常与思维、沟通和概念辨析相连',
  earth: '土元素常与落实、资源和可感的结构相连',
};
/** 元素的一句话气质（用于统计卡） */
const ELEMENT_TRAIT = {
  fire: '火偏行动', water: '水偏感受', air: '风偏思考', earth: '土偏落实',
};

/** 正逆位的中性释义（自然语气，去「逆位流取值为 0/1」技术腔） */
const ORIENTATION_GLOSS = {
  upright: '正位只是牌面朝向，不代表结果好坏',
  reversed: '逆位只是牌面朝向，不代表结果好坏',
};
const ORIENTATION_POSE = { upright:'正向', reversed:'逆向' };

/** 牌类别的中性释义 */
const CATEGORY_GLOSS = {
  major: '大阿卡那在传统上是一组贯穿性的主题牌，编号 00–21',
  court: '宫廷牌以人物角色作结构标签（侍从/骑士/王后/国王）',
  pip: '数字牌以花色内的序号 01–10 作结构标签',
};

/** 位置语义标签的自然释义（只描述标签本身，不写吉凶） */
const MEANING_TAG_GLOSS = {
  core: '这是本次的核心位',
  past: '回望过去',
  present: '看当下',
  future: '望未来',
  challenge: '这是眼前的挑战',
  foundation: '这是根基所在',
  conscious: '这是意识层面的可能',
  'near-future': '这是近前的事',
  self: '这是自我这一面',
  environment: '这是周遭的环境',
  hopes: '这是希望与关切',
  outcome: '这是综合的取向',
};

/** 花色的中性释义（统计卡用短句） */
const SUIT_GLOSS = {
  wands: '权杖属火', cups: '圣杯属水', swords: '宝剑属风', pentacles: '星币属土',
};

/**
 * 依据（basis）的中文说法：界面只给读者看中文，英文 step / ruleId 仍保留在
 * item.basis 里供导出提示词与溯源核对，两者一一对应，不丢信息。
 */
const BASIS_CN = {
  'tarot.input.normalize': '输入规整',
  'tarot.rng.init': '随机种子',
  'tarot.spread.resolve': '牌阵规则',
  'tarot.draw.positions': '抽牌位置',
  'tarot.reversal': '正逆位规则',
  'tarot.corpus.lookup': '牌义查表',
  'tarot.statistics': '数量统计',
  'tarot.visualTokens': '牌面要素',
};
function basisCn(b) {
  if (BASIS_CN[b]) return BASIS_CN[b];
  return /^corpus\./i.test(b) ? '规则库释义' : b;
}

function interpretTarot(chart, opts) {
  const options = opts || {};
  const lens = options.lens || 'structure';
  const d = chart && chart.data;
  if (!d) throw new Error('interpretTarot: chart.data 缺失');

  const items = [];
  const provSteps = new Set((chart.provenance || []).map((p) => p.step));

  function stepExists(s) {
    return provSteps.has(s);
  }

  function push(id, text, basis, extra) {
    const bs = (basis || []).filter((b) => stepExists(b) || /^corpus\.[a-z0-9.\-_]+$/i.test(b));
    if (bs.length === 0) return; // 无可追溯依据 → 整条丢弃
    items.push({
      id,
      text,
      basis: bs,
      /* 界面展示用中文依据；去重后保持出现顺序 */
      basisCn: bs.map(basisCn).filter((v, i, arr) => arr.indexOf(v) === i),
      source: 'rule',
      ruleId: 'tarot.interpret.' + id.replace(/^tarot\./, '') + '@v1',
      disclaimerId: DISCLAIMER_ID,
      corpusVersion: CORPUS_VERSION,
      ...(extra || {}),
    });
  }

  const spread = d.spread || {};
  const positions = d.positions || [];
  const stats = d.statistics || {};
  const meta = d.meta || {};
  const snapshot = meta.snapshot || {};

  const inLens = (name) => lens === 'structure' || lens === name;

  /* ── 牌阵概览（含边界说明；原先「可复现性」一条移到界面折叠的核对信息里） ── */
  if (inLens('positions')) {
    const spreadLabel = SPREAD_NAMES[spread.id] || spread.id || '—';
    const k = spread.k == null ? positions.length : spread.k;
    push(
      'tarot.spread.overview',
      `这次用「${spreadLabel}」牌阵，共 ${k} 个位置：${positions.map((p) => p.name).join('、')}。` +
        `牌阵只安排每个位置的含义，不会改变抽出来的牌。` +
        `这里只呈现牌名、元素、正逆位和数量这些可核对的信息，不判吉凶、不预言事件，也不替你做决定。` +
        `正位、逆位只是牌面朝向，不代表结果好坏。`,
      ['tarot.spread.resolve', 'tarot.visualTokens', 'corpus.tarot.spreads.v1', 'corpus.tarot.boundary.v1'],
      { title: '牌阵概览' },
    );
  }

  /* ── 每个位置一条：位置含义 + 牌名 + 正逆位 + 关键词 + 元素气质 ──
     位置条与逐牌条合并（原每张牌两条 → 一条）；「逐牌」视角只显示这组条目。 */
  if (inLens('positions') || inLens('cards')) {
    for (const p of positions) {
      const pose = p.orientation === 'reversed' ? '逆位' : '正位';
      const kws = (p.keywords || []).length ? `带着「${p.keywords.join('、')}」的意味，` : '';
      push(
        'tarot.position.' + p.index + '.' + p.meaningTag,
        `${MEANING_TAG_GLOSS[p.meaningTag] || '这一位'}：${cardName(p.cardId)}（${pose}），` +
          `${kws}属${ELEM_CN[p.element] || p.element}元素——${ELEMENT_GLOSS[p.element] || ''}。`,
        ['tarot.draw.positions', 'tarot.corpus.lookup', 'tarot.reversal',
          'corpus.tarot.meanings.v1', 'corpus.tarot.orientation.v1'],
        { title: `${p.name} · ${cardName(p.cardId)}` },
      );
    }
  }

  /* ── 结构统计（原正逆位/大阿卡那/花色/元素四条合成一条） ── */
  if (inLens('statistics')) {
    const n = positions.length;
    const rev = positions.filter((p) => p.orientation === 'reversed').length;
    const noReversed = snapshot.effectiveReversed === false || snapshot.allowReversed === false;
    const sc = stats.suitCounts || {};
    const suitsWithCards = Object.keys(SUIT_GLOSS).filter((s) => (sc[s] || 0) > 0);
    const suitsText = suitsWithCards.length
      ? suitsWithCards.map((s) => `${SUIT_NAMES[s]} ${sc[s]} 张`).join('、')
      : '四花色均未见';
    const ec = stats.elementCounts || {};
    const elemsWithCards = Object.keys(ELEMENT_GLOSS).filter((e) => (ec[e] || 0) > 0);
    const elemsText = elemsWithCards.length
      ? elemsWithCards.map((e) => `${ELEM_CN[e]} ${ec[e]}`).join('、')
      : '各元素均未见';
    push(
      'tarot.stats.summary',
      `${n} 张牌里 ${rev} 张逆位、${n - rev} 张正位${noReversed ? '（本次未开启逆位）' : ''}；` +
        `大阿卡那 ${stats.majorCount == null ? '—' : stats.majorCount} 张；花色 ${suitsText}；元素 ${elemsText}。` +
        `以上只是数量统计，不代表倾向或吉凶。`,
      ['tarot.statistics', 'tarot.reversal', 'corpus.tarot.statistics.v1',
        'corpus.tarot.suit.v1', 'corpus.tarot.element.v1', 'corpus.tarot.orientation.v1'],
      { title: '结构统计' },
    );
  }

  return {
    items,
    meta: {
      lens,
      module: 'tarot',
      corpusVersion: CORPUS_VERSION,
      itemCount: items.length,
      chartHash: meta.chartHash || null,
      ruleItemCount: items.length,
      aiItemCount: 0,
      aiStatus: 'disabled',
      aiNote: 'AI 解读需导出提示词交外部 AI（v1.1 路线），本版本只输出规则库条目。',
      generatedBy: 'rule-only',
    },
    disclaimerId: DISCLAIMER_ID,
    disclaimerText: DISCLAIMER_TEXT,
  };
}

const _internal = {
  DISCLAIMER_ID,
  DISCLAIMER_TEXT,
  CORPUS_VERSION,
  ELEMENT_GLOSS,
  ELEMENT_TRAIT,
  ORIENTATION_GLOSS,
  CATEGORY_GLOSS,
  MEANING_TAG_GLOSS,
  SUIT_GLOSS,
  cardName,
  interpretTarot,
};

export { interpretTarot, DISCLAIMER_ID, DISCLAIMER_TEXT, CORPUS_VERSION, _internal };
