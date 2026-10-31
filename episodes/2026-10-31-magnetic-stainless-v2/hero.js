'use strict';
// 精细实物为Blender厚壁旋转体；以下是定性组织/表面示意，非晶胞、显微照片或检测结果。
(() => {
  const TAU=Math.PI*2;
  const label=(s,x,y,size=34,c=COL.ink)=>txt(s,x,y,{size,weight:700,color:c,align:'center',base:'middle'});
  const fade=(a,f)=>{if(a<=0)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  const disk=(x,y,k=1)=>{ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    ctx.fillStyle='rgba(25,38,45,.13)';ell(5,9,42,42);
    const g=ctx.createLinearGradient(-35,-35,35,35);g.addColorStop(0,'#F1F5F6');g.addColorStop(.45,'#A7B1B7');g.addColorStop(.8,'#D2DBDF');g.addColorStop(1,'#707D86');
    ctx.fillStyle=g;ell(0,0,39,39);
    const r=ctx.createRadialGradient(-12,-15,3,0,0,35);r.addColorStop(0,'#E55C49');r.addColorStop(.65,'#BC3A31');r.addColorStop(1,'#8D2928');ctx.fillStyle=r;ell(0,0,35,35);
    ctx.beginPath();ctx.arc(-1,-2,29,Math.PI*1.06,Math.PI*1.6);ctx.lineWidth=2;ctx.strokeStyle='rgba(255,220,210,.65)';ctx.stroke();ctx.restore();};
  function hand(x,y,k=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.lineJoin='round';
    // 伸直的食指、自然弯曲的其余手指、拇指根与手腕为一体轮廓；不是方块手掌。
    const g=ctx.createLinearGradient(0,0,180,270);g.addColorStop(0,'#F4C4A2');g.addColorStop(.65,'#DFA17A');g.addColorStop(1,'#C58A64');
    ctx.beginPath();ctx.moveTo(-12,8);ctx.bezierCurveTo(-22,-15,-4,-30,13,-13);ctx.bezierCurveTo(31,7,48,44,63,65);
    ctx.bezierCurveTo(77,67,80,52,94,60);ctx.bezierCurveTo(109,64,116,86,124,94);
    ctx.bezierCurveTo(137,79,155,92,162,113);ctx.bezierCurveTo(179,109,190,124,192,148);
    ctx.bezierCurveTo(201,168,199,194,183,216);ctx.lineTo(215,279);ctx.lineTo(129,322);ctx.lineTo(91,242);
    ctx.bezierCurveTo(62,222,49,209,42,187);ctx.bezierCurveTo(28,171,10,153,-5,133);ctx.bezierCurveTo(-17,115,-8,98,7,106);
    ctx.lineTo(57,146);ctx.bezierCurveTo(51,124,30,73,16,45);ctx.closePath();ctx.fillStyle=g;ctx.fill();
    ctx.strokeStyle='#B97D5B';ctx.lineWidth=2.2;ctx.stroke();
    // 指甲及关节只画必要细节，光从左上。
    ctx.save();ctx.translate(1,1);ctx.rotate(-.46);fillR({x:-6,y:-9,w:15,h:24},'#F7D5C1',6);ctx.restore();
    line(29,66,43,59,'#B97D5B',2,.6);line(42,89,53,83,'#B97D5B',2,.5);
    for(const [a,b,c,d] of [[80,95,101,113],[110,123,131,140],[144,145,162,158],[80,191,122,213]])line(a,b,c,d,'#B17A58',2,.55);
    ctx.beginPath();ctx.moveTo(129,322);ctx.lineTo(215,279);ctx.lineTo(298,450);ctx.lineTo(203,492);ctx.closePath();ctx.fillStyle=COL.accent;ctx.fill();
    line(132,322,216,282,mix(COL.panel,COL.accent,.2),12);ctx.restore();
  }
  function kitchen(){
    fillR({x:0,y:240,w:W,h:1100},mix(COL.accent,COL.bg,.47));
    fillR({x:0,y:700,w:W,h:640},mix(COL.sun,COL.bg,.63));line(0,700,W,700,COL.panel,7,.6);
  }
  HERO.moment=S=>{
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();
    const close=S.moment==='close';
    if(close){kitchen();render3d('basin_view',null,{x:5,y:505,w:1070,h:700});}
    else {
      render3d('basin_open',S);
      const p=anchor('basin_open','touch',S),away=E.io(clamp((S.u-1.35)/1.25));
      if(p&&!p.behind&&away<1)hand(p.x+away*330,p.y+away*430,.95);
      if(S.u>2.5&&S.u<6.0)fade(Math.min((S.u-2.5)/.25,(6-S.u)/.25),()=>{
        img('bowl',{x:100,y:261,w:432,h:288},{fit:'contain',rad:16});
        label('不锈钢盆 · 实拍',316,578,30);credit('bowl',982,1297,{size:27});
      });
    }
    ctx.restore();
  };

  // 在矩形内精确裁出的Voronoi组织区域。相邻边共线，不叠加成碎瓷片。
  const seeds=[];
  for(let r=0;r<4;r++)for(let c=0;c<8;c++)seeds.push({x:(c+.25+h1(r*33+c*7)*.5)/8,y:(r+.25+h1(r*12+c*17+3)*.5)/4,i:r*8+c});
  function clipPoly(poly,a,b,c){const out=[];for(let i=0;i<poly.length;i++){
    const p=poly[i],q=poly[(i+1)%poly.length],u=a*p[0]+b*p[1]-c,v=a*q[0]+b*q[1]-c;
    if(u<=1e-9)out.push(p);if((u<0)!==(v<0)){const t=u/(u-v);out.push([lerp(p[0],q[0],t),lerp(p[1],q[1],t)]);}
  }return out;}
  const cells=seeds.map(s=>{let p=[[0,0],[1,0],[1,1],[0,1]];for(const q of seeds){if(q===s)continue;p=clipPoly(p,2*(q.x-s.x),2*(q.y-s.y),q.x*q.x+q.y*q.y-s.x*s.x-s.y*s.y);}return p;});
  function organization(x,y,w,h,change=0){
    ctx.save();ctx.beginPath();rr({x,y,w,h},13);ctx.clip();
    cells.forEach((p,i)=>{
      const path=()=>{ctx.beginPath();p.forEach(([a,b],j)=>j?ctx.lineTo(x+a*w,y+b*h):ctx.moveTo(x+a*w,y+b*h));ctx.closePath();};
      path();ctx.fillStyle=mix(COL.panel,COL.blue,.10+h1(i*17)*.10);ctx.fill();
      // 小点仅标示原子及各区域的排列方向，不代表特定牌号的精确晶胞。
      ctx.save();path();ctx.clip();ctx.translate(x+seeds[i].x*w,y+seeds[i].y*h);ctx.rotate((h1(i*29)-.5)*1.2);
      const step=h>200?30:23,rr=h>200?5:3.8;
      const bound=Math.ceil(Math.max(...p.map(([a,b])=>Math.hypot((a-seeds[i].x)*w,(b-seeds[i].y)*h)))/step)*step;
      ctx.fillStyle=mix(COL.blue,COL.ink,.28);
      for(let yy=-bound;yy<=bound;yy+=step)for(let xx=-bound;xx<=bound;xx+=step)ell(xx,yy,rr,rr);
      ctx.restore();
      if(change>0&&i%3!==0){ctx.save();path();ctx.clip();const t=clamp(change*1.45-h1(i+20)*.35);
        ctx.beginPath();ctx.moveTo(x+seeds[i].x*w-w*.08,y+seeds[i].y*h+h*.17);ctx.lineTo(x+seeds[i].x*w+w*.12*t,y+seeds[i].y*h-h*.30*t);ctx.lineTo(x+seeds[i].x*w+w*.04+w*.13*t,y+seeds[i].y*h-h*.30*t);ctx.lineTo(x+seeds[i].x*w+w*.04,y+seeds[i].y*h+h*.17);ctx.closePath();ctx.fillStyle=mix(COL.panel,COL.hot,.70);ctx.fill();ctx.restore();}
      path();ctx.strokeStyle=mix(COL.blue,COL.ink,.38);ctx.lineWidth=1.6;ctx.stroke();
    });ctx.restore();strokeR({x,y,w,h},mix(COL.blue,COL.ink,.38),2,13);
  }
  function upper(color=COL.accent){
    render3d('basin_view',null,{x:95,y:339,w:890,h:496});
    ctx.beginPath();ctx.arc(656,655,25,0,TAU);ctx.strokeStyle=color;ctx.lineWidth=4;ctx.stroke();
    // 取样点在没有磁铁遮挡的右侧盆壁；折线绕到盆底以下才分叉。
    line(674,674,738,790,color,3,.65);line(738,790,160,832,color,3,.65);line(738,790,916,832,color,3,.65);
  }
  // 下方为接触关系的定性剖面，不是工程应变/模具设计仿真。
  // 圆角冲头刚性下行；板中心曲线从冲头外偏6（半板厚）得到；凹模由终态再外偏10得到。
  function pressSection(p){
    const travel=100*clamp(p),radius=111;
    const sheetY=x=>{
      const a=Math.max(0,Math.abs(x)-70);
      if(a>=radius)return 42;
      const v=travel-radius+Math.sqrt(radius*radius-a*a),r=Math.min(10,travel);
      const lift=r===0?Math.max(0,v):v>=r?v:v<=-r?0:(v+r)*(v+r)/(4*r);
      return 42+lift;
    };
    const center=[],top=[],bottom=[];
    for(let x=-310;x<=310;x+=.5){
      const y=sheetY(x),slope=(sheetY(x+.001)-sheetY(x-.001))/.002,n=Math.hypot(1,slope);
      center.push([x,y]);top.push([x+6*slope/n,y-6/n]);bottom.push([x-6*slope/n,y+6/n]);
    }
    const punch=[[-175,-175+travel],[175,-175+travel],[175,-69+travel]];
    for(let a=0;a<=90;a+=.5){const t=a*Math.PI/180;punch.push([70+105*Math.cos(t),-69+travel+105*Math.sin(t)]);}
    for(let a=90;a<=180;a+=.5){const t=a*Math.PI/180;punch.push([-70+105*Math.cos(t),-69+travel+105*Math.sin(t)]);}
    return {center,top,bottom,punch};
  }
  const finalPress=pressSection(1);
  const rawDie=finalPress.center.map(([x,y],i)=>{
    const b=finalPress.bottom[i];return [x+(b[0]-x)*10/6,y+(b[1]-y)*10/6];
  });
  // 凹肩处的外偏曲线可能回折，取空腔侧包络，不能把回折段误当模具表面。
  const dieTop=finalPress.center.map(([x])=>{
    let y=52;
    for(let i=1;i<rawDie.length;i++){
      const a=rawDie[i-1],b=rawDie[i];
      if(x>=Math.min(a[0],b[0])&&x<=Math.max(a[0],b[0])&&Math.abs(b[0]-a[0])>1e-9)
        y=Math.max(y,a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]));
    }
    return [x,y];
  });
  function stripDie(p){
    ctx.save();ctx.translate(540,931);ctx.scale(.9,.9);
    const q=pressSection(p),path=points=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();};
    const gy=ctx.createLinearGradient(-210,-140,220,183);gy.addColorStop(0,mix(COL.panel,COL.dim,.2));gy.addColorStop(1,mix(COL.dim,COL.ink,.2));
    path([[-330,52],...dieTop,[330,52],[330,183],[-330,183]]);ctx.fillStyle=gy;ctx.fill();
    path([...q.top,...q.bottom.slice().reverse()]);ctx.fillStyle=mix(COL.panel,COL.blue,.30);ctx.fill();
    ctx.beginPath();q.center.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=mix(COL.blue,COL.ink,.25);ctx.lineWidth=1.2;ctx.stroke();
    path(q.punch);ctx.fillStyle=gy;ctx.fill();
    line(-148,-157+100*p,148,-157+100*p,COL.panel,3,.65);
    ctx.restore();
  }
  HERO.inside=S=>{
    const stage=S.t>=S.cues[3].t0?3:S.t>=S.cues[2].t0?2:S.t>=S.cues[1].t0?1:0;
    label(stage===2?'某些不锈钢：冷加工后':stage===1?'不同组织，不同响应':'先看盆壁内部',540,304,38);
    upper();
    if(stage===0){
      organization(150,835,780,336,0);
      fade(S.W(0,'铁原子',.4),()=>label('点代表原子',540,1217,38));
      const p=(S.u*.24)%1;line(170+p*738,853,170+p*738,1153,COL.accent,3,.28);
    } else if(stage===1){
      organization(132,864,280,257,.9);organization(588,864,280,257,0);
      const a=E.io(S.W(1,'容易吸磁',.6)),b=E.in(S.W(1,'另一些',1.1));
      // 两块竖直样品侧边：左磁铁吸住不落，右磁铁沿外侧下滑并落到托面。
      line(420,1159,530,1159,COL.dim,5);line(876,1159,986,1159,COL.dim,5);
      disk(448,946-a*5,.91);disk(904+18*b,946+176*b,.91);
      label('吸住',275,1188,39,COL.accent);label('滑落',734,1188,39,COL.hot);
      label('本来易吸磁',275,1240,31);label('通常不明显',734,1240,31);
    } else if(stage===2){
      const p=E.io(S.W(2,'冲压',1.25)),q=S.W(2,'组织会改变',1.25);
      stripDie(p);
      organization(172,1128,735,145,q);
      fade(S.W(2,'磁性也会增强',.4),()=>{disk(929,1196,.71);});
    } else {
      organization(150,839,780,308,.85);disk(805,935,1.05);
      fade(S.W(3,'不能',.4),()=>label('吸磁 ≠ 真假检验',540,1204,43,COL.hot));
      fade(S.W(3,'食品接触安全',.4),()=>label('也不能判断食品接触安全',540,1259,31));
    }
    if(stage!==3)label(stage===0?'内部组织示意 · 非真实晶胞':'橙红区域：较易吸磁的组织',540,1300,32,COL.ink);
  };
  HERO.surface=S=>{
    const stage=S.t>=S.cues[1].t0?1:0,cr=S.W(0,'铬',.4),oxy=S.W(0,'氧',.8),film=S.W(0,'形成',1.3);
    label('再看同一盆壁的表面',540,304,38);upper(COL.accent2);
    // 平整的金属截面，膜和金属是相接的两层；内部与表面位置不混同。
    const x=156,y=961,w=768,h=210;
    const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,mix(COL.panel,COL.blue,.20));g.addColorStop(1,mix(COL.panel,COL.dim,.23));
    ctx.fillStyle=g;ctx.beginPath();rr({x,y,w,h},9);ctx.fill();
    for(let r=0;r<3;r++)for(let c=0;c<10;c++){
      const cx=x+36+c*77,cy=y+37+r*66,isCr=(r*10+c)%4===1;
      ctx.fillStyle=isCr?mix(COL.blue,COL.accent2,cr*.9):mix(COL.panel,COL.dim,.40);ell(cx,cy,12,12);
      if(isCr&&r===1)fade(cr,()=>{line(cx,cy-15,cx,cy-31,COL.ink,2);label('铬',cx,cy-43,28,COL.ink);});
    }
    fade(oxy*(1-film),()=>{
      for(let i=0;i<4;i++){const xx=258+i*175,yy=lerp(864,945,oxy);ctx.fillStyle=COL.blue;ell(xx-8,yy,10,10);ell(xx+8,yy,10,10);}
      label('氧',877,867,36,COL.ink);
    });
    if(film>0){fillR({x,y:y-13,w:w*film,h:14},COL.accent2,4);line(280,949,253,888,COL.accent2,3);
      label(stage===0?'富铬氧化膜':'钝化膜',316,861,35,COL.ink);}
    if(stage===1){
      const slow=S.W(1,'减缓腐蚀',.6),b=S.W(1,'不是',.5);
      for(let i=0;i<3;i++){
        const xx=470+i*126,ph=(S.u*.42+i*.3)%1;
        arrow(xx,863+ph*23,xx,912+ph*23,COL.hot,4,.35+.3*Math.sin(ph*Math.PI),11);
        line(xx,986,xx,986+28*slow,COL.hot,2,.22*slow);
      }
      fade(slow,()=>label('帮助减缓腐蚀',540,1224,38));fade(b,()=>label('耐蚀 ≠ 永不生锈',540,1282,32));
    } else {
      label('表面薄膜',342,1225,34,COL.accent2);label('内部组织',753,1225,34,COL.accent);label('≠',545,1222,45);
      label('位置与厚度均为放大示意',540,1285,31,COL.ink);
    }
  };
  HERO.cover=S=>{posterBg('#C34E30','#8C272E',{x:S.box.x+S.box.w/2,y:S.box.y+S.box.h/2,rays:0});render3d('cover',null,S.box);};
})();
