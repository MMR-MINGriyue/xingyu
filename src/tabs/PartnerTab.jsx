import React, { useEffect, useState } from 'react';
import { h as hDefault } from '../shared.js';
import {
  buildPrompts, listSessions, saveSession, removeSession, getSession,
  exportJson, subscribe, MAX_ENTRIES,
} from '../partner.js';
import { DISCLAIMER_TEXT } from '../corpus-tarot.js';

/* 自包含样式：只用 theme.js TOKENS 里已有的 --dsw-alias-* 变量，不新增色值。 */
const PARTNER_CSS = `
.pwa-partner{font-size:13px;color:var(--dsw-alias-label-primary);line-height:1.6}
.pwa-partner *{box-sizing:border-box}
.pwa-partner h1{font-size:20px;letter-spacing:.08em;margin:2px 0 4px;font-weight:500;color:var(--dsw-alias-label-primary)}
.pwa-partner h2{font-size:14px;margin:0 0 8px;font-weight:500;color:var(--dsw-alias-brand-primary)}
.pwa-partner p{margin:6px 0}
.pwa-partner-card{border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);padding:14px;margin:0 0 12px}
.pwa-partner-hint{font-size:12px;color:var(--dsw-alias-label-secondary)}
.pwa-partner-intro{font-size:13px;line-height:1.85;color:var(--dsw-alias-label-primary);margin:8px 0 14px}
.pwa-partner-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px}
.pwa-partner-field{margin:0 0 10px}
.pwa-partner-field label{display:block;font-size:12px;color:var(--dsw-alias-label-secondary);margin:0 0 4px}
.pwa-partner input,.pwa-partner textarea{width:100%;min-height:44px;font-size:16px;padding:9px 10px;
  border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-base);
  color:var(--dsw-alias-label-primary);font-family:inherit}
.pwa-partner textarea{min-height:72px;resize:vertical;line-height:1.6}
.pwa-partner input:focus,.pwa-partner textarea:focus{outline:2px solid var(--dsw-alias-state-warn-primary);outline-offset:1px}
.pwa-partner-btn{appearance:none;min-height:44px;padding:10px 14px;font-size:14px;font-family:inherit;
  border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:transparent;
  color:var(--dsw-alias-brand-primary);cursor:pointer}
.pwa-partner-btn.primary{background:var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-bg-base);
  border-color:var(--dsw-alias-state-warn-primary);font-weight:600}
.pwa-partner-btn[disabled]{opacity:.45;cursor:default}
.pwa-partner-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.pwa-partner-actions .pwa-partner-btn{flex:1 1 132px}
.pwa-partner-moods{display:flex;gap:6px;flex-wrap:wrap}
.pwa-partner-mood{appearance:none;min-width:44px;min-height:44px;border:1px solid var(--dsw-alias-border-l1);
  border-radius:9px;background:transparent;color:var(--dsw-alias-label-secondary);
  font-family:inherit;font-size:14px;cursor:pointer}
.pwa-partner-mood.on{border-color:var(--dsw-alias-state-warn-primary);
  color:var(--dsw-alias-state-warn-primary);background:var(--dsw-alias-bg-layer-2)}
.pwa-partner-item{border:1px solid var(--dsw-alias-border-subtle);border-left:3px solid var(--dsw-alias-state-warn-primary);
  border-radius:9px;background:var(--dsw-alias-bg-layer-2);padding:11px 12px;margin:0 0 8px}
.pwa-partner-rule{font-size:11px;color:var(--dsw-alias-state-warn-primary);
  font-family:ui-monospace,Menlo,Consolas,monospace;word-break:break-all}
.pwa-partner-item p{font-size:13px;margin:5px 0 0;color:var(--dsw-alias-label-primary)}
.pwa-partner-history{display:flex;align-items:center;gap:8px;border:1px solid var(--dsw-alias-border-subtle);
  border-radius:9px;background:var(--dsw-alias-bg-layer-2);padding:9px 10px;margin:0 0 7px}
.pwa-partner-history .tx{flex:1 1 auto;min-width:0;font-size:12px;color:var(--dsw-alias-label-primary)}
.pwa-partner-history .tx small{display:block;font-size:11px;color:var(--dsw-alias-label-secondary)}
.pwa-partner-history .pwa-partner-btn{min-height:44px;padding:8px 10px;font-size:12px}
.pwa-partner-msg{font-size:12px;color:var(--dsw-alias-state-error-primary);margin:8px 0 0}
.pwa-partner-foot{font-size:12px;color:var(--dsw-alias-label-secondary);
  border-top:1px solid var(--dsw-alias-border-subtle);padding-top:10px;margin:14px 0 0}
.pwa-partner-foot p{margin:4px 0;font-size:12px;line-height:1.7}
@media (max-width:359px){.pwa-partner-grid{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.pwa-partner *{animation:none!important;transition:none!important}}
`;

const NOTICE = '双方输入只存这台设备，不上传，不代表任何合盘定论';

