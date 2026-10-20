'use strict';
(() => {
 const blue='#294C86', gold='#F2B844', aqua='#41A9BE', skin='#EDB08A';
 function path(p,c,w=7,fill=false){ctx.beginPath();p.forEach((a,i)=>i?ctx.lineTo(...a):ctx.moveTo(...a));if(fill){ctx.closePath();ctx.fillStyle=c;ctx.fill();}else{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();}}
 function box(x,y,w,h,c,r=12){ctx.fillStyle=c;rr({x,y,w,h},r);ctx.fill();}
  function hand(x,y,k=1,rot=0){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(k,k);box(-54,20,95,230,'#7196BE',20);box(-62,-32,125,108,skin,30);box(25,-12,52,54,skin,22);for(let j=0;j<3;j++)path([[-42,-8+j*23],[12,-8+j*23]],'#C48161',5);ctx.restore();}
 function jacket(t,end=false,poster=false){
   const sy=end?455:1030-575*E.out(clamp(t/1.25)), stretch=end?12:55*E.io(clamp((t-1.25)/.8));
  box(65,300,950,1010,blue,90);
  path([[95,300],[390,300],[493,407],[345,490],[185,360]],'#4977AE',3,true);
  path([[985,300],[690,300],[587,407],[735,490],[895,360]],'#4977AE',3,true);
  ctx.setLineDash([10,16]);path([[175,490],[175,1250]],'#7196BE',4);path([[905,490],[905,1250]],'#7196BE',4);ctx.setLineDash([]);
  box(480,440,120,850,'#102D55',5);
  for(let y=466;y<1270;y+=33){const open=clamp((sy-y)/250), sep=open*145;box(501-sep,y,43,26,gold,6);box(537+sep,y+16,43,26,'#E1CC8E',6);}
  box(477,sy-42,126,85,'#9EAFC5',24);box(499,sy-24,82,45,'#284E7E',10);
  box(517,sy-6,46,116,'#D4DFE8',15);box(527,sy+22,26,57,'#284E7E',12);
   if(!poster){if(t<1.25&&!end) hand(575,sy+75,1.15,-.2);else{hand(430-stretch,970,1.35,.16);hand(650+stretch,970,1.35,-.16);path([[455-stretch,990],[495,1040]],'#7196BE',8);path([[625+stretch,990],[585,1040]],'#7196BE',8);}}
 }
 HERO.moment=S=>{ctx.fillStyle='#B7D4E3';ctx.fillRect(0,240,W,1090);jacket(S.t,S.type==='statement');};
 HERO.cover=S=>{const b=S.box;posterBg('#E8A331','#A35B0A');ctx.save();ctx.translate(b.x+b.w/2,b.y+b.h/2);const k=Math.min(b.w/930,b.h/1000);ctx.scale(k,k);ctx.translate(-540,-800);jacket(3,false,true);hand(300,1020,1.4,.1);hand(780,1020,1.4,Math.PI-.1);ctx.restore();};
 const ci=S=>Math.max(0,S.cues.findIndex(c=>S.t>=c.t0&&S.t<c.t1));
 // 三维拉头剖开上盖，通道形状可见。所有部件仅在加载时创建。
 const stage=G3.stage(({scene})=>{
   const base=G3.box(6.8,8.6,.35,'#6688A7',{metal:.35});base.position.z=-.5;scene.add(base);
   const left=[[-2.7,4.1,0],[-2.2,2.3,0],[-1.25,.3,0],[-1.1,-4.1,0]],right=left.map(v=>[-v[0],v[1],v[2]]);
   scene.add(G3.tube(left,.19,'#D1DAE2',{glow:false,metal:.3}),G3.tube(right,.19,'#D1DAE2',{glow:false,metal:.3}));
   // 上部楔形分隔件；尖端结束于两路汇合处。
   const shape=new THREE.Shape();shape.moveTo(-1.0,4.15);shape.lineTo(1.0,4.15);shape.lineTo(0,.75);shape.closePath();
   const wedge=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.8,bevelEnabled:true,bevelSize:.09,bevelThickness:.07,bevelSegments:1,steps:1}),G3.mat('#D6E1E8',{metal:.25}));wedge.position.z=-.3;scene.add(wedge);
   const lid=G3.box(6.5,8.4,.18,'#A8B8C9',{opacity:.16,metal:.05});lid.position.z=2.0;scene.add(lid);
   const teeth=[];for(let s=0;s<2;s++)for(let j=0;j<12;j++){const q=G3.box(1.1,.38,.55,s?gold:aqua,{metal:.12});scene.add(q);teeth.push({q,s,j});}
   return {teeth,lid,wedge};
 },{fill:1.8,key:2.1,rim:.4,fov:35});
 function zipperDiagram(cx,cy,k,shift=0,time=0){ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
  for(let j=0;j<8;j++){const y=-205+((j*58+time*36)%464);const open=clamp((-y-55)/180), dx=open*90+shift;box(-93-dx,y,95,35,aqua,11);box(0+dx,y+29,95,35,gold,11);}
  path([[-195,-235],[-110,-30],[-110,255]],COL.ink,9);path([[195,-235],[110,-30],[110,255]],COL.ink,9);
  path([[0,-235],[0,-60]],COL.ink,20);ctx.restore();
 }
 HERO.slider=S=>{const i=ci(S);
  txt(i<2?'拉头内部 · 掀开上盖':'链齿沿通道交错合上',540,365,{size:42,align:'center',color:COL.ink});
  const speed=i<2?.55:1.05;
  stage.o.teeth.forEach(({q,s,j})=>{const y=4.1-((j*.7+S.t*speed+(s?.35:0))%8.2), open=clamp((y-.2)/3.8);const x=(s?1:-1)*(.40+1.5*open);q.position.set(x,y,.17);q.rotation.z=(s?1:-1)*open*.35;});
  stage.o.lid.position.z=i===0?1.25:2.0+E.out(S.B(1,1))*.8;
  stage.o.lid.visible=i<2;G3.orbit(stage,12+2*Math.sin(S.u*2),10,17.6);G3.draw(stage,{x:70,y:425,w:940,h:765});
  if(i<2){pill('分隔部分',540,554,{bg:COL.panel,size:32});path([[540,580],[545,653]],COL.ink,4);}
  else{arrow(305,558,376,724,aqua,10);arrow(760,558,687,724,gold,10);pill('两边进 · 同路出',540,1220,{bg:COL.panel,size:37});}
  if(i===0)pill('拉头引路，不负责一直攥着',540,1240,{bg:COL.panel,size:33});
  if(i===1)pill('Y 形通道 · 结构示意',540,1240,{bg:COL.panel,size:33});
 };
 // 金属齿凸凹局部示意：两件互扣。上凸与下凹是同一齿的两个面。
 function scoop(x,y,k,c,flip=false){ctx.save();ctx.translate(x,y);ctx.scale(flip?-k:k,k);box(-170,-54,285,108,c,15);
   ctx.fillStyle=c;ctx.beginPath();ctx.arc(90,-45,57,Math.PI,0);ctx.fill();
   ctx.fillStyle=COL.bg;ctx.beginPath();ctx.arc(90,51,61,Math.PI,0);ctx.fill();
   path([[-155,22],[15,22]],COL.ink,4);ctx.restore();}
 HERO.lock=S=>{const i=ci(S);
  if(i===0&&S.t<S.cues[0].t0+2.5){media('zipper',{x:200,y:350,w:680,h:800},S,{zoom:[1,1.05]});pill('金属拉链 · 实拍',540,1220,{bg:COL.panel,size:35});credit('zipper',950,1300);return;}
  const t=i===2?clamp(S.W(2,'分开',1.5)):0, sep=150*t;
  txt(i===2?'拉头逐对解开':'金属齿 · 凹凸放大示意',540,365,{size:40,align:'center',color:COL.ink});
  // 交替左右的链齿，凸台朝上；右齿翻转x但不改变上下的凹凸关系。
  scoop(424-sep,650,1.13,aqua);scoop(628+sep,545,1.13,gold,true);scoop(628+sep,755,1.13,gold,true);
  if(i<2){pill('凸出',320,930,{bg:aqua,size:35});path([[350,905],[505,595]],COL.ink,5);pill('凹处',745,930,{bg:gold,size:35});path([[715,905],[549,806]],COL.ink,5);}
  if(i===1){const q=8*Math.sin(S.t*3);arrow(290,1060,180-q,1060,aqua,12);arrow(790,1060,900+q,1060,gold,12);pill('轻轻横拉 · 仍然互扣',540,1220,{bg:COL.panel,size:36});}
   if(i===2){strokeR({x:435,y:420,w:210,h:330},COL.dim,6,25);path([[540,445],[480,710],[600,710]],COL.ink,5,true);pill('拉头内的分隔件',800,470,{bg:COL.panel,size:30});path([[740,490],[575,535]],COL.ink,4);arrow(540,860,540,1020,COL.accent,11);pill('分隔件经过 → 逐对脱开',540,1220,{bg:COL.panel,size:34});}
  if(i===0)pill('形状互相拦住',540,1220,{bg:COL.panel,size:36});
  if(i===3){zipperDiagram(540,1080,.60,0,S.t);pill('不同齿形 · 同样逐步扣合',540,1270,{bg:COL.panel,size:33});}
 };
})();
