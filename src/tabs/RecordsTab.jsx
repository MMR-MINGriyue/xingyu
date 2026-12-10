import React, { useState, useEffect } from 'react';
import * as archive from '../archive.js';
import { DISCLAIMER_TEXT } from '../corpus-tarot.js';
import { h, fmtTime, loadJson, LS_HISTORY, TODAY, cardTitle, useSheet } from '../shared.js';

/* ───────────────────────── 记录 ───────────────────────── */
const ratingOf = (r) => (r && Number.isInteger(r.moodRating) && r.moodRating >= 0 && r.moodRating <= 5 ? r.moodRating : 0);
const actionOf = (r) => (r && typeof r.microAction === 'string' ? r.microAction : '');
const moodOf = (r) => (r && typeof r.mood === 'string' ? r.mood : '');
const dateKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export default function RecordsTab({ tick }) {
  /* 用 readState 而非 listEntries：存档损坏时必须明示，不能静默显示空列表 */
  const { entries, corrupt } = archive.readState('tarot');
  const [openId, setOpenId] = useState(null);
  const [confirm, setConfirm] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  /* 记住 3 秒后自动取消「清空」确认的定时器，组件卸载时清理，避免对已卸载组件 setState */
  const confirmTimer = React.useRef(null);
  useEffect(() => () => { if (confirmTimer.current) clearTimeout(confirmTimer.current); }, []);
  void tick;
  const open = openId ? archive.getEntry(openId) : null;
  /* 关闭语义统一在 useSheet 里：遮罩、Esc、删除后关闭、系统返回键走同一条路径 */
  const closeSheet = useSheet(openId, () => setOpenId(null));

  const historyData = loadJson(LS_HISTORY, {});
  const reviewDates = (() => {
    const out = [];
    const d = new Date();
    for (let i = 6; i >= 0; i -= 1) {
      const cur = new Date(d);
      cur.setDate(d.getDate() - i);
      const key = dateKey(cur);
      out.push({ key, label: `${cur.getMonth() + 1}/${cur.getDate()}` + (key === TODAY() ? '（今天）' : ''), rec: historyData[key] || null });
    }
    return out;
  })();

  return h('div', null,
    h('h1', { className: 'pwa-title' }, '记录'),
    h('p', { className: 'pwa-sub' }, `本地存档 · 共 ${entries.length} 条（最多 ${archive.MAX_ENTRIES} 条，仅存本机）`),
    corrupt
      ? h('div', { className: 'pwa-err', role: 'alert' },
          `存档数据已损坏，无法读取。原始内容已备份到本机键 ${archive.ARCHIVE_BAK_KEY}，可在浏览器开发者工具里取回。`)
      : null,

    h('div', { className: 'pwa-card' },
      h('button', {
        type: 'button', className: 'pwa-btn block', 'aria-expanded': reviewOpen,
        'aria-controls': 'pwa-7day-review', onClick: () => setReviewOpen((v) => !v),
      }, reviewOpen ? '收起 7 日回看' : '展开 7 日回看'),
      reviewOpen
        ? h('div', { id: 'pwa-7day-review', style: { marginTop: '12px' } },
            reviewDates.map(({ key, label, rec }) => {
              const r = ratingOf(rec);
              return h('div', { key, className: 'pwa-kv', style: { alignItems: 'flex-start' } },
                h('span', null, label),
                h('b', null,
                  rec && rec.cardId
                    ? h('span', null,
                        cardTitle(rec.cardId),
                        h('span', { className: 'pwa-meta', style: { margin: '2px 0 0' } }, '自评 ' + (r ? '●'.repeat(r) + '○'.repeat(5 - r) : '—')),
                        moodOf(rec) ? h('span', { className: 'pwa-meta', style: { margin: '2px 0 0' } }, moodOf(rec)) : null,
                        actionOf(rec) ? h('span', { className: 'pwa-meta', style: { margin: '2px 0 0' } }, '小动作：' + actionOf(rec)) : null,
                      )
                    : h('span', null, '未抽牌'),
                ),
              );
            }),
            h('p', { className: 'pwa-hint' }, '以上回看只读取本机记录，不上传，也不构成预测或决策依据。'),
          )
        : null,
    ),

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
          h('div', { className: 'pwa-row sticky-tools' },
            h('button', { className: 'pwa-btn', onClick: () => archive.exportJson() }, '导出全部'),
            h('button', {
              className: 'pwa-btn', onClick: () => {
                if (!confirm) {
                  setConfirm(true);
                  if (confirmTimer.current) clearTimeout(confirmTimer.current);
                  confirmTimer.current = setTimeout(() => { confirmTimer.current = null; setConfirm(false); }, 3000);
                  return;
                }
                if (confirmTimer.current) { clearTimeout(confirmTimer.current); confirmTimer.current = null; }
                archive.clearEntries(); setOpenId(null); setConfirm(false);
              },
            }, confirm ? '再点一次确认清空' : '清空'),
          ),
        ),

    open ? h('div', { className: 'pwa-detail', role: 'dialog', 'aria-modal': 'true',
      'aria-label': '记录详情', onClick: closeSheet },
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
          /* 删除后必须走 closeSheet：直接 setOpenId(null) 会把压入的历史记录留在栈里，返回键多退一次 */
          h('button', { className: 'pwa-btn', onClick: () => { archive.removeEntry(open.id); closeSheet(); } }, '删除此盘'),
        ),
        h('p', { className: 'pwa-disc' }, DISCLAIMER_TEXT),
      ),
    ) : null,
  );
}
