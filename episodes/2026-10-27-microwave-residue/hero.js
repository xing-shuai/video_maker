'use strict';
// 定性示意：双端短棒只表示极性方向，不是水分子的空间结构；无模拟仪器读数。
(() => {
  const TAU=Math.PI*2;
  const L=(s,x,y,n=36,c=COL.ink)=>txt(s,x,y,{size:n,weight:800,color:c,align:'center',base:'middle'});
  const fade=(a,f)=>{if(a<=.001)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  function oval(x,y,rx,ry,c,lw=0){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);if(lw){ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.stroke();}else{ctx.fillStyle=c;ctx.fill();}}
  function steam(x,y,u,a=1,k=1){fade(a,()=>{for(let i=0;i<3;i++){ctx.beginPath();for(let j=0;j<16;j++){const yy=y-j*8*k,xx=x+(i-1)*67*k+Math.sin(j*.42-u*2+i)*11*k;j?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);}ctx.strokeStyle=rgba(COL.ink,.5);ctx.lineWidth=5*k;ctx.lineCap='round';ctx.stroke();}});}
  function bowl(x,y,k=1,heat=1,u=0){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    oval(0,112,242,23,rgba(COL.ink,.14));
    ctx.beginPath();ctx.moveTo(-270,-10);ctx.quadraticCurveTo(-244,136,-141,149);ctx.lineTo(141,149);ctx.quadraticCurveTo(244,136,270,-10);ctx.closePath();ctx.fillStyle=COL.panel;ctx.fill();ctx.strokeStyle=COL.ink;ctx.lineWidth=5;ctx.stroke();
    oval(0,-9,270,78,COL.ink,5);oval(0,-14,253,62,'#D9C49B');
    // 饭粒、胡萝卜块、青菜：保持同一碗的可辨认外观。
    for(let i=0;i<88;i++){const a=i*2.399,r=Math.sqrt((i+.5)/88);const xx=Math.cos(a)*228*r,yy=-20+Math.sin(a)*48*r;ctx.save();ctx.translate(xx,yy);ctx.rotate(h1(i*5)*2);oval(0,0,7,3.1,'#F5E9D2');ctx.restore();}
    for(let i=0;i<9;i++){const x0=-174+h1(i*7)*335,y0=-45+h1(i*3)*50;fillR({x:x0,y:y0,w:16,h:14},'#D76C31',3);}
    for(let i=0;i<7;i++){ctx.save();ctx.translate(-189+h1(i*11)*375,-43+h1(i*13)*50);ctx.rotate(i*.8);oval(0,0,18,6,'#4D7B48');ctx.restore();}
    line(-188,65,188,65,COL.accent,5,.85);line(-150,125,150,125,COL.dim,3,.6);
    steam(0,-80,u,heat,.9);ctx.restore();
  }
  function oven(x,y,k=1,on=1,ajar=0,opened=0){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    fillR({x:-420,y:-220,w:840,h:470},COL.dim,32);fillR({x:-407,y:-207,w:814,h:443},COL.panel,26);
    strokeR({x:-407,y:-207,w:814,h:443},COL.ink,5,26);
    fillR({x:-373,y:-174,w:594,h:339},mix(COL.bg,COL.sun,on*.25),17);strokeR({x:-373,y:-174,w:594,h:339},COL.ink,7,17);
    // 正面炉门：只平移，不挤压或扭曲门板；门缝用单独轮廓表示。
    if(ajar){line(-363,-168,-363,165,COL.hot,12);line(-353,-168,-353,165,COL.ink,3);}
    fillR({x:244,y:-175,w:133,h:75},COL.bg,10);L(on?'加热':'停止',310,-138,29,on?COL.sun:COL.dim);
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)oval(270+j*36,-20+i*48,9,9,COL.dim);
    strokeR({x:203,y:-102,w:18,h:178},COL.ink,5,9);
    fillR({x:-345,y:236,w:86,h:23},COL.ink,6);fillR({x:259,y:236,w:86,h:23},COL.ink,6);
    line(-342,-145,178,-145,COL.panel,3,.8);
    if(opened>.01){
      // 绕左侧竖直铰链转开的门板的投影；只转刚性平面，不扭曲整帧。
      const a=opened*Math.PI*.56,dx=Math.cos(a)*594,dy=Math.sin(a)*86;
      ctx.beginPath();ctx.moveTo(-373,-174);ctx.lineTo(-373+dx,-174+dy);ctx.lineTo(-373+dx,165+dy);ctx.lineTo(-373,165);ctx.closePath();ctx.fillStyle=mix(COL.bg,COL.dim,.12);ctx.fill();ctx.strokeStyle=COL.ink;ctx.lineWidth=7;ctx.stroke();
      line(-373+dx*.88,-115+dy*.88,-373+dx*.88,99+dy*.88,COL.dim,9);
    }
    ctx.restore();
  }
  function mitt(x,y,k=1){ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    ctx.beginPath();ctx.moveTo(-73,157);ctx.lineTo(-74,9);ctx.quadraticCurveTo(-78,-47,-32,-48);ctx.quadraticCurveTo(12,-50,20,-1);ctx.lineTo(39,-35);ctx.quadraticCurveTo(63,-62,83,-35);ctx.quadraticCurveTo(103,-6,74,28);ctx.lineTo(64,157);ctx.closePath();ctx.fillStyle=COL.accent;ctx.fill();ctx.lineWidth=5;ctx.strokeStyle=COL.ink;ctx.stroke();
    for(let i=0;i<6;i++)line(-58,-11+i*28,62,64+i*18,COL.panel,2,.4);fillR({x:-83,y:133,w:155,h:48},COL.dim,7);ctx.restore();}
  function backdrop(){fillR({x:0,y:240,w:W,h:620},mix(COL.accent2,COL.bg,.6));fillR({x:0,y:860,w:W,h:480},mix(COL.accent,COL.bg,.65));for(let i=0;i<6;i++)line(i*220,240,i*220,860,COL.panel,3,.15);line(0,850,W,850,COL.ink,6,.7);}
  HERO.moment=S=>{
    const close=S.moment==='close',u=close?3+S.u:S.u,off=clamp((u-.65)/.45),out=E.io(clamp((u-1.25)/1.0));
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();backdrop();
    oven(540,738,.98,1-off,0,E.io(clamp((u-.65)/.55)));
    bowl(lerp(448,530,out),lerp(790,1097,out),lerp(.58,1.36,out),1,u);
    mitt(lerp(790,888,out),lerp(1015,1199,out),.9);
    if(!close)fade(clamp((u-.05)/.18)*clamp((4.1-u)/.4),()=>{img('oven',{x:278,y:255,w:524,h:220},{fit:'contain',rad:12});L('微波炉 · 实拍',540,503,31);credit('oven',959,1296,{size:25});});
    ctx.restore();
  };
  function dipole(x,y,angle,hot,u,i){
    const jitter=hot*18;ctx.save();ctx.translate(x+Math.sin(u*5+i)*jitter,y+Math.cos(u*4+i*2)*jitter);ctx.rotate(angle);
    line(-36,0,36,0,COL.ink,8);oval(-36,0,20,20,COL.blue);oval(36,0,20,20,COL.hot);L('−',-36,0,29,COL.on);L('+',36,0,26,COL.on);ctx.restore();
  }
  function electric(S,y,on=1){fade(on,()=>{const flip=Math.sin(S.u*3.2)>0;for(let i=0;i<3;i++){const x=235+i*300;arrow(flip?x-85:x+85,y,flip?x+85:x-85,y,COL.blue,6,1,20);}L('电场方向来回换',540,y-68,35,COL.blue);});}
  HERO.heat=S=>{
    const polar=S.W(1,'两头',.65),warm=S.W(2,'变成热',1.5),stop=S.W(3,'停了',.55),focus=S.W(1,'放大图',1.2);
    L(stop>.5?'停止加热':'加热中',540,320,43);
    oven(540,538,.73,1-stop);bowl(475,575,.43,.3+.7*warm,S.u);
    // 饭粒的局部放大框仍从同一碗连出，不突然换对象。
    line(440,609,260,776,COL.dim,3);line(501,611,820,776,COL.dim,3);
    card({x:100,y:777,w:880,h:435},{bg:mix(COL.bg,COL.sun,.06+.15*warm),border:COL.dim,lw:4,rad:30});
    electric(S,876,1-stop);
    const hot=.15+.85*warm,near=S.W(2,'周围分子',.6);
    // 邻近分子与虚线只示意相互作用，不是刚性连接或真实分子形状。
    fade(near,()=>{for(let i=0;i<4;i++){
      const x=303+i*157+Math.sin(S.u*3+i)*8,y=958+Math.cos(S.u*2+i)*7;
      oval(x,y,17,17,COL.dim);line(x,y+20,x-60,1029,COL.dim,3,.65,[5,8]);line(x,y+20,x+60,1067,COL.dim,3,.65,[5,8]);
    }});
    for(let i=0;i<5;i++){
      const x=225+i*157,y=1033+(i%2)*38;
      // 有场时受驱动摆动；停止后只保留无序热运动，不把分子画成完全静止。
      const driven=Math.sin(S.u*3.2-.45)*1.02,thermal=Math.sin(S.u*2.1+i*2.7)*.75;
      dipole(x,y,lerp(driven,thermal,stop),hot,S.u,i);
    }
    fade(polar,()=>L(near>.5?'周围分子的牵制':'两端电性不同',540,1156,35));
    fade(warm,()=>{L('热',856,689,53,COL.hot);oval(775,678,17,17,COL.hot);});
    fade(stop,()=>{L('微波输入已停',540,863,37,COL.dim);});
    L('取向示意 · 非实物形状',540,1277,29,COL.dim);
  };
  HERO.after=S=>{
    const safety=S.t<S.cues[1].t0,spread=S.W(2,'继续分布',2.2);
    if(safety){
      L('炉门关不严，就停用',540,324,43,COL.hot);oven(540,575,.84,0,1);
      line(170,787,237,720,COL.hot,7);line(170,720,237,787,COL.hot,7);
      bowl(510,1070,1.23,1,S.u);mitt(846,1170,.91);L('端热饭，戴隔热手套',540,1290,35);
    }else{
      L(spread>.05?'静置：让热继续分布':'没有残留微波',540,325,45,spread>.05?COL.ink:COL.blue);
      oven(540,545,.7,0,0);bowl(540,973,1.36,1,S.u);mitt(884,1153,.93);
      if(spread<=.001)L('不因此变成放射性食物',540,1258,36);
      fade(spread,()=>{
        for(let i=0;i<6;i++){const a=i*TAU/6,rr=35+120*spread;arrow(540+Math.cos(a)*35,934+Math.sin(a)*18,540+Math.cos(a)*rr,934+Math.sin(a)*rr*.4,COL.hot,4,.8,12);}
        L('按食品与器具说明静置',540,1244,36);
      });
    }
  };
  HERO.cover=S=>{
    const b=S.box,k=Math.min(b.w/960,b.h/820),cx=b.x+b.w/2,cy=b.y+b.h/2;
    posterBg('#D64B32','#8F263D',{x:cx,y:cy,rays:0});
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);oven(0,-105,.98,0);bowl(-17,172,1.37,1,1.3);mitt(342,280,.83);ctx.restore();
  };
})();