/** 双方各自输入、只在本机生成的克制版双人对照。 */
export default function PartnerTab({ h = hDefault }) {
  /* 所有 hook 无条件置于顶部 */
  const [opted, setOpted] = useState(false);
  const [labelA, setLabelA] = useState('');
  const [labelB, setLabelB] = useState('');
  const [cardA, setCardA] = useState('');
  const [cardB, setCardB] = useState('');
  const [moodA, setMoodA] = useState(3);
  const [moodB, setMoodB] = useState(3);
  const [question, setQuestion] = useState('');
  const [note, setNote] = useState('');
  const [prompts, setPrompts] = useState(null);
  const [loadedId, setLoadedId] = useState('');
  const [sessions, setSessions] = useState(() => listSessions());
  const [msg, setMsg] = useState('');
  const [exportText, setExportText] = useState('');

  useEffect(() => subscribe(() => setSessions(listSessions())), []);

  const foot = () => h('div', { className: 'pwa-partner-foot' },
    h('p', null, NOTICE),
    h('p', null, DISCLAIMER_TEXT),
  );

  const moodRow = (who, value, setter) => h('div', { className: 'pwa-partner-moods' },
    [1, 2, 3, 4, 5].map((n) => h('button', {
      type: 'button',
      key: n,
      className: 'pwa-partner-mood' + (value === n ? ' on' : ''),
      'aria-label': who + '心情 ' + n,
      'aria-pressed': value === n,
      onClick: () => { setter(n); setLoadedId(''); },
    }, String(n))),
  );

  const current = () => ({
    labelA, labelB, cardA, cardB, moodA, moodB, question,
    prompts: prompts ? prompts.prompts : [],
    note, disclaimer: DISCLAIMER_TEXT,
  });

  const generate = () => {
    setPrompts(buildPrompts(current()));
    setLoadedId('');
    setMsg('');
  };

  const doSave = () => {
    if (!labelA.trim() && !labelB.trim() && !cardA.trim() && !cardB.trim() && !question.trim()) {
      setMsg('请先填写至少一项双方输入。');
      return;
    }
    const out = prompts ? current() : { ...current(), prompts: buildPrompts(current()).prompts };
    const rec = saveSession(out);
    if (!rec) { setMsg('未能保存：本机存储不可用或空间不足。'); return; }
    setPrompts({ prompts: rec.prompts, disclaimer: rec.disclaimer || DISCLAIMER_TEXT });
    setLoadedId(rec.id);
    setMsg('已保存到这台设备。');
  };

  const doLoad = (s) => {
    const full = getSession(s.id) || s;
    setLabelA(full.labelA || ''); setLabelB(full.labelB || '');
    setCardA(full.cardA || ''); setCardB(full.cardB || '');
    setMoodA(full.moodA || 3); setMoodB(full.moodB || 3);
    setQuestion(full.question || ''); setNote(full.note || '');
    setPrompts(full.prompts && full.prompts.length
      ? { prompts: full.prompts, disclaimer: full.disclaimer || DISCLAIMER_TEXT }
      : null);
    setLoadedId(full.id);
    setMsg('');
  };

  const doDelete = (id) => {
    removeSession(id);
    if (loadedId === id) setLoadedId('');
  };

  const doExport = (id) => {
    try {
      const json = exportJson(id);
      setExportText(json);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = id ? 'xingyu-partner-' + id + '.json' : 'xingyu-partner.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setMsg('已导出 JSON（仅本机文件）。');
    } catch (_) {
      setMsg('下载不可用，已在下方给出 JSON 文本，可手动复制。');
    }
  };

  if (!opted) {
    return h('div', { className: 'pwa-partner' },
      h('style', null, PARTNER_CSS),
      h('h1', null, '双人对照'),
      h('div', { className: 'pwa-partner-card' },
        h('h2', null, '先说明清楚'),
        h('p', { className: 'pwa-partner-intro' },
          '这是一个沟通反思工具：双方各自输入自己的牌与当下心情，生成开放问题和边界练习。'
          + '它不判断谁对谁错，不给合盘结论，也不预测关系走向。'),
        h('p', { className: 'pwa-partner-hint' }, NOTICE),
        h('button', {
          type: 'button', className: 'pwa-partner-btn primary',
          onClick: () => setOpted(true),
        }, '我了解，自愿开始'),
      ),
      foot(),
    );
  }

  return h('div', { className: 'pwa-partner' },
    h('style', null, PARTNER_CSS),
    h('h1', null, '双人对照'),
    h('p', { className: 'pwa-partner-hint' }, '各自输入，结果只供对话参考。'),

    h('div', { className: 'pwa-partner-card' },
      h('h2', null, '双方输入'),
      h('div', { className: 'pwa-partner-grid' },
        h('div', null,
          h('div', { className: 'pwa-partner-field' },
            h('label', { htmlFor: 'pt-label-a' }, '称呼 A'),
            h('input', {
              id: 'pt-label-a', type: 'text', maxLength: 40, value: labelA,
              placeholder: '可留空', onChange: (e) => { setLabelA(e.target.value); setLoadedId(''); },
            }),
          ),
          h('div', { className: 'pwa-partner-field' },
            h('label', { htmlFor: 'pt-card-a' }, 'A 选的牌（牌名可自填）'),
            h('input', {
              id: 'pt-card-a', type: 'text', maxLength: 80, value: cardA,
              placeholder: '如：节制', onChange: (e) => { setCardA(e.target.value); setLoadedId(''); },
            }),
          ),
          h('div', { className: 'pwa-partner-field' },
            h('label', null, 'A 此刻心情（1 低 · 5 高）'),
            moodRow('A', moodA, setMoodA),
          ),
        ),
        h('div', null,
          h('div', { className: 'pwa-partner-field' },
            h('label', { htmlFor: 'pt-label-b' }, '称呼 B'),
            h('input', {
              id: 'pt-label-b', type: 'text', maxLength: 40, value: labelB,
              placeholder: '可留空', onChange: (e) => { setLabelB(e.target.value); setLoadedId(''); },
            }),
          ),
          h('div', { className: 'pwa-partner-field' },
            h('label', { htmlFor: 'pt-card-b' }, 'B 选的牌（牌名可自填）'),
            h('input', {
              id: 'pt-card-b', type: 'text', maxLength: 80, value: cardB,
              placeholder: '如：星星', onChange: (e) => { setCardB(e.target.value); setLoadedId(''); },
            }),
          ),
          h('div', { className: 'pwa-partner-field' },
            h('label', null, 'B 此刻心情（1 低 · 5 高）'),
            moodRow('B', moodB, setMoodB),
          ),
        ),
      ),
      h('div', { className: 'pwa-partner-field' },
        h('label', { htmlFor: 'pt-question' }, '本次想聊的事'),
        h('textarea', {
          id: 'pt-question', maxLength: 200, value: question,
          placeholder: '只用一两句话描述，不需要判定对错',
          onChange: (e) => { setQuestion(e.target.value); setLoadedId(''); },
        }),
      ),
      h('button', { type: 'button', className: 'pwa-partner-btn primary', onClick: generate },
        '生成沟通提示'),
      h('p', { className: 'pwa-partner-hint' }, '同一份输入会得到同一组提示；不打分、不下结论。'),
    ),

    prompts
      ? h('div', { className: 'pwa-partner-card' },
          h('h2', null, '沟通问题与边界练习'),
          prompts.prompts.map((p) => h('div', { key: p.id, className: 'pwa-partner-item' },
            h('div', { className: 'pwa-partner-rule' }, (p.ruleId || p.id) + ' · ' + (p.kind === 'boundary' ? '边界练习' : '开放问题')),
            h('p', null, p.text),
          )),
          h('div', { className: 'pwa-partner-field' },
            h('label', { htmlFor: 'pt-note' }, '我的备注（可留空）'),
            h('textarea', {
              id: 'pt-note', maxLength: 500, value: note,
              placeholder: '这次对话里我留意到的事',
              onChange: (e) => setNote(e.target.value),
            }),
          ),
          h('div', { className: 'pwa-partner-actions' },
            h('button', { type: 'button', className: 'pwa-partner-btn', onClick: doSave },
              loadedId ? '已保存 · 再次保存' : '保存这次'),
          ),
        )
      : null,

    msg ? h('p', { className: 'pwa-partner-msg', role: 'status' }, msg) : null,

    h('div', { className: 'pwa-partner-card' },
      h('h2', null, '本机记录（最多 ' + MAX_ENTRIES + ' 条）'),
      sessions.length === 0
        ? h('p', { className: 'pwa-partner-hint' }, '还没有保存过对照。')
        : sessions.map((s) => h('div', { key: s.id, className: 'pwa-partner-history' },
            h('div', { className: 'tx' },
              (s.labelA || 'A') + ' × ' + (s.labelB || 'B'),
              h('small', null, String(s.createdAt || '').slice(0, 16).replace('T', ' ') + ' · ' + s.prompts.length + ' 条提示'),
            ),
            h('button', { type: 'button', className: 'pwa-partner-btn', onClick: () => doLoad(s) }, '载入'),
            h('button', { type: 'button', className: 'pwa-partner-btn', onClick: () => doExport(s.id) }, '导出'),
            h('button', { type: 'button', className: 'pwa-partner-btn', onClick: () => doDelete(s.id) }, '删除'),
          )),
      h('div', { className: 'pwa-partner-actions' },
        h('button', {
          type: 'button', className: 'pwa-partner-btn',
          onClick: () => doExport(''),
          disabled: sessions.length === 0,
        }, '导出全部'),
      ),
      exportText
        ? h('div', { className: 'pwa-partner-field' },
            h('label', { htmlFor: 'pt-export' }, '导出的 JSON 文本'),
            h('textarea', { id: 'pt-export', readOnly: true, value: exportText }),
          )
        : null,
    ),

    foot(),
  );
}
