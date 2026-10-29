'use strict';
// 七个等距位置的简化数学模型。衣着完整的人物、无身体细节；几何与数量由配置直接推导。
(() => {
  const XS = Array.from({length:7}, (_,i) => 156+i*128), TAU=Math.PI*2;
  const A=[0,3,6], B=[0,2,4,6];
  const label=(s,x,y,size=36,color=COL.ink)=>txt(s,x,y,{size,weight:800,color,align:'center',base:'middle'});
  const fade=(a,fn)=>{if(a<=.001)return;ctx.save();ctx.globalAlpha*=clamp(a);fn();ctx.restore();};
  function circle(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=c;ctx.fill();}
  function urinal(x,y,k=1,hot=0){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    // 完整壁挂瓷体、上方冲水管/感应器、内凹盆口、排水孔、釉面高光和墙上投影。
    fillR({x:-43,y:7,w:95,h:151},COL.ink,32,.10);
    line(0,-43,0,10,mix(COL.dim,COL.panel,.4),13);
    line(-3,-42,-3,9,COL.panel,4);
    fillR({x:-17,y:-37,w:34,h:30},COL.dim,6);
    fillR({x:-11,y:-31,w:22,h:15},COL.ink,4);
    circle(4,-25,2.5,COL.accent2);
    ctx.beginPath();ctx.moveTo(-36,0);ctx.quadraticCurveTo(0,-11,36,0);ctx.lineTo(43,63);ctx.bezierCurveTo(46,109,28,147,0,149);ctx.bezierCurveTo(-28,147,-46,109,-43,63);ctx.closePath();
    const g=ctx.createLinearGradient(-43,0,43,0);g.addColorStop(0,mix(COL.panel,COL.dim,.20));g.addColorStop(.25,mix(COL.panel,COL.on,.72));g.addColorStop(.67,COL.panel);g.addColorStop(1,mix(COL.panel,COL.dim,.22));ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=mix(COL.ink,COL.panel,.65);ctx.lineWidth=2.5;ctx.stroke();
    ctx.beginPath();ctx.moveTo(-24,19);ctx.quadraticCurveTo(0,10,24,19);ctx.lineTo(30,68);ctx.bezierCurveTo(30,99,17,123,0,124);ctx.bezierCurveTo(-17,123,-30,99,-30,68);ctx.closePath();ctx.fillStyle=mix(COL.panel,COL.blue,.18);ctx.fill();
    ctx.beginPath();ctx.moveTo(-24,22);ctx.quadraticCurveTo(-29,80,-18,99);ctx.strokeStyle=mix(COL.panel,COL.on,.9);ctx.lineWidth=5;ctx.lineCap='round';ctx.stroke();
    ctx.fillStyle=mix(COL.blue,COL.panel,.68);ell(0,111,16,7);
    ctx.fillStyle=COL.dim;ell(0,113,9,4);for(let i=-1;i<=1;i++)line(i*4,110,i*4,115,COL.panel,1.5);
    if(hot>0){ctx.strokeStyle=rgba(COL.sun,.95*hot);ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,73,54,91,0,0,TAU);ctx.stroke();}
    ctx.restore();
  }
  function person(x,y,k=1,color=COL.accent,a=1){
    fade(a,()=>{ctx.save();ctx.translate(x,y);ctx.scale(k,k);
      ctx.fillStyle=rgba(COL.ink,.13);ell(0,131,46,12);
      // 从后方看的完整着衣人物，双脚指向墙面；不画面部或生理动作。
      fillR({x:-31,y:54,w:25,h:70},COL.ink,9);fillR({x:6,y:54,w:25,h:70},COL.ink,9);
      fillR({x:-35,y:115,w:31,h:16},COL.dim,7);fillR({x:4,y:115,w:31,h:16},COL.dim,7);
      fillR({x:-43,y:-5,w:20,h:80},mix(color,COL.ink,.12),10);fillR({x:23,y:-5,w:20,h:80},mix(color,COL.ink,.12),10);
      fillR({x:-28,y:-15,w:56,h:83},color,15);
      line(-21,54,21,54,mix(color,COL.ink,.3),2);
      circle(0,-40,26,mix(COL.panel,COL.sun,.23));
      ctx.beginPath();ctx.arc(0,-44,26,Math.PI*.95,Math.PI*2.05);ctx.lineTo(25,-39);ctx.quadraticCurveTo(0,-56,-25,-39);ctx.closePath();ctx.fillStyle=COL.ink;ctx.fill();
      line(-21,-11,21,-11,mix(color,COL.panel,.5),3);
      ctx.restore();});
  }
  function tiles(y=240,h=500){
    fillR({x:74,y,w:932,h},mix(COL.bg,COL.blue,.085),22);
    for(let j=1;j<4;j++)line(75,y+j*h/4,1005,y+j*h/4,COL.blue,2,.10);
    for(let i=0;i<7;i++)line(92+i*145,y,92+i*145,y+h,COL.blue,2,.10);
    line(76,y+h,1004,y+h,COL.dim,6,.25);
  }
  function floor(y=740){
    fillR({x:0,y,w:W,h:1340-y},mix(COL.bg,COL.accent,.13));
    for(let i=0;i<5;i++)line(0,y+110+i*135,W,y+110+i*135,COL.dim,2,.14);
    for(let i=0;i<7;i++)line(140+i*133,y,40+i*167,1340,COL.dim,2,.12);
  }
  function shoes(y,k=1){
    ctx.save();ctx.translate(540,y);ctx.scale(k,k);
    for(const s of [-1,1]){ctx.save();ctx.translate(s*92,0);ctx.rotate(s*.09);
      fillR({x:-49,y:10,w:98,h:190},COL.ink,15);
      fillR({x:-53,y:-77,w:106,h:184},COL.dim,43);
      fillR({x:-44,y:-69,w:88,h:157},COL.panel,37);
      line(-37,67,37,67,COL.ink,4);for(let i=0;i<4;i++)line(-28,-9+i*16,28,-9+i*16,COL.ink,4);
      ctx.restore();}
    ctx.restore();
  }
  function room(u,close=false){
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();
    tiles(240,440);floor(680);
    for(const x of XS)urinal(x,478,1.02);
    person(XS[0],741,.96);person(XS[6],741,.96);
    // 前两秒跨帧可见：中间人持续向墙面走近，你的脚步随后停在入口。
    const settle=close?1:E.io(clamp((u-.55)/2.15));
    person(XS[3],lerp(1125,741,settle),.96,COL.accent,clamp(u*3));
    const step=close?1:E.io(clamp((u-.85)/2.05));shoes(lerp(1455,1230,step),.92);
    ctx.restore();
  }
  HERO.moment=S=>room(S.u,S.moment==='close');
  const countText=(n,word,x,y,c=COL.accent)=>{label(String(n),x-35,y,90,c);label(word,x+43,y+14,32,COL.ink);};
  function ruler(x0,x1,y,color,k=1){
    if(k<=0)return;const e=lerp(x0,x1,E.out(k));
    line(x0,y,e,y,color,5);line(x0,y-12,x0,y+12,color,4);line(e,y-12,e,y+12,color,4);
  }
  function baseRow(y=500,k=1,numbers=true){
    tiles(y-80,230*k);
    XS.forEach((x,i)=>{if(numbers)label(String(i+1),x,y-65,32,COL.dim);urinal(x,y,k);});
  }
  function adjacency(y,occ,alpha=1){
    XS.forEach((x,i)=>{if(occ.includes(i))return;const nearest=occ.filter(j=>Math.abs(i-j)===1);if(!nearest.length)return;
      fade(alpha,()=>{
        strokeR({x:x-53,y:y-9,w:106,h:171},COL.sun,3,22);
        for(const j of nearest){const yy=y+425;line(x,yy,XS[j],yy,COL.sun,5,.9);circle((x+XS[j])/2,yy,5,COL.sun);}
      });
    });
  }
  HERO.choose=S=>{
    const stage=S.t>=S.cues[3].t0?3:S.t>=S.cues[2].t0?2:S.t>=S.cues[1].t0?1:0;
    label(stage===3?'空着，却都紧挨着人':stage===2?'第三个人选中间':'同一排：7个等距位置',540,320,42);
    baseRow(505,1.02);
    const a=stage>=1?S.W(1,'最左边',.65):0;
    // 从“第二个人”开始走向右端，不等整句末尾才突然出现。
    const b=stage>=1?S.W(1,'第二个人',1.5):0;
    const c=stage>=2?S.W(2,'中间',.75):0;
    person(XS[0],lerp(1000,752,E.out(a)),.96,COL.accent,clamp(a*3));
    person(XS[6],lerp(1000,752,E.out(b)),.96,COL.accent,clamp(b*3));
    person(XS[3],lerp(1000,752,E.out(c)),.96,COL.accent,clamp(c*3));
    if(stage===0){
      // 规则的图示：同样人物从相邻移到分开，不对“真实礼仪”下结论。
      const sep=E.io(S.W(0,'尽量站得远',1.1));
      person(420-sep*100,1100,.64,COL.dim);person(530+sep*200,1100,.64);
      ruler(420-sep*100,530+sep*200,1255,COL.accent,.4+.6*sep);
      label('暂不离开 · 不相邻',540,967,37);
      const q=(S.u*.19)%1;circle(156+768*q,710,7,COL.accent);
    }else if(stage===1){
      ruler(XS[0],XS[6],970,COL.accent,S.W(1,'离他最远',1.3));
      label('离第1个人最远',540,1058,39);
      countText(b>.8?2:1,'人',540,1189);
    }else if(stage===2){
      const r=S.W(2,'离两边',.9);ruler(XS[0],XS[3],972,COL.accent,r);ruler(XS[3],XS[6],972,COL.accent,r);
      label('左右最近的人，一样远',540,1052,38);
      countText(c>.8?3:2,'人',540,1189);
    }else{
      const h=S.W(3,'四个',.8);adjacency(505,A,h);
      fade(h,()=>{label('4个空位',540,1022,45,COL.ink);
        for(const i of [1,2,4,5]){const q=(S.u*.28+i*.1)%1;circle(XS[i],1102,12+3*Math.sin(q*Math.PI),COL.sun);}
      });
      fade(S.W(3,'没有不挨人的空位',.45),()=>{label('不挨人的空位',450,1220,39);label('0',743,1214,96,COL.accent);});
    }
  };
  function comparisonRow(y,occ,k=.70,alpha=1){
    fade(alpha,()=>{baseRow(y,k);for(const i of occ)person(XS[i],y+198,k,COL.accent);});
  }
  function reality(S){
    label('现实不只一种选法',540,320,43);baseRow(505,1.02);
    const partition=S.W(2,'隔板',.65);
    for(let i=0;i<6;i++)fade(partition,()=>{
      const x=(XS[i]+XS[i+1])/2;
      fillR({x:x-6,y:490,w:12,h:285},mix(COL.accent,COL.panel,.5),5);
      line(x+7,492,x+7,774,COL.dim,2,.5);
    });
    person(XS[0],752,.96);person(XS[3],752,.96);
    const leave=S.W(2,'有人离开',1.4);person(XS[6],752+leave*350,.96,COL.accent,1-leave);
    const arrive=S.W(2,'不是人人',1.2);person(XS[1],1000-arrive*248,.96,COL.accent2,arrive);
    label('有隔板 · 有人来去',540,1050,40);
    label('不代表人人的真实选择',540,1205,36,COL.dim);
  }
  HERO.compare=S=>{
    const stage=S.t>=S.cues[2].t0?2:S.t>=S.cues[1].t0?1:0;
    if(stage===2){reality(S);return;}
    label('原来的排法',305,323,40);countText(3,'人',811,321);
    comparisonRow(452,A);
    label('让所有人重新排',360,833,40);
    const starts=['第一','第三','第五','第七个'];
    baseRow(952,.70);
    let n=0;
    B.forEach((i,j)=>{const a=S.W(0,starts[j],.55);if(a>.8)n++;person(XS[i],lerp(1275,1150,E.out(a)),.70,j===2?COL.accent2:COL.accent,clamp(a*3));});
    const ready=S.W(0,'四个人',.5);
    fade(ready,()=>countText(4,'人',820,831,COL.accent2));
    if(stage===1){
      fade(S.W(1,'不一定',.4),()=>{ruler(156,398,774,COL.dim,1);ruler(682,924,774,COL.dim,1);label('同样7个位置',540,774,31,COL.dim);});
      fade(S.W(1,'后来的人',.4),()=>{circle(XS[4],1099,55,rgba(COL.accent2,.14));});
    }
    // 单个位置下的空隙仍真实可数，比较结果停留在每句gap中。
    fade(ready,()=>{for(const i of [1,3,5])circle(XS[i],1269,8,COL.dim);});
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/960,b.h/640);
    posterBg('#226893','#15445F',{x:cx,y:cy,rays:0});
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);ctx.translate(-540,-785);
    tiles(470,250);floor(720);
    for(const x of XS)urinal(x,558,1.06);
    for(const i of A)person(XS[i],797,1.04,i===3?COL.accent2:COL.accent);
    shoes(1098,.75);
    ctx.restore();
  };
})();
