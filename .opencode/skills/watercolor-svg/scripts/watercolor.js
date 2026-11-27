#!/usr/bin/env node
/* ============================================================
   watercolor.js — 程序化水彩 SVG 生成器
   分形边界形变 + 多层低透明叠色 + 弧段式边缘沉积 + 向心浓度梯度
   + 放射笔触 / 纸面留白 / 颗粒沉淀 / 湍流位移
   用法见 --help
   ============================================================ */
'use strict';
const fs = require('fs');

/* ============ 1. 确定性伪随机 ============ */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
let R=()=>0;
const rr=(a,b)=>a+(b-a)*R();
const ri=(a,b)=>Math.floor(rr(a,b+1));
let _g=null;
function gauss(){if(_g!==null){const v=_g;_g=null;return v;}let u=0,v=0;while(u===0)u=R();while(v===0)v=R();const m=Math.sqrt(-2*Math.log(u));_g=m*Math.sin(2*Math.PI*v);return m*Math.cos(2*Math.PI*v);}
const pick=a=>a[ri(0,a.length-1)];
const lerp=(a,b,t)=>a+(b-a)*t;

/* ============ 2. 几何 ============ */
const num=n=>{const s=n.toFixed(1);return s.endsWith('.0')?s.slice(0,-2):s;};
function pathOf(p){let d='M'+num(p[0].x)+' '+num(p[0].y);for(let i=1;i<p.length;i++)d+='L'+num(p[i].x)+' '+num(p[i].y);return d+'Z';}
function signedArea(p){let s=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];s+=p[i].x*q.y-q.x*p[i].y;}return s/2;}
function normals(pts){
  const n=pts.length,s=signedArea(pts)>0?1:-1,out=[];
  for(let i=0;i<n;i++){
    const a=pts[(i-1+n)%n],b=pts[(i+1)%n];
    const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1e-6;
    out.push({x:s*dy/L,y:-s*dx/L});
  }
  return out;
}
/* 分形细分：插中点 + 沿法线高斯位移，位移量逐级衰减 → 自相似有机边缘 */
function deform(pts,iters,variance,decay){
  let cur=pts;
  for(let k=0;k<iters;k++){
    const out=[];
    for(let i=0;i<cur.length;i++){
      const a=cur[i],b=cur[(i+1)%cur.length];
      out.push(a);
      const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1e-6,d=gauss()*variance;
      out.push({x:(a.x+b.x)/2+dy/L*d,y:(a.y+b.y)/2-dx/L*d});
    }
    cur=out;variance*=decay;
  }
  return cur;
}
/* 沿周长的相干噪声 —— 整数频率保证首尾闭合，不会在起点留接缝 */
function perimNoise(oct,amp,falloff=1.9){
  const ph=[],fr=[],am=[];
  for(let k=0;k<oct;k++){fr.push(Math.pow(2,k));ph.push(R()*Math.PI*2);am.push(amp/Math.pow(falloff,k));}
  return t=>{let s=0;for(let k=0;k<oct;k++)s+=am[k]*Math.sin(2*Math.PI*fr[k]*t+ph[k]);return s;};
}
/* 扇贝波瓣：花瓣边缘的圆润缺刻 */
function scallop(pts,k,amp,phase){
  const n=pts.length,nm=normals(pts);
  return pts.map((p,i)=>{const d=amp*Math.sin(2*Math.PI*k*(i/n)+phase);return{x:p.x+nm[i].x*d,y:p.y+nm[i].y*d};});
}
const offsetPoly=(p,d)=>{const nm=normals(p);return p.map((q,i)=>({x:q.x+nm[i].x*d,y:q.y+nm[i].y*d}));};
const scaleTo=(p,cx,cy,s)=>p.map(q=>({x:cx+(q.x-cx)*s,y:cy+(q.y-cy)*s}));

/* ============ 3. 花瓣轮廓：带锥缩的椭圆 ============ */
function petalOutline(L,Wd,n,taper,curl,asym){
  const pts=[];
  for(let i=0;i<n;i++){
    const phi=2*Math.PI*i/n;
    const ex=(L/2)*(1+Math.cos(phi));
    let ey=Wd*Math.sin(phi);
    const t=Math.max(0,Math.min(1,ex/L));
    ey*=Math.pow(t,taper);
    ey*= ey>0?(1+asym):(1-asym);
    ey+=curl*L*Math.pow(t,1.7);
    pts.push({x:ex,y:ey});
  }
  return pts;
}
function xform(pts,ang,cx,cy,r0){
  const c=Math.cos(ang),s=Math.sin(ang);
  return pts.map(p=>({x:cx+(p.x+r0)*c-p.y*s,y:cy+(p.x+r0)*s+p.y*c}));
}

