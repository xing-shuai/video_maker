'use strict';
(() => {
 const X=SAFE.x,Y=SAFE.y,K=SAFE.w/940,CX=W/2,BOX='#BF8951',SIDE='#9E6C40',SKIN='#EDBA96';
 const lab=(s,x,y,o={})=>txt(s,x,y,{size:34*K,weight:750,color:COL.ink,...o});
 const pose=(x,y,k,fn)=>{ctx.save();ctx.translate(x,y);ctx.scale(k,k);fn();ctx.restore();};
 function grip(x,y,k=1){pose(x,y,k,()=>{fillR({x:-155,y:-44,w:184,h:78},SKIN,38);fillR({x:-20,y:-34,w:64,h:53},'#F6D8C3',19);line(-65,-27,-68,16,rgba(COL.ink,.32),3);fillR({x:-148,y:19,w:177,h:50},SKIN,24);});}
 function cardboard(r){
  fillR({x:r.x,y:r.y+r.h*.51,w:r.w,h:r.h*.47},BOX,14*K);
  fillR({x:r.x,y:r.y+r.h*.75,w:r.w,h:r.h*.23},SIDE,10*K);
  strokeR({x:r.x,y:r.y+r.h*.51,w:r.w,h:r.h*.47},COL.ink,3*K,14*K);
  line(r.x+r.w*.5,r.y+r.h*.52,r.x+r.w*.5,r.y+r.h*.96,rgba(COL.ink,.55),3*K);
  for(let i=0;i<4;i++)line(r.x+25*K,r.y+r.h*(.79+.04*i),r.x+80*K,r.y+r.h*(.79+.04*i),rgba(COL.ink,.35),2*K);
 }
 // A fixed-width strip bends at its advancing peel front; the substrate is not warped.
 function peel(r,p,{hand=false,fibres=true,mode=0}={}){
  p=clamp(p,.02,.91);const base=r.y+r.h*.57,front=r.x+r.w*(.18+.56*p),end=r.x+r.w*.94;
  const free={x:front-r.w*.20,y:base-r.h*.38};
  cardboard(r);
  line(front,base,end,base,rgba(COL.sun,.72),30*K);line(front,base-15*K,end,base-15*K,COL.ink,2*K);line(front,base+15*K,end,base+15*K,COL.ink,2*K);
  ctx.save();ctx.lineCap='butt';ctx.beginPath();ctx.moveTo(free.x,free.y);ctx.bezierCurveTo(free.x+r.w*.12,free.y+r.h*.02,front-r.w*.10,base-r.h*.02,front,base);ctx.strokeStyle=COL.ink;ctx.lineWidth=34*K;ctx.stroke();ctx.strokeStyle=mix(COL.panel,COL.sun,.36);ctx.lineWidth=28*K;ctx.stroke();ctx.restore();
  if(fibres){for(let i=0;i<5;i++){const q=i/5,xx=front+q*42*K;line(xx,base+6*K,front-(5+q*47)*K,base-(9+q*65)*K,COL.accent,3*K);}}
  if(mode===1){for(let i=0;i<8;i++){ctx.fillStyle=COL.hot;ell(front-(15+i*22)*K,base+12*K,(10+4*(i%2))*K,5*K);}}
  if(mode===2){ctx.beginPath();ctx.moveTo(front-16*K,base+17*K);ctx.lineTo(front-58*K,base-48*K);ctx.lineTo(front-135*K,base-76*K);ctx.lineTo(front-100*K,base+17*K);ctx.closePath();ctx.fillStyle=BOX;ctx.fill();line(front-100*K,base+22*K,front-16*K,base+22*K,COL.ink,3*K,1,[8*K,8*K]);}
  if(hand)grip(free.x-2*K,free.y-5*K,.9*K);
  return {front,base,free};
 }
 HERO.moment=S=>{
  const close=S.moment==='close',u=S.u;
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,1340);ctx.clip();
  fillR({x:0,y:Y,w:W,h:1100},mix(COL.bg,COL.accent,.18),0);
  // Two pieces from one roll, same boxes: only the rate and progress differ.
  peel({x:X+35*K,y:Y+75*K,w:870*K,h:420*K},close?.62:clamp(.04+u/15,.04,.75),{hand:true,fibres:false});
  peel({x:X+35*K,y:Y+590*K,w:870*K,h:420*K},close?.88:.04+.84*E.out(clamp((u-.70)/.65)),{hand:true,fibres:false});
  if(!close&&u<4.0){img('tape',{x:X+650*K,y:Y+15*K,w:255*K,h:225*K},{fit:'contain',rad:15*K});pill('胶带·实拍',X+670*K,Y+270*K,{size:26*K,h:42*K,bg:COL.panel,color:COL.ink});credit('tape',X+915*K,Y+1045*K,{size:30*K});}
  ctx.restore();
 };
 HERO.front=S=>{
  const p=.08+.42*E.io(S.B(0,6)),fib=E.out(S.W(1,'细丝',.8));
  lab('沿着前沿，一点点揭开',CX,Y+85*K,{align:'center',size:38*K});
  const q=peel({x:X+35*K,y:Y+110*K,w:870*K,h:420*K},p,{hand:true});
  ctx.save();ctx.strokeStyle=COL.hot;ctx.lineWidth=5*K;ctx.beginPath();ctx.arc(q.front,q.base,42*K,0,Math.PI*2);ctx.stroke();ctx.restore();
  pill('剥离前沿',q.front+10*K,q.base+90*K,{align:'center',size:32*K,bg:COL.panel,color:COL.ink,h:46*K});
  const r={x:X+65*K,y:Y+635*K,w:810*K,h:285*K};
  card(r,{bg:COL.panel,border:COL.line,rad:20*K});
  fillR({x:r.x+30*K,y:r.y+190*K,w:r.w-60*K,h:55*K},BOX,8*K);
  line(r.x+390*K,r.y+178*K,r.x+r.w-30*K,r.y+178*K,COL.accent,17*K);
  ctx.beginPath();ctx.moveTo(r.x+80*K,r.y+50*K);ctx.bezierCurveTo(r.x+170*K,r.y+50*K,r.x+240*K,r.y+165*K,r.x+390*K,r.y+178*K);ctx.strokeStyle=COL.ink;ctx.lineWidth=24*K;ctx.stroke();
  for(let i=0;i<6;i++){const xx=r.x+(210+35*i)*K,hy=(85-12*i)*K*fib;line(xx,r.y+188*K,xx-27*K,r.y+188*K-hy,COL.accent,5*K);}
  lab('胶层细丝（放大）',r.x+r.w-25*K,r.y+77*K,{align:'right',size:31*K,color:COL.accent});
  lab('局部拉伸 · 再脱开',CX,Y+983*K,{align:'center',size:34*K});
  if(S.B(2)>.01)pill('易损表面：先看产品说明',CX,Y+1050*K,{align:'center',size:31*K,bg:COL.hot,color:COL.on,h:50*K});
 };
 function stretched(r,amount,relax,t,color){
  // A displacement-controlled schematic: comparisons here are not total peel-force measurements.
  const yy=r.y+r.h*.49,left=r.x+70*K,right=r.x+r.w-(150+200*(1-amount))*K;
  const reference=r.x+r.w-320*K;
  line(reference,yy-72*K,reference,yy+72*K,COL.dim,3*K,.65,[8*K,8*K]);
  fillR({x:left-30*K,y:yy-65*K,w:35*K,h:130*K},COL.ink,6*K);
  fillR({x:right-5*K,y:yy-65*K,w:35*K,h:130*K},COL.ink,6*K);
  fillR({x:left+5*K,y:yy-39*K,w:right-left-10*K,h:78*K},rgba(color,.20),8*K);
  const n=13;ctx.save();ctx.strokeStyle=color;ctx.lineWidth=5*K;ctx.lineJoin='round';
  for(let j=0;j<3;j++){ctx.beginPath();for(let i=0;i<n;i++){const a=i/(n-1),xx=left+15*K+a*(right-left-30*K),dy=(i%2?1:-1)*(10-3*relax)*K,shift=Math.sin(t+j)*relax*4*K;const py=yy+(j-1)*23*K+dy+shift;i?ctx.lineTo(xx,py):ctx.moveTo(xx,py);}ctx.stroke();}
  ctx.restore();
  const ar=lerp(34,117,amount*(1-relax*.8))*K;
  arrow(left-12*K,yy-98*K,left-12*K-ar,yy-98*K,color,6*K,1,16*K);
  arrow(right+12*K,yy-98*K,right+12*K+ar,yy-98*K,color,6*K,1,16*K);
 }
 HERO.rate=S=>{
  const slow=E.io(S.B(1,1.4)),fast=E.io(S.B(2,.55));
  lab('同样伸长时 · 模型示意',CX,Y+83*K,{align:'center',size:37*K});
  const r1={x:X+60*K,y:Y+180*K,w:820*K,h:335*K},r2={x:X+60*K,y:Y+620*K,w:820*K,h:335*K};
  card(r1,{bg:COL.panel,border:COL.line,rad:20*K});card(r2,{bg:COL.panel,border:COL.line,rad:20*K});
  lab('慢拉',X+86*K,Y+227*K,{size:37*K,color:COL.accent});
  lab('快拉',X+86*K,Y+667*K,{size:37*K,color:COL.hot});
  const bounce=.65*Math.sin(Math.PI*clamp(S.W(0,'回弹',4.5)));
  stretched(r1,Math.max(lerp(.15,1,slow),.15+bounce),slow,S.t,COL.accent);
  ctx.save();ctx.globalAlpha*=.40+.60*fast;stretched(r2,lerp(.15,1,fast),0,S.t,COL.hot);ctx.restore();
  lab(slow>.4?'有时间调整、松弛':'能回弹，也能逐渐变形',CX,Y+461*K,{align:'center',size:31*K});
  lab(fast>.3?'来不及同样地松弛':'响应取决于加载时间',CX,Y+901*K,{align:'center',size:31*K});
  // The second specimen stays visible; its clamp moves only with the fast-loading sentence.
  if(S.B(3)>.01)pill('拉伸阻力 ≠ 总剥离力',CX,Y+1045*K,{align:'center',size:31*K,bg:COL.ink,color:COL.on,h:54*K});
 };
 HERO.limits=S=>{
  lab('不只看快慢，还看哪里分开',CX,Y+74*K,{align:'center',size:37*K});
  for(let i=0;i<3;i++){pill(['配方','温度','角度'][i],X+(180+i*290)*K,Y+143*K,{align:'center',size:30*K,bg:COL.panel,color:COL.ink,h:45*K});}
  const names=['界面脱开','胶层内部裂开','纸张先损坏'];
  const c=S.W(1,'留胶',.4),paper=S.W(1,'撕破纸',.4);
  for(let i=0;i<3;i++){
   const yy=Y+(210+i*266)*K;
   card({x:X+40*K,y:yy,w:860*K,h:242*K},{bg:COL.panel,border:COL.line,rad:15*K});
   peel({x:X+245*K,y:yy+16*K,w:600*K,h:202*K},.66,{fibres:i===0,mode:i});
   lab(names[i],X+62*K,yy+83*K,{size:30*K,color:i===1?COL.hot:COL.ink});
   if((i===1&&c>.01)||(i===2&&paper>.01))strokeR({x:X+48*K,y:yy+8*K,w:844*K,h:225*K},COL.accent,5*K,12*K);
  }
  lab('示意对照 · 不保证某种速度更干净',CX,Y+1060*K,{align:'center',size:32*K,color:COL.ink});
 };
 HERO.cover=S=>{
  const b=S.box,k=Math.min(b.w/700,b.h/1100),p=S.side===1?.82:.27;
  posterBg('#145E48','#0C382A',{x:b.x+b.w/2,y:b.y+b.h/2,rays:0});
  pose(b.x+b.w/2-350*k,b.y+b.h/2-550*k,k,()=>{peel({x:15,y:0,w:670,h:1080},p,{hand:true,fibres:false});});
 };
})();
