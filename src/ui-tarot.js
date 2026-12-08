/**
 * 观象 · 塔罗 UI 视图
 *
 * 导出 createTarotViews(React, compute, interpret, buildPrompt, DISCLAIMER_TEXT) → {Page, CSS}
 * Hub 只用 Page。CSS 全部使用 var(--dsw-alias-*) 语义色，禁硬编码色值。
 * 结果态含：牌阵（按位置排列的牌卡，正逆位有视觉区分）、统计、解读、提示词导出、溯源、免责。
 */

const FACE_CSS = `
.gx-tarot{font-family:var(--dsw-font-body,inherit);color:var(--dsw-alias-label-primary)}
.gx-seal{width:34px;height:34px;flex:0 0 34px;border-radius:4px;background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base);display:flex;align-items:center;justify-content:center;font-family:var(--dsw-font-title,serif);font-size:19px;line-height:1;user-select:none}
.gx-head{display:flex;align-items:center;gap:10px;margin-bottom:14px}
.gx-title{margin:0;font-size:17px;font-weight:500;color:var(--dsw-alias-label-primary);letter-spacing:.02em}
.gx-sub{margin:2px 0 0;font-size:12px;color:var(--dsw-alias-label-secondary)}
.gx-head-meta{flex:0 0 auto;max-width:46%;text-align:right;font-size:11px;line-height:1.5;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gx-layout{display:grid;grid-template-columns:280px minmax(0,1fr);gap:18px;align-items:start}
.gx-side{position:sticky;top:0;display:flex;flex-direction:column;gap:12px}
.gx-card{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:14px 16px;min-width:0}
.gx-card-title{margin:0 0 10px;font-size:13px;font-weight:500;color:var(--dsw-alias-label-primary);display:flex;align-items:baseline;gap:8px}
.gx-card-title i{margin-left:auto;font-style:normal;font-size:11px;font-weight:400;color:var(--dsw-alias-label-secondary)}
.gx-field{display:flex;flex-direction:column;gap:4px;margin-bottom:10px}
.gx-field>label{font-size:11.5px;color:var(--dsw-alias-label-secondary)}
.gx-field input,.gx-field select,.gx-field textarea{width:100%;box-sizing:border-box;padding:6px 8px;font-size:13px;font-family:inherit;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:5px;outline:none}
.gx-field input:focus,.gx-field select:focus,.gx-field textarea:focus{border-color:var(--dsw-alias-brand-primary)}
.gx-field textarea{min-height:60px;resize:vertical}
.gx-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.gx-btn{padding:6px 14px;font-size:13px;font-family:inherit;border-radius:5px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);cursor:pointer;transition:background .12s ease}
.gx-btn:hover{background:var(--dsw-alias-bg-layer-1)}
.gx-btn-primary{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-layer-1)}
.gx-btn-primary:hover{opacity:.9;background:var(--dsw-alias-brand-primary)}
.gx-side .gx-actions .gx-btn-primary{flex:1 1 auto}
.gx-err{font-size:11.5px;color:var(--dsw-alias-state-error-primary);line-height:1.5}
.gx-note{font-size:11.5px;line-height:1.6;color:var(--dsw-alias-label-secondary)}
.gx-note code{font-size:11px;padding:0 3px;border-radius:3px;background:var(--dsw-alias-bg-layer-2)}
.gx-empty{padding:48px 20px;text-align:center;color:var(--dsw-alias-label-secondary)}
.gx-empty h3{margin:0 0 8px;font-size:14px;font-weight:500;color:var(--dsw-alias-label-primary)}
.gx-chips{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px}
.gx-chip{padding:5px 12px;font-size:12px;font-family:inherit;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);cursor:pointer}
.gx-chip:hover{border-color:var(--dsw-alias-brand-primary)}
.gx-result{display:flex;flex-direction:column;gap:12px;min-width:0}
.gx-spread{display:flex;flex-wrap:wrap;gap:10px}
/* 牌卡 = 原创几何占位图形（零版权，符合 tarot.md §7）。
   颜色/线宽/圆角/纹理全部走 --gf-* 卡组变量（deck-themes.js），
   无卡组 class 时回退到「深蓝星图」原值，外观与旧版一致。 */
.gx-card-slot{flex:1 1 150px;min-width:130px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2);padding:10px 11px;min-width:0;position:relative}
.gx-card-slot.reversed .gx-card-face{transform:rotate(180deg)}
.gx-card-pos{font-size:10.5px;color:var(--dsw-alias-label-secondary);margin-bottom:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gx-card-pos b{color:var(--dsw-alias-brand-primary);font-weight:500}
.gx-card-face{border:1px solid var(--gf-frame,#5B82B8);border-radius:var(--gf-radius,6px);background:var(--gf-bg,#122145);background-image:var(--gf-tex,radial-gradient(circle at 20% 30%,rgba(220,230,245,.10) 0,transparent 2px),radial-gradient(circle at 75% 65%,rgba(220,230,245,.08) 0,transparent 1.5px));padding:6px;transition:transform .15s ease;box-shadow:inset 0 0 0 1px var(--gf-inner,#2A4470),0 0 0 1px var(--gf-edge,transparent),0 0 14px var(--gf-edge-glow,transparent)}
.gx-face-svg{width:100%;height:auto;display:block}
.gx-face-inner{stroke:var(--gf-inner,#2A4470);stroke-width:1;fill:none}
.gx-face-num{fill:var(--gf-num,var(--gf-ink,#DCE6F5));font-family:var(--gf-font,"Songti SC","STSong","SimSun",serif);font-size:15px;letter-spacing:.05em}
.gx-face-name{fill:var(--gf-name,#EAF1FB);font-family:var(--gf-font,"Songti SC","STSong","SimSun",serif);font-size:12px}
.gx-face-elem{fill:var(--gf-ink,#DCE6F5);font-family:var(--gf-font,"Songti SC","STSong","SimSun",serif);font-size:9px;opacity:.85}
.gx-face-line{fill:none;stroke:var(--gf-ink-stroke,var(--gf-ink,#DCE6F5));stroke-width:var(--gf-line,1.7);stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 2px var(--gf-glow,rgba(220,230,245,.35))) drop-shadow(0 0 7px var(--gf-glow2,transparent))}
.gx-face-line.thin{stroke-width:1.3}
.gx-face-dot{fill:var(--gf-ink,#DCE6F5);filter:drop-shadow(0 0 2px var(--gf-glow,rgba(220,230,245,.5)))}
.gx-face-pipbg{fill:var(--gf-pip,rgba(220,230,245,.025));stroke:var(--gf-inner,#2A4470);stroke-width:.6}
.gx-face-corner{fill:none;stroke:var(--gf-ink,#DCE6F5);stroke-width:1;opacity:.75}
.gx-face-divider{stroke:var(--gf-frame,#5B82B8);stroke-width:.7;opacity:.8}
/* 分隔线铆点：默认不可见（--gf-rivet 缺省 0），只有声明了该变量的卡组才显示 */
.gx-face-rivet{fill:var(--gf-ink,#DCE6F5);opacity:var(--gf-rivet,0)}
.gx-face-emblem{fill:var(--gf-emblem-bg,#0B1730);stroke:var(--gf-ink,#DCE6F5);stroke-width:.9}
.gx-face-emblem-txt{fill:var(--gf-ink,#DCE6F5);font-family:var(--gf-font,"Songti SC","STSong","SimSun",serif);font-size:8px}
.gx-face-name{font-size:11px}
.gx-face-frame{stroke:var(--gf-frame,#5B82B8);stroke-width:2;fill:var(--gf-bg,#122145);fill-opacity:var(--gf-frame-opaque,1)}
/* v2.6 方向 C「仪轨符记」：粗笔主体 + 仪式双环 + 数字牌环形计数刻痕。
   色值只写在 .gx-face-* 类域内，不写 :root/body，不污染宿主 token。 */
.gx-face-line.gx-face-bold{stroke-width:var(--gf-bold,2.6)}
.gx-face-ring{fill:none;stroke:var(--gf-ring,var(--gf-ink,#DCE6F5));stroke-width:.8;opacity:var(--gf-ring-op,.28)}
.gx-face-ring.faint{opacity:var(--gf-ring-faint,.13)}
.gx-face-tick{stroke:var(--gf-tick,var(--gf-ink,#DCE6F5));stroke-width:2.1;stroke-linecap:round;filter:drop-shadow(0 0 2px var(--gf-glow,rgba(220,230,245,.45))) drop-shadow(0 0 6px var(--gf-glow2,transparent))}
.gx-card-orient{font-size:10px;padding:1px 6px;border-radius:3px;border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);margin-top:6px;display:inline-block}
.gx-card-orient.reversed{border-color:var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-state-warn-primary)}
.gx-card-tags{font-size:10.5px;color:var(--dsw-alias-label-secondary);line-height:1.5;margin-top:6px}
.gx-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px}
.gx-stat{border:1px solid var(--dsw-alias-border-l1);border-radius:6px;padding:8px 10px;background:var(--dsw-alias-bg-layer-2)}
.gx-stat .k{font-size:10px;color:var(--dsw-alias-label-secondary)}
.gx-stat .v{font-size:15px;color:var(--dsw-alias-label-primary);margin-top:2px;font-family:var(--dsw-font-title,serif)}
.gx-table{width:100%;border-collapse:collapse;font-size:12px}
.gx-table th{text-align:left;font-weight:500;color:var(--dsw-alias-label-secondary);padding:5px 8px;border-bottom:1px solid var(--dsw-alias-border-l1);white-space:nowrap}
.gx-table td{padding:5px 8px;border-bottom:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-primary);vertical-align:top}
.gx-item{padding:10px 0;border-bottom:1px solid var(--dsw-alias-border-l1)}
.gx-item:last-child{border-bottom:none}
.gx-item-title{display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:500;color:var(--dsw-alias-label-primary);margin-bottom:4px;flex-wrap:wrap}
.gx-item-text{margin:0;font-size:12.5px;line-height:1.75;color:var(--dsw-alias-label-primary);white-space:pre-wrap}
.gx-item-basis{margin-top:5px;font-size:10.5px;color:var(--dsw-alias-label-secondary);font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
.gx-badge{font-size:10px;padding:1px 6px;border-radius:3px;border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);font-weight:400;white-space:nowrap}
.gx-disclaimer{margin-top:14px;padding-top:10px;border-top:1px solid var(--dsw-alias-border-l1);font-size:11px;line-height:1.6;color:var(--dsw-alias-label-secondary)}
.gx-meta{margin:8px 0 0;font-size:10.5px;line-height:1.6;color:var(--dsw-alias-label-secondary);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;word-break:break-all}
.gx-toggle{font-size:11.5px;font-family:inherit;padding:0;border:none;background:none;color:var(--dsw-alias-brand-primary);cursor:pointer;text-decoration:underline;text-underline-offset:2px}
.gx-prov li{font-size:10.5px;line-height:1.55;color:var(--dsw-alias-label-secondary);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;word-break:break-all}
.gx-prov li b{color:var(--dsw-alias-label-primary);font-weight:500}
.gx-check{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:var(--dsw-alias-label-secondary);cursor:pointer;user-select:none}
.gx-check input{accent-color:var(--dsw-alias-brand-primary);margin:0}
.gx-prompt-out{margin-top:10px;border-top:1px solid var(--dsw-alias-border-l1);padding-top:10px}
.gx-prompt-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.gx-prompt-stat{font-size:10.5px;color:var(--dsw-alias-label-secondary);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;margin-right:auto}
.gx-prompt-copied{font-size:11px;color:var(--dsw-alias-state-success-primary)}
.gx-prompt-text{width:100%;box-sizing:border-box;min-height:180px;resize:vertical;padding:10px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;line-height:1.6;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:6px;white-space:pre-wrap;outline:none}
.gx-prompt-text:focus-visible{border-color:var(--dsw-alias-brand-primary)}
.gx-icon{display:inline-flex;align-items:center;justify-content:center}

@media (max-width:1000px){
  .gx-layout{grid-template-columns:minmax(0,1fr)}
  .gx-side{position:static}
}
@media (prefers-reduced-motion:reduce){
  .gx-card-face{transition:none}
  .gx-btn{transition:none}
}
`;

