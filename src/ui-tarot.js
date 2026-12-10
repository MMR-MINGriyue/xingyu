/**
 * 观象 · 塔罗 UI 视图
 *
 * 导出 createTarotViews(React, compute, interpret, buildPrompt, DISCLAIMER_TEXT) → {Page, CSS}
 * Hub 只用 Page。CSS 全部使用 var(--dsw-alias-*) 语义色，禁硬编码色值。
 * 结果态含：牌阵（按位置排列的牌卡，正逆位有视觉区分）、统计、解读、提示词导出、溯源、免责。
 */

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
  tarotFaceSvg,
  tarotCardName,
  TAROT_ROMAN,
  TAROT_MAJOR_NAMES,
  TAROT_SUIT_NAMES,
  TAROT_COURT_NAMES,
  TAROT_ELEM_CN,
  SPREAD_PRESETS,
  ERR_TEXT,
  errText,
};
