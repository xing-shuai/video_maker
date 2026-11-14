'use strict';
// 定性表面/去向示意；不是材料试验、器官模型或毒理概率测量。
// 黑=结构，红=损坏/禁用，蓝=温和操作/水，黄=食物/油；只作刚体运动及等比缩放。
(() => {
  const TAU=Math.PI*2,STEEL='#AEBAC0',LIGHT='#D7DEE0',SKIN='#D6A27D';
  const L=(s,x,y,n=38,c=COL.ink)=>txt(s,x,y,{size:n,weight:800,color:c,align:'center',base:'middle'});
  const fade=(a,f)=>{if(a<=0)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  const oval=(x,y,rx,ry,c,a=1)=>fade(a,()=>{ctx.fillStyle=c;ell(x,y,rx,ry);});
  const shape=(pts,c)=>{ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();};
  const no=(x,y,k=1)=>{ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.beginPath();ctx.arc(0,0,30,0,TAU);ctx.moveTo(-21,21);ctx.lineTo(21,-21);ctx.strokeStyle=COL.hot;ctx.lineWidth=7;ctx.stroke();ctx.restore();};
  function flake(x,y,k=1,r=0){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(k,k);shape([[-26,-11],[-5,-24],[24,-13],[31,7],[8,22],[-23,13]],COL.ink);ctx.strokeStyle=LIGHT;ctx.lineWidth=2;ctx.stroke();line(-14,-9,0,-16,LIGHT,2,.7);ctx.restore();}
  function patch(){ctx.beginPath();ctx.moveTo(74,-77);ctx.bezierCurveTo(90,-73,99,-104,114,-98);ctx.bezierCurveTo(129,-85,151,-99,161,-82);ctx.lineTo(153,-60);ctx.bezierCurveTo(149,-41,177,-36,172,-17);ctx.bezierCurveTo(158,-13,157,9,138,15);ctx.bezierCurveTo(123,3,102,16,91,3);ctx.bezierCurveTo(83,-6,67,-6,70,-24);ctx.lineTo(78,-43);ctx.bezierCurveTo(69,-53,80,-64,74,-77);ctx.closePath();}
  function pan(x,y,k=1,r=0,broken=false,egg=0,slide=0,hand=false){
    ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(k,k);
    shape([[-38,237],[-32,310],[32,310],[38,237]],STEEL);
    fillR({x:-34,y:292,w:68,h:226},COL.ink,25);line(-20,315,-20,461,LIGHT,3,.6);oval(0,489,9,14,COL.bg);
    oval(0,9,279,279,COL.ink);oval(0,0,280,280,STEEL);oval(0,-3,268,268,LIGHT);oval(0,-7,255,255,COL.ink);
    ctx.beginPath();ctx.arc(0,-5,244,3.5,5.3);ctx.strokeStyle=rgba(LIGHT,.58);ctx.lineWidth=4;ctx.stroke();
    ctx.beginPath();ctx.arc(0,-15,213,.3,2.6);ctx.strokeStyle=rgba(LIGHT,.27);ctx.lineWidth=3;ctx.stroke();
    if(broken){const a=G.art;G.art=false;const metal=ctx.createLinearGradient(70,-93,167,19);metal.addColorStop(0,'#65757D');metal.addColorStop(.48,'#9AAAB0');metal.addColorStop(1,'#75858D');patch();ctx.fillStyle=metal;ctx.fill();ctx.save();patch();ctx.clip();for(let i=0;i<10;i++)line(65,-96+i*13,180,-80+i*13,LIGHT,1,.15);ctx.restore();patch();ctx.strokeStyle=COL.ink;ctx.lineWidth=4;ctx.stroke();ctx.beginPath();ctx.moveTo(91,3);ctx.bezierCurveTo(102,16,123,3,138,15);ctx.bezierCurveTo(157,9,158,-13,172,-17);ctx.strokeStyle=LIGHT;ctx.lineWidth=1.5;ctx.stroke();G.art=a;}
    oval(-30,217,10,10,STEEL);oval(30,217,10,10,STEEL);line(-35,217,-25,217,COL.ink,2);line(25,217,35,217,COL.ink,2);
    if(egg){ctx.save();ctx.translate(-82+slide,-5+slide*.12);ctx.rotate(-.1);ctx.beginPath();ctx.moveTo(-78,6);ctx.bezierCurveTo(-101,-55,-27,-78,4,-59);ctx.bezierCurveTo(62,-75,107,-24,76,19);ctx.bezierCurveTo(88,66,22,74,-12,56);ctx.bezierCurveTo(-59,78,-90,46,-78,6);ctx.fillStyle=COL.panel;ctx.fill();oval(9,-3,37,36,COL.sun);ctx.restore();}
    ctx.restore();if(hand){const hx=x-Math.sin(r)*420*k,hy=y+Math.cos(r)*420*k;grip(hx,hy,k,r);}
  }
  function grip(x,y,k,r){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(k,k);
    ctx.beginPath();ctx.moveTo(-27,187);ctx.bezierCurveTo(-23,105,-68,57,-56,1);ctx.bezierCurveTo(-51,-32,-24,-37,-3,-19);ctx.lineTo(31,5);ctx.bezierCurveTo(68,28,44,64,22,88);ctx.lineTo(42,187);ctx.closePath();ctx.fillStyle=SKIN;ctx.fill();
    for(let i=0;i<3;i++){fillR({x:-29-i*3,y:6+i*25,w:68,h:25},SKIN,12);line(-13,27+i*25,23,27+i*25,COL.ink,2,.35);}
    ctx.beginPath();ctx.moveTo(-42,30);ctx.bezierCurveTo(-80,5,-73,-26,-53,-22);ctx.bezierCurveTo(-35,-19,1,18,-7,32);ctx.bezierCurveTo(-17,48,-30,40,-42,30);ctx.fillStyle=SKIN;ctx.fill();
    fillR({x:-28,y:165,w:78,h:35},COL.panel,5);fillR({x:-31,y:196,w:84,h:250},COL.blue,7);ctx.restore();}
  function kitchen(){const art=G.art;G.art=false;fillR({x:0,y:240,w:W,h:1100},mix(COL.blue,COL.bg,.40));fillR({x:0,y:728,w:W,h:612},mix(COL.sun,COL.bg,.38));G.art=art;
    for(let i=1;i<5;i++)line(i*250,240,i*250,730,COL.ink,2,.1);line(0,496,W,496,COL.ink,2,.1);line(0,728,W,728,COL.ink,4,.3);
    fillR({x:76,y:911,w:920,h:370},STEEL,48);fillR({x:103,y:935,w:865,h:319},COL.bg,40);oval(236,1167,34,34,STEEL);for(let i=0;i<4;i++)line(211,1154+i*8,261,1154+i*8,COL.ink,3,.6);
    ctx.beginPath();ctx.moveTo(177,907);ctx.lineTo(177,732);ctx.bezierCurveTo(177,641,316,640,316,738);ctx.lineTo(316,777);ctx.strokeStyle=STEEL;ctx.lineWidth=27;ctx.stroke();}
  HERO.moment=S=>{
    const close=S.moment==='close',m=close?1:E.io(clamp((S.u-.8)/1.8));
    const photo=close?0:clamp((S.u-3.1)/.4)*clamp((7.1-S.u)/.4);
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();kitchen();
    const x=lerp(lerp(453,515,m),480,photo),y=lerp(lerp(710,748,m),1044,photo),k=lerp(1.13,.55,photo),r=-.64+m*.62;
    pan(x,y,k,r,true,1,-60+m*145,true);
    // 同一块已松脱碎屑从缺口滑向锅内食物；不落到水槽处，避免误看成按钮。
    // 全程保留锅面局部坐标与刚体旋转，掉屑动作不用于证明毒性或安全。
    const lx=lerp(116,30,m),ly=lerp(-39,30,m);
    flake(x+(lx*Math.cos(r)-ly*Math.sin(r))*k,y+(lx*Math.sin(r)+ly*Math.cos(r))*k,k*.85,r+m*.55);
    if(photo>0){
      fade(photo,()=>img('pan',{x:110,y:265,w:860,h:430},{fit:'cover',zoom:1.28,focus:[.45,1],rad:18}));
      L('不粘锅 · 实拍',540,748,36);
      const a=G.art;G.art=false;fillR({x:110,y:766,w:860,h:64},COL.ink,8);credit('pan',966,813,{size:36,alpha:1});G.art=a;
    }ctx.restore();
  };
  function section(x,y,w,broken=true,groove=0,oil=0){
    fillR({x,y:y+24,w,h:70},STEEL,9);line(x+8,y+77,x+w-8,y+77,COL.ink,3,.25);
    const left=w*.45,right=w*.65;
    if(broken){fillR({x,y,w:left,h:26},COL.ink,3);fillR({x:x+right,y,w:w-right,h:26},COL.ink,3);shape([[x+left-15,y],[x+left+8,y-13],[x+left+16,y+24],[x+left,y+26]],COL.ink);}
    else {fillR({x,y,w,h:26},COL.ink,3);if(groove>0)line(x+w*.25,y+5,x+w*(.25+groove*.43),y+8,COL.hot,7);}
    if(oil>0)fade(.55,()=>fillR({x,y:y-7,w:w*oil,h:7},COL.sun,2));
  }
  function book(x,y){shape([[x-65,y-45],[x,y-29],[x,y+58],[x-65,y+42]],COL.panel);shape([[x,y-29],[x+65,y-45],[x+65,y+42],[x,y+58]],COL.panel);for(let i=0;i<3;i++){line(x-51,y-20+i*18,x-13,y-10+i*18,COL.ink,3);line(x+13,y-10+i*18,x+51,y-20+i*18,COL.ink,3);}}
  function damagePair(S){
    pan(500,632,.78,-.38,true);line(392,646,215,1018,COL.ink,3,.5,[8,8]);line(592,620,815,1018,COL.ink,3,.5,[8,8]);
    section(110,1055,370,false,.48);section(610,1055,370,true);
    L('浅擦痕',292,991,38);L('明显剥落',792,991,38,COL.hot);book(218,1235);L('看说明书',400,1242,34,COL.blue);L('停用更换',790,1242,40,COL.hot);
    // 观察圈在同一组表面上巡视，不改变裂痕或夸大为持续破裂。
    const cu=S.cues.findLast(c=>S.t>=c.t0)||S.cues[0],v=clamp((S.t-cu.t0)/3.4),x=lerp(275,795,E.io(v));
    ctx.beginPath();ctx.arc(x,1063,38,0,TAU);ctx.moveTo(x+27,1090);ctx.lineTo(x+51,1114);ctx.strokeStyle=COL.blue;ctx.lineWidth=4;ctx.stroke();
  }
  const routePts=[[340,701],[510,750],[711,838],[586,926],[361,1004],[504,1105],[709,1193]];
  function pathAt(p){const q=clamp(p)*(routePts.length-1),i=Math.min(routePts.length-2,Math.floor(q)),v=q-i;return [lerp(routePts[i][0],routePts[i+1][0],v),lerp(routePts[i][1],routePts[i+1][1],v)];}
  function route(){ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();routePts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=mix(COL.blue,COL.bg,.65);ctx.lineWidth=101;ctx.stroke();ctx.strokeStyle=COL.panel;ctx.lineWidth=72;ctx.stroke();ctx.restore();arrow(710,1220,710,1272,COL.blue,7,1,18);}
  // 以下旧damage/care仅保留绘图片段便于本期历史对照，不在当前分镜调用。
  // 当前正式英雄场景在下方：原始语音speed1.0，所有动作只随当前词时间走，无时间拉伸。
  HERO.damage=original=>{
    const offset=original.props.cueOffset||0,S={...original,W:(i,...args)=>original.W(i-offset,...args)};
    const local=S.cues.reduce((n,c,i)=>S.t>=c.t0?i:n,0),stage=local+offset,u=S.t-S.cues[local].t0;
    if(stage===0){
      L('先看不粘表面',540,315,46);pan(494,640,.73,-.45,false,1,Math.sin(u*.7)*12);
      line(603,625,770,916,COL.ink,3,.5,[8,8]);section(160,1065,760,false);
      oval(lerp(355,670,E.io(S.W(0,'减少粘附',1.5))),1040,92,25,COL.sun);
      L('食物',225,974,35);L('涂层',220,1183,36);L('锅体',760,1183,36);
      fade(S.W(0,'聚四氟乙烯',.4),()=>pill('PTFE',746,437,{size:40,bg:COL.sun,color:COL.ink,align:'center',h:62}));
    }else if(stage===1){
      L('表面破损，可能继续掉屑',540,315,43);pan(491,654,.75,-.44,true,1,0);
      const p=E.io(S.W(1,'继续掉屑',1.4));flake(lerp(585,770,p),lerp(600,881,p),.8,p*.7);
      section(160,1080,760,true);fade(S.W(1,'更粘',.35),()=>oval(383,1057,80,23,COL.sun));
      fade(S.W(1,'停用更换',.4),()=>pill('停用 · 更换',540,1257,{size:45,bg:COL.hot,color:COL.on,align:'center',h:72}));
    }else if(stage===2){
      L('更换是在处理损坏',540,315,44);damagePair(S);
    }else if(stage===3){
      L('只说少量、偶然误食',540,315,43);pan(334,483,.42,-.44,true);flake(768,490,1.2,.1);
      L('PTFE',773,411,38);L('消化道示意',770,571,34,COL.blue);route();
      const p=E.io(S.W(3,'少量',5.6)),exit=E.io(S.W(3,'排出',.55)),[x,y]=pathAt(p);
      flake(lerp(x,710,exit),lerp(y,1272,exit),.95,-.13);
      fade(S.W(3,'不被消化',.3),()=>L('不被消化',225,906,36));fade(S.W(3,'排出',.3),()=>L('原样排出',471,1265,37,COL.blue));
    }else if(stage===4){
      L('少量偶然 ≠ 长期反复',540,315,44);pan(337,579,.48,-.44,true);flake(756,571,1.7,.12);
      L('少量偶然',312,887,38);L('长期反复',767,887,38);line(543,815,543,1170,COL.ink,3,.35,[9,9]);
      flake(314,995,1.25,-.1);
      for(let i=0;i<3;i++){const p=(u*.1+i*.31)%1;flake(680+i*79,979+p*100,.7,-.1);}
      L('通常不预期健康损害',309,1188,32,COL.blue);L('患病概率未给出',767,1188,34);
      L('BfR / SFA',540,1283,32,COL.dim);
    }else{
      L('换锅：停止继续用破损表面',540,315,40);pan(480,661,.76,-.43,true);
      const fall=E.io(S.W(5,'继续掉屑',1.2));flake(lerp(572,766,fall),lerp(607,896,fall),.7,fall*.55);
      const oil=E.io(S.W(5,'刷油',1.2));section(160,1080,760,true,0,oil);fade(oil,()=>L('油不能补回涂层',540,1242,39,COL.hot));
      fade(1-oil,()=>pill('减少继续掉屑',540,1242,{size:40,bg:COL.hot,color:COL.on,align:'center',h:67}));
      fade(oil,()=>{oval(545,666,72,19,COL.sun,.48);for(let i=0;i<3;i++){const p=(u*.4+i*.33)%1;oval(551,470+p*160,5,10,COL.sun,.58);}});
    }
  };
  function stove(S,heat=.3,flame=1){
    fillR({x:165,y:925,w:750,h:306},STEEL,30);oval(540,985,233,130,COL.ink);oval(540,985,207,108,COL.bg);
    fade(flame,()=>{for(let i=0;i<7;i++){const x=368+i*57,y=981+(i%2)*14;ctx.save();ctx.translate(x,y);ctx.scale(.44+heat*.3,.44+heat*.3);ctx.beginPath();ctx.moveTo(-15,19);ctx.bezierCurveTo(-34,-4,-3,-28,0,-45);ctx.bezierCurveTo(31,-11,24,14,14,20);ctx.fillStyle=COL.hot;ctx.fill();ctx.restore();}});
    for(const x of [287,793])fillR({x:x-24,y:965,w:48,h:72},COL.ink,9);
    oval(540,1160,42,42,COL.ink);const a=-2.2+heat*2.4;line(540,1160,540+Math.cos(a)*28,1160+Math.sin(a)*28,LIGHT,5);
  }
  function water(x,y,t,a=1){fade(a,()=>{for(let i=0;i<5;i++){const q=(t*.65+i*.2)%1;line(x+i*12,y+q*150,x+i*12,y+q*150+34,COL.blue,5,.8);}});}
  function tool(x,y,k,r,wood=true){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(k,k);fillR({x:-15,y:-198,w:30,h:168},wood?COL.sun:STEEL,13);oval(0,-170,4,8,COL.bg);ctx.beginPath();ctx.moveTo(-19,-45);ctx.lineTo(-54,17);ctx.bezierCurveTo(-58,29,58,29,54,17);ctx.lineTo(19,-45);ctx.closePath();ctx.fillStyle=wood?COL.sun:STEEL;ctx.fill();for(let i=-1;i<=1;i++)line(i*22,-8,i*25,11,COL.ink,3,.6);ctx.restore();}
  HERO.care=original=>{
    const offset=original.props.cueOffset||0,S={...original,W:(i,...args)=>original.W(i-offset,...args)};
    const local=S.cues.reduce((n,c,i)=>S.t>=c.t0?i:n,0),stage=local+offset,u=S.t-S.cues[local].t0;
    if(stage===0){
      L('与掉皮不同：另防过热',540,315,42);const heat=1-E.io(S.W(0,'中小火',1.2));stove(S,.18+heat*.65);pan(508,728,.79,-.32,false,1,Math.sin(u*.7)*8);
      L('完好锅也要防',540,441,39,COL.hot);no(847,1234,.85);L('不空烧',738,1237,38,COL.hot);
      fade(S.W(0,'通风',.45),()=>{for(let i=0;i<3;i++)arrow(350+i*160,540,350+i*160,473,COL.blue,5,.6,13);});
    }else if(stage===1){
      L('用软工具推，不用硬物刮',540,315,42);pan(321,716,.65,-.25,false);pan(795,716,.65,.25,false);
      const push=E.io(S.W(1,'推食物',1.3)),cut=E.io(S.W(1,'切划',1.2));
      oval(745+push*58,723,42,29,COL.panel);oval(751+push*58,719,18,18,COL.sun);tool(726+push*58,697,.74,.3,true);tool(272+cut*68,712,.72,-.25,false);
      fade(cut,()=>line(272,721,272+cut*68,732,COL.hot,5));no(315,1067,1);L('硬铲切划',315,1158,37,COL.hot);L('木铲推食物',775,1158,37,COL.blue);
      fade(S.W(1,'钢丝球',.4),()=>{for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(240+(i%3)*17,433+Math.floor(i/3)*13,30,i*.6,i*.6+4);ctx.strokeStyle=STEEL;ctx.lineWidth=4;ctx.stroke();}no(327,463,.9);});
    }else if(stage===2){
      L('先自然降温，再清洗',540,315,44);const cool=E.io(S.W(2,'自然降温',1.5));
      fillR({x:110,y:1015,w:860,h:230},mix(COL.blue,COL.bg,.88),35);for(let i=0;i<4;i++)line(595+i*59,1040,595+i*59,1195,COL.ink,7,.5);
      pan(lerp(405,630,cool),742,.72,-.35,false);water(340,410,u,1-cool);fade(1-cool,()=>no(430,520,1.1));
      L('不热锅冲冷水',540,1262,40,COL.hot);strokeR({x:865,y:652,w:35,h:240},COL.ink,5,16);fillR({x:873,y:873-(1-cool)*190,w:19,h:20+(1-cool)*190},cool>.5?COL.blue:COL.hot,8);oval(883,909,27,27,cool>.5?COL.blue:COL.hot);
    }else if(stage===3){
      L('泡软，再用软海绵洗',540,315,43);const soak=E.io(S.W(3,'泡软',1.25)),wash=E.io(S.W(3,'软海绵',1.7));
      fillR({x:95,y:494,w:890,h:760},STEEL,50);fillR({x:120,y:520,w:840,h:706},COL.bg,38);pan(505,808,.83,-.37,false);fade(soak*.47,()=>oval(505,799,182,155,COL.blue));
      for(let i=0;i<6;i++){const x=396+i*37,y=780+(i%3)*28,gone=clamp((wash-(x-365)/300)*5);fade(1-gone,()=>oval(x,y,16,10,COL.sun));}
      if(wash>0){const x=365+wash*300,y=790+Math.sin(wash*Math.PI)*22;ctx.save();ctx.translate(x,y);ctx.rotate(-.18);fillR({x:-62,y:-30,w:124,h:60},COL.blue,15);fillR({x:-61,y:-29,w:122,h:12},COL.panel,8);ctx.restore();for(let i=0;i<6;i++)oval(x-61-i*18,y-20+(i%2)*34,6,6,COL.panel,.7);}
      L('轻洗，不是补涂层',540,1290,38,COL.blue);
    }else{L('洗净后，再看同一组区别',540,315,42);damagePair(S);}
  };
  // 本轮正式画面：碎屑 → 条件露铝 → 剂量边界 → 独立过热 → 换新后温和维护。
  HERO.flakes=S=>{
    const local=S.cues.reduce((n,c,i)=>S.t>=c.t0?i:n,0),u=S.t-S.cues[local].t0;
    if(local===0){
      L('偶然少量误食',540,315,46);pan(300,493,.44,-.45,true);flake(783,473,1.25,.1);
      fade(S.W(0,'聚四氟乙烯',.35),()=>pill('PTFE',780,389,{size:39,bg:COL.sun,color:COL.ink,align:'center',h:60}));
      L('消化道示意',783,573,34,COL.blue);route();
      // 同一块碎屑始终不改变形状，随“排出”到出口，不制造被吸收/毒性读数。
      const entry=E.io(S.W(0,'少量碎屑',2.5)),travel=E.io(S.W(0,'不被消化',2.7));
      const p=lerp(0,.9,travel),[px,py]=pathAt(p),exit=E.io(S.W(0,'原样排出',.7));
      flake(lerp(lerp(783,px,entry),710,exit),lerp(lerp(473,py,entry),1270,exit),.95,-.13);
      fade(S.W(0,'不被消化',.3),()=>L('不被消化',224,906,36));
      fade(exit,()=>L('原样排出',470,1265,38,COL.blue));
    }else{
      L('少量偶然 ≠ 长期反复',540,315,44);pan(330,575,.48,-.43,true);flake(760,568,1.65,.1);
      line(540,822,540,1160,COL.ink,3,.35,[9,9]);L('少量偶然',309,850,39);L('长期反复',771,850,39);
      flake(308,983,1.2,-.1);for(let i=0;i<3;i++){const p=(u*.09+i*.3)%1;flake(680+i*78,952+p*110,.7,-.1);}
      L('一般不必担心伤身',309,1168,32,COL.blue);L('不能保证安全',771,1168,35);
      L('这是证据边界，不是已证实有害',540,1280,32,COL.dim);
    }
  };
  function contactSection(S,food=0,migration=0){
    const x=150,y=1060,w=780,a=x+w*.45,b=x+w*.65;
    section(x,y,w,true);
    if(food>0)fade(food,()=>{
      // 液体接触涂层上沿，并在缺口内接触铝基材；只在缺口释放示意点。
      const art=G.art;G.art=false;
      ctx.beginPath();ctx.moveTo(x,y-95);ctx.lineTo(x+w,y-95);ctx.lineTo(x+w,y);ctx.lineTo(b,y);ctx.lineTo(b,y+24);ctx.lineTo(a,y+24);ctx.lineTo(a,y);ctx.lineTo(x,y);ctx.closePath();ctx.fillStyle=rgba(COL.sun,.42);ctx.fill();G.art=art;
      for(let i=0;i<6;i++)oval(x+75+i*125,y-53+(i%2)*13,19,12,COL.sun,.8);
      L('酸性或咸的食物',540,920,38);
    });
    if(migration>0){
      for(let i=0;i<6;i++){const p=clamp(migration*1.65-i*.11);if(p<=0)continue;
        const px=lerp((a+b)/2+(i%3-1)*24,a-115+i*72,E.io(p)),py=lerp(y+20,y-66+(i%2)*17,E.io(p));
        oval(px,py,7,7,STEEL);ctx.beginPath();ctx.arc(px,py,7,0,TAU);ctx.strokeStyle=COL.ink;ctx.lineWidth=2;ctx.stroke();
      }
      L('铝迁入食物（示意）',540,1236,38,COL.blue);
    }else{L('涂层',256,1224,36);L('若露出铝锅体',720,1224,36);}
    line(270,1190,340,1072,COL.ink,3,.7);line(710,1190,590,1100,COL.ink,3,.7);
  }
  HERO.aluminium=S=>{
    const local=S.cues.reduce((n,c,i)=>S.t>=c.t0?i:n,0);
    L('条件：确实露出铝锅体',540,315,43);pan(451,580,.69,-.58,true);
    line(505,511,235,1004,COL.ink,3,.42,[8,8]);line(505,511,861,1004,COL.ink,3,.42,[8,8]);
    ctx.save();ctx.globalAlpha*=.55+.18*Math.sin(S.u*2);ctx.beginPath();ctx.arc(505,511,43,0,TAU);ctx.strokeStyle=COL.blue;ctx.lineWidth=4;ctx.stroke();ctx.restore();
    const food=local===1?E.io(S.W(1,'酸性或咸的食物',.6)):0;
    const migration=local===1?E.io(S.W(1,'带出更多铝',1.5)):0;
    contactSection(S,food,migration);
    if(local===1){
      const wait=E.io(S.W(1,'长时间接触',.5));fade(wait,()=>{
        ctx.beginPath();ctx.arc(848,451,55,0,TAU);ctx.strokeStyle=COL.blue;ctx.lineWidth=5;ctx.stroke();
        const a=-Math.PI/2+wait*5.4;line(848,451,848+Math.cos(a)*40,451+Math.sin(a)*40,COL.blue,5);line(848,451,824,433,COL.blue,5);L('长时间接触',818,552,32,COL.blue);
      });
    }else{fade(S.W(0,'铝锅体',.4),()=>pill('若是铝',787,431,{size:40,bg:COL.sun,color:COL.ink,align:'center',h:66}));}
  };
  function neural(x,y,k=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    ctx.beginPath();ctx.moveTo(-90,145);ctx.lineTo(-90,55);ctx.bezierCurveTo(-225,-44,-181,-209,-41,-216);ctx.bezierCurveTo(78,-242,152,-168,146,-82);ctx.lineTo(184,-35);ctx.lineTo(142,-21);ctx.lineTo(131,63);ctx.lineTo(53,75);ctx.lineTo(53,145);ctx.strokeStyle=COL.ink;ctx.lineWidth=6;ctx.stroke();
    const pts=[[-74,-96],[-127,-150],[-139,-57],[-24,-176],[30,-102],[-22,-38],[-64,21]];
    for(let i=1;i<pts.length;i++){line(pts[0][0],pts[0][1],pts[i][0],pts[i][1],COL.blue,5);oval(pts[i][0],pts[i][1],11,11,COL.blue);}
    oval(pts[0][0],pts[0][1],18,18,COL.blue);ctx.restore();
  }
  HERO.dose=S=>{
    const but=E.io(S.W(0,'但这口锅',.65));
    L('长期过量摄铝',540,315,47);neural(524,678,.93);
    const pulse=(S.u%2.8)/2.8;oval(455+Math.sin(pulse*TAU)*22,586+Math.cos(pulse*TAU)*22,5,5,COL.blue,.65);
    L('可能损害神经系统',540,878,42,COL.hot);
    // 这是一般铝毒理条件，不从缺口画出一个已知摄入量、风险概率或伤害程度。
    pan(281,1090,.39,-.7,true);fade(but,()=>{
      L('这口锅摄入量？',738,1077,40);L('缺口不能判断',741,1244,41,COL.blue);
      const mx=310+Math.sin(S.u*1.3)*8,my=1058+Math.cos(S.u*1.3)*8;
      ctx.beginPath();ctx.arc(mx,my,48,0,TAU);ctx.moveTo(mx+37,my+35);ctx.lineTo(mx+73,my+69);ctx.strokeStyle=COL.blue;ctx.lineWidth=5;ctx.stroke();
      L('？',736,1167,77,COL.blue);
    });
  };
  HERO.heat=S=>{
    const avoid=E.io(S.W(0,'别空烧过热',.65)),air=E.io(S.W(0,'做饭',.35));
    L('另一条风险：过热烟气',540,315,44);L('完好的锅也要防',540,405,39,COL.hot);
    stove(S,.85*(1-avoid),1-avoid);pan(488,798,.65,-.31,false,0);no(344,1011,1);
    // 有害分解气体不一定可见，虚线箭头明确是示意，不画“看到冒烟才危险”的阈值。
    fade(1-air,()=>{
      for(let i=0;i<3;i++){const p=(S.u*.22+i*.3)%1;arrow(455+i*65,636-p*65,532+i*65,560-p*65,COL.dim,4,.7,12);}
      L('烟气示意',292,544,32,COL.dim);
    });
    fade(S.W(0,'发热',.3),()=>L('可能发热',820,555,35,COL.hot));
    fade(S.W(0,'寒战',.3),()=>L('寒战',839,630,35,COL.hot));
    fade(S.W(0,'刺激呼吸道',.3),()=>L('呼吸道刺激',804,705,35,COL.hot));
    // 安全提醒保持可读，不让字幕取样刚好拍到淡入中的浅字。
    L('不空烧过热',350,1257,40,COL.blue);
    fade(air,()=>{
      strokeR({x:110,y:447,w:282,h:183},COL.blue,5,6);line(250,448,250,630,COL.blue,4);line(112,540,390,540,COL.blue,4);
      for(let i=0;i<3;i++)arrow(373,480+i*55,472,453+i*55,COL.blue,6,.8,14);
      L('保持通风',747,1257,39,COL.blue);
    });
  };
  HERO.gentle=S=>{
    const low=E.io(S.W(0,'中小火',1)),push=E.io(S.W(0,'木铲',2.2));
    L('换新后：按说明温和用',540,315,43);stove(S,.55-low*.4);pan(478,687,.79,-.43,false,1,-20+push*85);
    tool(391+push*97,654+push*12,.78,-.24,true);
    L('中小火',540,438,38,COL.blue);
    tool(230,1188,.73,.82,true);tool(577,1188,.73,.82,false);
    fade(S.W(0,'耐热硅胶铲',.4),()=>{fillR({x:618,y:1140,w:76,h:47},COL.blue,12);});
    L('木铲',283,1280,36);L('耐热硅胶铲',688,1280,36,COL.blue);
    fade(S.W(0,'少硬刮',.4),()=>{tool(853,605,.5,-.2,false);no(864,667,.9);});
  };
  HERO.wash=S=>{
    const cool=E.io(S.W(0,'自然降温',1.2)),soak=E.io(S.W(0,'泡软',1.4));
    const wash=E.io(S.W(0,'软海绵',1.8)),limit=E.io(S.W(0,'补不回',.5));
    L('降温、泡软、轻洗',540,315,45);
    fillR({x:95,y:475,w:890,h:655},STEEL,50);fillR({x:120,y:500,w:840,h:610},COL.bg,38);
    pan(494,753,.75,-.4,false);fade(soak*.46,()=>oval(494,746,171,151,COL.blue));
    for(let i=0;i<6;i++){const x=389+i*33,y=732+(i%3)*25,gone=clamp((wash-(x-350)/300)*5);fade(1-gone,()=>oval(x,y,15,10,COL.sun));}
    fade(1-cool,()=>{strokeR({x:819,y:526,w:31,h:179},COL.ink,4,14);fillR({x:827,y:545,w:15,h:150},COL.hot,5);oval(835,719,23,23,COL.hot);});
    fade(cool*(1-soak),()=>{strokeR({x:819,y:526,w:31,h:179},COL.ink,4,14);fillR({x:827,y:654,w:15,h:40},COL.blue,5);oval(835,719,23,23,COL.blue);});
    water(325,505,S.u,soak*(1-wash));
    if(wash>0){const x=350+wash*300,y=740+Math.sin(wash*Math.PI)*24;ctx.save();ctx.translate(x,y);ctx.rotate(-.18);fillR({x:-62,y:-30,w:124,h:60},COL.blue,15);fillR({x:-61,y:-29,w:122,h:12},COL.panel,8);ctx.restore();for(let i=0;i<6;i++)oval(x-61-i*18,y-20+(i%2)*34,6,6,COL.panel,.7);}
    if(limit<.02)L('先降温 → 泡软 → 轻洗',540,1282,39,COL.blue);
    else fade(limit,()=>{section(180,1175,720,true);L('补不回掉落的涂层',540,1300,40,COL.hot);});
  };
  for(const name of ['flakes','aluminium','dose','heat','gentle','wash']){const draw=HERO[name];HERO[name]=S=>{ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();try{draw(S);}finally{ctx.restore();}};}
  HERO.cover=S=>{const b=S.box,k=Math.min(b.w/940,b.h/820),cx=b.x+b.w/2,cy=b.y+b.h/2;posterBg('#207DA3','#125A7D',{x:cx,y:cy,rays:0});ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);pan(-40,-78,1.14,-.48,true,0,0,true);ctx.restore();};
})();
