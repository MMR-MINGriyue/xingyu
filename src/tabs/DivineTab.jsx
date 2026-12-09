import React, { useState, useEffect, useRef } from 'react';
import { computeTarot } from '../tarot-engine.js';
import { interpretTarot, DISCLAIMER_TEXT } from '../corpus-tarot.js';
import { SPREAD_PRESETS, errText } from '../ui-tarot.js';
import * as archive from '../archive.js';
import { h, CardSlot } from '../shared.js';
import { SPREAD_META, LENS_OPTIONS } from '../theme.js';

/* ───────────────────────── 占卜（分步） ───────────────────────── */
export default function DivineTab({ settings, saveEntry, go }) {
  const [step, setStep] = useState('pick');          // pick → shuffle → reveal → done
  const [spreadId, setSpreadId] = useState('three-card');
  const [question, setQuestion] = useState('');
  const [chart, setChart] = useState(null);
  const [reading, setReading] = useState(null);
  const [error, setError] = useState('');
  const [revealed, setRevealed] = useState(0);
  const [saved, setSaved] = useState(false);
  const [lens, setLens] = useState('structure');
  const timerRef = useRef(null);

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  const spread = SPREAD_META[spreadId];

  /* 占卜翻完自动存：按 chartHash 去重，同一盘面已存在则跳过 */
  const autosave = (c, rd) => {
    if (!c || !rd) return;
    const hash = c.data.meta.chartHash;
    try {
      const dup = archive.listEntries('tarot').some((e) => e.chartHash === hash);
      if (!dup) {
        saveEntry({
          art: 'tarot', artLabel: '塔罗',
          title: question ? question.slice(0, 24) : `${spread.name}`,
          input: { question, spreadId, allowReversed: settings.allowReversed, randomSeed: settings.useSeed ? settings.seed : undefined },
          chartData: c.data, reading: rd, chartHash: hash,
        });
      }
    } catch (_) { /* 存档失败不影响翻牌体验 */ }
    setSaved(true);
  };

  const startShuffle = () => {
    setError(''); setSaved(false); setChart(null); setReading(null); setRevealed(0);
    setStep('shuffle');
    setTimeout(() => {
      try {
        const c = computeTarot({
          question, spreadId, deckId: 'rws-1909',
          randomSeed: settings.useSeed && settings.seed ? settings.seed : undefined,
          allowReversed: settings.allowReversed, reversalMethod: 'independent',
        });
        setChart(c);
        setStep('reveal');
      } catch (e) { setError(errText(e)); setStep('pick'); }
    }, 900);
  };

  const revealNext = () => {
    const n = chart.data.positions.length;
    const next = Math.min(revealed + 1, n);
    setRevealed(next);
    if (next === n && !reading) {
      let rd = reading;
      try { rd = interpretTarot(chart, { lens }); setReading(rd); } catch (e) { setError(errText(e)); }
      setStep('done');
      autosave(chart, rd);
    }
  };

  const revealAll = () => {
    const n = chart.data.positions.length;
    setRevealed(n);
    let rd = reading;
    try { rd = interpretTarot(chart, { lens }); setReading(rd); } catch (e) { setError(errText(e)); }
    setStep('done');
    autosave(chart, rd);
  };

  const changeLens = (next) => {
    setLens(next);
    if (chart) { try { setReading(interpretTarot(chart, { lens: next })); } catch (_) { /* 保持原解读 */ } }
  };

  const reset = () => {
    setStep('pick'); setChart(null); setReading(null); setError(''); setRevealed(0); setSaved(false);
  };

  const doSave = () => {
    if (!chart || !reading) return;
    saveEntry({
      art: 'tarot', artLabel: '塔罗',
      title: question ? question.slice(0, 24) : `${spread.name}`,
      input: { question, spreadId, allowReversed: settings.allowReversed, randomSeed: settings.useSeed ? settings.seed : undefined },
      chartData: chart.data, reading, chartHash: chart.data.meta.chartHash,
    });
    setSaved(true);
  };

  return h('div', null,
    h('h1', { className: 'pwa-title' }, '占卜'),
    h('p', { className: 'pwa-sub' }, step === 'pick' ? '选一个牌阵' : step === 'shuffle' ? '洗牌中…' : step === 'reveal' ? '逐张翻牌' : '解读'),

    error ? h('div', { className: 'pwa-err' }, error) : null,

    step === 'pick' ? h('div', null,
      h('div', { className: 'pwa-card' },
        h('div', { className: 'pwa-card-t' }, '牌阵'),
        SPREAD_PRESETS.map((p) => h('button', {
          key: p.id, className: 'pwa-chip' + (spreadId === p.id ? ' on' : ''),
          onClick: () => setSpreadId(p.id),
        }, `${SPREAD_META[p.id].name} · ${SPREAD_META[p.id].count} 张`)),
        h('p', { className: 'pwa-hint' }, spread.desc),
      ),
      h('div', { className: 'pwa-card' },
        h('div', { className: 'pwa-card-t' }, '所问之事'),
        h('div', { className: 'pwa-field' },
          h('textarea', {
            className: 'pwa-textarea', value: question, maxLength: 512,
            placeholder: '例如：这件事我该怎么看？（可留空）',
            onChange: (e) => setQuestion(e.target.value),
          }),
        ),
        h('p', { className: 'pwa-hint' }, '问题只用于存档与指纹计算，不参与任何抽牌计算。'),
      ),
      h('button', { className: 'pwa-btn primary block', onClick: startShuffle }, '洗牌'),
      h('p', { className: 'pwa-hint', style: { textAlign: 'center' } },
        settings.allowReversed ? '已开启逆位' : '未开启逆位（可在设置里改）'),
    ) : null,

    step === 'shuffle' ? h('div', { className: 'pwa-empty' },
      h('div', { className: 'big' }, '✦'),
      h('p', null, '洗牌中…'),
    ) : null,

    (step === 'reveal' || step === 'done') && chart ? h('div', null,
      h('div', { className: 'pwa-card' },
        h('div', { className: 'pwa-card-t' },
          `${spread.name} · 已翻 ${revealed}/${chart.data.positions.length}`),
        /* A 仪式台：三张牌走 .sp-three（步骤圆点+鎏金连线），单张走 .sp-single（居中金晕），十字阵保持 .pwa-cross */
        chart.data.positions.length === 10
          ? h('div', { className: 'pwa-cross' },
              chart.data.positions.map((p, i) => h(CardSlot, {
                key: p.index, cardId: p.cardId, reversed: p.orientation === 'reversed',
                faceUp: i < revealed, position: p.name, keywords: p.keywords,
                ceremony: true,
              })),
            )
          : h('div', { className: 'pwa-spread ' + (chart.data.positions.length === 1 ? 'sp-single' : 'sp-three') },
              chart.data.positions.map((p, i) => h('div', {
                key: p.index, className: chart.data.positions.length === 3 ? 'sp-step' : undefined,
              },
                chart.data.positions.length === 3 ? h('span', { className: 'step' }, String(i + 1)) : null,
                h(CardSlot, {
                  cardId: p.cardId, reversed: p.orientation === 'reversed',
                  faceUp: i < revealed, position: p.name, keywords: p.keywords,
                  ceremony: true,
                }),
              )),
            ),
        step === 'reveal'
          ? h('div', { className: 'pwa-row', style: { marginTop: '12px' } },
              h('button', { className: 'pwa-btn primary', onClick: revealNext },
                revealed + 1 < chart.data.positions.length ? '翻下一张' : '看解读'),
              h('button', { className: 'pwa-btn', onClick: revealAll }, '全部翻开'),
            )
          : null,
      ),

      step === 'done' && reading ? h('div', null,
        h('div', { className: 'pwa-card' },
          h('div', { className: 'pwa-card-t' }, `解读 · ${reading.items.length} 条`),
          h('div', { className: 'pwa-filter' },
            LENS_OPTIONS.map((o) => h('button', {
              key: o.id, className: 'pwa-chip' + (lens === o.id ? ' on' : ''),
              onClick: () => changeLens(o.id),
            }, o.label))),
          h('div', { className: 'pwa-reading' },
            reading.items.map((it, i) => h('div', { key: it.id || i, className: 'it' },
              h('div', { className: 't' }, it.title),
              h('div', { className: 'x' }, it.text),
              it.basis && it.basis.length ? h('div', { className: 'b' }, '依据：' + it.basis.join(' · ')) : null,
            )),
          ),
        ),
        h('div', { className: 'pwa-row' },
          h('button', { className: 'pwa-btn primary', onClick: doSave, disabled: saved }, saved ? '已存入记录' : '存入记录'),
          h('button', { className: 'pwa-btn', onClick: reset }, '重新占卜'),
        ),
        h('div', { className: 'pwa-meta' }, `盘面指纹 ${String(chart.data.meta.chartHash || '').slice(0, 32)}…`),
        h('p', { className: 'pwa-disc' }, DISCLAIMER_TEXT),
      ) : null,
    ) : null,
  );
}
