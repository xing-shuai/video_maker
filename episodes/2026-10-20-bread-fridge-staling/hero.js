'use strict';
(() => {
  // 黑笔画物体和松散链，红笔只标重新有序的链，蓝笔画水分。
  const pen = (points, color=COL.ink, width=8) => {
    ctx.beginPath(); points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
  };
  function bread(x,y,w,h,press=0,detail=true) {
    ctx.save();ctx.translate(x,y);ctx.scale(w/400,h/400);
    // 轮廓与中央凹下的顶面一起变形，非实测压缩量。
    ctx.beginPath();ctx.moveTo(-172,180);ctx.lineTo(-172,-65);ctx.bezierCurveTo(-238,-170,-115,-230,-48,-175+press*92);
    ctx.quadraticCurveTo(0,-156+press*120,48,-175+press*92);ctx.bezierCurveTo(115,-230,238,-170,172,-65);ctx.lineTo(172,180);ctx.closePath();
    if(detail){ctx.fillStyle=COL.sun;ctx.fill();}ctx.strokeStyle=COL.ink;ctx.lineWidth=9;ctx.stroke();
    if(detail)for(let i=0;i<16;i++){const xx=-126+(i%4)*84, yy=-65+Math.floor(i/4)*65;ctx.beginPath();ctx.ellipse(xx,yy+press*20,10+(i%3)*3,8,0,0,7);ctx.strokeStyle=COL.dim;ctx.lineWidth=3;ctx.stroke();}
    ctx.restore();
  }
  function fingertip(x,y,travel=0,k=1) {
    ctx.save();ctx.translate(x,y+travel);ctx.scale(k,k);
    fillR({x:-62,y:-300,w:140,h:140},'#E8B18E',38);
    fillR({x:-34,y:-220,w:68,h:220},'#E8B18E',33);
    fillR({x:-23,y:-57,w:46,h:35},'#F2C7AB',15);
    for(let j=0;j<2;j++)fillR({x:32+j*35,y:-216,w:46,h:85-j*13},'#E8B18E',20);
    fillR({x:-66,y:-410,w:145,h:140},COL.blue,12);
    ctx.restore();
  }
  function fridge(x,y,w,h){
    fillR({x,y,w,h},COL.blue,28);strokeR({x,y,w,h},COL.ink,8,28);
    line(x+5,y+h*.35,x+w-5,y+h*.35,COL.ink,7);
    fillR({x:x+w*.77,y:y+h*.47,w:15,h:h*.2},COL.ink,6);
    // 冷藏室门上的雪花只是冰箱图标，不表示面包结冰。
    const cx=x+w*.43,cy=y+h*.63;
    for(let j=0;j<3;j++){const a=j*Math.PI/3;line(cx-Math.cos(a)*28,cy-Math.sin(a)*28,cx+Math.cos(a)*28,cy+Math.sin(a)*28,COL.ink,5);}
  }
  function pair(S,labels=true,atY=790,size=390){
    const p=clamp((S.u-.35)/1.15), pulse=Math.sin(p*Math.PI/2);
    bread(300,atY,size,size,pulse*.9);bread(790,atY,size,size,pulse*.12);
    fingertip(300,atY-360,90*pulse,.9);fingertip(790,atY-360,24*pulse,.9);
    if(labels){pill('原来柔软',300,atY+size*.6,{size:34,bg:COL.panel});pill('冷藏后更硬',790,atY+size*.6,{size:34,bg:COL.panel});}
  }
  HERO.moment=S=>{
    const close=S.moment==='close';
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();
    fillR({x:0,y:240,w:W,h:1100},COL.blue,0,.19);
    fillR({x:0,y:1050,w:W,h:290},COL.sun,0,.35);
    fridge(780,300,220,350);
    // 第一视角两片同款吐司，按压差异在第1–2秒出现。
    const p=close?0:clamp((S.u-.25)/1.25)*(1-clamp((S.u-1.6)/1.0));
    bread(285,850,490,490,p*.83);bread(785,850,490,490,p*.09);
    fingertip(285,645,100*p,1.12);fingertip(785,645,12*p,1.12);
    // 透明袋的封口还在，避免误读成“开袋风干”。
    for(const x of [285,785]){strokeR({x:x-220,y:590,w:440,h:510},COL.blue,5,24,.6);line(x-210,607,x+210,607,COL.blue,8);}
    if(!close){txt('按压与储藏过程为示意',540,1240,{size:31,align:'center',color:COL.ink});
      if(S.u>3.0&&S.u<6.5){img('bread',{x:100,y:280,w:650,h:390},{fit:'cover',rad:20});pill('普通面包 · 实拍',410,700,{size:32,bg:COL.panel});credit('bread',970,1290);}
    }
    ctx.restore();
  };
  HERO.cover=S=>{
    const b=S.box,k=Math.min(b.w/750,b.h/660),cx=b.x+b.w/2,cy=b.y+b.h/2;
    posterBg('#B650C5','#632285',{x:cx,y:cy});
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    bread(0,30,650,650,.12);
    // 大冰箱门把手作为背景道具，突出“冷藏”而非烤焦。
    ctx.restore();
  };
  function chains(x,y,w,h,order,t,colorLoose=COL.ink){
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    for(let row=0;row<5;row++){
      const pts=[];
      for(let j=0;j<=20;j++){
        const xx=x+25+j*(w-50)/20;
        const loose=y+45+row*(h-85)/4+Math.sin(j*.65+row*1.5+t*.4)*27;
        const ordered=y+55+row*(h-100)/4+Math.sin(j*1.45+row%2*Math.PI)*7;
        pts.push([xx,lerp(loose,ordered,order)]);
      }
      pen(pts,mix(colorLoose,COL.hot,order),8);
      // 几条侧链，靠拢而不是变成糖粒。
      for(let j=3;j<19;j+=6){const p=pts[j];pen([[p[0],p[1]],[p[0]+16,p[1]-22],[p[0]+32,p[1]-28]],mix(colorLoose,COL.hot,order),5);}
    }
    for(let j=0;j<9;j++){const u=(t*.12+j*.123)%1,xx=x+35+u*(w-70),yy=y+35+(j%4)*(h-70)/3+Math.sin(t+j)*8;ctx.beginPath();ctx.arc(xx,yy,9,0,7);ctx.strokeStyle=COL.blue;ctx.lineWidth=4;ctx.stroke();}
    ctx.restore();
  }
  HERO.starch=S=>{
    const focus=E.out(S.B(0,1.3)),order=E.io(S.W(1,'重新靠拢',2.2));
    // 与开场同样的吐司外轮廓，镜头钻进右侧面包芯。
    bread(540,660,850,720,.08,false);
    ctx.save();ctx.globalAlpha*=focus;
    card({x:195,y:470,w:690,h:480},{bg:COL.panel});
    chains(215,490,650,430,order,S.t);
    pill('面包芯放大 · 示意',540,350,{size:34,bg:COL.panel});
    if(S.B(1)>.1)pill('支链淀粉侧链',540,1030,{size:39,bg:COL.panel});
    if(S.W(2,'淀粉回生')>.1)pill('淀粉回生',540,1120,{size:46,bg:COL.hot});
    if(S.W(2,'水分')>.1&&S.B(3)===0){arrow(365,900,450,840,COL.blue,6);pill('水分重新分布',540,1230,{size:34,bg:COL.panel});}
    if(S.B(3)>.1){line(220,450,860,450,COL.blue,9);line(240,435,840,435,COL.blue,4);pill('密封仍可能变硬',540,1230,{size:35,bg:COL.panel});}
    ctx.restore();
  };
  HERO.storage=S=>{
    const i=Math.max(0,S.cues.findIndex(c=>S.t>=c.t0&&S.t<c.t1));
    if(i===0){
      bread(540,700,680,640,.1);
      const grow=E.out(S.B(0,1.1));
      for(let j=0;j<3;j++){
        const x=410+j*120,y=620+(j%2)*105;
        for(let a=0;a<9;a++){const ang=a*Math.PI*2/9;ctx.fillStyle=COL.mint;ell(x+Math.cos(ang)*25*grow,y+Math.sin(ang)*20*grow,19*grow,17*grow);}
        ctx.fillStyle=COL.ink;ell(x,y,17*grow,14*grow);
      }
      pill('霉斑',540,980,{size:38,bg:COL.panel});
      const cross=E.out(S.W(0,'丢掉',.6));
      pen([[300,450],[300+490*cross,450+600*cross]],COL.hot,18);pill('发霉整包丢弃',540,1180,{size:42,bg:COL.panel});return;
    }
    if(i===1){
      txt('同样密封 · 同样储藏时长',540,340,{size:36,align:'center'});
      bread(290,650,390,390,.1);bread(790,650,390,390,.1);
      pill('室温',290,430,{size:38,bg:COL.panel});pill('冷藏',790,430,{size:38,bg:COL.blue});
      const k=E.io(S.W(1,'加快回生',3));
      chains(100,880,380,260,k*.35,S.t);chains(600,880,380,260,k,S.t);
      pill('回生较慢',290,1240,{size:34,bg:COL.panel});pill('往往更快',790,1240,{size:34,bg:COL.panel});
    } else if(i===2){
      fridge(150,370,300,420);fridge(650,370,300,420);
      pill('冷藏',300,850,{size:40,bg:COL.panel});pill('冷冻',800,850,{size:40,bg:COL.blue});
      bread(300,640,260,250);bread(800,640,260,250);
      const k=E.out(S.W(2,'延缓老化',1));
      chains(125,980,350,190,1,S.t);chains(625,980,350,190,.2,S.t*(1-.9*k));
      pill('回生较快',300,1260,{size:34,bg:COL.panel});pill('延缓老化',800,1260,{size:34,bg:COL.panel});
    }else{
      bread(300,680,410,440);bread(790,680,410,440);
      line(650,750,930,750,COL.hot,32);
      pill('普通无馅',300,1020,{size:39,bg:COL.panel});pill('易腐馅料',790,1020,{size:39,bg:COL.panel});
      // 标签卡紧贴右侧产品；非虚构品牌包装。
      card({x:590,y:1110,w:390,h:160},{bg:COL.panel});txt('按包装储藏',785,1210,{size:39,align:'center'});
    }
  };
})();
