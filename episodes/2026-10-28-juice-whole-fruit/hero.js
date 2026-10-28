'use strict';
// 定性物料追踪；绿色标记代表纤维的所在，不表示真实颜色、尺寸或数量。
(() => {
  const ORANGE='#F79B20', LIGHT='#FFD56D', PITH='#FFF0CC', JUICE='#F7B62F';
  const label=(s,x,y,size=36,c=COL.ink)=>txt(s,x,y,{size,weight:800,color:c,align:'center',base:'middle'});
  const fade=(a,f)=>{if(a<=0)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  function disk(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();}
  function shadow(x,y,rx,ry){ctx.save();ctx.globalAlpha*=.14;ctx.fillStyle=COL.ink;ell(x,y,rx,ry);ctx.restore();}
  function orange(x,y,r=100,angle=0,peeled=false){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);shadow(9,r*.83,r*.96,r*.19);
    const g=ctx.createRadialGradient(-r*.28,-r*.32,8,0,0,r);g.addColorStop(0,LIGHT);g.addColorStop(.82,ORANGE);g.addColorStop(1,'#DD781A');disk(0,0,r,peeled?PITH:g);disk(0,0,r*.89,PITH);
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5+.045,b=(i+1)*Math.PI/5-.045;
      ctx.beginPath();ctx.moveTo(Math.cos(a)*r*.11,Math.sin(a)*r*.11);ctx.lineTo(Math.cos(a)*r*.80,Math.sin(a)*r*.80);ctx.arc(0,0,r*.80,a,b);ctx.lineTo(Math.cos(b)*r*.11,Math.sin(b)*r*.11);ctx.closePath();ctx.fillStyle=i%2?ORANGE:JUICE;ctx.fill();
      for(let j=0;j<4;j++){const q=a+(b-a)*(j+.5)/4;line(Math.cos(q)*r*.24,Math.sin(q)*r*.24,Math.cos(q)*r*.71,Math.sin(q)*r*.71,PITH,Math.max(1,r*.012),.5);}
    }disk(0,0,r*.10,PITH);ctx.restore();
  }
  function segment(x,y,k=1,angle=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(k,k);
    ctx.beginPath();ctx.moveTo(-100,-20);ctx.bezierCurveTo(-65,-100,65,-100,100,-20);ctx.bezierCurveTo(56,76,-56,76,-100,-20);ctx.closePath();ctx.fillStyle=PITH;ctx.fill();
    ctx.beginPath();ctx.moveTo(-87,-18);ctx.bezierCurveTo(-55,-83,55,-83,87,-18);ctx.bezierCurveTo(50,57,-50,57,-87,-18);ctx.closePath();ctx.fillStyle=ORANGE;ctx.fill();
    for(let i=0;i<12;i++){const xx=-74+i*13;line(xx,-20,xx*.65,25-Math.abs(xx)*.2,PITH,2.4,.58);}ctx.restore();
  }
  function plate(x,y,k=1){ctx.save();ctx.translate(x,y);ctx.scale(k,k);shadow(5,31,182,49);ctx.fillStyle=COL.panel;ell(0,0,184,70);ctx.strokeStyle=COL.dim;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,164,53,0,0,Math.PI*2);ctx.stroke();segment(-56,-29,.75,-.25);segment(41,-5,.81,.29);segment(29,-73,.68,-.1);ctx.restore();}
  function cupPath(w,h){ctx.beginPath();ctx.moveTo(-w/2,0);ctx.lineTo(-w*.41,h-22);ctx.quadraticCurveTo(0,h+10,w*.41,h-22);ctx.lineTo(w/2,0);ctx.closePath();}
  function fiber(x,y,len=54,angle=0,c=COL.mint){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.beginPath();ctx.moveTo(-len/2,0);ctx.bezierCurveTo(-len/4,-12,len/5,12,len/2,0);ctx.strokeStyle=c;ctx.lineWidth=7;ctx.lineCap='round';ctx.stroke();ctx.restore();}
  function glass(x,y,w=290,h=310,level=.6,marks=false){
    ctx.save();ctx.translate(x,y);shadow(5,h+9,w*.49,21);cupPath(w,h);ctx.fillStyle=mix(COL.panel,COL.blue,.10);ctx.fill();
    ctx.save();cupPath(w,h);ctx.clip();const yy=h*(1-clamp(level));
    const g=ctx.createLinearGradient(-w/2,yy,w/2,h);g.addColorStop(0,LIGHT);g.addColorStop(.55,JUICE);g.addColorStop(1,ORANGE);ctx.fillStyle=g;ctx.fillRect(-w/2,yy,w,h-yy);ctx.fillStyle=LIGHT;ell(0,yy,w*.48,15);
    if(marks)for(let i=0;i<3;i++)fiber((i-1)*w*.20,h-55+(i%2)*-35,32,.3*i);
    ctx.restore();cupPath(w,h);ctx.strokeStyle=COL.dim;ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle=COL.panel;ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(-w*.38,39);ctx.lineTo(-w*.31,h-55);ctx.stroke();ctx.beginPath();ctx.ellipse(0,0,w/2,16,0,0,Math.PI*2);ctx.strokeStyle=COL.dim;ctx.lineWidth=4;ctx.stroke();ctx.restore();
  }
  function pulp(x,y,k=1,angle=0,marked=false){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(k,k);ctx.beginPath();ctx.moveTo(-25,-8);ctx.bezierCurveTo(-13,-22,17,-17,29,-1);ctx.bezierCurveTo(23,19,-12,22,-25,-8);ctx.closePath();ctx.fillStyle=LIGHT;ctx.fill();line(-15,-4,16,5,PITH,4,.9);if(marked)fiber(0,0,35,.13);ctx.restore();
  }
  function sieve(x,y,w=490,amount=1,marked=false){
    ctx.save();ctx.translate(x,y);const r=w/2;
    ctx.beginPath();ctx.moveTo(-r,0);ctx.quadraticCurveTo(-r*.73,111,0,120);ctx.quadraticCurveTo(r*.73,111,r,0);ctx.closePath();ctx.fillStyle=mix(COL.panel,COL.dim,.13);ctx.fill();
    ctx.save();ctx.clip();for(let i=-r;i<r;i+=19){line(i,-15,i+95,130,COL.dim,2,.70);line(i,-15,i-95,130,COL.dim,2,.70);}ctx.restore();
    ctx.beginPath();ctx.moveTo(-r,0);ctx.quadraticCurveTo(-r*.73,111,0,120);ctx.quadraticCurveTo(r*.73,111,r,0);ctx.strokeStyle=COL.dim;ctx.lineWidth=6;ctx.stroke();
    ctx.beginPath();ctx.ellipse(0,0,r,27,0,0,Math.PI*2);ctx.strokeStyle=COL.ink;ctx.lineWidth=8;ctx.stroke();line(r-4,1,r+122,-13,COL.dim,17);line(r-4,-2,r+122,-16,COL.panel,4);
    fade(amount,()=>{for(let i=0;i<15;i++)pulp((h1(i*5)-.5)*w*.66,24+h1(i*7)*46,.74,(h1(i*13)-.5)*2,marked);});ctx.restore();
  }
  function stream(x1,y1,x2,y2,p,t){if(p<=0)return;ctx.save();ctx.lineCap='round';line(x1,y1,lerp(x1,x2,p),lerp(y1,y2,p),JUICE,17,.9);for(let i=0;i<5;i++){const q=(t*1.5+i*.2)%1;disk(lerp(x1,x2,q),lerp(y1,y2,q),5,LIGHT);}ctx.restore();}
  function kitchen(){fillR({x:0,y:240,w:W,h:1100},mix(COL.mint,COL.bg,.60));fillR({x:0,y:920,w:W,h:420},mix(COL.sun,COL.bg,.59));for(let i=0;i<4;i++)line(0,350+i*140,W,350+i*140,COL.panel,3,.45);line(0,920,W,920,COL.dim,6,.25);}
  HERO.moment=S=>{
    const close=S.moment==='close',u=S.u,p=close?1:E.io(clamp((u-.40)/4.6));
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();kitchen();plate(254,1110,1.08);orange(205,905,116,.12);const level=.08+.66*p;glass(680,860,355,338,level);
    ctx.save();ctx.translate(990,711);ctx.rotate(-.10);fillR({x:-40,y:90,w:96,h:540},COL.mint,32);fillR({x:-40,y:-13,w:96,h:162},'#E8AD83',38);for(let i=0;i<3;i++)fillR({x:-34+i*27,y:-36,w:25,h:84},'#F2C39E',12);ctx.restore();
    sieve(680,708,515,.2+.8*p);fillR({x:951,y:697,w:69,h:24},'#F2C39E',12);
    if(!close&&u<5.2){stream(555,548,666,703,clamp((u-.40)/.7),u);stream(680,827,680,860+338*(1-level),clamp((u-.8)/.5),u);}
    ctx.save();ctx.translate(464,507-24*p);ctx.rotate(.36);glass(0,0,215,209,.78-.67*p);ctx.restore();
    if(!close&&u<3.9){img('orange',{x:80,y:253,w:365,h:243},{fit:'contain',rad:12});label('橙子榨汁 · 实拍',263,526,29);credit('orange',990,1305,{size:25});}ctx.restore();
  };
  function tissue(S,broken){
    const br=E.io(broken),cx=540,cy=880;label('果肉组织 · 放大示意',540,606,36);
    for(let i=0;i<7;i++){
      const a=i===0?0:(i-1)*Math.PI/3,base=i===0?0:126,drift=i===0?0:br*45;
      const x=cx+Math.cos(a)*(base+drift),y=cy+Math.sin(a)*(base+drift);
      ctx.save();ctx.translate(x,y);ctx.rotate((i-3)*.08*br);
      fade(1-br,()=>{ctx.beginPath();for(let j=0;j<6;j++){const q=j*Math.PI/3;j?ctx.lineTo(69*Math.cos(q),69*Math.sin(q)):ctx.moveTo(69*Math.cos(q),69*Math.sin(q));}ctx.closePath();ctx.fillStyle=mix(LIGHT,COL.panel,.30);ctx.fill();});
      for(let half=0;half<2;half++){ctx.save();ctx.translate((half?1:-1)*20*br,0);ctx.beginPath();for(let j=0;j<=3;j++){const q=(j+half*3)*Math.PI/3;j?ctx.lineTo(69*Math.cos(q),69*Math.sin(q)):ctx.moveTo(69*Math.cos(q),69*Math.sin(q));}ctx.strokeStyle=COL.mint;ctx.lineWidth=9;ctx.lineCap='round';ctx.stroke();ctx.restore();}ctx.restore();
      fade(br,()=>{disk(lerp(x,410+h1(i*19)*260,br),lerp(y,1135+h1(i*29)*60,br),14,JUICE);pulp(x+40*br,y-22*br,.75,.2*i,true);});
    }
    line(300,1085,405,1000,COL.mint,5);label('细胞壁含纤维',300,1138,35,COL.mint);
    if(br<.01){const a=(S.u*.7)%(Math.PI*2);ctx.beginPath();ctx.arc(540,880,82,a,a+.8);ctx.strokeStyle=COL.accent;ctx.lineWidth=5;ctx.stroke();}
    fade(br,()=>label('汁液里混着碎果肉',540,1250,36));
  }
  function filterView(S,p=1,marked=false){
    const a=E.io(p);ctx.save();ctx.translate(310,380);ctx.rotate(.45*a);glass(0,0,230,225,.78-.64*a);ctx.restore();
    stream(382,481,532,700,a,S.u);sieve(540,700,575,a,marked);glass(540,950,340,300,.10+.55*a);
    stream(540,821,540,950+300*(.90-.55*a),a,S.u);
    for(let i=0;i<4;i++){const q=clamp(a*1.7-i*.13);if(q>0)pulp(lerp(398,455+i*42,q),lerp(525,735+i%2*25,q),.75,.2*i,marked);}
    label('果肉碎片留在网里',540,885,36);label('汁液流进杯子',540,1298,34);
  }
  HERO.separate=S=>{
    const c=S.t>=S.cues[2].t0?2:S.t>=S.cues[1].t0?1:0;
    if(c<2){orange(540,425,112,-.10,true);line(516,541,450,590,COL.dim,4,.7,[10,9]);tissue(S,c===1?S.W(1,'破开',1.2):0);}
    else filterView(S,S.W(2,'倒进滤网',2.0));
    label('绿色标记＝纤维所在 · 非定量',540,274,28,COL.dim);
  };
  function bin(x,y){
    shadow(x,y+205,125,22);fillR({x:x-126,y,w:252,h:210},mix(COL.panel,COL.dim,.18),18);strokeR({x:x-126,y,w:252,h:210},COL.dim,5,18);
    for(let i=0;i<5;i++)line(x-88+i*44,y+34,x-76+i*38,y+178,COL.dim,4,.5);
    ctx.fillStyle=COL.dim;ell(x,y,127,24);label('弃掉的果渣',x,y+250,34);
  }
  HERO.compare=S=>{
    const c=S.t>=S.cues[2].t0?2:S.t>=S.cues[1].t0?1:0;
    label('绿色标记＝纤维所在 · 非定量',540,274,28,COL.dim);
    if(c===0){
      sieve(540,476,570,1,true);glass(540,698,250,230,.65);
      line(367,555,245,967,COL.mint,4,.6,[10,9]);ctx.beginPath();ctx.arc(540,1110,142,0,Math.PI*2);ctx.fillStyle=COL.panel;ctx.fill();ctx.strokeStyle=COL.mint;ctx.lineWidth=5;ctx.stroke();
      pulp(540,1110,3.4,.15,true);const a=S.u*.65;ctx.beginPath();ctx.arc(540,1110,154,a,a+.65);ctx.strokeStyle=COL.accent;ctx.lineWidth=5;ctx.stroke();label('果肉碎片里，也有部分纤维',540,1310,33);
    }else{
      const p=c===2?1:E.io(S.W(1,'倒掉',2.1));
      bin(300,990);glass(775,900,300,330,.65,c===2);label('这杯汁液',775,1290,34);
      ctx.save();ctx.translate(480-85*p,650);ctx.rotate(-1.85*p);sieve(0,0,440,1-p,true);ctx.restore();
      for(let i=0;i<10;i++){
        const q=clamp(p*1.8-i*.07);if(q>0)pulp(lerp(385+(h1(i*3)-.5)*190,235+h1(i*17)*130,q),lerp(690,990+h1(i*7)*60,q),.85,.3*i,true);
      }
      if(c===1){label('随果渣倒掉',745,535,36);}
      else{
        const a=S.W(2,'随汁液通过',1.4);fade(a,()=>{fiber(775,1060,40,.1);line(734,822,756,955,COL.mint,5);label('一些纤维随汁液进杯',725,755,33,COL.mint);});
        label('部分留下，部分通过',735,410,32);
      }
    }
  };
  HERO.cover=S=>{
    const b=S.box,k=Math.min(b.w/800,b.h/820),cx=b.x+b.w/2,cy=b.y+b.h/2;posterBg('#21634B','#103D32',{x:cx,y:cy,rays:0});ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    glass(40,-30,400,430,.72);sieve(40,-235,510,1);stream(40,-110,40,90,1,0);orange(-245,250,114,-.12);ctx.restore();
  };
})();
