'use strict';
// 正反面、光照与蒸发均为定性示意，不是褪色幅度或干燥计时实验。
(() => {
  const TAU=Math.PI*2, CLOTH='#195C68', INNER='#3F7882', SEAM='#BAD2CC';
  const L=(s,x,y,size=36,c=COL.ink)=>txt(s,x,y,{size,weight:800,color:c,align:'center',base:'middle'});
  const fade=(a,fn)=>{if(a<=0)return;ctx.save();ctx.globalAlpha*=clamp(a);fn();ctx.restore();};
  const dot=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=c;ctx.fill();};
  const path=()=>{ctx.beginPath();ctx.moveTo(-62,-198);ctx.lineTo(-135,-177);ctx.lineTo(-216,-77);ctx.lineTo(-157,-21);ctx.lineTo(-115,-66);ctx.lineTo(-115,229);ctx.quadraticCurveTo(0,243,115,229);ctx.lineTo(115,-66);ctx.lineTo(157,-21);ctx.lineTo(216,-77);ctx.lineTo(135,-177);ctx.lineTo(62,-198);ctx.quadraticCurveTo(0,-145,-62,-198);ctx.closePath();};
  function shirt(x,y,k=1,inside=false,tilt=0,wet=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(k,k);
    // 衣架与领口相接，肩线、袖口、缝份与下摆让正反面可辨。
    ctx.beginPath();ctx.moveTo(-131,-171);ctx.lineTo(0,-246);ctx.lineTo(131,-171);ctx.closePath();ctx.strokeStyle=COL.ink;ctx.lineWidth=7;ctx.lineJoin='round';ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,-246);ctx.lineTo(0,-273);ctx.bezierCurveTo(0,-302,35,-303,35,-280);ctx.stroke();
    path();ctx.fillStyle=inside?INNER:CLOTH;ctx.fill();
    ctx.save();path();ctx.clip();
    // 无变形的裁片明暗与织纹，保持两件同款比例。
    ctx.globalAlpha*=.25;ctx.fillStyle=COL.ink;ctx.beginPath();ctx.moveTo(-116,-62);ctx.lineTo(-87,-82);ctx.lineTo(-82,242);ctx.lineTo(-116,242);ctx.fill();ctx.globalAlpha/=.25;
    ctx.globalAlpha*=.12;ctx.fillStyle=COL.panel;ctx.beginPath();ctx.moveTo(47,-171);ctx.lineTo(72,-162);ctx.lineTo(82,232);ctx.lineTo(47,235);ctx.fill();ctx.globalAlpha/=.12;
    for(let i=0;i<15;i++)line(-230,-180+i*29,230,-180+i*29,SEAM,.7,.11);
    if(wet>0){ctx.globalAlpha*=wet*.19;ctx.fillStyle=COL.blue;ctx.fillRect(-116,-160,232,400);ctx.globalAlpha/=(wet*.19);}
    ctx.restore();
    ctx.lineCap='round';ctx.lineWidth=inside?8:4;ctx.strokeStyle=inside?SEAM:mix(CLOTH,SEAM,.30);
    ctx.beginPath();ctx.moveTo(-60,-195);ctx.quadraticCurveTo(0,-134,60,-195);ctx.stroke();
    ctx.setLineDash(inside?[9,7]:[5,6]);
    ctx.beginPath();ctx.moveTo(-125,-171);ctx.lineTo(-94,-128);ctx.lineTo(-104,218);ctx.moveTo(125,-171);ctx.lineTo(94,-128);ctx.lineTo(104,218);ctx.moveTo(-112,216);ctx.quadraticCurveTo(0,229,112,216);ctx.moveTo(-205,-80);ctx.lineTo(-155,-35);ctx.moveTo(205,-80);ctx.lineTo(155,-35);ctx.stroke();ctx.setLineDash([]);
    if(inside){fillR({x:-17,y:-167,w:34,h:46},COL.panel,3);line(-9,-150,9,-150,COL.dim,3);line(-9,-141,6,-141,COL.dim,3);fillR({x:96,y:123,w:29,h:46},COL.panel,3);line(102,135,117,135,COL.dim,2);line(102,144,117,144,COL.dim,2);}
    else {ctx.strokeStyle=mix(CLOTH,SEAM,.48);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(29,-103);ctx.lineTo(89,-103);ctx.lineTo(87,-43);ctx.quadraticCurveTo(58,-24,31,-43);ctx.closePath();ctx.stroke();line(31,-94,87,-94,mix(CLOTH,SEAM,.45),2);}
    ctx.restore();
  }
  function sun(x,y,r=40,t=0){dot(x,y,r,COL.sun);for(let i=0;i<10;i++){const a=i*TAU/10+t*.025;line(x+Math.cos(a)*(r+13),y+Math.sin(a)*(r+13),x+Math.cos(a)*(r+28),y+Math.sin(a)*(r+28),COL.sun,6);}}
  function light(x1,y1,x2,y2,t,alpha=1,dashed=false){ctx.save();ctx.globalAlpha*=alpha;if(dashed)ctx.setLineDash([10,13]);line(x1,y1,x2,y2,COL.sun,5);ctx.setLineDash([]);const q=(t*.32)%1;dot(lerp(x1,x2,q),lerp(y1,y2,q),7,COL.sun);ctx.restore();}
  function breeze(x,y,w,t,a=1){ctx.save();ctx.globalAlpha*=a;for(let j=0;j<3;j++){const off=((t*.2+j*.28)%1)*w;ctx.beginPath();ctx.moveTo(x+off,y+j*38);ctx.bezierCurveTo(x+off+28,y-18+j*38,x+off+71,y+18+j*38,x+off+101,y+j*38);ctx.strokeStyle=COL.blue;ctx.lineWidth=5;ctx.stroke();}ctx.restore();}
  function water(x,y,t,k=1){for(let i=0;i<10;i++){const q=(t*.20+i*.133)%1;fade(Math.sin(q*Math.PI)*.56*k,()=>{dot(x+Math.sin(i*2.3)*64+q*150,y-q*180,6,COL.blue);});}}
  function balcony(){fillR({x:0,y:240,w:1080,h:1100},mix(COL.mint,COL.bg,.73));fillR({x:68,y:300,w:944,h:805},mix(COL.panel,COL.blue,.13),22);line(70,340,1010,340,COL.ink,10);line(68,305,68,1318,COL.dim,10);line(1012,305,1012,1318,COL.dim,10);fillR({x:0,y:1200,w:1080,h:140},mix(COL.accent,COL.bg,.55));for(let i=0;i<6;i++)line(50+i*195,1160,50+i*195,1340,COL.dim,6,.42);line(0,1160,1080,1160,COL.dim,9);}
  HERO.moment=S=>{
    const close=S.moment==='close',u=S.u,hook=close?1:E.io(clamp(u/2.7));
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();balcony();sun(890,440,50,S.t);
    // 衣架平移升起并扣上晾衣杆，不把整件衣服非等比挤成翻面动画。
    shirt(322,lerp(910,740,hook),1.14,false,-.025,0);shirt(774,lerp(925,740,hook),1.14,true,.025,0);
    line(90,390,990,390,COL.ink,9);fillR({x:784,y:365,w:30,h:58},COL.sun,5);line(799,373,799,414,COL.dim,4);
    // 第一视角扶住衣摆：手腕从下方接入，拇指覆盖布料前缘；随后撤手。
    const handOut=close?1:E.io(clamp((u-2.6)/1.1));
    if(handOut<1){ctx.save();ctx.translate(848+handOut*300,lerp(1110,1030,hook)+handOut*180);ctx.rotate(-.13);fillR({x:4,y:140,w:115,h:380},COL.accent,23);fillR({x:9,y:-10,w:105,h:198},'#DCAB89',35);fillR({x:-22,y:-45,w:58,h:116},'#E7B999',23);line(27,0,49,45,'#B47F61',3);ctx.restore();}
    breeze(130,1070,650,S.t,.55);
    if(!close&&u<3.9){img('laundry',{x:83,y:248,w:327,h:218},{fit:'contain',rad:9});L('晾衣 · 实拍',245,488,28);credit('laundry',980,1310,{size:24});}
    ctx.restore();
  };
  function pair(S,showLabels=true,lit=true){
    L('正晒',292,379,40);L('反晒',788,379,40);
    line(110,414,970,414,COL.dim,5,.6);
    shirt(292,674,.92,false,0,0);shirt(788,674,.92,true,0,0);
    if(showLabels){L('外表朝外',292,937,34);L('贴身面朝外',788,937,34);}
    // 太阳沿衣物正面投光，阴干段不再保留直射光线。
    if(lit){sun(540,473,30,S.t);light(510,493,384,604,S.t,.72);light(570,493,693,604,S.t,.72);}
  }
  function section(x,y,inside,t,a=1){
    fade(a,()=>{
      const top=inside?INNER:CLOTH,bottom=inside?CLOTH:INNER;
      fillR({x:x-151,y:y,w:302,h:22},top,5);fillR({x:x-151,y:y+31,w:302,h:22},bottom,5);
      L(inside?'贴身面受光':'外表受光',x,y-156,31);L(inside?'外表在背面':'贴身面在背面',x,y+91,29,COL.dim);
      for(let i=0;i<3;i++){light(x-105+i*100,y-130,x-105+i*100,y-5,t+i*.7,.9);if(inside)light(x-105+i*100,y+22,x-105+i*100,y+53,t+i*.7,.25,true);}
    });
  }
  HERO.colour=S=>{
    const chemistry=S.t>=S.cues[1].t0,reverse=S.t>=S.cues[2].t0,shade=S.t>=S.cues[3].t0;
    L(shade?'反晒也要看洗标':reverse?'保护穿出去那面':chemistry?'光照如何影响颜色':'同款上衣，翻出不同面',540,294,43);
    pair(S,!reverse,!shade);
    if(!chemistry){
      const p=S.W(0,'翻出来',.7);fade(1-p,()=>{L('胸前口袋',292,1041,34);L('内侧缝线 / 标签',788,1041,34);});fade(p,()=>{section(292,1140,false,S.t);section(788,1140,true,S.t);});
    }else if(!reverse){
      const p=S.W(1,'变淡',1.1);line(354,771,416,998,COL.dim,3,.7);
      fillR({x:136,y:1014,w:808,h:243},mix(COL.panel,COL.bg,.17),20);
      L('染料受光变化示意',540,1054,34);sun(218,1150,29,S.t);
      for(let i=0;i<5;i++){const x=354+i*116;light(252,1131,x,1148,S.t+i*.2,.35);dot(x,1181,24,mix(CLOTH,COL.panel,p*i/4));if(i<4)arrow(x+32,1181,x+76,1181,COL.dim,3,.5,8);}
      L(p>.5?'颜色可能变淡':'累积受光',540,1285,33,p>.5?COL.hot:COL.dim);
    }else if(!shade){
      section(292,1144,false,S.t);section(788,1144,true,S.t);
      L('减少外表直射，不是完全遮光',540,1290,32,COL.hot);
    }else{
      const p=S.W(3,'阴干',.7);
      // 阴干用屋檐遮挡太阳直射，不能用翻面替代。
      sun(540,367,24,S.t);
      fade(p,()=>{fillR({x:100,y:426,w:880,h:32},COL.dim,6);fillR({x:120,y:463,w:840,h:420},COL.ink,0,.13);});
      fillR({x:229,y:1035,w:622,h:218},COL.panel,15);line(332,1044,391,975,COL.dim,3);
      L('洗标要求',540,1081,35);L('阴干',540,1153,67,COL.ink);fade(p,()=>L('避开阳光直晒',540,1286,34,COL.accent));
    }
  };
  HERO.dry=S=>{
    const open=S.t>=S.cues[1].t0,k=open?E.io(S.W(1,'撑开',1.1)):0;
    L(open?'撑开、留缝，水汽才好走':'干得快吗？还看蒸发条件',540,297,42);
    // 上面保留同款正反面；下面把挤着的衣物实际平移分开。
    shirt(288,616,.68,false,0,.7);shirt(792,616,.68,true,0,.7);
    water(288,698,S.t,.6);water(792,698,S.t+1,.6);
    if(!open){
      L('正晒',288,828,34);L('反晒',792,828,34);L('不能仅凭翻面判断快慢',540,927,36,COL.hot);
      const p=S.W(0,'天气',.5);fade(p,()=>{sun(254,1080,36,S.t);breeze(420,1047,210,S.t,.9);fillR({x:747,y:1019,w:140,h:140},CLOTH,7);for(let j=0;j<6;j++){line(754+j*24,1025,754+j*24,1152,SEAM,4,.7);line(752,1028+j*24,881,1028+j*24,SEAM,4,.7);}L('天气',254,1210,34);L('通风',540,1210,34);L('布料',817,1210,34);});
    }else{
      L('同样要避免挤在一起',540,846,36);
      line(102,920,978,920,COL.dim,6);
      const xs=[lerp(443,222,k),540,lerp(637,858,k)];
      xs.forEach((x,i)=>shirt(x,1100,.40,i===1,0,.75));
      if(k>.04){breeze(126,1067,750,S.t,k);for(const x of xs)water(x,1170,S.t+x*.001,k);}
      fade(k,()=>{arrow(323,1261,439,1261,COL.blue,5,.8,13);arrow(641,1261,757,1261,COL.blue,5,.8,13);L('留出空隙',540,1290,32,COL.blue);});
    }
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/510,b.h/600);
    posterBg('#177D76','#0D504E',{x:cx,y:cy,rays:0});
    ctx.save();ctx.translate(cx,cy+10);ctx.scale(k,k);shirt(0,18,1.05,S.side===1,S.side===1?.045:-.045,0);ctx.restore();
  };
})();
