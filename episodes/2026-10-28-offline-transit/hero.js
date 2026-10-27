'use strict';
// 数据流及时间顺序示意；二维码为不可扫码的美术图案，非任何运营商界面。
(() => {
  const L=(s,x,y,size=36,c=COL.ink)=>txt(s,x,y,{size,weight:800,color:c,align:'center',base:'middle'});
  const fade=(a,f)=>{if(a<=0)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  const dot=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
  function check(x,y,k=1,c=COL.mint){ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.beginPath();ctx.moveTo(-22,0);ctx.lineTo(-5,18);ctx.lineTo(29,-22);ctx.strokeStyle=c;ctx.lineWidth=9;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();ctx.restore();}
  function qr(x,y,size){
    ctx.save();ctx.translate(x,y);fillR({x:0,y:0,w:size,h:size},COL.panel,8);const d=size/25;
    const finder=(xx,yy)=>{strokeR({x:xx*d,y:yy*d,w:7*d,h:7*d},COL.ink,d*.9,0);strokeR({x:(xx+2)*d,y:(yy+2)*d,w:3*d,h:3*d},COL.ink,d,0);};finder(2,2);finder(16,2);finder(2,16);
    for(let r=2;r<23;r++)for(let c=2;c<23;c++){if((r<10&&c<10)||(r<10&&c>14)||(r>14&&c<10))continue;if(h1(r*41+c*17)>.48)fillR({x:c*d,y:r*d,w:d*.88,h:d*.88},COL.ink,0);}
    ctx.restore();
  }
  function phone(x,y,k=1,offline=true){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    fillR({x:-172,y:-307,w:344,h:636},COL.dim,40);strokeR({x:-172,y:-307,w:344,h:636},COL.ink,6,40);
    fillR({x:-154,y:-286,w:308,h:586},COL.panel,29);strokeR({x:-154,y:-286,w:308,h:586},COL.accent,3,29);
    fillR({x:-51,y:-273,w:102,h:13},COL.ink,7);dot(70,-267,5,COL.dim);
    for(let i=0;i<4;i++)line(84+i*12,-225,84+i*12,-231-i*6,offline?COL.dim:COL.mint,6);
    if(offline)line(73,-263,136,-218,COL.hot,6);
    qr(-121,-144,242);L('乘车码',0,163,40);line(-47,280,47,280,COL.dim,5);
    ctx.restore();
  }
  function scanner(x,y,k=1,ok=0){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    fillR({x:-160,y:-228,w:320,h:480},COL.panel,34);strokeR({x:-160,y:-228,w:320,h:480},COL.ink,7,34);
    fillR({x:-140,y:-207,w:280,h:125},COL.accent,20);strokeR({x:-140,y:-207,w:280,h:125},COL.ink,3,20);
    fillR({x:-109,y:-178,w:218,h:70},COL.bg,12);L(ok?'请通行':'扫码处',0,-140,39,ok?COL.mint:COL.ink);
    fillR({x:-82,y:-29,w:164,h:145},COL.bg,22);strokeR({x:-82,y:-29,w:164,h:145},COL.dim,5,22);
    dot(0,44,50,COL.blue);dot(0,44,27,COL.bg);dot(-13,28,9,COL.panel);L('扫描镜头',0,143,30,COL.dim);
    fillR({x:-115,y:166,w:230,h:23},ok?COL.mint:COL.hot,9);line(-121,216,121,216,COL.dim,4);ctx.restore();
  }
  function backend(x,y,k=1){ctx.save();ctx.translate(x,y);ctx.scale(k,k);for(let i=0;i<3;i++){fillR({x:-134,y:-85+i*62,w:268,h:53},COL.panel,8);strokeR({x:-134,y:-85+i*62,w:268,h:53},COL.ink,3,8);dot(-103,-58+i*62,6,COL.mint);line(-69,-58+i*62,106,-58+i*62,COL.dim,4);}ctx.restore();}
  function token(x,y,k=1){ctx.save();ctx.translate(x,y);ctx.scale(k,k);card({x:-175,y:-90,w:350,h:180},{bg:COL.panel,border:COL.accent,lw:5,rad:16});L('有期限的授权',0,-43,35);for(let i=0;i<8;i++)line(-132+i*36,7,-116+i*36,7,COL.dim,6);check(111,48,.65);L('签名',-75,51,31,COL.accent2);ctx.restore();}
  function packet(x1,y1,x2,y2,p,c=COL.accent){arrow(x1,y1,x2,y2,c,5,.8,16);const q=E.io(clamp(p));fillR({x:lerp(x1,x2,q)-15,y:lerp(y1,y2,q)-12,w:30,h:24},c,5);}
  function pair(ok=0){phone(290,700,.88,true);scanner(811,765,.9,ok);}
  function strip(stage){const names=['授权','验码','记账'];for(let i=0;i<3;i++){const x=215+i*320;dot(x,1240,22,i<=stage?COL.accent:COL.dim);if(i<2)line(x+25,1240,x+295,1240,COL.dim,4);L(names[i],x,1293,32,i===stage?COL.accent:COL.dim);}}
  HERO.moment=S=>{
    const close=S.moment==='close',u=S.u,up=E.io(clamp(u/1.9)),ok=close||u>1.25,move=close?0:E.io(clamp((u-1.45)/2.2));
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();
    fillR({x:0,y:240,w:1080,h:1100},mix(COL.blue,COL.bg,.66));
    for(let i=0;i<5;i++)line(0,350+i*190,1080,350+i*190,COL.panel,3,.25);
    // 同一张乘车码：断网标志仍在，机具由红灯变绿灯。
    scanner(833,836,1.02,ok);phone(369-100*move,lerp(855,730,up)+65*move,1.45,true);
    if(!close&&u>1.25&&u<3.1){const r=(u-1.25)/1.85;ctx.beginPath();ctx.arc(833,1006,35+90*r,0,Math.PI*2);ctx.strokeStyle=rgba(COL.mint,1-r);ctx.lineWidth=10;ctx.stroke();}
    ctx.save();ctx.translate(490-100*move,1190-65*up+65*move);ctx.rotate(-.18);fit({x:-150,y:-150,w:450,h:550},ART.hand.w,ART.hand.h,()=>ART.hand.draw({sleeve:COL.accent}),'bottom');ctx.restore();
    if(ok){check(840,1215,1.25);}
    if(!close&&u<3.8){img('screen',{x:75,y:249,w:356,h:190},{fit:'contain',rad:9});L('手机屏幕 · 实拍',253,464,29);credit('screen',995,1315,{size:25});}
    ctx.restore();
  };
  HERO.prepare=S=>{
    const off=S.t>=S.cues[1].t0,signature=S.t>=S.cues[2].t0,verify=S.t>=S.cues[3].t0;
    L(off?'断网后：仍可本地核验':'联网时：先准备',540,305,44);
    phone(276,675,.83,off);scanner(812,740,.83,0);
    if(!off){backend(790,420,.60);L('服务端',791,320,30);packet(715,475,420,561,S.W(0,'存好',1.2));token(541,1030,1.05);}
    else if(!signature){token(548,1050,1.12);packet(280,968,420,1030,S.W(1,'生成',1.1));L('授权仍有效',540,1171,36,COL.accent2);}
    else if(!verify){
      // 展开同一份码内数据，不换另一个比喻物件。
      const p=S.W(2,'算出来',1.3),q=S.W(2,'校验信息',.6);
      card({x:105,y:999,w:870,h:200},{bg:COL.panel,border:COL.accent,lw:4,rad:18});
      L('码内数据',265,1038,36);L('手机内计算',550,1038,33,COL.accent);L('数字签名',827,1038,36,COL.accent2);
      for(let i=0;i<6;i++){fillR({x:163+(i%3)*62,y:1082+Math.floor(i/3)*40,w:42,h:22},COL.blue,3);}
      packet(376,1112,465,1112,p);strokeR({x:474,y:1080,w:150,h:65},COL.accent,4,10);
      for(let i=0;i<5;i++)line(491+i*26,1094,491+i*26,1130,COL.accent,5,.3+.7*h1(Math.floor(S.u*5)+i));
      packet(636,1112,726,1112,p);
      fade(p,()=>{for(let i=0;i<6;i++)fillR({x:750+(i%3)*53,y:1083+Math.floor(i/3)*40,w:34,h:22},COL.accent2,3);});
      fade(q,()=>{arrow(829,1000,365,728,COL.accent2,5,.9,14);L('写入同一码',540,936,33,COL.accent2);});
    }else{
      packet(410,688,676,688,S.W(3,'公钥',1.2));
      card({x:105,y:994,w:870,h:206},{bg:COL.panel,border:COL.accent,lw:4,rad:18});
      L('码内数据 + 签名',326,1034,33,COL.accent2);L('预存公钥',791,1034,34,COL.blue);
      const p=S.W(3,'算一遍',1.0),q=S.W(3,'核对',.6);
      packet(326,1061,486,1115,p,COL.accent2);packet(790,1061,597,1115,p,COL.blue);
      strokeR({x:455,y:1091,w:172,h:73},COL.accent,4,10);L('本地核验',540,1129,33,COL.accent);
      fade(q,()=>{check(730,1133,.85);L('来源 / 完整性',540,1223,35,COL.mint);});
    }
    // 扫描光只在机具镜头内移动，表示正在本地计算，不改变物体形状。
    line(754,740+Math.sin(S.u*2.1)*28,870,740+Math.sin(S.u*2.1)*28,COL.accent,4,.65);
    strip(verify?1:0);
  };
  HERO.settle=S=>{
    const upload=S.t>=S.cues[1].t0,limit=S.t>=S.cues[2].t0,pass=S.W(0,'才放行',.7);
    L(limit?'有限离线，不是永久离线':upload?'先通行，后处理账单':'核验通过，还要符合规则',540,307,42);
    pair(pass>.2?1:0);
    if(!upload){
      const p=S.W(0,'过期',.7);card({x:125,y:1037,w:830,h:151},{bg:COL.panel,border:COL.accent,lw:4,rad:18});
      L('有效期',310,1094,36);L('其他条件',747,1094,36);fade(p,()=>check(310,1154,.65));fade(pass,()=>check(747,1154,.65));
    }else if(!limit){
      backend(806,1120,.55);card({x:118,y:1044,w:330,h:155},{bg:COL.panel,border:COL.accent,lw:3,rad:12});
      L('通行记录',283,1085,35);for(let i=0;i<3;i++)line(167,1123+i*23,395,1123+i*23,COL.dim,4);
      packet(456,1125,714,1125,S.W(1,'上传',1.6));fade(S.W(1,'晚一点',.6),()=>{L('账单稍后到',793,1220,32,COL.accent2);});
    }else{
      const p=S.W(2,'限制',.7);card({x:120,y:1043,w:840,h:165},{bg:COL.panel,border:COL.hot,lw:4,rad:16});
      L('已开通 + 当地支持',540,1093,40);line(201,1162,879,1162,COL.dim,14);line(201,1162,lerp(760,380,p),1162,COL.accent2,14);L('期限 / 次数',540,1250,37,COL.hot);
    }
    line(748,765+Math.sin(S.u*2)*28,874,765+Math.sin(S.u*2)*28,COL.accent,4,.6);
    if(!limit)strip(upload?2:1);
  };
  HERO.cover=S=>{const b=S.box,k=Math.min(b.w/960,b.h/820),cx=b.x+b.w/2,cy=b.y+b.h/2;posterBg('#136E8C','#053F69',{x:cx,y:cy,rays:0});ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);scanner(259,56,.98,1);phone(-164,0,1.22,true);check(263,324,1.35);ctx.restore();};
})();