/* ============ 4. 调色板 ============
   back  = 背层洗染（更淡/更冷或更暖，负责第二色层）
   main  = 主瓣（2–3 档，制造瓣间明度差）
   core/stem/grain = 花心 / 蕊柱 / 颗粒
   全部经 multiply 叠加，实际呈现比色值淡得多，别选太浅 */
const PALETTES={
  indigo:{label:'靛蓝·群青（冷、淡雅）',paper:'#f8f5ef',halo:'#b6c6d8',ink:'#3d4d68',
    back:['#9cc2ca','#aec6de'],main:['#93a9d0','#7b93c4','#5d76ac'],
    core:'#2d4574',stem:'#1f3350',grain:'#132238',vein:'#4d689a',gran:[0.16,0.22,0.36]},
  rose:{label:'玫瑰粉·暖黄（原参考图配色）',paper:'#f8f4ec',halo:'#d3c7c9',ink:'#6b4550',
    back:['#e6c87c','#edd898'],main:['#d9a4b6','#c98ba2','#ab6a80'],
    core:'#7e3448',stem:'#5e2334',grain:'#431624',vein:'#9c5468',gran:[0.34,0.18,0.22]},
  celadon:{label:'青瓷·灰绿（静、素）',paper:'#f7f5ee',halo:'#bcc9bd',ink:'#405048',
    back:['#b3c9b6','#c3cfc0'],main:['#9ab4a3','#82a08d','#647f70'],
    core:'#3a5347',stem:'#2b3f36',grain:'#1c2b24',vein:'#5a7a68',gran:[0.16,0.26,0.20]},
  ink:{label:'水墨·焦墨（黑白灰）',paper:'#f5f4f1',halo:'#b6b6b4',ink:'#3a3a38',
    back:['#bcbcba','#cbcbc8'],main:['#a2a2a0','#7b7b79','#4f4f4e'],
    core:'#302f2e',stem:'#1e1e1d',grain:'#111110',vein:'#545453',gran:[0.20,0.20,0.20]},
  plum:{label:'梅紫·灰粉（幽、雅）',paper:'#f8f4f0',halo:'#c9bccb',ink:'#553f5c',
    back:['#c7b6cc','#d3c2cf'],main:['#b199bd','#9b7ea8','#7d5f8c'],
    core:'#4f3560',stem:'#3b2447',grain:'#281632',vein:'#6f4f80',gran:[0.24,0.16,0.30]},
  amber:{label:'琥珀·秋褐（暖）',paper:'#f8f3e9',halo:'#d5c2a0',ink:'#6a4a2c',
    back:['#dcc493','#e2d0a8'],main:['#cba871','#b78f55','#996f3c'],
    core:'#6d4520',stem:'#513116',grain:'#3a220f',vein:'#8b5c2c',gran:[0.32,0.22,0.10]},
};

/* ============ 5. 花型 ============
   ring: angs 显式角度 / 或 count+ang0+arc 自动分布
   tone: back|main 决定取哪一组颜色；idx 可指定色档
   L/W: [min,max] 逐瓣随机；taper 越大根部越尖；k/ka = 扇贝频率/幅度 */
const W_BACK={layers:15,alpha:0.028,spread:6,inner:9,innerA:0.020,rim:15,rimAlpha:0.062,rimDepth:4.4,bleed:3};
const W_MAIN={layers:18,alpha:0.029,spread:5.5,inner:15,innerA:0.030,rim:18,rimAlpha:0.080,rimDepth:4.0,bleed:3};

