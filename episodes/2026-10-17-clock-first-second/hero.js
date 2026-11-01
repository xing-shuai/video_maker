'use strict';
// Two-dimensional timing diagram: perceived time is not physical time.
(() => {
  const TAU=Math.PI*2, fade=(a,fn)=>{if(a<=.005)return;ctx.save();ctx.globalAlpha*=clamp(a);fn();ctx.restore();};
  const label=(s,x,y,bg=COL.panel,size=38)=>pill(s,x,y,{align:'center',size,bg,color:bg===COL.sun||bg===COL.accent?COL.on:COL.ink,h:size*1.85});
  const raw=fn=>{const old=G.art;G.art=false;try{fn();}finally{G.art=old;}};
  function clock(x,y,r,time=0,o={}) {
    ctx.save();ctx.translate(x,y);ctx.rotate(o.tilt||0);
    ctx.shadowColor=rgba(COL.bg,.35);ctx.shadowBlur=18;ctx.shadowOffsetY=10;
    ctx.fillStyle=COL.blue;ell(0,0,r*1.06,r*1.06);ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;
    ctx.fillStyle=COL.panel;ell(0,0,r,r);
    for(let i=0;i<60;i++){const a=i/60*TAU-Math.PI/2,major=i%5===0;line(Math.cos(a)*r*(major?.82:.9),Math.sin(a)*r*(major?.82:.9),Math.cos(a)*r*.95,Math.sin(a)*r*.95,COL.ink,major?7:3,.85);}
    for(const [n,a] of [[12,-Math.PI/2],[3,0],[6,Math.PI/2],[9,Math.PI]])txt(n,x===null?0:Math.cos(a)*r*.68,Math.sin(a)*r*.68+r*.07,{size:r*.17,fam:F.disp,weight:800,color:COL.ink,align:'center'});
    const sec=o.smooth?time:Math.floor(time),sa=sec/60*TAU-Math.PI/2;
    line(0,0,-r*.36,-r*.25,COL.ink,Math.max(7,r*.05));line(0,0,r*.39,-r*.22,COL.ink,Math.max(5,r*.035));
    line(-Math.cos(sa)*r*.17,-Math.sin(sa)*r*.17,Math.cos(sa)*r*.79,Math.sin(sa)*r*.79,COL.hot,Math.max(5,r*.023));
    ctx.fillStyle=COL.hot;ell(0,0,r*.05,r*.05);
    if(o.face)raw(()=>face(0,r*.41,Math.max(50,r*.25),o.mood||'surprised',{seed:19,look:[.2,-.3]}));
    ctx.restore();
  }
  function book(x,y,w=190) {fillR({x:x-w/2,y:y-110,w,h:220},COL.accent2,14);line(x-w*.32,y-100,x-w*.32,y+100,COL.on,7);for(let i=0;i<3;i++)line(x-w*.18,y-25+i*30,x+w*.3,y-25+i*30,COL.on,6,.65);}
  function room(u,close=false){
    raw(()=>{fillR({x:0,y:240,w:W,h:1100},COL.blue,0,.22);fillR({x:0,y:1170,w:W,h:170},COL.accent2,0,.2);});
    const z=close?1:E.io(clamp(u/2.1)),cx=lerp(650,540,z),cy=lerp(690,700,z),r=lerp(210,315,z);
    // Exaggeration of the experienced pause; actual timing is separated explicitly in the main scenes.
    const seen=close?35+u:u<.85?34+u*.9:u<1.4?35:35+(u-1.4);
    clock(cx,cy,r,seen,{face:true,mood:close?'smug':u<1?'neutral':'surprised'});
    book(155,1240,235);
    if(!close){const reach=1-E.io(clamp((u-.65)/1.9)),a=ART.hand;fit({x:65+50*(1-reach),y:990+390*(1-reach),w:240,h:390},a.w,a.h,()=>a.draw({sleeve:COL.accent}),'bottom');}
    fillR({x:730,y:1150,w:170,h:130},COL.panel,20);line(750,1150,870,1150,COL.sun,10);
    const g=E.out(clamp((u-.4)/1.2));raw(()=>{emote('what',cx+r*.8,cy-r*.84,g*(1-clamp((u-3.0)/.6)),{size:110});});
  }
  HERO.moment=S=>{ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();room(S.u,S.moment==='close');ctx.restore();};
  function eye(x,y,r,p,t){
    ctx.save();ctx.translate(x,y);
    ctx.fillStyle=COL.ink;ctx.beginPath();ctx.moveTo(-r,0);ctx.quadraticCurveTo(0,-r*.93,r,0);ctx.quadraticCurveTo(0,r*.93,-r,0);ctx.fill();
    const px=lerp(-r*.45,r*.45,p);ctx.fillStyle=COL.accent;ell(px,0,r*.25,r*.33);ctx.fillStyle=COL.bg;ell(px,0,r*.12,r*.2);ctx.fillStyle=COL.ink;ell(px-r*.07,-r*.1,r*.045,r*.055);
    ctx.strokeStyle=COL.accent2;ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(-r,-5);ctx.quadraticCurveTo(0,-r*.93,r,-5);ctx.stroke();ctx.restore();
  }
  function arrowPath(t,y){const q=(t*.5)%1;line(230,y,850,y,COL.dim,4,.6,[12,12]);arrow(240,y,850,y,COL.accent,8);ctx.fillStyle=COL.hot;ell(240+q*610,y,15,15);}
  function cellClock(x,y,w,n,a=1){fade(a,()=>{fillR({x,y,w,h:155},COL.panel,18);clock(x+w/2,y+77,57,n);});}
  HERO.jump=S=>{
    const p=S.t<S.beat(1)?0:S.t<S.beat(2)?1:S.t<S.beat(3)?2:3;
    if(p===0){
      const q=E.io(clamp(((S.u%3.8)-.9)/.18));
      book(220,470,180);clock(820,470,145,35+S.u);eye(540,900,260,q,S.t);
      arrowPath(S.t,1140);label('眼跳：目光快速换位置',540,320,COL.panel,40);label('快速换注视点',540,1260,COL.panel,40);return;
    }
    if(p===1){
      if(ASSETS.clock){media('clock',{x:280,y:270,w:520,h:510},S,{fit:'contain',zoom:[1,1.015]});credit('clock',970,760,{size:21});label('秒针钟 · 实拍',540,290,COL.panel,31);}
      else clock(540,510,190,S.u);
      const q=E.io(clamp(((S.t-S.beat(1))%3.2-1.0)/.22));eye(540,970,245,q,S.t);book(170,1170,110);clock(900,1170,75,35+S.u);
      label('看旁边 → 看秒针',540,810,COL.panel,41);return;
    }
    if(p===2){
      const cycle=(S.t-S.beat(2))%3.4,q=clamp((cycle-.8)/.2),dim=cycle>.75&&cycle<1.1?.18:1;
      eye(540,540,300,E.io(q),S.t);
      const ww=250;cellClock(90,900,ww,34);cellClock(415,900,ww,35,dim);cellClock(740,900,ww,36);
      arrow(155,1160,925,1160,COL.accent,8);
      label('眼跳附近',540,310,COL.panel,45);label('一部分输入被压低',540,1240,COL.panel,43);
      txt('示意：不是眼睛真的闭上了',540,835,{size:32,align:'center',color:COL.dim});return;
    }
    label('钟没有停',540,315,COL.accent,50);
    clock(540,670,250,35+(S.t-S.beat(3)),{face:true,mood:'surprised'});
    timeline(S,1,1);
    label('变长的是主观时长',540,1260,COL.panel,44);
  };
  function timeline(S,back=0,compact=0){
    const x=180,w=720,y=compact?1060:950,h=compact?52:80,gap=compact?110:160;
    label('真实计时',270,y-48,COL.panel,compact?31:38);
    for(let i=0;i<4;i++)fillR({x:x+i*w/4+3,y,w:w/4-6,h},i%2?COL.blue:COL.accent,10);
    for(let i=0;i<5;i++)line(x+i*w/4,y-8,x+i*w/4,y+h+8,COL.ink,3,.9);
    const yy=y+gap;
    if(!compact)label('主观感觉',320,yy-48,COL.panel,38);
    else label('主观感觉',300,yy-30,COL.panel,31);
    const extra=back*100;
    fillR({x:x-extra,y:yy,w:w/4+extra,h},COL.hot,10);
    for(let i=1;i<4;i++)fillR({x:x+i*w/4+3,y:yy,w:w/4-6,h},i%2?COL.blue:COL.accent,10,.7);
    if(back>.05){ctx.save();ctx.setLineDash([10,8]);strokeR({x:x-extra,y:yy,w:extra,h},COL.sun,5,6);ctx.restore();}
    line(x,y-5,x,yy+h+5,COL.sun,4,.9,[10,8]);
    strokeR({x:x+3,y,w:w/4-6,h},COL.hot,4,10);
    if(back>.05){arrow(x+15,yy+h/2,x-extra+10,yy+h/2,COL.sun,6);if(!compact)label('向前多算的一截',300,1240,COL.hot,36);}
    if(!compact)txt('夸张示意 · 非测量',730,1308,{size:30,align:'center',color:COL.ink});
  }
  HERO.edit=S=>{
    const p=S.t<S.beat(1)?0:S.t<S.beat(2)?1:S.t<S.beat(3)?2:3;
    if(p<2){
      label('一种解释',540,315,COL.panel,40);
      clock(725,560,160,35,{face:true,mood:p===0?'surprised':'neutral'});
      // The edit cursor is a metaphor, not a neural recording.
      fillR({x:120,y:420,w:270,h:300},COL.panel,24);txt('剪辑',255,510,{size:44,weight:900,align:'center',color:COL.ink});
      face(255,610,64,p===0?'neutral':'smug',{look:[.7,.3],seed:33});
      arrow(430,590,535,590,COL.accent,9);
      const back=p===0?E.out(S.W(0,'往前',1.0)):1;timeline(S,back,0);
      if(p===1)label('感觉更早开始',540,795,COL.hot,45);
      else label('补在感觉里',540,795,COL.hot,45);
      return;
    }
    if(p===2){
      clock(540,600,230,35+S.u,{face:true,mood:'smug'});
      label('物理时间没被修改',540,315,COL.accent,44);
      timeline(S,1,1);label('具体机制仍在研究',540,1300,COL.panel,39);return;
    }
    clock(540,660,270,35+S.u,{face:true,mood:'happy'});
    label('不是每次都能体验',540,320,COL.panel,43);
    label('动画把错觉放大了',540,1120,COL.hot,44);
    txt('不明显也正常 · 不用反复快速转眼',540,1290,{size:33,align:'center',color:COL.dim});
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/900,b.h/820);
    posterBg('#794FBD','#242A69',{x:cx,y:cy,rays:10});
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);clock(0,0,305,35,{face:true,mood:'surprised',tilt:-.12});
    raw(()=>emote('what',310,-240,1,{size:135}));ctx.restore();
  };
})();
