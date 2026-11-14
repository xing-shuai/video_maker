'use strict';
// Linear explanation. Only the book, the eyes and the same clock are used.
(() => {
  const TAU=Math.PI*2;
  const fade=(a,fn)=>{if(a<=.005)return;ctx.save();ctx.globalAlpha*=clamp(a);fn();ctx.restore();};
  const raw=fn=>{const old=G.art;G.art=false;try{fn();}finally{G.art=old;}};
  const label=(s,x,y,bg=COL.panel,size=38)=>pill(s,x,y,{align:'center',size,bg,color:bg===COL.accent||bg===COL.sun?COL.on:COL.ink,h:size*1.85});
  function clock(x,y,r,time=35,o={}){
    ctx.save();ctx.translate(x,y);ctx.rotate(o.tilt||0);
    ctx.fillStyle=COL.blue;ell(0,0,r*1.055,r*1.055);ctx.fillStyle=COL.panel;ell(0,0,r,r);
    for(let i=0;i<60;i++){const a=i/60*TAU-Math.PI/2,big=i%5===0;line(Math.cos(a)*r*(big?.83:.92),Math.sin(a)*r*(big?.83:.92),Math.cos(a)*r*.96,Math.sin(a)*r*.96,COL.ink,big?Math.max(4,r*.022):Math.max(2,r*.009),.9);}
    if(o.numbers!==false)for(const [n,a]of[[12,-Math.PI/2],[3,0],[6,Math.PI/2],[9,Math.PI]])txt(n,Math.cos(a)*r*.68,Math.sin(a)*r*.68+r*.06,{size:r*.17,fam:F.disp,weight:800,color:COL.ink,align:'center'});
    line(0,0,-r*.35,-r*.25,COL.ink,Math.max(6,r*.047));line(0,0,r*.4,-r*.23,COL.ink,Math.max(4,r*.033));
    const a=Math.floor(time)/60*TAU-Math.PI/2;
    line(-Math.cos(a)*r*.14,-Math.sin(a)*r*.14,Math.cos(a)*r*.79,Math.sin(a)*r*.79,COL.hot,Math.max(4,r*.022));
    ctx.fillStyle=COL.hot;ell(0,0,r*.045,r*.045);
    if(o.face)raw(()=>face(0,r*.4,Math.max(50,r*.25),o.mood||'neutral',{seed:19,look:[0,-.2]}));
    ctx.restore();
  }
  function book(x,y,w=190){fillR({x:x-w/2,y:y-110,w,h:220},COL.accent2,14);line(x-w*.32,y-100,x-w*.32,y+100,COL.on,7);for(let i=0;i<3;i++)line(x-w*.18,y-25+i*30,x+w*.3,y-25+i*30,COL.on,6,.7);}
  function eye(x,y,r,p){
    ctx.save();ctx.translate(x,y);ctx.fillStyle=COL.ink;ctx.beginPath();ctx.moveTo(-r,0);ctx.quadraticCurveTo(0,-r*.94,r,0);ctx.quadraticCurveTo(0,r*.94,-r,0);ctx.fill();
    const xx=lerp(-r*.44,r*.44,p);ctx.fillStyle=COL.accent;ell(xx,0,r*.25,r*.33);ctx.fillStyle=COL.bg;ell(xx,0,r*.12,r*.2);ctx.fillStyle=COL.ink;ell(xx-r*.07,-r*.1,r*.05,r*.06);
    ctx.strokeStyle=COL.accent2;ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(-r,-4);ctx.quadraticCurveTo(0,-r*.94,r,-4);ctx.stroke();ctx.restore();
  }
  HERO.moment=S=>{
    const close=S.moment==='close',u=S.u,z=close?1:E.io(clamp(u/2.0));
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();
    raw(()=>{fillR({x:0,y:240,w:W,h:1100},COL.blue,0,.2);fillR({x:0,y:1160,w:W,h:180},COL.accent2,0,.18);});
    book(190,1230,260);
    if(!close){const k=1-E.io(clamp((u-.5)/1.8)),a=ART.hand;fit({x:90,y:970+400*(1-k),w:240,h:390},a.w,a.h,()=>a.draw({sleeve:COL.accent}),'bottom');}
    const seen=close?35+u:u<.85?34+u*.9:u<1.4?35:35+(u-1.4);
    clock(lerp(650,560,z),lerp(650,710,z),lerp(230,315,z),seen,{face:true,mood:close?'neutral':'surprised'});
    if(!close)raw(()=>emote('what',870,425,E.out(clamp((u-.5)/.4)),{size:100}));
    ctx.restore();
  };
  function arrowGaze(p,y=900){const x=lerp(250,820,p);line(250,y,820,y,COL.dim,4,.4,[12,10]);ctx.fillStyle=COL.hot;ell(x,y,14,14);}
  HERO.look=S=>{
    const p=S.t<S.beat(1)?0:S.t<S.beat(2)?1:2;
    if(p===0){
      book(260,585,235);
      if(ASSETS.clock){media('clock',{x:650,y:345,w:300,h:430},S,{fit:'contain',zoom:[1,1.01]});credit('clock',985,807,{size:20});}
      else clock(800,570,160,35+S.u);
      label('看书',260,815,COL.panel,45);label('挂钟 · 实拍',800,850,COL.panel,37);
      const q=E.io(S.W(0,'移到',.3));eye(540,1100,225,q);arrowGaze(q,960);
      label('目光换了位置',540,310,COL.panel,43);return;
    }
    if(p===1){
      const q=E.io(clamp(((S.u%3.1)-1)/.18));
      book(210,470,145);clock(860,470,110,35+S.u,{numbers:false});
      eye(540,850,315,q);arrowGaze(q,1120);
      label('眼跳：快速换注视点',540,310,COL.panel,42);label('眼睛没闭上',540,1250,COL.panel,45);return;
    }
    label('眼跳附近，部分输入减弱',540,315,COL.panel,40);
    const xs=[100,420,740];
    xs.forEach(x=>raw(()=>fillR({x,y:540,w:240,h:345},COL.panel,22,.55)));
    ctx.save();ctx.translate(220,720);ctx.scale(.6,.6);book(0,0,190);ctx.restore();
    raw(()=>{ctx.save();ctx.beginPath();ctx.rect(420,540,240,345);ctx.clip();ctx.filter='blur(12px)';for(let i=0;i<4;i++){ctx.globalAlpha=.23;book(465+i*36,690+i*8,120);clock(570+i*20,740,65,35,{numbers:false});}ctx.restore();});
    clock(860,715,100,35+S.u,{numbers:false});
    ['看书','转眼时','看见钟'].forEach((s,i)=>label(s,xs[i]+120,935,COL.panel,35));
    const q=E.io(clamp(((S.u%3.3)-1)/.18));eye(540,1150,205,q);
    txt('示意：中间的拖影不明显',540,1310,{size:33,color:COL.ink,align:'center'});
  };
  function tile(x,y,kind,o={}){
    raw(()=>fillR({x,y,w:245,h:225},COL.panel,20));
    if(kind==='book'){ctx.save();ctx.translate(x+122,y+112);ctx.scale(.64,.64);book(0,0,190);ctx.restore();}
    if(kind==='turn'){eye(x+122,y+112,90,.5);}
    if(kind==='clock')clock(x+122,y+112,86,35,{numbers:false});
  }
  HERO.feeling=S=>{
    const p=S.t<S.beat(1)?0:S.t<S.beat(2)?1:2;
    if(p===0){
      label('一种解释',540,300,COL.panel,40);
      label('实际经过',225,390,COL.panel,38);
      const xs=[95,420,745];xs.forEach((x,i)=>tile(x,455,['book','turn','clock'][i]));
      ['看书','转眼','看见钟'].forEach((s,i)=>label(s,xs[i]+122,735,COL.panel,34));
      label('感觉像是',225,855,COL.panel,38);
      tile(xs[0],925,'book');tile(xs[2],925,'clock');
      const q=E.out(S.W(0,'往前',.55));tile(xs[1],925,'turn');fade(q,()=>tile(xs[1],925,'clock'));
      if(q>.05){arrow(832,1190,550,1190,COL.hot,7,q);label('感觉这时就看见了钟',540,1260,COL.hot,38);}
      return;
    }
    if(p===1){
      const u=S.t-S.beat(1),seen=u<1.4?35:35+(u-1.4);
      label('你觉得：已经看了一会儿',540,315,COL.panel,40);
      clock(540,760,300,seen,{face:true,mood:'surprised'});
      const q=E.out(S.W(1,'特别长',.7));
      label('第一下，好像停得更久',540,1180,COL.hot,43);
      txt('感觉夸张示意 · 非计时测量',540,1310,{size:33,color:COL.ink,align:'center'});
      return;
    }
    label('钟照常走',540,315,COL.accent,48);
    clock(540,710,300,35+(S.t-S.beat(2)),{face:true,mood:'neutral'});
    label('是你觉得它停得久',540,1150,COL.panel,43);
    label('时间停滞错觉',540,1270,COL.panel,36);
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/900,b.h/820);
    posterBg('#794FBD','#242A69',{x:cx,y:cy,rays:10});ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    clock(0,0,305,35,{face:true,mood:'surprised',tilt:-.12});raw(()=>emote('what',310,-240,1,{size:135}));ctx.restore();
  };
})();
