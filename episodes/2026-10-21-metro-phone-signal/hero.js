'use strict';
// 沿着同一条隧道钻进去：生活画面 → 沿墙漏缆 → 缝隙收发 → 移动中沿线覆盖。
(() => {
  const label = (s,x,y,c=COL.ink,size=36) => txt(s,x,y,{size,weight:800,color:c,align:'center',base:'middle'});
  const fade = (a,fn) => {if(a<0.01)return;ctx.save();ctx.globalAlpha*=clamp(a);fn();ctx.restore();};
  function path(points,c,w=6,a=1,dash=[]) {ctx.save();ctx.globalAlpha*=a;ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.setLineDash(dash);ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.restore();}
  function wave(x,y,r,c,t,a=1) {for(let i=0;i<3;i++){const p=(t*.7+i/3)%1;ctx.save();ctx.globalAlpha*=a*(1-p);ctx.strokeStyle=c;ctx.lineWidth=5;ctx.beginPath();ctx.arc(x,y,r*(.25+p),-.7,.7);ctx.stroke();ctx.restore();}}
  function phone(x,y,w,h,t,signal=true) {
    fillR({x,y,w,h},'#263747',w*.09);strokeR({x,y,w,h},COL.dim,4,w*.09);
    const q={x:x+w*.07,y:y+h*.05,w:w*.86,h:h*.9};
    ctx.save();rr(q,w*.05);ctx.clip();fillR(q,COL.panel);
    // 视频里一辆明亮的小列车在经过风景，播放条持续推进；无品牌、无联网界面文字。
    fillR({x:q.x,y:q.y+q.h*.18,w:q.w,h:q.h*.5},COL.blue,0,.3);
    for(let j=0;j<4;j++){const px=q.x+((j*.29-t*.09+10)%1)*q.w;fillR({x:px,y:q.y+q.h*.22,w:q.w*.1,h:q.h*.34},COL.accent2,8,.65);}
    fillR({x:q.x+q.w*.12,y:q.y+q.h*.43,w:q.w*.76,h:q.h*.2},COL.ink,18);
    for(let j=0;j<3;j++)fillR({x:q.x+q.w*(.2+j*.21),y:q.y+q.h*.46,w:q.w*.13,h:q.h*.08},COL.blue,6);
    for(let j=0;j<3;j++)fillR({x:q.x+q.w*.1,y:q.y+q.h*(.76+j*.045),w:q.w*(.72-j*.13),h:8},COL.dim,4,.6);
    fillR({x:q.x+q.w*.1,y:q.y+q.h*.69,w:q.w*.8,h:9},COL.faint,4);
    fillR({x:q.x+q.w*.1,y:q.y+q.h*.69,w:q.w*(.2+(t*.055)% .6),h:9},COL.accent,4);
    if(signal)for(let j=0;j<4;j++)fillR({x:q.x+q.w*.63+j*q.w*.058,y:q.y+q.h*.07-j*q.h*.014,w:q.w*.035,h:q.h*(.017+j*.014)},COL.accent,2);
    fillR({x:x+w*.38,y:y+h*.955,w:w*.24,h:6},COL.dim,3);ctx.restore();
  }
  function car(x,y,w,h,t=0){
    fillR({x,y,w,h},COL.panel,30);strokeR({x,y,w,h},COL.ink,5,30);
    fillR({x,y:y+h*.66,w,h:h*.13},COL.accent,0,.85);
    for(let i=0;i<4;i++){const xx=x+w*(.05+i*.235);fillR({x:xx,y:y+h*.14,w:w*.18,h:h*.36},COL.blue,10,.45);strokeR({x:xx,y:y+h*.14,w:w*.18,h:h*.36},COL.dim,3,10);}
    for(let i=0;i<2;i++){ctx.fillStyle=COL.ink;ell(x+w*(.2+i*.6),y+h+9,27,27);}
  }
  function tunnel(S,k=1,moving=false){
    const dx=moving?Math.sin(S.u*.32)*180:0;
    // 隧道的平面示意，纵向截面而非三维结构展示。
    strokeR({x:95,y:375,w:890,h:460},COL.dim,10,100);
    for(let i=0;i<7;i++)path([[160+i*120,390],[160+i*120,820]],COL.faint,3,.45);
    path([[130,830],[950,830]],COL.ink,8);path([[130,856],[950,856]],COL.dim,5);
    fade(k,()=>{path([[150,435],[940,435]],COL.accent,13);for(let i=0;i<9;i++){const x=200+i*80;path([[x,428],[x+12,442]],COL.on,4);}for(let i=0;i<5;i++){const x=170+((S.t*.17+i/5)%1)*730;ctx.fillStyle=COL.accent2;ell(x,435,9,9);} });
    car(245+dx,570,590,210,S.t);
    phone(466+dx,610,92,141,S.t);
    if(k>0)for(let j=0;j<4;j++)wave(230+j*215,452,100,COL.accent,S.t+j*.22,k*.65);
    return dx;
  }
  HERO.moment = S => {
    const close=S.moment==='close',u=S.u,entered=close?1:E.io(clamp((u-.35)/1.05));
    ctx.save();ctx.beginPath();ctx.rect(0,0,W,1340);ctx.clip();
    fillR({x:0,y:0,w:W,h:1340},mix(COL.blue,COL.bg,.55));
    // 车厢窗户从站台亮色变成隧道暗色，手机前后一直在播放。
    const r={x:85,y:285,w:910,h:680};fillR(r,mix('#70B9C4','#122A3E',entered),65);strokeR(r,COL.dim,20,65);
    for(let i=0;i<5;i++){const xx=90+((i*.24-u*.35+20)%1)*930;path([[xx,315],[xx,900]],mix('#D8E7DF',COL.dim,entered),18,1-entered*.7);}
    path([[80,990],[1000,990]],COL.dim,14);path([[140,260],[140,1110]],COL.ink,12,.7);
    // 拿起手机的动作落在前两秒，车窗从站台亮面快速滑进暗隧道。
    ctx.save();ctx.translate(0,110*(1-entered));ctx.translate(540,800);ctx.rotate(-.12*(1-entered));ctx.translate(-540,-800);
    // 手掌托住手机，手机宽度超过半屏。
    fillR({x:375,y:1080,w:390,h:420},'#E8B18D',95);
    phone(260,370,570,875,u,true);
    for(let i=0;i<3;i++)fillR({x:215,y:730+i*120,w:95,h:100},'#F2C4A2',42);
    const thumb=.5+.5*Math.sin(clamp((u-.4)/1.4)*Math.PI);
    ctx.save();ctx.translate(789,1130-100*thumb);ctx.rotate(.35);ctx.fillStyle='#F2C4A2';ell(0,0,58,130);ctx.restore();
    ctx.restore();ctx.restore();
  };
  HERO.cover = S => {
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/960,b.h/820);
    posterBg('#097F8A','#053347',{x:cx,y:cy,rays:8});
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);ctx.rotate(-.12);
    phone(-260,-385,520,770,1.2);ctx.restore();
  };
  HERO.coverage = S => {
    const device=S.W(1,'无线设备',.6),cable=S.W(2,'电缆',.6),radiate=S.W(3,'向外辐射',.7),near=S.B(4,.6);
    ctx.save();ctx.translate(0,175*(1-device));tunnel(S,cable);ctx.restore();
    fade(device,()=>{
      label('运营商网络',540,285,COL.ink,34);
      path([[420,315],[210,315],[210,435],[210,905]],COL.accent2,8);
      arrow(210,810,210,895,COL.accent2,8,1,22);
      label('传输线路',335,350,COL.accent2,32);
      for(let j=0;j<4;j++){const p=(S.t*.22+j/4)%1;ctx.fillStyle=COL.accent2;ell(210,460+p*420,9,9);}
    });
    if(device>0)fade(device,()=>{fillR({x:110,y:905,w:190,h:250},COL.panel,18);strokeR({x:110,y:905,w:190,h:250},COL.accent,5,18);for(let i=0;i<3;i++){path([[133,955+i*55],[270,955+i*55]],COL.dim,6);ctx.fillStyle=COL.accent;ell(265,940+i*55,6,6);}label('无线设备',210,1210,COL.ink,32);path([[210,905],[210,435]],COL.accent,7,cable);});
    if(S.B(0)>0 && device<1){
      // 土层阻隔：波纹止于土层，真实信号不是从上面穿下去。
      fade(1-device,()=>{fillR({x:100,y:350,w:880,h:155},COL.dim,20,.25);label('土层与混凝土',540,450,COL.ink,36);for(let j=0;j<3;j++){const p=(S.u*.6+j*.25)%1;arrow(360+j*180,270,360+j*180,340+55*p,COL.hot,8,1-p*.65,20);}label('电波被削弱',540,1180,COL.hot,42);});
    }
    if(cable>0)label('漏缆',805,395,COL.accent,34);
    const photo=S.W(2,'漏泄电缆',.3)*(1-S.B(3,.4));
    fade(photo,()=>{fillR({x:400,y:915,w:550,h:350},COL.panel,20);img('cable',{x:410,y:920,w:250,h:320},{fit:'contain',rad:10});label('漏泄电缆',790,1010,COL.ink,34);label('实拍',790,1070,COL.dim,30);credit('cable',950,1302,{size:18});});
    if(S.B(3)>0)fade(S.B(3,.5),()=>{
      // 放大外导体，不画成破损的塑料皮。剖开区域旁明确标注外导体。
      const x=400,y=1000,w=530;fillR({x,y,w,h:110},COL.dim,28,.75);strokeR({x,y,w,h:110},COL.ink,4,28);
      for(let i=0;i<6;i++){const xx=x+45+i*78;path([[xx,y+10],[xx+25,y+92]],COL.bg,16);}
      label('外导体缝隙',680,952,COL.ink,34);
      fade(radiate,()=>{for(let i=0;i<4;i++){const xx=455+i*126;arrow(xx,1125,xx+20,1195,COL.accent,6,.55+.3*Math.sin(S.t*3+i),17);}label('电波向外',670,1265,COL.accent,34);});
    });
    fade(near,()=>{strokeR({x:447,y:594,w:130,h:175},COL.accent2,6,22);});
  };
  HERO.twoWay = S => {
    const dx=tunnel(S,1,true),up=S.W(0,'接收',.7),limit=S.B(2,.8),x=510+dx;
    label(limit>.5?'覆盖方式因线路而异':'分布式天线覆盖',540,315,COL.ink,42);
    arrow(x-40,470,x-40,580,COL.accent,7,.85,20);
    if(up>0)arrow(x+70,580,x+70,470,COL.accent2,7,up,20);
    label('下行',x-80,525,COL.accent,30);fade(up,()=>label('上行',x+110,525,COL.accent2,30));
    // 下半屏延续同一条链路，而非文字说明列表。
    path([[150,1020],[930,1020]],COL.accent,12);
    for(let i=0;i<6;i++)wave(190+i*140,1025,140,COL.accent,S.t+i*.2,.5);
    const px=190+((S.u*.07)%1)*660;
    car(px-100,1140,220,100);phone(px-15,1150,40,66,S.t);
    label('沿线覆盖',540,945,COL.dim,34);
    if(limit>0)fade(limit,()=>{fillR({x:810,y:1040,w:60,h:60},COL.panel,8);path([[840,1040],[840,950]],COL.accent2,7);wave(840,970,90,COL.accent2,S.t,1);});
  };
})();
