'use strict';
// 同一海绵：擦洗带入 → 孔内残留 → 存活繁殖 → 擦拭转移。
// 黑笔画结构与菌，蓝笔只画水，红笔只画风险；数量与尺寸均为定性示意。
(() => {
  const label=(s,x,y,size=35,c=COL.ink)=>txt(s,x,y,{size,weight:800,color:c,align:'center',base:'middle'});
  const fade=(a,f)=>{if(a<=0)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  const circle=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
  function oval(x,y,rx,ry,c){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();}
  function strokePath(points,c=COL.ink,lw=4){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();}
  function drop(x,y,k=1){ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.beginPath();ctx.moveTo(0,-24);ctx.bezierCurveTo(-10,-6,-23,9,-15,21);ctx.bezierCurveTo(-6,36,17,28,18,13);ctx.bezierCurveTo(19,2,5,-13,0,-24);ctx.closePath();ctx.fillStyle=COL.blue;ctx.fill();ctx.restore();}
  function crumb(x,y,k=1){ctx.save();ctx.translate(x,y);ctx.rotate(.25);ctx.beginPath();ctx.moveTo(-13,-9);ctx.lineTo(6,-13);ctx.lineTo(17,0);ctx.lineTo(6,12);ctx.lineTo(-14,7);ctx.closePath();ctx.fillStyle=COL.sun;ctx.fill();ctx.restore();}
  function bug(x,y,k=1,a=0,c=COL.ink){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(k,k);fillR({x:-18,y:-9,w:36,h:18},c,9);line(-7,-3,7,-3,COL.bg,2,.75);for(const sx of [-1,1]){line(-10,sx*8,-14,sx*15,c,2.5);line(8,sx*8,12,sx*15,c,2.5);}ctx.restore();}
  function sponge(x,y,k=1,a=0,wet=false){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(k,k);
    // 两层洗碗海绵：直边、固定圆角，不用挤压形变。
    fillR({x:-190,y:-102,w:380,h:204},COL.sun,27);
    fillR({x:-190,y:-102,w:380,h:48},COL.ink,23);
    line(-178,-53,178,-53,COL.ink,4);
    for(let i=0;i<23;i++){const xx=-165+h1(i*3.3)*330,yy=-27+h1(i*7.1)*105;ctx.beginPath();ctx.ellipse(xx,yy,5+h1(i*11)*6,4+h1(i*13)*5,0,0,Math.PI*2);ctx.strokeStyle=COL.ink;ctx.lineWidth=2.4;ctx.stroke();}
    if(wet)for(let i=0;i<3;i++)drop(-94+i*89,99+h1(i+1)*17,.34);
    ctx.restore();
  }
  function plate(x,y,r=176,dirty=0){
    oval(x+7,y+22,r,r*.48,rgba(COL.ink,.10));oval(x,y,r,r*.66,COL.panel);
    ctx.beginPath();ctx.ellipse(x,y,r*.82,r*.51,0,0,Math.PI*2);ctx.strokeStyle=COL.ink;ctx.lineWidth=4;ctx.stroke();
    fade(dirty,()=>{for(let i=0;i<6;i++)crumb(x+(h1(i*7)-.5)*r,y+(h1(i*13)-.5)*r*.6,.7);});
  }
  function hand(x,y,k=1){ctx.save();ctx.translate(x,y);ctx.scale(k,k);fillR({x:-53,y:133,w:115,h:351},COL.blue,22);fillR({x:-45,y:74,w:96,h:93},COL.panel,28);fillR({x:-57,y:-26,w:120,h:157},COL.panel,42);for(let i=0;i<3;i++)fillR({x:-55+i*38,y:-50,w:35,h:100},COL.panel,15);line(-12,10,-8,47,COL.ink,3);fillR({x:-58,y:143,w:123,h:35},COL.blue,8);line(-48,153,54,153,COL.ink,3);ctx.restore();}
  function gripThumb(x,y,k=1){ctx.save();ctx.translate(x,y);ctx.rotate(-.23);ctx.scale(k,k);fillR({x:-62,y:-21,w:114,h:47},COL.panel,22);line(-24,-7,-22,13,COL.ink,2.6);ctx.beginPath();ctx.arc(31,0,10,-1.3,1.3);ctx.strokeStyle=COL.ink;ctx.lineWidth=2.5;ctx.stroke();ctx.restore();}
  function faucet(x,y,k=1){ctx.save();ctx.translate(x,y);ctx.scale(k,k);strokePath([[0,170],[0,0],[100,0],[100,55]],COL.ink,22);strokePath([[0,164],[0,7],[94,7],[94,48]],COL.panel,9);fillR({x:75,y:43,w:49,h:22},COL.ink,5);strokePath([[-16,98],[36,98],[36,75]],COL.ink,9);ctx.restore();}
  function kitchen(){
    fillR({x:0,y:240,w:W,h:1100},mix(COL.blue,COL.bg,.81));
    for(let i=0;i<5;i++)line(0,300+i*157,W,300+i*157,COL.panel,3,.75);
    fillR({x:0,y:970,w:W,h:370},COL.sun,0,.18);line(0,970,W,970,COL.ink,5,.75);
    fillR({x:71,y:1015,w:710,h:240},COL.panel,50);strokeR({x:71,y:1015,w:710,h:240},COL.ink,4,50);
    ctx.beginPath();ctx.ellipse(427,1132,55,21,0,0,Math.PI*2);ctx.strokeStyle=COL.ink;ctx.lineWidth=4;ctx.stroke();
  }
  function toilet(x,y,k=1){ctx.save();ctx.translate(x,y);ctx.scale(k,k);fillR({x:-126,y:-173,w:252,h:87},COL.panel,25);strokeR({x:-126,y:-173,w:252,h:87},COL.ink,4,25);ctx.beginPath();ctx.ellipse(0,0,147,118,0,0,Math.PI*2);ctx.ellipse(0,0,89,66,0,0,Math.PI*2,true);ctx.fillStyle=COL.panel;ctx.fill('evenodd');ctx.strokeStyle=COL.ink;ctx.lineWidth=5;ctx.stroke();ctx.restore();}
  function swab(x,y,a=0){ctx.save();ctx.translate(x,y);ctx.rotate(a);line(-90,0,80,0,COL.ink,6);fillR({x:64,y:-15,w:58,h:30},COL.panel,15);ctx.restore();}
  function sampling(S){
    const p=S.W(1,'同样大小',.7),m=S.W(1,'同一种方法',.6),u=S.u;
    label('菌数要在同一口径下比较',540,300,38);
    sponge(300,618,1.06,0,false);toilet(785,600,.92);
    label('海绵',300,817);label('马桶圈',785,817);
    fade(p,()=>{for(const x of [300,785]){strokeR({x:x-63,y:550,w:126,h:126},COL.hot,6,3);swab(x-70+Math.sin(u*1.8)*28,595,-.36);}});
    fade(p,()=>label('同样大小的取样区域',540,954,40,COL.hot));
    fade(m,()=>{for(const x of [300,785]){ctx.beginPath();ctx.ellipse(x,1137,115,35,0,0,Math.PI*2);ctx.strokeStyle=COL.ink;ctx.lineWidth=4;ctx.stroke();ctx.beginPath();ctx.ellipse(x,1150,115,35,0,0,Math.PI*2);ctx.stroke();line(x-115,1137,x-115,1150,COL.ink,4);line(x+115,1137,x+115,1150,COL.ink,4);}label('同一种检测方法',540,1260,39);});
  }
  HERO.moment=S=>{
    const close=S.moment==='close',u=S.u;
    const compare=!close&&S.cues.length>1?S.B(1,.65):0;
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();
    fade(1-compare,()=>{
      kitchen();const lift=close?1:E.io(clamp((u-.38)/1.8)),wipe=close?1:clamp(u/1.6);
      plate(280,915,210,1-wipe);faucet(85,629,.76);
      const sx=lerp(325,708,lift),sy=lerp(900,806,lift);
      hand(sx+116,sy+84,.96);sponge(sx,sy,1.37,-.12+.12*lift,true);gripThumb(sx+139,sy+112,.96);
      for(let i=0;i<4;i++){const ph=(u*1.1+i*.27)%1;fade(Math.sin(Math.PI*ph),()=>drop(sx-112+i*64,sy+160+ph*245,.52));}
      if(!close&&u<3.9){img('sponge',{x:165,y:250,w:750,h:500},{fit:'contain',rad:12});label('洗碗海绵 · 实拍',540,775,32);credit('sponge',992,1300,{size:24});}
    });
    fade(compare,()=>sampling(S));ctx.restore();
  };
  const pores=[[-190,-83],[-54,-114],[98,-95],[205,-17],[91,48],[-54,30],[-207,62],[-120,153],[40,166],[190,140]];
  function poreView(S,arrive,growth,rinse){
    const cx=540,cy=1050,k=1.14;
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    ctx.beginPath();ctx.ellipse(0,0,329,204,0,0,Math.PI*2);ctx.clip();fillR({x:-340,y:-215,w:680,h:430},COL.sun);
    // 连通孔隙用刚性路径，不作整图形变。先画贯通通道，再画孔腔。
    const edges=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,4],[5,1]];
    pores.forEach(([x,y],i)=>oval(x,y,69+(i%2)*5,46,COL.bg));
    // 用宽的纸色实线打开相邻孔腔边界，不能画成一排互不相通的小泡。
    edges.forEach(([i,j])=>{line(pores[i][0],pores[i][1],pores[j][0],pores[j][1],COL.bg,42);});
    fade(arrive,()=>{
      pores.forEach(([x,y],i)=>{drop(x-17,y+4,.63);crumb(x+17,y+12,.74);});
      const n=5+Math.floor(growth*15);
      for(let i=0;i<n;i++){
        const [x,y]=pores[i%10],start=i>=5?clamp(growth*4-(i-5)*.12):1;
        fade(start,()=>bug(x+((i%3)-1)*20+Math.sin(S.u*.8+i)*2,y-17+(i%2)*16,.65,(i%5-2)*.25));
      }
    });
    ctx.restore();ctx.beginPath();ctx.ellipse(cx,cy,329*k,204*k,0,0,Math.PI*2);ctx.strokeStyle=COL.ink;ctx.lineWidth=5;ctx.stroke();
    if(rinse>0){fade(rinse,()=>{label('表面冲洗',820,380,33,COL.blue);for(let i=0;i<4;i++){const q=(S.u*1.4+i*.25)%1;drop(358+i*112,425+q*175,.6);}});}
  }
  HERO.harbor=S=>{
    const c=S.t>=S.cues[2].t0?2:S.t>=S.cues[1].t0?1:0;
    if(c===0){
      const p=E.io(S.W(0,'擦洗',2.4));
      plate(360,780,225,1-p);sponge(lerp(325,739,p),lerp(760,663,p),1.24,-.10,true);
      for(let i=0;i<6;i++){const a=clamp(p*1.8-i*.1);crumb(lerp(315+(i%3)*35,680+(i%3)*35,a),lerp(775+(i%2)*31,685+(i%2)*25,a),.9);fade(clamp(a*2),()=>bug(690+(i%3)*35,690+(i%2)*27,.57,.1*i));}
      label('擦洗时，残渣可能带入细菌',540,1082,38);
      label('形状和数量仅为示意',540,1285,28,COL.dim);
      return;
    }
    const arrive=c===2?1:S.W(1,'水和细碎',1.3),growth=c===2?S.W(2,'繁殖',2.1):0,rinse=c===2?S.W(2,'表面冲干净',1):0;
    sponge(540,584,1.63,0,true);
    const zoom=S.W(1,'放大',.8);
    fade(zoom,()=>{
      ctx.beginPath();ctx.arc(540,598,52,0,Math.PI*2);ctx.strokeStyle=COL.hot;ctx.lineWidth=5;ctx.stroke();
      line(500,638,305,848,COL.ink,4,.7,[10,9]);line(579,638,778,848,COL.ink,4,.7,[10,9]);
      label('连通小孔 · 切面放大',540,788,35);poreView(S,arrive,growth,rinse);
    });
    label('水和残渣留在孔内',540,1301,35);
    label('尺寸、形状和数量仅示意',540,298,28,COL.dim);
  };
  function board(x,y,k=1,food=false){ctx.save();ctx.translate(x,y);ctx.scale(k,k);fillR({x:-185,y:-106,w:370,h:212},COL.panel,30);ctx.beginPath();ctx.arc(151,-75,10,0,Math.PI*2);ctx.strokeStyle=COL.ink;ctx.lineWidth=3;ctx.stroke();for(let i=0;i<4;i++)line(-150,-55+i*39,120,-55+i*39,COL.ink,2,.18);if(food){for(let i=0;i<2;i++){fillR({x:-95+i*89,y:-50,w:76,h:107},COL.panel,20);line(-83+i*89,-37,-40+i*89,-37,COL.ink,3,.55);}}ctx.restore();}
  function meat(x,y,k=1){ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.beginPath();ctx.moveTo(-78,-34);ctx.bezierCurveTo(-63,-90,32,-82,71,-41);ctx.bezierCurveTo(117,12,12,82,-62,40);ctx.bezierCurveTo(-87,25,-95,-5,-78,-34);ctx.closePath();ctx.fillStyle=COL.hot;ctx.fill();ctx.beginPath();ctx.ellipse(-1,-9,28,18,-.4,0,Math.PI*2);ctx.strokeStyle=COL.panel;ctx.lineWidth=7;ctx.stroke();oval(23,75,85,19,COL.hot);ctx.restore();}
  function cross(x,y,r=65){line(x-r,y-r,x+r,y+r,COL.hot,10);line(x+r,y-r,x-r,y+r,COL.hot,10);}
  function transfer(S){
    const p=S.W(0,'擦到别处',2.5),warn=S.W(0,'别用海绵',.5);
    board(310,510,.9,false);meat(300,489,.83);label('生肉汁',255,666,34);
    sponge(lerp(440,670,p),lerp(689,888,p),1.00,-.1,true);
    board(690,1135,1.05,true);label('放熟食的台面',690,1295,34);
    arrow(386,616,640,1008,COL.ink,5,.55,18);
    for(let i=0;i<5;i++){const q=clamp(p*1.8-i*.14);fade(q,()=>bug(lerp(334,648+i*22,q),lerp(557,1051+(i%2)*20,q),.65,.25*i,COL.hot));}
    fade(warn,()=>{cross(310,509,98);cross(681,1110,94);label('别这样连着擦',540,310,43,COL.hot);});
  }
  function riskFactors(S){
    const kind=S.W(1,'会不会致病',.65),mouth=S.W(1,'能不能随食物',1.2);
    label('菌多 ≠ 更危险',540,320,54,COL.hot);
    ctx.beginPath();ctx.arc(540,631,202,0,Math.PI*2);ctx.strokeStyle=COL.ink;ctx.lineWidth=5;ctx.stroke();
    for(let i=0;i<8;i++){const a=i*Math.PI/4;bug(540+Math.cos(a)*117,631+Math.sin(a)*90,1.25,a*.35);}
    fade(kind,()=>{ctx.beginPath();ctx.arc(540+117,631,37,0,Math.PI*2);ctx.strokeStyle=COL.hot;ctx.lineWidth=6;ctx.stroke();});
    label('菌会不会致病？',540,888,42);
    fade(mouth,()=>{
      plate(278,1104,133);fillR({x:224,y:1043,w:100,h:97},COL.sun,22);arrow(440,1087,649,1087,COL.ink,6,.9,20);
      // 侧脸的口部与食物接触路径，避免用颜色假装真实菌种鉴定。
      strokePath([[830,983],[788,1020],[757,1048],[785,1069],[756,1093],[788,1112],[818,1187],[874,1194]],COL.ink,7);
      line(758,1070,808,1070,COL.hot,7);bug(550,1082,.75,0,COL.hot);
      label('能不能随食物入口？',540,1271,40);
    });
    label('菌形与数量仅示意',540,256,27,COL.dim);
  }
  function care(S){
    const p=S.W(2,'冲掉残渣',1.5),wring=S.W(2,'挤干',1.1),air=S.W(2,'通风放置',1.4),fresh=S.W(2,'经常换新',.8);
    faucet(120,358,1.10);
    fade(wring*(1-air),()=>{for(const side of [-1,1]){ctx.save();ctx.translate(540+side*lerp(405,286,wring),747);ctx.rotate(side*Math.PI/2);hand(0,0,.65);ctx.restore();}});
    sponge(540,734,1.5,-.06,true);
    for(let i=0;i<4;i++){const q=(S.u*1.2+i*.25)%1;fade(1-air,()=>drop(265+i*57,440+q*208,.65));}
    for(let i=0;i<5;i++){const q=clamp(p*2-i*.16);fade(1-q,()=>crumb(430+i*47,765+q*248,.9));}
    fade(wring,()=>{arrow(164,735,230,735,COL.ink,6,.85,20);arrow(922,735,853,735,COL.ink,6,.85,20);for(let i=0;i<3;i++){const q=(S.u+i*.3)%1;fade(1-air,()=>drop(470+i*67,905+q*220,.6));}});
    for(let i=0;i<6;i++)line(245+i*118,909,306+i*118,953,COL.ink,5,.7);line(217,908,904,908,COL.ink,5,.7);
    fade(air,()=>{for(let i=0;i<3;i++){const q=(S.u*.28+i*.33)%1;arrow(177+q*160,1145-i*69,405+q*160,1145-i*69,COL.blue,4,.55,14);}label('挤干，通风放置',540,1155,41);});
    fade(fresh,()=>{sponge(855,466,.47,-.12,false);label('经常换新',834,571,31);});
    label('晾着 ≠ 消毒',540,1292,39,COL.hot);
  }
  HERO.risk=S=>{const c=S.t>=S.cues[2].t0?2:S.t>=S.cues[1].t0?1:0;if(c===0)transfer(S);else if(c===1)riskFactors(S);else care(S);};
  HERO.cover=S=>{
    const b=S.box,k=Math.min(b.w/850,b.h/820),cx=b.x+b.w/2,cy=b.y+b.h/2;
    posterBg('#2167B4','#0B3C77',{x:cx,y:cy,rays:0});ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    oval(0,270,330,48,rgba(COL.ink,.15));plate(-155,128,224,0);hand(192,135,1.12);sponge(30,-8,1.88,-.17,true);gripThumb(210,143,1.12);
    for(let i=0;i<4;i++)drop(-206+i*120,240+i%2*36,.88);ctx.restore();
  };
})();
