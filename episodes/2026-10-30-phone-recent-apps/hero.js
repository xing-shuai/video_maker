'use strict';
// Android条件化任务状态示意，不是真机UI、进程数量或电量测试。
(() => {
  const label=(s,x,y,size=34,color=COL.ink)=>txt(s,x,y,{size,weight:750,color,align:'center',base:'middle'});
  const fade=(a,f)=>{if(a<=0)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  const disk=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
  const path=(points,c=COL.ink,lw=4)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();};
  function landscape(x,y,w,h){
    ctx.save();rr({x,y,w,h},12);ctx.clip();
    const sky=ctx.createLinearGradient(0,y,0,y+h);sky.addColorStop(0,COL.blue);sky.addColorStop(1,COL.panel);
    ctx.fillStyle=sky;ctx.fillRect(x,y,w,h);
    disk(x+w*.76,y+h*.25,w*.065,COL.sun);
    ctx.beginPath();ctx.moveTo(x-w*.05,y+h);ctx.lineTo(x+w*.28,y+h*.25);ctx.lineTo(x+w*.7,y+h);ctx.closePath();ctx.fillStyle=COL.accent;ctx.fill();
    ctx.beginPath();ctx.moveTo(x+w*.33,y+h);ctx.lineTo(x+w*.73,y+h*.44);ctx.lineTo(x+w*1.13,y+h);ctx.closePath();ctx.fillStyle=COL.mint;ctx.fill();
    line(x,y+h*.87,x+w,y+h*.87,COL.blue,8,.65);ctx.restore();
    strokeR({x,y,w,h},COL.ink,2.5,12);
  }
  function note(x,y,k=1,c=COL.accent2){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);path([[-18,21],[-18,-28],[24,-38],[24,9]],c,7);path([[-18,-16],[24,-26]],c,5);disk(-28,22,12,c);disk(14,10,12,c);ctx.restore();
  }
  function appSnapshot(x,y,k=1,music=false){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    strokeR({x:-164,y:-257,w:328,h:514},COL.ink,5,23);
    // 主卡与旁边的卡片各自裁切；不靠半透明填充遮挡后面的线。
    ctx.save();rr({x:-159,y:-252,w:318,h:504},20);ctx.clip();
    const bg=ctx.createLinearGradient(0,-252,0,252);bg.addColorStop(0,COL.panel);bg.addColorStop(1,COL.bg);ctx.fillStyle=bg;ctx.fillRect(-164,-257,328,514);
    label(music?'音乐':'照片',0,-215,31,COL.ink);line(-160,-180,160,-180,COL.line,3);
    if(music){
      strokeR({x:-112,y:-135,w:224,h:245},COL.accent2,4,14);note(0,-18,1.9);
      line(-100,154,100,154,COL.dim,4);disk(-25,154,7,COL.accent2);
      line(-12,199,-12,226,COL.ink,7);line(12,199,12,226,COL.ink,7);
    }else{
      landscape(-143,-138,286,245);
      for(let i=0;i<3;i++){strokeR({x:-130+i*88,y:148,w:69,h:53},i===0?COL.accent2:COL.dim,3,7);}
      path([[-100,226],[-80,215],[-61,226]],COL.dim,4);disk(0,221,8,COL.dim);line(67,219,104,219,COL.dim,4);
    }
    ctx.restore();ctx.restore();
  }
  function desktop(){
    for(let y=0;y<3;y++)for(let x=0;x<3;x++){
      const xx=-110+x*110,yy=-80+y*116;
      strokeR({x:xx-30,y:yy-30,w:60,h:60},x===0&&y===0?COL.accent:COL.dim,3,15);
      if(x===0&&y===0)landscape(xx-20,yy-16,40,31);else if(x===1&&y===0)note(xx,yy,.57,COL.accent2);else disk(xx,yy,7,COL.dim);
    }
  }
  function recent(){
    // 相邻任务只画露出的窄边，避免线框相互透视穿插。
    for(const side of [-1,1]){
      ctx.save();ctx.beginPath();ctx.rect(side<0?-201:152,-280,49,550);ctx.clip();
      appSnapshot(side*281,0,.90,side>0);ctx.restore();
    }
    appSnapshot(0,-8,.88,false);
  }
  function phone(x,y,k=1,mode='recent',p=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    const metal=ctx.createLinearGradient(-238,0,238,0);metal.addColorStop(0,COL.dim);metal.addColorStop(.12,COL.panel);metal.addColorStop(.86,COL.panel);metal.addColorStop(1,COL.blue);
    ctx.fillStyle=metal;rr({x:-230,y:-417,w:460,h:834},58);ctx.fill();strokeR({x:-230,y:-417,w:460,h:834},COL.ink,6,58);
    strokeR({x:-237,y:-205,w:7,h:92},COL.blue,3,4);strokeR({x:230,y:-130,w:7,h:120},COL.blue,3,4);
    ctx.save();rr({x:-207,y:-391,w:414,h:780},39);ctx.clip();
    const g=ctx.createLinearGradient(-207,-391,207,389);g.addColorStop(0,COL.panel);g.addColorStop(1,COL.bg);ctx.fillStyle=g;ctx.fillRect(-207,-391,414,780);
    // 真正手机边框及静态任务快照；不把卡片画成实时执行画面。
    if(mode==='photo')appSnapshot(0,0,1.24,false);
    else if(mode==='leave'){
      desktop();
      if(p<.42){ctx.save();ctx.translate(-110*E.io(p/.42),-80*E.io(p/.42));ctx.scale(1-.96*E.io(p/.42),1-.96*E.io(p/.42));appSnapshot(0,0,1.24,false);ctx.restore();}
      else fade(E.out(clamp((p-.58)/.42)),recent);
    }else if(mode==='desktop')desktop();else recent();
    // 状态栏不显示电池百分比或虚构的零耗电。
    line(-140,-350,-91,-350,COL.dim,4);for(let i=0;i<3;i++)line(113+i*12,-340,113+i*12,-347-i*7,COL.dim,4);
    line(-61,356,61,356,COL.ink,6);ctx.restore();
    strokeR({x:-62,y:-377,w:124,h:17},COL.dim,4,10);disk(84,-369,6,COL.blue);
    ctx.restore();
  }
  // 第一视角手指，有指甲、指节、手掌、袖口。只做刚性平移/旋转。
  function finger(x,y,k=1,angle=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(k,k);
    const skin=ctx.createLinearGradient(-50,0,55,0);skin.addColorStop(0,'#BB805D');skin.addColorStop(.5,'#EDBC91');skin.addColorStop(1,'#D59670');
    ctx.beginPath();ctx.moveTo(-41,370);ctx.lineTo(-44,32);ctx.bezierCurveTo(-45,-27,43,-30,44,31);ctx.lineTo(48,155);ctx.bezierCurveTo(95,134,151,195,168,243);ctx.lineTo(185,370);ctx.closePath();ctx.fillStyle=skin;ctx.fill();ctx.strokeStyle='#B87F59';ctx.lineWidth=4;ctx.stroke();
    strokeR({x:-23,y:6,w:46,h:57},'#F9D4B1',3,18);path([[-25,108],[2,113],[27,108]],'#B87F59',3);path([[-25,139],[1,143],[25,138]],'#B87F59',2.5);
    const sleeve=ctx.createLinearGradient(-50,0,190,0);sleeve.addColorStop(0,COL.blue);sleeve.addColorStop(1,COL.accent);ctx.fillStyle=sleeve;rr({x:-56,y:326,w:247,h:170},22);ctx.fill();strokeR({x:-56,y:326,w:247,h:170},COL.ink,4,22);line(-43,348,179,348,COL.dim,4);
    ctx.restore();
  }
  function work(x,y,w,h,time,stopped=false,music=false){
    strokeR({x,y,w,h},stopped?COL.blue:COL.accent2,4,18);
    const c=stopped?COL.blue:COL.accent2;
    if(music){
      // 扬声器与会跳动的声波表示播放任务，不把折线当耗电量。
      const cx=x+w*.25,cy=y+h*.52;
      path([[cx-28,cy-19],[cx-10,cy-19],[cx+15,cy-40],[cx+15,cy+40],[cx-10,cy+19],[cx-28,cy+19],[cx-28,cy-19]],c,6);
      for(let j=0;j<3;j++){
        const r=31+j*19;
        ctx.beginPath();ctx.arc(cx+17,cy,r,-.68,.68);ctx.strokeStyle=rgba(c,.4+.6*(1+Math.sin(time*5-j*.9))/2);ctx.lineWidth=6;ctx.stroke();
      }
      note(x+w*.76,y+h*.49,1.05,c);
    }else{
      // 齿轮是“应用执行”的通用示意符号，不是手机内真实机械结构。
      // time在冻结词处钳住，齿轮从转动到静止；唤醒后再次转动。
      const cx=x+w*.30,cy=y+h*.52,r=Math.min(h*.28,w*.12);
      ctx.save();ctx.translate(cx,cy);ctx.rotate(time*1.4);
      ctx.beginPath();
      for(let i=0;i<32;i++){
        const a=i*Math.PI/16,rr=r*(i%4===1||i%4===2?1.18:.91);
        i?ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);
      }
      ctx.closePath();ctx.strokeStyle=c;ctx.lineWidth=6;ctx.stroke();
      ctx.beginPath();ctx.arc(0,0,r*.43,0,Math.PI*2);ctx.strokeStyle=c;ctx.lineWidth=5;ctx.stroke();ctx.restore();
      const px=x+w*.73,py=cy;
      ctx.beginPath();ctx.arc(px,py,r*.9,0,Math.PI*2);ctx.strokeStyle=c;ctx.lineWidth=4;ctx.stroke();
      if(stopped){line(px-9,py-16,px-9,py+16,c,7);line(px+9,py-16,px+9,py+16,c,7);}
      else path([[px-9,py-18],[px+18,py],[px-9,py+18],[px-9,py-18]],c,5);
    }
  }
  HERO.moment=S=>{
    const close=S.moment==='close',u=S.u,open=close?1:E.io(clamp((u-.15)/1.9)),reach=close?1:E.io(clamp((u-.2)/7.4));
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();
    const room=ctx.createLinearGradient(0,240,0,1340);room.addColorStop(0,COL.panel);room.addColorStop(1,mix(COL.blue,COL.bg,.6));ctx.fillStyle=room;ctx.fillRect(0,240,W,1100);
    // 床头台、灯与枕头是环境，手机占内容宽度过半。
    path([[66,1055],[162,1005],[266,1055],[266,1320],[66,1320]],COL.dim,6);
    path([[119,1005],[119,659],[77,742],[240,742],[192,659],[119,659]],COL.accent2,5);
    ctx.beginPath();ctx.ellipse(920,1090,204,135,-.15,0,Math.PI*2);ctx.strokeStyle=COL.dim;ctx.lineWidth=5;ctx.stroke();
    phone(535,785-64*open,1.29,close?'recent':'leave',open);
    // 指尖到卡片下缘，尚未划掉。持续轻微接近，不编造一次划卡的耗电效果。
    finger(755-105*reach,1090-145*reach,1.0,-.43);
    if(!close&&u>=2.6&&u<6.5){
      img('phone',{x:78,y:255,w:390,h:260},{fit:'contain',rad:12});label('手机 · 实拍',273,546,30);
      // 署名是文字信息，正常字形，不套线框画风。
      ctx.save();const a=ctx.__art;if(a)ctx.__art=null;credit('phone',1000,1312,{size:28});if(a)ctx.__art=a;ctx.restore();
    }
    ctx.restore();
  };
  HERO.cached=S=>{
    const phase=S.t<S.cues[1].t0?0:S.t<S.cues[2].t0?1:S.t<S.cues[3].t0?2:S.t<S.cues[4].t0?3:4;
    const leave=phase<1?1:E.out(S.W(1,'切回桌面',1.7)),frozen=S.W(3,'暂停执行',.6)>0;
    const moving=S.u-1e6*S.W(3,'暂停执行',1e6);
    label(phase<2?'卡片只是返回入口':phase===2?'闲置状态，系统管理':'支持并启用冻结时',540,286,39,phase>=3?COL.accent2:COL.ink);
    phone(540,704,.88,phase===1?'leave':phase===0?'recent': 'recent',leave);
    if(phase===0){
      // 点同一张快照，画面等比展开，演示用途而非执行状态。
      fade(S.W(0,'找回',.5),()=>{path([[783,605],[902,605],[902,797],[784,797]],COL.accent2,5);label('返回入口',879,867,31,COL.accent2);});
    }
    // 放大的是“应用状态”，不建立卡片数与进程数的一一对应。
    if(phase>=2){
      const a=E.out(S.B(2,.7));
      fade(a,()=>{
        path([[540,1079],[540,1102],[369,1102]],COL.blue,4);
        strokeR({x:107,y:1120,w:273,h:161},COL.blue,4,17);landscape(125,1139,103,88);label('状态保留',295,1196,30,COL.blue);
        work(427,1120,546,161,moving,frozen,false);label(frozen?'应用执行暂停':'应用执行示意',700,1090,31,frozen?COL.blue:COL.dim);
        if(phase===2)label('留在内存备用',540,1300,31,COL.dim);
      });
    }else{
      label(phase===1?'离开前台后，仍可留卡':'最近打开过的界面',540,1169,35,COL.dim);
      // 卡片轮廓沿底边的光点，引导看清手机，不是假电量曲线。
      const t=(S.u*.17)%1;line(278,1241,802,1241,COL.line,5);disk(lerp(278,802,t),1241,7,COL.accent2);
    }
    if(phase===3)label('条件化状态示意',540,1302,30,COL.dim);
    if(phase===4){
      label('缓存应用冻结',540,1302,36,COL.blue);
      // 观察强调圈仅改变透明度，内部执行齿轮与暂停符号保持静止。
      fade(.35+.35*(1+Math.sin(S.u*1.7))/2,()=>strokeR({x:773,y:1158,w:105,h:91},COL.blue,4,12));
    }
  };
  function mini(r,S,k,music){
    ctx.save();ctx.globalAlpha*=k;
    // 插槽内等比缩放，同一卡片 + 执行轨迹。任务轨迹不是卡片内的实时画面。
    fit(r,620,330,()=>{
      appSnapshot(122,160,.54,music);
      const wake=music?0:S.W(1,'唤醒',.6),awake=wake>0;
      const elapsed=music?S.u:1.76+1e6*S.W(1,'唤醒',1e6);
      work(248,70,350,170,elapsed,!music&&!awake,music);
      label(music?'继续播放':awake?'也可能唤醒':'执行暂停',423,291,31,music||awake?COL.accent2:COL.blue);
      if(awake&&wake<1)fade(1-wake,()=>{ctx.beginPath();ctx.arc(423,156,36+52*wake,0,Math.PI*2);ctx.strokeStyle=COL.accent2;ctx.lineWidth=5;ctx.stroke();});
      if(music){for(let i=0;i<2;i++){const a=(S.u*.7+i*.5)%1;fade(Math.sin(Math.PI*a)*.85,()=>note(217+a*25,57-a*45,.55));}}
    });ctx.restore();
  }
  VIS.idle=(r,S,k)=>mini(r,S,k,false);
  VIS.playing=(r,S,k)=>mini(r,S,k,true);
  // 本期对照在同一句已提到“同样留着卡片”，两边应一起看见。
  // 只调整本片compare图形的入场时刻；不改引擎文件、旁白及字幕时间。
  const compare=TEMPLATES.compare;
  TEMPLATES.compare=S=>{
    if(S.props.chapter!=='音乐仍能播放')return compare(S);
    compare({...S,beat:i=>i===1?S.t0+1.05:S.beat(i)});
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/940,b.h/820);
    posterBg('#2456AA','#103775',{x:cx,y:cy,rays:0});
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);ctx.rotate(-.12);
    phone(-22,-25,.94,'recent');finger(126,182,.9,-.42);ctx.restore();
  };
})();
