'use strict';
// 重新绘制：所有实物用固定母版等比变换，直边不做后处理位移。2D纵向通信示意。
(() => {
  const C={steel:'#C4D3DE',edge:'#607D91',glass:'#142F44',light:'#F0F7FA',skin:'#E5AF8F',skinHi:'#F4C7A6'};
  const label=(s,x,y,c=COL.ink,size=34)=>txt(s,x,y,{size,weight:700,color:c,align:'center',base:'middle'});
  const fade=(a,f)=>{if(a<.005)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  function path(p,c,w=4,a=1,dash=[]){ctx.save();ctx.globalAlpha*=a;ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash(dash);ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.restore();}
  function grad(r,a,b,horizontal=false,rad=18){ctx.save();const g=ctx.createLinearGradient(r.x,r.y,horizontal?r.x+r.w:r.x,horizontal?r.y:r.y+r.h);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;rr(r,rad);ctx.fill();ctx.restore();}
  function dot(x,y,c,r=7){ctx.fillStyle=c;ell(x,y,r,r);}
  function wave(x,y,r,t,c,a=1){for(let j=0;j<2;j++){const p=(t*.45+j/2)%1;ctx.save();ctx.globalAlpha*=a*(1-p)*.6;ctx.strokeStyle=c;ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r*(.25+.75*p),.34,Math.PI-.34);ctx.stroke();ctx.restore();}}
  // 母版 440×880；外壳、屏幕、镜头一并等比变换。
  function phone(cx,cy,k,t){
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    ctx.save();ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=28;ctx.shadowOffsetY=16;grad({x:-220,y:-440,w:440,h:880},'#B2CBD9','#3D566B',true,57);ctx.restore();
    strokeR({x:-220,y:-440,w:440,h:880},'#D2DFE8',2,57);
    fillR({x:-212,y:-432,w:424,h:864},'#0B1622',52);
    const r={x:-198,y:-418,w:396,h:836};ctx.save();rr(r,42);ctx.clip();
    grad(r,'#143448','#0D1C2D',false,0);
    // 视频是可辨认的山水镜头；山峰平移，进度条推进，不把抽象方块冒充视频。
    const v={x:-198,y:-255,w:396,h:410};grad(v,'#63C9DA','#DCECC7',false,0);
    dot(105,-169,'#FFF1C3',37);
    for(let j=0;j<3;j++){ctx.fillStyle=['#2F7284','#225C71','#184659'][j];ctx.beginPath();ctx.moveTo(-220,155);for(let x=-220;x<=230;x+=10){const z=x+t*(12+j*7);ctx.lineTo(x,(-40+j*65)+Math.sin(z*.014+j*2)*56+Math.sin(z*.028)*16);}ctx.lineTo(230,155);ctx.closePath();ctx.fill();}
    path([[-198,120],[198,120]],'#85D7DC',5,.45);
    // 播放器：暂停键、进度与列表占位，无品牌。
    fillR({x:-164,y:211,w:328,h:5},'#42596B',3);fillR({x:-164,y:211,w:80+(t*20)%225,h:5},'#6BD8DB',3);
    for(const x of [-10,5])fillR({x,y:270,w:6,h:26},C.light,2);
    for(let j=0;j<3;j++)fillR({x:-158,y:338+j*23,w:260-j*45,h:5},'#657C8C',3,.65);
    // 状态栏：信号与电池，不以文字解释原理。
    for(let j=0;j<4;j++)fillR({x:93+j*15,y:-355-j*7,w:9,h:9+j*7},'#7CE8D9',2);
    strokeR({x:158,y:-380,w:22,h:12},C.light,2,3);fillR({x:161,y:-377,w:16,h:6},C.light,1);
    fillR({x:-48,y:-402,w:96,h:24},'#09131C',14);dot(31,-390,'#203848',4);
    fillR({x:-60,y:396,w:120,h:5},C.light,3,.65);ctx.restore();
    path([[-215,-350],[-215,-200]],'#EEF8FF',2,.8);
    fillR({x:219,y:-270,w:5,h:85},'#8EAABB',3);ctx.restore();
  }
  // 780×230 车体母版，不改变车体长宽比。
  function car(cx,cy,k,t){ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    grad({x:-390,y:-115,w:780,h:230},'#E3ECF1','#8DA7B8',false,26);
    strokeR({x:-390,y:-115,w:780,h:230},C.edge,3,26);
    path([[-373,-97],[373,-97]],C.light,3,.9);
    for(const x of [-330,-205,188]){grad({x,y:-70,w:94,h:94},'#112D43','#3A6179',true,12);path([[x+12,-58],[x+62,-58]],C.light,2,.28);}
    for(const x of [-67,0]){grad({x,y:-83,w:67,h:177},'#CBD9E2','#A8BDC9',true,7);strokeR({x,y:-83,w:67,h:177},C.edge,2,7);grad({x:x+12,y:-62,w:43,h:85},'#102C40','#34556C',false,6);}
    fillR({x:-388,y:47,w:776,h:18},'#227A91');fillR({x:-388,y:69,w:776,h:4},C.light,0,.8);
    fillR({x:-315,y:115,w:630,h:12},'#1E3545',4);
    for(const x of [-250,250]){dot(x,127,'#283A47',22);dot(x,127,'#94ABB9',12);dot(x,127,'#D1DDE5',4);}
    ctx.restore();}
  function equipment(x,y,k=1){ctx.save();ctx.translate(x,y);ctx.scale(k,k);grad({x:-70,y:-65,w:140,h:130},'#A4B8C6','#536D80',true,14);strokeR({x:-70,y:-65,w:140,h:130},'#C4D5E0',2,14);for(let j=0;j<3;j++){fillR({x:-52,y:-40+j*35,w:104,h:23},'#203B50',5);dot(37,-29+j*35,'#77DCC9',3);}ctx.restore();}
  function network(S,a){fade(a,()=>{label('运营商网络',220,296,COL.ink,32);label('地下无线设备',620,296,COL.ink,32);equipment(620,380,.67);path([[150,343],[150,382],[558,382]],COL.accent2,5);label('传输线路',370,345,COL.accent2,30);arrow(500,382,557,382,COL.accent2,5,1,15);path([[667,382],[900,382],[900,485]],COL.accent,6);arrow(900,440,900,486,COL.accent,5,1,15);for(let j=0;j<3;j++){const p=(S.t*.25+j/3)%1;dot(170+p*370,382,COL.accent2,5);} });}
  function tunnel(S,cable=1,moving=false){
    const dx=moving?100*Math.sin(S.u*.27):0;
    grad({x:85,y:450,w:910,h:410},'#243F51','#0F2233',false,100);strokeR({x:85,y:450,w:910,h:410},'#486275',5,100);
    for(let j=0;j<7;j++)path([[160+j*126,470],[160+j*126,835]],'#486275',2,.35);
    path([[115,833],[965,833]],C.steel,5);path([[120,854],[960,854]],'#4F6C80',4);
    fade(cable,()=>{path([[130,500],[950,500]],'#1C2936',17);path([[130,497],[950,497]],COL.accent,7);for(let j=0;j<11;j++)path([[158+j*72,493],[168+j*72,501]],'#D8F2EC',3);for(let j=0;j<3;j++){const p=(S.t*.13+j/3)%1;dot(150+p*770,497,COL.accent2,5);}for(let j=0;j<4;j++)wave(220+j*210,508,130,S.t+j*.3,COL.accent,.7);});
    car(540+dx,681,.84,S.t);phone(540+dx,674,.13,S.t);label('车厢内',655+dx,785,COL.ink,28);
    return dx;
  }
  HERO.moment=S=>{const end=S.moment==='close',u=S.u,enter=end?1:E.io(clamp((u-.65)/1.15)),lift=end?1:E.out(clamp((u-.35)/1.1));ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();
    grad({x:0,y:240,w:W,h:1100},'#B3CBD6','#5C7C91',false,0);
    const win={x:95,y:294,w:890,h:690};grad(win,'#4C6578','#111F30',false,58);ctx.save();rr(win,58);ctx.clip();fillR(win,mix('#9ED5D1','#102131',enter));
    for(let j=0;j<7;j++){const x=-100+((j*.23-u*.4+20)%1)*1450;fillR({x,y:300,w:19,h:680},mix('#F5EDCE','#476274',enter),0,.6);}
    path([[120,340],[920,340]],'#B9D9E4',4,.13);ctx.restore();strokeR(win,'#D0DEE5',15,58);strokeR({x:110,y:309,w:860,h:660},'#718E9F',4,48);
    grad({x:0,y:1040,w:1080,h:300},'#476A83','#203D55',false,0);path([[0,1080],[1080,1080]],'#AAC5D4',5,.35);
    // 一只连续轮廓的右手：掌心托在机身后方，拇指沿右边缘压住，不用悬浮的胶囊代替指节。
    ctx.save();ctx.translate(0,90*(1-lift));
    ctx.fillStyle=C.skin;ctx.beginPath();ctx.moveTo(540,1370);ctx.bezierCurveTo(517,1260,578,1160,671,1100);ctx.bezierCurveTo(719,1070,764,949,811,965);ctx.bezierCurveTo(865,989,872,1140,858,1210);ctx.lineTo(858,1370);ctx.closePath();ctx.fill();
    phone(540,780,1.08,u);
    const skin=ctx.createLinearGradient(725,1000,865,1150);skin.addColorStop(0,C.skinHi);skin.addColorStop(1,'#CF9476');ctx.fillStyle=skin;ctx.beginPath();ctx.moveTo(805,1260);ctx.bezierCurveTo(760,1215,734,1155,728,1087);ctx.lineTo(723,1004);ctx.bezierCurveTo(719,955,763,944,781,983);ctx.bezierCurveTo(797,1016,799,1050,818,1073);ctx.bezierCurveTo(850,1111,867,1171,858,1260);ctx.closePath();ctx.fill();
    path([[739,989],[755,982],[769,990]],'#FFE0C5',3,.7);path([[787,1135],[806,1157]],'#B97F65',2,.55);
    grad({x:544,y:1270,w:330,h:190},'#2E5069','#172F45',true,22);path([[552,1290],[866,1290]],'#7893A5',3,.5);
    ctx.restore();ctx.restore();};
  HERO.cover=S=>{const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/960,b.h/820);posterBg('#116E85','#082D43',{x:cx,y:cy,rays:0});ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    grad({x:-440,y:-325,w:880,h:650},'#315F73','#12384E',false,60);strokeR({x:-440,y:-325,w:880,h:650},'#A2C4D1',12,60);path([[-405,280],[405,280]],'#77B7C7',4,.4);
    ctx.save();ctx.rotate(-.085);phone(0,0,.89,2);ctx.restore();ctx.restore();};
  HERO.coverage=S=>{const dev=S.W(1,'无线设备',.6),cable=S.W(2,'电缆',.7),slots=S.B(3,.6),near=S.B(4,.6);tunnel(S,cable);network(S,dev);
    fade(1-dev,()=>{grad({x:110,y:300,w:860,h:116},'#6C777A','#3F4A52',false,18);for(let j=0;j<18;j++)dot(130+j*47,335+(j%3)*20,'#9AA3A2',3);label('土层与混凝土',540,365,C.light,34);for(let j=0;j<3;j++)arrow(370+j*170,267,370+j*170,320,COL.hot,5,.8,15);label('地面信号',540,1000,COL.hot,38);arrow(540,1045,540,1110,COL.hot,5,.45,16);label('穿透后变弱',540,1190,COL.hot,42);});
    fade(dev*(1-cable),()=>{equipment(300,1070,1.35);label('设备局部',300,1200,COL.dim,30);path([[425,1070],[720,1070],[720,930],[900,930],[900,860]],COL.accent,6);arrow(900,922,900,863,COL.accent,6,1,20);label('接入沿线覆盖',730,1190,COL.ink,36);});
    fade(cable,()=>label('沿墙漏缆',790,550,COL.accent,32));
    const photo=S.W(2,'漏泄电缆',.3)*(1-slots);fade(photo,()=>{card({x:130,y:920,w:820,h:370},{bg:COL.panel,border:COL.line,rad:22});img('cable',{x:160,y:938,w:300,h:300},{fit:'contain',rad:10});label('漏泄电缆',695,1030,COL.ink,40);label('实拍',695,1100,COL.dim,32);credit('cable',925,1280,{size:18});});
    fade(slots*(1-near),()=>{label('金属外导体',540,934,COL.ink,36);grad({x:170,y:990,w:740,h:118},'#D5E3EA','#5A7588',false,26);strokeR({x:170,y:990,w:740,h:118},'#A8C1CD',3,26);for(let j=0;j<8;j++){ctx.save();ctx.translate(230+j*86,1049);ctx.rotate(-.45);fillR({x:-7,y:-28,w:14,h:56},'#102333',7);ctx.restore();wave(230+j*86,1118,86,S.t+j*.13,COL.accent,S.W(3,'向外辐射',.6));}label('特意设计的缝隙',540,1255,COL.accent,36);});
    fade(near,()=>{phone(540,1110,.36,S.t);arrow(335,1030,400,1030,COL.accent,6,1,16);arrow(400,1150,335,1150,COL.accent2,6,1,16);label('附近收发',765,1090,COL.ink,40);});};
  HERO.twoWay=S=>{const dx=tunnel(S,1,true),up=S.W(0,'接收',.6),limit=S.B(2,.8);label(limit>.5?'不同线路，方案不同':'分布式天线覆盖',540,317,COL.ink,40);
    path([[145,945],[935,945]],'#192D3E',20);path([[145,940],[935,940]],COL.accent,7);label('漏缆',220,905,COL.accent,32);phone(540,1134,.37,S.t);
    arrow(350,963,350,1150,COL.accent,6,1,18);label('下行',265,1070,COL.accent,34);
    fade(up,()=>{arrow(730,1150,730,963,COL.accent2,6,1,18);label('上行',815,1070,COL.accent2,34);});
    for(let j=0;j<4;j++)wave(220+j*210,508,130,S.t+j*.3,COL.accent,.3);
    fade(limit,()=>{grad({x:832,y:1133,w:40,h:110},'#D3E3EB','#779BAF',false,12);path([[852,1133],[852,1070]],COL.accent2,5);wave(852,1080,65,S.t,COL.accent2,.8);label('专门天线',815,1290,COL.ink,30);});};
})();
