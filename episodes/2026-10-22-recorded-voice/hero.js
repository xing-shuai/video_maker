'use strict';
// 二维传声路径示意，不建模颅骨空间结构；所有实体只作刚性平移/等比缩放。
(() => {
  const skin='#EDBE9E',hair='#3F3549',shirt='#7965A6';
  const fade=(a,f)=>{if(a<.005)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  const text=(s,x,y,c=COL.ink,size=36)=>txt(s,x,y,{size,weight:800,color:c,align:'center',base:'middle'});
  function path(points,c,w=6,a=1){ctx.save();ctx.globalAlpha*=a;ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.restore();}
  function head(x,y,k,t,puzzled=false,talk=true){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    // 衣领与肩膀，脖子接在下颌下，不以悬浮几何体代替人体。
    ctx.fillStyle=shirt;ctx.beginPath();ctx.moveTo(-235,300);ctx.bezierCurveTo(-220,206,-110,194,-60,172);ctx.lineTo(73,172);ctx.bezierCurveTo(152,187,211,220,225,300);ctx.closePath();ctx.fill();
    fillR({x:-59,y:115,w:128,h:115},skin,32);
    path([[-85,194],[-40,244],[10,217],[58,245],[99,196]],'#B5A6CE',6);
    const g=ctx.createLinearGradient(-140,-130,120,130);g.addColorStop(0,'#F6D4B7');g.addColorStop(1,skin);ctx.fillStyle=g;
    ctx.beginPath();ctx.moveTo(-139,-126);ctx.bezierCurveTo(-142,-236,23,-261,99,-169);ctx.bezierCurveTo(125,-133,112,-90,124,-69);ctx.lineTo(157,-34);ctx.quadraticCurveTo(166,-16,132,-13);ctx.lineTo(130,26);ctx.bezierCurveTo(154,58,126,122,70,139);ctx.bezierCurveTo(5,159,-96,121,-115,57);ctx.bezierCurveTo(-139,-7,-151,-75,-139,-126);ctx.closePath();ctx.fill();
    // 固定发型：侧分刘海、耳前鬓角、后脑轮廓。
    ctx.fillStyle=hair;ctx.beginPath();ctx.moveTo(-136,27);ctx.bezierCurveTo(-195,-44,-178,-175,-102,-219);ctx.bezierCurveTo(-26,-265,97,-220,120,-160);ctx.bezierCurveTo(74,-174,10,-142,-11,-104);ctx.bezierCurveTo(-36,-77,-61,-86,-68,-13);ctx.lineTo(-94,23);ctx.closePath();ctx.fill();
    path([[-139,-144],[-101,-184],[-48,-199]],'#75627A',5);
    // 耳廓外缘、耳甲、耳屏，保留可辨认的人耳结构。
    ctx.fillStyle=skin;ctx.beginPath();ctx.ellipse(-69,3,38,61,-.15,0,Math.PI*2);ctx.fill();
    path([[-80,-29],[-62,-38],[-49,-20],[-54,9],[-73,20],[-67,39]],'#B17E69',5);
    path([[56,-102],[88,-106]],hair,9);
    const blink=Math.sin(t*1.45)>.992;
    if(blink)path([[59,-71],[86,-71]],hair,5);else{ctx.fillStyle=hair;ell(76,-72,7,12);}
    if(puzzled)path([[49,-124],[83,-141]],hair,7);
    const open=talk?(.5+.5*Math.sin(t*10)):0;
    ctx.fillStyle='#A86361';ctx.beginPath();ctx.ellipse(129,38,10+open*3,4+open*12,0,0,Math.PI*2);ctx.fill();
    path([[94,95],[116,91]],'#C08B72',3);ctx.restore();
  }
  function wave(x,y,w,h,t,c,bass=false,p=1){
    ctx.save();ctx.beginPath();ctx.rect(x,y-h-6,w*clamp(p),h*2+12);ctx.clip();
    const pts=[];for(let i=0;i<=120;i++){const q=i/120;const z=Math.sin(q*(bass?13:32)-t*5)*h*.55+Math.sin(q*61-t*3)*h*.18;pts.push([x+q*w,y+z]);}path(pts,c,5);ctx.restore();
  }
  function phone(x,y,k,t,playing=true){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    ctx.save();ctx.shadowColor=rgba(COL.ink,.2);ctx.shadowBlur=18;ctx.shadowOffsetY=12;
    fillR({x:-140,y:-242,w:280,h:484},'#363646',34);ctx.restore();
    fillR({x:-128,y:-228,w:256,h:456},'#F2F2EA',27);
    fillR({x:-44,y:-215,w:88,h:13},'#393848',7);ctx.fillStyle='#777686';ell(63,-209,6,6);
    // 同一个人的头像让“我的录音”可见，而不是换了另一个人。
    ctx.save();ctx.beginPath();ctx.arc(0,-101,67,0,7);ctx.clip();fillR({x:-70,y:-170,w:140,h:140},'#C8C1DD');head(0,-77,.3,t,false,false);ctx.restore();
    fillR({x:-105,y:7,w:210,h:90},'#D9D0EB',19);wave(-84,51,168,24,t,COL.accent,false);
    ctx.fillStyle=COL.accent;if(playing){fillR({x:-17,y:132,w:10,h:38},COL.accent,3);fillR({x:7,y:132,w:10,h:38},COL.accent,3);}else{ctx.beginPath();ctx.moveTo(-13,126);ctx.lineTo(21,150);ctx.lineTo(-13,175);ctx.closePath();ctx.fill();}
    fillR({x:-42,y:208,w:84,h:6},'#A7A4B0',3);line(-146,-110,-146,-50,'#8C8B95',4);line(146,-100,146,-48,'#8C8B95',4);
    ctx.restore();
  }
  function room(){const g=ctx.createLinearGradient(0,240,0,1340);g.addColorStop(0,'#B0A4C6');g.addColorStop(1,'#7A6A91');ctx.fillStyle=g;ctx.fillRect(0,240,W,1100);
    fillR({x:68,y:298,w:222,h:295},'#353D66',12);line(179,300,179,589,'#AFA0B9',9);ctx.fillStyle='#F2DC8B';ell(234,347,24,24);
    fillR({x:0,y:1075,w:1080,h:265},'#B38665');line(0,1075,W,1075,'#D6B393',9);
  }
  HERO.moment=S=>{
    const close=S.moment==='close',play=close?1:E.io(clamp((S.u-.75)/.85)),bob=8*Math.sin(S.u*2);
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();room();
    // 按播放后整部手机抬近耳边，人物同时向手机倾身；只作刚性位移。
    head(310+38*play,648+15*play,1.23,S.t,play>.7,play<.8);
    phone(858-68*play,817-80*play+bob,.93,S.t,play>.7);
    // 手从手机下方托住机身，四指弯曲、拇指只做刚性短平移去按播放。
    ctx.save();ctx.translate(68*(1-play),80*(1-play)+(close?0:-45*Math.sin(clamp((S.u-.6)/1)*Math.PI)));
    ctx.fillStyle=skin;ctx.beginPath();ctx.moveTo(905,1570);ctx.lineTo(830,1100);ctx.bezierCurveTo(809,1082,736,1084,706,1063);ctx.bezierCurveTo(682,1049,677,1028,690,1017);ctx.bezierCurveTo(706,1003,738,1034,760,1029);ctx.lineTo(759,966);ctx.bezierCurveTo(754,942,773,933,783,951);ctx.lineTo(799,1005);ctx.bezierCurveTo(823,997,846,1004,860,1025);ctx.lineTo(1045,1570);ctx.closePath();ctx.fill();
    path([[792,1040],[823,1054],[849,1051]],'#AC7F6A',4);path([[795,1061],[826,1072]],'#AC7F6A',3);ctx.restore();
    fade(play,()=>{for(let i=0;i<3;i++){const r=42+i*32+((S.u*42)%32);ctx.save();ctx.strokeStyle=rgba(COL.accent,.9-i*.16);ctx.lineWidth=8;ctx.beginPath();ctx.arc(670,630,r,2.5,3.8);ctx.stroke();ctx.restore();}});
    if(!close)emote('what',540,410,clamp((S.u-1.3)/.45),{size:85});
    if(!close&&S.u>4.0){img('phone',{x:74,y:1097,w:350,h:220},{fit:'cover',rad:14});text('手机 · 实拍',565,1175,COL.ink,31);credit('phone',962,1305,{size:20});}
    ctx.restore();
  };
  const air=[[628,688],[787,666],[831,473],[720,340],[444,332],[270,427],[254,601],[378,660]];
  const bone=[[566,787],[552,755],[510,719],[471,687],[431,660]];
  function stream(points,c,p,t){
    const n=points.length-1,upto=clamp(p)*n,part=[];
    for(let i=0;i<=Math.floor(upto);i++)part.push(points[Math.min(n,i)]);
    if(upto<n){const j=Math.floor(upto);part.push([lerp(points[j][0],points[j+1][0],upto-j),lerp(points[j][1],points[j+1][1],upto-j)]);}
    path(part,c,7);
    // 固定箭头让单帧也能读出方向，小圆点只负责表示持续传播。
    for(let i=1;i<part.length;i++){
      const a=part[i-1],b=part[i],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
      if(d>30){const x=lerp(a[0],b[0],.7),y=lerp(a[1],b[1],.7);arrow(x-dx/d*14,y-dy/d*14,x,y,c,5,1,15);}
    }
    for(let j=0;j<5;j++){const z=((t*.34+j/5)%1)*n;if(z>upto)continue;const i=Math.min(n-1,Math.floor(z)),q=z-i;ctx.fillStyle=c;ell(lerp(points[i][0],points[i+1][0],q),lerp(points[i][1],points[i+1][1],q),9,9);}
  }
  function diagram(S,a,b){
    head(500,650,1.04,S.t,false,true);
    fade(a,()=>{stream(air,COL.blue,a,S.t);text('空气传声',540,285,COL.blue);});
    fade(b,()=>{
      path(bone,COL.hot,24,.17);stream(bone,COL.hot,b,S.t);
      text('骨传导',245,845,COL.hot);path([[323,832],[507,723]],COL.hot,3);
      text('头部振动',760,515,COL.hot,31);
      const v=5+5*(.5+.5*Math.sin(S.t*9));
      path([[648+v,541],[662+v,566],[665+v,597]],COL.hot,4);
      path([[674+v,532],[689+v,564],[693+v,604]],COL.hot,4);
    });
    // 耳廓到内耳仅是路径示意，不将表面耳廓误标成内耳。
    fade(Math.max(a,b),()=>{path([[378,660],[431,660]],COL.ink,4);ctx.save();ctx.strokeStyle=COL.ink;ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<=60;i++){const z=i/60,r=18*z,ang=z*12.5;const x=431+Math.cos(ang)*r,y=660+Math.sin(ang)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();ctx.restore();text('内耳',780,840);path([[742,820],[431,691]],COL.dim,3);});
  }
  HERO.routes=S=>{
    const a=S.W(0,'空气',1),b=S.W(1,'骨骼',1.2),low=S.W(2,'低频',.6),sum=S.B(3,.5);
    diagram(S,a,b);
    const r={x:95,y:1007,w:890,h:290};card(r,{bg:COL.panel,rad:25});
    text('空气',190,1075,COL.blue,32);wave(282,1075,610,32,S.t,COL.blue,false,a);
    fade(b,()=>{text('骨骼',190,1185,COL.hot,32);wave(282,1185,610,32+low*15,S.t,COL.hot,true,b);});
    fade(sum,()=>{text('两路合起来听',540,1260,COL.accent,34);});
    fade(low*(1-sum),()=>{text('低频更突出',540,1260,COL.hot,34);});
  };
  HERO.playback=S=>{
    const playing=S.B(1,.75),limit=S.B(2,.7),p=(S.u*.25)%1;
    head(300,590,.79,S.t,false,!playing);
    phone(784,615,.77,S.t,playing>.5);
    text(playing>.5?'手机 → 空气 → 耳朵':'嘴 → 空气 → 麦克风',550,314,COL.blue,37);
    fade(1-playing,()=>{
      stream([[424,613],[530,668],[667,816],[784,797]],COL.blue,1,S.t);
      ctx.fillStyle=COL.blue;ell(784,797,8,8);
      text('不记录头部振动',350,942,COL.hot,33);
    });
    fade(playing,()=>{
      text('回放主要经空气传来',540,942,COL.blue,36);
      stream([[784,438],[680,370],[446,370],[270,425],[245,540],[245,592]],COL.blue,playing,S.t);
    });
    const r={x:98,y:1010,w:884,h:282};card(r,{bg:COL.panel,rad:25});
    text('说话时',230,1072,COL.ink,32);wave(380,1072,510,30,S.t,COL.blue,false);
    wave(380,1072,510,40,S.t,COL.hot,true);
    fade(playing,()=>{text('听回放',230,1170,COL.ink,32);wave(380,1170,510,30,S.t,COL.blue,false);});
    fade(limit,()=>{text('设备也会改变音色',540,1253,COL.accent,34);});
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/940,b.h/810);
    posterBg('#FFC774','#8147AD',{x:cx,y:cy,rays:0});ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    // 主角是一部播放自己语音的手机，头像与表情在缩略图里仍可认。
    phone(105,10,1.42,1,true);head(-260,33,.64,2,true,false);
    ctx.restore();
  };
})();
