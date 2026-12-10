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
  const [saveError, setSaveError] = useState('');
  const [checkOpen, setCheckOpen] = useState(false);
  const timerRef = useRef(null);

  /* 洗牌用的是 setTimeout：卸载（切 tab）时必须 clearTimeout，否则 900ms 后仍对已卸载组件 setState */
  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const spread = SPREAD_META[spreadId];

  /* 占卜翻完自动存：按 chartHash 去重，同一盘面已存在则跳过 */
  const autosave = (c, rd) => {
    if (!c || !rd) return;
    const hash = c.data.meta.chartHash;
    let ok = false;
    try {
      const dup = archive.listEntries('tarot').some((e) => e.chartHash === hash);
      if (dup) {
        ok = true; // 同一盘面已在档，视为已存
      } else {
        /* saveEntry 落库失败返回 null（配额耗尽 / 无 localStorage）：不得谎报已存 */
        ok = !!saveEntry({
          art: 'tarot', artLabel: '塔罗',
          title: question ? question.slice(0, 24) : `${spread.name}`,
          input: { question, spreadId, allowReversed: settings.allowReversed, randomSeed: settings.useSeed ? settings.seed : undefined },
          chartData: c.data, reading: rd, chartHash: hash,
        });
      }
    } catch (_) { ok = false; /* 存档失败不影响翻牌体验，但必须如实告知 */ }
    setSaved(ok);
    setSaveError(ok ? '' : '未存入记录：本地存储已满或不可用，可稍后在下方重试。');
  };

  const startShuffle = () => {
    setError(''); setSaved(false); setSaveError(''); setChart(null); setReading(null); setRevealed(0);
    setStep('shuffle');
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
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
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
    setStep('pick'); setChart(null); setReading(null); setError(''); setRevealed(0); setSaved(false); setSaveError('');
  };

  const doSave = () => {
    if (!chart || !reading) return;
    let ok = false;
    try {
      ok = !!saveEntry({
        art: 'tarot', artLabel: '塔罗',
        title: question ? question.slice(0, 24) : `${spread.name}`,
        input: { question, spreadId, allowReversed: settings.allowReversed, randomSeed: settings.useSeed ? settings.seed : undefined },
        chartData: chart.data, reading, chartHash: chart.data.meta.chartHash,
      });
    } catch (_) { ok = false; }
    setSaved(ok);
    setSaveError(ok ? '' : '未存入记录：本地存储已满或不可用。');
  };

  const ceremonyIndex = step === 'pick' ? 0 : step === 'shuffle' ? 1 : step === 'reveal' ? 2 : 3;
  const ceremonyLabels = ['选阵', '洗牌', '翻牌', '解读'];
  const ceremonyBar = h('div', { className: 'ritual-steps', role: 'list', 'aria-label': '占卜步骤' },
    ceremonyLabels.map((label, i) => h('div', { key: label, className: 'rs-step', role: 'listitem' },
      h('span', { className: 'rs-n' + (i <= ceremonyIndex ? ' on' : '') }, String(i + 1)),
      h('span', { className: 'rs-t' }, label),
      i < ceremonyLabels.length - 1 ? h('span', { className: 'rs-sep', 'aria-hidden': 'true' }) : null)));

  return h('div', null,
    h('h1', { className: 'pwa-title' }, '占卜'),
    h('p', { className: 'pwa-sub' }, step === 'pick' ? '选一个牌阵' : step === 'shuffle' ? '洗牌中…' : step === 'reveal' ? '逐张翻牌' : '解读'),
    ceremonyBar,

    error ? h('div', { className: 'pwa-err', role: 'alert' }, error) : null,
    saveError ? h('div', { className: 'pwa-err', role: 'alert' }, saveError) : null,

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
      h('div', { className: 'pwa-card hero-stage' },
        h('div', { className: 'hero-kicker' }, '星轨仪式 · 逐张揭示'),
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
              it.basisCn && it.basisCn.length ? h('div', { className: 'b' }, '依据：' + it.basisCn.join(' · ')) : null,
            )),
          ),
        ),
        h('div', { className: 'pwa-row' },
          h('button', { className: 'pwa-btn primary', onClick: doSave, disabled: saved }, saved ? '已存入记录' : '存入记录'),
          h('button', { className: 'pwa-btn', onClick: reset }, '重新占卜'),
        ),
        /* 指纹与种子从正文移出，默认折叠：想核对的人点开看，不想看的只读解读 */
        h('button', {
          type: 'button', className: 'pwa-chip', 'aria-expanded': checkOpen,
          'aria-controls': 'pwa-check-info', onClick: () => setCheckOpen((v) => !v),
        }, checkOpen ? '收起核对信息' : '查看核对信息'),
        checkOpen
          ? h('div', { id: 'pwa-check-info', style: { margin: '4px 0 12px' } },
              h('div', { className: 'pwa-kv' }, h('span', null, '种子'),
                h('b', null, chart.data.seed == null ? '（未固定，随机）' : String(chart.data.seed))),
              h('div', { className: 'pwa-kv' }, h('span', null, '盘面指纹'),
                h('b', null, String(chart.data.meta.chartHash || '—'))),
              h('p', { className: 'pwa-hint' },
                '同一组「问题 + 牌阵 + 种子」重新抽牌，会得到同一组牌与正逆位。'),
            )
          : null,
        h('p', { className: 'pwa-disc' }, DISCLAIMER_TEXT),
      ) : null,
    ) : null,
  );
}
