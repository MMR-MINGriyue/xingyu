/**
 * 星谕 · 双人对照（克制版）自检
 * 运行：node src/selftest-partner.mjs
 */
let pass = 0;
let fail = 0;
function ok(name, cond, detail) {
  const v = cond === undefined ? true : !!cond;
  if (v) { pass++; console.log('  [通过] ' + name); }
  else { fail++; console.log('  [失败] ' + name + (detail ? ' -- ' + detail : '')); }
}

function mockStore() {
  const data = new Map();
  return {
    data,
    getItem(k) { return data.has(k) ? data.get(k) : null; },
    setItem(k, v) { data.set(k, String(v)); },
    removeItem(k) { data.delete(k); },
    clear() { data.clear(); },
  };
}

const store = mockStore();
globalThis.localStorage = store;

const P = await import('./partner.js');
const {
  PARTNER_KEY, MAX_ENTRIES, listSessions, saveSession, getSession, removeSession,
  clearSessions, subscribe, exportJson, buildPrompts, _internal,
} = P;

console.log('== 常量与空态 ==');
ok('PARTNER_KEY 常量', PARTNER_KEY === 'xingyu.pwa.partner.v1', String(PARTNER_KEY));
ok('MAX_ENTRIES 常量', MAX_ENTRIES === 10, String(MAX_ENTRIES));
ok('key 命名空间与 archive 隔离', PARTNER_KEY !== 'xingyu.pwa.archive.v1');
clearSessions();
ok('空列表返回数组', Array.isArray(listSessions()) && listSessions().length === 0);
ok('空列表时 getSession 为 null', getSession('nope') === null);

console.log('== 保存 / 读取 / 白名单 ==');
const sample = {
  labelA: '甲', labelB: '乙', question: '最近的一次争执',
  cardA: '节制', cardB: '星星', moodA: 2, moodB: 5, note: '记一笔',
  prompts: [{ id: 'q1', text: '问题？', kind: 'question', ruleId: 'r1' }],
  disclaimer: '本地声明',
  injected: 'should be dropped', evil: { nested: true },
};
const saved = saveSession(sample);
ok('saveSession 返回记录', !!saved && typeof saved === 'object');
ok('stamp id', typeof saved.id === 'string' && saved.id.length > 0, saved && saved.id);
ok('stamp createdAt 为 ISO 时间', typeof saved.createdAt === 'string' && !Number.isNaN(Date.parse(saved.createdAt)), saved && saved.createdAt);
ok('save→get 命中', !!getSession(saved.id) && getSession(saved.id).labelA === '甲');
ok('列表长度 1', listSessions().length === 1);
ok('白名单丢弃注入字段', saved.injected === undefined && saved.evil === undefined);
ok('白名单保留约定字段', saved.cardA === '节制' && saved.moodB === 5 && saved.note === '记一笔');
ok('prompts 子字段白名单', saved.prompts.length === 1 && saved.prompts[0].ruleId === 'r1' && saved.prompts[0].kind === 'question');
ok('坏 mood 归零', _internal.normSession({ id: 'x', moodA: 99, moodB: '5' }).moodA === 0 && _internal.normSession({ id: 'x', moodB: '5' }).moodB === 0);
ok('无 id 的坏数据整条丢弃', _internal.normSession({ labelA: 'x' }) === null);
ok('JSON 坏数据不抛错', (() => { store.setItem(PARTNER_KEY, '{bad'); return listSessions().length === 0; })());
store.setItem(PARTNER_KEY, JSON.stringify([saved]));

console.log('== buildPrompts（纯函数 / 克制口径）==');
const input = { cardA: '节制', cardB: '星星', moodA: 3, moodB: 3 };
const r1 = buildPrompts(input);
const r2 = buildPrompts({ ...input });
ok('确定性：同输入同输出', JSON.stringify(r1) === JSON.stringify(r2));
ok('返回 prompts + disclaimer', Array.isArray(r1.prompts) && typeof r1.disclaimer === 'string');
const promptsText = JSON.stringify({ prompts: r1.prompts });
const forbidden = ['灵魂伴侣', '合盘', '定论', '分数', '预测'];
for (const w of forbidden) ok('禁词不出现：' + w, !promptsText.includes(w));
ok('免责声明在单次结果中', r1.disclaimer === '本工具用于文化研习与自我反思，不构成预测或任何决策依据。');
ok('2-3 个开放问题 + 1 个边界练习', r1.prompts.filter((p) => p.kind === 'question').length >= 2 && r1.prompts.filter((p) => p.kind === 'boundary').length === 1);
ok('每条 prompt 都有 ruleId', r1.prompts.every((p) => typeof p.ruleId === 'string' && p.ruleId.length > 0));
ok('每条 prompt 都有 id 与 text', r1.prompts.every((p) => typeof p.id === 'string' && typeof p.text === 'string' && p.text.length > 0));
ok('ruleId 可区分问题与边界', new Set(r1.prompts.map((p) => p.ruleId)).size === r1.prompts.length);
const sync = buildPrompts({ moodA: 3, moodB: 3 });
const gap = buildPrompts({ moodA: 1, moodB: 5 });
ok('心情差分支改变输出', JSON.stringify(sync) !== JSON.stringify(gap));
ok('gap 分支 ruleId 可追溯', gap.prompts.every((p) => p.ruleId.includes('.gap')));
ok('sync 分支 ruleId 可追溯', sync.prompts.every((p) => p.ruleId.includes('.sync')));
ok('无牌输入也生成提示', buildPrompts({}).prompts.length >= 3);
ok('极值输入不抛错且带声明', (() => { const r = buildPrompts({ moodA: 0, moodB: 9, cardA: 7, cardB: null }); return !!r.disclaimer && r.prompts.length === 4; })());

