'use strict';
// 油滴与表面活性剂均为二维界面示意，不是分子结构或实际油滴数量。
(() => {
  const OIL='#E7A72D', OIL_DARK='#AA681A', SKIN='#DCA684', GREEN='#328C68';
  const fade=(a,f)=>{if(a<0.002)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  const text=(s,x,y,size=36,c=COL.ink)=>txt(s,x,y,{size,weight:800,color:c,align:'center',base:'middle'});
  const circle=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
  const ring=(x,y,r,c,w=4)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();};
  function path(points,c,w=5){ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.restore();}
  function plate(x,y,r){
    ctx.save();ctx.shadowColor=rgba(COL.ink,.2);ctx.shadowBlur=20;ctx.shadowOffsetY=12;
    const g=ctx.createRadialGradient(x-r*.3,y-r*.4,r*.1,x,y,r);g.addColorStop(0,'#FFFEF9');g.addColorStop(.73,'#E7ECE5');g.addColorStop(.88,'#FAFCF3');g.addColorStop(1,'#BCCEC7');
    circle(x,y,r,g);ctx.shadowColor='transparent';ctx.shadowOffsetY=0;ring(x,y,r*.79,'#B7C6C1',r*.014);ring(x,y,r*.94,'#F6FCF6',r*.012);ctx.restore();
  }
  function oil(x,y,r,a=1){fade(a,()=>{const g=ctx.createRadialGradient(x-r*.3,y-r*.4,1,x,y,r);g.addColorStop(0,'#FAD769');g.addColorStop(.8,OIL);g.addColorStop(1,OIL_DARK);circle(x,y,r,g);ctx.save();ctx.strokeStyle=rgba('#FFF2B0',.85);ctx.lineWidth=Math.max(2,r*.07);ctx.lineCap='round';ctx.beginPath();ctx.arc(x,y,r*.66,-2.7,-1.4);ctx.stroke();ctx.restore();});}
  function slick(x,y,r,a=1){
    fade(a,()=>{ctx.save();ctx.translate(x,y);ctx.scale(r,r);
      ctx.beginPath();ctx.moveTo(-.97,-.25);ctx.bezierCurveTo(-1.04,-.8,-.45,-.94,-.07,-.72);ctx.bezierCurveTo(.27,-.95,.87,-.66,.82,-.18);ctx.bezierCurveTo(1.06,.18,.54,.83,.12,.69);ctx.bezierCurveTo(-.4,.91,-.96,.5,-.97,-.25);ctx.closePath();const sheen=ctx.createLinearGradient(-1,-1,.8,1);sheen.addColorStop(0,rgba('#F3CB59',.28));sheen.addColorStop(.45,rgba(OIL,.48));sheen.addColorStop(1,rgba(OIL,.21));ctx.fillStyle=sheen;ctx.fill();ctx.strokeStyle=rgba(OIL_DARK,.25);ctx.lineWidth=.008;ctx.stroke();
      ctx.strokeStyle=rgba('#FFF9D5',.95);ctx.lineWidth=.022;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-.68,-.3);ctx.bezierCurveTo(-.53,-.61,-.3,-.6,-.12,-.5);ctx.moveTo(.24,.42);ctx.bezierCurveTo(.39,.4,.58,.24,.62,.08);ctx.stroke();ctx.restore();});
  }
  function sponge(x,y,k=1,angle=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(k,k);
    fillR({x:-124,y:-53,w:248,h:124},'#DDBD4C',22);fillR({x:-126,y:-62,w:252,h:76},GREEN,18);
    for(let i=0;i<42;i++){const xx=-113+h1(i*3.1)*220,yy=-52+h1(i*7.9)*53;path([[xx,yy],[xx+5,yy-3]],i%2?'#6BAA7A':'#236C50',3);}
    for(let i=0;i<13;i++)circle(-105+i*17,40+h1(i*2.4)*14,3,'#B09132');ctx.restore();
  }
  function palm(x,y,k=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(-.22);
    fillR({x:-55,y:-5,w:115,h:340},SKIN,43);
    fillR({x:-94,y:-93,w:180,h:148},SKIN,53);
    // 四个手指有独立关节，压在海绵上沿，不跨过整个盘面。
    for(let j=0;j<4;j++){const xx=-87+j*42;fillR({x:xx,y:-174+(j===0?30:j===3?16:0),w:37,h:128},SKIN,18);path([[xx+6,-85],[xx+29,-85]],'#B67E65',2);}
    fillR({x:65,y:-30,w:42,h:105},SKIN,20);fillR({x:-59,y:130,w:125,h:225},'#3B6578',13);ctx.restore();
  }
  function bottle(x,y,k=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);fillR({x:-65,y:-85,w:130,h:210},'#238A66',27);fillR({x:-33,y:-130,w:66,h:65},'#27815F',13);fillR({x:-41,y:-147,w:82,h:31},'#E6D2A4',6);
    const g=ctx.createLinearGradient(-65,0,65,0);g.addColorStop(0,rgba('#D5FFE1',.2));g.addColorStop(.35,rgba('#D5FFE1',.42));g.addColorStop(1,rgba('#D5FFE1',0));fillR({x:-51,y:-65,w:100,h:166},g,20);ctx.restore();
  }
  function sink(){
    fillR({x:0,y:240,w:W,h:1100},'#28676B');
    const g=ctx.createLinearGradient(55,0,1025,0);g.addColorStop(0,'#789A9A');g.addColorStop(.26,'#B9CECC');g.addColorStop(.7,'#719190');g.addColorStop(1,'#436A6C');fillR({x:48,y:435,w:984,h:870},g,70);
    strokeR({x:72,y:457,w:936,h:824},'#335B60',12,61);
    // 固定水龙头，粗金属管有高光，纯平移的水流，不扭曲主体。
    path([[200,440],[200,322],[244,286],[402,286],[450,329],[450,374]],'#91B9B8',57);
    path([[188,434],[188,323],[236,299],[400,299],[438,332],[438,369]],'#D1E2DE',12);
    fillR({x:147,y:418,w:107,h:29},'#537A7C',9);
  }
  function stream(x,y0,y1,u,a=1){
    fade(a,()=>{fillR({x:x-19,y:y0,w:38,h:y1-y0},rgba('#7ED6E0',.4),15);for(let j=0;j<8;j++){const yy=y0+((u*320+j*73)%(Math.max(2,y1-y0)));path([[x-9,yy],[x-9,Math.min(y1,yy+38)]],rgba('#E5FAF4',.75),4);}});
  }
  HERO.moment=S=>{
    const close=S.moment==='close',u=S.u;
    const wipe=close?1:E.io(clamp((u-.25)/1.05)),leftwipe=close?1:E.io(clamp((u-.85)/1.1));
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();sink();plate(540,850,367);
    // 同一个盘子左半清水仍留油，右半先擦洗再冲走；不是滴下就自动消失。
    ctx.save();ctx.beginPath();ctx.arc(540,850,285,0,Math.PI*2);ctx.clip();
    slick(456,816,205,1-leftwipe);slick(633,853,165,1-wipe);
    fade(1-wipe,()=>{slick(680,744,53);slick(655,1000,46);});
    fade(wipe,()=>{for(let j=0;j<8;j++){const p=clamp((u-.65)/1.7);oil(lerp(626,430+(j%3)*67,p),lerp(844,1000+Math.floor(j/3)*52,p),16,close?0:Math.sin(Math.PI*p));}});ctx.restore();
    bottle(885,365,.8);
    if(!close){
      const putAway=E.io(clamp((u-2.25)/.8));
      stream(450,376,lerp(650,1210,putAway),u,.9);
      // 先擦右半、再擦左半，随后把海绵放到一边，让冲洗接上动作。
      const sx=lerp(lerp(828,643,wipe)-leftwipe*155,822,putAway),sy=lerp(lerp(1100,800,wipe)+30*Math.sin(wipe*Math.PI*2),1150,putAway);
      sponge(sx,sy,lerp(1,.67,putAway),-.15);fade(1-putAway,()=>palm(sx+31,sy+117,.78));
      if(u>3.5&&u<6.9){img('washsoap',{x:92,y:272,w:320,h:214},{fit:'cover',rad:14});pill('洗洁精 · 实拍',252,528,{align:'center',size:30,h:49,bg:COL.panel,color:COL.ink});credit('washsoap',970,1297,{size:25});}
    }else{ sponge(822,1150,.67,-.2); }
    ctx.restore();
  };
  // 头/尾是界面取向的符号，不对应某一种化学结构；头在水侧、尾在油侧。
  function molecule(x,y,a,k=1,head=COL.blue){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(k,k);
    path([[-29,0],[-19,-5],[-9,5],[0,-5],[11,0]],COL.hot,7);circle(22,0,13,head);ring(22,0,13,COL.ink,2);ctx.restore();
  }
  function coated(x,y,r,alpha=1,small=false){fade(alpha,()=>{const n=small?8:16,k=small?.47:1.05;for(let j=0;j<n;j++){const a=j*Math.PI*2/n;molecule(x+Math.cos(a)*(r+12*k),y+Math.sin(a)*(r+12*k),a,k);}});}
  const dots=Array.from({length:7},(_,j)=>{const a=j*Math.PI*2/7+.1;return {x:Math.cos(a)*183,y:Math.sin(a)*178,r:43+(j%3)*5};});
  // 分裂前后保持示意图的总油面积，避免把“分散”画成油凭空变少。
  const radiusScale=158/Math.sqrt(dots.reduce((sum,d)=>sum+d.r*d.r,0));
  dots.forEach(d=>{d.r*=radiusScale;});
  function bath(){plate(540,730,342);circle(540,730,268,rgba(COL.blue,.12));text('同一个油盘',540,305,35);}
  HERO.interface=S=>{
    const split=E.io(S.W(0,'擦开',.85)),merge=E.io(S.W(0,'碰到',.85));
    const detail=E.io(S.B(1,.9)),parts=E.out(S.W(1,'分子',.6)),orient=E.out(S.W(2,'亲油的一头',1));
    const named=S.W(3,'表面活性剂',.4);
    bath();
    fade(1-detail,()=>{
      const sep=split*(1-merge),bigR=158*Math.sqrt(Math.max(0,1-sep));if(bigR>1)oil(540,730,bigR);
      dots.forEach(d=>{const rr=d.r*Math.sqrt(sep);if(rr>1)oil(540+d.x*sep,730+d.y*sep,rr);});
      text('油滴',540,424,37,OIL_DARK);
      if(merge>.5)pill('清水里又聚回来',540,1155,{align:'center',size:38,h:70,bg:COL.panel,color:COL.ink});
      else if(split>.01){sponge(lerp(360,700,split),1095,.64,-.15);text('擦开',540,1210,40);}
    });
    fade(detail,()=>{
      oil(540,730,158);coated(540,730,158,orient);
      // 先看一根放大的符号，再把同样的符号排到油水交界处；不用陌生术语解释陌生术语。
      fade(parts*(1-orient),()=>molecule(540,1100,0,2.2));
      if(orient<.7){
        text('亲近油',339,1215,39,COL.hot);text('亲近水',747,1215,39,COL.blue);
        path([[385,1180],[480,1132]],COL.hot,4);path([[705,1180],[590,1132]],COL.blue,4);
      }else{
        text('油',540,730,68,OIL_DARK);text('水',827,708,48,COL.blue);
        text('接触油',304,1120,39,COL.hot);text('留在水里',761,1120,39,COL.blue);
        path([[338,1083],[420,858]],COL.hot,4);path([[763,1083],[684,936]],COL.blue,4);
      }
      fade(named,()=>pill('表面活性剂',540,374,{align:'center',size:42,h:73,bg:COL.accent,color:COL.on}));
      fade(S.W(3,'分散',.4),()=>text('帮油分散',540,1230,40));
    });
  };
  HERO.rinse=S=>{
    const split=E.io(S.W(0,'打散',1.1)),keep=S.W(0,'保持分散',.4),notice=S.B(1,.4);
    const water=S.W(2,'清水',.5),rinse=E.io(S.W(2,'随着水流',2.1)),limit=S.B(3,.65);
    bath();
    fade(water,()=>{stream(540,415,1230,S.u,1);ring(540,1264,40,COL.dim,8);for(let i=-2;i<=2;i++)path([[515,1264+i*9],[565,1264+i*9]],COL.dim,3);});
    // 接住上一场同一颗大油滴，擦洗后才分小；保持分散时留一拍，不立刻冲走。
    const bigR=158*Math.sqrt(Math.max(0,1-split));if(bigR>1){oil(540,730,bigR);coated(540,730,bigR,1-split);}
    dots.forEach((d,j)=>{
      const drift=10*Math.sin(S.u*.75+j),startX=540+(d.x+drift)*split,startY=730+d.y*split;
      // 先沿水流下移，离开盘沿后才汇向排水口；不把小滴同时挤成一大团。
      const y=startY+rinse*950,funnel=clamp((y-1050)/210),x=lerp(startX,540,funnel),r=d.r*Math.sqrt(split);
      fade(1-clamp((y-1220)/50),()=>{if(r>1){oil(x,y,r);coated(x,y,r,split,true);}});
    });
    fade(1-notice,()=>{sponge(lerp(350,710,split),1110,.64,-.15);if(split<.98)text('擦洗',540,1220,40);});
    fade(keep*(1-notice),()=>text('保持分散',540,1175,44));
    fade(notice*(1-water),()=>text('油还在水里',540,1175,44));
    fade(water,()=>pill('随水离开盘子',540,374,{align:'center',size:40,h:70,bg:COL.panel,color:COL.ink}));
    if(limit>.05){
      fade(limit,()=>{img('washing',{x:100,y:425,w:370,h:247},{fit:'cover',rad:13});pill('洗盘子 · 实拍',285,717,{align:'center',size:32,h:54,bg:COL.panel,color:COL.ink});credit('washing',965,1305,{size:24});});
    }
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/900,b.h/760);
    posterBg('#167D82','#06464D',{x:cx,y:cy,rays:0});ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    plate(0,0,350);
    // 真实对象：一只擦洗到一半的油盘。只留盘子与海绵，不在封面讲微观原理。
    ctx.save();ctx.beginPath();ctx.arc(0,0,270,0,Math.PI*2);ctx.clip();slick(-95,-26,195);slick(-155,165,48);slick(60,-174,37);ctx.restore();
    sponge(165,87,1.13,-.4);ctx.restore();
  };
})();
