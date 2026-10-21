'use strict';
// 平面纵向控制：车门对齐 → 测位置与速度 → 目标/实际反馈，不展示三维机器结构。
(() => {
  const label=(s,x,y,c=COL.ink,size=36)=>txt(s,x,y,{size,weight:800,color:c,align:'center',base:'middle'});
  const fade=(a,f)=>{if(a<.01)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  function path(p,c=COL.ink,w=5,a=1,dash=[]){ctx.save();ctx.globalAlpha*=a;ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash(dash);ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.restore();}
  function wheel(x,y,r,t){ctx.save();ctx.translate(x,y);ctx.rotate(t);ctx.strokeStyle=COL.ink;ctx.lineWidth=8;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();for(let j=0;j<6;j++){const a=j*Math.PI/3;path([[0,0],[Math.cos(a)*r*.85,Math.sin(a)*r*.85]],COL.ink,6);}ctx.fillStyle=COL.accent;ell(0,0,r*.13,r*.13);ctx.restore();}
  function train(x,y,w,h,t=0){
    fillR({x,y,w,h},COL.panel,30,.45);strokeR({x,y,w,h},COL.ink,5,30);
    path([[x+10,y+h*.72],[x+w-10,y+h*.72]],COL.accent,18);
    for(let j=0;j<3;j++){const r={x:x+w*(.08+j*.21),y:y+h*.15,w:w*.15,h:h*.3};fillR(r,COL.blue,12,.25);strokeR(r,COL.ink,4,12);}
    strokeR({x:x+w*.74,y:y+h*.12,w:w*.18,h:h*.76},COL.accent,5,10);path([[x+w*.83,y+h*.13],[x+w*.83,y+h*.87]],COL.ink,4);
    wheel(x+w*.2,y+h+12,h*.12,t);wheel(x+w*.8,y+h+12,h*.12,t);
  }
  function platformView(u,close=false){
    const p=close?1:E.io(clamp((u-.55)/1.85)),offset=-760*(1-p),op=close?.6:E.io(clamp((u-2.65)/.9));
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();
    fillR({x:0,y:240,w:W,h:1100},mix(COL.accent,COL.bg,.74));
    // 你在站台看车进站，列车外壁和它的双扇车门在固定的站台玻璃后面滑过。
    ctx.save();ctx.translate(offset,0);
    fillR({x:-950,y:320,w:2700,h:800},COL.panel,35,.55);
    for(let j=-1;j<3;j++){
      const cx=540+j*830;
      // 门打开后露出车厢内部，开口不是列车外壁上的一块透明叠影。
      if(op>.01){
        fillR({x:cx-op*165,y:372,w:op*330,h:696},COL.blue,0,.5);
        const sx=cx+Math.sin(u*1.8)*8;
        path([[sx,390],[sx,520]],COL.ink,6);
        strokeR({x:sx-28,y:515,w:56,h:70},COL.ink,6,20);
      }
      for(const s of [-1,1]){
        const x=cx+(s<0?-225:0)+s*op*165;
        fillR({x,y:370,w:225,h:700},COL.panel,14,.55);strokeR({x,y:370,w:225,h:700},COL.ink,8,14);
        fillR({x:x+32,y:420,w:160,h:330},COL.blue,20,.28);strokeR({x:x+32,y:420,w:160,h:330},COL.ink,5,20);
        path([[x+12,900],[x+213,900]],COL.accent,35);
      }
      fillR({x:cx-390,y:430,w:130,h:300},COL.blue,15,.25);strokeR({x:cx-390,y:430,w:130,h:300},COL.ink,5,15);
    }
    ctx.restore();
    // 前景站台门：固定框在车门之前，不能随车移动。
    for(const x of [230,850])path([[x,300],[x,1140]],COL.ink,24);
    path([[230,300],[850,300]],COL.ink,20);path([[230,1140],[850,1140]],COL.ink,14);
    for(const s of [-1,1]){
      const x=270+(s>0?270:0)+s*op*160;
      fillR({x,y:340,w:270,h:780},COL.blue,4,.08);strokeR({x,y:340,w:270,h:780},COL.accent,9,4);
      // 前景站台玻璃有宽安全色带和下部磨砂区，与后方黑框车门分层。
      fillR({x:x+6,y:970,w:258,h:142},COL.accent,0,.16);
      path([[x+8,935],[x+262,935]],COL.accent,42);
    }
    // 脚站在安全线后，不示范探头、越线或接触设备。
    fillR({x:0,y:1180,w:W,h:32},COL.accent,0,.8);
    for(let j=0;j<12;j++)path([[j*100,1212],[j*100+55,1180]],COL.ink,6,.6);
    fillR({x:350,y:1260,w:130,h:150},COL.ink,50,.8);fillR({x:600,y:1260,w:130,h:150},COL.ink,50,.8);
    ctx.restore();
  }
  HERO.moment=S=>platformView(S.u,S.moment==='close');
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/960,b.h/820);
    posterBg('#F6B44B','#A64227',{x:cx,y:cy,rays:8});
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    // 一个完整的站台门口，后面的车门恰好停到正中；不是控制原理图。
    fillR({x:-450,y:-370,w:900,h:740},COL.panel,35,.85);strokeR({x:-450,y:-370,w:900,h:740},COL.ink,9,35);
    for(const s of [-1,1]){const x=s<0?-210:0;fillR({x,y:-335,w:210,h:640},COL.panel,16,.8);strokeR({x,y:-335,w:210,h:640},COL.ink,9,16);fillR({x:x+25,y:-280,w:160,h:295},COL.blue,12,.35);}
    path([[-420,160],[420,160]],COL.accent,36);
    strokeR({x:-260,y:-395,w:520,h:790},COL.ink,14,8);
    path([[0,-360],[0,350]],COL.accent,10);path([[-250,250],[250,250]],COL.accent,25);
    ctx.restore();
  };
  function track(){path([[115,740],[965,740]],COL.ink,7);path([[115,763],[965,763]],COL.dim,4);for(let j=0;j<9;j++)path([[135+j*100,742],[135+j*100,775]],COL.dim,5);}
  function stopMark(){path([[900,390],[900,810]],COL.accent,5,1,[12,12]);label('停车点',860,350,COL.accent,36);}
  function gauge(x,y,r,v){
    ctx.save();ctx.strokeStyle=COL.ink;ctx.lineWidth=7;ctx.beginPath();ctx.arc(x,y,r,Math.PI,Math.PI*2);ctx.stroke();
    for(let j=0;j<7;j++){const a=Math.PI+j*Math.PI/6;path([[x+Math.cos(a)*(r-12),y+Math.sin(a)*(r-12)],[x+Math.cos(a)*r,y+Math.sin(a)*r]],COL.ink,4);}
    const a=Math.PI+clamp(v)*Math.PI;path([[x,y],[x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8]],COL.accent,8);ctx.fillStyle=COL.ink;ell(x,y,10,10);ctx.restore();
  }
  HERO.locate=S=>{
    const speed=S.B(1,.6),balise=S.W(2,'应答器',.5),cal=S.W(2,'校正',.6),target=S.B(3,.7);
    const xx=175+140*(.5+.5*Math.sin(S.u*.28)),right=xx+520;
    fade(speed,()=>{track();stopMark();train(xx,470,520,220,S.t*(1-target*.7));label('车载系统',xx+210,420,COL.ink,32);});
    fade(1-speed,()=>{
      img('platform',{x:120,y:300,w:840,h:420},{fit:'cover',rad:16});
      label('站台门 · 实拍示例',540,795,COL.ink,34);credit('platform',940,845,{size:19});
      // 下半部先让同一组门的轮廓重合，接过生活场景。
      strokeR({x:330,y:920,w:420,h:335},COL.ink,8,10);strokeR({x:350+60*Math.sin(S.u),y:940,w:380,h:295},COL.accent,6,10);path([[540,940],[540,1235]],COL.accent,6);
    });
    fade(speed*(1-balise),()=>{
      wheel(285,1085,108,S.t*1.3);label('走过的距离',285,1260,COL.ink,34);
      gauge(730,1110,125,.55+.1*Math.sin(S.t));label('车速',730,1215,COL.ink,34);
      path([[285,945],[285,840],[450,840],[450,705]],COL.accent,5);
      for(let j=0;j<4;j++){const p=(S.t*.6+j/4)%1;path([[410+p*160,885],[410+p*160,918]],COL.ink,5);}
    });
    fade(balise*(1-target),()=>{
      fillR({x:505,y:760,w:115,h:32},COL.accent,8,.8);
      arrow(562,757,562,714,COL.accent,5,1,15);
      img('balise',{x:130,y:915,w:400,h:285},{fit:'cover',rad:14});
      label('应答器 · 实拍',730,970,COL.ink,36);label('外形示例',730,1025,COL.dim,30);
      label(cal>.5?'位置已校正':'固定位置参照',730,1130,COL.accent,38);
      credit('balise',940,1300,{size:18});
      fade(cal,()=>path([[xx+220,450],[562,420],[562,760]],COL.accent,5,.8,[8,8]));
    });
    fade(target,()=>{
      arrow(right,850,900,850,COL.accent,6,1,20);label('剩余距离',670,900,COL.ink,36);
      gauge(360,1135,150,1-clamp(S.B(3,Math.max(1,S.cues[3].dur-1))));
      label('目标速度渐降',690,1100,COL.ink,40);
      path([[580,1195],[660,1195],[730,1240],[850,1270]],COL.accent,8);
    });
  };
  // 速度-距离图仅示意，不把它冒充实测数据。两条线一眼能区分，橙色为当前重点。
  function curve(S,p){
    const x0=180,x1=900,y0=1100,y1=870,X=z=>lerp(x0,x1,z),Y=v=>y0-v*(y0-y1);
    path([[x0,y1-15],[x0,y0],[x1,y0]],COL.ink,4);label('速度',150,838,COL.dim,30);label('接近停车点 →',710,1150,COL.dim,30);
    const target=z=>Math.pow(1-z,.75),actual=z=>Math.max(0,target(z)+.12*Math.sin(z*18)*(1-z));
    const seg=[];for(let j=0;j<=60;j++){const z=j/60;seg.push([X(z),Y(target(z))]);}path(seg,COL.dim,5,1,[10,9]);
    const act=[];for(let j=0;j<=Math.max(1,Math.floor(p*60));j++){const z=Math.min(p,j/60);act.push([X(z),Y(actual(z))]);}path(act,COL.accent,7);
    ctx.fillStyle=COL.accent;ell(X(p),Y(actual(p)),13,13);
    label('目标',430,825,COL.dim,31);label('实际',650,825,COL.accent,31);
  }
  HERO.feedback=S=>{
    const loop=S.W(1,'闭环控制',.6),ato=S.B(2,.7),limit=S.B(3,.6);
    const p=clamp(S.u/Math.max(1,S.dur-3)),xx=150+230*(1-Math.pow(1-p,2)),right=xx+520;
    track();stopMark();train(xx,465,520,220,S.t*(1-p));
    label(limit>.5?'配置与模式因线路而异':ato>.5?'列车自动运行 · ATO':loop>.5?'闭环控制':'测量 → 比较 → 调制动',540,305,COL.ink,40);
    curve(S,p);
    // 从车辆把测量结果送回，再把控制命令送到车上。闭合的路径而非一列字。
    fade(loop,()=>{
      path([[xx+100,705],[110,705],[110,1210],[325,1210]],COL.accent,5,.9);
      arrow(265,1210,325,1210,COL.accent,5,1,17);
      strokeR({x:340,y:1170,w:330,h:80},COL.ink,4,12);
      label('比较目标',505,1210,COL.ink,34);
      path([[685,1210],[875,1210],[875,705],[xx+460,705]],COL.accent,5,.9);
      arrow(xx+460,755,xx+460,705,COL.accent,5,1,17);
      for(let j=0;j<2;j++){const z=(S.t*.3+j/2)%1;ctx.fillStyle=COL.accent;ell(130+z*170,1210,8,8);ell(700+z*150,1210,8,8);}
      label('测量反馈',230,1285,COL.accent,32);
      label('制动指令',790,1285,COL.accent,32);
    });
    if(limit>0)fade(limit,()=>{path([[xx+80,510],[xx+80,570]],COL.ink,4);ctx.fillStyle=COL.ink;ell(xx+80,498,19,19);});
  };
})();
