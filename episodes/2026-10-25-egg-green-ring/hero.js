'use strict';
// 同一份熟蛋的化学过程示意；粒子是符号，不是分子结构或实测速率。
(() => {
  const WHITE='#FFF6DC', WHITE_SHADE='#DDD3B5', YOLK='#F3B321', YLIGHT='#FFD45E', RING='#7F8653', SKIN='#EAB694';
  const fade=(a,fn)=>{if(a<=.001)return;ctx.save();ctx.globalAlpha*=clamp(a);fn();ctx.restore();};
  const text=(s,x,y,size=36,c=COL.ink)=>txt(s,x,y,{size,color:c,weight:800,align:'center',base:'middle'});
  function eggPath(){ctx.beginPath();ctx.moveTo(0,-235);ctx.bezierCurveTo(132,-235,194,-63,189,68);ctx.bezierCurveTo(184,220,91,278,0,278);ctx.bezierCurveTo(-91,278,-184,220,-189,68);ctx.bezierCurveTo(-194,-63,-132,-235,0,-235);ctx.closePath();}
  function egg(x,y,k,green=0,angle=0,whole=false){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(k,k);
    ctx.fillStyle=WHITE_SHADE;eggPath();ctx.fill();
    ctx.save();ctx.translate(-4,-9);ctx.scale(.975,.975);ctx.fillStyle=WHITE;eggPath();ctx.fill();ctx.restore();
    if(!whole){
      fade(green,()=>{ctx.fillStyle=RING;ell(0,20,130,130);});
      ctx.fillStyle=YLIGHT;ell(0,20,122-green*8,122-green*8);
      ctx.fillStyle=YOLK;ell(6,28,110-green*8,110-green*8);
      // 固定的细碎蛋黄纹理，不随时间抖动。
      ctx.save();ctx.beginPath();ctx.arc(0,20,105-green*9,0,Math.PI*2);ctx.clip();ctx.globalAlpha*=.45;
      for(let i=0;i<19;i++){const a=i*2.399,r=Math.sqrt(i/19)*104,xx=Math.cos(a)*r,yy=20+Math.sin(a)*r;ctx.fillStyle=i%3?YLIGHT:'#D89414';ell(xx,yy,5+h1(i*4)*8,4+h1(i*7)*7);}ctx.restore();
    }
    ctx.restore();
  }
  function hand(x,y,k,flip=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k*flip,k);ctx.fillStyle=SKIN;
    ctx.beginPath();ctx.moveTo(-68,310);ctx.lineTo(-66,70);ctx.bezierCurveTo(-119,25,-131,-44,-105,-63);ctx.bezierCurveTo(-79,-81,-51,-31,-28,-4);ctx.lineTo(2,-29);ctx.bezierCurveTo(43,-63,96,-27,86,30);ctx.lineTo(66,119);ctx.lineTo(68,310);ctx.closePath();ctx.fill();
    ctx.fillStyle='#F6D7BD';ctx.beginPath();ctx.ellipse(-97,-40,12,18,-.4,0,Math.PI*2);ctx.fill();
    line(25,-10,69,13,'#B27C62',3);line(18,13,67,39,'#B27C62',3);
    line(-24,67,41,88,'#B27C62',3);line(-28,91,35,111,'#B27C62',3);
    fillR({x:-76,y:211,w:154,h:120},COL.blue,12);line(-73,226,75,226,COL.panel,4);ctx.restore();
  }
  function plate(){ctx.fillStyle=COL.panel;ell(540,1070,470,205);ctx.save();ctx.globalAlpha*=.45;ctx.strokeStyle=COL.blue;ctx.lineWidth=7;ctx.beginPath();ctx.ellipse(540,1070,428,165,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
  HERO.moment=S=>{
    const close=S.moment==='close',u=S.u,lift=close?1:E.io(clamp((u-.05)/1.9)),tilt=-.14*lift;
    const ex=lerp(588,700,lift),ey=lerp(1052,754,lift),ek=lerp(.92,1.23,lift);
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();
    fillR({x:0,y:240,w:W,h:1100},'#287E86');
    // 早餐餐垫与盘子，近景；木纹只是静态环境，不扭曲实物。
    fillR({x:55,y:420,w:970,h:920},'#CD985A',22);
    for(let i=0;i<6;i++)line(80,500+i*145,1000,500+i*145,'#B47A44',3,.5);
    fillR({x:85,y:455,w:910,h:835},COL.blue,35,.55);plate();
    egg(276,969,.66,0,-.18); // 留在盘中的对照；另一半由手拿到镜头前。
    egg(ex,ey,ek,1,tilt);
    hand(ex+ek*163,ey+ek*157,.9,1);
    if(!close&&u>2.05&&u<5.8){
      const a=clamp((u-2.05)/.25)*clamp((5.8-u)/.3);
      fade(a,()=>{img('egg',{x:90,y:266,w:420,h:280},{fit:'contain',rad:14});pill('水煮蛋 · 实拍',300,570,{size:30,align:'center',bg:COL.panel,color:COL.ink,h:50});credit('egg',976,1303,{size:31});});
    }
    ctx.restore();
  };
  function legend(){pill('化学过程示意',540,1294,{align:'center',size:28,bg:COL.panel,color:COL.ink,h:38});}
  HERO.reaction=S=>{
    const sulfur=S.W(0,'释放',.7),diffuse=S.W(1,'扩散',1.6),iron=S.W(1,'铁',.4),green=S.W(1,'灰绿色',.7),name=S.W(1,'硫化亚铁',.4),edge=S.B(2,.7),safe=S.B(3,.5);
    const lift=E.out(S.B(0,.8));
    egg(541,542,.91,green,0);
    fade((1-green)*.7,()=>{for(let i=0;i<3;i++){const p=(S.u*.5+i*.33)%1;line(387+i*12,653-p*80,393+i*12,632-p*80,COL.hot,4);}});
    fade(1-safe,()=>{
      text('蛋白',200,400);line(262,414,392,455,COL.ink,3);
      text('蛋黄',840,501);line(782,507,658,541,COL.ink,3);
      fade(iron,()=>{pill('铁',540,565,{align:'center',size:34,bg:COL.sun,color:COL.ink,h:52});});
    });
    // 由同一蛋黄的边缘放大到下半屏；上图保留作为方位参照。
    const r={x:100,y:882,w:880,h:328};
    ctx.save();rr(r,26);ctx.clip();fillR(r,WHITE);
    ctx.fillStyle=YOLK;ctx.fillRect(540,882,440,328);
    fade(green,()=>fillR({x:522,y:882,w:36,h:328},RING));
    // 含硫物从蛋白侧朝交界扩散；铁停在蛋黄一侧，不画铁向外迁移。
    for(let i=0;i<8;i++){
      const travel=clamp(diffuse*1.5-i*.065),yy=938+(i%4)*65+(1-travel)*8*Math.sin(S.u*2+i),x=lerp(180+(i%2)*92+8*Math.cos(S.u*2+i),528,travel);
      fade(sulfur*(1-green*.8),()=>{ctx.fillStyle=COL.blue;ell(x,yy,13,13);});
    }
    fade(iron,()=>{for(let i=0;i<4;i++){ctx.fillStyle=COL.hot;ell(584,938+i*65,15,15);}});
    ctx.restore();
    line(612,646,626,835,COL.dim,3,.7,[10,8]);
    fade(lift,()=>{text('交界处放大',540,839,34);});
    fade(1-safe,()=>{text('蛋白侧',281,920,33,COL.ink);text('蛋黄侧',799,920,33,COL.ink);});
    fade(sulfur*(1-name),()=>pill('含硫气体',280,1241,{align:'center',size:36,bg:COL.blue,color:COL.on,h:57}));
    fade(name*(1-safe),()=>pill('硫化亚铁',540,1241,{align:'center',size:38,bg:COL.mint,color:COL.ink,h:60}));
    // 反应完成后只高亮外缘，不把整个蛋黄改成绿色。
    fade(edge*(1-safe),()=>{ctx.save();ctx.strokeStyle=RING;ctx.lineWidth=8;ctx.beginPath();ctx.arc(541,560,120,Math.PI*1.1,Math.PI*1.1+Math.PI*1.8*clamp(edge));ctx.stroke();ctx.restore();});
    fade(safe,()=>{pill('反应圈本身无害',540,307,{align:'center',bg:COL.mint,color:COL.ink,size:38,h:63});
      const s=S.W(3,'存放不当',.45);fade(s,()=>{fillR({x:160,y:965,w:760,h:180},COL.panel,25);text('存放安全不能靠颜色判断',540,1057,38);});});
    legend();
  };
  HERO.cooling=S=>{
    const cool=S.W(1,'冷却',.95),limit=S.B(2,.6),long=S.W(0,'闷着',1.0),t=S.u;
    text('同样煮熟，处理不同',540,295,42);
    // 保持左右两颗同样形状、同样熟度的蛋，只比较灰绿圈。
    egg(301,600,.83,long);egg(782,600,.83,.08*long*(1-cool));
    pill('继续受热',301,382,{align:'center',size:34,bg:COL.hot,color:COL.on,h:58});
    pill('及时冷却',782,382,{align:'center',size:34,bg:COL.blue,color:COL.on,h:58});
    // 画实际热气和落下的水，动作只做刚性平移。
    for(let i=0;i<3;i++){
      const p=(t*.7+i*.31)%1;fade(.5,()=>{line(246+i*54,933-p*75,252+i*54,889-p*75,COL.hot,8);});
      fade(cool,()=>{const yy=850+((t*1.3+i*.32)%1)*245;ctx.fillStyle=COL.blue;ell(729+i*50,yy,10,17);});
    }
    // 直接画加热/冷却的容器，不用无单位、易误读的柱形高度。
    fillR({x:150,y:1005,w:780,h:185},COL.panel,24);
    text('余热继续',303,1042,34);text(cool>.6?'余热散去':'等待冷却',778,1042,34);
    for(const cx of [303,778]){
      ctx.save();ctx.beginPath();ctx.moveTo(cx-104,1082);ctx.bezierCurveTo(cx-95,1175,cx+95,1175,cx+104,1082);ctx.closePath();ctx.fillStyle=COL.faint;ctx.fill();
      ctx.strokeStyle=COL.ink;ctx.lineWidth=4;ctx.stroke();ctx.restore();
    }
    for(let i=0;i<3;i++){
      const p=(t*.65+i*.33)%1;
      line(261+i*40,1121-p*42,269+i*40,1108-p*42,COL.hot,5,.8);
    }
    fade(cool,()=>{
      ctx.save();ctx.beginPath();ctx.ellipse(778,1096,86,12,0,0,Math.PI*2);ctx.fillStyle=COL.blue;ctx.fill();ctx.restore();
      for(let i=0;i<3;i++){const p=(t*.65+i*.33)%1;ctx.fillStyle=COL.blue;ell(732+i*44,1068+p*28,5,8);}
    });
    fade(limit,()=>pill('都要煮熟，不是改吃半生',540,1232,{align:'center',size:35,bg:COL.sun,color:COL.ink,h:62}));
    legend();
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/440,b.h/600);
    posterBg('#176F8C','#074B72',{x:cx,y:cy,rays:0});
    egg(cx,cy-20,k*.98,S.side===0?0:1,S.side===0?-.12:.1);
  };
})();
