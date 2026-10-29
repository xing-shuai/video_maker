'use strict';
// 定性物质来源追踪：不表示肉汁组成比例、分子真实形状或肉中完全没有残血。
// 牛肉自然色为食材本色；其余界面及说明随COL。运动只用刚体位移/旋转/等比缩放。
(() => {
  const TAU=Math.PI*2, RED='#AC3F42', LIGHT='#DB7976', FAT='#F5D9BD', SKIN='#DCA778';
  const L=(s,x,y,n=36,c=COL.ink)=>txt(s,x,y,{size:n,weight:800,color:c,align:'center',base:'middle'});
  const fade=(a,fn)=>{if(a<=0)return;ctx.save();ctx.globalAlpha*=clamp(a);fn();ctx.restore();};
  function oval(x,y,rx,ry,c,a=1){fade(a,()=>{ctx.fillStyle=c;ell(x,y,rx,ry);});}
  function meatPath(){ctx.beginPath();ctx.moveTo(-220,-133);ctx.bezierCurveTo(-112,-196,61,-185,175,-121);ctx.bezierCurveTo(244,-83,264,-2,211,83);ctx.bezierCurveTo(156,171,18,170,-132,136);ctx.bezierCurveTo(-235,111,-268,-40,-220,-133);ctx.closePath();}
  function steak(x,y,k=1,angle=0,detail=true){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(k,k);
    ctx.save();ctx.translate(0,22);meatPath();ctx.fillStyle='#79343C';ctx.fill();ctx.restore();
    meatPath();ctx.fillStyle=FAT;ctx.fill();ctx.save();ctx.scale(.93,.91);meatPath();ctx.fillStyle=RED;ctx.fill();ctx.restore();
    ctx.save();meatPath();ctx.clip();
    if(detail){
      // 沿固定肉面裁切的肌纹与脂肪纹，非血管图。
      ctx.lineCap='round';
      for(let i=0;i<8;i++){ctx.beginPath();ctx.moveTo(-228+i*19,-130+i*21);ctx.bezierCurveTo(-99+i*18,-193+i*26,70+i*15,-48+i*24,240+i*4,-74+i*29);ctx.strokeStyle=rgba(LIGHT,.65);ctx.lineWidth=3;ctx.stroke();}
      ctx.beginPath();ctx.moveTo(-158,-163);ctx.bezierCurveTo(-126,-62,-55,-47,-75,143);ctx.moveTo(-77,-41);ctx.quadraticCurveTo(4,-70,104,-121);ctx.moveTo(-66,49);ctx.quadraticCurveTo(51,40,174,118);ctx.strokeStyle=FAT;ctx.lineWidth=10;ctx.stroke();
      for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(-190+i*69,-64+(i%2)*84);ctx.lineTo(-169+i*66,-47+(i%2)*81);ctx.lineTo(-146+i*63,-54+(i%2)*90);ctx.strokeStyle=FAT;ctx.lineWidth=4;ctx.stroke();}
    }
    ctx.restore();ctx.restore();
  }
  function tray(x,y,k=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    fillR({x:-380,y:-262,w:760,h:544},COL.ink,92,.13);
    fillR({x:-380,y:-278,w:760,h:536},COL.panel,92);
    fillR({x:-342,y:-240,w:684,h:450},mix(COL.panel,COL.blue,.07),67);
    ctx.beginPath();rr({x:-342,y:-240,w:684,h:450},67);ctx.strokeStyle=rgba(COL.dim,.45);ctx.lineWidth=3;ctx.stroke();
    line(-313,230,313,230,COL.dim,4,.5);ctx.restore();
  }
  function pool(x,y,k=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    ctx.beginPath();ctx.moveTo(-170,-23);ctx.bezierCurveTo(-118,-80,-24,-55,32,-73);ctx.bezierCurveTo(95,-92,207,-13,172,34);ctx.bezierCurveTo(141,73,59,61,-11,72);ctx.bezierCurveTo(-100,84,-236,34,-170,-23);ctx.closePath();ctx.fillStyle=LIGHT;ctx.fill();
    ctx.beginPath();ctx.moveTo(-104,30);ctx.quadraticCurveTo(-35,54,32,33);ctx.strokeStyle=rgba(FAT,.7);ctx.lineWidth=5;ctx.lineCap='round';ctx.stroke();
    ctx.restore();
  }
  function tongs(x,y,k=1,ang=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.scale(k,k);
    // 两根夹臂在握持处相接，夹口到肉边；第一视角手腕从底部进入。
    ctx.lineCap='round';for(const s of [-1,1]){
      ctx.beginPath();ctx.moveTo(s*14,286);ctx.quadraticCurveTo(s*24,127,s*57,13);ctx.strokeStyle=mix(COL.panel,COL.dim,.45);ctx.lineWidth=17;ctx.stroke();
      fillR({x:s*57-18,y:-25,w:36,h:68},COL.ink,12);for(let j=0;j<3;j++)line(s*57-10,-10+j*15,s*57+10,-10+j*15,COL.panel,3);
    }
    fillR({x:-43,y:289,w:106,h:360},COL.accent,29);
    fillR({x:-55,y:180,w:118,h:144},SKIN,39);fillR({x:-69,y:177,w:82,h:50},SKIN,25);
    line(8,214,43,228,mix(SKIN,RED,.25),3);line(11,242,43,253,mix(SKIN,RED,.25),3);
    fillR({x:-46,y:310,w:113,h:26},COL.panel,6);ctx.restore();
  }
  function kitchen(){
    fillR({x:0,y:240,w:W,h:1100},mix(COL.accent,COL.bg,.36));
    fillR({x:0,y:635,w:W,h:705},mix(COL.sun,COL.bg,.67));
    line(0,635,W,635,COL.dim,5,.3);line(60,1110,1020,1110,COL.dim,3,.18);
    // 厨房后挡板只做环境，没有额外说明字。
    for(let i=0;i<4;i++)line(i*300,240,i*300,630,COL.panel,3,.27);
    line(0,437,W,437,COL.panel,3,.27);
  }
  HERO.moment=S=>{
    const close=S.moment==='close',u=S.u,q=close?1:E.io(clamp((u-.45)/3.9));
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();kitchen();
    tray(535,940,1.13);pool(557+q*25,954+q*80,1.05*(.76+.24*q));
    steak(522-q*95,918-q*130,1.19,-.11);tongs(661-q*80,1010-q*123,.92,-.20);
    if(!close&&u>=1.8&&u<5.65){fade(Math.min((u-1.8)/.3,(5.65-u)/.3),()=>{img('beef',{x:92,y:255,w:450,h:300},{fit:'contain',rad:14});L('牛肉 · 实拍',317,594,31);const art=G.art;G.art=false;credit('beef',968,1310,{size:24});G.art=art;});}
    ctx.restore();
  };
  function drop(x,y,r,c){ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.moveTo(0,-r*1.45);ctx.bezierCurveTo(-r*.7,-r*.3,-r,r*.4,-r*.53,r*.9);ctx.bezierCurveTo(0,r*1.3,r,r*.6,r*.54,-r*.1);ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.restore();}
  function pigment(x,y,r=15){
    // 可辨认的符号，不使用真实分子构型或比例。
    ctx.save();ctx.translate(x,y);ctx.rotate(.24);fillR({x:-r,y:-r,w:r*2,h:r*2},RED,r*.3);ctx.restore();
  }
  function zoomDisk(S,flow=0,pig=0,move=0){
    const cx=540,cy=960,r=248;
    oval(cx,cy,r+10,r+10,COL.panel);ctx.beginPath();ctx.arc(cx,cy,r+5,0,TAU);ctx.strokeStyle=COL.accent;ctx.lineWidth=7;ctx.stroke();
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,r-6,0,TAU);ctx.clip();
    // 肉轮廓内的放大示意，不画精确细胞/肌纤维微结构。
    fillR({x:cx-r,y:cy-r,w:r*2,h:r*2},mix(LIGHT,COL.panel,.82));
    for(let i=0;i<9;i++){
      const sx=cx-152+(i%3)*133,sy=cy-137+Math.floor(i/3)*120;
      const f=i<3?clamp(move*1.7-(i%3)*.15):0,tx=lerp(sx,cx+340,f),ty=lerp(sy,cy+170+(i%2)*22,f);
      fade(flow,()=>drop(tx,ty,22,COL.blue));
      fade(pig,()=>pigment(lerp(sx+29,cx+373,f),lerp(sy+12,cy+183+(i%2)*22,f),13));
    }
    ctx.restore();
    // 原同一批水/色素符号离开放大框，向下方同一摊汁流出。
    if(move>0)for(let i=0;i<3;i++){
      const sx=cx-152+(i%3)*133,sy=cy-137+Math.floor(i/3)*120;
      const f=clamp(move*1.7-(i%3)*.15),x=lerp(sx,cx+340,f),y=lerp(sy,cy+170+(i%2)*22,f);
      if(Math.hypot(x-cx,y-cy)>r+9){fade(flow,()=>drop(x,y,22,COL.blue));fade(pig,()=>pigment(x+29,y+13,13));}
    }
  }
  HERO.juice=S=>{
    const stage=S.t>=S.cues[3].t0?3:S.t>=S.cues[2].t0?2:S.t>=S.cues[1].t0?1:0;
    L(stage<3?'从同一块牛肉里看': '回到盘底这摊红水',540,315,42);
    // 上半屏持续保留食材轮廓，放大框有明确引线关系。
    tray(540,560,.82);pool(650,620,.7);steak(491,537,.94,-.06);
    ctx.beginPath();ctx.arc(496,543,56,0,TAU);ctx.strokeStyle=COL.accent;ctx.lineWidth=5;ctx.stroke();
    line(470,593,373,731,COL.accent,4,.75);line(536,583,699,755,COL.accent,4,.75);
    const water=stage>0?1:S.W(0,'水',.6),pig=stage>0?1:S.W(0,'呈红色',.35);
    // 第一阶段只展示肉本有的水和有色蛋白；第二阶段水流出；第三阶段一起追踪。
    const move=stage===1?S.W(1,'解冻时',2.1):stage>=2?1:0;
    const carry=stage>=2?S.W(2,'带出来',2.5):0;
    zoomDisk(S,water,pig,stage===1?move*.83:stage>=2?carry:0);
    if(stage===0){
      fade(water,()=>{drop(169,910,27,COL.blue);L('水',169,980,34);});
      fade(pig,()=>{pigment(908,912,23);L('有色蛋白',880,983,32);});
    }else if(stage===1){
      // 冻结/解冻前后图标仅提示过程，不画冰晶撕裂的虚构显微镜画面。
      const a=S.W(1,'冷冻',.5);fade(a,()=>{for(let j=0;j<3;j++){const t=j*Math.PI/3;line(157-Math.cos(t)*31,836-Math.sin(t)*31,157+Math.cos(t)*31,836+Math.sin(t)*31,COL.blue,5);}L('冻融',157,910,33);});
      fade(move,()=>{L('水分渗出',837,1267,34,COL.blue);arrow(808,1059,873,1118,COL.blue,5,1,15);});
    }else if(stage===2){
      fade(carry,()=>{pool(873,1201,.35);L('带出色素',833,1280,34);});
      fade(S.W(2,'肌红蛋白',.4),()=>pill('肌红蛋白',540,1238,{size:36,bg:COL.panel,color:COL.ink,align:'center',h:62}));
    }else{
      // 结论仍落在同一来源，不用血液示意另起一件事。
      pool(872,1190,.36);fade(S.W(3,'不能',.35),()=>{L('≠',170,1109,76,COL.hot);L('放血不净',178,1190,32,COL.hot);});
    }
    if(stage>=2){drop(169,840,26,COL.blue);L('水',169,912,32);pigment(908,872,22);L('有色蛋白',884,941,30);}
    L('物质来源示意 · 非组成比例',540,1296,27,COL.dim);
  };
  function germ(x,y,r,t){
    ctx.save();ctx.translate(x,y);ctx.rotate(t*.08);oval(0,0,r,r,COL.ink);
    for(let i=0;i<8;i++){const a=i*TAU/8;line(Math.cos(a)*r*.8,Math.sin(a)*r*.8,Math.cos(a)*r*1.35,Math.sin(a)*r*1.35,COL.ink,4);}
    oval(-r*.2,-r*.15,r*.14,r*.14,COL.panel);oval(r*.3,r*.19,r*.12,r*.12,COL.panel);ctx.restore();
  }
  function readyFood(x,y,k=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);oval(0,0,161,100,COL.panel);oval(0,-7,135,76,mix(COL.panel,COL.blue,.12));
    for(let i=0;i<5;i++){ctx.save();ctx.translate(-73+(i%3)*65,-30+Math.floor(i/3)*50);ctx.rotate(-.3+i*.18);fillR({x:-42,y:-19,w:84,h:38},COL.mint,16);line(-26,0,25,0,COL.panel,3,.7);ctx.restore();}ctx.restore();
  }
  HERO.safe=S=>{
    const stage=S.t>=S.cues[1].t0?1:0,a=S.W(0,'带菌',.5),contain=S.W(0,'防漏容器',1.0);
    L(stage===0?'同一盘肉汁，仍要防污染':'颜色不是安全检测',540,312,42);
    tray(365,638,.7);pool(405,671,.78);steak(322,588,.72,-.07);
    fade(a,()=>{ctx.beginPath();ctx.arc(790,561,98,0,TAU);ctx.strokeStyle=COL.hot;ctx.lineWidth=5;ctx.stroke();line(522,659,708,602,COL.hot,4,.6);germ(765,548,20,S.t);germ(821,580,17,-S.t);L('病菌示意',790,709,32);});
    // 托盘本身就是防漏容器，只沿真实外沿强调，不另画悬空的架子。
    fade(contain,()=>{ctx.beginPath();rr({x:99,y:443,w:532,h:375},64);ctx.strokeStyle=COL.accent;ctx.lineWidth=7;ctx.stroke();L('防漏盛装',365,898,36,COL.accent);});
    readyFood(747,1091,.95);L('直接入口的食物',747,1237,33);
    fade(S.W(0,'别碰到',.5),()=>{line(376,1047,568,1077,COL.hot,7,1,[12,12]);line(462,1018,507,1116,COL.hot,10);L('别污染',338,1153,34,COL.hot);});
    if(stage===1){fade(S.W(1,'不能',.4),()=>{L('？',815,859,86,COL.hot);L('红色 ≠ 安全依据',538,1008,40,COL.hot);});}
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/860,b.h/750);
    posterBg('#148E86','#0B5C62',{x:cx,y:cy,rays:0});
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);ctx.rotate(-.06);
    tray(0,6,1.04);pool(72,100,1.10);steak(-80,-78,1.16,-.06);tongs(144,46,.73,-.17);ctx.restore();
  };
})();