/* ===== 原创塔罗牌面（零版权占位语义图形，符合 calc/tarot.md §7）=====
   程序化 SVG：花色用通用几何（权杖/圣杯/宝剑/五芒星），大阿卡那按序号轮换
   母题，宫廷牌用抽象人形+冠冕，数字牌用点阵。绝不内嵌/复制受版权牌面插画。 */
const TAROT_ROMAN = {0:'0',1:'I',2:'II',3:'III',4:'IV',5:'V',6:'VI',7:'VII',8:'VIII',9:'IX',
  10:'X',11:'XI',12:'XII',13:'XIII',14:'XIV',15:'XV',16:'XVI',17:'XVII',18:'XVIII',19:'XIX',20:'XX',21:'XXI'};
const TAROT_MAJOR_NAMES = ['愚者','魔术师','女祭司','女皇','皇帝','教皇','恋人','战车','力量','隐者',
  '命运之轮','正义','倒吊人','死神','节制','恶魔','高塔','星星','月亮','太阳','审判','世界'];
const TAROT_SUIT_NAMES = { wands:'权杖', cups:'圣杯', swords:'宝剑', pentacles:'星币' };
const TAROT_COURT_NAMES = { page:'侍从', knight:'骑士', queen:'王后', king:'国王' };
const TAROT_ELEM_CN = { fire:'火', water:'水', air:'风', earth:'土' };

