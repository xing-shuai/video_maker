'use strict';
// 蜂蜜结晶：同样一勺，流动 / 颗粒；放大的是析出过程而非晶体的空间结构。
(() => {
  const HONEY='#DEA22C', CREAM='#F2D58B', GLASS='#C3D9D2', SKIN='#EDB899';
  const fade=(a,f)=>{if(a<=0)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  const label=(s,x,y,c=COL.ink)=>txt(s,x,y,{size:36,weight:800,color:c,align:'center'});
  function grain(x,y,r,a=1){
    ctx.save();ctx.translate(x,y);ctx.rotate(h1(x+y)*1.8);ctx.globalAlpha*=a;
    ctx.fillStyle=CREAM;ctx.beginPath();ctx.moveTo(-r,-r*.55);ctx.lineTo(r*.35,-r);ctx.lineTo(r,r*.1);ctx.lineTo(r*.35,r);ctx.lineTo(-r*.8,r*.6);ctx.closePath();ctx.fill();
    ctx.strokeStyle=rgba('#7F632D',.45);ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-r,-r*.55);ctx.lineTo(r*.15,0);ctx.lineTo(r*.35,r);ctx.moveTo(r*.15,0);ctx.lineTo(r*.35,-r);ctx.stroke();ctx.restore();
  }
  function jar(x,y,w,h,crystal,t,lid=true){
    ctx.save();
    // 玻璃瓶肩、瓶颈、厚底保持同一轮廓，内部先裁剪。
    const shape=()=>{ctx.beginPath();ctx.moveTo(x-w*.36,y);ctx.lineTo(x+w*.36,y);ctx.lineTo(x+w*.36,y+h*.08);ctx.bezierCurveTo(x+w*.36,y+h*.14,x+w*.5,y+h*.15,x+w*.5,y+h*.24);ctx.lineTo(x+w*.5,y+h*.92);ctx.quadraticCurveTo(x+w*.5,y+h,x+w*.4,y+h);ctx.lineTo(x-w*.4,y+h);ctx.quadraticCurveTo(x-w*.5,y+h,x-w*.5,y+h*.92);ctx.lineTo(x-w*.5,y+h*.24);ctx.bezierCurveTo(x-w*.5,y+h*.15,x-w*.36,y+h*.14,x-w*.36,y+h*.08);ctx.closePath();};
    shape();ctx.fillStyle=rgba(GLASS,.38);ctx.fill();
    ctx.save();shape();ctx.clip();
    const gy=y+h*.22;const g=ctx.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,'#AF701C');g.addColorStop(.36,HONEY);g.addColorStop(.7,'#E7B448');g.addColorStop(1,'#B57B25');
    ctx.fillStyle=g;ctx.fillRect(x-w/2+9,gy,w-18,h*.78-12);
    ctx.fillStyle=rgba(CREAM,crystal*.86);ctx.fillRect(x-w/2+9,gy,w-18,h*.78-12);
    for(let i=0;i<125;i++){const px=x-w*.43+h1(i*4.2)*w*.86,py=gy+12+h1(i*6.7)*h*.7;const a=clamp(crystal*2-h1(i*8.1));if(a>0)grain(px,py,3+w*.012,a*.75);}
    // 玻璃高光用低透明度，不让手绘接管成为第二层轮廓。
    fillR({x:x-w*.4,y:y+h*.23,w:w*.055,h:h*.57},rgba('#FFFFFF',.35),w*.025);
    fillR({x:x+w*.35,y:y+h*.28,w:w*.025,h:h*.5},rgba('#FFFFFF',.25),w*.01);
    ctx.restore();
    ctx.strokeStyle=rgba(GLASS,.9);ctx.lineWidth=5;shape();ctx.stroke();
    line(x-w*.37,y+h*.96,x+w*.37,y+h*.96,rgba('#EDF9ED',.55),6);
    if(lid){fillR({x:x-w*.4,y:y-h*.065,w:w*.8,h:h*.1},COL.ink,h*.025);for(let i=0;i<15;i++)line(x-w*.36+i*w*.05,y-h*.05,x-w*.36+i*w*.05,y+h*.015,rgba(GLASS,.4),2);}
    else {line(x-w*.36,y+5,x+w*.36,y+5,COL.dim,4);line(x-w*.36,y+13,x+w*.36,y+13,COL.line,3);}
    ctx.restore();
  }
  function spoon(x,y,k,solid,t){
    ctx.save();ctx.translate(x,y);ctx.rotate(.88);
    // 细颈和椭圆碗是固定比例刚性物体，不改变形状。
    fillR({x:90,y:-18,w:310,h:36},'#A8BCC0',18);
    ctx.fillStyle='#D8E2E0';ell(0,0,135,85);ctx.fillStyle=solid?CREAM:HONEY;ell(-5,0,112,62);
    if(solid){for(let i=0;i<30;i++)grain(-88+h1(i*3.7)*164,-36+h1(i*7.3)*66,8+h1(i)*7);}
    // 蜜流稍后在屏幕坐标中画，始终顺重力向下。
    line(-60,-38,45,-38,rgba('#FFFFFF',.35),5);
    // 第一视角的完整握姿：掌、虎口、四指和收窄的腕部组成连贯轮廓。
    const skin=ctx.createLinearGradient(230,-65,330,110);skin.addColorStop(0,'#F6CCAB');skin.addColorStop(1,'#CF9678');
    ctx.fillStyle=skin;ctx.beginPath();ctx.moveTo(430,-28);ctx.bezierCurveTo(385,-31,360,-65,317,-69);ctx.bezierCurveTo(295,-94,263,-93,248,-73);ctx.bezierCurveTo(229,-61,222,-35,237,-21);ctx.bezierCurveTo(207,-11,211,15,230,24);ctx.bezierCurveTo(211,39,222,59,243,62);ctx.bezierCurveTo(237,85,260,99,282,92);ctx.bezierCurveTo(303,117,333,119,359,91);ctx.bezierCurveTo(385,68,406,73,430,80);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#AC775F';ctx.lineWidth=3;ctx.lineCap='round';
    for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(238+i*6,19+i*23);ctx.bezierCurveTo(260,25+i*23,287,20+i*23,301,10+i*25);ctx.stroke();}
    ctx.fillStyle='#F7D9BF';ctx.beginPath();ctx.ellipse(264,-58,20,14,-.35,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.moveTo(302,-58);ctx.bezierCurveTo(280,-23,293,2,321,9);ctx.stroke();
    fillR({x:421,y:-33,w:235,h:120},'#46686C',22);line(436,-23,436,76,'#789496',5);
    ctx.restore();
    if(!solid){const sx=x-65,sy=y+32,drop=(t*.6)%1;ctx.save();ctx.strokeStyle=HONEY;ctx.lineWidth=15;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx,sy+110+drop*100);ctx.stroke();ctx.fillStyle=HONEY;ell(sx,sy+120+drop*100,10,16);ctx.restore();}
  }
  function kitchen(){
    const g=ctx.createLinearGradient(0,200,0,1350);g.addColorStop(0,'#236E61');g.addColorStop(1,'#174C43');ctx.fillStyle=g;ctx.fillRect(0,0,W,1340);
    fillR({x:0,y:1035,w:W,h:305},'#936C49');line(0,1040,W,1040,'#C89A63',8);
    // 柜门及窗的环境细节从不抢主体。
    strokeR({x:50,y:270,w:220,h:330},rgba('#D9DBBC',.24),4,8);line(238,410,238,460,rgba('#D9DBBC',.35),7);
    fillR({x:810,y:280,w:190,h:320},'#86B5AB',8);line(905,280,905,600,'#C8D5B6',10);
  }
  HERO.moment=S=>{
    ctx.save();ctx.beginPath();ctx.rect(0,0,W,1340);ctx.clip();kitchen();
    const q=S.moment==='close'?1:E.out(clamp((S.u-.55)/.75));
    jar(275,745,310,440,0,S.t,false);jar(790,745,310,440,1,S.t,false);
    const lift=22*Math.sin(S.u*2.0);
    spoon(235,490+lift,1,false,S.t);spoon(745,565-q*110-lift,1,true,S.t);
    // 实拍蜂蜜占第一次提到它时的下方，在场景内自然作为照片小窗。
    if(S.moment!=='close'){
      img('honey',{x:90,y:1095,w:370,h:220},{fit:'contain',rad:12});
      txt('蜂蜜 · 实拍',490,1190,{size:30,color:'#FFF0CE',weight:700});credit('honey',960,1295,{size:20});
    }
    ctx.restore();
  };
  HERO.crystals=S=>{
    const grow=S.W(1,'析出',3.0),more=S.B(2,3.0),safe=S.B(3,.5);
    // 上方保留同样两罐蜜，下面把右罐里的析出过程放大。
    jar(290,350,270,410,0,S.t);jar(790,350,270,410,.2+.8*more,S.t);
    label('流动',290,825);label('颗粒增多',790,825);
    line(670,700,620,925,COL.accent,4);line(880,700,960,925,COL.accent,4);
    const r={x:120,y:940,w:840,h:340};card(r,{bg:COL.panel,rad:30});
    ctx.save();rr(r,30);ctx.clip();
    for(let i=0;i<48;i++){
      const col=i%8,row=Math.floor(i/8),spacing=lerp(28,43,more),tx=470+col*spacing,ty=1015+row*spacing;
      const p=clamp(grow*1.7-h1(i*2.6)*.7),x0=160+h1(i*7.1)*760+Math.sin(S.t*1.7+i)*10,y0=970+h1(i*6.3)*270+Math.cos(S.t*1.5+i)*10;
      const x=lerp(x0,tx,E.io(p)),y=lerp(y0,ty,E.io(p));
      if(p>.7)grain(x,y,13,p);else{ctx.fillStyle=COL.accent;ell(x,y,9,9);}
      if(i<8){ctx.fillStyle=rgba(COL.accent,.5);ell(160+((S.t*30+i*85)%230),985+((i*41+S.t*13)%250),5,5);}
    }
    ctx.restore();
    label(grow>.2?'葡萄糖 → 晶体':'过饱和糖溶液',540,905,COL.accent);
    fade(safe,()=>{card({x:160,y:1120,w:760,h:150},{bg:COL.panel,border:COL.hot,lw:4});label('一岁以内不能吃蜂蜜',540,1210,COL.hot);});
  };
  HERO.conditions=S=>{
    const seed=S.W(1,'起点',2.0);
    const change=.5+.5*Math.sin(S.u*.85);
    jar(270,410,290,430,.08+.12*change,S.t);jar(800,410,290,430,.82+.12*change,S.t);
    label('结晶较少',270,350,COL.accent);label('结晶较多',800,350,COL.blue);
    label('糖比例 · 温度 · 微粒',540,910,COL.ink);
    const r={x:120,y:980,w:840,h:300};card(r,{bg:COL.panel,rad:30});
    ctx.fillStyle=COL.hot;ell(310,1130,24,24);label('微粒',310,1040,COL.hot);
    for(let i=0;i<20;i++){
      const a=i*2.4,rad=55+Math.floor(i/6)*28,p=clamp(seed*2-i/20),x=310+Math.cos(a)*rad,y=1130+Math.sin(a)*rad;
      const xx=lerp(600+h1(i)*260,x,p),yy=lerp(1010+h1(i*7.7)*220,y,p);grain(xx,yy,11);
      ctx.fillStyle=COL.accent;ell(560+((i*43+S.u*28)%330),1110+Math.sin(S.u+i)*65,6,6);
    }
    label('晶核：结晶起点',690,1040,COL.accent);
    fade(S.B(1,.5,2.2),()=>{label('不凭结晶判真假',540,1300,COL.hot);});
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/920,b.h/800);
    posterBg('#26927A','#103D39',{x:cx,y:cy,rays:0});
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    jar(0,-310,650,640,1,0,false);
    // 一大勺颗粒正从瓶口抬起，主体不做原理图。
    ctx.save();ctx.translate(-70,-270);ctx.rotate(-.3);ctx.fillStyle='#CBD8D4';ell(0,0,190,115);fillR({x:120,y:-20,w:310,h:40},'#98ABAC',20);ctx.fillStyle=CREAM;ell(0,-15,165,90);
    for(let i=0;i<45;i++)grain(-135+h1(i*3.2)*270,-68+h1(i*5.9)*120,9+h1(i)*12);ctx.restore();
    ctx.restore();
  };
})();
