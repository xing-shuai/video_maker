'use strict';
// 物料去向的定性示意；细胞、糖点和纤维线不代表数量、尺寸或真实颜色。
(() => {
  const ORANGE='#F79B20', LIGHT='#FFD56D', PITH='#FFF0CC', JUICE='#F7B62F';
  const label=(s,x,y,size=36,c=COL.ink)=>txt(s,x,y,{size,weight:800,color:c,align:'center',base:'middle'});
  const fade=(a,f)=>{if(a<=0)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  function disk(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();}
  function shadow(x,y,rx,ry){ctx.save();ctx.globalAlpha*=.16;ctx.fillStyle=COL.ink;ell(x,y,rx,ry);ctx.restore();}
  function orange(x,y,r=100,angle=0,peeled=false){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);shadow(9,r*.83,r*.96,r*.19);
    const g=ctx.createRadialGradient(-r*.28,-r*.32,8,0,0,r);g.addColorStop(0,LIGHT);g.addColorStop(.82,ORANGE);g.addColorStop(1,'#DD781A');disk(0,0,r,peeled?PITH:g);disk(0,0,r*.89,PITH);
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5+.045,b=(i+1)*Math.PI/5-.045;
      ctx.beginPath();ctx.moveTo(Math.cos(a)*r*.11,Math.sin(a)*r*.11);ctx.lineTo(Math.cos(a)*r*.80,Math.sin(a)*r*.80);ctx.arc(0,0,r*.80,a,b);ctx.lineTo(Math.cos(b)*r*.11,Math.sin(b)*r*.11);ctx.closePath();ctx.fillStyle=i%2?ORANGE:JUICE;ctx.fill();
      for(let j=0;j<4;j++){const q=a+(b-a)*(j+.5)/4;line(Math.cos(q)*r*.24,Math.sin(q)*r*.24,Math.cos(q)*r*.71,Math.sin(q)*r*.71,PITH,Math.max(1,r*.012),.5);}
    }
    disk(0,0,r*.10,PITH);
    if(!peeled)for(let i=0;i<30;i++){const a=i*2.399,rr=r*(.93+.025*Math.sin(i*1.2));disk(Math.cos(a)*rr,Math.sin(a)*rr,r*.008,'#F5BD52');}
    ctx.restore();
  }
  function segment(x,y,k=1,angle=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(k,k);
    ctx.beginPath();ctx.moveTo(-100,-20);ctx.bezierCurveTo(-65,-100,65,-100,100,-20);ctx.bezierCurveTo(56,76,-56,76,-100,-20);ctx.closePath();ctx.fillStyle=PITH;ctx.fill();
    ctx.beginPath();ctx.moveTo(-87,-18);ctx.bezierCurveTo(-55,-83,55,-83,87,-18);ctx.bezierCurveTo(50,57,-50,57,-87,-18);ctx.closePath();ctx.fillStyle=ORANGE;ctx.fill();
    for(let i=0;i<12;i++){const xx=-74+i*13;line(xx,-20,xx*.65,25-Math.abs(xx)*.2,PITH,2.4,.58);}
    ctx.restore();
  }
  function plate(x,y,k=1){ctx.save();ctx.translate(x,y);ctx.scale(k,k);shadow(5,31,182,49);ctx.fillStyle=COL.panel;ell(0,0,184,70);ctx.strokeStyle=COL.dim;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,164,53,0,0,Math.PI*2);ctx.stroke();segment(-56,-29,.75,-.25);segment(41,-5,.81,.29);segment(29,-73,.68,-.1);ctx.restore();}
  function cupPath(w,h){ctx.beginPath();ctx.moveTo(-w/2,0);ctx.lineTo(-w*.41,h-22);ctx.quadraticCurveTo(0,h+10,w*.41,h-22);ctx.lineTo(w/2,0);ctx.closePath();}
  function glass(x,y,w=290,h=310,level=.6,marks=false){
    ctx.save();ctx.translate(x,y);shadow(5,h+9,w*.49,21);
    cupPath(w,h);ctx.fillStyle=mix(COL.panel,COL.blue,.10);ctx.fill();
    ctx.save();cupPath(w,h);ctx.clip();const yy=h*(1-clamp(level));
    const g=ctx.createLinearGradient(-w/2,yy,w/2,h);g.addColorStop(0,LIGHT);g.addColorStop(.55,JUICE);g.addColorStop(1,ORANGE);ctx.fillStyle=g;ctx.fillRect(-w/2,yy,w,h-yy);ctx.fillStyle=LIGHT;ell(0,yy,w*.48,15);
    if(marks){for(let i=0;i<12;i++){const dx=(h1(i*17)-.5)*w*.70,dy=yy+35+h1(i*31)*(h-yy-65);disk(dx,dy,7,COL.hot);}for(let i=0;i<3;i++)line(-w*.22+i*35,h-54,-w*.17+i*35,h-61,COL.mint,5,.9);}
    ctx.restore();cupPath(w,h);ctx.strokeStyle=COL.dim;ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle=COL.panel;ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(-w*.38,39);ctx.lineTo(-w*.31,h-55);ctx.stroke();ctx.beginPath();ctx.ellipse(0,0,w/2,16,0,0,Math.PI*2);ctx.strokeStyle=COL.dim;ctx.lineWidth=4;ctx.stroke();ctx.restore();
  }
  function sieve(x,y,w=490,pulp=1){
    ctx.save();ctx.translate(x,y);const r=w/2;
    // 网兜为刚性结构，网眼由裁剪形成，不将整帧或物体扭曲。
    ctx.beginPath();ctx.moveTo(-r,0);ctx.quadraticCurveTo(-r*.73,111,0,120);ctx.quadraticCurveTo(r*.73,111,r,0);ctx.closePath();ctx.fillStyle=mix(COL.panel,COL.dim,.13);ctx.fill();
    ctx.save();ctx.clip();for(let i=-r;i<r;i+=19){line(i,-15,i+95,130,COL.dim,2,.70);line(i,-15,i-95,130,COL.dim,2,.70);}ctx.restore();
    ctx.beginPath();ctx.moveTo(-r,0);ctx.quadraticCurveTo(-r*.73,111,0,120);ctx.quadraticCurveTo(r*.73,111,r,0);ctx.strokeStyle=COL.dim;ctx.lineWidth=6;ctx.stroke();
    ctx.beginPath();ctx.ellipse(0,0,r,27,0,0,Math.PI*2);ctx.strokeStyle=COL.ink;ctx.lineWidth=8;ctx.stroke();
    line(r-4,1,r+122,-13,COL.dim,17);line(r-4,-2,r+122,-16,COL.panel,4);
    if(pulp>0){for(let i=0;i<23;i++){const xx=(h1(i*5)-.5)*w*.67,yy=23+h1(i*7)*49;fade(pulp,()=>{ctx.save();ctx.translate(xx,yy);ctx.rotate((h1(i*13)-.5)*2);ctx.beginPath();ctx.moveTo(-20,-7);ctx.bezierCurveTo(-10,-19,14,-14,24,-1);ctx.bezierCurveTo(19,16,-10,18,-20,-7);ctx.closePath();ctx.fillStyle=i%3?LIGHT:ORANGE;ctx.fill();line(-11,-3,12,4,PITH,3,.85);ctx.restore();});}}
    ctx.restore();
  }
  function stream(x1,y1,x2,y2,p,t){if(p<=0)return;ctx.save();ctx.lineCap='round';line(x1,y1,lerp(x1,x2,p),lerp(y1,y2,p),JUICE,17,.9);for(let i=0;i<5;i++){const q=(t*1.5+i*.2)%1;disk(lerp(x1,x2,q),lerp(y1,y2,q),5,LIGHT);}ctx.restore();}
  function fiber(x,y,len=54,angle=0,c=COL.mint){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.beginPath();ctx.moveTo(-len/2,0);ctx.bezierCurveTo(-len/4,-12,len/5,12,len/2,0);ctx.strokeStyle=c;ctx.lineWidth=7;ctx.lineCap='round';ctx.stroke();ctx.restore();}
  function sugar(x,y,r=10){disk(x,y,r,COL.hot);}
  function kitchen(){fillR({x:0,y:240,w:W,h:1100},mix(COL.mint,COL.bg,.60));fillR({x:0,y:920,w:W,h:420},mix(COL.sun,COL.bg,.59));for(let i=0;i<4;i++)line(0,350+i*140,W,350+i*140,COL.panel,3,.45);line(0,920,W,920,COL.dim,6,.25);}
  HERO.moment=S=>{
    const close=S.moment==='close',u=S.u,p=close?1:E.io(clamp((u-.40)/4.6));
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();kitchen();
    plate(254,1110,1.08);orange(205,905,116,.12);
    const level=.08+.66*p;
    glass(680,860,355,338,level);
    // 握滤网柄的手从画面右下伸入；手指在柄下，拇指随后盖在柄上。
    ctx.save();ctx.translate(990,711);ctx.rotate(-.10);fillR({x:-40,y:90,w:96,h:540},COL.mint,32);fillR({x:-40,y:-13,w:96,h:162},'#E8AD83',38);for(let i=0;i<3;i++)fillR({x:-34+i*27,y:-36,w:25,h:84},'#F2C39E',12);ctx.restore();
    sieve(680,708,515,.2+.8*p);fillR({x:951,y:697,w:69,h:24},'#F2C39E',12);
    // 同一杯中液面上升，筛上果肉不消失。
    if(!close&&u<5.2){stream(555,548,666,703,clamp((u-.40)/.7),u);stream(680,827,680,860+338*(1-level),clamp((u-.8)/.5),u);}
    ctx.save();ctx.translate(464,507-24*p);ctx.rotate(.36);glass(0,0,215,209,.78-.67*p);ctx.restore();
    if(!close&&u<3.9){img('orange',{x:80,y:253,w:365,h:243},{fit:'contain',rad:12});label('橙子榨汁 · 实拍',263,526,29);credit('orange',990,1305,{size:25});}
    ctx.restore();
  };
  function topPair(S){
    plate(273,533,.86);orange(273,402,105,-.10,true);label('直接吃',273,625,38);
    orange(785,402,105,.10,true);label('挤汁后过滤',785,625,38);line(540,340,540,650,COL.line,4);
    label('同批去皮橙肉',540,285,38); // 外圈是橙瓣白膜，不以额外果皮制造差异。
  }
  function tissue(S,broken){
    const br=E.io(broken),cx=540,cy=975;label('果肉组织 · 放大示意',540,723,35);
    ctx.save();ctx.translate(cx,cy);const zoom=1+.025*Math.sin(clamp(S.u/20)*Math.PI);ctx.scale(zoom,zoom);ctx.translate(-cx,-cy);
    for(let i=0;i<7;i++){
      const a=i===0?0:(i-1)*Math.PI/3,base=i===0?0:96,dx=Math.cos(a)*base,dy=Math.sin(a)*base;
      const drift=i===0?0:br*48,x=cx+dx+Math.cos(a)*drift,y=cy+dy+Math.sin(a)*drift;
      ctx.save();ctx.translate(x,y);ctx.rotate((i-3)*.10*br);
      fade(1-br,()=>{ctx.beginPath();for(let j=0;j<6;j++){const q=j*Math.PI/3;const xx=55*Math.cos(q),yy=55*Math.sin(q);j?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);}ctx.closePath();ctx.fillStyle=mix(LIGHT,COL.panel,.35);ctx.fill();});
      // 每面墙断成两个刚性片段后分开，不把细胞完整轮廓拉变形。
      for(let half=0;half<2;half++){ctx.save();ctx.translate((half?1:-1)*18*br,0);ctx.beginPath();for(let j=0;j<=3;j++){const q=(j+half*3)*Math.PI/3;const xx=55*Math.cos(q),yy=55*Math.sin(q);j?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);}ctx.strokeStyle=COL.mint;ctx.lineWidth=9;ctx.lineCap='round';ctx.stroke();ctx.restore();}
      ctx.restore();
      for(let j=0;j<3;j++){const id=i*3+j;sugar(lerp(x+(j-1)*20,475+h1(id*71)*130,br),lerp(y+Math.sin(i+j)*14,1090+h1(id*31)*95,br),7);}
    }
    fade(1-br,()=>{line(322,1110,422,1050,COL.mint,5);label('细胞壁含纤维',305,1162,35,COL.mint);});
    ctx.restore();fade(br,()=>label('组织破开 ≠ 纤维消失',540,1246,35));label('颜色和尺寸均为示意',540,1298,27,COL.dim);
  }
  function filterDiagram(S,p){
    const a=E.io(p);label('果渣留在网里',540,749,37);sieve(540,849,550,.9);glass(540,1000,285,237,.12+.52*a,true);
    for(let i=0;i<12;i++){const q=(S.u*.46+i/12)%1;sugar(498+h1(i*13)*84,935+q*68,7);}
    for(let i=0;i<8;i++)fiber(390+h1(i*23)*293,885+h1(i*31)*37,40,(h1(i*3)-.5));
    // 仍有少量可溶/悬浮成分随液体通过，不宣称所有纤维都被筛掉。
    fiber(565,971,23,.2);label('部分纤维随渣留下',540,1290,35,COL.mint);
  }
  HERO.separate=S=>{
    topPair(S);const c=S.t>=S.cues[3].t0?3:S.t>=S.cues[2].t0?2:S.t>=S.cues[1].t0?1:0;
    if(c===0){sieve(784,858,350,.7);glass(784,1000,225,237,.55);plate(270,1030,1.05);arrow(270,702,270,860,COL.mint,6);arrow(785,702,785,772,COL.accent,6);segment(784,717+100*((S.u*.38)%1),.22,.15);label('留果肉',270,1203,36);label('收汁液',784,1292,36);}
    else if(c<3){line(778,518,682,681,COL.dim,4,.7,[10,9]);tissue(S,c===2?S.W(2,'破开',1.25):0);}
    else filterDiagram(S,S.W(3,'过筛后',1.7));
  };
  HERO.compare=S=>{
    const c=S.t>=S.cues[3].t0?3:S.t>=S.cues[2].t0?2:S.t>=S.cues[1].t0?1:0;
    label('同样是橙子，留下的不同',540,295,41);plate(280,635,1.04);orange(278,441,122,-.12,true);glass(790,414,300,320,.68,true);label('果肉',280,760,38);label('过滤后的汁',790,790,38);line(540,356,540,814,COL.line,4);
    if(c===0){
      label('原有的糖，随汁液进杯',540,924,37);const p=S.W(0,'随汁液',1.5);
      for(let i=0;i<12;i++){const q=clamp(p*1.5-i*.04);sugar(lerp(258+(i%4)*19,747+(i%4)*25,q),lerp(462+Math.floor(i/4)*24,572+Math.floor(i/4)*32,q),9);}
      strokeR({x:280,y:1038,w:520,h:120},COL.hot,4,22);label('不加糖 ≠ 没有糖',540,1098,42,COL.hot);label('糖点仅示去向，非含量',540,1268,28,COL.dim);
    }else if(c===1){
      // 仍是上方同一盘橙肉和同一杯汁，下面展开两边组成。
      label('组成示意 · 非定量',540,900,34,COL.dim);
      for(let i=0;i<7;i++){fiber(199+(i%3)*67,986+Math.floor(i/3)*54,49,(i%2)*.3);sugar(184+(i%4)*54,1185+Math.floor(i/4)*30,9);}
      for(let i=0;i<7;i++)sugar(703+(i%4)*54,1185+Math.floor(i/4)*30,9);
      fiber(774,1000,33,.2);line(187+((S.u*.15)%1)*180,1087,247+((S.u*.15)%1)*180,1087,COL.mint,5,.6);label('纤维',280,932,32,COL.mint);label('纤维减少',790,932,32,COL.mint);label('原有糖',280,1263,32,COL.hot);label('仍有糖',790,1263,32,COL.hot);
    }else if(c===2){
      label('吃的过程，也变了',540,918,38);const p=S.W(2,'咬碎',2.0);
      for(let j=0;j<3;j++){ctx.save();ctx.translate((j-1)*37*p,(j%2?1:-1)*16*p);ctx.beginPath();ctx.rect(191+j*63,970,63,190);ctx.clip();segment(285,1070,.94,-.15);ctx.restore();}
      glass(790,965-35*S.W(2,'换成汁',1.4),196,220,.62);
      label('要咀嚼',280,1260,37);label('液体直接喝',790,1260,37);for(let i=0;i<3;i++)line(176+i*90,1158,194+i*90,1182,COL.dim,4,.5+.4*Math.sin(S.u*3+i));
    }else{
      const q=S.W(3,'全部果肉',.8);label('果汁仍有营养',540,925,40,COL.mint);glass(300,1020,192,207,.65);glass(765,1020,192,207,.65);
      fade(q,()=>{for(let i=0;i<9;i++){fiber(715+h1(i*7)*100,1090+h1(i*17)*80,28,(h1(i*13)-.5)*2);}});
      label('过滤弃渣',300,1280,35);label('保留全部果肉',765,1280,35);label('本片讨论',300,972,30,COL.accent);label('不直接套用',765,972,30,COL.dim);
    }
  };
  HERO.cover=S=>{
    const b=S.box,k=Math.min(b.w/690,b.h/690),cx=b.x+b.w/2,cy=b.y+b.h/2;posterBg('#21634B','#103D32',{x:cx,y:cy,rays:0});ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    if(S.side===0){plate(0,195,1.58);orange(0,-78,224,-.14);}
    else {glass(-6,-128,345,420,.72);sieve(-6,-235,395,1);}
    ctx.restore();
  };
})();