function tarotCardName(id) {
  const m = /^(major|wands|cups|swords|pentacles)\.(.*)$/.exec(id || '');
  if (!m) return id || '';
  if (m[1] === 'major') {
    const i = parseInt(m[2], 10);
    return TAROT_MAJOR_NAMES[i] || ('大阿卡那 ' + m[2]);
  }
  const suit = TAROT_SUIT_NAMES[m[1]] || m[1];
  if (TAROT_COURT_NAMES[m[2]]) return suit + TAROT_COURT_NAMES[m[2]];
  const num = parseInt(m[2], 10);
  const cn = ['','一','二','三','四','五','六','七','八','九','十'];
  return suit + (cn[num] || m[2]);
}

const TAROT_PIP_POS = {
  1:[[60,90]], 2:[[60,48],[60,132]], 3:[[60,46],[60,90],[60,134]],
  4:[[38,50],[82,50],[38,130],[82,130]], 5:[[38,50],[82,50],[60,90],[38,130],[82,130]],
  6:[[38,46],[82,46],[38,90],[82,90],[38,134],[82,134]],
  7:[[38,44],[82,44],[60,67],[38,90],[82,90],[38,134],[82,134]],
  8:[[38,44],[82,44],[60,67],[38,90],[82,90],[60,112],[38,134],[82,134]],
  9:[[38,42],[82,42],[38,72],[82,72],[60,90],[38,108],[82,108],[38,138],[82,138]],
  10:[[38,42],[82,42],[60,57],[38,72],[82,72],[38,108],[82,108],[60,123],[38,138],[82,138]],
};

