'use strict';
// 同一对锅的定性用途对照；不是同温同油实验，不计算黏附力/温度/寿命。
// 2D刚体动作与等比取景，纸面纹理不改变物件几何。铁锅并非永远粘，PTFE并非永远滑。
(() => {
  const TAU = Math.PI * 2, STEEL = '#ADB9BF', SHINE = '#DFE5E5', IRON = '#363B3C', COPPER = '#B56740', SKIN = '#D3A07A';
  const label = (s,x,y,size=38,c=COL.ink) => txt(s,x,y,{size,weight:800,color:c,align:'center',base:'middle'});
  const fade = (a,fn) => { if(a<=0) return; ctx.save();ctx.globalAlpha*=clamp(a);fn();ctx.restore(); };
  const oval = (x,y,rx,ry,c,a=1) => fade(a,()=>{ctx.fillStyle=c;ell(x,y,rx,ry);});
  const poly = (p,c) => {ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=c;ctx.fill();};
  const ban = (x,y,k=1) => {ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.beginPath();ctx.arc(0,0,30,0,TAU);ctx.moveTo(-21,21);ctx.lineTo(21,-21);ctx.strokeStyle=COL.hot;ctx.lineWidth=7;ctx.stroke();ctx.restore();};
  function egg(x,y,k=1,r=0){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(k,k);
    ctx.beginPath();ctx.moveTo(-82,6);ctx.bezierCurveTo(-108,-50,-38,-84,-6,-62);ctx.bezierCurveTo(45,-87,101,-39,84,7);ctx.bezierCurveTo(107,57,43,80,5,59);ctx.bezierCurveTo(-43,85,-96,57,-82,6);ctx.closePath();ctx.fillStyle='#F3EEDB';ctx.fill();ctx.strokeStyle='#D8BD83';ctx.lineWidth=2.5;ctx.stroke();
    oval(8,-3,36,35,'#EDB333');ctx.beginPath();ctx.arc(7,-3,26,3.5,5.1);ctx.strokeStyle='#F9D26A';ctx.lineWidth=6;ctx.stroke();ctx.restore();}
  function vegetables(t,amount=1){for(let i=0;i<12;i++){
    const ph=t*2.3+i*.63,jump=Math.max(0,Math.sin(ph))*amount,x=-138+(i%4)*82+Math.sin(ph)*20*amount,y=-68+Math.floor(i/4)*68-jump*65;
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(ph)*.34);if(i%3===0){poly([[-25,-13],[18,-17],[28,11],[-14,20]],'#D9853F');line(-16,-4,17,-6,'#F3B35E',3,.7);}else if(i%3===1){poly([[-26,5],[-17,-15],[15,-23],[28,-2],[12,20]],'#6F963F');line(-16,3,15,-9,'#B5BE64',4);}else{fillR({x:-22,y:-16,w:44,h:33},'#EEE1B6',9);line(-14,-7,14,-7,'#B6A67E',2);}ctx.restore();
  }}
  function grip(x,y,k,r){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(k,k);
    ctx.beginPath();ctx.moveTo(-26,168);ctx.bezierCurveTo(-25,115,-62,60,-56,12);ctx.bezierCurveTo(-54,-19,-34,-40,-13,-26);ctx.lineTo(30,-2);ctx.bezierCurveTo(65,21,42,62,21,91);ctx.lineTo(37,168);ctx.closePath();ctx.fillStyle=SKIN;ctx.fill();
    for(let i=0;i<3;i++){fillR({x:-27-i*3,y:9+i*24,w:68,h:24},SKIN,12);line(-13,29+i*24,25,29+i*24,'#98684E',2,.6);}
    ctx.beginPath();ctx.moveTo(-42,29);ctx.bezierCurveTo(-80,3,-72,-28,-52,-22);ctx.bezierCurveTo(-32,-16,0,15,-6,29);ctx.bezierCurveTo(-14,44,-30,41,-42,29);ctx.fillStyle=SKIN;ctx.fill();
    fillR({x:-29,y:158,w:77,h:31},COL.panel,5);fillR({x:-32,y:188,w:84,h:260},COL.blue,6);ctx.restore();}
  function pan(x,y,k=1,r=0,type='iron',o={}){
    ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(k,k);
    // 真实连接、铆钉、挂孔、锅沿与内壁；前后保持同一轮廓。
    poly([[-39,224],[-30,310],[30,310],[39,224]],STEEL);fillR({x:-34,y:290,w:68,h:219},IRON,24);line(-20,316,-20,465,STEEL,4,.6);oval(0,482,9,14,SHINE);
    oval(0,12,282,282,type==='iron'?IRON:COPPER);oval(0,0,282,282,STEEL);oval(0,-4,271,271,SHINE);
    const gr=ctx.createRadialGradient(-80,-100,30,0,-5,263);gr.addColorStop(0,type==='iron'?'#626765':'#444C4F');gr.addColorStop(.77,type==='iron'?'#393E3F':'#292F32');gr.addColorStop(1,'#161E21');ctx.fillStyle=gr;ell(0,-6,258,258);
    ctx.beginPath();ctx.arc(0,-6,247,3.5,5.15);ctx.strokeStyle=rgba(SHINE,.55);ctx.lineWidth=4;ctx.stroke();ctx.beginPath();ctx.arc(0,-9,211,.28,2.62);ctx.strokeStyle=rgba(SHINE,.16);ctx.lineWidth=3;ctx.stroke();
    if(type==='iron'){for(let i=0;i<19;i++){const a=i*2.399,rr=70+h1(i*3.2)*135;line(Math.cos(a)*rr-8,Math.sin(a)*rr,Math.cos(a)*rr+8,Math.sin(a)*rr-2,SHINE,1,.12);}}
    oval(-29,218,10,10,STEEL);oval(29,218,10,10,STEEL);line(-34,217,-24,217,IRON,2);line(24,217,34,217,IRON,2);
    if(o.oil)oval(-22,-12,133,83,COL.sun,.23);
    if(o.egg)egg(-42+(o.slide||0),-16,1,-.09);
    if(o.veg)vegetables(o.time||0,o.motion??1);
    ctx.restore();if(o.hand)grip(x-Math.sin(r)*461*k,y+Math.cos(r)*461*k,k,r);
  }
  function spatula(x,y,k=1,r=0){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(k,k);fillR({x:-13,y:-178,w:26,h:147},'#B88B58',10);poly([[-20,-44],[-49,12],[-46,24],[46,24],[49,12],[20,-44]],'#D3A76D');for(let i=-1;i<=1;i++)line(i*20,-7,i*23,12,'#88653F',3);ctx.restore();}
  function backdrop(){fillR({x:0,y:240,w:W,h:1100},mix(COL.blue,COL.bg,.34));for(let i=1;i<5;i++)line(i*250,240,i*250,740,COL.ink,2,.13);line(0,490,W,490,COL.ink,2,.13);fillR({x:0,y:740,w:W,h:600},mix(COL.sun,COL.bg,.34));line(0,740,W,740,COL.ink,4,.4);
    fillR({x:90,y:825,w:900,h:390},STEEL,32);fillR({x:113,y:850,w:854,h:294},IRON,24);for(const x of [332,755]){oval(x,987,151,115,STEEL);oval(x,987,129,94,IRON);for(let i=0;i<4;i++){ctx.save();ctx.translate(x,987);ctx.rotate(i*Math.PI/2);fillR({x:75,y:-10,w:82,h:20},IRON,4);ctx.restore();}oval(x,1170,27,27,IRON);line(x,1150,x,1161,SHINE,4);}}
  HERO.moment=S=>{const close=S.moment==='close',move=close?1:E.io(clamp((S.u-.25)/1.8)),push=close?0:E.io(clamp((S.u-.62)/.65));
    const photo=close?0:clamp((S.u-3.15)/.35)*clamp((7.15-S.u)/.4);
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();backdrop();
    pan(795,515,.47,.22,'coated',{egg:1,slide:move*112});
    // 大幅刚体倾转、铲推而蛋留在原处：演可能粘住，不宣称铁锅总粘。
    const tilt=-.62+move*.38,lift=move*35;
    pan(407,743-lift,1.03,tilt,'iron',{egg:1,slide:move*4,hand:true});
    if(!close){ctx.save();ctx.translate(407,743-lift);ctx.rotate(tilt);spatula(-78+push*49,-82+push*41,.83,.55);ctx.restore();}
    fade(photo,()=>{fillR({x:70,y:263,w:940,h:475},COL.panel,18);img('iron',{x:80,y:275,w:445,h:295},{fit:'contain',rad:14});img('coated',{x:555,y:275,w:445,h:295},{fit:'contain',rad:14});label('炒锅 · 实拍',302,612,34);label('煎锅 · 实拍',777,612,34);credit('iron',978,665,{size:28});credit('coated',978,708,{size:28});});
    ctx.restore();
  };
  function section(x,y,w,coated=true){fillR({x,y:y+19,w,h:72},STEEL,9);line(x+10,y+69,x+w-10,y+69,IRON,3,.25);if(coated)fillR({x,y,w,h:19},COL.accent,4);else {line(x+3,y+3,x+w-3,y+3,IRON,6);fade(.3,()=>fillR({x,y:y-4,w,h:4},COL.sun,2));}}
  function dropOil(x,y,k=1){ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.beginPath();ctx.moveTo(0,-37);ctx.bezierCurveTo(-6,-19,-26,-1,-23,17);ctx.bezierCurveTo(-18,47,22,47,23,17);ctx.bezierCurveTo(25,-2,7,-20,0,-37);ctx.fillStyle=COL.sun;ctx.fill();ctx.strokeStyle=COL.ink;ctx.lineWidth=3;ctx.stroke();ctx.restore();}
  function flame(x,y,k=1){ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.beginPath();ctx.moveTo(-16,25);ctx.bezierCurveTo(-49,-4,-7,-28,-2,-62);ctx.bezierCurveTo(9,-42,10,-26,21,-14);ctx.bezierCurveTo(52,12,23,46,-16,25);ctx.fillStyle=COL.hot;ctx.fill();poly([[-8,24],[1,-18],[16,20]],COL.sun);ctx.restore();}
  function cloth(x,y,k=1,r=0){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(k,k);fillR({x:-71,y:-39,w:142,h:78},COL.blue,15);poly([[-71,-39],[20,-39],[-12,20],[-71,39]],mix(COL.blue,COL.panel,.43));line(-55,-21,47,-21,COL.panel,3);line(-55,20,47,20,COL.panel,3);ctx.restore();}
  function burner(x,y,k=1,heat=.3){ctx.save();ctx.translate(x,y);ctx.scale(k,k);fillR({x:-266,y:-58,w:532,h:220},STEEL,22);oval(0,0,213,85,IRON);for(let i=0;i<6;i++)flame(-145+i*58,-18,.36+heat*.22);oval(0,111,30,30,IRON);const a=-2.2+heat*2;line(0,111,Math.cos(a)*20,111+Math.sin(a)*20,SHINE,4);ctx.restore();}
  HERO.surfaces=S=>{
    const stage=S.cues.reduce((p,c,i)=>S.t>=c.t0?i:p,0),u=S.t-S.cues[stage].t0;
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();
    if(stage===0){
      label('先看接触食物的表面',540,321,43);pan(302,642,.61,-.2,'iron',{egg:1});pan(787,642,.61,.2,'coated',{egg:1});
      label('无涂层铁锅',320,1005,36);label('常见PTFE锅',750,1005,36,COL.accent);
      const zoom=S.W(0,'表面',.6);fade(zoom,()=>{section(110,1097,365,false);section(605,1097,365,true);line(140,792,140,1080,COL.ink,3,.4,[6,8]);line(937,792,937,1080,COL.accent,3,.5,[6,8]);label('表面放大示意',540,1265,32);});
    } else if(stage===1){
      label('涂层帮助减少黏附',540,320,45);burner(540,855,.95,.22);pan(522,625,.88,-.29,'coated',{egg:1,slide:E.io(S.W(1,'减少',1.1))*92});
      label('常见PTFE锅',330,1035,37,COL.accent);section(160,1138,760,true);label('PTFE涂层',540,1100,33,COL.accent);
      fade(S.W(1,'中小火',.35),()=>label('中小火 · 少油',540,1287,38));
      fade(S.W(1,'空烧',.3),()=>{ban(854,430,.8);label('不空烧过热',779,366,35,COL.hot);});
    } else if(stage===2){
      label('铁锅煎蛋，要配合条件',540,320,43);
      const heat=S.W(2,'火候',.65),oil=S.W(2,'用油',.65),care=S.W(2,'养护',.65),push=S.W(2,'顺不顺',.7);
      burner(540,864,.91,.2+heat*.25);pan(510,618,.86,-.27,'iron',{egg:1,slide:push*17});spatula(448+push*43,577+push*16,.82,.6);
      label('无现成PTFE涂层',340,992,34);
      // 同时说明三个条件，不把加油/擦一下画成必定不粘的单因果实验。
      [245,540,835].forEach((x,i)=>{
        pan(x,1122,.27,-.26,'iron');
        if(i===0){flame(x-73,1164,.45+heat*.22);ctx.save();ctx.translate(x+67,1166);ctx.rotate(-.7+heat*1.05);line(-17,0,17,0,COL.ink,8);ctx.restore();}
        if(i===1){fade(oil,()=>oval(x-8,1117,38*oil,21,COL.sun,.65));fade(1-oil,()=>dropOil(x-28,1053+oil*58,.4));}
        if(i===2){for(let j=0;j<3;j++)fade(1-care,()=>oval(x-22+j*16,1125,6,5,COL.dim,.7));cloth(x-42+care*83,1124-Math.sin(care*Math.PI)*12,.39,-.2);}
        label(['调火候','油接触锅面','用后养护'][i],x,1284,34);
      });
      label('条件共同配合 · 动作示意',540,1043,32); 
    } else {
      label('较高温快炒，通常用铁锅',540,320,41);burner(540,882,1,.7);const stir=S.W(3,'快炒',.7);
      pan(520,640,.92,-.26,'iron',{veg:1,time:u,motion:stir});spatula(536+Math.sin(u*2.3)*48*stir,610,.85,.55+Math.sin(u*2.3)*.15*stir);
      section(125,1122,380,false);section(605,1122,350,true);label('铁锅：无PTFE层',315,1070,32);label('PTFE涂层',780,1070,32,COL.accent);
      fade(S.W(3,'分解',.4),()=>{ban(785,1193,.72);label('别过热',785,1280,35,COL.hot);});label('有食物再快炒',315,1280,35);
    }
    ctx.restore();
  };
  HERO.choice=S=>{ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();
    label('快炒，还是少油煎蛋？',540,320,44);label('铁锅',300,413,38);label('常见PTFE锅',785,413,38,COL.accent);
    pan(302,660,.62,-.22,'iron',{veg:1,time:S.u,motion:.65});pan(785,660,.62,.22,'coated',{egg:1,slide:20+Math.sin(S.u*1.4)*15});
    label('愿意养锅',300,1035,37);label('图省心',780,1035,37);
    const wipe=S.W(0,'擦干',1.6);pan(300,1177,.18,-.3,'iron');
    for(let i=0;i<3;i++)fade(1-wipe,()=>oval(281+i*15,1177+(i%2)*8,3.5,5,COL.blue));
    if(wipe>0)cloth(267+wipe*66,1176+Math.sin(wipe*Math.PI)*11,.3,-.2);
    fade(S.W(0,'空烧',.4),()=>{flame(116,1135,.42);ban(118,1124,.57);});
    dropOil(781,1180,.7);label('擦干防锈',300,1290,35);label('中小火',781,1290,35);
    ctx.restore();};
  VIS.iron_use=(r,S,k)=>{const s=Math.min(r.w/570,r.h/420);ctx.save();ctx.translate(r.x+r.w/2,r.y+r.h/2);ctx.scale(s,s);
    const wipe=S.W(0,'擦干',1.6);pan(-25,-70,.52,-.4,'iron',{veg:0});
    if(wipe>0)cloth(-85+wipe*135,-73+Math.sin(wipe*Math.PI)*20,.58,-.25);else {vegetableMini(S.t);}
    fade(S.W(0,'空烧',.3),()=>{flame(200,65,.43);ban(203,51,.59);});label('用后擦干防锈',-5,178,32);ctx.restore();};
  function vegetableMini(t){ctx.save();ctx.translate(-32,-72);ctx.scale(.46,.46);vegetables(t,.5);ctx.restore();}
  VIS.coated_use=(r,S,k)=>{const s=Math.min(r.w/570,r.h/420);ctx.save();ctx.translate(r.x+r.w/2,r.y+r.h/2);ctx.scale(s,s);pan(-18,-70,.52,-.3,'coated',{egg:1,slide:35+Math.sin(S.t*1.2)*22});dropOil(197,39,.48);label('中小火 · 少油煎蛋',-5,178,31);ctx.restore();};
  HERO.cover=S=>{const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/640,b.h/760);posterBg('#D87936','#1D7D88',{x:cx,y:cy,rays:0});ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);const iron=S.side===0;
    pan(-18,-100,.91,iron?-.34:.34,iron?'iron':'coated',{egg:1,slide:0});ctx.restore();};
})();
