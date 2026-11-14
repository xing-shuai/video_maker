'use strict';
// Linear comparison cut. The same dog, spoken word and toys stay on screen.
(() => {
  const fade=(a,fn)=>{if(a<=.005)return;ctx.save();ctx.globalAlpha*=clamp(a);fn();ctx.restore();};
  const raw=fn=>{const old=G.art;G.art=false;try{fn();}finally{G.art=old;}};
  const label=(s,x,y,bg=COL.panel,size=38)=>pill(s,x,y,{align:'center',size,bg,color:COL.ink,h:size*1.85});
  function ball(x,y,r=80,a=1){fade(a,()=>{ctx.fillStyle=COL.hot;ell(x,y,r,r);raw(()=>{ctx.strokeStyle=COL.on;ctx.lineWidth=Math.max(5,r*.09);for(const d of [-1,1]){ctx.beginPath();ctx.arc(x+d*r*.8,y,r*1.05,d<0?-1.1:Math.PI-1.1,d<0?1.1:Math.PI+1.1);ctx.stroke();}});});}
  function disc(x,y,r=100,a=1){fade(a,()=>{ctx.fillStyle=COL.blue;ell(x,y,r,r*.31);raw(()=>{ctx.strokeStyle=COL.on;ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(x,y,r*.72,r*.19,0,0,Math.PI*2);ctx.stroke();});});}
  function dog(x,y,s=1,mood='neutral',o={}){
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);
    ctx.save();ctx.translate(145,150);ctx.rotate(.25+Math.sin((o.t||0)*4)*.16);ctx.fillStyle=COL.sun;ell(0,0,35,100);ctx.restore();
    ctx.fillStyle=COL.sun;ell(0,145,138,155);fillR({x:-115,y:215,w:85,h:85},COL.sun,30);fillR({x:30,y:215,w:85,h:85},COL.sun,30);
    ctx.fillStyle=COL.hot;for(const sg of [-1,1]){ctx.save();ctx.translate(sg*139,15);ctx.rotate(sg*.12);ell(0,0,58,130);ctx.restore();}
    ctx.fillStyle=COL.sun;ell(0,0,155,150);ctx.fillStyle=COL.panel;ell(0,65,89,67);
    raw(()=>{face(0,4,90,mood,{look:o.look||[.5,-.25],seed:71});ctx.fillStyle=COL.ink;ell(0,52,23,17);});
    if(o.cap){ctx.strokeStyle=COL.blue;ctx.lineWidth=10;ctx.beginPath();ctx.arc(0,0,150,Math.PI*1.06,Math.PI*1.94);ctx.stroke();for(const ang of [-2.7,-2.15,-1.57,-1,-.45]){const xx=Math.cos(ang)*151,yy=Math.sin(ang)*151;ctx.strokeStyle=COL.blue;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(xx,yy);ctx.quadraticCurveTo(xx,yy-80,215,-150);ctx.lineTo(235,70);ctx.stroke();ctx.fillStyle=COL.panel;ell(xx,yy,15,15);}}
    ctx.restore();
  }
  function hand(x,y,s=1){const a=ART.hand;fit({x:x-90*s,y,w:180*s,h:300*s},a.w,a.h,()=>a.draw({sleeve:COL.blue}),'bottom');}
  function room(S){
    const close=S.moment==='close',t=S.u,k=close?0:E.io(clamp((t-.9)/.9));
    raw(()=>{fillR({x:0,y:240,w:W,h:1100},COL.blue,0,.16);fillR({x:0,y:1070,w:W,h:270},COL.sun,0,.28);});
    fillR({x:70,y:340,w:940,h:610},COL.mint,60);fillR({x:95,y:690,w:890,h:280},COL.mint,45);
    const lift=close?1:E.io(clamp(t/2.2));dog(640,lerp(770,690,lift),1.35,close?'neutral':'surprised',{t:S.t,look:[-.7,.2]});
    const by=close?1010:lerp(1160,990,E.out(clamp(t/1.6)));
    ball(240,by,110,1-k);disc(240,by,155,k);hand(240,by+40,1.0);
    if(!close)bubble('球',150,610,{k:E.out(clamp(t/.35)),size:66,side:1});
  }
  HERO.moment=S=>{ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();room(S);ctx.restore();};
  function trace(x,y,w,t,diff=0){
    ctx.strokeStyle=diff>.5?COL.hot:COL.blue;ctx.lineWidth=7;ctx.beginPath();
    for(let i=0;i<=90;i++){const p=i/90,yy=y+Math.sin(p*29)*9+Math.sin(p*53)*5+diff*Math.exp(-((p-.65)**2)/.008)*42;i?ctx.lineTo(x+p*w,yy):ctx.moveTo(x,yy);}ctx.stroke();
    const p=(t*.14)%1;ctx.fillStyle=ctx.strokeStyle;ell(x+p*w,y+Math.sin(p*29)*9,7,7);
  }
  function monitor(x,y,w,h,t,diff=0){raw(()=>{fillR({x,y,w,h},COL.panel,24);trace(x+20,y+h*.51,w-40,t,diff);});}
  function trialScene(S,wrong=false,detail=false,caption=''){
    label('主人说：球',310,345,COL.panel,48);
    dog(390,780,1.08,'neutral',{cap:true,t:S.t,look:[.8,-.4]});
    if(wrong)disc(800,535,135);else ball(800,535,100);
    label(wrong?'拿出：飞盘':'拿出：球',800,700,COL.panel,39);
    monitor(640,930,340,200,S.t);
    line(645,855,710,930,COL.blue,5);
    label(caption||(detail?'记录反应，不用叼回':'先听名字，再看东西'),540,1240,COL.panel,39);
  }
  HERO.setup=S=>{
    const p=S.t<S.beat(1)?0:S.t<S.beat(2)?1:S.t<S.beat(3)?2:3;
    if(p===0){
      if(ASSETS.dog){media('dog',{x:110,y:285,w:860,h:400},S,{zoom:[1,1.025]});credit('dog',970,668,{size:21});label('狗与球 · 实拍',540,306,COL.panel,32);}
      dog(370,950,.78,'neutral',{cap:true,t:S.t});monitor(700,890,270,190,S.t);line(565,1005,700,970,COL.blue,5);
      label('18只狗 · 记录脑电',540,1230,COL.panel,43);return;
    }
    if(p===1){
      dog(360,750,1.18,'neutral',{cap:true,t:S.t});
      monitor(650,830,350,230,S.t);line(637,833,705,830,COL.blue,5);
      label('贴在头皮上的小电极',540,340,COL.panel,42);
      arrow(650,490,490,590,COL.blue,6);
      label('记录电信号',815,1150,COL.panel,40);
      txt('示意',950,1300,{size:31,color:COL.dim,align:'right'});return;
    }
    if(p===2){
      trialScene(S,false,true);return;
    }
    const change=E.io(S.W(3,'这次',.55));
    label('同一句话：球',310,345,COL.panel,48);
    dog(390,780,1.08,'neutral',{cap:true,t:S.t,look:[.8,-.4]});
    ball(800,535,100,1-change);disc(800,535,135,change);
    label(change>.5?'拿出：飞盘':'拿出：球',800,700,COL.panel,39);
    monitor(640,930,340,200,S.t);line(645,855,710,930,COL.blue,5);
    label('只换玩具',540,1240,COL.sun,45);
  };
  function pair(S){
    for(let n=0;n<2;n++){
      const y=450+n*470;
      raw(()=>fillR({x:80,y:y-125,w:920,h:390},COL.blue,30,.06));
      label('说：球',250,y-65,COL.panel,37);
      dog(260,y+80,.59,'neutral',{cap:true,t:S.t,look:[.8,-.3]});
      if(n)disc(620,y,108);else ball(620,y,72);
      label(n?'飞盘':'球',620,y+120,COL.panel,35);
      monitor(750,y+50,220,125,S.t,n?E.out(S.W(0,'对不上',.5)):0);
    }
    label('名字对不上，脑电反应不同',540,1245,COL.sun,40);
    txt('信号为差异示意，非实验原始数据',540,1310,{size:32,color:COL.ink,align:'center'});
  }
  HERO.result=S=>{
    const p=S.t<S.beat(1)?0:S.t<S.beat(2)?1:2;
    if(p===0){pair(S);return;}
    // Reuse the same physical word/object comparison rather than a thought-picture bubble.
    trialScene(S,p===2,false,p===1?'听到名字，会期待某件玩具':'不是读心，也不是整句话都懂');
    label(p===1?'实验支持':'结论到这里',800,345,p===1?COL.sun:COL.panel,38);
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/900,b.h/860);
    posterBg('#247D91','#123B69',{x:cx,y:cy,rays:12});ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    dog(-80,-65,1.4,'surprised',{look:[.8,-.5],t:0});disc(270,-250,135);ball(-330,180,92);
    raw(()=>emote('what',280,40,1,{size:135}));ctx.restore();
  };
})();
