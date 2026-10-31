'use strict';
// 同一片软面包：生活特写 -> 同一霉角的定性剖面 -> 刀口两侧 -> 回到餐桌。
// 菌丝、毒素只表示可能存在，非真实显微影像/检测结果，不表示整片必然污染。
// 精细轮廓、孔洞、外皮与刀口使用固定几何；动画仅刚体移动、旋转、等比缩放和路径显现。
(() => {
  const TAU=Math.PI*2, CRUST='#B66C31', EDGE='#8B4B26', CREAM='#F7E8C6', HOLE='#D6B889';
  const MOLD='#506D50', THREAD='#2F6C59', AMBER='#AA6E23', SKIN='#DCAB87';
  const label=(s,x,y,n=36,c=COL.ink)=>txt(s,x,y,{size:n,weight:800,color:c,align:'center',base:'middle'});
  const fade=(a,fn)=>{if(a<=0)return;ctx.save();ctx.globalAlpha*=clamp(a);fn();ctx.restore();};
  function oval(x,y,rx,ry,c,a=1){fade(a,()=>{ctx.fillStyle=c;ell(x,y,rx,ry);});}
  function breadPath(){
    ctx.beginPath();ctx.moveTo(-242,270);ctx.quadraticCurveTo(-300,270,-300,211);ctx.lineTo(-300,-142);
    ctx.bezierCurveTo(-352,-199,-303,-305,-192,-310);ctx.bezierCurveTo(-93,-356,93,-356,192,-310);
    ctx.bezierCurveTo(303,-305,352,-199,300,-142);ctx.lineTo(300,211);ctx.quadraticCurveTo(300,270,242,270);ctx.closePath();
  }
  function colony(x,y,r,seed){
    ctx.save();ctx.translate(x,y);
    const blob=(rad,c,alpha=1)=>{fade(alpha,()=>{ctx.beginPath();for(let j=0;j<=32;j++){const a=j/32*TAU,rr=rad*(.93+.07*Math.cos(a*7+seed)+.035*Math.cos(a*11-seed));const px=Math.cos(a)*rr,py=Math.sin(a)*rr*.86;j?ctx.lineTo(px,py):ctx.moveTo(px,py);}ctx.closePath();ctx.fillStyle=c;ctx.fill();});};
    blob(r*1.23,'#F3F1DA',.55);blob(r,'#91A083');blob(r*.68,MOLD);
    // 少量圆点和短的绒边，不画成病毒图标或树叶。
    for(let i=0;i<8;i++){const a=i*2.399+seed,rr=r*(.22+.4*h1(i+seed));oval(Math.cos(a)*rr,Math.sin(a)*rr*.8,2.5,2.1,'#DCE1C4',.5);}
    ctx.restore();
  }
  function mould(x=221,y=-196,k=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    colony(0,0,40,3);colony(-31,18,24,9);colony(29,9,25,14);colony(9,-31,24,21);colony(4,36,20,27);
    ctx.restore();
  }
  function pore(x,y,rx,ry,a=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,TAU);ctx.fillStyle=HOLE;ctx.fill();
    ctx.beginPath();ctx.ellipse(0,-1,rx*.8,ry*.72,0,Math.PI,TAU);ctx.strokeStyle=rgba(EDGE,.28);ctx.lineWidth=2;ctx.stroke();
    ctx.beginPath();ctx.ellipse(0,2,rx*.84,ry*.76,0,.12,Math.PI-.12);ctx.strokeStyle=rgba(CREAM,.8);ctx.lineWidth=2;ctx.stroke();ctx.restore();
  }
  function sliceFace(hasMould=true){
    ctx.save();ctx.translate(10,18);breadPath();ctx.fillStyle=EDGE;ctx.fill();ctx.restore();
    breadPath();ctx.fillStyle=CRUST;ctx.fill();
    ctx.save();ctx.scale(.929,.929);breadPath();ctx.fillStyle=CREAM;ctx.fill();
    ctx.save();breadPath();ctx.clip();
    for(let i=0;i<57;i++){
      const x=-279+h1(i*7.3+4)*558,y=-323+h1(i*9.7+11)*566;
      pore(x,y,4+h1(i*3.1+9)*10,3+h1(i*2.4+20)*7,(h1(i*8+2)-.5)*1.8);
    }
    // 不规则但固定的浅烘焙纹理，不位移或扭曲主体。
    ctx.strokeStyle=rgba(EDGE,.15);ctx.lineWidth=2;ctx.lineCap='round';
    for(let i=0;i<13;i++){const x=-250+h1(i*4+1)*500,y=-260+h1(i*6+3)*470;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+8,y-4,x+17,y+1);ctx.stroke();}
    ctx.restore();ctx.restore();
    if(hasMould){ctx.save();ctx.scale(.929,.929);breadPath();ctx.clip();ctx.restore();mould();}
  }
  function sideClip(right){
    // 刀线 x-y=300；霉斑整体在右侧切除区。两个区域共用完全相同的边界。
    ctx.beginPath();
    if(right){ctx.moveTo(-1100,-1400);ctx.lineTo(1400,-1400);ctx.lineTo(1400,1100);}
    else{ctx.moveTo(-1100,-1400);ctx.lineTo(1400,1100);ctx.lineTo(-1100,1100);}
    ctx.closePath();ctx.clip();
  }
  function bread(x,y,k=1,cut=0,hasMould=true){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    ctx.save();sideClip(false);sliceFace(hasMould);ctx.restore();
    ctx.save();ctx.translate(164*cut,-104*cut);ctx.rotate(-.055*cut);sideClip(true);sliceFace(hasMould);ctx.restore();
    if(cut>.01){
      // 剩下那片的真实切口高光，沿裁切直线；无额外轮廓或橡皮变形。
      ctx.save();breadPath();ctx.clip();ctx.strokeStyle=rgba(CREAM,.9);ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(34,-266);ctx.lineTo(300,0);ctx.stroke();ctx.restore();
    }
    ctx.restore();
  }
  function knife(x,y,k=1,shift=0,lift=0,hand=true){
    ctx.save();ctx.translate(x+lift*190+shift*-.707,y-lift*150+shift*.707);ctx.scale(k,k);ctx.rotate(Math.PI/4);
    // 刀刃在局部y=18，刀背在-27；刀刃的屏幕投影恰好落在面包裁切线上。
    ctx.beginPath();ctx.moveTo(-211,18);ctx.quadraticCurveTo(-232,6,-214,-23);ctx.lineTo(148,-27);ctx.lineTo(148,18);ctx.closePath();ctx.fillStyle='#B7C4CA';ctx.fill();
    ctx.beginPath();ctx.moveTo(-206,13);ctx.lineTo(148,13);ctx.strokeStyle='#F1F4EE';ctx.lineWidth=6;ctx.stroke();
    ctx.beginPath();ctx.moveTo(-186,-14);ctx.lineTo(124,-16);ctx.strokeStyle=rgba('#465B65',.48);ctx.lineWidth=3;ctx.stroke();
    fillR({x:139,y:-30,w:139,h:54},'#3C4E51',13);fillR({x:141,y:-30,w:12,h:54},'#8E9EA2',3);
    oval(168,-3,5,5,'#AFC1C6');oval(252,-3,5,5,'#AFC1C6');
    if(hand){
      // 右手掌、弯曲的手指、拇指与腕部连在一起，握持处跟随刀柄刚体运动。
      ctx.save();ctx.translate(209,1);
      ctx.beginPath();ctx.moveTo(-38,30);ctx.bezierCurveTo(-55,12,-51,-18,-34,-32);ctx.bezierCurveTo(-29,-58,-8,-61,3,-42);
      ctx.bezierCurveTo(16,-57,33,-48,37,-27);ctx.bezierCurveTo(56,-16,65,6,70,31);
      ctx.lineTo(209,73);ctx.lineTo(173,159);ctx.lineTo(43,86);ctx.bezierCurveTo(6,75,-14,62,-38,30);ctx.closePath();ctx.fillStyle=SKIN;ctx.fill();
      // 手指搭在刀柄上，外侧轮廓比基础圆角块更接近握持姿态。
      ctx.beginPath();ctx.moveTo(-43,-12);ctx.bezierCurveTo(-24,-40,13,-34,19,-17);ctx.bezierCurveTo(20,-4,5,4,-9,3);ctx.lineTo(-31,2);ctx.quadraticCurveTo(-48,2,-43,-12);ctx.closePath();ctx.fillStyle='#E7BB98';ctx.fill();
      ctx.strokeStyle=rgba(EDGE,.45);ctx.lineWidth=2.5;ctx.lineCap='round';
      for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(-26+i*16,20+i*3);ctx.quadraticCurveTo(-21+i*16,34+i*3,-11+i*16,40+i*3);ctx.stroke();}
      fillR({x:-28,y:-18,w:22,h:13},'#EECBB0',5);ctx.save();ctx.translate(162,120);ctx.rotate(.37);fillR({x:-16,y:-45,w:220,h:92},COL.blue,12);fillR({x:-15,y:-45,w:24,h:92},COL.panel,4);ctx.restore();ctx.restore();
    }
    ctx.restore();
  }
  function tabletop(){
    fillR({x:0,y:240,w:W,h:1100},mix(COL.mint,COL.panel,.38));
    fillR({x:62,y:552,w:956,h:758},'#CE9B65',60);
    ctx.save();rr({x:62,y:552,w:956,h:758},60);ctx.clip();
    for(let i=0;i<9;i++){ctx.beginPath();ctx.moveTo(70,592+i*84);ctx.bezierCurveTo(340,570+i*84,688,628+i*84,1010,601+i*84);ctx.strokeStyle=rgba(EDGE,.19);ctx.lineWidth=3;ctx.stroke();}ctx.restore();
    // 早餐杯仅交代餐桌环境，主角仍是面包。
    ctx.beginPath();ctx.arc(882,421,40,-1.6,1.6);ctx.strokeStyle=COL.panel;ctx.lineWidth=23;ctx.stroke();
    oval(817,418,72,72,COL.panel);oval(817,418,57,57,'#8A5638');oval(803,403,26,15,'#AB7451',.6);
  }
  HERO.moment=S=>{
    const close=S.moment==='close',u=S.u,cut=close?1:E.io(clamp((u-1.05)/1.55));
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();tabletop();
    const camera=1+clamp((u-2.7)/8)*.025;
    bread(470,971,1.02*camera,cut);
    if(!close){
      const press=E.io(clamp((u-.2)/.7)),lift=E.io(clamp((u-1.0)/1.6));
      fade(1-E.io(clamp((u-2.7)/.45)),()=>knife(470+170*1.02,971-155.456*1.02,1.02,(1-press)*-45,lift));
      const ph=S.W(1,'软面包',4.3);fade(Math.min(ph*13,(1-ph)*13),()=>{
        img('bread',{x:90,y:255,w:450,h:300},{fit:'contain',rad:15,zoom:1+ph*.035});label('软面包 · 实拍',315,600,34);
        const art=G.art;G.art=false;credit('bread',977,1311,{size:30});G.art=art;
      });
    }
    ctx.restore();
  };
  // 固定的分支路径，均从表面霉斑根部出发；渐显不是实时生长速度仿真。
  const routes=[
    {at:0,pts:[[649,29],[631,74],[579,103],[551,143],[498,155],[463,195],[406,228],[371,270]],w:7},
    {at:.29,pts:[[579,103],[579,142],[605,170],[594,211],[612,246]],w:5},
    {at:.55,pts:[[498,155],[453,145],[417,166],[367,163],[323,195],[274,203]],w:5},
    {at:.69,pts:[[463,195],[487,232],[476,265],[498,298]],w:4.5},
    {at:.13,pts:[[631,74],[685,106],[702,150],[736,177],[726,218]],w:5},
    {at:.86,pts:[[406,228],[350,237],[319,270],[272,276]],w:4},
    {at:.65,pts:[[605,170],[654,190],[670,234],[653,273]],w:4},
    {at:.86,pts:[[367,163],[341,135],[305,137]],w:4}
  ];
  function trace(pts,p,w,c){
    if(p<=0)return;const lengths=[0];for(let i=1;i<pts.length;i++)lengths.push(lengths[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
    const total=lengths.at(-1)*clamp(p);ctx.beginPath();ctx.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++){if(total>=lengths[i])ctx.lineTo(...pts[i]);else if(total>lengths[i-1]){const q=(total-lengths[i-1])/(lengths[i]-lengths[i-1]);ctx.lineTo(lerp(pts[i-1][0],pts[i][0],q),lerp(pts[i-1][1],pts[i][1],q));break;}else break;}
    ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke();
  }
  function sectionBody(grow=0,toxin=0){
    fillR({x:0,y:20,w:800,h:318},CREAM,15);
    ctx.save();rr({x:0,y:20,w:800,h:318},15);ctx.clip();
    fillR({x:0,y:20,w:800,h:18},CRUST,0);
    for(let i=0;i<39;i++){const x=19+h1(i*6+1)*763,y=57+h1(i*4+3)*260;pore(x,y,5+h1(i*9+2)*12,4+h1(i*5+8)*7,h1(i*4)*1.5);}
    routes.forEach(r=>trace(r.pts,clamp((grow-r.at)/(1-r.at)),r.w,THREAD));
    fade(toxin,()=>{
      // 金黄小圈是毒素的示意符号，不代表分子构型、分布或浓度。
      [[694,70],[638,128],[554,195],[392,211],[456,280],[721,255]].forEach(([x,y])=>{ctx.beginPath();ctx.arc(x,y,9,0,TAU);ctx.strokeStyle=AMBER;ctx.lineWidth=5;ctx.stroke();});
    });ctx.restore();mould(649,20,.92);
  }
  function section(x,y,k,grow,cut=0,knifeP=0,toxin=0){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    // 右侧霉角整体移走；内部分支随自己所属材料移动，不跨过空气缝隙。
    ctx.save();ctx.beginPath();ctx.rect(-80,-130,580,600);ctx.clip();sectionBody(grow,toxin);ctx.restore();
    ctx.save();ctx.translate(cut*126,-cut*24);ctx.rotate(-cut*.025);ctx.beginPath();ctx.rect(500,-130,390,600);ctx.clip();sectionBody(grow,toxin);ctx.restore();
    if(knifeP>0&&knifeP<1){
      const yy=-85+knifeP*458;fillR({x:491,y:yy-100,w:18,h:100},'#A9B7BC',3);line(507,yy-98,507,yy,'#EFF0E9',4);
    }
    ctx.restore();
  }
  function cornerMark(x,y,k=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.beginPath();ctx.arc(221,-196,73,0,TAU);ctx.strokeStyle=COL.accent;ctx.lineWidth=6;ctx.stroke();ctx.restore();
  }
  function upperSlice(cut=0){bread(463,559,.65,cut);}
  HERO.inside=S=>{
    const stage=S.t>=S.cues[2].t0?2:S.t>=S.cues[1].t0?1:0;
    const grow=stage<1?0:stage>1?1:S.W(1,'细丝',3.3);
    const cut=stage<2?0:E.io(S.W(2,'看得见的部分',1.2));
    upperSlice(cut);cornerMark(463,559,.65);
    label('同一片面包',236,339,38);
    // 取样圈到剖面边缘的引线避开面包和字；框内仍是同一角的材料。
    line(626,474,903,746,COL.accent,4,.75);line(564,467,157,746,COL.accent,4,.75);
    label(stage===2?'刀口两侧':'同一霉角 · 剖面放大',540,770,38);
    const revealP=E.out(S.B(0,.9));
    fade(revealP,()=>{ctx.save();ctx.beginPath();ctx.rect(90,755,980,100+S.W(0,'放大',3.0)*380);ctx.clip();section(123,823,1.0,grow,cut,stage===2?S.W(2,'下刀',1.05):0);ctx.restore();});
    if(stage>=1){fade(stage>1?1:S.W(1,'菌丝',.35),()=>{label('菌丝',236,1060,37,THREAD);line(276,1050,431,1026,THREAD,4);});}
    if(stage===2){
      fade(S.W(2,'留下',.35),()=>label('内部可能留下',384,1220,38,THREAD));
      fade(S.W(2,'丢弃',.35),()=>pill('发霉软面包应丢弃',540,373,{size:37,bg:COL.hot,color:COL.on,align:'center',h:64}));
    }
    label('可能延伸的示意 · 不是检测结果',540,1290,34,COL.ink);
  };
  HERO.boundary=S=>{
    const stage=S.t>=S.cues[1].t0?1:0,toxin=stage?S.W(1,'毒素',.7):0;
    upperSlice(1);label('剩下看着正常',274,345,39);
    // 剩余片依旧是正常面包色；只把同一角放大，不把全片染成污染图。
    line(594,559,856,749,COL.accent,4,.7);line(529,533,181,749,COL.accent,4,.7);
    label(stage?'有些霉菌可能产毒':'绿斑不是内部边界',540,771,38);
    section(123,823,1,1,1,0,toxin);
    if(stage===0){
      const a=S.W(0,'边缘',.4),bad=S.W(0,'标不出',.4);
      fade(a,()=>{line(623,848,623,1161,COL.hot,5,.85,[10,9]);fade(bad,()=>{line(595,939,648,1002,COL.hot,7);line(648,939,595,1002,COL.hot,7);});});
      fade(bad,()=>{label('菌丝可能越过刀口',382,1215,36,THREAD);line(335,1178,423,1102,THREAD,4);});
    }else{
      fade(toxin,()=>{label('毒素示意',344,1207,36,AMBER);line(392,1178,515,1103,AMBER,4);});
    }
    label('局部示意 · 不代表整片遍布菌丝或毒素',540,1290,34,COL.ink);
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/810,b.h/690),cut=S.side===1?1:0;
    posterBg('#17696D','#EAB957',{x:cx,y:cy,rays:0});
    ctx.save();ctx.translate(cx-28*k,cy+24*k);ctx.scale(k,k);ctx.rotate(-.065);bread(0,0,1,cut);ctx.restore();
  };
})();