console.log('== 订阅 / 删除 / 清空 / 导出 ==');
let hits = 0;
const unsub = subscribe(() => { hits++; });
saveSession({ labelA: '订阅测试' });
ok('subscribe 收到通知', hits >= 1, String(hits));
unsub();
saveSession({ labelA: '不应再通知' });
const afterUnsub = hits;
ok('unsubscribe 生效', (() => { saveSession({ labelA: '再次' }); return hits === afterUnsub; })());
const all = listSessions();
ok('多条按新→旧排序', all.every((s, i) => i === 0 || (all[i - 1].createdAt || '') >= (s.createdAt || '')));
const target = all[all.length - 1];
removeSession(target.id);
ok('removeSession 删除命中', getSession(target.id) === null);
ok('removeSession 不影响他人', listSessions().some((s) => s.id !== target.id));
const exported = JSON.parse(exportJson());
ok('exportJson 形状 app/version/sessions', exported.app === '星谕' && exported.version === 1 && Array.isArray(exported.sessions));
ok('exportJson 带 exportedAt 时间戳', typeof exported.exportedAt === 'string' && !Number.isNaN(Date.parse(exported.exportedAt)));
const exportedOne = JSON.parse(exportJson(listSessions()[0].id));
ok('exportJson 支持指定 id', exportedOne.sessions.length === 1 && exportedOne.sessions[0].id === listSessions()[0].id);
ok('exportJson 输出不含注入字段', !JSON.stringify(exported).includes('injected'));
clearSessions();
ok('clearSessions 清空', listSessions().length === 0);

console.log('== 降级：无 localStorage / 配额耗尽 ==');
delete globalThis.localStorage;
ok('无 localStorage 时 listSessions 为空', Array.isArray(listSessions()) && listSessions().length === 0);
ok('无 localStorage 时 saveSession 返回 null', saveSession({ labelA: 'x' }) === null);
ok('无 localStorage 时 remove/clear 不抛错', (() => { try { removeSession('x'); clearSessions(); return true; } catch (_) { return false; } })());
ok('无 localStorage 时 exportJson 仍返回合法 JSON', (() => { try { const o = JSON.parse(exportJson()); return Array.isArray(o.sessions); } catch (_) { return false; } })());

const quotaStore = {
  getItem() { return null; },
  setItem() { throw new Error('QuotaExceededError'); },
  removeItem() {}, clear() {},
};
globalThis.localStorage = quotaStore;
ok('配额耗尽时 saveSession 返回 null', saveSession({ labelA: 'quota' }) === null);
ok('配额耗尽时 emit 不误报（存储仍空）', listSessions().length === 0);
// 阈值取一条完整记录所需字节数附近：第二条会被拒，裁剪到 1 条后须能落库
const oneRecordBytes = JSON.stringify([{
  id: 'pt-xxxxxxxxxx-yyyyy', createdAt: new Date().toISOString(),
  labelA: '', labelB: '', question: '', cardA: '', cardB: '',
  moodA: 3, moodB: 3, prompts: [], note: '', disclaimer: '',
}]).length;
const cap = oneRecordBytes + 40; // 只够放 1 条；第 2 条写入时触发配额异常
const trimStore = {
  data: new Map(),
  getItem(k) { return this.data.has(k) ? this.data.get(k) : null; },
  setItem(k, v) { if (String(v).length > cap) throw new Error('QuotaExceededError'); this.data.set(k, String(v)); },
  removeItem(k) { this.data.delete(k); }, clear() { this.data.clear(); },
};
globalThis.localStorage = trimStore;
const trimmed = saveSession({ labelA: '甲' });
ok('配额紧张时写入第一条', trimmed !== null);
const trimmed2 = saveSession({ labelA: '乙' });
ok('配额紧张时裁剪后仍可保存最近一条', trimmed2 !== null && listSessions().length === 1 && listSessions()[0].labelA === '乙');
globalThis.localStorage = store;

console.log('=== 结果：' + pass + ' 通过 / ' + fail + ' 失败 ===');
process.exit(fail ? 1 : 0);
