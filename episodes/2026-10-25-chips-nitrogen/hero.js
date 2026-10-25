'use strict';
// 定性包装示意：粒子数量、空隙比例、受力程度均不是品牌实测。
(() => {
  const RED='#E44939', DEEP='#9D242A', GOLD='#E9AD36', LIGHT='#FFE3A0', FOIL='#C8CDD5', SKIN='#E2AA85';
  const fade=(a,fn)=>{if(a<=.001)return;ctx.save();ctx.globalAlpha*=clamp(a);fn();ctx.restore();};
  const label=(s,x,y,size=34,c=COL.ink)=>txt(s,x,y,{size,weight:800,color:c,align:'center',base:'middle'});
  function chip(x,y,k=1,angle=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(k,k);
    const path=()=>{ctx.beginPath();ctx.moveTo(-86,-12);ctx.bezierCurveTo(-79,-69,-20,-83,39,-55);ctx.bezierCurveTo(96,-32,104,17,66,53);ctx.bezierCurveTo(20,90,-53,62,-80,27);ctx.bezierCurveTo(-94,13,-92,-2,-86,-12);ctx.closePath();};
    ctx.shadowColor='rgba(100,55,15,.24)';ctx.shadowBlur=12;ctx.shadowOffsetY=6;
    const g=ctx.createLinearGradient(-40,-65,50,65);g.addColorStop(0,LIGHT);g.addColorStop(.5,'#F7CC6A');g.addColorStop(1,GOLD);ctx.fillStyle=g;path();ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;
    ctx.strokeStyle='#A46B24';ctx.lineWidth=3;ctx.stroke();ctx.save();path();ctx.clip();
    for(let i=-7;i<8;i++){line(-95,i*15,100,i*15-30,'#BB822B',2,.42);line(-95,i*15+4,100,i*15-26,'#FFF0B3',2,.65);}
    for(let i=0;i<18;i++){ctx.fillStyle=rgba('#A16F2C',.32);ell(-65+h1(i*2.3)*130,-49+h1(i*3.7)*100,2.8,2.1);}ctx.restore();ctx.restore();
  }
  function bagPath(dy=0){ctx.beginPath();ctx.moveTo(-213,-285+dy);ctx.lineTo(213,-285+dy);ctx.lineTo(246,-206+dy*.8);ctx.bezierCurveTo(262,-40,259,147,229,281);ctx.lineTo(201,305);ctx.lineTo(-201,305);ctx.lineTo(-229,281);ctx.bezierCurveTo(-259,147,-262,-40,-246,-206+dy*.8);ctx.closePath();}
  function contents(){for(let j=0;j<9;j++)chip(-121+(j%3)*118,83+Math.floor(j/3)*46,.68,(j%4-1.5)*.38);}
  // 揭开正面显示内部；缓冲段只按真实外力压低柔性袋顶，不拉伸薯片或整帧。
  function bag(x,y,k=1,open=1,cutaway=false,compression=0){
    const dy=76*compression;
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    ctx.shadowColor=rgba(COL.ink,.2);ctx.shadowBlur=22;ctx.shadowOffsetY=13;
    const g=ctx.createLinearGradient(-240,0,245,0);g.addColorStop(0,DEEP);g.addColorStop(.22,RED);g.addColorStop(.65,'#F06A4D');g.addColorStop(1,DEEP);ctx.fillStyle=g;bagPath(dy);ctx.fill();ctx.shadowBlur=0;ctx.shadowOffsetY=0;
    ctx.strokeStyle='#77252C';ctx.lineWidth=5;ctx.stroke();
    // 压边和封口；直线始终保持直线。
    for(let i=0;i<5;i++)line(-185,275+i*5,185,275+i*5,'#A32C2B',2,.65);
    line(-221,-180+dy*.7,-215,242,'#FF9570',4,.55);line(223,-179+dy*.7,215,240,'#872929',4,.6);
    const front=(inside,fn)=>{ctx.save();ctx.beginPath();ctx.rect(-270,inside?-310:-310+610*open,540,inside?610*open:610*(1-open));ctx.clip();fn();ctx.restore();};
    if(open>.001){front(true,()=>{
      ctx.save();bagPath(dy);ctx.clip();
      const inner=ctx.createLinearGradient(0,-265+dy,0,171);inner.addColorStop(0,'#363641');inner.addColorStop(.64,'#62616B');inner.addColorStop(1,'#A5A4AB');
      ctx.fillStyle=inner;ctx.beginPath();ctx.moveTo(-202,-249+dy);ctx.bezierCurveTo(-232,-200+dy,-224,58,-181,154);ctx.quadraticCurveTo(0,229,181,154);ctx.bezierCurveTo(224,58,232,-200+dy,202,-249+dy);ctx.quadraticCurveTo(0,-311+dy,-202,-249+dy);ctx.closePath();ctx.fill();
      line(-186,-217+dy,-165,131,FOIL,8,.5);line(186,-217+dy,165,131,FOIL,8,.4);
      contents();ctx.restore();
      ctx.strokeStyle=FOIL;ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(-204,-247+dy);ctx.quadraticCurveTo(0,-315+dy,204,-247+dy);ctx.stroke();
      ctx.strokeStyle='#F1F2F4';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-184,-247+dy);ctx.quadraticCurveTo(0,-293+dy,184,-247+dy);ctx.stroke();
      if(cutaway){ctx.save();ctx.setLineDash([12,8]);strokeR({x:-205,y:-255+dy,w:410,h:427-dy},COL.accent2,3,45,.9);ctx.restore();}
    });}
    front(false,()=>{fillR({x:-207,y:-282,w:414,h:35},'#B83330',2);for(let i=0;i<4;i++)line(-199,-276+i*7,199,-276+i*7,'#F07456',2);chip(0,50,1.3,-.18);});
    fillR({x:-154,y:195,w:308,h:61},'#FFD95D',12);label('薯片',0,226,44,'#8B2826');
    ctx.restore();
  }
  function pinch(x,y,k,side=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k*side,k);ctx.fillStyle=SKIN;
    ctx.beginPath();ctx.moveTo(-145,139);ctx.lineTo(-80,56);ctx.bezierCurveTo(-61,32,-45,26,-20,29);ctx.lineTo(36,42);ctx.bezierCurveTo(65,48,63,73,43,76);ctx.lineTo(-6,73);ctx.bezierCurveTo(12,87,23,104,13,118);ctx.bezierCurveTo(2,135,-15,123,-39,109);ctx.lineTo(-83,178);ctx.closePath();ctx.fill();ctx.strokeStyle='#AD755A';ctx.lineWidth=3;ctx.stroke();line(-43,66,0,72,'#B47D61',3);
    fillR({x:-172,y:131,w:108,h:98},COL.accent2,12);line(-160,145,-85,174,rgba(COL.ink,.2),3);ctx.restore();
  }
  function room(){
    fillR({x:0,y:235,w:W,h:1105},mix(COL.accent,COL.bg,.65));
    fillR({x:0,y:730,w:1080,h:380},mix(COL.accent2,COL.bg,.64),60);
    for(let i=0;i<3;i++)strokeR({x:64+i*330,y:778,w:292,h:233},rgba(COL.ink,.14),4,34);
    fillR({x:0,y:1109,w:1080,h:231},'#B98056');line(0,1120,1080,1120,'#E3AF7A',9);
    ctx.fillStyle='rgba(80,40,20,.18)';ell(540,1224,318,45);
  }
  HERO.moment=S=>{
    const close=S.moment==='close',u=S.u,p=close?1:E.io(clamp((u-.65)/1.45));
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();room();
    bag(540,810,1.38,p);
    // 封口条被右手拉走，手指和条带只作刚体位移、旋转。
    fade(1-clamp((u-2.6)/.4),()=>{if(close)return;ctx.save();ctx.translate(540+p*260,418-p*80);ctx.rotate(p*.24);fillR({x:-283,y:-18,w:566,h:39},'#C03D32',3);for(let i=0;i<3;i++)line(-270,-12+i*10,270,-12+i*10,'#F89971',2);ctx.restore();pinch(212-p*52,411,1.14,1);pinch(867+p*52,411-p*60,1.14,-1);});
    if(close){pinch(210,1063,1.13,1);pinch(877,1063,1.13,-1);}
    // 实拍在第一次点名薯片时出现，作为物品辨认，不作为品牌实测。
    if(!close&&u>2.25&&u<6.0)fade(clamp((u-2.25)/.25)*clamp((6-u)/.25),()=>{
      card({x:605,y:296,w:345,h:321},{bg:COL.panel,border:COL.ink,lw:3,rad:20});img('chips',{x:620,y:309,w:315,h:210},{fit:'contain',rad:12});pill('薯片 · 实拍',777,556,{size:30,align:'center',bg:COL.accent2,color:COL.ink,h:48});credit('chips',946,1310,{size:25});
    });ctx.restore();
  };
  function gas(x,y,c,k=1){ctx.save();ctx.globalAlpha*=.58;ctx.fillStyle=c;ell(x-7*k,y,8*k,8*k);ell(x+7*k,y,8*k,8*k);ctx.restore();}
  function legend(x,y){gas(x,y,RED,1.2);label('氧气',x+68,y,30);gas(x+192,y,COL.blue,1.2);label('氮气',x+260,y,30);}
  function oil(x,y,k=1,changed=0){ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.fillStyle=mix(GOLD,'#B09062',changed);ctx.beginPath();ctx.moveTo(0,-47);ctx.bezierCurveTo(-17,-20,-44,7,-35,29);ctx.bezierCurveTo(-24,62,30,62,36,28);ctx.bezierCurveTo(42,6,18,-22,0,-47);ctx.closePath();ctx.fill();ctx.strokeStyle='#8C6629';ctx.lineWidth=2;ctx.stroke();line(-18,8,-22,27,LIGHT,5,.7);ctx.restore();}
  function oxidation(x,y,S,less=0){
    card({x:x-208,y:y-143,w:416,h:280},{bg:COL.panel,border:COL.line,lw:3,rad:26});
    chip(x-79,y+26,.78,-.12);oil(x+42,y+22,.9);
    // 箭头、气味碎片均为定性过程符号，不伪造可见颜色或反应速率。
    // 同样的油脂：左侧更多氧气接触，右侧少氧但反应不为零；不是氮气挡住氧气。
    const n=less>.5?1:5;
    for(let i=0;i<n;i++){const a=(S.u*(less>.5?.10:.26)+i/n)%1;gas(lerp(x+171,x+57,a),y-48+(i%3)*18,RED,.95);}
    arrow(x+147,y-21,x+75,y+9,RED,4,less>.5?.28:.8,12);
    for(let i=0;i<(less>.5?1:3);i++){const f=(S.u*(less>.5?.09:.28)+i*.29)%1;ctx.save();ctx.globalAlpha*=Math.sin(f*Math.PI)*(less>.5?.25:.85);ctx.strokeStyle=COL.hot;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x+95+i*23,y+45-f*56);ctx.bezierCurveTo(x+117+i*23,y+24-f*56,x+77+i*23,y+3-f*56,x+104+i*23,y-16-f*56);ctx.stroke();ctx.restore();}
    label(less>.5?'氧气较少':'氧气较多',x,y-107,31,less>.5?COL.blue:COL.hot);
    label(less>.5?'氧化较慢':'氧化较快',x,y+105,30,less>.5?COL.blue:COL.hot);
  }
  HERO.flush=S=>{
    const inflow=S.W(0,'氮气',1.0),sealed=S.W(0,'密封',.6),reaction=S.B(1,.6),low=S.W(2,'氧气少了',1.0),stop=S.W(3,'别吃了',.45);
    bag(540,610,.91,1,true);legend(355,290);
    // 同一个袋口先换气，再封住；封口后不再画外界气流进出。
    fade(1-sealed,()=>{fillR({x:241,y:332,w:44,h:157},COL.blue,9);fillR({x:241,y:459,w:128,h:34},COL.blue,8);});
    fade(inflow,()=>{for(let i=0;i<15;i++){const f=(S.u*.29+i*.13)%1;const xx=lerp(311,540+(h1(i+71)-.5)*310,f),yy=lerp(477,644+(h1(i+17)-.5)*210,f);gas(lerp(xx,415+h1(i+14)*243+Math.sin(S.u+i)*9,sealed),lerp(yy,431+h1(i+26)*239+Math.cos(S.u+i)*9,sealed),COL.blue,.9);}});
    for(let i=0;i<7;i++){const a=clamp(inflow*1.3-h1(i+81)*.3);const xx=427+h1(i+43)*229, yy=431+h1(i+25)*239;if(i===0)gas(xx+Math.sin(S.u)*12,yy+Math.cos(S.u)*12,RED,.7);else fade(1-sealed,()=>gas(lerp(xx,755+i*21,a),lerp(yy,337-i*7,a),RED,.9));}
    fade(sealed,()=>fillR({x:350,y:351,w:380,h:20},FOIL,3));
    fade(low,()=>{pill('少氧环境',540,833,{size:34,bg:COL.blue,color:COL.on,align:'center',h:57});});
    fade(1-reaction,()=>{fade(1-sealed,()=>{label('空气被排出',841,410,31,COL.hot);arrow(766,459,895,387,RED,4,inflow,13);});label('同一袋的剖面示意',540,966,32);chip(348,1128,1.08,-.17);chip(565,1152,.92,.2);chip(763,1104,.95,-.15);});
    fade(reaction*(1-stop),()=>{line(456,816,344,918,COL.dim,3,.6,[7,7]);label('油脂 · 放大示意',540,914,31);const split=E.io(S.B(2,.7));oxidation(lerp(540,308,split),1118,S,0);fade(split,()=>oxidation(776,1118,S,1));});
    fade(stop,()=>{fillR({x:182,y:1001,w:716,h:215},COL.panel,23);chip(346,1107,1.0);ctx.save();ctx.strokeStyle=COL.hot;ctx.lineWidth=10;ctx.beginPath();ctx.arc(346,1104,97,0,Math.PI*2);ctx.stroke();line(280,1038,413,1171,COL.hot,10);ctx.restore();label('有油哈味',650,1067,42);label('就别吃了',650,1136,42,COL.hot);});
    label('定性示意 · 非品牌实测',540,1292,27,COL.dim);
  };
  function box(x,y,k,amount=0){ctx.save();ctx.translate(x,y);ctx.scale(k,k);fillR({x:-232,y:-89,w:464,h:178},'#BC8751',12);strokeR({x:-232,y:-89,w:464,h:178},'#705332',4,12);line(0,-88,0,88,'#F5D39A',44);line(-200,-64,200,-64,'#DDB786',4);arrow(-164,41,-164,-30,'#705332',5,1,14);arrow(166,41,166,-30,'#705332',5,1,14);ctx.restore();}
  HERO.cushion=S=>{
    const press=S.W(0,'缓冲',.8),limit=S.B(1,.6),quantity=S.B(2,.8);
    // 纸箱接触封好的袋顶，再压低气体空间；移开后袋顶回弹，薯片不随袋体拉伸。
    const contact=E.io(S.W(0,'运输',1.0)),q=E.io(S.W(0,'挤压',.9))*(1-E.io(S.W(0,'压碎',1.3))),sealY=484+76*1.03*q;
    bag(540,781,1.03,1,true,q);fillR({x:324,y:sealY,w:432,h:22},FOIL,3);box(540,lerp(334,408.35,contact)+76*1.03*q,.85);
    for(let i=0;i<13;i++){const xx=371+h1(i+61)*336+Math.sin(S.u*2+i)*12, yy=lerp(550,796,h1(i+23));gas(xx,yy+(796-yy)*q*.36+Math.cos(S.u*2+i)*10,COL.blue,.9);}
    fade(press,()=>{for(const xx of [386,465,615,694])arrow(xx,sealY+109,xx,sealY+36,COL.blue,6,.86,16);pill('气体空间缓冲',540,281,{size:36,bg:COL.accent2,color:COL.ink,align:'center',h:60});});
    fade(1-quantity,()=>{chip(355,1191,.7,-.15);chip(532,1180,.85,.15);chip(720,1195,.7,-.1);});
    fade(limit*(1-quantity),()=>{pill('减少破碎 ≠ 保证不碎',540,1152,{size:34,bg:COL.panel,color:COL.ink,align:'center',h:60});});
    fade(quantity,()=>{
      card({x:148,y:1114,w:784,h:122},{bg:COL.panel,border:COL.ink,lw:4,rad:20});
      label('净含量',325,1176,47,COL.accent);line(489,1140,489,1210,COL.line,3);label('看克数，不看鼓度',698,1176,32);
      // 两个相同份量的堆叠，周围空间不同；不用无来源克数。
      strokeR({x:113,y:438,w:145,h:300},COL.dim,3,16,.7);strokeR({x:835,y:497,w:145,h:241},COL.dim,3,16,.7);
      for(let j=0;j<3;j++){chip(185,625+j*33,.48,j*.2);chip(906,625+j*33,.48,j*.2);}
      label('示意',185,775,25,COL.dim);label('示意',906,775,25,COL.dim);
    });label('缓冲有用，不等于包装越大越好',540,1294,29,COL.dim);
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/860,b.h/800);
    posterBg('#2064C5','#12346C',{x:cx,y:cy,rays:0});ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    ctx.save();ctx.rotate(-.09);bag(0,5,1.19,1);ctx.restore();
    pinch(-283,-289,.92,1);pinch(306,-285,.92,-1);
    ctx.save();ctx.translate(230,-346);ctx.rotate(.14);fillR({x:-177,y:-16,w:354,h:32},RED,3);line(-161,-5,161,-5,'#F99170',3);ctx.restore();
    ctx.restore();
  };
})();
