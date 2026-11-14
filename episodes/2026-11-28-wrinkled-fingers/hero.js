'use strict';
(() => {
  const X = SAFE.x, Y = SAFE.y, U = SAFE.w / 940, CX = W / 2;
  const SKIN = '#E9AF88', EDGE = '#995C43', LIGHT = '#F6CBA8', BLOOD = '#C44E50';
  const lab = (s,x,y,o={}) => txt(s,x,y,{size:34*U,weight:700,color:COL.ink,...o});
  const at = (x,y,k,fn) => {ctx.save();ctx.translate(x,y);ctx.scale(k,k);fn();ctx.restore();};
  function grooves(x,y,k,amount=1) {
    ctx.save(); ctx.globalAlpha *= amount; ctx.strokeStyle=EDGE; ctx.lineWidth=3.4; ctx.lineCap='round';
    for(let i=0;i<6;i++) {const yy=y+i*17;ctx.beginPath();ctx.moveTo(x-34*k,yy);ctx.bezierCurveTo(x-15*k,yy-12*k,x+3*k,yy+13*k,x+36*k,yy-5*k);ctx.stroke();}
    ctx.restore();
  }
  function hand(amount=1) {
    ctx.save(); ctx.lineJoin='round';ctx.lineCap='round';
    // Palmar view: four tapered digits, then the palm and thumb; no decorative distortion.
    const digits=[[-166,95,108,415],[-44,20,116,490],[84,80,109,430],[202,185,87,335]];
    for(const [x,y,w,h] of digits){fillR({x,y,w,h},SKIN,w/2);strokeR({x,y,w,h},EDGE,4,w/2);grooves(x+w/2,y+42,1,amount);line(x+18,y+h-80,x+w-18,y+h-72,EDGE,3);}
    ctx.beginPath();ctx.moveTo(-164,424);ctx.bezierCurveTo(-194,465,-207,513,-205,555);ctx.bezierCurveTo(-236,543,-270,505,-302,489);ctx.bezierCurveTo(-342,470,-365,503,-347,537);ctx.bezierCurveTo(-320,587,-264,633,-217,680);ctx.bezierCurveTo(-195,725,-150,747,-126,791);ctx.lineTo(-123,875);ctx.lineTo(161,875);ctx.lineTo(161,785);ctx.bezierCurveTo(259,710,292,616,286,491);ctx.lineTo(280,431);ctx.fillStyle=SKIN;ctx.fill();ctx.strokeStyle=EDGE;ctx.lineWidth=4;ctx.stroke();
    ctx.strokeStyle=rgba(EDGE,.65);ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-155,598);ctx.bezierCurveTo(-110,551,-24,548,73,582);ctx.moveTo(-126,698);ctx.bezierCurveTo(-73,634,71,663,175,614);ctx.moveTo(-201,603);ctx.bezierCurveTo(-120,650,-141,715,-126,756);ctx.stroke();
    ctx.fillStyle=rgba(LIGHT,.46);ell(62,678,73,118);ctx.restore();
  }
  function drop(x,y,r) {ctx.beginPath();ctx.moveTo(x,y-r*1.7);ctx.bezierCurveTo(x-r*1.5,y,x-r,y+r,x,y+r);ctx.bezierCurveTo(x+r,y+r,x+r*1.5,y,x,y-r*1.7);ctx.fillStyle=COL.accent;ctx.fill();}
  function water(t,y) {ctx.strokeStyle=rgba(COL.accent,.45);ctx.lineWidth=3;for(let i=0;i<5;i++){const xx=X+60*U+((t*35+i*183)%800)*U;ctx.beginPath();ctx.ellipse(xx,y+17*Math.sin(i),65*U,8*U,0,0,Math.PI*2);ctx.stroke();}}
  HERO.moment = S => {
    const close=S.moment==='close', lift=close?1:E.out(clamp(S.u/1.3));
    ctx.save();ctx.beginPath();ctx.rect(0,0,W,1340);ctx.clip();
    fillR({x:0,y:Y,w:W,h:1100},mix(COL.bg,COL.accent,.28),0);
    // Sink rim, deep water, faucet and soap bottle make the everyday setting recognizable.
    fillR({x:X-15*U,y:Y+660*U,w:970*U,h:410*U},COL.panel,80*U);
    fillR({x:X+25*U,y:Y+700*U,w:890*U,h:320*U},mix(COL.panel,COL.accent,.32),70*U);
    strokeR({x:X+25*U,y:Y+700*U,w:890*U,h:320*U},COL.ink,5*U,70*U);
    fillR({x:X+765*U,y:Y+456*U,w:75*U,h:220*U},COL.faint,26*U);
    fillR({x:X+662*U,y:Y+440*U,w:175*U,h:55*U},COL.line,20*U);
    line(X+804*U,Y+449*U,X+804*U,Y+410*U,COL.ink,15*U);
    fillR({x:X+40*U,y:Y+545*U,w:100*U,h:120*U},COL.accent2,18*U);line(X+90*U,Y+545*U,X+90*U,Y+512*U,COL.ink,8*U);line(X+90*U,Y+512*U,X+145*U,Y+512*U,COL.ink,8*U);
    at(CX-52*U,Y+135*U+(1-lift)*170*U,.93*U,()=>{ctx.rotate(close?0:Math.sin(S.u*1.4)*.035);hand(close?1:clamp(S.u/1.6));});
    if(!close){for(let i=0;i<5;i++){const p=(S.u*.6+i*.19)%1;drop(CX+(-175+i*86)*U,Y+(470+p*435)*U,(8+3*(i%2))*U);}water(S.t,Y+945*U);}
    if(!close && S.u<4.2){ctx.save();ctx.globalAlpha*=1-clamp((S.u-3.5)/.7);img('finger',{x:X+20*U,y:Y+45*U,w:290*U,h:255*U},{fit:'cover',focus:[.68,.30],zoom:1.1,rad:22*U});pill('泡水指尖·实拍',X+27*U,Y+312*U,{size:25*U,bg:COL.panel,color:COL.ink,h:40*U});credit('finger',X+915*U,Y+1047*U,{size:24*U});ctx.restore();}
    ctx.restore();
  };
  function section(x,y,w,h,shrink,wrinkle,t,nerve=0) {
    const skinY=y+72*U, base=y+h, a=wrinkle*19*U;
    // The gentle surface corrugation is the explained physical folding, not a whole-frame warp.
    ctx.beginPath();ctx.moveTo(x,base);ctx.lineTo(x,skinY+45*U);
    for(let i=0;i<=64;i++){const q=i/64, yy=skinY+a*(1-Math.cos(q*Math.PI*10))*.5;ctx.lineTo(x+q*w,yy);}
    ctx.lineTo(x+w,base);ctx.closePath();ctx.fillStyle=LIGHT;ctx.fill();ctx.strokeStyle=EDGE;ctx.lineWidth=5*U;ctx.stroke();
    ctx.save();ctx.beginPath();ctx.rect(x+7*U,skinY+35*U,w-14*U,h-100*U);ctx.clip();
    const tissueY=base-100*U+25*U*shrink;
    fillR({x:x+15*U,y:tissueY,w:w-30*U,h:80*U-25*U*shrink},SKIN,24*U);
    for(let j=0;j<5;j++){const px=x+w*(.1+j*.2), top=skinY+a*(1-Math.cos((.1+j*.2)*Math.PI*10))*.5;
      line(px,top+12*U,px+(j%2?16:-16)*U,tissueY,rgba(EDGE,.55),3*U);
    }
    const vy=skinY+120*U, diameter=lerp(44,20,shrink)*U;
    ctx.lineCap='round';line(x+40*U,vy,x+w-40*U,vy,BLOOD,diameter+8*U);line(x+40*U,vy,x+w-40*U,vy,mix(BLOOD,LIGHT,.43),diameter);
    for(let j=0;j<4;j++){const xx=x+w*(.17+j*.21);line(xx,vy,xx-17*U,vy-43*U,BLOOD,Math.max(5,diameter*.37));}
    for(let i=0;i<9;i++){const phase=(t*(.19-.1*shrink)+i/9)%1;ctx.fillStyle=BLOOD;ell(x+42*U+phase*(w-84*U),vy,7*U,(6-2*shrink)*U);}
    if(nerve>0){ctx.globalAlpha*=nerve;ctx.strokeStyle=COL.accent2;ctx.lineWidth=7*U;ctx.beginPath();ctx.moveTo(x+25*U,base-25*U);ctx.lineTo(x+70*U,vy+46*U);ctx.lineTo(x+w*.55,vy+43*U);ctx.lineTo(x+w*.7,vy+12*U);ctx.stroke();const p=(t*.32)%1;ctx.fillStyle=COL.ink;ell(x+80*U+p*w*.45,vy+43*U,6*U,6*U);}
    ctx.restore();
    return {skinY,vy};
  }
  HERO.inside = S => {
    const shrink=E.io(S.W(1,'收缩',1.1)), neural=E.out(S.B(2,.7));
    const x=X+45*U,y=Y+130*U,w=850*U,h=360*U;
    lab('指腹剖面',CX,Y+82*U,{align:'center',size:40*U});
    const sec=section(x,y,w,h,shrink,0,S.t,neural);
    lab('皮肤',x+15*U,y+30*U,{size:31*U,color:EDGE});
    lab(shrink>.5?'血管变细':'皮下血管',CX,sec.vy+80*U,{align:'center',color:BLOOD});
    if(shrink>0){arrow(x+140*U,sec.vy-65*U,x+140*U,sec.vy-20*U,COL.ink,4*U,shrink,12*U);arrow(x+w-140*U,sec.vy+65*U,x+w-140*U,sec.vy+20*U,COL.ink,4*U,shrink,12*U);}
    const r={x:X+45*U,y:Y+620*U,w:850*U,h:335*U};card(r,{bg:COL.panel,border:COL.line,rad:28*U});
    // A magnified vessel before/after, not invented measurements.
    for(let i=0;i<2;i++){const xx=X+(255+430*i)*U,rr=(i?lerp(65,35,shrink):65)*U;ctx.fillStyle=rgba(BLOOD,.26);ell(xx,Y+786*U,76*U,76*U);ctx.fillStyle=BLOOD;ell(xx,Y+786*U,rr,rr);ctx.fillStyle=LIGHT;ell(xx,Y+786*U,rr*.65,rr*.65);lab(i?'泡水后':'泡水前',xx,Y+894*U,{align:'center',size:32*U});}
    arrow(X+380*U,Y+786*U,X+550*U,Y+786*U,COL.accent,6*U,1,18*U);
    if(neural>.02){line(CX-225*U,Y+579*U,CX-172*U,Y+579*U,COL.accent2,7*U,neural);lab('自主神经参与',CX+25*U,Y+590*U,{align:'center',size:36*U,alpha:neural});}
    if(S.B(3)>.01){ctx.save();ctx.globalAlpha*=S.B(3);pill('不能据此自行诊断',CX,Y+1020*U,{align:'center',size:32*U,bg:COL.accent,color:COL.on,h:54*U});ctx.restore();}
  };
  HERO.fold = S => {
    const shrink=E.io(S.W(1,'体积变小',1.2)), wr=E.io(S.W(2,'折出',1.1));
    lab('内部支撑 → 表面沟纹',CX,Y+82*U,{align:'center',size:37*U});
    section(X+45*U,Y+130*U,850*U,360*U,shrink,wr,S.t,0);
    lab('皮肤与组织相连',CX,Y+566*U,{align:'center',size:32*U});
    // Same palmar finger, before and after. Grooves develop while the outer size stays almost unchanged.
    const yy=Y+650*U;
    for(let i=0;i<2;i++){const xx=X+(220+i*470)*U;at(xx,yy,1.17*U,()=>{fillR({x:-75,y:0,w:150,h:220},SKIN,75);strokeR({x:-75,y:0,w:150,h:220},EDGE,4,75);ctx.save();ctx.globalAlpha=.65;ctx.fillStyle=LIGHT;ell(0,109,53*(1-(i?.18*shrink:0)),81*(1-(i?.13*shrink:0)));ctx.restore();grooves(0,47,1.25,i?wr:0);line(-50,178,50,178,EDGE,3);});lab(i?'泡水后':'泡水前',xx,Y+973*U,{align:'center',size:33*U});}
    arrow(X+355*U,Y+790*U,X+535*U,Y+790*U,COL.accent,6*U,1,18*U);
    if(S.B(4)>.01)lab('示意放大 · 非实际缩小幅度',CX,Y+1040*U,{align:'center',size:32*U,color:COL.ink,alpha:S.B(4)});
  };
  HERO.cover = S => {
    const b=S.box,k=Math.min(b.w/700,b.h/850);posterBg('#087F8C','#075461',{x:b.x+b.w/2,y:b.y+b.h/2,rays:0});
    at(b.x+b.w/2-10*k,b.y+b.h/2-410*k,k,()=>{hand(1);drop(300,360,27);drop(-340,250,21);drop(230,100,18);});
  };
})();