const FORMS={
  hibiscus:{label:'木槿：5 大瓣 + 3 背瓣 + 长雄蕊柱',
    center:{count:7,rad:[6,18],alpha:[0.024,0.045]},
    column:{ang:-129,len:0.375,w0:6.0,w1:2.0,grains:240,stigma:5},
    rings:[
      {tone:'back',angs:[-58,18,162],L:[206,222],W:[112,120],r0:-24,taper:0.52,curl:0.06,k:6,ka:13,wash:W_BACK},
      {tone:'main',angs:[-106,-36,36,102,172],L:[170,196],W:[78,92],r0:-17,taper:0.46,curl:0.05,k:6.5,ka:12,veins:true,wash:W_MAIN},
    ]},
  poppy:{label:'虞美人：4 大褶皱瓣，中心黑蕊盘',
    center:{count:11,rad:[10,30],alpha:[0.040,0.075]},
    stamenRing:{n:46,r:[16,52],grains:180},
    rings:[
      {tone:'back',angs:[-80,90],L:[200,214],W:[128,140],r0:-30,taper:0.40,curl:0.04,k:4,ka:19,wash:W_BACK},
      {tone:'main',angs:[-140,-48,42,132],L:[186,208],W:[126,142],r0:-26,taper:0.38,curl:0.05,k:4,ka:20,veins:true,
       wash:Object.assign({},W_MAIN,{inner:18,rim:20})},
    ]},
  peony:{label:'牡丹：三层密瓣，无长蕊',
    center:{count:7,rad:[6,17],alpha:[0.013,0.026]},
    rings:[
      {tone:'back',count:7,ang0:-96,arc:360,angJit:9,L:[178,200],W:[60,74],r0:-22,taper:0.56,curl:0.07,k:5,ka:15,veins:true,veinN:[4,6],veinLen:[0.22,0.46],
       wash:Object.assign({},W_BACK,{alpha:0.020,inner:7,innerA:0.014,rimAlpha:0.052})},
      {tone:'main',idx:1,count:7,ang0:-70,arc:360,angJit:9,L:[124,146],W:[50,62],r0:-16,taper:0.54,curl:-0.06,k:5,ka:12,
       wash:Object.assign({},W_MAIN,{alpha:0.021,inner:8,innerA:0.020,rim:14,rimAlpha:0.058})},
      {tone:'main',idx:2,count:5,ang0:-118,arc:360,angJit:12,L:[58,78],W:[26,36],r0:-6,taper:0.52,curl:0.08,k:4,ka:7,
       wash:Object.assign({},W_MAIN,{layers:12,alpha:0.022,inner:6,innerA:0.018,rim:10,rimAlpha:0.055,rimDepth:2.4})},
    ]},
  cosmos:{label:'波斯菊：8 窄瓣明显分离，瓣端有齿',
    center:{count:8,rad:[10,24],alpha:[0.045,0.080]},
    stamenRing:{n:26,r:[10,30],grains:120},
    rings:[
      {tone:'back',count:8,ang0:-84,arc:360,angJit:4,L:[178,196],W:[42,52],r0:-12,taper:0.62,curl:0.04,k:3,ka:7,wash:W_BACK},
      {tone:'main',count:8,ang0:-90,arc:360,angJit:5,L:[172,198],W:[44,56],r0:-10,taper:0.60,curl:0.05,k:3,ka:8,veins:true,
       wash:Object.assign({},W_MAIN,{inner:11,rim:16})},
    ]},
  magnolia:{label:'玉兰：9 长瓣向上聚拢，杯状',
    center:{count:6,rad:[6,16],alpha:[0.026,0.048]},
    column:{ang:-96,len:0.30,w0:5.0,w1:2.2,grains:120,stigma:4},
    rings:[
      {tone:'back',angs:[-150,-30,96],L:[196,214],W:[60,70],r0:-20,taper:0.62,curl:0.05,k:5,ka:10,wash:W_BACK},
      {tone:'main',angs:[-172,-124,-88,-52,-8,40,80,128,168],L:[150,206],W:[44,60],r0:-14,taper:0.66,curl:0.06,k:5,ka:9,veins:true,
       wash:Object.assign({},W_MAIN,{inner:12,rim:16})},
    ]},
  abstract:{label:'抽象：无花瓣结构的自由色斑（作背景/封面）',
    center:null,
    rings:[
      {tone:'back',count:3,ang0:-40,arc:360,angJit:80,anchorJit:36,L:[170,240],W:[120,168],r0:-60,taper:0.30,curl:0.10,k:3,ka:22,
       wash:Object.assign({},W_BACK,{alpha:0.017,bleed:5,inner:6,innerA:0.013,rim:11,rimAlpha:0.040,rimDepth:5.0})},
      {tone:'main',count:3,ang0:70,arc:360,angJit:80,anchorJit:42,L:[140,205],W:[100,145],r0:-52,taper:0.28,curl:-0.09,k:3,ka:20,
       wash:Object.assign({},W_MAIN,{alpha:0.018,bleed:4,inner:7,innerA:0.016,rim:12,rimAlpha:0.048,rimDepth:4.6})},
    ]},
};

/* ============ 6. 洗染 ============ */
/* 真水彩的干边不是均匀描边，而是一段一段、两端渐隐、深浅不一的颜料堆积。
   窗函数外内外轮廓重合 → evenodd 自动抵消 → 边线天然断续。 */
function arcWin(t,s,span){let u=t-s;u-=Math.floor(u);if(u>span)return 0;return Math.pow(Math.sin(Math.PI*u/span),1.15);}