/* 每个符号返回 h() 节点数组；样式全部走 gx-face-* 类（scoped 在牌面） */
function suitSymbol(h, suit, cx, cy, s) {
  const L = (x1,y1,x2,y2,cls) => h('line', {x1:x1,y1:y1,x2:x2,y2:y2,className:cls||'gx-face-line'});
  const P = (d,cls) => h('path', {d:d,className:cls||'gx-face-line'});
  let mark;
  if (suit === 'wands') mark = [
    L(cx,cy-13*s,cx,cy+13*s),
    P('M'+(cx-4*s)+','+(cy-9*s)+' L'+cx+','+(cy-13*s)+' L'+(cx+4*s)+','+(cy-9*s)),
    L(cx-3.2*s,cy+s,cx+3.2*s,cy+s,'gx-face-line thin'),
    L(cx-3.2*s,cy+6*s,cx+3.2*s,cy+6*s,'gx-face-line thin'),
  ];
  else if (suit === 'cups') mark = [
    P('M'+(cx-8*s)+','+(cy-7*s)+' L'+(cx+8*s)+','+(cy-7*s)+' L'+(cx+5*s)+','+(cy+5*s)+' L'+(cx-5*s)+','+(cy+5*s)+' Z'),
    L(cx,cy+5*s,cx,cy+11*s), L(cx-6*s,cy+11*s,cx+6*s,cy+11*s),
  ];
  else if (suit === 'swords') mark = [
    P('M'+cx+','+(cy-14*s)+' L'+(cx-2.6*s)+','+(cy+2*s)+' L'+(cx+2.6*s)+','+(cy+2*s)+' Z'),
    L(cx-7*s,cy+3*s,cx+7*s,cy+3*s), L(cx,cy+3*s,cx,cy+12*s),
    h('circle', {cx:cx,cy:cy+13*s,r:1.6*s,className:'gx-face-dot'}),
  ];
  else {
    const pts = [];
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI/2 + i*4*Math.PI/5;
      pts.push((cx+8*s*Math.cos(a)).toFixed(1) + ',' + (cy+8*s*Math.sin(a)).toFixed(1));
    }
    mark = [
      h('circle', {cx:cx,cy:cy,r:9.5*s,className:'gx-face-line'}),
      h('polygon', {points:pts.join(' '),className:'gx-face-line'}),
    ];
  }
  return [h('circle', {cx:cx,cy:cy,r:16*s,className:'gx-face-pipbg'})].concat(mark);
}function majorSymbol(h, cx, cy, s, idx) {
  const L = (x1,y1,x2,y2,cls) => h('line', {x1:x1,y1:y1,x2:x2,y2:y2,className:cls||'gx-face-line'});
  const C = (r,cls) => h('circle', {cx:cx,cy:cy,r:r,className:cls||'gx-face-line'});
  const P = (d,cls) => h('path', {d:d,className:cls||'gx-face-line'});
  const D = (dx,dy,r) => h('circle',{cx:cx+dx*s,cy:cy+dy*s,r:(r||1.6)*s,className:'gx-face-dot'});
  const R = (w,hgt) => h('rect',{x:cx-w*s/2,y:cy-hgt*s/2,width:w*s,height:hgt*s,rx:s,className:'gx-face-line'});
  const ring = (n,r0,r1) => { const out=[]; for(let k=0;k<n;k++){const a=k*2*Math.PI/n; out.push(L(cx+r0*s*Math.cos(a),cy+r0*s*Math.sin(a),cx+r1*s*Math.cos(a),cy+r1*s*Math.sin(a)));} return out; };
  switch (idx) {
    case 0: { // 愚者：日出 + 七光芒
      const out = [P('M'+(cx-9*s)+','+(cy+6*s)+' A'+(9*s)+','+(9*s)+' 0 0 1 '+(cx+9*s)+','+(cy+6*s))];
      for (let k=0;k<7;k++){ const a=Math.PI+k*Math.PI/6; out.push(L(cx+12*s*Math.cos(a),cy+6*s+12*s*Math.sin(a),cx+16*s*Math.cos(a),cy+6*s+16*s*Math.sin(a))); }
      return out;
    }
    case 1: { // 魔术师：无限符 + 四元素点
      const out = [P('M'+(cx-11*s)+','+cy+' C'+(cx-11*s)+','+(cy-9*s)+' '+(cx-3*s)+','+(cy-9*s)+' '+cx+','+cy+' C'+(cx+3*s)+','+(cy+9*s)+' '+(cx+11*s)+','+(cy+9*s)+' '+(cx+11*s)+','+cy)];
      [[-14,-14],[14,-14],[-14,14],[14,14]].forEach(d=>out.push(D(d[0],d[1],2))); return out;
    }
    case 2: { // 女祭司：双柱 + 中弦月
      const out = [L(cx-11*s,cy-13*s,cx-11*s,cy+13*s), L(cx+11*s,cy-13*s,cx+11*s,cy+13*s),
        P('M'+cx+','+(cy-8*s)+' A'+(8*s)+','+(8*s)+' 0 0 0 '+cx+','+(cy+8*s)+' A'+(5*s)+','+(5*s)+' 0 0 1 '+cx+','+(cy-8*s)+' Z')];
      out.push(D(0,0,1.4)); return out;
    }
    case 3: { // 女皇：三角冠 + 中心菱
      return [P('M'+(cx-12*s)+','+(cy+8*s)+' L'+(cx-11*s)+','+(cy-8*s)+' L'+(cx-5*s)+','+(cy-1*s)+' L'+cx+','+(cy-12*s)+' L'+(cx+5*s)+','+(cy-1*s)+' L'+(cx+11*s)+','+(cy-8*s)+' L'+(cx+12*s)+','+(cy+8*s)+' Z'),
        P('M'+cx+','+(cy-2*s)+' L'+(cx+4*s)+','+(cy+4*s)+' L'+cx+','+(cy+10*s)+' L'+(cx-4*s)+','+(cy+4*s)+' Z')];
    }
    case 4: { // 皇帝：方座 + 内十字 + 双角
      return [R(18,18), L(cx,cy-9*s,cx,cy+9*s,'gx-face-line thin'), L(cx-9*s,cy,cx+9*s,cy,'gx-face-line thin'),
        P('M'+(cx-9*s)+','+(cy-9*s)+' L'+(cx-6*s)+','+(cy-14*s)+' L'+(cx-3*s)+','+(cy-9*s)),
        P('M'+(cx+3*s)+','+(cy-9*s)+' L'+(cx+6*s)+','+(cy-14*s)+' L'+(cx+9*s)+','+(cy-9*s))];
    }
    case 5: { // 教皇：三重冠 + 竖权杖
      return [L(cx-11*s,cy-9*s,cx+11*s,cy-9*s), L(cx-9*s,cy-3*s,cx+9*s,cy-3*s), L(cx-7*s,cy+3*s,cx+7*s,cy+3*s),
        L(cx,cy-14*s,cx,cy+13*s), D(0,-14,1.6)];
    }
    case 6: { // 恋人：双圆交叠 + 下方弧
      return [C(8*s), h('circle',{cx:cx+9*s,cy:cy, r:8*s,className:'gx-face-line'}),
        P('M'+(cx-12*s)+','+(cy+9*s)+' Q'+cx+','+(cy+18*s)+' '+(cx+12*s)+','+(cy+9*s))];
    }
    case 7: { // 战车：双轮 + 车箱 + 拱顶
      return [h('circle',{cx:cx-11*s,cy:cy+8*s,r:4.5*s,className:'gx-face-line'}),
        h('circle',{cx:cx+11*s,cy:cy+8*s,r:4.5*s,className:'gx-face-line'}),
        R(16,12), P('M'+(cx-8*s)+','+(cy-6*s)+' Q'+cx+','+(cy-16*s)+' '+(cx+8*s)+','+(cy-6*s))];
    }
    case 8: { // 力量：无限符 + 中心圆（狮首抽象）
      return [P('M'+(cx-12*s)+','+cy+' C'+(cx-12*s)+','+(cy-10*s)+' '+(cx-4*s)+','+(cy-10*s)+' '+cx+','+cy+' C'+(cx+4*s)+','+(cy+10*s)+' '+(cx+12*s)+','+(cy+10*s)+' '+(cx+12*s)+','+cy), C(4*s), D(0,0,1.2)];
    }
    case 9: { // 隐者：六角提灯 + 竖杖
      return [P('M'+cx+','+(cy-13*s)+' L'+(cx+7*s)+','+(cy-9*s)+' L'+(cx+7*s)+','+(cy-1*s)+' L'+cx+','+(cy+3*s)+' L'+(cx-7*s)+','+(cy-1*s)+' L'+(cx-7*s)+','+(cy-9*s)+' Z'),
        L(cx,cy+3*s,cx,cy+14*s), D(0,-5*s,1.4)];
    }
    case 10: { // 命运之轮：八辐轮
      const out=[C(13*s),C(4*s)]; return out.concat(ring(8,4.5,13));
    }
    case 11: { // 正义：天平
      return [L(cx-12*s,cy-9*s,cx+12*s,cy-9*s), L(cx,cy-14*s,cx,cy+9*s),
        L(cx-12*s,cy-9*s,cx-12*s,cy+2*s), L(cx+12*s,cy-9*s,cx+12*s,cy+2*s),
        P('M'+(cx-8*s)+','+(cy+2*s)+' Q'+(cx-12*s)+','+(cy+8*s)+' '+(cx-16*s)+','+(cy+2*s)),
        P('M'+(cx+8*s)+','+(cy+2*s)+' Q'+(cx+12*s)+','+(cy+8*s)+' '+(cx+16*s)+','+(cy+2*s)),
        L(cx-9*s,cy+13*s,cx+9*s,cy+13*s)];
    }
    case 12: { // 倒吊人：倒三角 + 倒置人形
      return [P('M'+(cx-12*s)+','+(cy-12*s)+' L'+(cx+12*s)+','+(cy-12*s)+' L'+cx+','+(cy+13*s)+' Z'),
        h('circle',{cx:cx,cy:cy+4*s,r:3*s,className:'gx-face-line'}), L(cx,cy+7*s,cx,cy-6*s),
        L(cx-6*s,cy+1*s,cx+6*s,cy+1*s)];
    }
    case 13: { // 死神：镰刀弧 + 骨白三点
      return [P('M'+(cx+11*s)+','+(cy-12*s)+' Q'+(cx-10*s)+','+(cy-6*s)+' '+(cx-6*s)+','+(cy+13*s)),
        L(cx-11*s,cy+12*s,cx+11*s,cy+12*s,'gx-face-line thin'), D(3,-6,1.3), D(6,1,1.1), D(1,7,1)];
    }
    case 14: { // 节制：双杯 + 流线
      return [P('M'+(cx-13*s)+','+(cy-8*s)+' L'+(cx-5*s)+','+(cy-8*s)+' L'+(cx-7*s)+','+(cy+2*s)+' L'+(cx-11*s)+','+(cy+2*s)+' Z'),
        P('M'+(cx+5*s)+','+(cy+2*s)+' L'+(cx+13*s)+','+(cy+2*s)+' L'+(cx+11*s)+','+(cy+12*s)+' L'+(cx+7*s)+','+(cy+12*s)+' Z'),
        P('M'+(cx-8*s)+','+(cy+3*s)+' Q'+cx+','+(cy-2*s)+' '+(cx+9*s)+','+(cy+2*s),'gx-face-line thin')];
    }
    case 15: { // 恶魔：倒五芒星 + 双角
      const pts=[]; for(let i=0;i<5;i++){const a=Math.PI/2+i*4*Math.PI/5; pts.push((cx+10*s*Math.cos(a)).toFixed(1)+','+(cy+10*s*Math.sin(a)).toFixed(1));}
      return [h('polygon',{points:pts.join(' '),className:'gx-face-line'}),
        P('M'+(cx-9*s)+','+(cy-8*s)+' L'+(cx-12*s)+','+(cy-15*s)+' L'+(cx-4*s)+','+(cy-11*s)),
        P('M'+(cx+9*s)+','+(cy-8*s)+' L'+(cx+12*s)+','+(cy-15*s)+' L'+(cx+4*s)+','+(cy-11*s))];
    }
    case 16: { // 高塔：塔身 + 闪电 + 顶冠
      return [R(12,20), L(cx-8*s,cy-14*s,cx+8*s,cy-14*s),
        P('M'+(cx+3*s)+','+(cy-16*s)+' L'+(cx-2*s)+','+(cy-6*s)+' L'+(cx+2*s)+','+(cy-6*s)+' L'+(cx-3*s)+','+(cy+4*s)),
        D(-5,8,1.2), D(6,9,1.2)];
    }
    case 17: { // 星星：八角星芒 + 水波
      const out=ring(8,2,14); out.push(C(2*s,'gx-face-dot'));
      out.push(P('M'+(cx-13*s)+','+(cy+15*s)+' Q'+(cx-7*s)+','+(cy+11*s)+' '+cx+','+(cy+15*s)+' T'+(cx+13*s)+','+(cy+15*s),'gx-face-line thin'));
      return out;
    }
    case 18: { // 月亮：弦月 + 双塔
      return [P('M'+(cx-4*s)+','+(cy-12*s)+' A'+(12*s)+','+(12*s)+' 0 0 0 '+(cx-4*s)+','+(cy+12*s)+' A'+(9*s)+','+(9*s)+' 0 0 1 '+(cx-4*s)+','+(cy-12*s)+' Z'),
        R(5,16), h('rect',{x:cx+8*s,y:cy-6*s,width:5*s,height:16*s,rx:s,className:'gx-face-line'}), D(5,0,1.2)];
    }
    case 19: { // 太阳：日轮 + 八光芒
      const out=[C(9*s),C(4*s,'gx-face-line thin')]; return out.concat(ring(8,11,15));
    }
    case 20: { // 审判：号角三角 + 十字 + 星点
      return [P('M'+(cx-12*s)+','+(cy-6*s)+' L'+(cx+12*s)+','+(cy-11*s)+' L'+(cx+12*s)+','+(cy-1*s)+' Z'),
        L(cx+4*s,cy-1*s,cx+4*s,cy+13*s), L(cx-2*s,cy+7*s,cx+10*s,cy+7*s),
        D(-10,10,1.3), D(11,7,1.1)];
    }
    case 21: { // 世界：椭圆花环 + 四角点
      const out=[h('ellipse',{cx:cx,cy:cy,rx:11*s,ry:15*s,className:'gx-face-line'})];
      [[-14,-15],[14,-15],[-14,15],[14,15]].forEach(d=>out.push(D(d[0],d[1],1.4)));
      out.push(C(3*s,'gx-face-dot')); return out;
    }
    default: {
      const out=[C(13*s),C(4*s)]; return out.concat(ring(6,4.5,13));
    }
  }
}function courtSymbol(h, cx, cy, s, rank) {
  const L = (x1,y1,x2,y2,cls) => h('line', {x1:x1,y1:y1,x2:x2,y2:y2,className:cls||'gx-face-line'});
  const P = (d,cls) => h('path', {d:d,className:cls||'gx-face-line'});
  const C = (px,py,r,cls) => h('circle',{cx:px,cy:py,r:r*s,className:cls||'gx-face-line'});
  const head = C(cx,cy-8*s,5*s);
  const body = P('M'+(cx-11*s)+','+(cy+15*s)+' L'+(cx-10*s)+','+(cy+5*s)+' Q'+cx+','+(cy-4*s)+' '+(cx+10*s)+','+(cy+5*s)+' L'+(cx+11*s)+','+(cy+15*s)+' Z');
  if (rank === 'page') { // 侍从：单点小冠 + 轻盈身形
    return [head, body, P('M'+(cx-5*s)+','+(cy-14*s)+' L'+cx+','+(cy-18*s)+' L'+(cx+5*s)+','+(cy-14*s)), D0(cx,cy-18*s,s)];
  }
  if (rank === 'knight') { // 骑士：带面甲头盔 + 坐骑弧
    return [C(cx,cy-8*s,6*s), L(cx-5*s,cy-9*s,cx+5*s,cy-9*s), L(cx,cy-9*s,cx,cy-3*s,'gx-face-line thin'),
      body, P('M'+(cx-14*s)+','+(cy+15*s)+' Q'+cx+','+(cy+23*s)+' '+(cx+14*s)+','+(cy+15*s),'gx-face-line thin')];
  }
  if (rank === 'queen') { // 王后：三尖冠 + 长袍
    return [head, P('M'+(cx-6*s)+','+(cy-13*s)+' L'+(cx-8*s)+','+(cy-19*s)+' L'+(cx-3*s)+','+(cy-15*s)+' L'+cx+','+(cy-21*s)+' L'+(cx+3*s)+','+(cy-15*s)+' L'+(cx+8*s)+','+(cy-19*s)+' L'+(cx+6*s)+','+(cy-13*s)),
      P('M'+(cx-12*s)+','+(cy+15*s)+' L'+(cx-9*s)+','+(cy+4*s)+' Q'+cx+','+(cy-4*s)+' '+(cx+9*s)+','+(cy+4*s)+' L'+(cx+12*s)+','+(cy+15*s)+' Z'),
      L(cx,cy+6*s,cx,cy+15*s,'gx-face-line thin')];
  }
  // king 国王：十字冠 + 宽肩方袍 + 权杖
  return [head, P('M'+(cx-6*s)+','+(cy-13*s)+' L'+(cx-6*s)+','+(cy-19*s)+' L'+(cx-2*s)+','+(cy-19*s)+' L'+(cx-2*s)+','+(cy-16*s)+' L'+(cx+2*s)+','+(cy-16*s)+' L'+(cx+2*s)+','+(cy-19*s)+' L'+(cx+6*s)+','+(cy-19*s)+' L'+(cx+6*s)+','+(cy-13*s)),
    P('M'+(cx-13*s)+','+(cy+15*s)+' L'+(cx-11*s)+','+(cy+4*s)+' Q'+cx+','+(cy-5*s)+' '+(cx+11*s)+','+(cy+4*s)+' L'+(cx+13*s)+','+(cy+15*s)+' Z'),
    L(cx+12*s,cy-14*s,cx+12*s,cy+14*s,'gx-face-line thin'), D0(cx+12*s,cy-16*s,s)];
  function D0(px,py,s){ return h('circle',{cx:px,cy:py,r:1.8*s,className:'gx-face-dot'}); }
}
/** 递归改写节点及其子树的 className（用于把母题线描统一切换为粗笔类） */
function gxFaceReclass(node, cls, h) {
  if (Array.isArray(node)) return node.map((n) => gxFaceReclass(n, cls, h));
  if (!node || typeof node !== 'object' || !node.type) return node;
  // 修复：必须用 h() 重建为真实 React 元素；plain object 作 child 会崩；children 在 props 上
  const props = node.props || {};
  const raw = props.children !== undefined ? props.children : node.children;
  const np = { ...props, className: cls };
  delete np.children;
  if (raw === undefined || raw === null) return h(node.type, np);
  const kids = (Array.isArray(raw) ? raw : [raw]).map((n) => gxFaceReclass(n, cls, h));
  return h(node.type, np, ...kids);
}
/** 生成一张牌的原创牌面 SVG（h 节点，不用 innerHTML —— 预览桩与真实 React 都能渲染） */
function tarotFaceSvg(h, p) {
  const id = p.cardId || '';
  const m = /^(major|wands|cups|swords|pentacles)\.(.*)$/.exec(id);
  const kind = m ? m[1] : 'major';
  const rest = m ? m[2] : '0';
  const rank = TAROT_COURT_NAMES[rest] ? rest : null;
  const num = (kind === 'major') ? (parseInt(rest,10) || 0)
            : (rank ? 11 : (parseInt(rest,10) || 1));
  // v2.6 方向 C「仪轨符记」：粗笔单一大符号 + 环形计数刻痕（数字牌）
  let body = [];
  if (!rank && kind !== 'major') {
    // 数字牌：一个放大的花色符号 + 双环 + 计数刻痕（而非重复点阵）
    body = [
      h('circle', { cx:60, cy:92, r:34, className:'gx-face-ring' }),
      h('g', { transform:'translate(60,92) scale(1.25) translate(-60,-90)' },
        gxFaceReclass(suitSymbol(h, kind, 60, 92, 1.5), 'gx-face-line gx-face-bold', h)),
    ];
    for (let i = 0; i < num; i++) {
      const a = -Math.PI/2 + i*2*Math.PI/num;
      body.push(h('line', {
        x1:(60+29*Math.cos(a)).toFixed(1), y1:(92+29*Math.sin(a)).toFixed(1),
        x2:(60+36*Math.cos(a)).toFixed(1), y2:(92+36*Math.sin(a)).toFixed(1),
        className:'gx-face-tick',
      }));
    }
  } else {
    // 大阿卡那 / 宫廷：主体放大 + 粗笔 + 仪式外环
    const sc = kind === 'major' ? 1.32 : 1.24;
    const motif = kind === 'major' ? majorSymbol(h, 60, 90, 1.5, num) : courtSymbol(h, 60, 90, 1.6, rank);
    const scaled = gxFaceReclass(
      h('g', { transform:'translate(60,92) scale('+sc+') translate(-60,-90)' }, motif),
      'gx-face-line gx-face-bold', h);
    body = [h('circle', { cx:60, cy:92, r:36, className:'gx-face-ring' }), scaled];
    // 宫廷牌补花色徽记，避免四级只靠冠冕细节区分
    if (rank) body.push(h('g', null, gxFaceReclass(suitSymbol(h, kind, 60, 145, 0.34), 'gx-face-line gx-face-bold', h)));
  }
  const elemCn = TAROT_ELEM_CN[p.element] || (p.element || '');
  // 角落微符号：大阿卡那用星点，花色用缩略花色符号
  let corner;
  if (kind === 'major') {
    corner = [h('circle',{cx:20,cy:20,r:2,className:'gx-face-dot'}),
      h('circle',{cx:26,cy:20,r:1.2,className:'gx-face-dot'}), h('circle',{cx:20,cy:26,r:1.2,className:'gx-face-dot'})];
  } else {
    corner = suitSymbol(h, kind, 20, 20, 0.28).filter((n) => !(n.props && n.props.className === 'gx-face-pipbg'));
  }
  const cornerMark = h('g', {transform:'scale(1)'}, corner);
  // 四角角饰（直角折线）
  const corners = [
    h('path',{d:'M9,16 L9,9 L16,9',className:'gx-face-corner'}),
    h('path',{d:'M104,9 L111,9 L111,16',className:'gx-face-corner'}),
    h('path',{d:'M9,164 L9,171 L16,171',className:'gx-face-corner'}),
    h('path',{d:'M104,171 L111,171 L111,164',className:'gx-face-corner'}),
  ];
  // 分隔线铆点（默认 opacity:0 不可见，仅声明 --gf-rivet 的卡组显示）
  const rivets = [
    h('circle',{cx:16,cy:34,r:1.5,className:'gx-face-rivet'}),
    h('circle',{cx:104,cy:34,r:1.5,className:'gx-face-rivet'}),
    h('circle',{cx:16,cy:153,r:1.5,className:'gx-face-rivet'}),
    h('circle',{cx:104,cy:153,r:1.5,className:'gx-face-rivet'}),
  ];
  return h('svg', {viewBox:'0 0 120 180',className:'gx-face-svg','aria-hidden':'true'},
    gxGoldDefs(h),
    h('rect', {x:4,y:4,width:112,height:172,rx:6,className:'gx-face-frame'}),
    h('rect', {x:9,y:9,width:102,height:162,rx:3,className:'gx-face-inner'}),
    h('circle', {cx:60,cy:92,r:43,className:'gx-face-ring faint'}),
    ...corners,
    h('text', {x:60,y:27,'text-anchor':'middle',className:'gx-face-num'}, TAROT_ROMAN[num] || String(num)),
    cornerMark,
    h('line',{x1:16,y1:34,x2:104,y2:34,className:'gx-face-divider'}),
    ...rivets.slice(0,2),
    ...body,
    h('line',{x1:16,y1:153,x2:104,y2:153,className:'gx-face-divider'}),
    ...rivets.slice(2),
    h('text', {x:54,y:168,'text-anchor':'middle',className:'gx-face-name'}, tarotCardName(id)),
    h('circle',{cx:101,cy:164,r:9,className:'gx-face-emblem'}),
    h('text', {x:101,y:167.5,'text-anchor':'middle',className:'gx-face-emblem-txt'}, elemCn),
  );
}

