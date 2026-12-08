import { computeTarot, ENGINE_VERSION as TAROT_EV } from './tarot-engine.js';
import { interpretTarot, DISCLAIMER_TEXT as TAROT_DT } from './corpus-tarot.js';
import { buildTarotPrompt, PROMPT_VERSION as TAROT_PV } from './prompt-tarot.js';

export function runCoreSmoke() {
  const out = {};
  // 塔罗：三张牌阵，seed 20261113，复现真实盘面
  const t = computeTarot({ question: '', spreadId: 'three-card', deckId: 'rws-1909', randomSeed: 20261113, allowReversed: false });
  const tr = interpretTarot(t, { lens: 'structure' });
  const tp = buildTarotPrompt(t, tr, {});
  out.tarot = {
    engine: TAROT_EV,
    cards: (t.data?.positions || []).map((p) => p.cardId),
    hash: t.data?.meta?.chartHash || t.meta?.chartHash || '',
    readingCount: (tr.items || []).length,
    promptVersion: TAROT_PV,
    promptChars: tp.text.length,
    disclaimer: TAROT_DT,
  };
  return out;
}
