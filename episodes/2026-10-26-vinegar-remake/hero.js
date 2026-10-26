'use strict';
// 重做：红色带字圆始终表示酸，蓝线表示液体，黑线表示器具/水垢。
// 所有图形均为定性示意，不表示实际粒子形状、数量、配比或清洁速度。
(() => {
  const TAU=Math.PI*2;
  const L=(s,x,y,size=38,color=COL.ink)=>txt(s,x,y,{size,weight:800,color,align:'center',base:'middle'});
  const fade=(a,f)=>{if(a<=.001)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  const ring=(x,y,r,c=COL.ink,lw=5)=>{ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.lineWidth=lw;ctx.strokeStyle=c;ctx.stroke();};
  function oval(x,y,rx,ry,c,lw=0){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);if(lw){ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.stroke();}else{ctx.fillStyle=c;ctx.fill();}}
  function acid(x,y,r=38,a=1){fade(a,()=>{ring(x,y,r,COL.hot,5);L('酸',x,y+1,r*.97,COL.hot);});}
  function powder(x,y,r=31,a=1){fade(a,()=>{
    // 散开的粉末颗粒，不用方框，以免被看成整盒苏打泡在锅里。
    for(let i=0;i<12;i++){const theta=i*2.399,rad=r*Math.sqrt((i+.5)/12);oval(x+Math.cos(theta)*rad,y+Math.sin(theta)*rad*.55,3.5+h1(i*3)*2,2.5,COL.dim);}
  });}
  function gas(x,y,r=22,a=1){fade(a,()=>{ring(x,y,r,COL.dim,3);ctx.beginPath();ctx.arc(x-2,y-2,r*.58,3.6,4.5);ctx.strokeStyle=COL.dim;ctx.lineWidth=2;ctx.stroke();});}
  function bubbles(cx,y,w,h,u,amount=1){
    for(let i=0;i<13;i++){const p=(u*(.29+h1(i*3)*.11)+h1(i*7))%1;gas(cx+(h1(i*11)-.5)*w,y-p*h,12+h1(i*5)*16,amount*Math.sin(p*Math.PI));}
  }
  function bottle(x,y,k=1,label='白醋'){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    fillR({x:-36,y:-167,w:72,h:31},COL.ink,5);
    ctx.beginPath();ctx.moveTo(-28,-136);ctx.lineTo(-28,-94);ctx.lineTo(-66,-44);ctx.lineTo(-66,128);ctx.quadraticCurveTo(-66,143,-49,143);ctx.lineTo(49,143);ctx.quadraticCurveTo(66,143,66,128);ctx.lineTo(66,-44);ctx.lineTo(28,-94);ctx.lineTo(28,-136);ctx.closePath();ctx.strokeStyle=COL.ink;ctx.lineWidth=5;ctx.stroke();
    line(-50,-5,-50,96,COL.ink,3,.5);strokeR({x:-57,y:0,w:114,h:84},COL.ink,3,4);L(label,0,43,30);ctx.restore();
  }
  function packet(x,y,k=1){ctx.save();ctx.translate(x,y);ctx.scale(k,k);strokeR({x:-73,y:-110,w:146,h:220},COL.ink,5,5);line(-68,-91,68,-91,COL.ink,4);line(-68,91,68,91,COL.ink,4);L('小苏打',0,3,34);ctx.restore();}
  function spoon(x,y,k,tilt,powderAmount=1,hand=true){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(tilt);
    strokeR({x:-9,y:-185,w:18,h:185},COL.ink,4,9);oval(0,31,40,64,COL.ink,4);
    if(powderAmount>.01){for(let i=0;i<11;i++){const a=i*2.4,r=5+Math.sqrt(i)*7;oval(Math.cos(a)*r,19+Math.sin(a)*r,3.5,3.5,COL.dim);}}
    if(hand){ctx.fillStyle='#D6A17F';ctx.beginPath();ctx.moveTo(19,-116);ctx.bezierCurveTo(49,-133,86,-118,96,-85);ctx.lineTo(161,-16);ctx.lineTo(112,24);ctx.lineTo(57,-61);ctx.bezierCurveTo(9,-67,-22,-75,-22,-96);ctx.bezierCurveTo(-21,-115,-4,-126,19,-116);ctx.closePath();ctx.fill();line(0,-96,48,-82,COL.dim,3);fillR({x:108,y:5,w:75,h:152},COL.blue,8);}
    ctx.restore();
  }
  function panTop(cx,cy,k=1,foam=0,u=0){
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    // 双耳、卷边、内壁和薄层白垢，而不是散落的食物。
    for(const s of [-1,1]){strokeR({x:s<0?-436:322,y:-36,w:114,h:76},COL.ink,13,23);line(s*314,-22,s*334,-22,COL.ink,13);line(s*314,22,s*334,22,COL.ink,13);}
    oval(0,0,321,208,COL.ink,12);oval(0,-3,302,187,COL.dim,3);oval(0,8,266,151,COL.ink,3);
    ctx.save();ctx.globalAlpha*=.5;ctx.strokeStyle=COL.dim;ctx.lineWidth=17;ctx.beginPath();ctx.ellipse(0,12,211,110,0,.2,5.95);ctx.stroke();
    for(let i=0;i<100;i++){const a=i*2.399,r=160+h1(i*6)*48;oval(Math.cos(a)*r,12+Math.sin(a)*r*.51,2+h1(i*8)*3,2,COL.dim);}ctx.restore();
    if(foam){bubbles(0,60,430,260,u,foam);for(let i=0;i<8;i++)gas(-147+i*42,-13-foam*(12+35*Math.sin(i)),20+foam*9,foam*.8);}
    ctx.restore();
  }
  function stage(){
    line(83,1240,996,1240,COL.ink,5,.45);
    L('反应示意 · 非实测',540,1292,30,COL.dim);
  }
  function panSection(){
    const x0=180,x1=900,y0=530,y1=1100;
    // 不用实心块遮挡后景：所有液体/粒子单独裁在内腔。
    ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x0+25,y1-56);ctx.quadraticCurveTo(x0+27,y1,x0+84,y1);ctx.lineTo(x1-84,y1);ctx.quadraticCurveTo(x1-27,y1,x1-25,y1-56);ctx.lineTo(x1,y0);ctx.strokeStyle=COL.ink;ctx.lineWidth=17;ctx.stroke();
    ctx.beginPath();ctx.moveTo(x0+22,y0);ctx.lineTo(x0+46,y1-59);ctx.quadraticCurveTo(x0+47,y1-22,x0+86,y1-22);ctx.lineTo(x1-86,y1-22);ctx.quadraticCurveTo(x1-47,y1-22,x1-46,y1-59);ctx.lineTo(x1-22,y0);ctx.strokeStyle=COL.dim;ctx.lineWidth=3;ctx.stroke();
    for(const s of [-1,1]){strokeR({x:s<0?109:893,y:579,w:78,h:78},COL.ink,8,16);}
    ctx.restore();
    ctx.save();ctx.globalAlpha*=.16;ctx.fillStyle=COL.blue;ctx.beginPath();ctx.moveTo(210,676);ctx.lineTo(870,676);ctx.lineTo(849,1036);ctx.quadraticCurveTo(847,1073,811,1073);ctx.lineTo(269,1073);ctx.quadraticCurveTo(233,1073,231,1036);ctx.closePath();ctx.fill();ctx.restore();
    line(211,676,869,676,COL.blue,4,.8);
  }
  function scaleLayer(p=0){
    const top=1007+49*p;
    ctx.save();ctx.strokeStyle=COL.dim;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(249,1071);ctx.lineTo(831,1071);ctx.lineTo(829,top+3);for(let i=0;i<=22;i++)ctx.lineTo(829-i*26.3,top+Math.sin(i*1.4)*5);ctx.closePath();ctx.stroke();
    for(let i=0;i<50;i++){const x=261+h1(i*3)*554,y=top+9+h1(i*7)*Math.max(2,1058-top);line(x,y,x+5,y-2,COL.dim,2,.6);}
    ctx.restore();
    L('锅底水垢',540,1166,38);line(540,1135,540,1087,COL.ink,3);
  }
  function dissolved(p,u){
    fade(p,()=>{for(let i=0;i<24;i++){const a=i*2.399;const x=540+Math.cos(a)*(40+h1(i*5)*185)*p;const y=1011-(40+h1(i*7)*220)*p+Math.sin(u+i)*5;oval(x,y,3.5,3.5,COL.dim);}});
  }
  function backdrop(){
    ctx.save();ctx.globalAlpha*=.49;fillR({x:0,y:240,w:W,h:210},COL.blue);fillR({x:0,y:450,w:W,h:890},COL.sun);ctx.restore();
    for(let i=0;i<6;i++)line(i*220,240,i*220,450,COL.panel,3,.6);line(0,345,W,345,COL.panel,3,.6);
  }
  HERO.moment=S=>{
    const close=S.moment==='close',u=close?2.6+S.u:S.u,tip=clamp((u-.2)/.8),foam=clamp((u-.75)/1.15),lift=clamp((u-1.55)/.8);
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();backdrop();
    panTop(540,875,1.02,foam,u);
    // 同一锅加粉前/后，不画除净/除不净的假效果。
    spoon(lerp(767,894,lift),lerp(lerp(469,545,tip),395,lift),.98,lerp(-.18,-.95,tip),1-tip,true);
    for(let i=0;i<23;i++){const p=(u-.55-i*.028)/.6;if(p>0&&p<1){oval(711+(h1(i*5)-.5)*84,lerp(592,787,p),3,3,COL.dim);}}
    bottle(164,1124,.65);packet(919,1122,.66);
    if(!close){const a=clamp((u-.12)/.2)*clamp((4.4-u)/.45);fade(a,()=>{img('scale',{x:86,y:270,w:352,h:264},{fit:'contain',rad:8});L('水垢 · 实拍',262,566,31);credit('scale',969,1302,{size:27});});}
    ctx.restore();
  };
  HERO.dissolve=S=>{
    const contact=S.W(0,'酸碰到',2.2),d=S.W(0,'溶进液体',1.9),focus=S.W(1,'是酸',.4);
    L('白醋里的酸，能溶解水垢',540,327,43);
    fade(1-focus,()=>bottle(540,457,.42));panSection();scaleLayer(d*.75);
    // 带字的圆而不是水滴；接触薄层后才开始溶解，结果停留到下一步。
    for(let i=0;i<5;i++){const p=clamp(contact*1.8-i*.17),use=i<3?clamp(d*2-i*.25):0;const x=300+i*119;acid(x,lerp(775,970,p*(i<3?1:.12)),36,1-use);}
    dissolved(d,S.u);bubbles(540,1000,430,260,S.u,d*.32);
    fade(d,()=>{L('溶进液体',711,923,36);});
    fade(focus,()=>{ring(777,795,54,COL.hot,4);L('靠酸，不靠泡',540,415,39,COL.hot);});
    stage();
  };
  function safety(S){
    const b=S.W(2,'漂白水',.5),m=S.W(2,'器具',.6);
    L('除垢先看器具说明',540,327,44);
    // 延续锅的实物，不再另起一套器具比方。
    panTop(540,683,.78,0,S.u);
    fade(m,()=>{strokeR({x:322,y:933,w:436,h:208},COL.ink,4,4);L('器具说明',540,983,38);L('是否耐酸？',540,1075,42,COL.hot);});
    fade(b,()=>{L('白醋',349,411,36);L('漂白水',710,411,36);L('+',540,411,40);ring(540,410,46,COL.hot,6);line(510,443,570,377,COL.hot,7);});stage();
  }
  HERO.consume=S=>{
    if(S.t>=S.cues[2].t0){safety(S);return;}
    const add=S.W(0,'小苏打',.75),react=S.W(0,'反应',1.1),used=S.W(1,'被消耗',1.5);
    L('同一份醋，加小苏打',540,327,43);panSection();scaleLayer(0);
    const tilt=E.io(add);spoon(729,lerp(447,530,tilt),.65,lerp(-.15,-.9,tilt),1-add,false);
    for(let i=0;i<5;i++){
      const x=300+i*118,p=i<3?clamp(react*1.9-i*.22):0;
      acid(x,lerp(795,809,p),36,1-p);
      if(i<3){powder(lerp(714+(i-1)*42,x,add),lerp(616,868,add),29,add*(1-p));
        // 两种带字形状先上下相邻，接触时才消失，避免文字堆叠成新的识别题。
        fade(p,()=>{for(let j=0;j<5;j++)oval(x+(j-2)*12,843+Math.sin(S.u+j)*14,3,3,COL.dim);gas(x,lerp(831,687,p),20,1);});
      }
    }
    fade(add*(1-react),()=>{L('小苏打粉',418,942,35);line(418,914,418,892,COL.ink,3);});
    bubbles(540,866,367,170,S.u,react*.75);
    fade(used,()=>{L('这部分酸已经反应掉了',540,435,40,COL.hot);});
    // 下方水垢仍是讲解对象，不制造清洁速度对照。
    stage();
  };
  HERO.result=S=>{
    const limit=S.B(1,.5),motion=S.W(1,'带动污物',1.1);
    L(limit>.01?'起泡不是除垢增强':'留给水垢的酸少了',540,327,44);
    panSection();scaleLayer(0);
    acid(654+Math.sin(S.u*.7)*7,792,39);acid(777+Math.cos(S.u*.7)*7,821,39);
    L('部分酸已被小苏打消耗',540,443,39);
    fade(limit,()=>{
      bubbles(442,961,290,224,S.u,.8);
      // 悬浮灰点随气泡移动，但锅底水垢不凭气泡消失。
      for(let i=0;i<7;i++){const p=(S.u*.17+i*.14)%1;oval(380+i*29+Math.sin(S.u+i)*motion*14,975-p*120*motion,4,4,COL.dim);}
      L('剩多少酸，看配比',540,596,36);
    });
    stage();
  };
  const statement=TEMPLATES.statement;
  TEMPLATES.statement=S=>{statement(S);if(S.props.moment!=='moment')return;fade(E.out(clamp((S.u-3.3)/.6)),()=>{L('旁白：AI 合成语音',540,1216,32);L('画面：示意动画与授权实拍',540,1274,32);});};
  HERO.cover=S=>{
    const b=S.box,k=Math.min(b.w/940,b.h/820),cx=b.x+b.w/2,cy=b.y+b.h/2;
    posterBg('#EF8C77','#C7554F',{x:cx,y:cy,rays:0});
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    // 白色锅身衬底只等比绘制，低透明度避免白板画风把它变成空心轮廓。
    ctx.save();ctx.globalAlpha*=.59;oval(0,50,294,190,COL.panel);ctx.restore();
    panTop(0,50,.96,1,1.9);spoon(189,-269,.84,-.82,.2,true);bottle(-315,243,.66);packet(325,245,.68);
    ctx.restore();
  };
})();
