'use strict';
// 定性水重示意，不是人体成分比例、减脂实验或称重数值。
// 三支笔固定分工：黑=人物/秤结构，蓝=水分，红=不可等同与安全边界。
(() => {
  const TAU=Math.PI*2;
  const L=(s,x,y,size=36,c=COL.ink)=>txt(s,x,y,{size,weight:800,color:c,align:'center',base:'middle'});
  const fade=(a,fn)=>{if(a<=0)return;ctx.save();ctx.globalAlpha*=clamp(a);fn();ctx.restore();};
  const dot=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=c;ctx.fill();};
  function drop(x,y,r=19,a=1){fade(a,()=>{ctx.beginPath();ctx.moveTo(x,y-r*1.4);ctx.bezierCurveTo(x-r*.7,y-r*.2,x-r,y+r*.3,x-r*.55,y+r*.78);ctx.bezierCurveTo(x,y+r*1.27,x+r,y+r*.7,x+r*.55,y);ctx.closePath();ctx.fillStyle=COL.blue;ctx.fill();});}
  function dial(x,y,r,loss=0,labels=false){
    ctx.save();ctx.translate(x,y);
    dot(0,0,r,COL.panel);ctx.beginPath();ctx.arc(0,0,r-12,Math.PI*1.08,Math.PI*1.92);ctx.strokeStyle=COL.ink;ctx.lineWidth=5;ctx.stroke();
    for(let i=0;i<15;i++){const a=Math.PI*(1.12+i*.76/14),q=i%7===0?26:15;line(Math.cos(a)*(r-19),Math.sin(a)*(r-19),Math.cos(a)*(r-19-q),Math.sin(a)*(r-19-q),COL.ink,i%7===0?5:3,.8);}
    const before=-Math.PI*.5;line(Math.cos(before)*(r-15),Math.sin(before)*(r-15),Math.cos(before)*(r-44),Math.sin(before)*(r-44),COL.dim,7,.55);
    const a=before-loss*.28;line(0,20,Math.cos(a)*(r-38),Math.sin(a)*(r-38),COL.hot,8);dot(0,20,13,COL.ink);
    if(labels){L('运动前',r*.74,-r*.92,27,COL.dim);line(8,-r+24,r*.25,-r*.9,COL.dim,3);}
    ctx.restore();
  }
  function scale(x,y,k=1,loss=0,feet=false){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    fillR({x:-325,y:-240,w:650,h:500},COL.ink,78,.14);
    fillR({x:-325,y:-255,w:650,h:490},COL.panel,70);
    // 厚边、接缝、底脚和左右止滑踏面；刻线无数字，避免伪造减重幅度。
    line(-285,215,285,215,COL.ink,5,.7);
    for(const s of [-1,1]){fillR({x:s*185-83,y:-15,w:166,h:208},COL.ink,28,.12);for(let i=0;i<8;i++)line(s*185-60,8+i*22,s*185+60,8+i*22,COL.ink,2,.3);fillR({x:s*247-29,y:232,w:58,h:18},COL.ink,6);}
    dial(0,-112,116,loss);
    if(feet){for(const s of [-1,1]){ctx.save();ctx.translate(s*168,112);ctx.rotate(-s*.07);fillR({x:-67,y:-58,w:134,h:257},COL.ink,58);fillR({x:-58,y:-52,w:116,h:235},COL.panel,51);line(-43,76,43,76,COL.dim,5);for(let i=0;i<4;i++)line(-41,100+i*14,41,100+i*14,COL.dim,2,.6);fillR({x:-58,y:170,w:116,h:190},COL.ink,8);ctx.restore();}}
    ctx.restore();
  }
  function floor(){
    fillR({x:0,y:240,w:1080,h:1100},mix(COL.blue,COL.bg,.68));
    for(let i=0;i<6;i++)line(0,330+i*190,1080,330+i*190,COL.blue,3,.17);
    for(let i=0;i<5;i++)line(40+i*270,240,40+i*270,1340,COL.blue,3,.17);
    fillR({x:60,y:270,w:220,h:280},COL.ink,16,.10); // 运动垫边角
    for(let i=0;i<5;i++)line(79,310+i*48,260,310+i*48,COL.ink,3,.25);
  }
  function clothHand(x,y,k=1,t=0){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(-.08);
    // 完整短袖轮廓、领口和下摆，避免汗湿衣角被看成毛巾/卡片。
    ctx.beginPath();ctx.moveTo(-43,-163);ctx.lineTo(-112,-134);ctx.lineTo(-168,-50);ctx.lineTo(-120,-17);ctx.lineTo(-91,-55);ctx.lineTo(-91,139);ctx.lineTo(104,139);ctx.lineTo(104,-55);ctx.lineTo(133,-17);ctx.lineTo(177,-50);ctx.lineTo(121,-134);ctx.lineTo(48,-163);ctx.quadraticCurveTo(4,-112,-43,-163);ctx.closePath();ctx.fillStyle=COL.blue;ctx.fill();
    ctx.beginPath();ctx.moveTo(-38,-155);ctx.quadraticCurveTo(4,-105,43,-155);ctx.strokeStyle=COL.ink;ctx.lineWidth=5;ctx.stroke();
    line(-83,119,95,119,COL.ink,4);line(-150,-51,-125,-33,COL.ink,4);line(139,-35,162,-51,COL.ink,4);line(-78,-28,-67,101,COL.ink,3,.4);
    // 同一件上衣的固定湿痕，水滴以刚体位移落下。
    for(let i=0;i<3;i++)drop(-52+i*46,6+i*28,15,.8);
    fillR({x:70,y:44,w:88,h:258},COL.ink,18);fillR({x:47,y:-16,w:111,h:147},COL.panel,37);fillR({x:-4,y:-24,w:96,h:47},COL.panel,22);line(61,15,104,26,COL.ink,3);line(78,42,137,48,COL.dim,3);
    const q=(t*.45)%1;drop(-85,128+q*70,14,1-q);
    ctx.restore();
  }
  HERO.moment=S=>{
    const close=S.moment==='close',u=S.u,loss=close?1:E.io(clamp((u-.55)/1.4));
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();floor();
    scale(540,930,1.25,loss,true);
    clothHand(854,555-24*Math.sin(clamp(u/2.8)*Math.PI),.78,S.t);
    if(!close&&u<3.9){img('scale',{x:84,y:266,w:345,h:230},{fit:'contain',rad:9});L('体重秤 · 实拍',256,526,29);const art=G.art;G.art=false;credit('scale',970,1310,{size:24});G.art=art;}
    ctx.restore();
  };
  function person(x,y,k=1,o={}){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    // 前视运动者图示；不画器官，水分只用符号提示，不代表体成分比例。
    fillR({x:-85,y:135,w:66,h:241},COL.ink,24);fillR({x:19,y:135,w:66,h:241},COL.ink,24);
    fillR({x:-105,y:343,w:98,h:40},COL.panel,18);fillR({x:7,y:343,w:98,h:40},COL.panel,18);
    dot(0,-270,62,COL.panel);fillR({x:-24,y:-222,w:48,h:55},COL.panel,15);
    const arm=14*Math.sin((o.t||0)*1.4)*(o.heat||0);
    ctx.save();ctx.translate(-111,-131);ctx.rotate(.13+arm/180);fillR({x:-57,y:0,w:69,h:245},COL.panel,30);ctx.restore();
    ctx.save();ctx.translate(111,-131);ctx.rotate(-.13-arm/180);fillR({x:-12,y:0,w:69,h:245},COL.panel,30);ctx.restore();
    ctx.beginPath();ctx.moveTo(-52,-186);ctx.lineTo(-128,-156);ctx.lineTo(-149,-63);ctx.lineTo(-103,-38);ctx.lineTo(-93,153);ctx.lineTo(93,153);ctx.lineTo(103,-38);ctx.lineTo(149,-63);ctx.lineTo(128,-156);ctx.lineTo(52,-186);ctx.quadraticCurveTo(0,-135,-52,-186);ctx.closePath();ctx.fillStyle=COL.panel;ctx.fill();
    line(-91,130,91,130,COL.ink,4);ctx.beginPath();ctx.arc(0,-186,49,.12,Math.PI-.12);ctx.strokeStyle=COL.ink;ctx.lineWidth=4;ctx.stroke();
    for(let i=0;i<6;i++){const a=(o.water??1)>i/8?1:.12;drop(-47+(i%2)*94,-87+Math.floor(i/2)*72,19,a);}
    if(o.heat>0)for(const s of [-1,1])for(let i=0;i<3;i++){
      const q=((o.t||0)*.35+i*.3)%1;fade(o.heat*Math.sin(q*Math.PI),()=>arrow(s*(165+q*50),-120+i*95,s*(195+q*50),-165+i*95,COL.hot,5,1,12));
    }
    ctx.restore();
  }
  function cup(x,y,k=1,tilt=0){ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.scale(k,k);ctx.beginPath();ctx.moveTo(-52,-65);ctx.lineTo(-39,72);ctx.quadraticCurveTo(0,86,39,72);ctx.lineTo(52,-65);ctx.closePath();ctx.fillStyle=COL.panel;ctx.fill();fillR({x:-35,y:-20,w:70,h:75},COL.blue,7,.38);line(-51,-65,51,-65,COL.ink,5);line(-29,-49,26,-49,COL.blue,5);ctx.restore();}
  function mainBase(S,water,loss,heat=0){
    person(360,748,.86,{water,heat,t:S.t});scale(360,1188,.55,loss,false);
    dial(790,600,155,loss,true);line(514,1083,665,770,COL.dim,3,.4,[8,10]);
    L('体重',790,795,38);L('水重变化示意',360,1295,29,COL.dim);
  }
  HERO.water=S=>{
    const stage=S.t>=S.cues[3].t0?3:S.t>=S.cues[2].t0?2:S.t>=S.cues[1].t0?1:0;
    const loss=stage===0?0:stage===3?1-S.W(3,'补回',1.9):S.W(1,'排出去',2.2);
    L(stage===0?'运动会产热':stage===3?'补回的是水重':'秤称的是总重量',540,310,43);
    mainBase(S,1-loss*.64,loss,stage===0?S.W(0,'产热',.5):0);
    if(stage===0){
      const a=S.W(0,'出汗',.8);for(let i=0;i<4;i++){const q=(S.t*.22+i*.23)%1;drop(550+q*200,510+i*107-q*55,18,a*(1-q));}
      fade(S.W(0,'蒸发',.6),()=>{arrow(699,890,857,840,COL.blue,5,1,16);L('蒸发散热',785,951,34,COL.blue);});
    }else if(stage===1){
      const a=S.W(1,'排出去',1.8);for(let i=0;i<5;i++){const q=clamp(a*1.8-i*.17);drop(lerp(401,792,q),lerp(720,1038,q)-Math.sin(q*Math.PI)*80,20,Math.sin(q*Math.PI));}
      fade(S.W(1,'轻了',.4),()=>{arrow(920,534,920,657,COL.blue,6,1,17);L('暂时变轻',792,954,36,COL.blue);});
    }else if(stage===2){
      drop(720,974,35);L('水分',822,977,37,COL.blue);
      fade(S.W(2,'不能',.5),()=>{L('≠',720,1080,70,COL.hot);L('脂肪变化？',790,1174,37);});
    }else{
      const a=S.W(3,'补回',1.9);cup(560,470,.85,-.2-.3*a);
      for(let i=0;i<5;i++){const q=(S.t*.35+i*.21)%1;drop(lerp(520,362,q),lerp(492,539,q),12,Math.sin(q*Math.PI)*a);}
      fade(a,()=>{arrow(930,653,930,533,COL.blue,6,1,17);L('水重回来',792,972,38,COL.blue);});
    }
  };
  function sun(x,y,r=41,t=0){dot(x,y,r,COL.sun);for(let i=0;i<9;i++){const a=i*TAU/9+t*.03;line(x+Math.cos(a)*(r+14),y+Math.sin(a)*(r+14),x+Math.cos(a)*(r+30),y+Math.sin(a)*(r+30),COL.ink,4);}}
  function jersey(x,y,k=1,vent=true){ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.beginPath();ctx.moveTo(-35,-86);ctx.lineTo(-84,-63);ctx.lineTo(-126,8);ctx.lineTo(-86,39);ctx.lineTo(-63,4);ctx.lineTo(-63,116);ctx.lineTo(63,116);ctx.lineTo(63,4);ctx.lineTo(86,39);ctx.lineTo(126,8);ctx.lineTo(84,-63);ctx.lineTo(35,-86);ctx.quadraticCurveTo(0,-55,-35,-86);ctx.closePath();ctx.fillStyle=COL.panel;ctx.fill();line(-58,95,58,95,COL.ink,4);if(vent)for(let i=0;i<4;i++){const yy=-20+i*27;arrow(-32,yy,32,yy,COL.blue,3,1,10);}ctx.restore();}
  HERO.return=S=>{
    const stage=S.t>=S.cues[2].t0?2:S.t>=S.cues[1].t0?1:0;
    L(stage===0?'不要追着汗量跑':stage===1?'同样运动，汗也会不同':'汗不是减脂量表',540,310,43);
    person(350,755,.86,{water:.7,heat:0,t:S.t});scale(350,1194,.55,.5,false);
    if(stage===0){
      // 不演示危险捂汗方法，只在同一人物旁画清楚禁令。
      const a=S.W(0,'多穿',.5);fade(a,()=>{jersey(810,602,1.08,false);jersey(758,666,1.08,false);line(644,490,927,813,COL.hot,12);L('别刻意捂汗',787,869,36,COL.hot);});
      fade(S.W(0,'脱水',.5),()=>{drop(722,1003,31);L('脱水',839,1009,37,COL.hot);});
      fade(S.W(0,'中暑',.5),()=>{sun(723,1149,30,S.t);L('中暑',839,1155,37,COL.hot);});
    }else if(stage===1){
      sun(782,530,49,S.t);L('天气',782,645,34);
      fade(S.W(1,'衣服',.5),()=>{jersey(782,879,.92);L('衣着',782,1043,34);});
      for(let i=0;i<4;i++){const q=(S.t*.28+i*.25)%1;drop(520+q*80,540+i*112,18,Math.sin(q*Math.PI));}
      fade(S.W(1,'不只是',.4),()=>L('不只看运动强度',733,1202,35,COL.hot));
    }else{
      for(let i=0;i<4;i++){const q=(S.t*.28+i*.25)%1;drop(610+i*100,509+q*170,23,Math.sin(q*Math.PI));}
      fade(S.W(2,'不代表',.5),()=>{L('≠',788,826,99,COL.hot);});
      L('脂肪消耗量？',788,1033,44);line(600,1105,959,1105,COL.dim,4,.5);
      fade(S.W(2,'消耗得多',.5),()=>L('汗量判断不了',788,1207,37,COL.hot));
    }
    L('定性示意',350,1296,29,COL.dim);
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/900,b.h/760);
    posterBg('#2364AF','#173E75',{x:cx,y:cy,rays:0});
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);ctx.rotate(-.04);
    scale(-25,44,1.21,1,true);clothHand(310,-230,.73,0);
    for(let i=0;i<3;i++)drop(-360+i*57,-240+i*47,25,.9);
    ctx.restore();
  };
})();