function wash(base,color,o,CX,CY){
  const layers=o.layers,alpha=o.alpha,spread=o.spread;
  const innerN=o.inner,innerA=o.innerA;
  const rimN=o.rim,rimA=o.rimAlpha,rimD=o.rimDepth;
  const ax=o.axis||{x:CX,y:CY};
  let out='';
  const jitter=(p,amp,oct=5)=>{
    const nz=perimNoise(oct,amp*rr(0.55,1.0)),nm=normals(p),n=p.length;
    const bias=-amp*Math.pow(R(),0.8)+rr(-1.2,1.6);
    return p.map((q,j)=>{const d=bias+nz(j/n)+gauss()*0.4;return{x:q.x+nm[j].x*d,y:q.y+nm[j].y*d};});
  };
  // 渗出：颜料随水扩到轮廓之外的极淡晕痕
  for(let i=0,bl=o.bleed??3;i<bl;i++){
    const nz=perimNoise(4,5*rr(0.6,1.2)),nm=normals(base),n=base.length,bias=rr(3,12);
    const q=base.map((p,j)=>{const d=bias+nz(j/n);return{x:p.x+nm[j].x*d,y:p.y+nm[j].y*d};});
    out+=`<path d="${pathOf(q)}" fill="${color}" fill-opacity="${rr(0.009,0.017).toFixed(3)}"/>`;
  }
  for(let i=0;i<layers;i++)
    out+=`<path d="${pathOf(jitter(base,spread))}" fill="${color}" fill-opacity="${alpha.toFixed(3)}"/>`;
  // 瓣内水洼：收缩中心偏向花心 → 中心浓、外缘淡
  for(let i=0;i<innerN;i++){
    const u=Math.pow(R(),1.35);
    const fx=CX+(ax.x-CX)*u*rr(0.25,1.2),fy=CY+(ax.y-CY)*u*rr(0.25,1.2);
    out+=`<path d="${pathOf(jitter(scaleTo(base,fx,fy,rr(0.26,0.86)),spread*0.75,4))}" fill="${color}" fill-opacity="${(innerA*rr(0.65,1.35)).toFixed(3)}"/>`;
  }
  const rim=(count,spanA,spanB,depth,op)=>{
    for(let i=0;i<count;i++){
      const st=R(),span=rr(spanA,spanB),dep=depth*rr(0.6,1.7);
      const nz=perimNoise(4,1.6),nm=normals(base),n=base.length;
      const outer=base.map((p,k)=>{const d=nz(k/n)+rr(-0.6,0.6);return{x:p.x+nm[k].x*d,y:p.y+nm[k].y*d};});
      const nm2=normals(outer);
      const inner=outer.map((p,k)=>{const d=-dep*arcWin(k/n,st,span);return{x:p.x+nm2[k].x*d,y:p.y+nm2[k].y*d};});
      out+=`<path fill-rule="evenodd" d="${pathOf(outer)}${pathOf(inner)}" fill="${o.rimCol||color}" fill-opacity="${(op*rr(0.6,1.4)).toFixed(3)}"/>`;
    }
  };
  rim(rimN,0.07,0.30,rimD,rimA);
  rim(3,0.04,0.11,rimD*0.5,rimA*1.7);   // 局部硬边
  return out;
}