/** 金属线描用的竖向渐变（仅声明了 --gf-ink-stroke 的卡组会引用，缺省时不生效）。
    userSpaceOnUse 覆盖整张 120×180 画布，所以线条自上而下走「暗金→亮金→暗金」，有金属反光感。 */
function gxGoldDefs(h) {
  const stops = [
    [0, '#8A6B2A'], [0.28, '#F3DC9C'], [0.5, '#C9A24A'], [0.72, '#F7E7B0'], [1, '#7E6127'],
  ];
  return h('defs', null,
    h('linearGradient', { id: 'gx-face-gold', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 0, y2: 180 },
      stops.map((s) => h('stop', { key: s[0], offset: s[0], stopColor: s[1] }))));
}

/** 牌背（翻牌前显示）：与牌面同尺寸同框线，中央星芒 + 四角角饰，纯几何零版权。 */
function tarotCardBackSvg(h) {
  const rays = [];
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 4;
    const r1 = i % 2 === 0 ? 30 : 20;
    rays.push(h('line', {
      x1: (60 + 8 * Math.cos(a)).toFixed(1), y1: (90 + 8 * Math.sin(a)).toFixed(1),
      x2: (60 + r1 * Math.cos(a)).toFixed(1), y2: (90 + r1 * Math.sin(a)).toFixed(1),
      className: 'gx-face-line gx-face-bold',
    }));
  }
  return h('svg', { viewBox: '0 0 120 180', className: 'gx-face-svg', 'aria-hidden': 'true' },
    gxGoldDefs(h),
    h('rect', { x: 4, y: 4, width: 112, height: 172, rx: 6, className: 'gx-face-frame' }),
    h('rect', { x: 9, y: 9, width: 102, height: 162, rx: 3, className: 'gx-face-inner' }),
    h('path', { d: 'M9,16 L9,9 L16,9', className: 'gx-face-corner' }),
    h('path', { d: 'M104,9 L111,9 L111,16', className: 'gx-face-corner' }),
    h('path', { d: 'M9,164 L9,171 L16,171', className: 'gx-face-corner' }),
    h('path', { d: 'M104,171 L111,171 L111,164', className: 'gx-face-corner' }),
    h('circle', { cx: 60, cy: 90, r: 36, className: 'gx-face-ring' }),
    h('circle', { cx: 60, cy: 90, r: 5, className: 'gx-face-dot' }),
    h('g', null, rays),
    h('line', { x1: 16, y1: 34, x2: 104, y2: 34, className: 'gx-face-divider' }),
    h('circle', { cx: 16, cy: 34, r: 1.5, className: 'gx-face-rivet' }),
    h('circle', { cx: 104, cy: 34, r: 1.5, className: 'gx-face-rivet' }),
    h('line', { x1: 16, y1: 146, x2: 104, y2: 146, className: 'gx-face-divider' }),
    h('circle', { cx: 16, cy: 146, r: 1.5, className: 'gx-face-rivet' }),
    h('circle', { cx: 104, cy: 146, r: 1.5, className: 'gx-face-rivet' }),
    h('circle', { cx: 20, cy: 20, r: 2, className: 'gx-face-dot' }),
    h('circle', { cx: 100, cy: 160, r: 2, className: 'gx-face-dot' }),
  );
}

