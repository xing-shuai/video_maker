'use strict';
// 同一厨房台面上的可能传播链；水滴和菌符号为定性放大，不是喷距/菌数/感染实验。
// 黑笔=食物/器具/手；蓝笔=水；红笔=污染符号。形状比例固定，只做刚体运动。
(() => {
  const TAU=Math.PI*2;
  const L=(s,x,y,size=35,c=COL.ink)=>txt(s,x,y,{size,weight:800,color:c,align:'center',base:'middle'});
  const fade=(a,f)=>{if(a<=0)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  function oval(x,y,rx,ry,c,a=1){fade(a,()=>{ctx.fillStyle=c;ell(x,y,rx,ry);});}
  // 不对称鸡胸：厚端圆润、另一端收尖；短肌纤维，不用贝壳式放射长纹。
  function filletPath(){ctx.beginPath();ctx.moveTo(-133,-24);ctx.bezierCurveTo(-151,-94,-102,-144,-36,-137);ctx.bezierCurveTo(43,-129,97,-65,133,28);ctx.bezierCurveTo(149,70,164,103,130,115);ctx.bezierCurveTo(93,130,46,76,10,72);ctx.bezierCurveTo(-57,82,-116,52,-133,-24);ctx.closePath();}
  function chicken(x,y,k=1,cooked=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(-.14);ctx.scale(k,k);
    oval(8,119,117,18,COL.ink,.11);
    filletPath();ctx.fillStyle=COL.panel;ctx.fill();
    ctx.save();filletPath();ctx.clip();
    // 黄笔只标锅中烹熟状态；不把颜色当真实熟度判据。
    fade(cooked,()=>{filletPath();ctx.fillStyle=COL.sun;ctx.fill();});
    for(let i=0;i<7;i++){const xx=-99+(i%3)*55,yy=-93+Math.floor(i/3)*55;line(xx,yy,xx+24,yy+15,COL.ink,2.5,.25*(1-cooked));}
    fade(cooked,()=>{for(let i=0;i<5;i++)line(-94+(i%3)*59,-71+Math.floor(i/3)*63,-66+(i%3)*59,-54+Math.floor(i/3)*63,COL.ink,3,.45);});
    ctx.restore();ctx.beginPath();ctx.moveTo(-112,-35);ctx.bezierCurveTo(-128,-98,-74,-122,-26,-108);ctx.strokeStyle=rgba(COL.panel,.85);ctx.lineWidth=6;ctx.stroke();ctx.restore();
  }
  function hand(x,y,k=1){ctx.save();ctx.translate(x,y);ctx.scale(k,k);fillR({x:-49,y:130,w:100,h:310},COL.ink,15);fillR({x:-49,y:40,w:102,h:126},COL.panel,34);fillR({x:-80,y:-25,w:50,h:104},COL.panel,23);for(let i=0;i<3;i++)fillR({x:-27+i*30,y:-41+i*7,w:39,h:91},COL.panel,18);line(-23,96,27,108,COL.ink,3);line(-20,123,26,132,COL.ink,3);ctx.restore();}
  function faucet(on=1,t=0){
    fillR({x:-283,y:-383,w:108,h:49},COL.ink,16,.12);fillR({x:-272,y:-407,w:86,h:78},COL.panel,18);
    ctx.beginPath();ctx.moveTo(-231,-368);ctx.lineTo(-231,-416);ctx.bezierCurveTo(-231,-464,-126,-468,-126,-407);ctx.lineTo(-126,-290);ctx.strokeStyle=COL.ink;ctx.lineWidth=35;ctx.lineCap='round';ctx.stroke();
    ctx.beginPath();ctx.moveTo(-231,-368);ctx.lineTo(-231,-416);ctx.bezierCurveTo(-231,-464,-126,-468,-126,-407);ctx.lineTo(-126,-290);ctx.strokeStyle=COL.panel;ctx.lineWidth=22;ctx.stroke();
    fillR({x:-149,y:-309,w:46,h:30},COL.panel,7);line(-237,-381,-298,-397,COL.ink,11);line(-237,-381,-298,-397,COL.panel,5);
    if(on>0){for(let i=0;i<4;i++){line(-136+i*7,-276,-136+i*7,-27,COL.blue,4,on*.8);const p=(t*.9+i*.24)%1;line(-136+i*7,-270+p*220,-136+i*7,-246+p*220,COL.blue,6,on);}}
  }
  function sink(){fillR({x:-431,y:-189,w:426,h:609},COL.panel,48);strokeR({x:-411,y:-167,w:386,h:565},COL.ink,5,42);strokeR({x:-390,y:-145,w:344,h:515},COL.ink,3,32,.4);oval(-220,292,52,28,COL.ink,.3);oval(-220,292,36,18,COL.panel);for(let i=0;i<4;i++)line(-244+i*15,286,-244+i*15,299,COL.ink,3);}
  function board(x=53,y=-111,w=374,h=514){fillR({x:x+7,y:y+12,w,h},COL.ink,29,.12);fillR({x,y,w,h},COL.panel,26);strokeR({x:x+13,y:y+14,w:w-26,h:h-28},COL.ink,3,20,.4);strokeR({x:x+w*.35,y:y+24,w:w*.30,h:23},COL.ink,4,12);for(let i=0;i<6;i++)line(x+35+i*53,y+89,x+28+i*53,y+h-39,COL.ink,2,.1);}
  function cucumber(x,y,k=1,sliced=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(-.21);ctx.scale(k,k);
    // 深色疙瘩皮、浅色切口和三瓣种子；不画成刷毛状长条纹。
    fillR({x:-42,y:-119,w:84,h:230},COL.ink,40);line(-24,-80,-24,64,COL.panel,4,.65);
    for(let i=0;i<13;i++)oval(-10+(i%3)*16,-90+Math.floor(i/3)*39,2.8,3.5,COL.panel,.75);
    const section=(xx,yy,rx=42,ry=22)=>{oval(xx,yy,rx,ry,COL.ink);oval(xx,yy,rx-7,ry-5,COL.panel);for(let q=0;q<3;q++){const a=q*TAU/3;oval(xx+Math.cos(a)*12,yy+Math.sin(a)*6,3,4,COL.ink,.7);}};
    section(0,108);
    for(let i=0;i<3;i++)fade(clamp(sliced*3-i),()=>{const yy=124+i*(19+22*sliced);section(i*12*sliced,yy);});
    ctx.restore();
  }
  function knife(x,y,k=1,a=-Math.PI/2){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(k,k);ctx.beginPath();ctx.moveTo(-13,-117);ctx.lineTo(35,-117);ctx.lineTo(35,73);ctx.quadraticCurveTo(-20,61,-13,-117);ctx.closePath();ctx.fillStyle=COL.panel;ctx.fill();line(30,-109,30,62,COL.ink,3);fillR({x:-8,y:72,w:44,h:111},COL.ink,12);for(let i=0;i<2;i++)oval(14,100+i*43,4,4,COL.panel);ctx.restore();}
  function germ(x,y,k=1,a=1){fade(a,()=>{ctx.save();ctx.translate(x,y);ctx.rotate(.35);ctx.scale(k,k);fillR({x:-16,y:-9,w:32,h:18},COL.hot,9);for(let i=0;i<4;i++)line(-10+i*7,-14,-10+i*7,-8,COL.hot,3);line(-19,0,-25,-5,COL.hot,3);line(18,0,25,7,COL.hot,3);ctx.restore();});}
  function drop(x,y,r=10,a=1){fade(a,()=>{ctx.beginPath();ctx.moveTo(x,y-r*1.8);ctx.bezierCurveTo(x-r,y-r*.1,x-r,y+r,x,y+r);ctx.bezierCurveTo(x+r,y+r,x+r,y-r*.1,x,y-r*1.8);ctx.fillStyle=COL.blue;ctx.fill();});}
  function spray(p,bugs=false){
    for(let i=0;i<5;i++){const q=clamp(p*1.56-i*.13),x=lerp(-111,128+i*43,q),y=lerp(-22,55+i*53,q)-Math.sin(q*Math.PI)*(145-i*12);if(q>0&&q<1){drop(x,y,9,1);if(bugs)germ(x,y,0.48);}}
  }
  function contaminated(a=1){for(let i=0;i<5;i++)germ(159+(i%2)*119,95+Math.floor(i/2)*80,.83,a);}
  function pot(x,y,k=1,done=0,t=0,meat=true){ctx.save();ctx.translate(x,y);ctx.scale(k,k);oval(0,0,150,130,COL.panel);ctx.beginPath();ctx.ellipse(0,0,130,111,0,0,TAU);ctx.strokeStyle=COL.ink;ctx.lineWidth=5;ctx.stroke();for(const s of [-1,1])strokeR({x:s*173-24,y:-37,w:48,h:74},COL.ink,12,15);if(meat)chicken(0,0,.66,done);for(let i=0;i<3;i++){const p=(t*.4+i/3)%1;oval(-70+i*66,70-p*24,9,9,COL.blue,done*Math.sin(p*Math.PI));}ctx.restore();}
  function surface(live=false){const a=G.art;G.art=false;fillR({x:0,y:240,w:W,h:1100},mix(COL.blue,COL.bg,live?.55:.91));G.art=a;for(let i=0;i<5;i++)line(i*270,240,i*270,1340,COL.blue,3,.12);line(0,530,W,530,COL.blue,3,.12);}
  function stove(){fillR({x:-431,y:-189,w:426,h:609},COL.panel,34);strokeR({x:-411,y:-167,w:386,h:565},COL.ink,4,26);for(const r of [110,135]){ctx.beginPath();ctx.arc(-207,85,r,0,TAU);ctx.strokeStyle=COL.ink;ctx.lineWidth=4;ctx.stroke();}for(const x of [-281,-139]){oval(x,309,26,26,COL.panel);line(x,289,x,306,COL.ink,5);}L('灶台',-213,370,30);}
  function base(o={}){if(o.stove)stove();else{sink();faucet(o.on??1,o.t||0);}board();const dx=o.shift||0;if(!o.empty)chicken(-153+dx,45,.93);if(o.hand)hand(-180+dx,112,.94);}
  HERO.moment=S=>{
    const close=S.moment==='close',u=S.u;
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();surface(true);
    ctx.save();ctx.translate(540,845);ctx.scale(1.09,1.09);base({on:close?0:clamp((u-.15)/.5),t:S.t,empty:false,hand:true,shift:close?0:46*Math.sin(clamp((u-.2)/2.9)*Math.PI)});
    if(close){cucumber(251,93,.83,0);}else{spray(clamp((u-.65)/1.7));if(u>2.4)spray(((u-2.4)*.6)%1);}
    ctx.restore();
    if(!close&&u>=2.45&&u<6.15)fade(Math.min((u-2.45)/.25,(6.15-u)/.25),()=>{img('chicken',{x:90,y:259,w:450,h:300},{fit:'contain',rad:9});L('生鸡肉 · 实拍',315,585,31);const a=G.art;G.art=false;credit('chicken',974,1312,{size:32});G.art=a;});
    ctx.restore();
  };
  HERO.spread=S=>{
    const stage=S.t>=S.cues[3].t0?3:S.t>=S.cues[2].t0?2:S.t>=S.cues[1].t0?1:0;
    surface();L(stage===0?'水花可能带走什么':stage===1?'同一块案板':stage===2?'肉熟了，板没处理':'这条链叫交叉污染',540,301,40);
    ctx.save();ctx.beginPath();ctx.rect(60,340,960,950);ctx.clip();ctx.translate(540,821);ctx.scale(1.02,1.02);
    const showBoard=stage>0?1:S.W(0,'案板上',.6);
    base({on:stage===0?1:0,t:S.t,empty:stage>=2,stove:stage>=2});
    if(stage===0){
      const bugs=S.W(0,'致病菌',.4),p=S.W(0,'飞溅',1.5);germ(-173,8,1.15,bugs);spray(p,true);contaminated(showBoard);
      // 局部放大从同一鸡肉表面接出，菌形是符号而非显微照片。
      fade(bugs,()=>{line(-188,-29,22,-319,COL.ink,3,.6,[8,9]);oval(55,-341,75,62,COL.panel);germ(51,-355,1.9);L('菌',55,-310,27);});
      L('生鸡肉',-214,375,33);fade(showBoard,()=>L('水滴落到案板',237,427,32));
    } else {
      contaminated();
      if(stage===1){
        const inK=E.io(S.W(1,'拿来',.6)),cut=E.io(S.W(1,'切',.8)),tr=S.W(1,'沾到',.5);
        fade(clamp(inK*3),()=>cucumber(251+130*(1-inK),69-190*(1-inK),.87,cut));
        if(inK>.9){knife(271,165+18*Math.sin(cut*Math.PI),.69);germ(281,228,.8,tr);}
        L('生鸡肉',-214,375,33);L('即食黄瓜',241,427,33);
      }else if(stage===2){
        const cooked=S.W(2,'煮熟了',.7),into=E.io(S.W(2,'下锅',.65)),eat=E.io(S.W(2,'入口',1.6));pot(-207,85,.92,cooked,S.t,false);chicken(lerp(-153,-207,into),lerp(45,85,into)-Math.sin(into*Math.PI)*95,lerp(.93,.61,into),cooked);cucumber(251,73,.87,1);
        germ(281,228,.8,1);fade(eat,()=>{oval(lerp(282,437,eat),lerp(223,411,eat),38,21,COL.panel);germ(lerp(282,437,eat),lerp(223,411,eat),.8);});
        L(cooked>.8?'煮熟状态示意':'鸡肉入锅',-210,429,31);L('案板仍可能留菌',230,427,31);
      } else {
        pot(-207,85,.92,1,S.t);cucumber(251,73,.87,1);germ(281,228,.8);
        // 只强调已演示过的水滴/接触路径，不给风险数值。
        const path=S.W(3,'水滴和接触',1.3);arrow(182,177,274,224,COL.hot,5,path,16);
        L('水滴 → 案板 → 黄瓜',0,-287,34);fade(S.W(3,'交叉污染',.4),()=>L('交叉污染',0,465,42));
      }
    }
    ctx.restore();L('菌为放大符号 · 定性示意，非实测',540,1306,27,COL.ink);
    if(stage===1){const dt=S.t-S.cues[1].t0; if(dt>=1.4&&dt<5.1)fade(Math.min((dt-1.4)/.25,(5.1-dt)/.25),()=>{img('cucumber',{x:100,y:352,w:420,h:320},{fit:'contain',rad:10});L('黄瓜 · 实拍',310,704,30);const a=G.art;G.art=false;credit('cucumber',974,1271,{size:32});G.art=a;});}
  };
  VIS.separate=(r,S,k)=>{
    fit(r,780,400,()=>{board(5,55,280,315);board(495,55,280,315);chicken(145,203,.65);cucumber(634,198,.63,1);
      const wash=S.W(0,'洗手',.4),clean=S.W(0,'清洁消毒',.6);
      // 两块固定案板始终分开；同句后半段依次出现洗手/接触面处理。
      line(391,55,391,350,COL.ink,4,.35,[10,12]);fade(wash,()=>{hand(383,144,.43);for(let i=0;i<3;i++)drop(358+i*24,75+((S.t*.7+i*.28)%1)*71,8);});
      fade(clean,()=>{fillR({x:49+Math.sin(S.t*2)*20,y:291,w:95,h:54},COL.blue,11);fillR({x:297,y:252,w:59,h:94},COL.panel,9);fillR({x:305,y:235,w:42,h:24},COL.ink,6);L('清洁消毒',390,390,27);});},'center');
  };
  VIS.cook=(r,S,k)=>{
    // 单一小动画：锅里加热，旁边关闭的水龙头；不表述蒸汽/颜色能判断安全。
    ctx.save();const m=Math.min(r.w/780,r.h/400);ctx.translate(r.x+r.w*.5,r.y+r.h*.52);ctx.scale(m,m);
    pot(100,6,1.14,1,S.t);line(-237,-98,-237,78,COL.ink,19);line(-237,-98,-160,-98,COL.ink,19);line(-160,-98,-160,-42,COL.ink,19);line(-260,95,-139,-80,COL.hot,9);for(let i=0;i<3;i++){const q=(S.t*.45+i/3)%1;arrow(18+i*79,167-q*25,18+i*79,130-q*25,COL.blue,5,Math.sin(q*Math.PI),12);}ctx.restore();
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/900,b.h/750);
    posterBg('#136FA7','#084373',{x:cx,y:cy,rays:0});ctx.save();ctx.translate(cx,cy+5);ctx.scale(k,k);
    // 手里同一块生鸡肉，水流正在碰到它；没有菌图或虚构病情。
    fillR({x:-425,y:206,w:850,h:131},COL.panel,28);chicken(-50,29,1.55);hand(-83,132,1.1);
    ctx.save();ctx.translate(40,-8);faucet(1,0);ctx.restore();
    for(let i=0;i<6;i++)drop(110+i*41,13+i*22-Math.sin(i*.5)*60,17);ctx.restore();
  };
})();
