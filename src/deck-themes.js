/* 卡组（deck skin）定义
 *
 * 设计原则：卡组只换「皮肤」——调色、线宽、圆角、材质纹理、字体；
 * 78 张牌的母题符号（愚者=日出、魔术师=无限符、权杖三=三支权杖…）恒不改变，
 * 保证换卡组时牌的辨识度不丢、牌义不变。
 *
 * 实现方式：每套卡组 = 一组 CSS 变量覆盖，作用域 `.gx-deck-<id>`。
 * 不写 :root / body，不污染宿主或其他 tab；变量挂在根容器上后由
 * `.gx-face-*` 规则继承，所以一次切换覆盖全 App 所有牌面（占卜/今日/牌库）。
 */

/** @typedef {{id:string,label:string,note:string,vars:Record<string,string>}} DeckTheme */

/** 六套卡组：两套深色、两套浅色纸质、一套霓虹、一套自然。 */
export const DECK_THEMES = [
  {
    id: 'starblue',
    label: '深蓝星图',
    note: '午夜蓝底 · 银白线描 · 星点微光',
    vars: {
      '--gf-bg': '#122145',
      '--gf-frame': '#5B82B8',
      '--gf-inner': '#2A4470',
      '--gf-ink': '#DCE6F5',
      '--gf-name': '#EAF1FB',
      '--gf-emblem-bg': '#0B1730',
      '--gf-glow': 'rgba(220,230,245,.35)',
      '--gf-pip': 'rgba(220,230,245,.025)',
      '--gf-radius': '6px',
      '--gf-line': '1.7',
      '--gf-bold': '2.6',
      '--gf-font': '"Songti SC","STSong","SimSun",serif',
      '--gf-tex':
        'radial-gradient(circle at 20% 30%,rgba(220,230,245,.10) 0,transparent 2px),radial-gradient(circle at 75% 65%,rgba(220,230,245,.08) 0,transparent 1.5px)',
    },
  },
  {
    id: 'inkwash',
    label: '水墨宣纸',
    note: '宣纸底 · 墨线 · 宋楷 · 直角',
    vars: {
      '--gf-bg': '#F7F3E9',
      '--gf-frame': '#B9A88A',
      '--gf-inner': '#D9CDB4',
      '--gf-ink': '#2B2B2B',
      '--gf-name': '#1A1A1A',
      '--gf-emblem-bg': '#EFE9DA',
      '--gf-glow': 'rgba(43,43,43,.14)',
      '--gf-pip': 'rgba(43,43,43,.04)',
      '--gf-radius': '2px',
      '--gf-line': '1.55',
      '--gf-bold': '2.4',
      '--gf-font': '"Songti SC","STSong","SimSun",serif',
      '--gf-tex':
        'repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(43,43,43,.022) 3px,rgba(43,43,43,.022) 4px)',
    },
  },
  {
    id: 'gilded',
    label: '鎏金密仪',
    note: '近黑底 · 烫金渐变线 · 菱格暗纹 · 铆点金边',
    vars: {
      '--gf-bg': '#12100E',
      '--gf-frame': '#6E6238',
      '--gf-inner': '#4E4324',
      '--gf-ink': '#D9B86A',
      '--gf-name': '#EDE3C8',
      '--gf-emblem-bg': '#0A0908',
      '--gf-glow': 'rgba(240,214,140,.55)',
      '--gf-pip': 'rgba(217,184,106,.05)',
      '--gf-radius': '4px',
      '--gf-line': '1.9',
      '--gf-bold': '2.8',
      '--gf-font': '"Songti SC","STSong","SimSun",serif',
      '--gf-tex':
        'radial-gradient(circle at 70% 18%,rgba(217,184,106,.16) 0,transparent 2px),radial-gradient(circle at 28% 76%,rgba(217,184,106,.12) 0,transparent 1.5px),repeating-linear-gradient(45deg,rgba(217,184,106,.045) 0,rgba(217,184,106,.045) 1px,transparent 1px,transparent 11px),repeating-linear-gradient(-45deg,rgba(217,184,106,.045) 0,rgba(217,184,106,.045) 1px,transparent 1px,transparent 11px)',
      /* ── 鎏金专属：以下变量只有这套卡组声明，其余五套缺省即自动关闭 ── */
      /* 线描走竖向金属渐变（暗金→亮金→暗金→亮金→暗金），而非单一平涂金 */
      '--gf-ink-stroke': 'url(#gx-face-gold)',
      /* 金属反光需要「紧亮 + 远柔」两层光晕才立得住 */
      '--gf-glow2': 'rgba(217,184,106,.34)',
      /* 让开 .gx-face-frame 的实底，卡底菱格暗纹与星点才能透出来 */
      '--gf-frame-opaque': '0',
      /* 分隔线两端铆点 */
      '--gf-rivet': '.9',
      /* 外缘一圈细金边 + 贴卡外发光 */
      '--gf-edge': 'rgba(217,184,106,.38)',
      '--gf-edge-glow': 'rgba(217,184,106,.14)',
      /* 罗马数字/序号用更亮的金，与线描渐变拉开层次 */
      '--gf-num': '#F7E7B0',
      '--gf-ring': '#C9A24A',
      '--gf-ring-op': '.42',
      '--gf-ring-faint': '.2',
      '--gf-tick': '#F3DC9C',
    },
  },
  {
    id: 'parchment',
    label: '羊皮古卷',
    note: '暖褐纸 · 深棕线 · 大圆角 · 做旧斑',
    vars: {
      '--gf-bg': '#E8DCC0',
      '--gf-frame': '#A8895E',
      '--gf-inner': '#C9B48C',
      '--gf-ink': '#4A3628',
      '--gf-name': '#3A2A1E',
      '--gf-emblem-bg': '#DCCDAE',
      '--gf-glow': 'rgba(74,54,40,.18)',
      '--gf-pip': 'rgba(74,54,40,.05)',
      '--gf-radius': '8px',
      '--gf-line': '1.5',
      '--gf-bold': '2.3',
      '--gf-font': '"Songti SC","STSong","SimSun",serif',
      '--gf-tex':
        'radial-gradient(circle at 25% 20%,rgba(120,90,55,.10) 0,transparent 26px),radial-gradient(circle at 80% 78%,rgba(120,90,55,.08) 0,transparent 22px)',
    },
  },
  {
    id: 'neon',
    label: '霓虹夜行',
    note: '极夜底 · 青绿荧光 · 等宽字 · 大圆角',
    vars: {
      '--gf-bg': '#0A0E1A',
      '--gf-frame': '#1E4257',
      '--gf-inner': '#16303F',
      '--gf-ink': '#4FE3C1',
      '--gf-name': '#B8FFF0',
      '--gf-emblem-bg': '#050810',
      '--gf-glow': 'rgba(79,227,193,.6)',
      '--gf-pip': 'rgba(79,227,193,.05)',
      '--gf-radius': '10px',
      '--gf-line': '1.9',
      '--gf-bold': '2.9',
      '--gf-font': 'ui-monospace,SFMono-Regular,Menlo,monospace',
      '--gf-tex':
        'radial-gradient(circle at 50% 0%,rgba(79,227,193,.12) 0,transparent 40px)',
    },
  },
  {
    id: 'botanical',
    label: '植物图鉴',
    note: '米绿底 · 草木绿线 · 小圆角',
    vars: {
      '--gf-bg': '#F2F5EC',
      '--gf-frame': '#9DB89C',
      '--gf-inner': '#C4D6BF',
      '--gf-ink': '#3F6B4A',
      '--gf-name': '#2C4A33',
      '--gf-emblem-bg': '#E6EDDE',
      '--gf-glow': 'rgba(63,107,74,.14)',
      '--gf-pip': 'rgba(63,107,74,.05)',
      '--gf-radius': '3px',
      '--gf-line': '1.55',
      '--gf-bold': '2.4',
      '--gf-font': '"Songti SC","STSong","SimSun",serif',
      '--gf-tex':
        'radial-gradient(circle at 30% 25%,rgba(63,107,74,.07) 0,transparent 30px)',
    },
  },
];

/** 卡组选择持久化键（PWA 专属，与宿主 DSH 插件隔离）。 */
export const DECK_LS_KEY = 'xingyu.pwa.deck.v1';

/** 按 id 取卡组，未知 id 回退到第一套。 */
export function deckById(id) {
  for (let i = 0; i < DECK_THEMES.length; i++) {
    if (DECK_THEMES[i].id === id) return DECK_THEMES[i];
  }
  return DECK_THEMES[0];
}

/** 生成六套卡组的 CSS（每套一个 `.gx-deck-<id>{…}` 作用域）。 */
export function deckCss() {
  const out = [];
  for (let i = 0; i < DECK_THEMES.length; i++) {
    const t = DECK_THEMES[i];
    const decl = Object.keys(t.vars)
      .map((k) => k + ':' + t.vars[k])
      .join(';');
    out.push('.gx-deck-' + t.id + '{' + decl + '}');
  }
  return out.join('\n');
}
