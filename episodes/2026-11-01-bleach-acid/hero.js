'use strict';
// 无品牌清洁用品；定性反应和暴露去向，不是混用实验或真实可见烟雾。
// 纯2D物质转变/空气路径；不展示配比、倾倒动作、浓度阈值或家庭处置。
(() => {
  const SKIN='#D4A27E', WHITE='#ECEBE4', CERAMIC='#BCCFD3';
  const fade=(a,f)=>{if(a<=0)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  const text=(s,x,y,size=36,color=COL.ink)=>txt(s,x,y,{size,weight:800,color,align:'center',base:'middle'});
  const oval=(x,y,rx,ry,c,a=1)=>fade(a,()=>{ctx.fillStyle=c;ell(x,y,rx,ry);});
  function path(points,c,lw=5,a=1){ctx.save();ctx.globalAlpha*=a;ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.restore();}
  function bottle(x,y,k=1,acid=false,rot=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(k,k);
    // 侧握把、肩部、瓶颈、带防滑纹的封闭瓶盖，以及不同轮廓的无品牌包装。
    const c=acid?COL.blue:COL.sun;
    ctx.beginPath();
    if(acid){ctx.moveTo(-81,168);ctx.lineTo(-79,-32);ctx.bezierCurveTo(-76,-86,-50,-105,-28,-127);ctx.lineTo(-20,-163);ctx.lineTo(42,-163);ctx.lineTo(40,-111);ctx.bezierCurveTo(77,-80,91,-38,91,12);ctx.lineTo(82,168);}
    else {ctx.moveTo(-97,169);ctx.lineTo(-105,-46);ctx.quadraticCurveTo(-105,-86,-59,-107);ctx.lineTo(-54,-150);ctx.lineTo(36,-150);ctx.lineTo(40,-107);ctx.quadraticCurveTo(101,-96,108,-42);ctx.lineTo(106,168);}
    ctx.quadraticCurveTo(0,188,acid?-81:-97,168);ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=mix(c,COL.ink,.35);ctx.lineWidth=4;ctx.stroke();
    fillR({x:acid?-23:-58,y:acid?-185:-177,w:acid?68:99,h:39},COL.ink,8);
    for(let i=0;i<6;i++)line((acid?-15:-48)+i*(acid?9:15),acid?-177:-169,(acid?-15:-48)+i*(acid?9:15),acid?-156:-150,COL.panel,2,.4);
    if(!acid){ctx.save();ctx.beginPath();ctx.ellipse(68,-32,21,42,.14,0,Math.PI*2);ctx.clip();fillR({x:40,y:-88,w:65,h:110},mix(COL.bg,COL.blue,.1));ctx.restore();path([[48,-69],[42,-25],[48,11]],mix(c,COL.ink,.38),4);}
    fillR({x:-72,y:-7,w:143,h:137},WHITE,12);line(-68,104,67,104,COL.dim,2,.28);
    text(acid?'酸性':'84',0,acid?33:39,acid?36:60,COL.ink);text(acid?'洁厕剂':'消毒液',0,acid?80:89,acid?30:28,COL.ink);
    line(-75,-80,-80,-18,WHITE,7,.55);line(-72,151,69,151,COL.ink,3,.16);
    ctx.restore();
  }
  function toilet(x,y,k=1,cut=0){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    // 同一马桶水箱、盖缝、冲水按钮、座圈、瓷盆与底座，保持固定比例。
    fade(1-cut,()=>{fillR({x:-166,y:-288,w:332,h:230},CERAMIC,30);fillR({x:-175,y:-293,w:350,h:30},WHITE,10);
      fillR({x:-144,y:-259,w:286,h:157},WHITE,22);oval(95,-274,25,9,COL.dim,.65);});
    ctx.beginPath();ctx.moveTo(-165,-71);ctx.lineTo(-134,103);ctx.lineTo(-97,230);ctx.lineTo(111,230);ctx.lineTo(151,97);ctx.lineTo(166,-71);ctx.closePath();ctx.fillStyle=WHITE;ctx.fill();
    path([[150,65],[112,223],[-92,223]],CERAMIC,13);
    fillR({x:-108,y:209,w:225,h:31},WHITE,12);
    oval(0,-12,224,139,CERAMIC);oval(0,-26,224,139,WHITE);oval(0,-26,170,100,mix(COL.blue,COL.bg,.77));
    oval(0,-19,136,70,mix(COL.blue,COL.panel,.65));
    ctx.strokeStyle=mix(CERAMIC,COL.ink,.22);ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,-26,224,139,0,0,Math.PI*2);ctx.stroke();
    fade(cut,()=>{
      ctx.beginPath();ctx.moveTo(-214,-12);ctx.bezierCurveTo(-172,93,-115,159,-76,162);ctx.lineTo(82,162);ctx.bezierCurveTo(135,146,179,74,214,-12);ctx.closePath();ctx.fillStyle=WHITE;ctx.fill();ctx.strokeStyle=CERAMIC;ctx.lineWidth=12;ctx.stroke();
      ctx.beginPath();ctx.moveTo(-180,31);ctx.bezierCurveTo(-158,95,-104,131,-68,133);ctx.lineTo(72,133);ctx.bezierCurveTo(116,126,166,76,179,31);ctx.closePath();ctx.fillStyle=mix(COL.blue,COL.panel,.45);ctx.fill();
      line(-178,31,178,31,COL.blue,5,.8);
    });
    ctx.restore();
  }
  function hand(x,y,k=1,rot=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(k,k);
    ctx.beginPath();ctx.moveTo(-49,230);ctx.lineTo(-49,81);ctx.bezierCurveTo(-83,56,-78,15,-53,16);ctx.lineTo(-30,34);ctx.lineTo(-36,-71);ctx.bezierCurveTo(-36,-95,-8,-98,-6,-71);ctx.lineTo(0,-3);ctx.lineTo(7,-99);ctx.bezierCurveTo(9,-125,37,-121,37,-94);ctx.lineTo(33,2);ctx.lineTo(49,-79);ctx.bezierCurveTo(56,-104,81,-94,75,-69);ctx.lineTo(61,28);ctx.lineTo(77,-25);ctx.bezierCurveTo(87,-46,108,-34,99,-10);ctx.lineTo(77,81);ctx.lineTo(48,117);ctx.lineTo(48,230);ctx.closePath();ctx.fillStyle=SKIN;ctx.fill();
    path([[-33,52],[2,71],[28,102]],mix(SKIN,COL.ink,.25),3);fillR({x:-56,y:187,w:112,h:47},COL.panel,7);fillR({x:-59,y:232,w:118,h:230},COL.blue,7);ctx.restore();
  }
  function room(){
    fillR({x:0,y:240,w:W,h:1100},mix(COL.blue,COL.panel,.44));
    for(let i=0;i<5;i++)line(0,290+i*180,W,290+i*180,COL.panel,3,.4);
    for(let i=0;i<4;i++)line(110+i*285,240,110+i*285,1340,COL.panel,3,.4);
    fillR({x:0,y:1173,w:W,h:167},mix(COL.accent,COL.bg,.55));
    fillR({x:75,y:350,w:174,h:34},CERAMIC,8);oval(163,419,62,58,WHITE);oval(163,419,19,18,CERAMIC);
  }
  HERO.moment=S=>{
    const close=S.moment==='close',u=S.u,move=close?1:E.io(clamp((u-.6)/1.6)),away=close?1:E.io(clamp((u-3.8)/3.4));
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();room();
    toilet(520,844,1.45);bottle(205,999,.84,false,-.03);
    // 第二瓶始终带盖；手在1–2秒将它挪离马桶，不演倾倒混用。
    bottle(737+move*133,866+move*107+away*74,1.02,true,.03+move*.07);
    hand(858+move*78,1122+move*60+away*74,.88,-.35);ctx.restore();
  };
  const subtitle=()=>text('定性示意 · 不要混用',540,1247,35,COL.ink);
  function symbol(x,y,kind,k=1,a=1){fade(a,()=>{ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    ctx.strokeStyle=kind==='acid'?COL.blue:COL.sun;ctx.lineWidth=5;
    if(kind==='acid'){ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(18,0);ctx.lineTo(0,18);ctx.lineTo(-18,0);ctx.closePath();ctx.stroke();}
    else if(kind==='hypo'){ctx.strokeRect(-15,-15,30,30);}
    else {oval(-8,0,11,11,COL.hot);oval(10,0,11,11,COL.hot);ctx.strokeStyle=mix(COL.hot,COL.ink,.25);ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(-8,0,11,11,0,0,Math.PI*2);ctx.ellipse(10,0,11,11,0,0,Math.PI*2);ctx.stroke();}
    ctx.restore();});}
  function profile(x,y,k=1,air=0){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    ctx.beginPath();ctx.moveTo(-83,210);ctx.quadraticCurveTo(-56,142,-15,126);ctx.lineTo(-15,87);ctx.bezierCurveTo(-64,64,-75,9,-65,-48);ctx.bezierCurveTo(-60,-130,49,-143,85,-73);ctx.quadraticCurveTo(100,-43,83,-8);ctx.lineTo(54,17);ctx.lineTo(77,48);ctx.lineTo(48,57);ctx.quadraticCurveTo(51,89,24,98);ctx.lineTo(26,123);ctx.quadraticCurveTo(99,139,121,210);ctx.closePath();ctx.fillStyle=SKIN;ctx.fill();
    path([[48,-64],[66,-59]],COL.ink,5);path([[66,69],[46,72]],COL.ink,4);
    // 侧影与路径符号，不是器官解剖结构。入口为鼻部，末端不画拟真的肺。
    fade(air,()=>{path([[65,48],[15,42],[-3,90],[-3,153]],COL.hot,9);oval(-3,162,17,17,COL.hot,.2+.2*Math.sin(air*4));});
    ctx.restore();
  }
  HERO.reaction=S=>{
    const into=E.io(S.B(1,1.1)),react=S.W(1,'化学反应',.8),make=S.W(1,'生成氯气',.65);
    const escape=S.W(2,'逸出',.5),inhale=S.W(2,'吸进去',.6),hurt=S.W(2,'刺激呼吸道',.5);
    fillR({x:80,y:272,w:920,h:1015},mix(COL.panel,COL.bg,.4),27,.45);
    // 从生活中同一马桶轮廓过渡到剖面；所有缩放等比、瓶子不倾倒。
    toilet(lerp(540,406,into),lerp(993,1020,into),lerp(1.08,1.22,into),into);
    fade(1-escape,()=>{
      bottle(lerp(274,200,into),lerp(635,456,into),lerp(1.03,.56,into),false);
      bottle(lerp(800,826,into),lerp(635,456,into),lerp(1.03,.56,into),true);
    });
    fade((1-into)*S.W(0,'次氯酸钠',.4),()=>text('次氯酸钠',275,885,43));
    fade((1-into)*S.W(0,'含酸',.4),()=>text('酸',800,885,48));
    fade(into,()=>{
      fade(1-escape,()=>{
        if(make<=0)text('遇酸 · 发生化学反应',450,741,41);
        fade(1-make,()=>{text('次氯酸钠',245,833,36);text('酸',635,833,40);});
        if(react<.98){symbol(lerp(283,406,react),1083,'hypo',1.2,1-react);symbol(lerp(524,406,react),1083,'acid',1.2,1-react);}
        fade(react*(1-make),()=>{oval(406,1083,57,42,COL.hot,.2);});
        // 标签与新产物同帧出现；短词入场也保持清晰，不先亮字后慢慢显图。
        if(make>0){text('生成氯气',644,901,44,COL.hot);path([[575,926],[494,991],[429,1052]],COL.hot,5,.9);symbol(406,1083,'gas',1.65);}
      });
      // 气体先在液体内生成；有产物之后才从液面逸出，不能是原液蒸发。
      if(make>0)for(let i=0;i<5;i++){const p=(S.u*.18+i/5)%1;const a=(.75+.25*make)*(1-escape)*(.75+.2*Math.sin(p*Math.PI));symbol(292+(i%3)*108,1117-p*52,'gas',1.1,a);}
    });
    fade(escape,()=>{
      profile(795,537,1.18,inhale);text('氯气进入空气',458,565,37,COL.hot);
      // 成对小圈只是气体去向的可视符号，不是肉眼可见的烟或浓度图。
      for(let i=0;i<12;i++){
        const p=(S.u*.23+i/12)%1, q=clamp(p*1.7),r=clamp((p-.59)/.41);
        const x=lerp(382,807,q),y=lerp(1004,590,q)-Math.sin(q*Math.PI)*74;
        symbol(lerp(x,800,r*inhale),lerp(y,718,r*inhale),'gas',.84,escape*.85*(1-r*.9));
      }
      path([[390,960],[475,810],[650,650],[845,592]],COL.hot,4,.33);
      fade(hurt,()=>{pill('吸入 → 呼吸道',718,878,{size:37,bg:COL.hot,color:COL.on,align:'center',h:66});});
      pill('气体符号 · 非实景烟雾',569,1168,{size:38,bg:COL.panel,color:COL.ink,align:'center',h:65});
    });
    subtitle();
  };
  function person(x,y,k=1,step=0){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);oval(0,-134,38,43,SKIN);
    path([[0,-81],[0,52]],COL.blue,62);path([[0,34],[-40-step*40,158]],COL.ink,26);path([[0,34],[45+step*40,150]],COL.ink,26);
    path([[-7,-61],[-70-step*12,9]],COL.blue,23);path([[10,-63],[74+step*20,-28]],COL.blue,23);ctx.restore();
  }
  function safety(S){
    const leave=E.io(S.W(0,'离开',1.2)),help=S.W(0,'呼吸困难',.4);
    fillR({x:95,y:340,w:509,h:804},mix(COL.blue,COL.bg,.77),22);
    fillR({x:620,y:340,w:365,h:804},mix(COL.mint,COL.panel,.48),22);
    path([[607,343],[607,1140]],COL.ink,11);
    toilet(335,805,.74);person(lerp(390,807,leave),826,1.18,Math.sin(leave*Math.PI));
    arrow(403,1076,832,1076,COL.blue,10,leave,28);
    text('污染处',339,392,41);text('新鲜空气处',802,392,36);
    fade(S.W(0,'别凑近闻',.4),()=>{pill('不闻 · 不停留处理',540,1209,{size:38,bg:COL.sun,color:COL.ink,align:'center',h:70});});
    fade(help,()=>{
      fillR({x:696,y:478,w:208,h:129},COL.panel,17);text('呼吸困难',800,515,34,COL.hot);text('立即求助',800,565,36,COL.hot);
    });
  }
  function clock(x,y,r,p){
    oval(x,y,r,r,COL.panel);ctx.strokeStyle=COL.ink;ctx.lineWidth=5;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();
    for(let i=0;i<12;i++){const a=i*Math.PI/6;line(x+Math.sin(a)*(r-16),y-Math.cos(a)*(r-16),x+Math.sin(a)*(r-7),y-Math.cos(a)*(r-7),COL.dim,3,.7);}
    const a=-Math.PI/2+p*Math.PI*1.6;line(x,y,x+Math.cos(a)*r*.66,y+Math.sin(a)*r*.66,COL.ink,7);line(x,y,x-r*.28,y-r*.08,COL.ink,9);oval(x,y,7,7,COL.ink);
  }
  HERO.exposure=S=>{
    if(S.t<S.cues[1].t0){safety(S);return;}
    if(S.t<S.cues[2].t0){
      const conc=S.W(1,'浓度',.7),time=S.W(1,'吸入',.6);
      text('同一吸入风险的边界',540,340,40);
      fillR({x:128,y:447,w:824,h:358},mix(COL.blue,COL.panel,.85),23);
      // 非实测、不含阈值，浓度只用符号疏密；不做等量安全保证。
      for(let i=0;i<20;i++){const x=200+(i%5)*148+Math.sin(S.u+i)*8,y=510+Math.floor(i/5)*76;symbol(x,y,'gas',.88,(i<7?1:conc)*.8);}
      text('空气中浓度',540,870,43,COL.hot);
      clock(365,1072,108,time);text('吸入时间',708,1072,45,COL.ink);
      pill('符号疏密为定性示意',540,1248,{size:38,bg:COL.panel,color:COL.ink,align:'center',h:62});return;
    }
    const residue=S.W(2,'残留',.7),later=S.W(2,'又加另一种',.6);
    bottle(259,526,.94,false);bottle(817,526,.94,true);
    text('预防：留意残留',540,313,42);toilet(540,970,1.03,true);
    // 留下的一层符号膜始终在同一马桶里；第二瓶保持封闭，不演操作。
    fade(residue,()=>{path([[369,1029],[418,1073],[474,1094],[608,1094],[670,1061],[711,1028]],COL.sun,14);for(let i=0;i<7;i++)symbol(401+i*45,1079-Math.sin(i/6*Math.PI)*16,'hypo',.53);});
    fade(later,()=>{ctx.strokeStyle=COL.hot;ctx.lineWidth=8;ctx.beginPath();ctx.arc(815,526,134,0,Math.PI*2);ctx.stroke();line(712,430,916,629,COL.hot,10);});
    fade(residue,()=>text('先用的可能还在',540,1217,40));
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/940,b.h/820);
    posterBg('#0A718C','#074958',{x:cx,y:cy,rays:0});
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    bottle(-226,-4,1.62,false,-.055);bottle(225,-8,1.64,true,.055);
    // 清洁用品是同一个视觉主题；阻止靠拢的手，不画倒入或绿烟。
    hand(23,179,.96,-.08);ctx.restore();
  };
})();
