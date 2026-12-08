import React, { useState, useMemo } from 'react';
import { computeTarot, lookupMeaning } from '../tarot-engine.js';
import { interpretTarot } from '../corpus-tarot.js';
import { TAROT_ELEM_CN } from '../ui-tarot.js';
import {
  h, CardSlot, loadJson, saveJson, TODAY,
  LS_DAILY, LS_HISTORY, streakOf,
} from '../shared.js';

/* ───────────────────────── 今日 ───────────────────────── */
export default function TodayTab({ settings, saveEntry, go }) {
  const [daily, setDaily] = useState(() => loadJson(LS_DAILY, { date: '', cardId: null, reversed: false }));
  /* 挂载时若今天已有牌则直接展示；本次会话刚抽的牌保持背面，等用户翻 */
  const [flipped, setFlipped] = useState(() => {
    const d = loadJson(LS_DAILY, { date: '', cardId: null });
    return d.date === TODAY() && !!d.cardId;
  });
  const [history, setHistory] = useState(() => loadJson(LS_HISTORY, {}));
  const [mood, setMood] = useState(() => (loadJson(LS_HISTORY, {})[TODAY()] || {}).mood || '');
  const [moodSaved, setMoodSaved] = useState(false);
  const today = TODAY();
  const isToday = daily.date === today && !!daily.cardId;
  const streak = streakOf(history);

  const draw = () => {
    const seed = `${today}|daily`;
    const chart = computeTarot({ question: '今日指引', spreadId: 'single', deckId: 'rws-1909', randomSeed: seed, allowReversed: settings.allowReversed, reversalMethod: 'independent' });
    const pos = chart.data.positions[0];
    const next = { date: today, cardId: pos.cardId, orientation: pos.orientation, reversed: pos.orientation === 'reversed', chartHash: chart.data.meta.chartHash };
    setDaily(next); saveJson(LS_DAILY, next); setFlipped(false);
    // 仪式增强：抽牌即落一条当日 history（保留用户已写的心情）
    const prev = loadJson(LS_HISTORY, {})[today] || {};
    const hs = { ...loadJson(LS_HISTORY, {}), [today]: { cardId: pos.cardId, mood: prev.mood || '', note: prev.note || '' } };
    setHistory(hs); saveJson(LS_HISTORY, hs);
    setMood(prev.mood || ''); setMoodSaved(false);
  };

  const saveMood = () => {
    const hs = loadJson(LS_HISTORY, {});
    const prev = hs[today] || {};
    hs[today] = { ...prev, cardId: prev.cardId || daily.cardId, mood: mood.trim(), note: prev.note || '' };
    setHistory(hs); saveJson(LS_HISTORY, hs); setMoodSaved(true);
  };

  const reading = useMemo(() => {
    if (!isToday) return null;
    try {
      const chart = computeTarot({ question: '今日指引', spreadId: 'single', deckId: 'rws-1909', randomSeed: `${today}|daily`, allowReversed: settings.allowReversed, reversalMethod: 'independent' });
      return { chart, reading: interpretTarot(chart, { lens: 'structure' }) };
    } catch (_) { return null; }
  }, [isToday, today, settings.allowReversed]);

  const meaning = daily.cardId ? lookupMeaning(daily.cardId) : null;

  return h('div', null,
    h('h1', { className: 'pwa-title' }, '今日'),
    h('p', { className: 'pwa-sub' }, `${today} · 每天一张牌 · 连续 ${streak} 天`),

    !isToday
      ? h('div', { className: 'pwa-card', style: { textAlign: 'center', padding: '26px 16px' } },
          h('div', { style: { fontSize: '40px', opacity: .45, margin: '0 0 10px' } }, '☾'),
          h('div', { style: { fontSize: '14px', color: '#EAF1FB', margin: '0 0 6px' } }, '今天还没有抽牌'),
          h('p', { className: 'pwa-hint', style: { margin: '0 0 16px' } },
            '每日一张牌，由日期决定种子——同一天重开 App 拿到的是同一张牌。'),
          h('button', { className: 'pwa-btn primary block', onClick: draw }, '抽今日牌'),
        )
      : h('div', null,
          h('div', { className: 'pwa-card' },
            h('div', { className: 'pwa-card-t' }, '今日之牌'),
            h('div', { style: { display: 'flex', justifyContent: 'center', margin: '6px 0 12px' } },
              h('div', { style: { width: '150px' } },
                h(CardSlot, {
                  cardId: daily.cardId, reversed: daily.reversed, faceUp: flipped,
                  keywords: meaning ? meaning.keywords : null,
                  onClick: flipped ? null : () => setFlipped(true),
                }),
              ),
            ),
            !flipped
              ? h('button', { className: 'pwa-btn primary block', onClick: () => setFlipped(true) }, '翻牌')
              : null,
            flipped && meaning
              ? h('div', null,
                  h('div', { className: 'pwa-meta' }, `元素 ${TAROT_ELEM_CN[meaning.element] || meaning.element} · ${meaning.category === 'major' ? '大阿卡那' : meaning.category === 'court' ? '宫廷牌' : '数字牌'}`),
                )
              : null,
          ),
          flipped
            ? h('div', { className: 'pwa-card' },
                h('div', { className: 'pwa-card-t' }, '一句话心情'),
                h('div', { className: 'pwa-field' },
                  h('textarea', {
                    className: 'pwa-textarea', value: mood, maxLength: 140,
                    placeholder: '今天这张牌，让你想到了什么？（可留空）',
                    onChange: (e) => { setMood(e.target.value); setMoodSaved(false); },
                  }),
                ),
                h('button', { className: 'pwa-btn block', onClick: saveMood, disabled: moodSaved },
                  moodSaved ? '已记下' : '记下心情'),
                h('p', { className: 'pwa-hint' }, '心情只存在本机，作为这一天仪式的注脚。'),
              )
            : null,
          flipped && reading
            ? h('div', { className: 'pwa-card' },
                h('div', { className: 'pwa-card-t' }, `解读 · ${reading.reading.items.length} 条`),
                h('div', { className: 'pwa-reading' },
                  reading.reading.items.map((it, i) => h('div', { key: it.id || i, className: 'it' },
                    h('div', { className: 't' }, it.title),
                    h('div', { className: 'x' }, it.text),
                    it.basis && it.basis.length ? h('div', { className: 'b' }, '依据：' + it.basis.join(' · ')) : null,
                  )),
                ),
                h('button', {
                  className: 'pwa-btn block', style: { marginTop: '10px' },
                  onClick: () => {
                    saveEntry({
                      art: 'tarot', artLabel: '塔罗', title: `今日 · ${today}`,
                      input: { question: '今日指引', spreadId: 'single', randomSeed: `${today}|daily`, allowReversed: settings.allowReversed },
                      chartData: reading.chart.data, reading: reading.reading,
                      chartHash: reading.chart.data.meta.chartHash,
                    });
                    go('records');
                  },
                }, '存入记录'),
              )
            : null,
          h('p', { className: 'pwa-hint' }, '今日牌只是当天的一个文化研习切入点，不构成预测或决策依据。'),
        ),
  );
}