/* ============ 7. 组装 ============ */
function build(cfg){
  R=mulberry32(cfg.seed);_g=null;
  const W=cfg.size,H=cfg.size,S=cfg.size/600;      // 全部几何按 600 设计，等比缩放
  const P=cfg.palette,F=cfg.form;
  const CX=(cfg.cx??298)*S,CY=(cfg.cy??302)*S;
  const D2R=Math.PI/180;
  const sc=v=>v*S*(cfg.scale??1);

  // --- 花瓣 ---
  const petals=[];   // {pts, col, rimCol, wash, axis, def}
  F.rings.forEach((ring,ringIdx)=>{
    let angs=ring.angs;
    if(!angs){
      angs=[];
      const arc=ring.arc??360;
      for(let i=0;i<ring.count;i++) angs.push(ring.ang0+arc*i/ring.count);
    }
    angs.forEach(a0=>{
      const aj=ring.angJit??(ring.angs?4:6);
      const a=(a0+rr(-aj,aj))*D2R;
      const L=sc(rr(ring.L[0],ring.L[1])),Wd=sc(rr(ring.W[0],ring.W[1]));
      const aj2=sc(ring.anchorJit??0);
      const ox=CX+gauss()*aj2, oy=CY+gauss()*aj2;
      let p=petalOutline(L,Wd,22,ring.taper,ring.curl*(R()<0.5?-1:1),rr(-0.10,0.10));
      p=xform(p,a,ox,oy,sc(ring.r0));
      p=deform(p,3,9.0*S,0.46);
      p=scallop(p,ring.k,sc(ring.ka)*rr(0.8,1.15),R()*Math.PI*2);
      p=deform(p,1,1.0*S,0.5);
      const cols=ring.tone==='back'?P.back:P.main;
      const col=ring.idx!==undefined?cols[Math.min(ring.idx,cols.length-1)]:pick(cols);
      petals.push({pts:p,col,rimCol:ring.tone==='back'?P.main[2]:P.core,wash:ring.wash,
        axis:{x:ox+Math.cos(a)*L*0.52,y:oy+Math.sin(a)*L*0.52},
        veins:!!ring.veins,veinN:ring.veinN,veinLen:ring.veinLen,ang:a,L,Wd,ringIdx});
    });
  });

  // --- 放射笔触 + 纸面留白 ---
  function streak(ang,r0,r1,w0,w1,bow){
    const N=18,top=[],bot=[];
    for(let i=0;i<=N;i++){
      const t=i/N,r=r0+(r1-r0)*t,a=ang+bow*Math.pow(t,1.4);
      const w=w0+(w1-w0)*Math.pow(t,0.7);
      const cx=CX+Math.cos(a)*r,cy=CY+Math.sin(a)*r,nx=-Math.sin(a),ny=Math.cos(a);
      top.push({x:cx+nx*w,y:cy+ny*w});bot.push({x:cx-nx*w,y:cy-ny*w});
    }
    return deform(top.concat(bot.reverse()),2,1.4*S,0.45);
  }
  let veinSvg='',reserveSvg='';
  petals.filter(p=>p.veins).forEach(pe=>{
    const vn=pe.veinN||[9,12], vl=pe.veinLen||[0.38,0.74];
    const n=ri(vn[0],vn[1]),half=Math.atan2(pe.Wd*0.90,pe.L*0.55);
    for(let i=0;i<n;i++){
      const u=(i+rr(0.20,0.80))/n;
      const a=pe.ang+(u-0.5)*2*half*rr(0.85,1.05);
      const len=pe.L*rr(vl[0],vl[1])*(1-0.20*Math.abs(u-0.5)*2);
      const s=streak(a,sc(rr(6,14)),len,sc(rr(3.6,7.4)),sc(rr(0.6,2.0)),rr(-0.09,0.09));
      const col=R()<0.35?P.core:P.vein;
      for(let k=0,reps=ri(2,3);k<reps;k++){
        const nz=perimNoise(4,1.0*S),nm=normals(s);
        const q=s.map((p,j)=>{const dd=nz(j/s.length)+rr(-0.35,0.35);return{x:p.x+nm[j].x*dd,y:p.y+nm[j].y*dd};});
        veinSvg+=`<path d="${pathOf(q)}" fill="${col}" fill-opacity="${rr(0.070,0.125).toFixed(3)}"/>`;
      }
      if(R()<0.34){
        const a2=a+rr(0.05,0.11)*(R()<0.5?-1:1);
        const N=16,top=[],bot=[],r0=sc(rr(28,78)),r1=len*rr(0.48,0.84);
        for(let j=0;j<=N;j++){
          const t=j/N,r=r0+(r1-r0)*t;
          const w=sc(rr(1.5,3.2))*(1-0.5*t)*Math.pow(Math.sin(Math.PI*Math.pow(t,0.5)),0.35);
          const px=CX+Math.cos(a2)*r,py=CY+Math.sin(a2)*r,nx=-Math.sin(a2),ny=Math.cos(a2);
          top.push({x:px+nx*w,y:py+ny*w});bot.push({x:px-nx*w,y:py-ny*w});
        }
        reserveSvg+=`<path d="${pathOf(top.concat(bot.reverse()))}" fill="${P.paper}" fill-opacity="${rr(0.10,0.24).toFixed(2)}"/>`;
      }
    }
  });

  // --- 花心 ---
  let coreSvg='';
  if(F.center){
    for(let i=0;i<F.center.count;i++){
      const rad=sc(rr(F.center.rad[0],F.center.rad[1]));let c=[];
      for(let j=0;j<16;j++){const a=2*Math.PI*j/16;c.push({x:CX+Math.cos(a)*rad*rr(0.7,1.3)+sc(rr(-5,5)),y:CY+Math.sin(a)*rad*rr(0.7,1.3)+sc(rr(-5,5))});}
      c=deform(c,3,3.6*S,0.55);
      coreSvg+=`<path d="${pathOf(c)}" fill="${i<F.center.count*0.7?P.core:P.stem}" fill-opacity="${rr(F.center.alpha[0],F.center.alpha[1]).toFixed(3)}"/>`;
    }
  }

  // --- 雄蕊柱 / 雄蕊环 ---
  let colSvg='';
  const bez=(t,p0,p1,p2)=>{const u=1-t;return{x:u*u*p0.x+2*u*t*p1.x+t*t*p2.x,y:u*u*p0.y+2*u*t*p1.y+t*t*p2.y};};
  if(F.column){
    const C=F.column,a=C.ang*D2R,len=sc(C.len*600);
    const TIPX=CX+Math.cos(a)*len,TIPY=CY+Math.sin(a)*len;
    const P0={x:CX+sc(10),y:CY+sc(8)},P2={x:TIPX,y:TIPY};
    const bw=(C.bow??0.07)*len;
    const P1={x:lerp(P0.x,P2.x,0.45)-Math.sin(a)*bw,y:lerp(P0.y,P2.y,0.45)+Math.cos(a)*bw};
    const cT=[],cB=[];
    for(let i=0;i<=44;i++){
      const t=i/44,p=bez(t,P0,P1,P2),q=bez(Math.min(1,t+0.01),P0,P1,P2);
      const dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy)||1e-6;
      const w=sc(C.w0-(C.w0-C.w1)*t)*rr(0.82,1.2);
      cT.push({x:p.x-dy/L*w,y:p.y+dx/L*w});cB.push({x:p.x+dy/L*w,y:p.y-dx/L*w});
    }
    const column=deform(cT.concat(cB.reverse()),2,1.4*S,0.45);
    for(let k=0;k<5;k++){
      const nz=perimNoise(4,1.3*S),nm=normals(column);
      const q=column.map((p,j)=>{const d=nz(j/column.length)+rr(-0.45,0.45);return{x:p.x+nm[j].x*d,y:p.y+nm[j].y*d};});
      colSvg+=`<path d="${pathOf(q)}" fill="${P.stem}" fill-opacity="${rr(0.075,0.13).toFixed(3)}"/>`;
    }
    for(let i=0;i<C.grains;i++){
      const t=Math.pow(R(),0.55),p=bez(t,P0,P1,P2),sp=sc(8.4-4.4*t);
      colSvg+=`<circle cx="${num(p.x+gauss()*sp)}" cy="${num(p.y+gauss()*sp)}" r="${num(sc(rr(0.45,2.0)))}" fill="${R()<0.5?P.grain:P.stem}" fill-opacity="${rr(0.10,0.34).toFixed(2)}"/>`;
    }
    for(let i=0;i<(C.stigma||0);i++){
      const aa=a+rr(-1.3,1.3),d=sc(rr(3,13));
      colSvg+=`<circle cx="${num(TIPX+Math.cos(aa)*d)}" cy="${num(TIPY+Math.sin(aa)*d)}" r="${num(sc(rr(2.2,3.8)))}" fill="${P.grain}" fill-opacity="${rr(0.25,0.48).toFixed(2)}"/>`;
    }
  }
  if(F.stamenRing){
    const SR=F.stamenRing;
    for(let i=0;i<SR.n;i++){
      const a=2*Math.PI*i/SR.n+rr(-0.06,0.06),r0=sc(SR.r[0]),r1=sc(rr(SR.r[0]+4,SR.r[1]));
      const s=streak(a,r0,r1,sc(rr(0.8,1.8)),sc(rr(0.3,0.8)),rr(-0.1,0.1));
      colSvg+=`<path d="${pathOf(s)}" fill="${P.stem}" fill-opacity="${rr(0.10,0.24).toFixed(2)}"/>`;
    }
    for(let i=0;i<SR.grains;i++){
      const a=R()*Math.PI*2,r=sc(rr(SR.r[0],SR.r[1]+6));
      colSvg+=`<circle cx="${num(CX+Math.cos(a)*r)}" cy="${num(CY+Math.sin(a)*r)}" r="${num(sc(rr(0.6,2.2)))}" fill="${R()<0.5?P.grain:P.stem}" fill-opacity="${rr(0.12,0.38).toFixed(2)}"/>`;
    }
  }

  // --- 水痕回流 / 飞溅 ---
  let bloomSvg='';
  for(let i=0;i<4;i++){
    const a=R()*Math.PI*2,rad=sc(rr(70,165)),bx=CX+Math.cos(a)*rad,by=CY+Math.sin(a)*rad,s=sc(rr(15,32));
    let b=[];for(let j=0;j<14;j++){const t=2*Math.PI*j/14;b.push({x:bx+Math.cos(t)*s*rr(0.7,1.3),y:by+Math.sin(t)*s*rr(0.7,1.3)});}
    b=deform(b,3,3.6*S,0.5);
    bloomSvg+=`<path d="${pathOf(b)}" fill="${P.paper}" fill-opacity="0.26"/>`;
    bloomSvg+=`<path fill-rule="evenodd" d="${pathOf(b)}${pathOf(offsetPoly(b,-3.0*S))}" fill="${P.main[2]}" fill-opacity="0.09"/>`;
  }
  let spatter='';
  for(let i=0;i<(cfg.spatter??24);i++){
    const a=R()*Math.PI*2,rad=sc(rr(160,285));
    spatter+=`<circle cx="${num(CX+Math.cos(a)*rad)}" cy="${num(CY+Math.sin(a)*rad)}" r="${num(sc(rr(0.6,2.5)))}" fill="${pick(P.main)}" fill-opacity="${rr(0.05,0.20).toFixed(2)}"/>`;
  }

  // --- 洗染分组（按环序，背层在下） ---
  const silhouette=petals.map(p=>`<path d="${pathOf(p.pts)}" fill="#fff"/>`).join('');
  const washSvg=petals.map((pe,i)=>
    `<g style="mix-blend-mode:multiply" filter="url(#wob${i%3})">${wash(pe.pts,pe.col,Object.assign({},pe.wash,{axis:pe.axis,rimCol:pe.rimCol}),CX,CY)}</g>`).join('');

  // --- 标注 ---
  let anno='';
  if(cfg.annotation){
    const A=cfg.annotation,f=17.5*S,f2=16*S;
    anno=`<g font-family="${cfg.font}" fill="${P.ink}" fill-opacity="0.86">`+
      (A.title?`<text x="${num(34*S)}" y="${num(46*S)}" font-size="${num(f)}">${A.title}</text>`:'')+
      (A.code||[]).map((t,i)=>`<text x="${num(566*S)}" y="${num((540+i*26)*S)}" font-size="${num(f2)}" text-anchor="end">${t}</text>`).join('')+
      `</g>`;
  }

  const sd=cfg.seed, G=P.gran||[0.16,0.22,0.36];
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<title>${cfg.title||'Watercolor'}</title>
<defs>
  <filter id="paperTex" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="${(0.82/S).toFixed(3)}" numOctaves="5" seed="${sd%97}" result="n"/>
    <feDiffuseLighting in="n" lighting-color="#ffffff" surfaceScale="1.6" result="l"><feDistantLight azimuth="62" elevation="59"/></feDiffuseLighting>
    <feComposite in="l" in2="SourceGraphic" operator="in"/>
  </filter>
  <filter id="fiberTex" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="${(0.02/S).toFixed(4)} ${(0.34/S).toFixed(3)}" numOctaves="4" seed="${(sd*7)%211}" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.43 0 0 0 0 0.45 0 0 0 0 0.48 0 0 0 -0.85 0.64"/>
  </filter>
  <filter id="granTex" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="${(0.26/S).toFixed(3)}" numOctaves="4" seed="${(sd*13)%307}" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 ${G[0]} 0 0 0 0 ${G[1]} 0 0 0 0 ${G[2]} 0 0 0 -1.1 0.66"/>
  </filter>
  <filter id="wob0" x="-12%" y="-12%" width="124%" height="124%"><feTurbulence type="fractalNoise" baseFrequency="${(0.05/S).toFixed(4)}" numOctaves="3" seed="11" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="${num(2.6*S)}" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="wob1" x="-12%" y="-12%" width="124%" height="124%"><feTurbulence type="fractalNoise" baseFrequency="${(0.068/S).toFixed(4)}" numOctaves="3" seed="29" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="${num(2.1*S)}" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="wob2" x="-12%" y="-12%" width="124%" height="124%"><feTurbulence type="fractalNoise" baseFrequency="${(0.038/S).toFixed(4)}" numOctaves="3" seed="47" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="${num(3.1*S)}" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="soft8"><feGaussianBlur stdDeviation="${num(9*S)}"/></filter>
  <filter id="soft2"><feGaussianBlur stdDeviation="${num(1.4*S)}"/></filter>
  <filter id="soft1"><feGaussianBlur stdDeviation="${num(0.9*S)}"/></filter>
  <radialGradient id="haloG" cx="${num(CX)}" cy="${num(CY)}" r="${num(262*S)}" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="${P.halo}" stop-opacity="0.17"/><stop offset="0.55" stop-color="${P.halo}" stop-opacity="0.08"/><stop offset="1" stop-color="${P.halo}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="veinFade" cx="${num(CX)}" cy="${num(CY)}" r="${num(240*S)}" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="0.38" stop-color="#fff" stop-opacity="0.95"/><stop offset="0.70" stop-color="#fff" stop-opacity="0.42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="vig" cx="${num(300*S)}" cy="${num(292*S)}" r="${num(392*S)}" gradientUnits="userSpaceOnUse">
    <stop offset="0.62" stop-color="#6b6154" stop-opacity="0"/><stop offset="1" stop-color="#6b6154" stop-opacity="0.12"/>
  </radialGradient>
  <mask id="veinMask"><rect width="${W}" height="${H}" fill="url(#veinFade)"/></mask>
  <mask id="silMask"><g>${silhouette}</g></mask>
