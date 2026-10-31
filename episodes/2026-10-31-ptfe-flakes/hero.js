'use strict';
// 仅为普通可见PTFE碎屑误食/过热分解的定性去向示意；非实际锅具检测、器官模型或粒径毒理实验。
// 剪纸叠层；所有物件只刚体位移/旋转/等比缩放，无几何变形。
(() => {
  const TAU=Math.PI*2, STEEL='#BFCBD0', EDGE='#E4EBE9', COAT='#263C40', INNER='#344D50', SKIN='#D8A176';
  const label=(s,x,y,n=36,c=COL.ink)=>txt(s,x,y,{size:n,weight:800,color:c,align:'center',base:'middle'});
  const fade=(a,f)=>{if(a<=0)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  const oval=(x,y,rx,ry,c,a=1)=>fade(a,()=>{ctx.fillStyle=c;ell(x,y,rx,ry);});
  function flakePath(){ctx.beginPath();ctx.moveTo(-34,-18);ctx.lineTo(-7,-29);ctx.lineTo(24,-20);ctx.lineTo(39,2);ctx.lineTo(15,23);ctx.lineTo(-19,26);ctx.lineTo(-38,6);ctx.closePath();}
  function flake(x,y,k=1,rot=0){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(k,k);flakePath();ctx.fillStyle=COAT;ctx.fill();line(-23,-13,-4,-19,rgba(EDGE,.6),2);ctx.restore();}
  function damagePath(){ctx.beginPath();ctx.moveTo(92,-84);ctx.lineTo(146,-104);ctx.lineTo(188,-68);ctx.lineTo(177,-32);ctx.lineTo(199,4);ctx.lineTo(151,40);ctx.lineTo(107,25);ctx.lineTo(79,-8);ctx.lineTo(101,-39);ctx.closePath();}
  function pan(x,y,k=1,rot=0,broken=true,loose=0,hand=false){
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(k,k);
    // 手柄：连接钢颈、双铆钉、耐热握柄和吊孔。与锅身真实相接。
    ctx.beginPath();ctx.moveTo(-47,261);ctx.lineTo(-37,356);ctx.lineTo(36,356);ctx.lineTo(48,261);ctx.closePath();ctx.fillStyle=STEEL;ctx.fill();
    fillR({x:-39,y:334,w:78,h:247},COAT,28);fillR({x:-24,y:362,w:48,h:171},INNER,19);
    oval(0,548,12,18,COL.bg);line(-26,353,-23,510,rgba(EDGE,.42),3);
    oval(0,13,317,317,COAT);oval(0,0,319,319,STEEL);oval(0,-2,308,308,EDGE);oval(0,-5,298,298,COAT);oval(0,-16,267,267,INNER);oval(0,-21,241,241,COAT);
    // 反光/弧面均为固定几何，不把锅面扭曲成动画。
    ctx.save();ctx.beginPath();ctx.arc(0,-4,297,0,TAU);ctx.clip();ctx.lineCap='round';
    ctx.beginPath();ctx.arc(0,-7,282,3.56,5.22);ctx.strokeStyle=rgba(EDGE,.57);ctx.lineWidth=5;ctx.stroke();
    ctx.beginPath();ctx.arc(0,-18,248,.14,1.14);ctx.strokeStyle=rgba(EDGE,.16);ctx.lineWidth=8;ctx.stroke();
    for(let i=0;i<32;i++){const a=h1(i*6.1)*TAU,r=80+145*h1(i*4.3);oval(Math.cos(a)*r,Math.sin(a)*r-19,1.6,1.6,EDGE,.18);}
    if(broken){
      // 缺口是同一锅面露出的金属，不是叠在涂层上的白纸片；取消该局部剪纸投影。
      const art=G.art;G.art=false;damagePath();ctx.fillStyle=STEEL;ctx.fill();
      ctx.save();damagePath();ctx.clip();
      for(let i=0;i<14;i++)line(70,-119+i*13,205,-102+i*13,rgba(EDGE,.42),2);
      line(88,-77,191,-55,rgba(EDGE,.52),9);ctx.restore();
      damagePath();ctx.strokeStyle=mix(COAT,STEEL,.25);ctx.lineWidth=3;ctx.stroke();G.art=art;
      // 未剥落的裂边；不自动扩大损伤，也不示范拿铲刮锅。
      line(143,-100,153,-128,rgba(EDGE,.75),3);line(177,5,209,29,rgba(EDGE,.65),3);
      if(loose<1){fade(1-loose,()=>flake(138,-43,1.03,-.15));}
    }
    oval(-36,243,12,12,STEEL);oval(36,243,12,12,STEEL);oval(-36,240,5,4,EDGE,.55);oval(36,240,5,4,EDGE,.55);
    ctx.restore();ctx.restore();
    if(hand){const hx=x-Math.sin(rot)*453*k,hy=y+Math.cos(rot)*453*k;grip(hx,hy,k,rot);}
  }
  function grip(x,y,k=1,rot=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(k,k);
    // 腕掌相连，指节弯曲握住柄，而不是悬空方块手。
    ctx.beginPath();ctx.moveTo(-21,182);ctx.bezierCurveTo(-27,102,-62,80,-63,13);ctx.bezierCurveTo(-65,-24,-42,-49,-19,-35);ctx.lineTo(28,-6);ctx.bezierCurveTo(68,20,52,53,28,77);ctx.lineTo(43,182);ctx.closePath();ctx.fillStyle=SKIN;ctx.fill();
    for(let i=0;i<3;i++){ctx.save();ctx.translate(13-i*6,13+i*27);ctx.rotate(-.18);fillR({x:-39,y:-17,w:77,h:30},SKIN,15);line(-14,10,22,10,mix(SKIN,COAT,.24),2);ctx.restore();}
    ctx.beginPath();ctx.moveTo(-45,31);ctx.bezierCurveTo(-86,14,-91,-19,-67,-30);ctx.bezierCurveTo(-50,-39,-19,-4,-8,13);ctx.bezierCurveTo(1,29,-21,48,-45,31);ctx.closePath();ctx.fillStyle=SKIN;ctx.fill();
    fillR({x:-28,y:156,w:79,h:37},COL.panel,7);fillR({x:-30,y:187,w:85,h:230},COL.accent,9);ctx.restore();
  }
  function kitchen(){
    fillR({x:0,y:240,w:W,h:1100},mix(COL.mint,COL.bg,.32));
    for(let i=0;i<5;i++)line(i*260,240,i*260,685,COL.panel,3,.34);line(0,460,W,460,COL.panel,3,.34);
    fillR({x:0,y:666,w:W,h:674},mix(COL.sun,COL.bg,.54));line(0,666,W,666,COL.ink,5,.14);
    // 水槽边缘及排水口暗示洗锅处，不加一串说明标签。
    fillR({x:55,y:754,w:914,h:540},mix(STEEL,COL.panel,.42),75);fillR({x:82,y:779,w:860,h:487},mix(STEEL,COL.dim,.22),63);
    oval(296,1129,47,47,COAT,.32);oval(296,1129,34,34,STEEL);for(let i=0;i<5;i++)line(271,1111+i*8,321,1111+i*8,COAT,3,.5);
    ctx.beginPath();ctx.moveTo(157,748);ctx.lineTo(157,572);ctx.bezierCurveTo(157,480,301,480,301,573);ctx.lineTo(301,603);ctx.strokeStyle=STEEL;ctx.lineWidth=31;ctx.stroke();
  }
  HERO.moment=S=>{
    const close=S.moment==='close',u=S.u,move=close?1:E.io(clamp((u-.65)/2.6));
    const ph=!close?clamp((u-3)/.35)*clamp((6.75-u)/.35):0;
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();kitchen();
    const sc=lerp(1.12,.65,ph),px=lerp(495,480,ph),py=lerp(735,1010,ph),r=-.52+move*.14;
    pan(px,py,sc,r,true,move,true);
    // 松动的同一碎屑离开缺口后滑落，纯物理演示，不是无毒检验。
    if(move>.03){const fx=px+(138*Math.cos(r)+43*Math.sin(r))*sc,fy=py+(138*Math.sin(r)-43*Math.cos(r))*sc;
      flake(lerp(fx,px+380*sc,move),lerp(fy,py+300*sc,move),sc*.9,r+move*.65);}
    if(ph>0)fade(ph,()=>{img('pan',{x:105,y:270,w:870,h:425},{fit:'cover',zoom:1.26,focus:[.45,1],rad:20});label('不粘锅 · 实拍',540,747,34);const a=G.art;G.art=false;credit('pan',965,798,{size:28});G.art=a;});
    ctx.restore();
  };
  function sceneBase(){fillR({x:70,y:250,w:940,h:1058},mix(COL.panel,COL.bg,.4),36,.4);}
  function pathAt(p){
    // 连续示意路径，不对应人体器官几何、距离或停留时间。
    const pts=[[360,690],[485,737],[684,796],[640,885],[385,966],[468,1072],[672,1170]];
    const q=clamp(p)*(pts.length-1),i=Math.min(pts.length-2,Math.floor(q)),v=q-i;
    return [lerp(pts[i][0],pts[i+1][0],v),lerp(pts[i][1],pts[i+1][1],v)];
  }
  function route(){
    ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();ctx.moveTo(360,690);for(let i=1;i<7;i++){const [x,y]=pathAt(i/6);ctx.lineTo(x,y);}ctx.strokeStyle=mix(COL.blue,COL.panel,.72);ctx.lineWidth=108;ctx.stroke();ctx.strokeStyle=COL.panel;ctx.lineWidth=77;ctx.stroke();ctx.restore();
    arrow(673,1190,673,1247,COL.blue,8,1,18);
  }
  HERO.flakes=S=>{
    sceneBase();const stage=S.t>=S.cues[2].t0?2:S.t>=S.cues[1].t0?1:0;
    if(stage===0){
      label('只讲这种涂层',540,315,43);pan(471,558,.65,-.48,true,1);
      const k=E.out(S.W(0,'聚四氟乙烯',.45));fade(k,()=>pill('PTFE',688,495,{size:39,bg:COL.sun,color:COL.ink,align:'center',h:65}));
      const z=E.out(S.W(0,'少量',.55));line(579,537,674,780,COL.ink,3,.55,[8,8]);
      oval(540,967,254,212,COL.panel,.6);flake(540,934,1.3+z*.8,.12+Math.sin(S.u*.8)*.025);
      label('碎屑放大示意',540,1116,36);fade(S.W(0,'偶然',.4),()=>label('少量 · 偶然误食',540,1250,39));
    }else if(stage===1){
      label('跟着同一块碎屑走',540,315,42);pan(329,486,.43,-.45,true,1);
      pill('PTFE',750,439,{size:39,bg:COL.sun,color:COL.ink,align:'center',h:65});label('路径示意',750,512,36);
      route();label('消化道',817,855,34,COL.blue);
      const move=E.io(S.W(1,'颗粒',2.15)),[x,y]=pathAt(move),exit=E.io(S.W(1,'排出',1));flake(lerp(x,673,exit),lerp(y,1257,exit),.91,-.12);
      // 同一块原样形状贯穿路径并离开；不画吸收入血、不画绿色“安全认证”。
      fade(S.W(1,'不被消化',.4),()=>label('不被消化',231,968,34));
      fade(S.W(1,'排出',.5),()=>pill('随粪便排出',533,1272,{size:32,bg:COL.blue,color:COL.on,align:'right',h:53}));
    }else{
      const q=E.out(S.W(2,'停用',1));label('误食结论 ≠ 继续用',540,319,42);
      pan(519-q*46,795-q*65,.96,-.44-q*.14,true,1,true);
      fade(S.W(2,'明显',.45),()=>{line(710,583,615,663,COL.ink,3,.65);ctx.save();ctx.translate(770,560);ctx.rotate(-.10);pill('明显剥落',0,0,{size:37,bg:COL.sun,color:COL.ink,align:'center',h:63});ctx.restore();});
      fade(q,()=>pill('停用 · 更换',540,1228,{size:48,bg:COL.hot,color:COL.on,align:'center',h:87}));
    }
  };
  function stove(){
    fillR({x:150,y:868,w:780,h:362},mix(COL.dim,COL.panel,.82),42);
    oval(540,970,219,166,COAT);oval(540,970,184,136,STEEL);
    for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){ctx.save();ctx.translate(540,970);ctx.rotate(a);fillR({x:180,y:-18,w:99,h:36},COAT,12);ctx.restore();}
    oval(540,1163,33,33,COAT);line(540,1140,540,1181,EDGE,5);
  }
  function flame(x,y,k){ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.beginPath();ctx.moveTo(-16,14);ctx.bezierCurveTo(-33,-4,-3,-27,0,-47);ctx.bezierCurveTo(36,-10,24,11,16,19);ctx.closePath();ctx.fillStyle=COL.blue;ctx.fill();ctx.restore();}
  HERO.heat=S=>{
    sceneBase();const stage=S.t>=S.cues[2].t0?2:S.t>=S.cues[1].t0?1:0;
    if(stage<2){
      label('完好锅也别空锅过热',540,315,42);
      const h=E.out(S.W(0,'空锅过热',.9));stove();
      for(let i=0;i<7;i++)flame(360+i*60,1080,.65+h*.18+Math.sin(S.u*3+i)*.025);
      pan(540,821,.77,.52,false,0);
      // 虚线符号仅表示不可见气体，不画“毒气一定能看见”的实体烟云。
      const gas=S.W(0,'有害气体',.7);fade(gas,()=>{for(let i=0;i<8;i++){
        const p=(S.u*.12+i*.137)%1,x=377+(i%4)*104+Math.sin(p*4+i)*15,y=722-p*241;
        ctx.save();ctx.setLineDash([5,6]);ctx.beginPath();ctx.arc(x,y,12,0,TAU);ctx.strokeStyle=COL.hot;ctx.lineWidth=3;ctx.stroke();ctx.restore();}
        label('气体 · 示意',540,439,36,COL.hot);
      });
      if(stage===0){fade(S.W(0,'分解',.5),()=>pill('过热分解',540,1248,{size:38,bg:COL.hot,color:COL.on,align:'center',h:67}));}
      else{fade(S.W(1,'未必看得见',.45),()=>{pill('不冒烟 ≠ 安全',540,1253,{size:42,bg:COL.hot,color:COL.on,align:'center',h:72});});}
    }else{
      label('结论有范围',540,319,43);pan(360,558,.59,-.4,true,1);
      const p=E.out(S.B(2,.7));flake(655-p*15,935,2.5,.16+Math.sin(S.u*.7)*.025);
      pill('这种PTFE涂层',540,804,{size:38,bg:COL.sun,color:COL.ink,align:'center',h:64});
      label('少量 · 可见碎屑',540,1115,40);label('偶然误食',540,1182,38);fade(S.W(2,'所有',.45),()=>label('不能推广到所有涂层 / 颗粒',540,1281,36));
    }
  };
  for(const name of ['flakes','heat']){const draw=HERO[name];HERO[name]=S=>{ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();try{draw(S);}finally{ctx.restore();}};}
  HERO.cover=S=>{
    const b=S.box,k=Math.min(b.w/940,b.h/820),cx=b.x+b.w/2,cy=b.y+b.h/2;
    posterBg('#E5D33D','#558C53',{x:cx,y:cy,rays:0});ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    pan(-44,-74,1.04,-.53,true,1,true);flake(168,159,1.7,.3);ctx.restore();
  };
})();
