'use strict';
// 定性表面维护示意，非材料磨耗/热冲击试验。物件只作刚体运动和等比缩放。
// 黑笔=结构，红笔=损伤/避免，蓝笔=温和操作/水，黄笔=蛋/油；全片不换。
(() => {
  const TAU=Math.PI*2,STEEL='#AEBAC0',LIGHT='#D7DEE0',SKIN='#D6A27D';
  const L=(s,x,y,n=38,c=COL.ink)=>txt(s,x,y,{size:n,weight:800,color:c,align:'center',base:'middle'});
  const fade=(a,f)=>{if(a<=0)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  const oval=(x,y,rx,ry,c,a=1)=>fade(a,()=>{ctx.fillStyle=c;ell(x,y,rx,ry);});
  const shape=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();};
  const no=(x,y,k=1)=>{ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.beginPath();ctx.arc(0,0,30,0,TAU);ctx.moveTo(-21,21);ctx.lineTo(21,-21);ctx.strokeStyle=COL.hot;ctx.lineWidth=7;ctx.stroke();ctx.restore();};
  function patch(){ctx.beginPath();ctx.moveTo(74,-77);ctx.lineTo(113,-102);ctx.lineTo(162,-83);ctx.lineTo(152,-50);ctx.lineTo(178,-17);ctx.lineTo(138,18);ctx.lineTo(91,4);ctx.lineTo(66,-26);ctx.closePath();}
  function pan(x,y,k=1,r=0,broken=false,egg=0,slide=0,hand=false){
    ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(k,k);
    shape([[-38,237],[-32,310],[32,310],[38,237]],STEEL);
    fillR({x:-34,y:292,w:68,h:226},COL.ink,25);line(-20,315,-20,461,LIGHT,3,.6);oval(0,489,9,14,COL.bg);
    oval(0,9,279,279,COL.ink);oval(0,0,280,280,STEEL);oval(0,-3,268,268,LIGHT);oval(0,-7,255,255,COL.ink);
    // 两道固定弧线表现锅壁与平底；不随时间扭曲轮廓。
    ctx.beginPath();ctx.arc(0,-5,244,3.5,5.3);ctx.strokeStyle=rgba(LIGHT,.58);ctx.lineWidth=4;ctx.stroke();
    ctx.beginPath();ctx.arc(0,-15,213,.3,2.6);ctx.strokeStyle=rgba(LIGHT,.27);ctx.lineWidth=3;ctx.stroke();
    if(broken){
      // 灰色露出的锅体、黑色裂边，与油膜区分；非白纸贴片。
      const a=G.art;G.art=false;patch();ctx.fillStyle='#849399';ctx.fill();
      ctx.save();patch();ctx.clip();for(let i=0;i<9;i++)line(65,-96+i*15,180,-80+i*15,LIGHT,1.5,.30);ctx.restore();
      patch();ctx.strokeStyle=LIGHT;ctx.lineWidth=2;ctx.stroke();
      shape([[74,-77],[92,-86],[86,-65],[66,-26]],COL.ink);G.art=a;
    }
    oval(-30,217,10,10,STEEL);oval(30,217,10,10,STEEL);line(-35,217,-25,217,COL.ink,2);line(25,217,35,217,COL.ink,2);
    if(egg){ctx.save();ctx.translate(-82+slide,-5+slide*.12);ctx.rotate(-.1);ctx.beginPath();ctx.moveTo(-78,6);ctx.bezierCurveTo(-101,-55,-27,-78,4,-59);ctx.bezierCurveTo(62,-75,107,-24,76,19);ctx.bezierCurveTo(88,66,22,74,-12,56);ctx.bezierCurveTo(-59,78,-90,46,-78,6);ctx.fillStyle=COL.panel;ctx.fill();oval(9,-3,37,36,COL.sun);ctx.restore();}
    ctx.restore();
    if(hand){const hx=x-Math.sin(r)*420*k,hy=y+Math.cos(r)*420*k;grip(hx,hy,k,r);}
  }
  function grip(x,y,k,r){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(k,k);
    ctx.beginPath();ctx.moveTo(-27,187);ctx.bezierCurveTo(-23,105,-68,57,-56,1);ctx.bezierCurveTo(-51,-32,-24,-37,-3,-19);ctx.lineTo(31,5);ctx.bezierCurveTo(68,28,44,64,22,88);ctx.lineTo(42,187);ctx.closePath();ctx.fillStyle=SKIN;ctx.fill();
    for(let i=0;i<3;i++){fillR({x:-29-i*3,y:6+i*25,w:68,h:25},SKIN,12);line(-13,27+i*25,23,27+i*25,COL.ink,2,.35);}
    ctx.beginPath();ctx.moveTo(-42,30);ctx.bezierCurveTo(-80,5,-73,-26,-53,-22);ctx.bezierCurveTo(-35,-19,1,18,-7,32);ctx.bezierCurveTo(-17,48,-30,40,-42,30);ctx.fillStyle=SKIN;ctx.fill();
    fillR({x:-28,y:165,w:78,h:35},COL.panel,5);fillR({x:-31,y:196,w:84,h:250},COL.blue,7);ctx.restore();}
  function kitchen(){const art=G.art;G.art=false;fillR({x:0,y:240,w:W,h:1100},mix(COL.blue,COL.bg,.40));
    fillR({x:0,y:728,w:W,h:612},mix(COL.sun,COL.bg,.38));G.art=art;
    for(let i=1;i<5;i++)line(i*250,240,i*250,730,COL.ink,2,.1);line(0,496,W,496,COL.ink,2,.1);
    line(0,728,W,728,COL.ink,4,.3);
    fillR({x:76,y:911,w:920,h:370},STEEL,48);fillR({x:103,y:935,w:865,h:319},COL.bg,40);
    oval(236,1167,34,34,STEEL);for(let i=0;i<4;i++)line(211,1154+i*8,261,1154+i*8,COL.ink,3,.6);
    ctx.beginPath();ctx.moveTo(177,907);ctx.lineTo(177,732);ctx.bezierCurveTo(177,641,316,640,316,738);ctx.lineTo(316,777);ctx.strokeStyle=STEEL;ctx.lineWidth=27;ctx.stroke();}
  HERO.moment=S=>{
    const close=S.moment==='close',m=close?1:E.io(clamp((S.u-.55)/1.65));
    const photo=close?0:clamp((S.u-3.0)/.4)*clamp((7.1-S.u)/.4);
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();kitchen();
    pan(lerp(490,480,photo),lerp(740,1044,photo),lerp(1.13,.55,photo),-.48+m*.34,true,1,-60+m*145,true);
    if(photo>0)fade(photo,()=>{img('pan',{x:110,y:265,w:860,h:430},{fit:'cover',zoom:1.28,focus:[.45,1],rad:18});L('不粘锅 · 实拍',540,748,36);const a=G.art;G.art=false;credit('pan',966,807,{size:34});G.art=a;});
    ctx.restore();
  };
  function section(x,y,w,broken=true,groove=0,oil=0){
    fillR({x,y:y+24,w,h:70},STEEL,9);line(x+8,y+77,x+w-8,y+77,COL.ink,3,.25);
    const left=w*.45,right=w*.65;
    if(broken){fillR({x,y,w:left,h:26},COL.ink,3);fillR({x:x+right,y,w:w-right,h:26},COL.ink,3);shape([[x+left-15,y],[x+left+8,y-13],[x+left+16,y+24],[x+left,y+26]],COL.ink);}
    else {fillR({x,y,w,h:26},COL.ink,3);if(groove>0)line(x+w*.25,y+5,x+w*(.25+groove*.43),y+8,COL.hot,7);}
    if(oil>0)fade(.55,()=>fillR({x,y:y-7,w:w*oil,h:7},COL.sun,2));
  }
  HERO.surface=S=>{
    const next=S.B(1,.5),oil=E.io(S.W(0,'刷油',1.2));
    L(next?'保养不是修补':'缺的不是一层油',540,315,46);
    pan(482,640,.79,-.52,true);
    if(!next){fade(oil,()=>{ctx.save();ctx.translate(580,430);ctx.rotate(.6);fillR({x:-28,y:-72,w:56,h:83},COL.panel,12);fillR({x:-26,y:-46,w:52,h:55},COL.sun,10);fillR({x:-12,y:10,w:24,h:29},COL.panel,4);ctx.restore();oval(553,565,43,16,COL.sun,.55);for(let i=0;i<3;i++){const q=(S.u*.6+i*.3)%1;oval(566,462+q*94,5,9,COL.sun,.6);} });}
    fade(S.W(0,'明显',.4),()=>{line(679,516,785,463,COL.hot,4);L('明显掉皮',790,410,38,COL.hot);});
    section(175,1080,730,true,0,oil);L('涂层',175,1037,34);L('锅体',180,1220,34);L('表面放大示意',672,1220,32);
    fade(S.W(0,'停用',.5),()=>pill('停用 · 更换',540,955,{size:44,bg:COL.hot,color:COL.on,align:'center',h:71}));
    if(next)fade(S.W(1,'完好',.5),()=>L('完好时：尽量减少损伤',540,1290,38,COL.blue));
  };
  function stove(S,heat=.3){
    fillR({x:165,y:925,w:750,h:306},STEEL,30);oval(540,985,233,130,COL.ink);oval(540,985,207,108,COL.bg);
    for(let i=0;i<7;i++){const x=368+i*57,y=981+(i%2)*14;ctx.save();ctx.translate(x,y);ctx.scale(.6,.6);ctx.beginPath();ctx.moveTo(-15,19);ctx.bezierCurveTo(-34,-4,-3,-28,0,-45);ctx.bezierCurveTo(31,-11,24,14,14,20);ctx.fillStyle=COL.hot;ctx.fill();ctx.restore();}
    for(const x of [287,793])fillR({x:x-24,y:965,w:48,h:72},COL.ink,9);
    oval(540,1160,42,42,COL.ink);const a=-2.2+heat*2.4;line(540,1160,540+Math.cos(a)*28,1160+Math.sin(a)*28,LIGHT,5);
  }
  function water(x,y,t,a=1){fade(a,()=>{for(let i=0;i<5;i++){const q=(t*.65+i*.2)%1;line(x+i*12,y+q*150,x+i*12,y+q*150+34,COL.blue,5,.8);}});}
  function tool(x,y,k,r,wood=true){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(k,k);
    fillR({x:-15,y:-198,w:30,h:168},wood?COL.sun:STEEL,13);oval(0,-170,4,8,COL.bg);
    ctx.beginPath();ctx.moveTo(-19,-45);ctx.lineTo(-54,17);ctx.bezierCurveTo(-58,29,58,29,54,17);ctx.lineTo(19,-45);ctx.closePath();ctx.fillStyle=wood?COL.sun:STEEL;ctx.fill();
    for(let i=-1;i<=1;i++)line(i*22,-8,i*25,11,COL.ink,3,.6);ctx.restore();}
  function book(x,y){shape([[x-65,y-45],[x,y-29],[x,y+58],[x-65,y+42]],COL.panel);shape([[x,y-29],[x+65,y-45],[x+65,y+42],[x,y+58]],COL.panel);for(let i=0;i<3;i++){line(x-51,y-20+i*18,x-13,y-10+i*18,COL.ink,3);line(x+13,y-10+i*18,x+51,y-20+i*18,COL.ink,3);}}
  HERO.care=S=>{
    const stage=S.cues.reduce((n,c,i)=>S.t>=c.t0?i:n,0),u=S.t-S.cues[stage].t0;
    if(stage<2){
      L(stage===0?'先把火候放温和':'完好锅也别过热',540,315,46);
      const low=stage===0?1-S.W(0,'中小火',.8):1;stove(S,low*.65+.12);pan(508,728,.79,-.32,false);
      if(stage===0){fade(S.W(0,'中小火',.4),()=>L('日常中小火',540,1280,40,COL.blue));fade(S.W(0,'油',.5),()=>oval(497,720,96,24,COL.sun,.48));no(837,466,.9);L('不空锅干烧',760,398,36,COL.hot);}
      else {const gas=S.W(1,'分解',.5);fade(gas,()=>{for(let i=0;i<5;i++){const q=(u*.18+i*.2)%1;ctx.save();ctx.setLineDash([5,6]);ctx.beginPath();ctx.arc(365+i*84,645-q*170,12,0,TAU);ctx.strokeStyle=COL.hot;ctx.lineWidth=3;ctx.stroke();ctx.restore();}L('分解气体 · 示意',540,440,36,COL.hot);});L('避免过热',540,1280,42,COL.hot);}
    }else if(stage===2){
      L('别让冷热变化太猛',540,315,45);const cool=E.io(S.W(2,'先让它',1.0));
      fillR({x:110,y:1015,w:860,h:230},mix(COL.blue,COL.bg,.88),35);for(let i=0;i<4;i++)line(595+i*59,1040,595+i*59,1195,COL.ink,7,.5);
      pan(lerp(405,630,cool),742,.72,-.35,false);water(340,410,u,1-cool);fade(1-cool,()=>no(430,520,1.1));
      if(cool<.9)L('不热锅冲冷水',540,1257,40,COL.hot);else L('先自然降温',540,1257,42,COL.blue);
      // 温度图标只定性变短，不给未经来源的温度和损伤阈值。
      strokeR({x:865,y:652,w:35,h:240},COL.ink,5,16);fillR({x:873,y:873-(1-cool)*190,w:19,h:20+(1-cool)*190},cool>.5?COL.blue:COL.hot,8);oval(883,909,27,27,cool>.5?COL.blue:COL.hot);
    }else if(stage===3){
      L('推食物，不拿铲切划',540,315,44);pan(297,698,.6,-.28,false);pan(802,698,.6,.28,false);
      const push=S.W(3,'推食物',1.0),cut=S.W(3,'切划',1.15);oval(754+push*41,706,18,12,COL.sun);tool(735+push*41,687,.72,.31,true);
      tool(255+cut*75,701,.72,-.28,false);fade(cut,()=>line(258,709,258+cut*75,720,COL.hot,5));
      L('铁铲切划',290,1030,37,COL.hot);L('木铲推食物',780,1030,37,COL.blue);
      section(125,1140,355,false,cut);section(605,1140,355,false);L('表面放大示意',540,1280,34);
    }else if(stage===4){
      L('泡软，再用软海绵洗',540,315,43);const soak=S.W(4,'泡软',1.25),wash=S.W(4,'软海绵',1.7),pass=clamp(wash);
      fillR({x:95,y:494,w:890,h:760},STEEL,50);fillR({x:120,y:520,w:840,h:706},COL.bg,38);pan(505,808,.83,-.37,false);
      fade(soak*.47,()=>oval(505,799,182,155,COL.blue));
      for(let i=0;i<6;i++){const x=396+i*37,y=780+(i%3)*28;const gone=clamp((pass-(x-365)/300)*5);fade(1-gone,()=>oval(x,y,16,10,COL.sun));}
      if(wash>0){const x=365+pass*300,y=790+Math.sin(pass*Math.PI)*22;ctx.save();ctx.translate(x,y);ctx.rotate(-.18);fillR({x:-62,y:-30,w:124,h:60},COL.blue,15);fillR({x:-61,y:-29,w:122,h:12},COL.panel,8);ctx.restore();for(let i=0;i<6;i++)oval(x-61-i*18,y-20+(i%2)*34,6,6,COL.panel,.7);}
      fade(1-S.W(4,'残渣',.4),()=>{for(let i=0;i<8;i++){ctx.beginPath();ctx.arc(241+(i%3)*11,430+Math.floor(i/3)*12,27,i*.7,i*.7+4);ctx.strokeStyle=STEEL;ctx.lineWidth=4;ctx.stroke();}no(285,456,.8);});L('降温后再洗',540,1290,37,COL.blue);
    }else{
      L('洗净后，再检查锅面',540,315,44);pan(499,655,.8,-.4,false);
      line(389,651,214,1051,COL.ink,3,.55,[8,8]);line(589,628,817,1051,COL.ink,3,.55,[8,8]);
      section(110,1075,370,false,.48);section(610,1075,370,true);
      L('浅擦痕',292,1010,37);L('明显掉皮',792,1010,37,COL.hot);
      fade(S.W(5,'说明书',.5),()=>{book(250,1230);L('看说明书',414,1240,34,COL.blue);});L('停用更换',790,1240,39,COL.hot);
    }
  };
  for(const name of ['surface','care']){const draw=HERO[name];HERO[name]=S=>{ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();try{draw(S);}finally{ctx.restore();}};}
  HERO.cover=S=>{const b=S.box,k=Math.min(b.w/940,b.h/820),cx=b.x+b.w/2,cy=b.y+b.h/2;posterBg('#207DA3','#125A7D',{x:cx,y:cy,rays:0});ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);pan(-40,-78,1.14,-.48,true,0,0,true);ctx.restore();};
})();
