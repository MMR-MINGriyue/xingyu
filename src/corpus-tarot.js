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
 */

const DISCLAIMER_ID = 'guanxiang.disclaimer.base';
const DISCLAIMER_TEXT = '本工具用于文化研习与自我反思，不构成预测或任何决策依据。';
const CORPUS_VERSION = 'corpus.tarot.rule@v0';

/** 元素的中性释义 */
const ELEMENT_GLOSS = {
  fire: '塔罗传统里，火元素常对应行动、意志与外显的表达',
  water: '塔罗传统里，水元素常对应感受、关系与内在的流动',
  air: '塔罗传统里，风元素常对应思维、沟通与概念的辨析',
  earth: '塔罗传统里，土元素常对应落实、资源与可感的结构',
};

/** 正逆位的中性释义 */
const ORIENTATION_GLOSS = {
  upright: '正位只表示逆位流取值为 0，本身不带好坏评价',
  reversed: '逆位只表示逆位流取值为 1，本身不带好坏评价',
};

/** 牌类别的中性释义 */
const CATEGORY_GLOSS = {
  major: '大阿卡那在传统上是一组贯穿性的主题牌，编号 00–21',
  court: '宫廷牌以人物角色作结构标签（page/knight/queen/king）',
  pip: '数字牌以花色内的序号 01–10 作结构标签',
};

/** 位置语义标签的中性释义（只描述标签本身，不写吉凶） */
const MEANING_TAG_GLOSS = {
  core: 'core：本次抽牌的核心位',
  past: 'past：过去视角',
  present: 'present：现状视角',
  future: 'future：未来视角',
  challenge: 'challenge：挑战视角',
  foundation: 'foundation：根基视角',
  conscious: 'conscious：可能/意识层面视角',
  'near-future': 'near-future：近前视角',
  self: 'self：自我视角',
  environment: 'environment：环境视角',
  hopes: 'hopes：希望与关切视角',
  outcome: 'outcome：综合取向视角',
};

