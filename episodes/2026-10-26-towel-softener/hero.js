'use strict';
// 定性润湿示意；水滴大小、表面覆盖率和进水速度不是产品实测或分子排布。
(() => {
  const L=(s,x,y,z=34,c=COL.ink)=>txt(s,x,y,{size:z,weight:800,color:c,align:'center',base:'middle'});
  const fade=(a,f)=>{if(a<=.001)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  const BLUE='#206E9D', PALE='#B3D7D7', EDGE='#387B80', SKIN='#DDA982';
  function drop(x,y,k=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.fillStyle=BLUE;
    ctx.beginPath();ctx.moveTo(0,-46);ctx.bezierCurveTo(-13,-23,-37,1,-34,25);ctx.bezierCurveTo(-29,62,32,61,35,25);ctx.bezierCurveTo(38,0,12,-23,0,-46);ctx.closePath();ctx.fill();
    ctx.strokeStyle=mix(BLUE,COL.ink,.23);ctx.lineWidth=2;ctx.stroke();line(-17,5,-20,24,'#D7F3FF',5,.85);ctx.restore();
  }
  function towel(x,y,k=1,wet=0){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    ctx.shadowColor=rgba(COL.ink,.2);ctx.shadowBlur=19;ctx.shadowOffsetY=9;
    const g=ctx.createLinearGradient(-180,-190,190,180);g.addColorStop(0,'#D4E6DB');g.addColorStop(.5,PALE);g.addColorStop(1,'#83B8BD');
    fillR({x:-195,y:-210,w:390,h:420},g,19);ctx.shadowBlur=0;ctx.shadowOffsetY=0;strokeR({x:-195,y:-210,w:390,h:420},EDGE,4,19);
    ctx.save();rr({x:-182,y:-193,w:364,h:386},12);ctx.clip();
    for(let row=0;row<20;row++)for(let col=0;col<21;col++){
      const xx=-176+col*17.5,yy=-184+row*19;
      ctx.beginPath();ctx.ellipse(xx,yy,5,7.5,-.15,0,Math.PI*2);ctx.strokeStyle=rgba(EDGE,.3);ctx.lineWidth=1.5;ctx.stroke();
      line(xx-2,yy-4,xx+1,yy-6,'#E6F3E9',1.6,.7);
    }
    if(wet>0){ctx.fillStyle=rgba(BLUE,.43);ell(0,-10,110*wet,94*wet);}
    ctx.restore();
    for(const yy of [-178,-167,167,178])line(-181,yy,181,yy,EDGE,3,.72);
    line(-179,-197,-179,196,'#E6F3E9',3,.8);line(179,-197,179,196,EDGE,2,.5);
    ctx.restore();
  }
  function room(){
    fillR({x:0,y:240,w:W,h:1100},mix(COL.accent,COL.bg,.40));
    for(let i=0;i<5;i++)line(0,276+i*176,W,276+i*176,rgba(COL.ink,.10),3);
    for(let i=0;i<5;i++)line(i*270,240,i*270,1064,rgba(COL.ink,.08),3);
    fillR({x:0,y:1090,w:W,h:250},mix(COL.accent2,COL.bg,.60));
    fillR({x:295,y:1174,w:490,h:125},'#D7E7E5',48);strokeR({x:295,y:1174,w:490,h:125},EDGE,4,48);
    fillR({x:500,y:1130,w:80,h:65},'#9BAFAD',12);line(541,1118,541,1157,'#E4EEEE',20);
  }
  function hand(x,y,k=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    ctx.fillStyle=SKIN;ctx.beginPath();ctx.moveTo(-65,116);ctx.lineTo(-62,13);ctx.bezierCurveTo(-64,-20,-26,-34,-3,-19);ctx.lineTo(52,16);ctx.bezierCurveTo(83,37,75,64,52,65);ctx.lineTo(21,45);ctx.lineTo(20,115);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#A96F55';ctx.lineWidth=3;ctx.stroke();line(-24,6,10,33,'#AD785B',3,.75);fillR({x:-73,y:95,w:105,h:137},COL.accent,12);ctx.restore();
  }
  HERO.moment=S=>{
    const close=S.moment==='close', u=S.u, fall=E.in(clamp((u-.45)/.72)), after=close?1:clamp((u-1.20)/1.35);
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();room();
    // 同款棉毛巾并排：都是柔性织物，但轮廓不靠缩放扭曲制造柔软。
    towel(298,790,1.10,close?.95:after);towel(782,790,1.10,.15*after);
    // 把实物柔顺剂瓶放在右侧毛巾旁，交代哪边处理过；瓶身字不是悬空说明标签。
    bottle(907,435,.88);
    if(!close){drop(298,lerp(372,682,fall),.75*(1-after));drop(782,lerp(372,682,fall),.75*(1-.12*after));}
    else{drop(782,694,.64);}
    hand(156,1114,.90);hand(944,1114,.90);
    // 实拍是物品辨认，不是配方对比的实验结果。
    fade(!close?clamp((u-3.2)/.3)*clamp((6.6-u)/.3):0,()=>{
      card({x:338,y:266,w:404,h:335},{bg:COL.panel,border:COL.line,lw:3,rad:18});
      img('towel',{x:353,y:280,w:374,h:249},{fit:'contain',rad:9});L('棉毛巾 · 实拍',540,562,30);credit('towel',970,1314,{size:23});
    });ctx.restore();
  };
  function fiberSurface(x,y,w,h,treated=0,flow=0){
    // 两条纤维边界夹出始终畅通的空隙；橙色只标表面部分变化，绝不画封死的防水膜。
    ctx.save();
    fillR({x,y,w,h},mix(PALE,COL.bg,.23),24);strokeR({x,y,w,h},EDGE,3,24);
    const a=x+w*.37,b=x+w*.63,top=y+52,bot=y+h-42;
    fillR({x:a,y:top,w:b-a,h:bot-top},COL.bg,10);
    for(let i=0;i<9;i++){
      const yy=top+20+i*(bot-top-40)/8;
      line(x+16,yy,a-10,yy+7,EDGE,2,.22);line(b+10,yy+7,x+w-16,yy,EDGE,2,.22);
      if(treated>0)for(const xx of [a-6,b+6])fade(treated,()=>{fillR({x:xx-6,y:yy-7,w:12,h:22},COL.hot,5);});
    }
    // 水的移动是真正进入可见空隙的前沿，不是给箭头换个标签。
    if(flow>0){
      ctx.save();ctx.beginPath();ctx.rect(a+4,top,b-a-8,bot-top);ctx.clip();
      const fy=lerp(top,bot,flow);fillR({x:a+4,y:top,w:b-a-8,h:fy-top},rgba(BLUE,.70),0);
      ctx.fillStyle='#79BCD9';ell((a+b)/2,fy,(b-a-8)/2,8);
      for(let i=0;i<3;i++){const py=top+((flow*(bot-top)*.7+i*51)%(Math.max(3,fy-top)));ctx.fillStyle=rgba('#DCF6FF',.6);ell((a+b)/2+Math.sin(i*4)*8,py,3,5);}ctx.restore();
    }
    ctx.restore();return {a,b,top,bot};
  }
  function pair(S,{treat=0,water=0,right=.1,labels=true}={}){
    const left=water,slow=water*right;
    if(labels){L('未加柔顺剂',292,369,33);L('某些配方处理后',788,369,31);}
    fiberSurface(122,610,344,580,0,left);fiberSurface(616,610,344,580,treat,slow);
    drop(294,535,.90*(1-.75*left));drop(788,535,.90*(1-.30*slow));
    L('纤维',192,1056,30,EDGE);L('空隙',294,1243,30);L('纤维',888,1056,30,EDGE);L('空隙',788,1243,30);
    L('润湿与进水 · 放大示意',540,1295,27,COL.dim);
  }
  HERO.wetting=S=>{
    const zoom=E.io(S.W(0,'放大',1.1)), wet=E.io(S.W(1,'往里走',1.6)), tr=S.W(2,'附着',1.1),comp=S.W(3,'同样一滴水',1.5);
    fade(1-zoom,()=>{towel(540,801,1.9);strokeR({x:476,y:686,w:128,h:128},COL.hot,5,16);});
    fade(zoom,()=>{
      pair(S,{treat:1,water:wet,right:comp>.01?.12:.10,labels:true});
      if(tr<.05)L('纤维间隙 · 放大',540,285,33);
      fade(wet*(1-tr),()=>{arrow(294,659,294,1000,BLUE,6,.8,17);L('毛细作用',540,448,42,BLUE);});
      fade(tr,()=>{L('表面更难润湿',540,448,38,COL.hot);});
      fade(comp,()=>{pill('较快进入',292,290,{size:33,align:'center',bg:COL.blue,color:COL.on,h:57});pill('仍有水滴',788,290,{size:33,align:'center',bg:COL.hot,color:COL.on,h:57});});
    });
  };
  function bottle(x,y,k=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);fillR({x:-44,y:-116,w:88,h:52},COL.accent,9);
    ctx.fillStyle=mix(COL.accent,COL.panel,.40);ctx.beginPath();ctx.moveTo(-44,-69);ctx.quadraticCurveTo(-80,-51,-88,-16);ctx.lineTo(-88,111);ctx.quadraticCurveTo(-88,132,-64,132);ctx.lineTo(64,132);ctx.quadraticCurveTo(88,132,88,111);ctx.lineTo(88,-16);ctx.quadraticCurveTo(80,-51,44,-69);ctx.closePath();ctx.fill();
    fillR({x:-69,y:12,w:138,h:76},COL.panel,12);L('柔顺剂',0,48,30);line(-30,-103,30,-103,COL.panel,3,.5);ctx.restore();
  }
  HERO.boundary=S=>{
    const some=S.W(0,'吸不进去',3.2),vary=S.W(1,'配方和用量',.7), tag=S.W(2,'标签',.7);
    pair(S,{treat:1,water:1,right:.12+.39*some,labels:vary<.001});
    fade(1-vary,()=>{L('不是完全防水',540,289,43,COL.hot);});
    fade(tag>.001?0:vary,()=>{
      // 不伪造不同商品的吸水排名：瓶子和量杯只表示变量，不编码效果强弱。
      fillR({x:170,y:247,w:740,h:260},COL.bg,24);bottle(326,365,.63);bottle(540,365,.63);bottle(754,365,.63);L('配方 × 用量',540,523,39);
    });
    fade(tag>.001?1:0,()=>{
      card({x:261,y:271,w:558,h:282},{bg:COL.panel,border:COL.ink,lw:4,rad:15});
      for(let i=0;i<6;i++)line(280+i*95,283,300+i*95,283,COL.dim,3,.55);
      L('按洗护标签',540,351,46);L('按产品说明用量',540,443,36,COL.accent);
    });
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/880,b.h/800);
    posterBg('#16889B','#12536C',{x:cx,y:cy,rays:0});
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    // 同一条毛巾的实物特写，而非纤维原理图；水滴留在表面的那一下。
    ctx.save();ctx.rotate(-.10);towel(-37,28,1.54,.21);drop(-35,-79,1.32);ctx.restore();bottle(292,195,.85);
    hand(-279,239,.85);ctx.restore();
  };
})();
