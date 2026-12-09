/**
 * 观象 · 塔罗 AI 提示词拼装层（纯本地，不联网）
 *
 * 设计纪律：
 *  - 只把已算好的 Chart 与规则层 Reading 转述为 Markdown，不重新计算任何术数结果；
 *  - 默认不包含用户 question（includeQuestion=false）；需要时可选开启，
 *    maskTime=true 时对文本中的日期时间做脱敏；
 *  - 7 条硬性约束约束外部 AI 不得宿命化、不得下具体断言、每条结论须引用 basis；
 *  - 结尾逐字重复免责声明。
 */

const PROMPT_VERSION = 'prompt.tarot@v1';
const PROMPT_DISCLAIMER = '本工具用于文化研习与自我反思，不构成预测或任何决策依据。';

/** Markdown 单元格转义：竖线与换行 */
function cell(value) {
  if (value == null) return '';
  return String(value).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

/** 生成 Markdown 表格 */
function table(headers, rows) {
  const head = '| ' + headers.map(cell).join(' | ') + ' |';
  const sep = '| ' + headers.map(() => '---').join(' | ') + ' |';
  const body = rows.map((r) => '| ' + r.map(cell).join(' | ') + ' |');
  return [head, sep, ...body].join('\n');
}

/** 对文本做日期时间脱敏（塔罗无时间字段，此处只处理 question 中可能出现的字面日期） */
function redact(text) {
  if (!text) return text;
  return String(text)
    .replace(/\b\d{4}[-/年]\d{1,2}[-/月]\d{1,2}日?\b/g, '【日期已脱敏】')
    .replace(/\b\d{1,2}:\d{2}(:\d{2})?\b/g, '【时间已脱敏】')
    .replace(/\b\d{4}年\b/g, '【年份已脱敏】');
}

function buildTarotPrompt(chart, reading, opts) {
  const options = opts || {};
  const includeQuestion = options.includeQuestion === true;
  const maskTime = options.maskTime === true;
  const lens = options.lens || (reading && reading.meta && reading.meta.lens) || 'structure';

  const d = (chart && chart.data) || {};
  const spread = d.spread || {};
  const positions = d.positions || [];
  const stats = d.statistics || {};
  const meta = d.meta || {};
  const provenance = chart.provenance || [];
  const items = (reading && reading.items) || [];
  const provisionSteps = provenance.map((p) => p.step);

  const L = [];

  L.push('# 观象 · 塔罗结构解读提示词');
  L.push('');
  L.push('## 任务');
  L.push('下面是一份塔罗牌阵的结构化数据（由确定性算法生成）与一份规则库解读草稿。');
  L.push('请把它转述为一段连贯、克制、可复核的文化研习说明。你只做语言组织，不得新增牌义、不得改变任何事实字段。');
  L.push('');

  L.push('## 硬性约束（必须逐条遵守）');
  const hardConstraints = [
    '不得使用宿命论措辞，不得把牌面说成「命中注定」「一定会」或任何必然性结论。',
    '不得对健康、疾病、灾害、财务盈亏、具体事件的发生与否作出任何断言或预言。',
    '每条结论必须引用其依据（basis 或 provenance step / corpus ruleId），无法引用的结论一律删除。',
    '遇到语料或流派间存在差异之处明确标注「存疑」，不得替用户做单一化断言。',
    '不得引入本数据之外的信息（包括牌面图像细节、外部牌义书、用户画像或上下文猜测）。',
    '只描述结构、编号、花色元素、正逆位取值与描述性统计；明确这些数据不构成任何决策建议。',
    '输出末尾必须逐字包含下方免责声明，不得改写、删减或等价替换。',
  ];
  hardConstraints.forEach((c, i) => L.push(`${i + 1}. ${c}`));
  L.push('');

  // question 按规格不进入 Chart.data，只能由调用方经 opts.question 传入
  const question = options.question == null ? '' : String(options.question);
  if (includeQuestion && question) {
    L.push('## 用户问题（仅在显式开启时出现）');
    L.push(maskTime ? redact(question) : question);
    L.push('');
  }

  L.push('## 牌阵');
  L.push(table(['字段', '值'], [
    ['spread.id', spread.id],
    ['spread.k', spread.k == null ? positions.length : spread.k],
    ['spread.ruleId', spread.ruleId],
    ['deck.id', (d.deck || {}).id],
    ['deck.count', (d.deck || {}).count],
    ['seed', d.seed],
  ]));
  L.push('');

  L.push('## 位置与牌');
  L.push(table(['位置', '名称', '语义标签', 'cardId', 'orientation', '元素', '序号', '关键词标签', '组合标签', '正位倾向id', '逆位倾向id', 'corpusRef'],
    positions.map((p) => [p.index, p.name, p.meaningTag, p.cardId, p.orientation, p.element, p.number,
      (p.keywords || []).join(' / '), p.comboTag, p.uprightTendencyId, p.reversedTendencyId, p.corpusRef])));
  L.push('');

  L.push('## 描述性统计');
  const sc = stats.suitCounts || {};
  const ec = stats.elementCounts || {};
  L.push(table(['项', '值'], [
    ['majorCount', stats.majorCount],
    ['majorRatio', stats.majorRatio],
    ['reversedCount', stats.reversedCount],
    ['suitCounts.wands', sc.wands == null ? 0 : sc.wands],
    ['suitCounts.cups', sc.cups == null ? 0 : sc.cups],
    ['suitCounts.swords', sc.swords == null ? 0 : sc.swords],
    ['suitCounts.pentacles', sc.pentacles == null ? 0 : sc.pentacles],
    ['elementCounts.fire', ec.fire == null ? 0 : ec.fire],
    ['elementCounts.water', ec.water == null ? 0 : ec.water],
    ['elementCounts.air', ec.air == null ? 0 : ec.air],
    ['elementCounts.earth', ec.earth == null ? 0 : ec.earth],
  ]));
  L.push('以上统计为纯描述性计数，不表示倾向、吉凶或趋势。');
  L.push('');

  L.push('## 版本与指纹');
  L.push(table(['字段', '值'], [
    ['engineVersion', meta.engineVersion],
    ['ruleSetVersion', meta.ruleSetVersion],
    ['rngVersion', meta.rngVersion],
    ['deckVersion', meta.deckVersion],
    ['chartHash', meta.chartHash],
    ['corpusVersion', (reading && reading.meta && reading.meta.corpusVersion) || '—'],
  ]));
  L.push('同一 seed 与同一版本重算必得同一组牌与正逆位；指纹不一致时应标注「重放差异」。');
  L.push('');

  L.push('## 溯源（provenance，逐条可查）');
  L.push(table(['step', 'basis', 'ruleId', 'version'], provenance.map((p) => [p.step, p.basis, p.ruleId, p.version])));
  L.push('');

  L.push('## 规则库解读草稿（仅可转述，不得扩写事实）');
  if (items.length === 0) {
    L.push('（本次无规则库条目）');
  } else {
    items.forEach((it, i) => {
      L.push(`### ${i + 1}. ${it.title || it.id}${it.title ? `（${it.id}）` : ''}`);
      L.push(String(it.text || ''));
      L.push(`依据：${(it.basis || []).join('、') || '（无）'}；source=${it.source || 'rule'}；ruleId=${it.ruleId || '—'}`);
      L.push('');
    });
  }

  L.push('## 已知边界');
  L.push('- 牌义文本未内嵌、未分发；此处只有规则 id、短标签与出处引用。');
  L.push('- 大阿卡那元素归属、是否使用逆位、牌阵位置语义在不同流派间存在差异，本数据采用单一可复核口径。');
  L.push('- 牌面图像需使用单独授权的资源包或占位语义图形，本提示词不含任何图像。');
  L.push('');

  L.push('## 输出格式');
  L.push('1. 一段连贯说明（按位置顺序组织，只引用上述字段）。');
  L.push('2. 「存疑」小节：列出所有流派差异或数据不足处。');
  L.push('3. 结尾逐字附上免责声明。');
  L.push('');
  L.push(`> **免责声明**：${PROMPT_DISCLAIMER}`);

  const text = L.join('\n');
  return {
    text,
    meta: {
      promptVersion: PROMPT_VERSION,
      charCount: text.length,
      includeQuestion,
      maskTime,
      lens,
      chartHash: meta.chartHash || null,
      corpusVersion: (reading && reading.meta && reading.meta.corpusVersion) || '—',
      ruleItemCount: items.length,
      provenanceSteps: provisionSteps,
      module: 'tarot',
    },
  };
}

const _internal = {
  PROMPT_VERSION,
  PROMPT_DISCLAIMER,
  cell,
  table,
  redact,
  buildTarotPrompt,
};

export { buildTarotPrompt, PROMPT_VERSION, PROMPT_DISCLAIMER, _internal };