</defs>
<g style="isolation:isolate">
  <rect width="${W}" height="${H}" fill="${P.paper}"/>
  <rect width="${W}" height="${H}" filter="url(#fiberTex)" style="mix-blend-mode:multiply" opacity="0.5"/>
  <rect width="${W}" height="${H}" filter="url(#paperTex)" style="mix-blend-mode:multiply" opacity="0.4"/>
  <ellipse cx="${num(CX)}" cy="${num(CY)}" rx="${num(244*S)}" ry="${num(230*S)}" fill="url(#haloG)" filter="url(#soft8)" style="mix-blend-mode:multiply"/>
  ${washSvg}
  <g style="mix-blend-mode:multiply" mask="url(#veinMask)" filter="url(#wob1)">${veinSvg}</g>
  <g style="mix-blend-mode:multiply" filter="url(#wob0)">${coreSvg}</g>
  <g filter="url(#soft1)">${reserveSvg}</g>
  <g style="mix-blend-mode:multiply">${bloomSvg}</g>
  <g style="mix-blend-mode:multiply" filter="url(#soft2)">${colSvg}</g>
  <g style="mix-blend-mode:multiply">${spatter}</g>
  <rect width="${W}" height="${H}" filter="url(#granTex)" mask="url(#silMask)" style="mix-blend-mode:multiply" opacity="0.28"/>
  <rect width="${W}" height="${H}" fill="url(#vig)" style="mix-blend-mode:multiply"/>
  ${anno}
