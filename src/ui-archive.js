/**
 * 观象 · 回看视图（存档列表 / 详情 / 删除 / 导出）
 *
 * PWA 里作为第 3 个 tab「回看」独立渲染，自动继承星谕主题（.pwa-root 作用域）。
 * archive 通过参数注入（不 import，便于 build 统一组线），与组件 hook 顺序无关。
 */
export function createArchiveViews(React, archive, DISCLAIMER_TEXT) {
  const h = React.createElement;

  const CSS = `
.gx-arc{display:flex;flex-direction:column;gap:12px;height:100%;min-height:0}
.gx-arc-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.gx-arc-count{font-size:12px;color:var(--dsw-alias-label-secondary)}
.gx-arc-btn{appearance:none;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);
  color:var(--dsw-alias-label-secondary);border-radius:5px;padding:4px 11px;font-size:11.5px;cursor:pointer;font-family:inherit}
.gx-arc-btn:hover:not(:disabled){color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l2)}
.gx-arc-btn:disabled{cursor:default;opacity:.5}
.gx-arc-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.gx-arc-danger{color:var(--dsw-alias-state-error-primary)}
.gx-arc-list{display:flex;flex-direction:column;gap:8px;overflow:auto;flex:1 1 auto;min-height:0;padding-right:2px}
.gx-arc-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;
  padding:48px 20px;text-align:center;color:var(--dsw-alias-label-secondary)}
.gx-arc-empty .t{font-size:14px;color:var(--dsw-alias-label-primary)}
.gx-arc-empty .d{font-size:12.5px;line-height:1.7;max-width:420px}
.gx-arc-item{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);
  border-radius:2px;overflow:hidden}
.gx-arc-row{display:flex;align-items:center;gap:12px;padding:11px 14px;cursor:pointer}
.gx-arc-row:hover{background:var(--dsw-alias-bg-hover)}
.gx-arc-open{width:44px;flex:0 0 auto;font-size:11px;color:var(--dsw-alias-brand-primary)}
.gx-arc-art{font-size:11px;padding:1px 7px;border:1px solid var(--dsw-alias-brand-primary);
  color:var(--dsw-alias-brand-primary);border-radius:3px;white-space:nowrap}
.gx-arc-title{font-size:13px;color:var(--dsw-alias-label-primary);flex:1 1 auto;min-width:0;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gx-arc-time{font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.gx-arc-fp{font-size:10.5px;color:var(--dsw-alias-label-secondary);font-family:var(--dsw-alias-font-mono);white-space:nowrap}
.gx-arc-detail{padding:0 14px 14px;border-top:1px solid var(--dsw-alias-border-l1)}
.gx-arc-sec{margin-top:12px}
.gx-arc-sec-t{font-size:11.5px;color:var(--dsw-alias-label-secondary);margin-bottom:6px;letter-spacing:.08em}
.gx-arc-kv{display:flex;gap:8px;font-size:11.5px;line-height:1.8;color:var(--dsw-alias-label-primary);flex-wrap:wrap}
.gx-arc-kv b{color:var(--dsw-alias-label-secondary);font-weight:400}
.gx-arc-items{display:flex;flex-direction:column;gap:7px}
.gx-arc-it{border-left:2px solid var(--dsw-alias-brand-primary);padding:2px 0 2px 10px}
.gx-arc-it .t{font-size:12px;color:var(--dsw-alias-label-primary);font-weight:500}
.gx-arc-it .x{font-size:11.5px;line-height:1.75;color:var(--dsw-alias-label-primary);white-space:pre-wrap}
.gx-arc-it .b{font-size:10.5px;color:var(--dsw-alias-label-secondary);margin-top:2px}
.gx-arc-note{width:100%;box-sizing:border-box;margin-top:8px;font-size:11.5px;line-height:1.6;
  color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-1);
  border:1px solid var(--dsw-alias-border-l1);border-radius:2px;padding:6px 8px;font-family:inherit}
.gx-arc-detail-actions{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}
.gx-arc-disclaimer{font-size:10.5px;line-height:1.7;color:var(--dsw-alias-label-secondary);
  border-top:1px solid var(--dsw-alias-border-l1);padding-top:9px;margin-top:12px}
@media (prefers-reduced-motion:reduce){.gx-arc-btn{transition:none}}
`;

  function fmtTime(s) {
    if (!s) return '';
    const d = new Date(s);
    if (isNaN(d.getTime())) return s;
    try {
      return d.toLocaleString('zh-CN', { hour12: false });
    } catch (_) {
      return s.replace('T', ' ').slice(0, 19);
    }
  }

  function download(text, name) {
    try {
      const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return true;
    } catch (_) {
      return false;
    }
  }

  function ArchivePage() {
    // hook 顺序固定：0 = 版本号（强制刷新），1 = 当前展开的 id，2 = 确认清空
    const [tick, setTick] = React.useState(0);
    const [openId, setOpenId] = React.useState(null);
    const [confirmClear, setConfirmClear] = React.useState(false);

    React.useEffect(() => archive.subscribe(() => setTick((v) => v + 1)), []);

    const entries = archive.listEntries();
    const selected = openId ? entries.find((e) => e.id === openId) || null : null;

    const rows = entries.map((e) =>
      h(
        'div',
        { key: e.id, className: 'gx-arc-item' },
        h(
          'div',
          { className: 'gx-arc-row', role: 'button', tabIndex: 0,
            onClick: () => setOpenId((cur) => (cur === e.id ? null : e.id)),
            onKeyDown: (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); setOpenId((cur) => (cur === e.id ? null : e.id)); } } },
          h('span', { className: 'gx-arc-open' }, openId === e.id ? '收起' : '查看'),
          h('span', { className: 'gx-arc-art' }, e.artLabel || e.art || '术数'),
          h('span', { className: 'gx-arc-title' }, e.title || '未命名盘'),
          e.chartHash ? h('span', { className: 'gx-arc-fp' }, e.chartHash.slice(0, 10)) : null,
          h('span', { className: 'gx-arc-time' }, fmtTime(e.createdAt)),
        ),
        selected && selected.id === e.id ? detail(selected) : null,
      ),
    );

    function detail(e) {
      const items = e.reading && Array.isArray(e.reading.items) ? e.reading.items : [];
      const input = e.input && typeof e.input === 'object' ? e.input : {};
      const kv = Object.keys(input).slice(0, 12).map((k) =>
        h('span', { key: k }, h('b', null, k + ': '), String(input[k] == null ? '' : input[k])),
      );
      // 修复：过滤坏数据中的 null 条目，避免 it.title 崩溃导致回看白屏
      const itemNodes = items.filter((it) => it && typeof it === 'object').slice(0, 40).map((it, i) =>
        h(
          'div',
          { key: i, className: 'gx-arc-it' },
          h('div', { className: 't' }, it.title || ('条目 ' + (i + 1))),
          it.text ? h('div', { className: 'x' }, it.text) : null,
          it.basis ? h('div', { className: 'b' }, '依据：' + (Array.isArray(it.basis) ? it.basis.join('、') : String(it.basis))) : null,
        ),
      );
      return h(
        'div',
        { className: 'gx-arc-detail' },
        h(
          'div',
          { className: 'gx-arc-sec' },
          h('div', { className: 'gx-arc-sec-t' }, '起盘输入'),
          kv.length ? h('div', { className: 'gx-arc-kv' }, kv) : h('div', { className: 'gx-arc-kv' }, '（无输入记录）'),
        ),
        h(
          'div',
          { className: 'gx-arc-sec' },
          h('div', { className: 'gx-arc-sec-t' }, '解读条目 · ' + items.length + ' 条'),
          itemNodes.length ? h('div', { className: 'gx-arc-items' }, itemNodes) : h('div', { className: 'gx-arc-kv' }, '（无解读记录）'),
        ),
        e.chartHash ? h('div', { className: 'gx-arc-sec' }, h('div', { className: 'gx-arc-kv' }, h('b', null, '盘面指纹: '), e.chartHash)) : null,
        h(
          'div',
          { className: 'gx-arc-detail-actions' },
          h('button', { className: 'gx-arc-btn', type: 'button', onClick: () => download(archive.exportJson(e.id), '星谕-存档-' + e.id + '.json') }, '导出此盘 JSON'),
          h('button', { className: 'gx-arc-btn gx-arc-danger', type: 'button', onClick: () => { archive.removeEntry(e.id); setOpenId(null); } }, '删除此盘'),
        ),
        DISCLAIMER_TEXT ? h('div', { className: 'gx-arc-disclaimer' }, DISCLAIMER_TEXT) : null,
      );
    }

    return h(
      'div',
      { className: 'gx-arc' },
      h('style', null, CSS),
      h(
        'div',
        { className: 'gx-arc-bar' },
        h('span', { className: 'gx-arc-count' }, '本地存档 · 共 ' + entries.length + ' 条（最多保留 30 条，仅存本机浏览器）'),
        h('div', { className: 'gx-hub-spacer' }),
        h('button', { className: 'gx-arc-btn', type: 'button', disabled: !entries.length, onClick: () => download(archive.exportJson(), '星谕-全部存档.json') }, '导出全部'),
        h('button', { className: 'gx-arc-btn gx-arc-danger', type: 'button', disabled: !entries.length,
          onClick: () => { if (confirmClear) { archive.clearEntries(); setOpenId(null); setConfirmClear(false); } else { setConfirmClear(true); setTimeout(() => setConfirmClear(false), 3000); } } },
          confirmClear ? '确认清空？' : '清空'),
      ),
      entries.length
        ? h('div', { className: 'gx-arc-list' }, rows)
        : h(
            'div',
            { className: 'gx-arc-empty' },
            h('div', { className: 't' }, '还没有存档'),
            h('div', { className: 'd' }, '在任一术数起盘后，点结果区的「存档」按钮，盘面与解读就会保存在本机，可随时回来翻看。'),
          ),
    );
  }

  return { Page: ArchivePage, CSS };
}
