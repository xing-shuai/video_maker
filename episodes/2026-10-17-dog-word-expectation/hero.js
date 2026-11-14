'use strict';
// Familiar-object expectation, not a reconstruction of a dog's inner image.
(() => {
  const TAU = Math.PI * 2;
  const fade = (a, fn) => { if (a <= .005) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const raw = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };
  const pop = (k, x, y, fn) => { if (k <= 0) return; ctx.save(); ctx.translate(x,y); const q = .85 + .15 * E.out(clamp(k)); ctx.scale(q,q); ctx.globalAlpha *= clamp(k*3); fn(); ctx.restore(); };
  const label = (s,x,y,bg=COL.panel,size=36) => pill(s,x,y,{align:'center',size,bg,color:bg===COL.ink?COL.bg:COL.ink,h:size*1.85});
  function ball(x,y,r=70,a=1) { fade(a,()=>{ ctx.fillStyle=COL.hot; ell(x,y,r,r); raw(()=>{ctx.strokeStyle=COL.on;ctx.lineWidth=Math.max(5,r*.09);ctx.beginPath();ctx.arc(x-r*.8,y,r*1.05,-1.1,1.1);ctx.stroke();ctx.beginPath();ctx.arc(x+r*.8,y,r*1.05,Math.PI-1.1,Math.PI+1.1);ctx.stroke();}); }); }
  function disc(x,y,r=90) { ctx.fillStyle=COL.blue;ell(x,y,r,r*.31);raw(()=>{ctx.strokeStyle=COL.on;ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(x,y,r*.72,r*.19,0,0,TAU);ctx.stroke();}); }
  function dog(x,y,s=1,mood='happy',o={}) {
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);
    ctx.save();ctx.translate(145,150);ctx.rotate(.25+Math.sin((o.t||0)*5)*.22);ctx.fillStyle=COL.sun;ell(0,0,35,100);ctx.restore();
    ctx.fillStyle=COL.sun;ell(0,145,138,155);
    fillR({x:-115,y:215,w:85,h:85},COL.sun,30);fillR({x:30,y:215,w:85,h:85},COL.sun,30);
    ctx.fillStyle=COL.hot;ctx.save();ctx.translate(-139,15);ctx.rotate(-.12);ell(0,0,58,130);ctx.restore();ctx.save();ctx.translate(139,15);ctx.rotate(.12);ell(0,0,58,130);ctx.restore();
    ctx.fillStyle=COL.sun;ell(0,0,155,150);
    fade(.9,()=>{ctx.fillStyle=COL.panel;ell(0,65,89,67);});
    raw(()=>{face(0,4,90,mood,{look:o.look||[0,-.15],seed:71});ctx.fillStyle=COL.ink;ell(0,52,23,17);});
    if(o.cap){ctx.strokeStyle=COL.blue;ctx.lineWidth=12;ctx.beginPath();ctx.arc(0,0,150,Math.PI*1.06,Math.PI*1.94);ctx.stroke();for(const ang of [-2.7,-2.15,-1.57,-1,-.45]){const xx=Math.cos(ang)*151,yy=Math.sin(ang)*151;ctx.strokeStyle=COL.blue;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(xx,yy);ctx.quadraticCurveTo(xx,yy-100,215,-160);ctx.lineTo(235,70);ctx.stroke();ctx.fillStyle=COL.panel;ell(xx,yy,15,15);} }
    ctx.restore();
  }
  function hand(x,y,scale=1) { const a=ART.hand;fit({x:x-90*scale,y,w:180*scale,h:300*scale},a.w,a.h,()=>a.draw({sleeve:COL.blue}),'bottom'); }
  function room(t,close=false) {
    raw(()=>{fillR({x:0,y:0,w:W,h:1340},COL.blue,0,.18);fillR({x:0,y:1010,w:W,h:330},COL.sun,0,.32);});
    fillR({x:80,y:330,w:920,h:590},COL.mint,64);fillR({x:100,y:670,w:880,h:280},COL.mint,50);
    line(540,400,540,870,COL.bg,8,.4);
    const q=close?1:E.io(clamp(t/2.3)),lift=close?1:E.io(clamp((t-.85)/1.5));
    dog(560,lerp(785,675,lift)-8*Math.sin(t*2),lerp(1.30,1.45,lift),lift>.5?'surprised':'sleepy',{t,look:[-.5,-.2]});
    const bx=lerp(-100,230,q),by=lerp(1190,1015,q);
    ball(bx,by,105);hand(bx+20,by+42,1.0);
    if(q>.6)raw(()=>{emote('what',850,410,clamp((q-.6)*3),{size:115});});
  }
  HERO.moment = S => {ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();room(S.u,S.moment==='close');ctx.restore();};
  function trace(x,y,w,t,mismatch=false) {
    ctx.strokeStyle=mismatch?COL.hot:COL.blue;ctx.lineWidth=7;ctx.lineJoin='round';ctx.beginPath();
    const pos=(t*.11)%1;
    for(let i=0;i<=120;i++){const z=i/120;const p=Math.sin(z*32)*10+Math.sin(z*79)*4+(mismatch?Math.exp(-((z-.64)**2)/.004)*47:Math.exp(-((z-.64)**2)/.004)*12);const yy=y+p; i?ctx.lineTo(x+z*w,yy):ctx.moveTo(x,yy);}
    ctx.stroke();ctx.fillStyle=mismatch?COL.hot:COL.blue;ell(x+pos*w,y+Math.sin(pos*32)*10,8,8);
  }
  HERO.test = S => {
    const phase=S.t<S.beat(1)?0:S.t<S.beat(2)?1:S.t<S.beat(3)?2:3;
    if(phase===0){
      if(ASSETS.dog){media('dog',{x:110,y:290,w:860,h:410},S,{zoom:[1,1.05]});credit('dog',970,683,{size:20});label('宠物犬 · 实拍',540,315,COL.panel,32);}
      else {raw(()=>fillR({x:110,y:290,w:860,h:410},COL.blue,30,.16));ball(540,500,115);}
      dog(420,930,.84,'neutral',{cap:true,t:S.t});
      raw(()=>{line(590,1010,730,970,COL.blue,5);fillR({x:700,y:850,w:250,h:270},COL.panel,24);trace(720,980,210,S.t);});
      label('18只狗 · 无创脑电',540,1230,COL.panel,42);
      return;
    }
    if(phase<3){
      dog(500,760,1.18,phase===1?'surprised':'neutral',{cap:true,t:S.t,look:[.4,-.5]});
      const d=S.t-S.beat(1),wrong=phase===2||d>S.cues[1].dur*.53;
      pop(S.B(1,.3),280,350,()=>label('主人说：球',0,0,COL.panel,45));
      if(wrong)disc(800,470+Math.sin(S.t*2)*6,120);else ball(800,470,100);
      label(wrong?'亮出：飞盘':'亮出：球',790,650,COL.panel,37);
      if(phase===2){label('不需要叼回',540,1230,COL.mint,46);raw(()=>{emote('what',250,580,1,{size:96});});}
      else label('同一只狗 · 比较两种情况',540,1230,COL.panel,34);
      return;
    }
    label('名字与实物对不上',540,320,COL.sun,44);
    dog(270,610,.68,'surprised',{cap:true,t:S.t});disc(780,540,120);
    raw(()=>{fillR({x:100,y:900,w:880,h:350},COL.panel,32);label('匹配',180,940,COL.panel,32);label('不匹配',180,1090,COL.panel,32);trace(300,950,610,S.t,false);trace(300,1100,610,S.t,true);});
    label('反应不同',770,785,COL.hot,52);
    txt('曲线为差异示意 · 非实验原始数据',540,1305,{size:33,align:'center',color:COL.ink});
  };
  function parcel(x,y,kind,k=1) {
    pop(k,x,y,()=>{fillR({x:-150,y:-105,w:300,h:230},COL.sun,25);fillR({x:-18,y:-105,w:36,h:230},COL.panel,0);
      if(kind==='tea'){fillR({x:-65,y:-210,w:130,h:190},COL.panel,20);line(-70,-205,70,-205,COL.hot,13);line(0,-205,30,-290,COL.blue,12);for(let i=0;i<6;i++){ctx.fillStyle=COL.ink;ell(-40+i*15,-40-((i%2)*18),8,8);}}
      if(kind==='sock'){for(const dx of [-34,34]){ctx.save();ctx.translate(dx,0);ctx.rotate(dx<0?-.15:.12);ctx.fillStyle=COL.blue;ctx.beginPath();ctx.moveTo(-45,-230);ctx.lineTo(38,-230);ctx.lineTo(38,-85);ctx.lineTo(97,-55);ctx.quadraticCurveTo(135,5,60,10);ctx.lineTo(-45,10);ctx.quadraticCurveTo(-85,5,-45,-85);ctx.closePath();ctx.fill();fillR({x:-45,y:-230,w:83,h:25},COL.panel,3);ctx.restore();}label('袜子',0,180,COL.panel,37);}
    });
  }
  HERO.meaning = S => {
    const p=S.t<S.beat(1)?0:S.t<S.beat(2)?1:S.t<S.beat(3)?2:3;
    if(p===0){
      label('你点的是奶茶',540,330,COL.panel,48);
      parcel(285,720,'tea',S.B(0,.4));
      parcel(795,720,'sock',S.F(0,.45,.3));
      raw(()=>{arrow(470,720,610,720,COL.hot,8);emote('what',800,1060,S.F(0,.7,.3),{size:130});});
      label('咦，不是这个',540,1220,COL.sun,54);return;
    }
    dog(340,925,1.0,p===2?'surprised':p===3?'neutral':'happy',{t:S.t,look:[.7,-.5]});
    raw(()=>{ctx.fillStyle=rgba(COL.panel,.95);ell(695,520,245,210);ell(490,710,40,35);ell(450,770,22,20);});
    if(p===1){ball(695,520,110);label('物品预期',695,315,COL.sun,45);txt('解释性示意，不是脑内实拍',695,800,{size:34,align:'center',color:COL.ink});}
    if(p===2){
      ball(695,520,110,.25);raw(()=>{line(545,365,845,675,COL.hot,18);line(845,365,545,675,COL.hot,18);});
      label('不是读心术',695,315,COL.hot,46);label('没有拍到脑内照片',540,1250,COL.panel,39);
    }
    if(p===3){
      ball(640,480,65);ball(800,560,58);ctx.fillStyle=COL.blue;ell(600,640,60,60);label('所有的球？',700,315,COL.panel,44);
      raw(()=>{emote('what',850,770,1,{size:100});});label('不能直接推到整句话',540,1240,COL.sun,41);
    }
  };
  HERO.cover = S => {
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/900,b.h/860);
    posterBg('#247D91','#123B69',{x:cx,y:cy,rays:12});
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    dog(-80,-65,1.4,'surprised',{look:[.8,-.5],t:0});disc(270,-250,135);ball(-330,180,92);
    raw(()=>{emote('what',280,40,1,{size:135});});ctx.restore();
  };
})();
