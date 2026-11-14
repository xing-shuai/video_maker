'use strict';
(() => {
 const X=SAFE.x,Y=SAFE.y,K=SAFE.w/940,CX=W/2;
 const lab=(s,x,y,o={})=>txt(s,x,y,{size:34*K,weight:750,color:COL.ink,...o});
 const place=(x,y,k,r,fn)=>{ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(k,k);fn();ctx.restore();};
 const SKIN='#E8B38C',METAL='#99A6AF';
 function tool(sticky=0,t=0){
  // Screwdriver: blade, steel shank, molded collar, ergonomic rubberized grip.
  fillR({x:-16,y:-520,w:32,h:330},METAL,7);fillR({x:-23,y:-546,w:46,h:45},METAL,5);
  fillR({x:-52,y:-220,w:104,h:65},COL.ink,20);
  ctx.beginPath();ctx.moveTo(-77,-175);ctx.bezierCurveTo(-113,-105,-116,98,-83,211);ctx.bezierCurveTo(-67,267,65,267,83,211);ctx.bezierCurveTo(116,98,113,-105,77,-175);ctx.closePath();ctx.fillStyle=COL.ink;ctx.fill();
  ctx.beginPath();ctx.moveTo(-60,-151);ctx.bezierCurveTo(-91,-73,-91,101,-62,205);ctx.bezierCurveTo(-46,240,46,240,62,205);ctx.bezierCurveTo(91,101,91,-73,60,-151);ctx.closePath();ctx.fillStyle=COL.accent;ctx.fill();
  for(let i=0;i<8;i++)line(-46,-100+i*39,46,-93+i*39,rgba(COL.on,.4),6);
  if(sticky>0){ctx.save();ctx.globalAlpha*=sticky;ctx.fillStyle=COL.hot;for(let i=0;i<7;i++)ell(-64+h1(i*3.1)*125,-120+h1(i*8.3)*320,7,4);ctx.restore();}
  fillR({x:-64,y:225,w:128,h:26},COL.ink,12);
 }
 function finger(x,y,len=240){
  fillR({x,y,w:len,h:94},SKIN,47);line(x+50,y+18,x+48,y+74,rgba(COL.ink,.22),3);fillR({x:x+18,y:y+15,w:60,h:42},'#F4D4BD',18);
 }
 function threads(x1,y1,x2,y2,a){if(a<=0)return;ctx.save();ctx.globalAlpha*=a;ctx.strokeStyle=COL.accent;ctx.lineWidth=4*K;for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(x1,y1+i*12*K);ctx.quadraticCurveTo((x1+x2)/2,y1-15*K+i*12*K,x2,y2+i*12*K);ctx.stroke();}ctx.restore();}
 function cloth(x,y,k=1){place(x,y,k,0,()=>{fillR({x:-130,y:-70,w:260,h:140},COL.panel,15);for(let i=-3;i<4;i++){line(-115,i*18,115,i*18,COL.line,2);line(i*34,-58,i*34,58,COL.line,2);}ctx.beginPath();ctx.moveTo(90,-69);ctx.lineTo(129,-30);ctx.lineTo(90,-30);ctx.closePath();ctx.fillStyle=COL.faint;ctx.fill();for(let i=0;i<5;i++)line(-120+i*53,68,-118+i*53,78,COL.panel,3);});}
 HERO.moment=S=>{
  const close=S.moment==='close',move=close?1:E.io(clamp(S.u/1.4));
  ctx.save();ctx.beginPath();ctx.rect(0,0,W,1340);ctx.clip();
  fillR({x:0,y:Y,w:W,h:1100},mix(COL.bg,COL.accent,.22),0);
  fillR({x:X-20*K,y:Y+735*K,w:980*K,h:340*K},COL.accent2,16*K);
  strokeR({x:X+30*K,y:Y+785*K,w:880*K,h:240*K},COL.ink,6*K,12*K);
  fillR({x:CX-130*K,y:Y+997*K,w:260*K,h:35*K},COL.ink,13*K);
  place(CX-100*K,Y+490*K,2.15*K,-.12,()=>tool(1,S.t));
  const xx=CX+(80+145*move+(close?0:100*Math.sin(S.u*2)))*K, yy=Y+540*K;
  cloth(xx,yy,1.05*K);threads(CX+6*K,yy+15*K,xx-130*K,yy-20*K,move);
  finger(CX+220*K,Y+570*K,360*K);
  for(let i=0;i<5;i++){const px=CX+(25+h1(i*3)*90)*K,py=Y+(570+h1(i*7)*110)*K;line(px,py,px+20*K,py+4*K,COL.panel,4*K);}
  ctx.restore();
 };
 function polymer(rect,p,t){
  const {x,y,w,h}=rect;const rows=3,n=8;
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  for(let j=0;j<rows;j++){
   const yy=y+h*(.20+j*.28);
   for(let i=0;i<n-1;i++){
    const x1=x+w*(.08+i*.12),x2=x+w*(.08+(i+1)*.12),dy=(i%2?1:-1)*12*K;
    const broken=(i===2||i===5),gap=broken?p*30*K:0,shift=(i>=3&&i<=5?p*10*Math.sin(t*1.6+j):0)*K;
    line(x1+gap/2,yy+dy+shift,x2-gap/2,yy-dy+shift,COL.accent,8*K);
   }
   for(let i=0;i<n;i++){const drift=i>=3&&i<=5?p*10*Math.sin(t*1.6+j)*K:0;ctx.fillStyle=COL.accent;ell(x+w*(.08+i*.12),yy+(i%2?1:-1)*12*K+drift,10*K,10*K);}
  }
  // Fewer interchain contacts after degradation; this is a structure diagram, not a chemical formula.
  for(let j=0;j<2;j++)for(let i=1;i<4;i++){const xx=x+w*(.18+i*.16);line(xx,y+h*(.24+j*.28),xx+25*K,y+h*(.43+j*.28),COL.ink,3*K,1-p*.85,[7*K,8*K]);}
  ctx.restore();
 }
 HERO.layers=S=>{
  const reveal=E.out(S.W(1,'涂层',.8)),name=S.B(2),net=S.B(3);
  lab('手感 ≠ 材料名称',CX,Y+80*K,{align:'center',size:38*K});
  place(CX,Y+300*K,.93*K,Math.PI/2,()=>tool());
  if(S.u<3.8){ctx.save();img('handle',{x:X+35*K,y:Y+520*K,w:870*K,h:235*K},{fit:'cover',zoom:2.2,focus:[1,.5],rad:22*K});pill('手柄·实拍',X+50*K,Y+562*K,{bg:COL.ink,color:COL.on,size:30*K,h:45*K});credit('handle',X+910*K,Y+807*K,{size:23*K});ctx.restore();}
  else{
   const yy=Y+600*K;
   fillR({x:X+65*K,y:yy+80*K,w:810*K,h:205*K},COL.ink,28*K);
   fillR({x:X+65*K,y:yy-60*K*reveal,w:810*K,h:65*K},COL.accent,16*K);
   if(reveal>0){arrow(CX,yy+40*K,CX,yy-20*K*reveal,COL.hot,5*K,reveal,17*K);lab(name>.5?'聚氨酯涂层（举例）':'软触表层',CX,yy-95*K,{align:'center',size:35*K});}
   lab('手柄基体',CX,yy+210*K,{align:'center',color:COL.on,size:32*K});
   if(net>.01){ctx.save();ctx.globalAlpha*=net;polymer({x:X+90*K,y:yy-56*K,w:760*K,h:50*K},0,S.t);ctx.restore();}
  }
  if(S.B(0)>.01)pill('强溶剂不是通用解法',CX,Y+1006*K,{align:'center',size:31*K,bg:COL.hot,color:COL.on,h:56*K});
 };
 HERO.chains=S=>{
  const damaged=E.io(S.W(0,'拆开',1.0)),pull=E.io(S.W(2,'提起手',.7)),dust=S.W(2,'沾灰',.5),wipe=E.io(S.B(3,1.5));
  lab('软触层内部 · 示意',CX,Y+80*K,{align:'center',size:37*K});
  const rect={x:X+45*K,y:Y+155*K,w:850*K,h:310*K};card(rect,{bg:COL.panel,border:COL.line,rad:20*K});polymer(rect,damaged,S.t);
  if(S.B(0)>.01){for(let i=0;i<4;i++){const p=clamp(S.B(0,1.2,i*.15));const xx=X+(220+i*165)*K;ctx.save();ctx.globalAlpha*=1-damaged*.8;ctx.fillStyle=COL.blue;ell(xx,Y+(104+85*p)*K,9*K,14*K);ctx.restore();}}
  if(S.B(1)>.01)lab('水解：部分连接受损',CX,Y+538*K,{align:'center',size:35*K});
  const ty=Y+846*K;
  fillR({x:X+65*K,y:ty,w:810*K,h:145*K},COL.ink,20*K);fillR({x:X+65*K,y:ty-38*K,w:810*K,h:40*K},COL.accent,8*K);
  const fy=ty-112*K-pull*118*K;finger(X+390*K,fy,370*K);
  threads(X+430*K,ty-37*K,X+445*K,fy+90*K,pull);
  if(dust>0){for(let i=0;i<12;i++){const xx=X+(100+h1(i*7.3)*690)*K,yy=ty-(41+8*h1(i*4))*K;ctx.fillStyle=COL.panel;ctx.save();ctx.globalAlpha*=dust*(1-wipe);ell(xx,yy,6*K,4*K);ctx.restore();}}
  if(wipe>.01){const xx=X+(80+710*wipe)*K;cloth(xx,ty-70*K,.55*K);}
  lab(wipe>.6?'去污 ≠ 修复结构':'手指接触后再抬起',CX,Y+1041*K,{align:'center',size:32*K});
 };
 VIS.broken=(r,S,k)=>{polymer({x:r.x+8,y:r.y+r.h*.12,w:r.w-16,h:r.h*.65},.95,S.t);};
 VIS.migration=(r,S,k)=>{
  fillR({x:r.x+r.w*.08,y:r.y+r.h*.28,w:r.w*.84,h:r.h*.54},COL.accent,12);
  line(r.x+r.w*.08,r.y+r.h*.28,r.x+r.w*.92,r.y+r.h*.28,COL.ink,5);
  for(let i=0;i<9;i++){const p=(S.t*.16+i*.137)%1;ctx.fillStyle=COL.accent2;ell(r.x+r.w*(.16+h1(i*7)*.66),r.y+r.h*(.73-.52*p),7,7);}
 };
 HERO.cover=S=>{
  const b=S.box,k=Math.min(b.w/880,b.h/690);posterBg('#6C378B','#32163F',{x:b.x+b.w/2,y:b.y+b.h/2,rays:0});
  place(b.x+b.w*.46,b.y+b.h*.69,k,-.38,()=>tool(1));
  place(b.x+b.w*.68,b.y+b.h*.58,k,.08,()=>{cloth(55,-50,.85);threads(-30,-10,15,-80,1);finger(110,0,320);});
 };
})();
