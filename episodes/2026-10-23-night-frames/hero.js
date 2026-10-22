'use strict';
// 多帧图像处理的二维示意；噪声由固定种子生成，不作实测数据宣称。
(() => {
  const skin='#E8B796', petal='#E690AC', leaf='#4D8A67';
  const fade=(a,f)=>{if(a<.005)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  const label=(s,x,y,c=COL.ink,size=36)=>txt(s,x,y,{size,weight:800,color:c,align:'center',base:'middle'});
  function path(p,c,w=5){ctx.save();ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.restore();}
  function flower(x,y,k,move=0){
    ctx.save();ctx.translate(x+move,y);ctx.scale(k,k);
    path([[0,5],[-5,80],[0,188]],leaf,14);
    ctx.fillStyle=leaf;ctx.beginPath();ctx.moveTo(-3,122);ctx.bezierCurveTo(-80,112,-91,64,-91,64);ctx.bezierCurveTo(-36,62,-4,91,-3,122);ctx.fill();
    ctx.beginPath();ctx.moveTo(0,150);ctx.bezierCurveTo(77,138,92,89,92,89);ctx.bezierCurveTo(45,83,13,112,0,150);ctx.fill();
    for(let i=0;i<8;i++){ctx.save();ctx.rotate(i*Math.PI/4);const g=ctx.createLinearGradient(0,-118,0,-24);g.addColorStop(0,'#F9C0D1');g.addColorStop(1,petal);ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,-67,32,62,0,0,Math.PI*2);ctx.fill();path([[0,-111],[0,-34]],'#C76B8C',2);ctx.restore();}
    const g=ctx.createRadialGradient(-9,-12,3,0,0,34);g.addColorStop(0,'#FFE09B');g.addColorStop(1,'#BF7B32');ctx.fillStyle=g;ell(0,0,33,33);
    for(let i=0;i<19;i++){const a=i*2.4,r=5+Math.sqrt(i)*5;ctx.fillStyle='#BD753B';ell(Math.cos(a)*r,Math.sin(a)*r,2,2);}ctx.restore();
  }
  function garden(r,{noise=.2,seed=1,offset=0,move=0,bright=1}={}){
    ctx.save();ctx.beginPath();ctx.rect(r.x,r.y,r.w,r.h);ctx.clip();
    const g=ctx.createLinearGradient(0,r.y,0,r.y+r.h);g.addColorStop(0,'#172E44');g.addColorStop(1,'#304D50');ctx.fillStyle=g;ctx.fillRect(r.x,r.y,r.w,r.h);
    const k=Math.min(r.w/700,r.h/440),cx=r.x+r.w/2,cy=r.y+r.h*.42;
    for(let i=0;i<6;i++){ctx.fillStyle=rgba('#FFE3A0',.2);ell(r.x+r.w*(i+.4)/6,r.y+r.h*.17+(i%2)*12,r.w*.018,r.w*.018);}
    // 场景和相机偏移只做刚性平移；花朵比例始终不变。
    ctx.save();ctx.translate(offset,offset*.35);flower(cx,cy,k,move*k);ctx.restore();
    // 花坛底沿使用一条细边和土面纹理，避免被误认成相机界面的白条。
    path([[r.x,r.y+r.h*.94],[r.x+r.w,r.y+r.h*.94]],'#80694E',Math.max(3,r.h*.018));
    if(bright<1){ctx.fillStyle=rgba('#0A1827',1-bright);ctx.fillRect(r.x,r.y,r.w,r.h);}
    if(noise>.001){ctx.save();ctx.globalAlpha*=.5;for(let j=0;j<44;j++)for(let i=0;i<70;i++){const n=h1(i*71+j*137+seed*503),v=h1(i*19+j*139+seed*283);ctx.fillStyle=rgba(n>.5?'#F6E0D0':'#090D20',Math.abs(n-.5)*noise*1.7);const w=r.w/70,h=r.h/44;ctx.fillRect(r.x+i*w,r.y+j*h,w*.8,h*.8);}ctx.restore();}
    ctx.restore();
  }
  function phone(x,y,k,u,clean=0,progress=0){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    const g=ctx.createLinearGradient(-280,0,280,0);g.addColorStop(0,'#333C49');g.addColorStop(.3,'#717B84');g.addColorStop(.5,'#252F3C');g.addColorStop(1,'#182331');ctx.fillStyle=g;rr({x:-280,y:-500,w:560,h:1000},54);ctx.fill();
    const r={x:-260,y:-472,w:520,h:944};ctx.save();rr(r,40);ctx.clip();
    const sg=ctx.createLinearGradient(0,-470,0,470);sg.addColorStop(0,'#142D45');sg.addColorStop(1,'#193743');ctx.fillStyle=sg;ctx.fillRect(r.x,r.y,r.w,r.h);
    const vr={x:-246,y:-380,w:492,h:642};garden(vr,{noise:.85,seed:2,bright:.55});
    if(clean>0){ctx.save();ctx.beginPath();ctx.rect(vr.x+vr.w*(1-clean),vr.y,vr.w*clean,vr.h);ctx.clip();garden(vr,{noise:.06,bright:1});ctx.restore();}
    const flash=clamp(1-Math.abs(u-1.15)/.12);fade(flash,()=>{fillR(vr,'#D5E4E5',0,.35);});
    line(-260,-398,260,-398,'#A9B4B9',2);line(-260,285,260,285,'#A9B4B9',2);
    // 非品牌化相机界面：月亮、快门、进度环，不编造具体倒数。
    ctx.save();ctx.strokeStyle='#F5D084';ctx.lineWidth=7;ctx.beginPath();ctx.arc(-195,-429,17,.5,5.6);ctx.stroke();ctx.restore();
    fillR({x:-50,y:-450,w:100,h:15},'#111B28',8);ctx.fillStyle='#1B2734';ell(80,-442,8,8);
    ctx.fillStyle='#E4E7E2';ell(0,373,53,53);ctx.strokeStyle='#E4E7E2';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,373,66,0,Math.PI*2);ctx.stroke();
    if(progress>0){ctx.strokeStyle='#EFB76C';ctx.lineWidth=10;ctx.beginPath();ctx.arc(0,373,66,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(.02,progress));ctx.stroke();}
    fillR({x:-200,y:343,w:61,h:61},'#4E6969',10);flower(-170,365,.14);path([[154,352],[184,352],[184,390],[154,390],[154,352]],'#D4DCE0',5);
    fillR({x:-70,y:442,w:140,h:7},'#CFD2D3',4);ctx.restore();
    line(-287,-230,-287,-150,'#A3ADB1',6);line(287,-173,287,-75,'#A3ADB1',6);ctx.restore();
  }
  function hand(u){
    const d=18*Math.sin(clamp((u-.8)/.7)*Math.PI);ctx.save();ctx.translate(0,-d);
    const g=ctx.createLinearGradient(750,950,960,1300);g.addColorStop(0,'#F7D0AD');g.addColorStop(1,skin);ctx.fillStyle=g;
    ctx.beginPath();ctx.moveTo(807,1360);ctx.lineTo(798,1090);ctx.lineTo(806,1027);ctx.lineTo(817,858);ctx.bezierCurveTo(818,833,848,838,849,861);ctx.lineTo(852,992);ctx.bezierCurveTo(901,975,944,1001,949,1047);ctx.lineTo(1009,1360);ctx.closePath();ctx.fill();
    // 拇指整块刚性旋转，指腹在第1秒多落到快门上，不拉伸手指。
    ctx.save();ctx.translate(807,1115);ctx.rotate(-.18*Math.sin(clamp((u-.7)/.9)*Math.PI));
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(47,17);ctx.bezierCurveTo(-22,-4,-137,18,-232,37);ctx.bezierCurveTo(-265,43,-267,79,-239,91);ctx.bezierCurveTo(-192,107,-91,83,13,81);ctx.bezierCurveTo(54,78,69,44,47,17);ctx.closePath();ctx.fill();
    ctx.fillStyle='#F4D4BC';ctx.beginPath();ctx.ellipse(-233,60,18,12,-.15,0,Math.PI*2);ctx.fill();path([[-124,35],[-119,70]],'#BA8B70',3);ctx.restore();
    path([[852,1042],[900,1053],[929,1049]],'#BA8B70',4);path([[850,1072],[897,1083],[929,1075]],'#BA8B70',3);
    ctx.restore();
  }
  HERO.moment=S=>{
    const close=S.moment==='close',u=S.u,clean=close?1:E.io(clamp((u-1.2)/1.0)),progress=close?1:clamp((u-1.1)/5.8);
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();
    const bg=ctx.createLinearGradient(0,240,0,1340);bg.addColorStop(0,'#286278');bg.addColorStop(1,'#426D61');ctx.fillStyle=bg;ctx.fillRect(0,240,W,1100);
    for(let i=0;i<5;i++){ctx.fillStyle=rgba('#FFE6A0',.38);ell(80+i*235,360+(i%2)*70,25,25);}
    fillR({x:0,y:1150,w:W,h:200},'#8B775A');
    phone(510,808+(close?0:5*Math.sin(u*1.4)),1.0,u,clean,progress);hand(close?2:u);
    if(!close&&u>2.9&&u<6.7){img('phone',{x:88,y:300,w:315,h:215},{fit:'cover',rad:16});pill('手机 · 实拍',247,545,{align:'center',size:30,bg:COL.panel,color:COL.ink,h:48});credit('phone',975,1307,{size:26});}
    ctx.restore();
  };
  function frame(r,noise,seed,offset=0,move=0,bright=1){garden(r,{noise,seed,offset,move,bright});strokeR(r,COL.ink,4,0);}
  HERO.merge=S=>{
    const frames=S.W(1,'连拍',.7),align=S.W(1,'对齐',.7),noise=S.W(2,'噪点',.5),merge=S.W(3,'合并',1.0),name=S.W(3,'多帧降噪',.4);
    label('同一朵花',540,296);
    const r={x:120,y:365,w:840,h:500};
    if(frames<.99){frame(r,.85,2+Math.floor(S.u*5),0,0,.65);}
    else{
      const w=264,h=225,y=380;
      [0,1,2].forEach(i=>{const x=98+i*310,dx=(i-1)*17*(1-align);frame({x:x+dx,y:y+(i-1)*11*(1-align),w,h},.9,2+i,0,0,.7);
        if(align>.1){ctx.strokeStyle=rgba(COL.accent,align*(.85+.15*Math.sin(S.u*4)));ctx.lineWidth=3;ctx.setLineDash([9,8]);ctx.beginPath();ctx.moveTo(x+w/2,y+6);ctx.lineTo(x+w/2,y+h-6);ctx.stroke();ctx.setLineDash([]);}});
      // 花心的固定准星让“对齐”可见，而不靠整帧形变。
      if(align>0)label('边缘对齐',540,656,COL.accent,38);
      fade(noise*(1-merge),()=>{[0,1,2].forEach(i=>{const x=160+i*310+(i%2)*34,y2=455+(i%2)*62;ctx.strokeStyle=COL.accent;ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y2,22+3*Math.sin(S.t*4),0,Math.PI*2);ctx.stroke();});label('噪点位置不同',540,714,COL.accent,34);});
      fade(merge,()=>{[0,1,2].forEach(i=>arrow(230+i*310,635,540+(i-1)*35,766,COL.accent,5,merge,18));});
    }
    const bottom={x:120,y:820,w:840,h:445};
    if(merge>.01){frame(bottom,lerp(.75,.06,merge),11,0,0,1);fade(name,()=>{pill('多帧降噪',540,785,{align:'center',bg:COL.accent,color:COL.on,size:38,h:65});});}
    else if(frames>.1){
      label(noise>.3?'结构一致，噪点不一致':'连续采集 → 寻找边缘',540,918,COL.ink,38);
      // 下半屏是同一花瓣局部的多帧叠合图，不是文字列表。
      const rr={x:190,y:996,w:700,h:240};frame(rr,.75,6,18*(1-align),0,.8);ctx.strokeStyle=COL.accent;ctx.lineWidth=5;ctx.beginPath();ctx.arc(540,1098,52,0,Math.PI*2);ctx.stroke();
    }else{
      label('暗部放大',540,930,COL.ink,36);frame({x:190,y:985,w:700,h:265},1,7,0,0,.5);
    }
  };
  HERO.motion=S=>{
    const wind=S.W(1,'风',.7),limit=S.B(2,.7),p=(Math.sin(S.u*1.7)+1)/2;
    label(wind>.5?'同一花坛，花动了':'不是只把一张图拉亮',540,300);
    const a={x:106,y:380,w:408,h:390},b={x:566,y:380,w:408,h:390};
    // 同一基准线两侧的两个明确位置，让不看连续帧的人也能看出花动了。
    const moveA=-wind*100,moveB=wind*100;
    frame(a,lerp(.8,.12,wind),3,0,moveA,1);frame(b,.07,8,0,moveB,1);
    if(wind>.5){arrow(310,720,252,720,COL.accent,5,1,16);arrow(770,720,828,720,COL.accent,5,1,16);}
    label(wind>.5?'前一帧':'单张拉亮',310,822,COL.ink,34);label(wind>.5?'后一帧':'多帧合并',770,822,COL.accent,34);
    fade(wind,()=>{ctx.strokeStyle=COL.accent;ctx.lineWidth=4;ctx.setLineDash([10,8]);[310,770].forEach(x=>{ctx.beginPath();ctx.moveTo(x,392);ctx.lineTo(x,752);ctx.stroke();});ctx.setLineDash([]);});
    const r={x:150,y:945,w:780,h:335};frame(r,wind>.1?.12:.05,11,0,wind*50*Math.sin(S.u*2.1),1);
    fade(wind,()=>{for(let i=0;i<3;i++){path([[190,1000+i*65],[260+p*30,980+i*65],[320,1000+i*65]],COL.accent,4);}});
    fade(limit,()=>{pill('快速运动仍可能糊',540,906,{align:'center',size:34,bg:COL.accent,color:COL.on,h:64});});
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/940,b.h/850);
    posterBg('#F68F40','#AB283D',{x:cx,y:cy,rays:0});ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    phone(0,0,.79,2.4,.68,.55);ctx.restore();
  };
})();
