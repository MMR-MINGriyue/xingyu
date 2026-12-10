import React, { useState, useMemo } from 'react';
import { computeTarot, lookupMeaning } from '../tarot-engine.js';
import { interpretTarot } from '../corpus-tarot.js';
import { TAROT_ELEM_CN } from '../ui-tarot.js';
import {
  h, CardSlot, loadJson, saveJson, TODAY,
  LS_DAILY, LS_HISTORY, streakOf,
} from '../shared.js';

/* 轻反思闭环：三个本地字段与 LS_HISTORY[date] 同层，缺省值在此集中兜底 */
const microActionOf = (r) => (r && typeof r.microAction === 'string' ? r.microAction : '');
const moodRatingOf = (r) => (r && Number.isInteger(r.moodRating) && r.moodRating >= 0 && r.moodRating <= 5 ? r.moodRating : 0);
const feedbackOf = (r) => (r && (r.feedback === 'useful' || r.feedback === 'useless') ? r.feedback : null);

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
  const [microDraft, setMicroDraft] = useState(() => microActionOf((loadJson(LS_HISTORY, {})[TODAY()] || {})));
  const [hintOpen, setHintOpen] = useState(false);
  const [checkOpen, setCheckOpen] = useState(false);
  const [saveError, setSaveError] = useState('');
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
    const hs = { ...loadJson(LS_HISTORY, {}), [today]: {
      cardId: pos.cardId, mood: prev.mood || '', note: prev.note || '',
      microAction: microActionOf(prev), moodRating: moodRatingOf(prev), feedback: feedbackOf(prev),
    } };
    setHistory(hs); saveJson(LS_HISTORY, hs);
    setMood(prev.mood || ''); setMoodSaved(false);
    setMicroDraft(microActionOf(prev));
  };

  const saveMood = () => {
    const hs = loadJson(LS_HISTORY, {});
    const prev = hs[today] || {};
    hs[today] = { ...prev, cardId: prev.cardId || daily.cardId, mood: mood.trim(), note: prev.note || '',
      microAction: microActionOf(prev), moodRating: moodRatingOf(prev), feedback: feedbackOf(prev) };
    setHistory(hs); saveJson(LS_HISTORY, hs); setMoodSaved(true);
  };

  const todayRecord = history[today] || {};
  const patchToday = (patch) => {
    const hs = loadJson(LS_HISTORY, {});
    const prev = hs[today] || {};
    hs[today] = { ...prev, cardId: prev.cardId || daily.cardId, mood: prev.mood || '', note: prev.note || '',
      microAction: microActionOf(prev), moodRating: moodRatingOf(prev), feedback: feedbackOf(prev), ...patch };
    setHistory(hs); saveJson(LS_HISTORY, hs);
  };
  const saveMicroAction = () => patchToday({ microAction: microDraft.trim() });
  const currentRating = moodRatingOf(todayRecord);
  const currentFeedback = feedbackOf(todayRecord);

  const reading = useMemo(() => {
    if (!isToday) return null;
    try {
      const chart = computeTarot({ question: '今日指引', spreadId: 'single', deckId: 'rws-1909', randomSeed: `${today}|daily`, allowReversed: settings.allowReversed, reversalMethod: 'independent' });
      return { chart, reading: interpretTarot(chart, { lens: 'structure' }) };
    } catch (_) { return null; }
  }, [isToday, today, settings.allowReversed]);

  const meaning = daily.cardId ? lookupMeaning(daily.cardId) : null;

  const ritualIndex = !isToday ? 0 : !flipped ? 1 : 2;
  const ritualSteps = ['抽牌', '翻牌', '心情'];
  const ritualBar = h('div', { className: 'ritual-steps', role: 'list', 'aria-label': '今日仪式步骤' },
    ritualSteps.map((label, i) => h('div', { key: label, className: 'rs-step', role: 'listitem' },
      h('span', { className: 'rs-n' + (i <= ritualIndex ? ' on' : '') }, String(i + 1)),
      h('span', { className: 'rs-t' }, label),
      i < ritualSteps.length - 1 ? h('span', { className: 'rs-sep', 'aria-hidden': 'true' }) : null)));

  return h('div', null,
    h('h1', { className: 'pwa-title' }, '今日'),
    h('p', { className: 'pwa-sub' }, `${today} · 每天一张牌 · 连续 ${streak} 天`),
    ritualBar,
    saveError ? h('div', { className: 'pwa-err', role: 'alert' }, saveError) : null,

    !isToday
      ? h('div', { className: 'pwa-card hero-stage', style: { textAlign: 'center', padding: '26px 16px' } },
          h('div', { className: 'hero-kicker' }, '每日一牌 · 星轨已定'),
          h('div', { style: { fontSize: '40px', opacity: .45, margin: '0 0 10px' } }, '☾'),
          h('div', { style: { fontSize: '14px', color: '#EAF1FB', margin: '0 0 6px' } }, '今天还没有抽牌'),
          h('p', { className: 'pwa-hint', style: { margin: '0 0 16px' } },
            '每日一张牌，由日期决定种子——同一天重开 App 拿到的是同一张牌。'),
          h('button', { className: 'pwa-btn primary block', onClick: draw }, '抽今日牌'),
        )
      : h('div', null,
          h('div', { className: 'pwa-card pwa-table hero-stage' },
            h('div', { className: 'hero-kicker' }, '每日一牌 · 星轨已定'),
            h('div', { className: 'pwa-card-t' }, '今日之牌'),
            h('div', { className: 'pwa-stage', style: { display: 'flex', justifyContent: 'center', margin: '6px 0 12px' } },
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
          flipped
            ? h('div', { className: 'pwa-card' },
                h('div', { className: 'pwa-card-t' }, '轻反思 · 今天的一个小动作'),
                h('div', { className: 'pwa-field' },
                  h('label', { htmlFor: 'pwa-micro-action' }, '今天的一个小动作（可留空）'),
                  h('input', {
                    id: 'pwa-micro-action', className: 'pwa-input', type: 'text',
                    value: microDraft, maxLength: 140,
                    placeholder: '例如：深呼吸三次，把注意力拉回此刻',
                    onChange: (e) => setMicroDraft(e.target.value),
                    onKeyDown: (e) => { if (e.key === 'Enter') saveMicroAction(); },
                  }),
                ),
                h('button', { className: 'pwa-btn block', onClick: saveMicroAction }, '记下小动作'),

                h('div', { style: { marginTop: '14px' } },
                  h('div', { className: 'pwa-hint' }, '此刻状态自评（1–5）'),
                  h('div', { className: 'pwa-row', role: 'group', 'aria-label': '此刻状态自评' },
                    [1, 2, 3, 4, 5].map((n) => h('button', {
                      key: n, type: 'button', className: 'pwa-chip' + (currentRating === n ? ' on' : ''),
                      style: { minHeight: '44px', minWidth: '44px' },
                      'aria-pressed': currentRating === n,
                      'aria-label': `自评 ${n} 分`,
                      onClick: () => patchToday({ moodRating: currentRating === n ? 0 : n }),
                    }, String(n))),
                  ),
                ),

                h('div', { style: { marginTop: '14px' } },
                  h('div', { className: 'pwa-hint' }, '这次解读对你有用吗？'),
                  h('div', { className: 'pwa-row' },
                    h('button', {
                      type: 'button', className: 'pwa-chip' + (currentFeedback === 'useful' ? ' on' : ''),
                      style: { minHeight: '44px' }, 'aria-pressed': currentFeedback === 'useful',
                      onClick: () => patchToday({ feedback: currentFeedback === 'useful' ? null : 'useful' }),
                    }, '这次解读对我有用'),
                    h('button', {
                      type: 'button', className: 'pwa-chip' + (currentFeedback === 'useless' ? ' on' : ''),
                      style: { minHeight: '44px' }, 'aria-pressed': currentFeedback === 'useless',
                      onClick: () => patchToday({ feedback: currentFeedback === 'useless' ? null : 'useless' }),
                    }, '暂时没用'),
                  ),
                ),

                h('button', {
                  type: 'button', className: 'pwa-chip', style: { marginTop: '12px', minHeight: '44px' },
                  'aria-expanded': hintOpen, 'aria-controls': 'pwa-calm-hint',
                  onClick: () => setHintOpen((v) => !v),
                }, hintOpen ? '收起 1 分钟稳定提示' : '需要静一静？看 1 分钟稳定提示'),
                hintOpen
                  ? h('p', { id: 'pwa-calm-hint', className: 'pwa-hint' },
                      '若此刻情绪较强，可先停 60 秒：慢慢吸气 4 拍、呼气 6 拍，把注意力放回呼吸。非医疗建议，仅作短时稳定。')
                  : null,

                h('p', { className: 'pwa-hint' }, '以上小动作、自评与反馈只存本机，不会上传，也不构成预测或决策依据。'),
              )
            : null,
          flipped && reading
            ? h('div', { className: 'pwa-card' },
                h('div', { className: 'pwa-card-t' }, `解读 · ${reading.reading.items.length} 条`),
                h('div', { className: 'pwa-reading' },
                  reading.reading.items.map((it, i) => h('div', { key: it.id || i, className: 'it' },
                    h('div', { className: 't' }, it.title),
                    h('div', { className: 'x' }, it.text),
                    it.basisCn && it.basisCn.length ? h('div', { className: 'b' }, '依据：' + it.basisCn.join(' · ')) : null,
                  )),
                ),
                h('button', {
                  type: 'button', className: 'pwa-chip', style: { marginTop: '10px' },
                  'aria-expanded': checkOpen, 'aria-controls': 'pwa-today-check',
                  onClick: () => setCheckOpen((v) => !v),
                }, checkOpen ? '收起核对信息' : '查看核对信息'),
                checkOpen
                  ? h('div', { id: 'pwa-today-check', style: { margin: '4px 0 12px' } },
                      h('div', { className: 'pwa-kv' }, h('span', null, '种子'),
                        h('b', null, String(reading.chart.data.seed == null ? '—' : reading.chart.data.seed))),
                      h('div', { className: 'pwa-kv' }, h('span', null, '盘面指纹'),
                        h('b', null, String(reading.chart.data.meta.chartHash || '—'))),
                      h('p', { className: 'pwa-hint' },
                        '今日牌由当天日期决定种子，同一天重开是同一张牌。'),
                    )
                  : null,
                h('button', {
                  className: 'pwa-btn block', style: { marginTop: '10px' },
                  onClick: () => {
                    /* saveEntry 落库失败返回 null：不得静默跳到记录页让用户以为存上了 */
                    let ok = false;
                    try {
                      ok = !!saveEntry({
                        art: 'tarot', artLabel: '塔罗', title: `今日 · ${today}`,
                        input: { question: '今日指引', spreadId: 'single', randomSeed: `${today}|daily`, allowReversed: settings.allowReversed },
                        chartData: reading.chart.data, reading: reading.reading,
                        chartHash: reading.chart.data.meta.chartHash,
                      });
                    } catch (_) { ok = false; }
                    if (ok) { setSaveError(''); go('records'); }
                    else setSaveError('未存入记录：本地存储已满或不可用。');
                  },
                }, '存入记录'),
              )
            : null,
          h('p', { className: 'pwa-hint' }, '今日牌只是当天的一个文化研习切入点，不构成预测或决策依据。'),
        ),
  );
}