/** 花色分布项的口径说明 */
const SUIT_GLOSS = {
  wands: '权杖（wands）属火元素组',
  cups: '圣杯（cups）属水元素组',
  swords: '宝剑（swords）属风元素组',
  pentacles: '星币（pentacles）属土元素组',
};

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

  /* ── 牌阵与位置 ─────────────────────────────────────────────────── */
  if (inLens('positions')) {
    push(
      'tarot.spread.overview',
      `本次使用牌阵「${spread.id || '—'}」，共 ${spread.k == null ? positions.length : spread.k} 个位置。` +
        `位置语义依次为：${positions.map((p) => `${p.index}:${p.name}（${p.meaningTag}）`).join('、')}。` +
        `牌阵只定位置语义标签，不改变抽出的牌序列。`,
      ['tarot.spread.resolve', 'corpus.tarot.spreads.v1'],
    );

    for (const p of positions) {
      push(
        'tarot.position.' + p.index + '.' + p.meaningTag,
        `第 ${p.index} 位「${p.name}」（${p.meaningTag}）抽出 ${p.cardId}，${p.orientation === 'reversed' ? '逆位' : '正位'}。` +
          `关键词短标签为 ${p.keywords.join(' / ')}，元素 ${p.element}，牌面序号 ${p.number}，` +
          `组合标签 ${p.comboTag}。${MEANING_TAG_GLOSS[p.meaningTag] || ''}`,
        ['tarot.draw.positions', 'tarot.corpus.lookup', 'corpus.tarot.meanings.v1'],
      );
    }
  }

  /* ── 逐牌结构说明 ───────────────────────────────────────────────── */
  if (inLens('cards')) {
    for (const p of positions) {
      push(
        'tarot.card.' + p.index,
        `位置 ${p.index} 的牌 ${p.cardId}：${ORIENTATION_GLOSS[p.orientation] || ''} ` +
          `${p.element in ELEMENT_GLOSS ? ELEMENT_GLOSS[p.element] : ''}。` +
          `正位倾向引用 id 为 ${p.uprightTendencyId}，逆位倾向引用 id 为 ${p.reversedTendencyId}，` +
          `出处 ${p.corpusRef}。这里只转述引用 id 与出处，不复制牌义书原文。`,
        ['tarot.corpus.lookup', 'corpus.tarot.meanings.v1', 'corpus.tarot.orientation.v1'],
      );
    }
  }

  /* ── 正逆位 ─────────────────────────────────────────────────────── */
  if (inLens('statistics')) {
    const rev = positions.filter((p) => p.orientation === 'reversed').length;
    push(
      'tarot.orientation.summary',
      `本次逆位张数为 ${rev}，正位张数为 ${positions.length - rev}（合计 ${positions.length}）。` +
        `${snapshot.effectiveReversed === false || snapshot.allowReversed === false
          ? '本次未启用逆位流，全为正位；' : ''}` +
        `逆位只表示独立逆位流的取值，不带趋势或好坏评价。`,
      ['tarot.reversal', 'corpus.tarot.orientation.v1'],
    );

    push(
      'tarot.stats.major',
      `大阿卡那 ${stats.majorCount == null ? '—' : stats.majorCount} 张，占比 ${stats.majorRatio == null ? '—' : stats.majorRatio}。` +
        `大阿卡那按 cardId 前缀 major. 计数，占比按「大阿卡那张数 / 位置数」计算并保留四位小数；` +
        `这是纯描述性统计，不带倾向判断。`,
      ['tarot.statistics', 'corpus.tarot.statistics.v1'],
    );

    const sc = stats.suitCounts || {};
    push(
      'tarot.stats.suits',
      `花色分布：${Object.keys(SUIT_GLOSS).map((s) => `${s}=${sc[s] == null ? 0 : sc[s]}`).join('，')}。` +
        `花色按 cardId 前缀计数，大阿卡那不计入花色。` +
        Object.keys(SUIT_GLOSS).map((s) => SUIT_GLOSS[s]).join('；') + '。',
      ['tarot.statistics', 'corpus.tarot.suit.v1'],
    );

    const ec = stats.elementCounts || {};
    push(
      'tarot.stats.elements',
      `元素分布：${Object.keys(ELEMENT_GLOSS).map((e) => `${e}=${ec[e] == null ? 0 : ec[e]}`).join('，')}。` +
        `小阿卡那按花色计元素，大阿卡那按语料元素表计入。` +
        Object.keys(ELEMENT_GLOSS).map((e) => `${e}：${ELEMENT_GLOSS[e]}`).join('；') + '。',
      ['tarot.statistics', 'corpus.tarot.element.v1'],
    );
  }

  /* ── 溯源与边界 ─────────────────────────────────────────────────── */
  push(
    'tarot.meta.replay',
    `本次种子为 ${d.seed == null ? '—' : d.seed}，随机算法版本 ${meta.rngVersion || '—'}，` +
      `规则集版本 ${meta.ruleSetVersion || '—'}，盘面指纹 ${meta.chartHash || '—'}。` +
      `同一 seed 与同一版本重算必得同一组牌与同一组正逆位；指纹不一致时应标注「重放差异」，不得静默覆盖。`,
    ['tarot.input.normalize', 'tarot.rng.init', 'corpus.tarot.replay.v1'],
  );

  push(
    'tarot.meta.boundary',
    '这里只描述牌阵结构、牌的编号与花色元素、正逆位取值和描述性统计，' +
      '不判断吉凶、不预言具体事件、不涉及健康或财务，也不给决策建议。' +
      '牌义版本、大阿卡那元素归属与是否用逆位在流派间有差异，这里只呈现可复核的结构信息；' +
      '牌面图像未内嵌、未分发，渲染请用单独授权的资源包或占位语义图形。',
    ['tarot.visualTokens', 'corpus.tarot.boundary.v1'],
  );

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
  ORIENTATION_GLOSS,
  CATEGORY_GLOSS,
  MEANING_TAG_GLOSS,
  SUIT_GLOSS,
  interpretTarot,
};

export { interpretTarot, DISCLAIMER_ID, DISCLAIMER_TEXT, CORPUS_VERSION, _internal };