</g>
</svg>`;
  const n=(svg.match(/<path|<circle/g)||[]).length;
  return {svg:svg.replace('__STROKES__',String(n)),strokes:n};
}

/* ============ 8. CLI ============ */
const HELP=`watercolor.js — 程序化水彩 SVG 生成器

  node watercolor.js --form <花型> --palette <色板> --seed <N> --out <file.svg>

  --form      ${Object.keys(FORMS).join(' | ')}          (默认 hibiscus)
  --palette   ${Object.keys(PALETTES).join(' | ')}   (默认 indigo)
  --seed      整数，同 seed 永远同一张图                 (默认 1)
  --seeds     逗号分隔批量出图，--out 作为文件名前缀
  --out       输出 .svg 路径                             (默认 out.svg)
  --size      画布边长 px，几何等比缩放                  (默认 600)
  --scale     花朵相对画布的大小系数                     (默认 1.0；0.85 更多留白)
  --cx --cy   花心位置（按 600 画布的坐标）              (默认 298 302)
  --title     左上角手写标注；写 auto 用"花型 · seed · 笔触数"
  --code      右下角代码体标注，用 | 分隔两行
  --no-anno   不要任何标注文字
  --font      标注字体栈  (默认 'Bradley Hand','Noteworthy',cursive)
  --config    JSON 文件，覆盖上面全部字段（含自定义 palette / form）
  --list      列出内置花型与色板
