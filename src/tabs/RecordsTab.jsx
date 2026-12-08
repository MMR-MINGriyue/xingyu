import React, { useState } from 'react';
import * as archive from '../archive.js';
import { DISCLAIMER_TEXT } from '../corpus-tarot.js';
import { h, fmtTime } from '../shared.js';

/* ───────────────────────── 记录 ───────────────────────── */
export default function RecordsTab({ tick }) {
  const entries = archive.listEntries('tarot');
  const [openId, setOpenId] = useState(null);
  const [confirm, setConfirm] = useState(false);
  void tick;
  const open = openId ? archive.getEntry(openId) : null;

  return h('div', null,
    h('h1', { className: 'pwa-title' }, '记录'),
    h('p', { className: 'pwa-sub' }, `本地存档 · 共 ${entries.length} 条（最多 ${archive.MAX_ENTRIES} 条，仅存本机）`),

    entries.length === 0
      ? h('div', { className: 'pwa-empty' },
          h('div', { className: 'big' }, '▤'),
          h('p', null, '在「今日」或「占卜」里出牌后会自动存入记录'),
        )
      : h('div', null,
          entries.map((e) => h('button', {
            key: e.id, className: 'pwa-rec', onClick: () => setOpenId(e.id),
          },
            h('div', { className: 'tx' },
              h('b', null, e.title || '塔罗记录'),
              h('span', null, `${fmtTime(e.createdAt)} · ${String(e.chartHash || '').slice(0, 10)}`)),
            h('span', { className: 'tag' }, '塔罗'),
          )),
          h('div', { className: 'pwa-row', style: { marginTop: '10px' } },
            h('button', { className: 'pwa-btn', onClick: () => archive.exportJson() }, '导出全部'),
            h('button', {
              className: 'pwa-btn', onClick: () => {
                if (!confirm) { setConfirm(true); setTimeout(() => setConfirm(false), 3000); return; }
                archive.clearEntries(); setOpenId(null); setConfirm(false);
              },
            }, confirm ? '再点一次确认清空' : '清空'),
          ),
        ),

    open ? h('div', { className: 'pwa-detail', onClick: () => setOpenId(null) },
      h('div', { className: 'pwa-detail-in', onClick: (e) => e.stopPropagation() },
        h('div', { style: { fontSize: '16px', color: '#EAF1FB', margin: '0 0 10px', letterSpacing: '.06em' } }, open.title || '塔罗记录'),
        h('div', { className: 'pwa-kv' }, h('span', null, '时间'), h('b', null, fmtTime(open.createdAt))),
        h('div', { className: 'pwa-kv' }, h('span', null, '牌阵'), h('b', null, (open.input && open.input.spreadId) || '—')),
        h('div', { className: 'pwa-kv' }, h('span', null, '所问'), h('b', null, (open.input && open.input.question) || '（未填）')),
        h('div', { className: 'pwa-kv' }, h('span', null, '指纹'), h('b', null, String(open.chartHash || '').slice(0, 20) + '…')),
        open.reading && Array.isArray(open.reading.items)
          ? h('div', { className: 'pwa-reading', style: { marginTop: '12px' } },
              open.reading.items.filter((it) => it && typeof it === 'object').slice(0, 40).map((it, i) => h('div', { key: it.id || i, className: 'it' },
                h('div', { className: 't' }, it.title),
                h('div', { className: 'x' }, it.text),
              )))
          : null,
        h('div', { className: 'pwa-row', style: { marginTop: '12px' } },
          h('button', { className: 'pwa-btn', onClick: () => archive.exportJson(open.id) }, '导出此盘'),
          h('button', { className: 'pwa-btn', onClick: () => { archive.removeEntry(open.id); setOpenId(null); } }, '删除此盘'),
        ),
        h('p', { className: 'pwa-disc' }, DISCLAIMER_TEXT),
      ),
    ) : null,
  );
}