const SPREAD_PRESETS = [
  { id: 'single', k: 1, label: '单张指引' },
  { id: 'three-card', k: 3, label: '三张牌阵' },
  { id: 'celtic-cross', k: 10, label: '凯尔特十字' },
];

const ERR_TEXT = {
  E_TAROT_QUESTION_TOO_LONG: '所问之事超过规格上限',
  E_TAROT_SPREAD_UNKNOWN: '牌阵未知',
  E_TAROT_SPREAD_EMPTY: '牌阵位置为空',
  E_TAROT_DECK_UNKNOWN: '牌组未知',
  E_TAROT_DECK_COUNT_INVALID: '牌组张数不合法',
  E_TAROT_POSITIONS_INVALID: '位置参数不合法',
  E_TAROT_POSITIONS_DUP: '位置重复',
  E_TAROT_SEED_INVALID: '随机种子不合法',
  E_TAROT_RNG_SEED_MISSING: '需要随机种子',
  E_TAROT_CONFIG_UNKNOWN_KEY: '存在未知配置项',
  E_TAROT_REVERSAL_UNKNOWN: '逆位方式未知',
  E_TAROT_DRAWMETHOD_UNKNOWN: '抽牌方式未知',
  E_TAROT_RNG_VERSION_MISSING: '缺少随机算法版本',
  E_TAROT_RNG_VERSION_UNSUPPORTED: '随机算法版本不支持',
  E_TAROT_SPREAD_OVERFLOW: '牌阵超出牌组容量',
  E_TAROT_CORPUS_MISSING: '语料缺失',
};

function errText(e) {
  if (!e) return '';
  const code = e.code || '';
  const base = ERR_TEXT[code] || '排牌失败';
  return base + (e.message ? '（' + e.message + '）' : '');
}

export {
  FACE_CSS,
  tarotFaceSvg,
  tarotCardName,
  tarotCardBackSvg,
  TAROT_ROMAN,
  TAROT_MAJOR_NAMES,
  TAROT_SUIT_NAMES,
  TAROT_COURT_NAMES,
  TAROT_ELEM_CN,
  SPREAD_PRESETS,
  ERR_TEXT,
  errText,
};
