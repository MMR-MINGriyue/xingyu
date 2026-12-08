/** 星谕 · 术数集合配置（由 _split_packages.py 生成） */
export const ARTS = [
  { id: 'tarot', label: '塔罗', short: '塔罗', note: '78 张牌组 · 三种牌阵 · 正逆位' },
  { id: 'astrology', label: '西方占星', short: '占星', note: '本命星盘 · 十二宫位 · 相位格局' },
];
export const LS_KEY = 'guanxiang-west.arts.v1';
export const DEFAULT_ART_CONFIG = { default: 'tarot', enabled: {
    tarot: true,
    astrology: false,
} };
const ART_IDS = ARTS.map((a) => a.id);
function isArtId(id) { return ART_IDS.indexOf(id) >= 0; }
export function normalizeConfig(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const se = src.enabled && typeof src.enabled === 'object' ? src.enabled : {};
  const enabled = {};
  for (const id of ART_IDS) enabled[id] = se[id] === true;
  if (!ART_IDS.some((id) => enabled[id])) for (const id of ART_IDS) enabled[id] = DEFAULT_ART_CONFIG.enabled[id] === true;
  let def = isArtId(src.default) ? src.default : DEFAULT_ART_CONFIG.default;
  if (!enabled[def]) def = ART_IDS.filter((id) => enabled[id])[0] || DEFAULT_ART_CONFIG.default;
  return { default: def, enabled };
}
export function readConfig() {
  try { const raw = globalThis.localStorage && globalThis.localStorage.getItem(LS_KEY);
    return raw ? normalizeConfig(JSON.parse(raw)) : normalizeConfig(DEFAULT_ART_CONFIG); }
  catch (_) { return normalizeConfig(DEFAULT_ART_CONFIG); }
}
export function writeConfig(next) {
  const cfg = normalizeConfig(next);
  try { if (globalThis.localStorage) globalThis.localStorage.setItem(LS_KEY, JSON.stringify(cfg)); } catch (_) {}
  emit(cfg); return cfg;
}
const listeners = [];
export function subscribe(fn) {
  if (typeof fn !== 'function') return () => {};
  listeners.push(fn);
  return () => { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); };
}
function emit(cfg) { for (const fn of listeners.slice()) { try { fn(cfg); } catch (_) {} } }
export function setEnabled(cfg, id, on) {
  if (!isArtId(id)) return normalizeConfig(cfg);
  return writeConfig({ default: cfg && cfg.default, enabled: Object.assign({}, cfg && cfg.enabled, { [id]: !!on }) });
}
export function setDefault(cfg, id) {
  if (!isArtId(id)) return normalizeConfig(cfg);
  return writeConfig({ default: id, enabled: Object.assign({}, cfg && cfg.enabled, { [id]: true }) });
}
export function resetConfig() { return writeConfig(DEFAULT_ART_CONFIG); }
export function enabledArts(cfg) { const c = normalizeConfig(cfg); return ARTS.filter((a) => c.enabled[a.id]); }
export function activeArt(cfg) { return normalizeConfig(cfg).default; }
export const _internal = { ART_IDS, isArtId, listeners };