`;
function parse(argv){
  const o={};for(let i=0;i<argv.length;i++){
    const a=argv[i];
    if(!a.startsWith('--'))continue;
    const k=a.slice(2);
    if(k==='list'||k==='help'||k==='no-anno'){o[k]=true;continue;}
    o[k]=argv[++i];
  }
  return o;
}
function main(){
  const a=parse(process.argv.slice(2));
  if(a.help){console.log(HELP);return;}
  if(a.list){
    console.log('花型 forms:');for(const k in FORMS)console.log(`  ${k.padEnd(10)} ${FORMS[k].label}`);
    console.log('\n色板 palettes:');for(const k in PALETTES)console.log(`  ${k.padEnd(10)} ${PALETTES[k].label}`);
    return;
  }
  let cfg={
    form:a.form||'hibiscus',palette:a.palette||'indigo',
    seed:Number(a.seed||1),size:Number(a.size||600),scale:Number(a.scale||1),
    cx:a.cx?Number(a.cx):undefined,cy:a.cy?Number(a.cy):undefined,
    font:a.font||"'Bradley Hand','Noteworthy','Segoe Print',cursive",
    out:a.out||'out.svg',
  };
  if(a.config)Object.assign(cfg,JSON.parse(fs.readFileSync(a.config,'utf8')));
  const formName=typeof cfg.form==='string'?cfg.form:'custom';
  const palName=typeof cfg.palette==='string'?cfg.palette:'custom';
  if(typeof cfg.form==='string'){if(!FORMS[cfg.form]){console.error('未知花型: '+cfg.form);process.exit(1);}cfg.form=FORMS[cfg.form];}
  if(typeof cfg.palette==='string'){if(!PALETTES[cfg.palette]){console.error('未知色板: '+cfg.palette);process.exit(1);}cfg.palette=PALETTES[cfg.palette];}
  cfg.title=cfg.title||formName;

  const seeds=a.seeds?a.seeds.split(',').map(Number):[cfg.seed];
  const fixedAnno=Object.prototype.hasOwnProperty.call(cfg,'annotation')?cfg.annotation:undefined;
  seeds.forEach(sd=>{
    cfg.seed=sd;
    if(a['no-anno'])cfg.annotation=null;
    else if(fixedAnno!==undefined)cfg.annotation=fixedAnno;
    else{
      const t=a.title&&a.title!=='auto'?a.title:`${formName} · seed ${sd} · __STROKES__ strokes`;
      cfg.annotation={title:t,code:(a.code||`brush.stroke("watercolor")|svg.canvas(${cfg.size}, ${cfg.size})`).split('|')};
    }
    const {svg,strokes}=build(cfg);
    const out=seeds.length>1?cfg.out.replace(/\.svg$/,'')+'-'+sd+'.svg':cfg.out;
    fs.writeFileSync(out,svg);
    console.log(`${out}  ${formName}/${palName}  seed ${sd}  ${strokes} strokes  ${(svg.length/1024).toFixed(0)} KB`);
  });
}
main();
