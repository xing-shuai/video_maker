'use strict';
// 定性反应示意，不表示分子结构、化学计量、清洁速度或产品对照实验。
// 蓝色水滴代表可参与反应的酸；方块代表小苏打；空心圈为气体。形状和标签共同编码。
(() => {
  const TAU=Math.PI*2;
  const L=(s,x,y,n=36,c=COL.ink)=>txt(s,x,y,{size:n,weight:800,color:c,align:'center',base:'middle'});
  const fade=(a,f)=>{if(a<.001)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  const circ=(x,y,r,c,lw=0)=>{ctx.beginPath();ctx.arc(x,y,r,0,TAU);if(lw){ctx.lineWidth=lw;ctx.strokeStyle=c;ctx.stroke();}else{ctx.fillStyle=c;ctx.fill();}};
  function ellipse(x,y,rx,ry,c){ctx.fillStyle=c;ell(x,y,rx,ry);}
  function drop(x,y,r=22,a=1){
    ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);ctx.fillStyle=COL.blue;
    ctx.beginPath();ctx.moveTo(0,-r*1.5);ctx.bezierCurveTo(r*.3,-r*.9,r,r*.05,r,r*.6);ctx.bezierCurveTo(r,r*1.7,-r,r*1.7,-r,r*.6);ctx.bezierCurveTo(-r,r*.05,-r*.3,-r*.9,0,-r*1.5);ctx.closePath();ctx.fill();
    ctx.globalAlpha*=.45;ellipse(-r*.32,r*.5,r*.15,r*.37,COL.panel);ctx.restore();
  }
  function soda(x,y,r=22,a=1){ctx.save();ctx.globalAlpha*=a;ctx.translate(x,y);ctx.rotate(.14);fillR({x:-r,y:-r,w:2*r,h:2*r},COL.panel,4);line(-r*.55,0,r*.55,0,COL.dim,2,.5);ctx.restore();}
  function scaleChunk(x,y,k=1,a=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.globalAlpha*=a;ctx.fillStyle=mix(COL.panel,COL.sun,.18);
    ctx.beginPath();ctx.moveTo(-39,18);ctx.lineTo(-30,-13);ctx.lineTo(-8,-26);ctx.lineTo(17,-16);ctx.lineTo(37,6);ctx.lineTo(27,29);ctx.lineTo(-10,30);ctx.closePath();ctx.fill();
    line(-22,-1,-4,-9,COL.faint,3);line(3,10,23,7,COL.faint,3);ctx.restore();
  }
  function gas(x,y,r=18,a=1){circ(x,y,r,COL.ink,3);line(x-r*.5,y-r*.36,x-r*.16,y-r*.61,COL.panel,3,a);}
  function bubbles(x,y,w,h,u,amount=1){
    for(let i=0;i<15;i++){
      const q=(u*(.31+h1(i*7.4)*.18)+h1(i*3.9))%1;
      const xx=x+(h1(i*6.2)-.5)*w+Math.sin(q*5+i)*6,yy=y-q*h;
      fade(amount*Math.sin(Math.PI*q)*.8,()=>gas(xx,yy,9+8*h1(i*2.9)));
    }
  }
  function bowl(cx,y,k=1,foam=0,u=0){
    ctx.save();ctx.translate(cx,y);ctx.scale(k,k);
    ellipse(0,110,212,28,rgba(COL.ink,.14));
    ctx.fillStyle=mix(COL.panel,COL.blue,.16);ctx.beginPath();ctx.moveTo(-208,-35);ctx.bezierCurveTo(-196,47,-149,104,-102,112);ctx.lineTo(102,112);ctx.bezierCurveTo(149,104,196,47,208,-35);ctx.closePath();ctx.fill();
    ellipse(0,-30,208,68,COL.panel);ellipse(0,-30,187,51,mix(COL.panel,COL.sun,.26));
    line(-126,72,-76,93,COL.panel,6,.65);line(126,72,76,93,COL.panel,6,.65);
    if(foam>.001){
      for(let i=0;i<19;i++){
        const x=(h1(i*9.9)-.5)*300,yy=-29-(i%3)*13;
        fade(foam*.55,()=>{ellipse(x,yy,17+h1(i*5.2)*10,12+h1(i*4)*7,COL.panel);});
      }
      bubbles(0,-44,310,170,u,foam);
    }
    ctx.restore();
  }
  function potTop(x,y,k=1,scaled=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    ellipse(0,46,335,162,rgba(COL.ink,.17));
    for(const s of [-1,1]){
      fillR({x:s<0?-414:300,y:-42,w:114,h:76},COL.ink,23);
      fillR({x:s<0?-392:309,y:-24,w:75,h:39},COL.bg,12);
      fillR({x:s<0?-317:283,y:-32,w:35,h:57},COL.dim,7);
    }
    ellipse(0,0,318,187,COL.dim);ellipse(0,-9,300,169,COL.panel);ellipse(0,-7,277,145,mix(COL.panel,COL.dim,.28));
    ellipse(-26,-20,234,109,mix(COL.panel,COL.dim,.12));
    // 沿锅底留下薄薄的矿物白斑，不画成堆在锅里的食物碎块。
    ctx.save();ctx.globalAlpha*=scaled*.52;ctx.strokeStyle=COL.panel;ctx.lineWidth=18;
    ctx.beginPath();ctx.ellipse(0,-8,194,96,0,.1,5.9);ctx.stroke();
    for(let i=0;i<105;i++){
      const a=i*2.399,r=137+h1(i*5.3)*74;
      ellipse(Math.cos(a)*r,Math.sin(a)*r*.50-8,2+h1(i*4)*5,2+h1(i*7)*3,COL.panel);
    }
    ctx.restore();ellipse(-138,-96,48,8,rgba(COL.panel,.55));ctx.restore();
  }
  function spoon(x,y,k=1,angle=0,powder=1,hand=true){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(angle);
    fillR({x:-11,y:-163,w:22,h:178},COL.dim,10);ellipse(0,16,42,65,COL.panel);ellipse(0,13,32,51,mix(COL.panel,COL.dim,.13));
    if(powder){ellipse(0,3,27,32,COL.panel);for(let i=0;i<5;i++)soda((h1(i*9)-.5)*34,-9+i*8,4);}
    if(hand){
      ctx.fillStyle='#D2A181';ctx.beginPath();ctx.moveTo(22,-107);ctx.bezierCurveTo(55,-131,95,-115,105,-75);ctx.lineTo(146,-18);ctx.lineTo(99,21);ctx.lineTo(54,-56);ctx.bezierCurveTo(20,-63,-25,-69,-20,-94);ctx.bezierCurveTo(-16,-113,4,-117,22,-107);ctx.closePath();ctx.fill();
      fillR({x:91,y:-1,w:66,h:105},COL.mint,11);
      line(13,-92,49,-82,'#AC7D60',2,.7);
    }
    ctx.restore();
  }
  function bottle(x,y,k=1,label='白醋',color=COL.sun){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    fillR({x:-37,y:-146,w:74,h:28},COL.ink,6);fillR({x:-31,y:-123,w:62,h:36},COL.panel,8);
    ctx.fillStyle=mix(COL.panel,color,.3);ctx.beginPath();ctx.moveTo(-32,-99);ctx.lineTo(-63,-54);ctx.lineTo(-67,107);ctx.quadraticCurveTo(-67,127,-46,127);ctx.lineTo(46,127);ctx.quadraticCurveTo(67,127,67,107);ctx.lineTo(63,-54);ctx.lineTo(32,-99);ctx.closePath();ctx.fill();
    fillR({x:-58,y:-21,w:116,h:86},COL.panel,5);L(label,0,23,31,COL.ink);line(-43,-47,-43,-10,COL.panel,7,.75);ctx.restore();
  }
  function packet(x,y,k=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);fillR({x:-63,y:-104,w:126,h:206},COL.mint,4);fillR({x:-63,y:-101,w:126,h:16},COL.ink,3);fillR({x:-55,y:-28,w:110,h:87},COL.panel,4);
    L('小苏打',0,16,30);line(-45,-74,45,-74,COL.panel,4,.65);ctx.restore();
  }
  function background(){
    fillR({x:0,y:240,w:W,h:1100},mix(COL.bg,COL.mint,.28));
    fillR({x:0,y:240,w:W,h:245},mix(COL.blue,COL.panel,.40));
    for(let i=0;i<6;i++)line(i*218,240,i*218,485,COL.panel,3,.25);
    line(0,364,W,364,COL.panel,3,.25);
    fillR({x:0,y:1120,w:W,h:220},mix(COL.bg,COL.sun,.14));
  }
  HERO.moment=S=>{
    const close=S.moment==='close',u=close?2.6+S.u:S.u,fall=clamp((u-.3)/.9),foam=clamp((u-.85)/1.1),lift=clamp((u-1.35)/1.1);
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();background();
    bowl(291,657,.92,0,u);bowl(760,657,.92,foam,u);
    // 泡沫在碗口逐步堆起，勺子倒粉后抬离，变化不只是一圈小气泡换位置。
    fade(foam*.85,()=>{
      for(let i=0;i<9;i++)ellipse(760+(i-4)*31,625-foam*(22+32*Math.sin((i+1)*Math.PI/10)),27,16,COL.panel);
    });
    fade(1-lift,()=>spoon(lerp(lerp(843,751,fall),925,lift),lerp(lerp(386,517,fall),348,lift),.88,lerp(-.18,-.95,fall),1-fall,true));
    for(let i=0;i<13;i++){
      const p=(u-.58-i*.044)/.55;
      if(p>0&&p<1)soda(766+(h1(i*5)-.5)*65,lerp(536,632,p),7+h1(i*2)*3,Math.sin(p*Math.PI));
    }
    potTop(540,1039,.97,1);bottle(121,1010,.65);packet(949,1050,.69);
    // 真水垢在首次说到它的开头展示；仅作物品辨认，不是配方效果的照片证据。
    const photo=close?0:clamp((u-.15)/.25)*clamp((4.35-u)/.4);
    fade(photo,()=>{
      fillR({x:95,y:287,w:418,h:347},COL.panel,12);
      img('scale',{x:108,y:300,w:392,h:294},{fit:'contain',rad:5});L('锅底水垢 · 实拍',304,614,28);
      credit('scale',991,1311,{size:29});
    });
    ctx.restore();
  };
  function section(x,y,w=796,h=430){
    const l=x-w/2,r=x+w/2;
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
    for(const s of [-1,1])fillR({x:s<0?l-58:r-4,y:y+56,w:62,h:62},COL.ink,12);
    ctx.fillStyle=COL.panel;ctx.beginPath();ctx.moveTo(l,y);ctx.lineTo(l+23,y+h-51);ctx.quadraticCurveTo(l+25,y+h,l+81,y+h);ctx.lineTo(r-81,y+h);ctx.quadraticCurveTo(r-25,y+h,r-23,y+h-51);ctx.lineTo(r,y);ctx.lineTo(r-18,y);ctx.lineTo(r-44,y+h-54);ctx.quadraticCurveTo(r-46,y+h-22,r-84,y+h-22);ctx.lineTo(l+84,y+h-22);ctx.quadraticCurveTo(l+46,y+h-22,l+44,y+h-54);ctx.lineTo(l+18,y);ctx.closePath();ctx.fill();
    ctx.save();ctx.beginPath();ctx.moveTo(l+33,y+99);ctx.lineTo(r-33,y+99);ctx.lineTo(r-51,y+h-55);ctx.quadraticCurveTo(r-52,y+h-31,r-84,y+h-31);ctx.lineTo(l+84,y+h-31);ctx.quadraticCurveTo(l+52,y+h-31,l+51,y+h-55);ctx.closePath();ctx.clip();fillR({x:l,y:y+100,w,h:h-110},rgba(COL.blue,.15));ctx.restore();
    line(l+36,y+100,r-36,y+100,COL.blue,4,.75);line(l+5,y,l+35,y,COL.dim,5);line(r-35,y,r-5,y,COL.dim,5);ctx.restore();
  }
  function note(s='原理示意 · 非实测'){L(s,540,1284,36,COL.ink);}
  function specimen(x,y,k=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);for(let i=0;i<7;i++)scaleChunk((i-3)*66,Math.sin(i*1.3)*8,.86);ctx.restore();
  }
  HERO.acid=S=>{
    const react=S.W(0,'反应',2.2),dissolve=S.W(0,'溶进液体',1.35),gasOn=S.W(1,'二氧化碳',.45);
    L('单用白醋',540,302,43);section(540,448,790,434);
    L('醋酸',293,402,35,COL.blue);drop(381,402,19);
    // 酸靠近沉积物；少量固体进入溶液，仅示意反应，不作两边清洁速度或洁净度比较。
    for(let i=0;i<9;i++){
      const x=270+i*66,p=clamp(react*1.8-i*.08);
      drop(x,lerp(620,795,p),19,1-clamp((p-.76)/.24));
    }
    for(let i=0;i<9;i++){
      const p=clamp(dissolve*1.8-i*.10),x=275+i*65;
      scaleChunk(x,824,lerp(.79,.53,p),1);
      fade(p,()=>{for(let j=0;j<3;j++)circ(x+(j-1)*21+Math.sin(S.u+i+j)*8,819-p*(90+j*49),5,COL.dim);});
    }
    bubbles(540,796,500,186,S.u,Math.max(react*.45,gasOn));
    L('碳酸钙类水垢',540,933,36);
    drop(245,1090,30);scaleChunk(387,1090,.9);L('+',319,1090,47);arrow(466,1090,607,1090,COL.ink,5,1,18);
    for(let i=0;i<13;i++){const a=i*2.399;circ(728+Math.cos(a)*Math.sqrt(i)*20,1090+Math.sin(a)*Math.sqrt(i)*14,5,COL.dim);}
    L('溶进液体',735,1190,35);
    fade(gasOn,()=>{L('二氧化碳',790,411,31);arrow(797,447,755,553,COL.dim,3,1,13);});note();
  };
  function acidRow(y,used=0){
    for(let i=0;i<7;i++){
      const p=clamp(used*1.8-i*.18);drop(277+i*87,y,24,1-p*.90);
      if(p>.01){line(254+i*87,y+36,297+i*87,y-32,COL.dim,4,p);}
    }
  }
  function safety(S){
    L('别混漂白水',540,304,48,COL.hot);
    const p=S.W(1,'漂白水',.5),manual=S.W(1,'器具是否耐酸',.65),apart=S.W(1,'危险气体',1.2);
    bottle(303-41*apart,676,1.1,'白醋',COL.sun);bottle(764+41*apart,676,1.1,'漂白水',COL.mint);
    L('+',540,663,75,COL.ink);
    fade(p,()=>{circ(540,659,97,COL.hot,12);line(479,720,601,598,COL.hot,13);});
    fillR({x:187,y:982,w:706,h:194},COL.panel,10);
    for(let i=0;i<3;i++)line(262,1031+i*47,507+i*43,1031+i*47,COL.dim,5,.55);
    L('器具说明',701,1077,39);fade(manual,()=>{line(650,1143,754,1143,COL.hot,7);});note('先看材质和使用说明');
  }
  HERO.first=S=>{
    if(S.t>=S.cues[1].t0&&S.t<S.cues[2].t0){safety(S);return;}
    const add=S.W(0,'小苏打',1.1),reaction=S.W(0,'反应',1.8),used=S.W(2,'被消耗',1.2);
    L('同一份醋，先混小苏打',540,304,40);section(540,474,790,374);
    spoon(699,lerp(389,450,add),.8,lerp(-.15,-.65,add),1-add,false);
    for(let i=0;i<7;i++){
      const p=clamp(add*1.8-i*.10);soda(700+(h1(i*4)-.5)*160,lerp(431,741,p),18,1-clamp(reaction*1.8-i*.12));
    }
    // 每一对图标在同一接触点消失，空心气泡从接触区域向上移动；不把水垢画进净碗反应。
    for(let i=0;i<7;i++){
      const p=clamp(reaction*1.7-i*.11),x=280+i*84;
      drop(lerp(x,662,p),lerp(655,736,p),21,1-clamp((p-.7)/.3));
    }
    bubbles(649,728,264,224,S.u,reaction);
    L('这里没有水垢',343,899,34);L('二氧化碳',851,422,32);
    arrow(849,457,783,570,COL.dim,3,1,13);
    L(used>.01?'可参与反应的酸减少':'同一份醋中的酸',540,994,37);
    acidRow(1090,used*.62);specimen(540,1210,.52);note();
  };
  function balance(x,y,kind=0,u=0){
    bowl(x,y,.83,.65,u);
    for(let i=0;i<3;i++){if(kind===0)drop(x-65+i*65,y+39,21);else soda(x-65+i*65,y+39,20);}
    L(kind===0?'可能剩酸':'也可能剩碱',x,y+165,33,kind===0?COL.blue:COL.ink);
  }
  HERO.limits=S=>{
    const score=S.B(1,.55),mechanical=S.W(0,'机械作用',.7),ratio=S.W(0,'配比',.7);
    if(score<.03){
      L('剩余酸碱看配比',540,304,43);balance(309,624,0,S.u);balance(777,624,1,S.u);
      fade(ratio,()=>{L('不是所有配比都一样',540,920,36);});
      // 气泡只推动悬浮小片来回移动，不额外制造净化、溶解或实测效果。
      fade(mechanical,()=>{
        for(let i=0;i<5;i++){const q=(S.u*.35+i*.19)%1;gas(383+i*71,1184-q*160,18);}
        scaleChunk(548+Math.sin(S.u*2)*30,1118,.65);L('也可能有机械作用',540,1220,34);
      });note();
    }else{
      L('气泡不能给除垢打分',540,304,42);
      bowl(540,633,1.72,.9,S.u);L('二氧化碳气泡',540,950,38);
      line(327,1057,751,1057,COL.dim,9,.55);for(let i=0;i<7;i++)line(330+i*70,1043,330+i*70,1082,COL.dim,5,.6);
      fade(score,()=>{line(373,1143,709,999,COL.hot,12);});
      L('不是清洁效果尺',540,1189,40);note('只示意反应，不比较清洁速度');
    }
  };
  // 固定片尾声明仍由引擎保留；本期另补同义大字，避免纸板纹理上小灰字难读，不改引擎。
  const statement=TEMPLATES.statement;
  TEMPLATES.statement=S=>{
    statement(S);
    if(S.props.moment!=='moment')return;
    fade(E.out(clamp((S.u-3.2)/.6)),()=>{
      fillR({x:180,y:1186,w:720,h:104},COL.panel,8);
      L('旁白：AI 合成语音',540,1214,36);
      L('画面：示意动画与授权实拍',540,1260,36);
    });
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/920,b.h/780);
    posterBg('#6A2777','#3E195E',{x:cx,y:cy,rays:0});
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    // 一只正在起泡的开放碗，旁边同一件有水垢的锅；不给“更干净”的虚假实验结果。
    potTop(0,195,.90,1);bowl(0,-87,1.49,1,2.35);spoon(183,-288,.83,-.64,0,true);
    bottle(-324,85,.69);packet(339,127,.75);
    ctx.restore();
  };
})();
