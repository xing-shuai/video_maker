'use strict';
// 固定比例的二维母版。空间只服务前后遮挡；纵向控制由距离/速度/反馈示意解释。
(() => {
  const P={steel:'#BCCBD3',edge:'#718A98',glass:'#21475B',light:'#F4F8FA',teal:'#147D91',gold:'#F2C54D',ink:'#213E50'};
  const label=(s,x,y,c=COL.ink,size=36)=>txt(s,x,y,{size,weight:700,color:c,align:'center',base:'middle'});
  const fade=(a,f)=>{if(a<.005)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  function path(p,c=COL.ink,w=4,a=1,dash=[]){ctx.save();ctx.globalAlpha*=a;ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash(dash);ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.restore();}
  function grad(r,a,b,horizontal=false,rad=16){ctx.save();const g=ctx.createLinearGradient(r.x,r.y,horizontal?r.x+r.w:r.x,horizontal?r.y:r.y+r.h);g.addColorStop(0,a);g.addColorStop(.45,mix(a,b,.28));g.addColorStop(1,b);ctx.fillStyle=g;rr(r,rad);ctx.fill();ctx.restore();}
  function dot(x,y,r,c){ctx.fillStyle=c;ell(x,y,r,r);}
  function wheel(x,y,r,t){ctx.save();ctx.translate(x,y);ctx.rotate(t);dot(0,0,r,'#253D4D');dot(0,0,r*.74,'#A5B9C6');for(let j=0;j<6;j++){const a=j*Math.PI/3;path([[Math.cos(a)*r*.28,Math.sin(a)*r*.28],[Math.cos(a)*r*.64,Math.sin(a)*r*.64]],'#526F81',r*.12);}dot(0,0,r*.24,P.light);ctx.restore();}
  // 780×240 车体，所有尺寸由同一个等比系数决定。
  function train(cx,cy,k,t){ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    ctx.save();ctx.shadowColor='rgba(25,58,77,.16)';ctx.shadowBlur=20;ctx.shadowOffsetY=12;grad({x:-390,y:-120,w:780,h:240},'#F4F8FA','#A5BBC7',false,28);ctx.restore();
    strokeR({x:-390,y:-120,w:780,h:240},P.edge,2,28);path([[-368,-104],[368,-104]],'#FFFFFF',3);
    for(const x of [-330,-213,192]){grad({x,y:-76,w:94,h:98},'#193B50','#426E85',true,11);path([[x+12,-63],[x+65,-63]],'#B2D7E0',3,.45);}
    for(const x of [-68,0]){grad({x,y:-89,w:68,h:190},'#DDE7EC','#A9BEC9',true,7);strokeR({x,y:-89,w:68,h:190},P.edge,2,7);grad({x:x+12,y:-65,w:44,h:90},'#193B50','#3E687D',false,7);}
    fillR({x:-388,y:52,w:776,h:20},P.teal);path([[-387,78],[387,78]],'#F7FBFD',4);
    fillR({x:-316,y:120,w:632,h:12},'#3F596A',4);wheel(-250,139,22,t);wheel(250,139,22,t);
    ctx.restore();}
  function rearDoor(cx,op){
    // 门洞后是车厢内部；门叶只平移、收进门侧，不把洞口拉伸成玻璃。
    // 门洞内是明亮车厢，不用一整块灰板冒充纵深。座椅、扶杆和地板均固定不形变。
    grad({x:cx-225,y:366,w:450,h:710},'#EFF4F4','#C2D4DB',false,4);
    grad({x:cx-198,y:405,w:396,h:240},'#224A60','#547F91',false,18);
    strokeR({x:cx-198,y:405,w:396,h:240},'#8FA9B7',7,18);
    grad({x:cx-225,y:955,w:450,h:121},'#A6B7BC','#5D7988',false,0);
    path([[cx-158,955],[cx-218,1076]],'#C8D6DB',3);path([[cx+158,955],[cx+218,1076]],'#C8D6DB',3);
    grad({x:cx-180,y:735,w:360,h:125},'#4F9EB1','#32778F',false,16);
    grad({x:cx-190,y:852,w:380,h:63},'#6AAABD','#327B95',false,10);
    for(let j=1;j<4;j++)path([[cx-180+j*90,750],[cx-180+j*90,897]],'#A3CCD6',2,.7);
    for(const x of [cx-204,cx+204]){path([[x,388],[x,1005]],'#728E9E',10);path([[x-2,388],[x-2,1005]],'#F6FBFC',4);}
    path([[cx-170,392],[cx+170,392]],'#7B96A5',8);
    for(const x of [cx-105,cx+105]){path([[x,392],[x,457]],'#607F90',5);strokeR({x:x-19,y:456,w:38,h:50},'#E9F1EE',6,12);}
    ctx.save();ctx.beginPath();ctx.rect(cx-225,366,450,710);ctx.clip();
    for(const s of [-1,1]){const x=cx+(s<0?-225:0)+s*op*224;grad({x,y:366,w:225,h:710},'#EFF4F7','#A6BBC7',true,11);strokeR({x,y:366,w:225,h:710},'#708B9A',3,11);grad({x:x+28,y:416,w:169,h:322},'#193B50','#46788E',false,20);path([[x+44,440],[x+172,440]],'#A3C9D6',3,.45);fillR({x,y:901,w:225,h:39},P.teal);fillR({x:x+200,y:800,w:5,h:62},'#638394',3);}
    ctx.restore();
  }
  function platformView(u,close=false){
    const p=close?1:1-Math.pow(1-clamp((u-.25)/2.15),3),offset=-1050*(1-p),op=close?.72:E.io(clamp((u-4.4)/1.1));
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();
    grad({x:0,y:240,w:1080,h:1100},'#E5EDF0','#AABEC9',false,0);
    // 后方列车外壁整体滑过，最后停止。前景站台门始终固定。
    ctx.save();ctx.translate(offset,0);grad({x:-1600,y:320,w:3600,h:770},'#EDF3F6','#9EB4C0',false,20);
    path([[-1600,345],[2000,345]],'#FFFFFF',8,.8);fillR({x:-1600,y:901,w:3600,h:39},P.teal);
    for(let j=-2;j<3;j++){const cx=540+j*940;rearDoor(cx,op);for(const x of [cx-420,cx+280]){grad({x,y:419,w:140,h:320},'#173E52','#4A7386',false,22);path([[x+12,438],[x+103,438]],'#BCDAE5',3,.3);}}
    ctx.restore();
    // 前景玻璃：左右固定玻璃、中央双滑门、较粗金属立柱、安全色带。
    for(const r of [{x:0,y:300,w:230,h:820},{x:850,y:300,w:230,h:820}]){fillR(r,'#6EA9BB',0,.12);path([[r.x+30,335],[r.x+100,610]],'#FFFFFF',10,.35);}
    ctx.save();ctx.beginPath();ctx.rect(230,312,620,818);ctx.clip();
    for(const s of [-1,1]){const x=230+(s>0?310:0)+s*op*308;fillR({x,y:312,w:310,h:818},'#A6D6DF',0,.2);strokeR({x,y:312,w:310,h:818},'#4E788B',6,0);path([[x+33,355],[x+100,625]],'#FFFFFF',11,.38);fillR({x:x+2,y:957,w:306,h:170},'#DFE9ED',0,.65);fillR({x:x+2,y:898,w:306,h:54},P.gold);path([[x+6,901],[x+304,901]],'#FCE6A0',3);}
    ctx.restore();
    for(const x of [210,850]){grad({x,y:294,w:22,h:842},'#F5F9FA','#73909F',true,3);strokeR({x,y:294,w:22,h:842},'#7B96A4',1,3);}
    grad({x:210,y:294,w:662,h:22},'#F7FAFC','#6E8B9B',false,3);grad({x:210,y:1126,w:662,h:14},'#CFDEE6','#6F8A9A',false,2);
    // 稳定的地面、候车安全线和触觉铺装，不画越线动作。
    grad({x:0,y:1142,w:1080,h:198},'#EAE9E2','#B7BFC1',false,0);fillR({x:0,y:1180,w:1080,h:28},P.gold);
    for(let j=0;j<16;j++)for(let z=0;z<2;z++)grad({x:20+j*70,y:1240+z*43,w:49,h:12},'#E4C875','#A68E51',false,5);
    path([[0,1145],[1080,1145]],'#6F8793',3);ctx.restore();
  }
  HERO.moment=S=>platformView(S.u,S.moment==='close');
  HERO.cover=S=>{const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/960,b.h/820);posterBg('#F3B94E','#9D3B2A',{x:cx,y:cy,rays:0});ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    ctx.save();ctx.shadowColor='rgba(46,28,20,.28)';ctx.shadowBlur=28;ctx.shadowOffsetY=18;grad({x:-438,y:-370,w:876,h:740},'#F4F7F8','#93AAB7',false,24);ctx.restore();
    for(const x of [-210,0]){grad({x,y:-335,w:210,h:650},'#E1EBF1','#94ADBC',true,9);strokeR({x,y:-335,w:210,h:650},'#6F8B9B',3,9);grad({x:x+25,y:-280,w:160,h:295},'#1A3B50','#45738C',false,15);path([[x+40,-263],[x+145,-263]],'#B9D8E1',3,.4);}
    fillR({x:-435,y:150,w:870,h:40},P.teal);
    fillR({x:-265,y:-365,w:530,h:710},'#A2DAE3',0,.18);strokeR({x:-265,y:-365,w:530,h:710},'#527C8E',4,4);path([[0,-360],[0,345]],'#7798A9',5);
    for(const x of [-280,264])grad({x,y:-395,w:17,h:790},'#F4F8FA','#617E90',true,3);
    grad({x:-280,y:-395,w:561,h:17},'#EAF2F7','#7693A5',false,3);fillR({x:-262,y:232,w:524,h:32},P.gold);path([[-240,-330],[-170,-110]],'#FFFFFF',9,.4);
    ctx.restore();};
  function track(){for(let j=0;j<10;j++)fillR({x:118+j*91,y:740,w:43,h:26},'#BDC5C8',3);path([[110,740],[970,740]],'#5C7685',7);path([[110,766],[970,766]],'#9BAFB9',3);}
  function mark(){path([[900,405],[900,788]],COL.accent,4,.8,[10,11]);label('停车点',855,365,COL.accent,34);}
  function gauge(x,y,r,v){ctx.save();ctx.strokeStyle='#8DA4B2';ctx.lineWidth=9;ctx.beginPath();ctx.arc(x,y,r,Math.PI,Math.PI*2);ctx.stroke();for(let j=0;j<7;j++){const a=Math.PI+j*Math.PI/6;path([[x+Math.cos(a)*(r-12),y+Math.sin(a)*(r-12)],[x+Math.cos(a)*r,y+Math.sin(a)*r]],P.ink,3);}const a=Math.PI+clamp(v)*Math.PI;path([[x,y],[x+Math.cos(a)*r*.78,y+Math.sin(a)*r*.78]],COL.accent,7);dot(x,y,9,P.ink);ctx.restore();}
  function stage(S,p){const cx=lerp(470,572,p);track();mark();train(cx,605,.84,S.t*(1-p));return cx;}
  HERO.locate=S=>{
    const speed=S.B(1,.6),balise=S.W(2,'应答器',.5),cal=S.W(2,'校正',.6),target=S.B(3,.7),p=clamp(S.u/S.dur);
    fade(speed,()=>{stage(S,p);label('位置与速度持续更新',540,305,COL.ink,38);});
    fade(1-speed,()=>{img('platform',{x:120,y:300,w:840,h:420},{fit:'cover',rad:18});label('站台门 · 实拍示例',540,790,COL.ink,34);credit('platform',940,845,{size:19});train(540,1080,1.0,S.t*.4);});
    fade(speed*(1-balise),()=>{wheel(285,1090,92,S.t*1.3);label('走过的距离',285,1250,COL.ink,34);gauge(740,1110,118,.65);label('车速',740,1210,COL.ink,34);path([[285,950],[285,860],[420,860],[420,732]],COL.accent,4);arrow(420,780,420,732,COL.accent,4,1,15);});
    fade(balise*(1-target),()=>{grad({x:500,y:746,w:120,h:31},'#F9D56B','#BB8E32',false,7);arrow(560,743,560,710,COL.accent,4,1,15);img('balise',{x:130,y:918,w:400,h:277},{fit:'cover',rad:14});label('应答器 · 实拍',730,970,COL.ink,34);label('外形示例',730,1030,COL.dim,30);label(cal>.5?'位置已校正':'固定位置参照',730,1140,COL.accent,36);credit('balise',940,1300,{size:18});});
    fade(target,()=>{const right=lerp(470,572,p)+328;arrow(right,826,900,826,COL.accent,4,1,12);label('剩余距离',680,882,COL.ink,34);gauge(350,1115,136,1-S.B(3,Math.max(1,S.cues[3].dur)));label('目标速度渐降',715,1090,COL.ink,36);path([[590,1180],[660,1205],[750,1250],[860,1270]],COL.accent,7);});
  };
  function curve(p){const x0=210,x1=870,y0=1085,y1=890,X=z=>lerp(x0,x1,z),Y=v=>y0-v*(y0-y1),goal=z=>Math.pow(1-z,.75),actual=z=>Math.max(0,goal(z)+.1*Math.sin(z*18)*(1-z));
    for(let j=0;j<4;j++)path([[x0,y1+j*65],[x1,y1+j*65]],COL.line,1,.65);path([[x0,y1-15],[x0,y0],[x1,y0]],COL.dim,3);
    const g=[],a=[];for(let j=0;j<=80;j++){const z=j/80;g.push([X(z),Y(goal(z))]);if(z<=p)a.push([X(z),Y(actual(z))]);}path(g,'#7892A2',4,1,[8,8]);if(a.length>1)path(a,COL.accent,6);dot(X(p),Y(actual(p)),9,COL.accent);
    label('速度',170,861,COL.dim,28);label('目标',450,826,'#667F90',30);path([[365,826],[398,826]],'#7892A2',4,1,[7,7]);label('实际',675,826,COL.accent,30);path([[586,826],[621,826]],COL.accent,5);label('接近停车点 →',685,1132,COL.dim,29);
  }
  HERO.feedback=S=>{const loop=S.W(1,'闭环控制',.6),ato=S.B(2,.7),limit=S.B(3,.6),p=clamp(S.u/Math.max(1,S.dur-3));stage(S,1-Math.pow(1-p,2));
    label(limit>.5?'配置与模式因线路而异':ato>.5?'列车自动运行 · ATO':loop>.5?'闭环控制':'测量 → 比较 → 调制动',540,305,COL.ink,38);curve(p);
    fade(loop,()=>{const r={x:345,y:1175,w:390,h:80};grad(r,'#EEF6F9','#D2E2E8',true,14);strokeR(r,COL.line,2,14);label('比较目标 / 实际',540,1215,COL.ink,32);
      path([[445,725],[118,725],[118,1215],[335,1215]],COL.accent,4);arrow(280,1215,335,1215,COL.accent,4,1,14);label('测量反馈',220,1280,COL.accent,30);
      path([[745,1215],[957,1215],[957,725],[770,725]],COL.accent2,4);arrow(825,725,770,725,COL.accent2,4,1,14);label('制动指令',850,1280,COL.accent2,30);
      for(let j=0;j<2;j++){const z=(S.t*.3+j/2)%1;dot(150+z*160,1215,5,COL.accent);dot(770+z*150,1215,5,COL.accent2);}
    });
    fade(limit,()=>{dot(730,548,13,P.ink);path([[730,562],[730,600]],P.ink,4);});
  };
})();
