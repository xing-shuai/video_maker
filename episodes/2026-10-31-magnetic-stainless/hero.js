'use strict';
// 同一钢盆：内部组织影响磁响应，表面膜帮助耐蚀。只作定性示意，非产品检测。
// 多边形是组织区域符号，不是晶胞、原子磁矩或显微照片；无组织体积分数/磁力实测。
(() => {
  const TAU = Math.PI * 2, SKIN = '#D9A37D';
  const L = (s,x,y,size=36,c=COL.ink) => txt(s,x,y,{size,weight:800,color:c,align:'center',base:'middle'});
  const fade = (a,fn) => { if(a<=0) return; ctx.save();ctx.globalAlpha*=clamp(a);fn();ctx.restore(); };
  function ellipse(x,y,rx,ry,c,a=1){fade(a,()=>{ctx.fillStyle=c;ell(x,y,rx,ry);});}
  function bodyPath(){ctx.beginPath();ctx.moveTo(-365,-92);ctx.bezierCurveTo(-349,38,-294,178,-195,210);ctx.bezierCurveTo(-73,252,90,252,211,208);ctx.bezierCurveTo(303,166,350,28,365,-92);ctx.closePath();}
  function bowl(x,y,k=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    ellipse(10,254,285,30,COL.ink,.12);
    let g=ctx.createLinearGradient(-365,0,365,0);g.addColorStop(0,mix(COL.dim,COL.ink,.24));g.addColorStop(.22,mix(COL.panel,COL.dim,.18));g.addColorStop(.46,COL.panel);g.addColorStop(.64,mix(COL.panel,COL.dim,.35));g.addColorStop(.86,mix(COL.dim,COL.ink,.12));g.addColorStop(1,mix(COL.panel,COL.dim,.38));
    bodyPath();ctx.fillStyle=g;ctx.fill();
    ctx.save();bodyPath();ctx.clip();
    // 反射只在固定盆面内明暗移动，轮廓不形变。
    for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(-286+i*107,-78);ctx.quadraticCurveTo(-250+i*90,80,-210+i*79,229);ctx.strokeStyle=rgba(COL.panel,.25);ctx.lineWidth=5;ctx.stroke();}
    ctx.restore();
    ellipse(0,-95,371,126,mix(COL.dim,COL.ink,.35));
    ellipse(0,-101,355,111,COL.panel);
    const gi=ctx.createLinearGradient(0,-210,0,17);gi.addColorStop(0,mix(COL.dim,COL.ink,.31));gi.addColorStop(.6,mix(COL.panel,COL.dim,.46));gi.addColorStop(1,COL.panel);
    ctx.fillStyle=gi;ell(0,-100,335,96);
    ctx.save();ctx.beginPath();ctx.ellipse(0,-100,335,96,0,0,TAU);ctx.clip();
    ctx.beginPath();ctx.ellipse(0,-108,310,78,0,Math.PI*.06,Math.PI*.94);ctx.strokeStyle=rgba(COL.panel,.72);ctx.lineWidth=4;ctx.stroke();ctx.restore();
    ctx.beginPath();ctx.ellipse(0,-96,366,121,0,0,Math.PI);ctx.strokeStyle=mix(COL.panel,COL.dim,.12);ctx.lineWidth=9;ctx.stroke();
    ctx.beginPath();ctx.ellipse(4,212,209,31,0,0,Math.PI);ctx.strokeStyle=rgba(COL.dim,.5);ctx.lineWidth=4;ctx.stroke();ctx.restore();
  }
  // 马蹄形永久磁铁：两个极端朝盆壁，手移开后仍留在同一位置。
  function magnet(x,y,k=1,a=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(k,k);
    ctx.lineCap='butt';ctx.beginPath();ctx.moveTo(-48,55);ctx.lineTo(-48,-12);ctx.arc(0,-12,48,Math.PI,TAU);ctx.lineTo(48,55);ctx.strokeStyle=COL.hot;ctx.lineWidth=38;ctx.stroke();
    fillR({x:-67,y:32,w:38,h:33},mix(COL.panel,COL.dim,.2),3);fillR({x:29,y:32,w:38,h:33},mix(COL.panel,COL.dim,.2),3);
    ctx.beginPath();ctx.arc(0,-12,47,Math.PI*1.12,Math.PI*1.8);ctx.strokeStyle=rgba(COL.panel,.58);ctx.lineWidth=5;ctx.stroke();
    ctx.restore();
  }
  function grasp(x,y,k=1,rot=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(k,k);
    fillR({x:-45,y:150,w:109,h:400},COL.accent,22);fillR({x:-50,y:49,w:111,h:164},SKIN,38);
    // 弯曲的食指与拇指保持固定几何，只整体移走。
    fillR({x:-77,y:16,w:125,h:45},SKIN,22);fillR({x:-81,y:45,w:79,h:42},SKIN,20);
    line(-25,105,36,117,mix(SKIN,COL.ink,.28),3,.75);line(-22,137,34,147,mix(SKIN,COL.ink,.28),3,.75);
    fillR({x:-46,y:202,w:103,h:22},COL.panel,5);ctx.restore();
  }
  function kitchen(){
    fillR({x:0,y:240,w:W,h:1100},mix(COL.accent,COL.bg,.28));
    for(let i=0;i<5;i++)line(i*270,240,i*270,650,COL.panel,4,.28);
    line(0,443,W,443,COL.panel,4,.28);
    fillR({x:0,y:654,w:W,h:686},mix(COL.sun,COL.bg,.58));line(0,654,W,654,COL.dim,5,.4);
    line(0,1265,W,1265,COL.dim,4,.16);
  }
  HERO.moment = S => {
    const close=S.moment==='close',u=S.u,reach=close?1:E.io(clamp((u-.05)/1.12)),away=close?1:E.io(clamp((u-1.25)/2.25));
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();kitchen();
    bowl(494,862,1.12);
    const mx=lerp(990,731,reach),my=lerp(1150,946,reach);
    magnet(mx,my,1.04,-.13);
    if(!close) grasp(mx+23+away*269,my-1+away*365,1.03,-.10+away*.18);
    // 素材只识别钢盆，不冒充照片已经做过磁性实验。
    if(!close&&u>=2.0&&u<5.9)fade(Math.min((u-2)/.3,(5.9-u)/.3),()=>{
      img('bowl',{x:113,y:252,w:450,h:300},{fit:'contain',rad:12});
      L('不锈钢盆 · 实拍',338,579,31);
      const a=G.art;G.art=false;credit('bowl',981,1310,{size:28});G.art=a;
    });
    ctx.restore();
  };
  function pointer(){
    ctx.beginPath();ctx.arc(560,622,36,0,TAU);ctx.strokeStyle=COL.accent;ctx.lineWidth=5;ctx.stroke();
    line(537,649,266,806,COL.accent,4,.7);line(588,648,801,803,COL.accent,4,.7);
  }
  function swatch(x,y,w,h,changed=0){
    // 组织区域形状的示意；边界固定，不把材料抖动/扭曲。
    ctx.save();ctx.beginPath();rr({x,y,w,h},15);ctx.clip();fillR({x,y,w,h},mix(COL.panel,COL.blue,.14));
    for(let r=0;r<3;r++)for(let c=0;c<5;c++){
      const px=x+c*w/5,py=y+r*h/3,ww=w/5,hh=h/3;
      ctx.beginPath();ctx.moveTo(px-9,py+hh*.13);ctx.lineTo(px+ww*.55,py-5);ctx.lineTo(px+ww+7,py+hh*.31);ctx.lineTo(px+ww*.75,py+hh+6);ctx.lineTo(px+ww*.05,py+hh*.81);ctx.closePath();
      const p=(r+c)%3===0?0:clamp(changed*1.6-((r*5+c)%7)*.12);
      ctx.fillStyle=p>0?mix(COL.panel,COL.hot,.22+p*.40):mix(COL.panel,COL.blue,.18+((r+c)%3)*.07);ctx.fill();
    }
    ctx.restore();
  }
  function sample(x,y,w,h,kind,t,fall=0){
    swatch(x,y,w,h,kind==='easy'?.86:0);
    magnet(x-33,y+h*.32+fall,0.51,-Math.PI/2);
    if(kind==='easy'){
      for(let i=0;i<3;i++){const ph=(t*.55+i/3)%1;line(x-69-ph*15,y+h*.32-53,x-59-ph*15,y+h*.32-42,COL.hot,4,Math.sin(ph*Math.PI)*.7);}
    }
  }
  HERO.inside = S => {
    const stage=S.t>=S.cues[3].t0?3:S.t>=S.cues[2].t0?2:S.t>=S.cues[1].t0?1:0;
    L(stage<2?'同一盆壁，钻进去看':'组织改变，磁响应也可能变',540,313,40);
    bowl(490,538,.79);magnet(661,610,.68,-.13);pointer();
    if(stage===0){
      const z=S.W(0,'内部组织',.8);
      swatch(181,826,718,358,0);
      // 磁铁检验不直接“数铁”：同时给出同盆轮廓和放大关系。
      if(S.W(0,'怎样排列',.7)>.02)L('内部组织',540,1234,43,COL.ink);
      const p=(S.u*.35)%1;line(206+p*650,846,206+p*650,1162,COL.accent,4,.17+.15*z);
    } else if(stage===1){
      const k=S.W(1,'另一些',.8),fall=E.in(S.W(1,'并不明显',1.15))*126;
      L('不同不锈钢',540,780,32,COL.dim);
      sample(140,927,360,200,'easy',S.t,0);
      fade(k,()=>sample(579,927,360,200,'weak',S.t,fall));
      L('本来易吸磁',320,1187,36,COL.ink);
      if(k>.02)L('通常不明显',760,1187,36,COL.ink);
    } else if(stage===2){
      const press=S.W(2,'冲压',.65),change=S.W(2,'组织会改变',1.8),strong=S.W(2,'磁性也会增强',.7);
      L('某些原本吸磁不明显的钢',540,781,31);
      // 上下模具做刚体冲压动作；组织变化不表示精确应变或结晶学。
      fillR({x:191,y:856-56*(1-press),w:698,h:58},COL.dim,14);
      swatch(191,914,698,219,change);
      fillR({x:191,y:1133,w:698,h:59},COL.dim,13);
      if(press>0&&press<1)arrow(542,744,542,814,COL.accent,6,1,18);
      if(strong>.02){magnet(936,1028,.72,Math.PI/2);L('磁响应增强',540,1241,39,COL.ink);}
    } else {
      swatch(181,824,718,284,1);
      // 边界是同一磁铁的检验范围，不画任何验真/合格章。
      fade(S.W(3,'不能',.4),()=>{L('吸磁 ≠ 真假检验',540,1176,42,COL.hot);});
      if(S.W(3,'食品接触安全',.4)>.02)L('也不是安全检测',540,1237,32,COL.ink);
    }
    L(stage===0?'色块：组织区域 · 示意':'红区：较易吸磁的组织 · 示意',540,1300,30,COL.ink);
  };
  HERO.surface = S => {
    const stage=S.t>=S.cues[1].t0?1:0,film=S.W(0,'形成',1.3),cr=S.W(0,'铬',.5),oxy=S.W(0,'氧',.7);
    L('吸磁看内部，耐蚀看表面',540,314,40);
    bowl(490,533,.80);magnet(663,608,.69,-.13);
    // 同一盆壁的表面引线。磁铁始终不离开盆，表面膜不是磁屏蔽罩。
    ctx.beginPath();ctx.arc(563,624,32,0,TAU);ctx.strokeStyle=COL.accent2;ctx.lineWidth=5;ctx.stroke();
    line(540,646,173,841,COL.accent2,4,.7);line(590,644,895,841,COL.accent2,4,.7);
    L('盆壁表面放大',540,774,32,COL.dim);
    fillR({x:159,y:914,w:762,h:270},mix(COL.panel,COL.dim,.21),14);
    for(let i=0;i<12;i++){
      const x=203+(i%6)*126,y=982+Math.floor(i/6)*123;
      fade(cr,()=>{fillR({x:x-22,y:y-19,w:45,h:38},COL.accent2,7);});
    }
    fade(cr,()=>L('铬',104,1054,33,COL.accent2));
    // “氧”是反应物标记，不是实际分子几何/运动速度模型。
    fade(oxy*(1-film*.7),()=>{
      for(let i=0;i<4;i++){const p=clamp(oxy*1.2-i*.08),x=274+i*175;ellipse(x,lerp(804,899,p),16,16,COL.blue);}
    });
    if(oxy>.02)L('氧',957,844,36,COL.ink);
    if(film>0){
      fillR({x:159,y:895,w:762*film,h:20},COL.accent2,5);
      if(film>.25){line(259,902,226,845,COL.ink,4);L(stage===0?'富铬氧化膜':'钝化膜',278,813,36,COL.ink);}
    }
    // 定性箭头在膜处变细变淡而非完全消失，不表示所有介质均被隔绝。
    if(stage===1){
      const slow=S.W(1,'减缓腐蚀',1.0),bound=S.W(1,'不是',.4);
      for(let i=0;i<3;i++){
        const x=390+i*154,p=(S.u*.37+i*.3)%1;
        arrow(x,811+p*41,x,850+p*41,COL.hot,5,.30+.35*Math.sin(p*Math.PI),14);
        line(x,920,x,920+slow*33,COL.hot,2,.22*slow);
      }
      if(slow>.02)L('帮助减缓腐蚀',540,1234,40,COL.ink);
      if(bound>.02)L('耐蚀 ≠ 永不生锈',540,1289,33,COL.ink);
    } else {
      L('内部组织',338,1240,34,COL.accent);L('表面薄膜',748,1240,34,COL.accent2);L('≠',543,1238,50,COL.ink);
      L('膜厚与反应过程均为示意',540,1298,26,COL.dim);
    }
  };
  HERO.cover = S => {
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/890,b.h/780);
    posterBg('#DC512F','#A72D30',{x:cx,y:cy,rays:0});
    ctx.save();ctx.translate(cx,cy+7);ctx.scale(k,k);ctx.rotate(-.055);
    bowl(-23,-44,1.16);magnet(227,73,1.45,-.15);
    // 同一只手正在放开磁铁；不靠问号和认证章替正文补题。
    grasp(283,123,.84,-.23);ctx.restore();
  };
})();
