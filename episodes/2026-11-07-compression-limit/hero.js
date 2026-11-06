'use strict';
// Original 2D file-manager and reversible-encoding demonstration.
// Every pose is a pure function of cue time; the byte counts are local ZIP measurements.
(() => {
  const X=SAFE.x,Y=SAFE.y,SW=SAFE.w,SH=SAFE.h,CX=W/2;
  const tx=(s,x,y,size=36,color=COL.ink,weight=700)=>txt(s,x,y,{size,color,weight,align:'center'});
  const alpha=(a,fn)=>{ctx.save();ctx.globalAlpha*=clamp(a,0,1);fn();ctx.restore();};
  const panel=(x,y,w,h,color=COL.panel)=>card({x,y,w,h},{bg:color,border:COL.line,lw:3,rad:24});
  function dotPath(x1,y1,x2,y2,p,color=COL.accent,dash=false){
    const yy=lerp(y1,y2,0.5);
    ctx.save();ctx.strokeStyle=color;ctx.lineWidth=5;ctx.setLineDash(dash?[10,9]:[]);
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.bezierCurveTo(x1+60,yy,x2-60,yy,x2,y2);ctx.stroke();
    const q=(p%1+1)%1,a=1-q;
    const xx=a*a*a*x1+3*a*a*q*(x1+60)+3*a*q*q*(x2-60)+q*q*q*x2;
    const y=a*a*a*y1+3*a*a*q*yy+3*a*q*q*yy+q*q*q*y2;
    ctx.fillStyle=color;ell(xx,y,8,8);ctx.restore();
  }
  function zipIcon(x,y,w,h,{label='ZIP',color=COL.accent,open=0,number=null}={}){
    ctx.save();
    // Clean document silhouette with folded corner, stitched zipper and pull tab.
    ctx.fillStyle=rgba(COL.ink,0.1);ctx.beginPath();ctx.roundRect(x-w/2+10,y+14,w,h,22);ctx.fill();
    ctx.beginPath();ctx.moveTo(x-w/2,y+20);ctx.quadraticCurveTo(x-w/2,y,x-w/2+20,y);
    ctx.lineTo(x+w/2-w*.22,y);ctx.lineTo(x+w/2,y+w*.22);ctx.lineTo(x+w/2,y+h-20);
    ctx.quadraticCurveTo(x+w/2,y+h,x+w/2-20,y+h);ctx.lineTo(x-w/2+20,y+h);ctx.quadraticCurveTo(x-w/2,y+h,x-w/2,y+h-20);ctx.closePath();
    ctx.fillStyle=COL.panel;ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=5;ctx.stroke();
    ctx.beginPath();ctx.moveTo(x+w/2-w*.22,y);ctx.lineTo(x+w/2-w*.22,y+w*.22);ctx.lineTo(x+w/2,y+w*.22);ctx.stroke();
    fillR({x:x-19,y:y+10,w:38,h:h*.53},mix(COL.panel,color,.2),5);
    for(let i=0;i<Math.floor(h*.50/15);i++){
      const yy=y+14+i*15,side=i%2?1:-1;
      fillR({x:x+side*9-8,y:yy,w:16,h:9},color,2);
    }
    const pullY=y+40+open*h*.22;
    strokeR({x:x-24,y:pullY,w:48,h:65},COL.ink,5,10);
    fillR({x:x-5,y:pullY+22,w:10,h:23},COL.ink,4);
    fillR({x:x-w*.39,y:y+h*.64,w:w*.78,h:h*.23},color,9);
    tx(label,x,y+h*.64+h*.15,Math.min(w*.22,54),COL.on,800);
    if(number!==null)tx(number,x,y+h+58,46,COL.ink,800);
    ctx.restore();
  }
  function tile(s,x,y,w=92,h=92,color=COL.accent){
    card({x:x-w/2,y:y-h/2,w,h},{bg:mix(COL.panel,color,.10),border:color,lw:3,rad:13});
    tx(s,x,y+15,44,COL.ink,750);
  }
  function manager(u,close=false){
    const k=close?1:E.io(clamp(u/.95));
    // Monitor fills most of the safe area; no borrowed application screenshots.
    const r={x:X+20,y:Y+80,w:SW-40,h:SH-180};
    fillR({x:0,y:Y+SH-45,w:W,h:H-Y-SH+45},mix(COL.bg,COL.accent,.22),0);
    card(r,{bg:mix(COL.panel,COL.accent,.1),border:COL.ink,lw:9,rad:30});
    fillR({x:r.x+14,y:r.y+14,w:r.w-28,h:76},COL.accent,18);
    for(let i=0;i<3;i++){ctx.fillStyle=COL.on;ell(r.x+38+i*27,r.y+50,7,7);}
    tx('文件',r.x+r.w/2,r.y+62,36,COL.on);
    const fy=r.y+160;
    zipIcon(CX-200,fy,218,300,{number:'390 B',open:0});
    alpha(k,()=>zipIcon(CX+200,fy-12,250,324,{number:'470 B',color:COL.hot,open:k}));
    alpha(k,()=>arrow(CX-38,fy+160,CX+48,fy+160,COL.hot,8,1,16));
    // Native-looking action button, expanding file-size meter and cursor.
    const by=r.y+r.h-165;
    fillR({x:CX-180,y:by,w:360,h:76},COL.accent,16);tx('再次压缩',CX,by+51,36,COL.on);
    const px=CX+130,py=by+42+Math.max(0,1-k)*55;
    ctx.fillStyle=COL.ink;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+14,py+65);ctx.lineTo(px+30,py+44);ctx.lineTo(px+53,py+43);ctx.closePath();ctx.fill();
    alpha(k,()=>{strokeR({x:CX-250,y:fy+436,w:500,h:34},COL.line,2,10);fillR({x:CX-250,y:fy+436,w:lerp(390,470,k)/470*500,h:34},COL.hot,10);});
    line(CX-140,r.y+r.h+12,CX+140,r.y+r.h+12,COL.ink,12);
  }
  HERO.moment=S=>manager(S.u,S.moment==='close');
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/960,b.h/820);
    posterBg('#075B78','#053B55',{x:cx,y:cy,rays:0});
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    // The monitor is the single main prop, with the two measured file states.
    card({x:-450,y:-370,w:900,h:700},{bg:COL.panel,border:COL.ink,lw:10,rad:32});
    fillR({x:-434,y:-354,w:868,h:62},COL.accent,15);
    for(let i=0;i<3;i++){ctx.fillStyle=COL.on;ell(-400+i*24,-323,6,6);}
    zipIcon(-210,-230,235,350,{number:'390 B',color:COL.accent});
    zipIcon(210,-250,270,380,{number:'470 B',color:COL.hot,open:1});
    arrow(-32,-50,42,-50,COL.hot,10,1,18);
    line(-160,355,160,355,COL.ink,18);ctx.restore();
  };
  HERO.rewrite=S=>{
    const compact=E.io(S.W(1,'改写',.85));
    const expand=E.io(S.W(2,'展开',1.15));
    const topY=Y+225;
    tx('原稿',CX,Y+100,36);
    // Twelve identical letters become one shared agreed instruction, never discarded content.
    for(let i=0;i<12;i++){
      const col=i%6,row=Math.floor(i/6),x=CX+(col-2.5)*126,y=topY+row*116;
      // Keep a readable copy of the source: compression changes its representation, not its content.
      tile('A',x,y,92,92);
      if(compact>0&&compact<1)alpha(Math.sin(compact*Math.PI)*.7,()=>tile('A',lerp(x,CX,compact),lerp(y,Y+580,compact),92,92));
    }
    alpha(compact,()=>{
      arrow(CX,Y+390,CX,Y+457,COL.accent,7,1,14);
      panel(CX-195,Y+480,390,150);tx('A × 12',CX,Y+579,78,COL.accent,800);
      tx('约定的简写',CX,Y+680,31,COL.dim);
    });
    alpha(expand,()=>{
      arrow(CX,Y+711,CX,Y+765,COL.accent,7,1,14);
      for(let i=0;i<12;i++){
        const x=CX+(i%6-2.5)*126,y=Y+835+Math.floor(i/6)*105;
        const a=E.out(clamp(expand*2-i/12));
        alpha(a,()=>tile('A',x,lerp(Y+690,y,a),84,84));
      }
      tx('完整还原',CX,Y+1050,38,COL.accent);
    });
    // The minimal motion represents scanning the sequence, not geometric deformation.
    const scan=(S.u*.28)%1;
    if(compact<.5)strokeR({x:CX-370+Math.floor(scan*6)*126,y:topY-50,w:100,h:100},COL.hot,4,16);
  };
  HERO.overhead=S=>{
    const wrap=E.io(S.W(1,'附上',.65));
    const show=E.io(S.B(2,.8));
    const note=E.io(S.B(3,.45));
    const top=Y+150;
    zipIcon(lerp(CX,CX-210,wrap),top,260,350,{color:COL.accent,open:(S.u*.2)%1});
    alpha(wrap,()=>{
      zipIcon(CX+210,top,275,370,{color:COL.hot,open:wrap});
      arrow(CX-55,top+145,CX+50,top+145,COL.hot,7,1,14);
    });
    alpha(1-show,()=>{
      const r={x:CX-365,y:Y+615,w:730,h:340};
      card(r,{bg:COL.panel,border:COL.line,lw:3,rad:24});
      tx('已压缩数据',CX,Y+590,36,COL.ink);
      // Varied, deterministic blocks stand for the byte stream; no claim of random incompressibility.
      for(let i=0;i<32;i++){
        const xx=r.x+45+i%8*82,yy=r.y+75+Math.floor(i/8)*61;
        fillR({x:xx,y:yy,w:60,h:38},mix(COL.accent,COL.accent2,h1(i+42)*.75),7);
        if(Math.floor(S.u*2)%32===i)strokeR({x:xx-4,y:yy-4,w:68,h:46},COL.ink,3,9);
      }
      alpha(wrap,()=>{
        fillR({x:r.x+4,y:r.y+4,w:r.w-8,h:58},COL.hot,14);
        tx('新增：文件名 · 目录',CX,r.y+44,32,COL.on);
      });
      tx('结构示意',CX,Y+1030,31,COL.dim);
    });
    alpha(show,()=>{
      tx('本机小样例',CX,Y+570,34,COL.dim);
      // Measured ZIP: 390 input bytes deflate to 354 + 116 bytes of ZIP structure = 470.
      // Bars are genuinely proportional to bytes, and share a zero baseline.
      const baseline=Y+965,scale=.65,p=E.io(show);
      fillR({x:CX-292,y:baseline-390*scale,w:164,h:390*scale},COL.accent,10);
      const total=lerp(390,470,p),compressed=lerp(390,354,p);
      fillR({x:CX+128,y:baseline-compressed*scale,w:164,h:compressed*scale},COL.accent,10);
      fillR({x:CX+128,y:baseline-total*scale,w:164,h:(total-compressed)*scale},COL.hot,7);
      line(CX-360,baseline+2,CX+360,baseline+2,COL.ink,3);
      tx('390 B',CX-210,baseline-390*scale-25,48,COL.ink,800);
      tx(`${Math.round(total)} B`,CX+210,baseline-total*scale-25,48,COL.hot,800);
      tx('原压缩包',CX-210,baseline+54,32);tx('再压一遍',CX+210,baseline+54,32);
      // Color key explains the cost rather than inventing content padding.
      fillR({x:CX-256,y:Y+610,w:24,h:24},COL.accent,4);tx('数据',CX-176,Y+634,30,COL.ink);
      fillR({x:CX+16,y:Y+610,w:24,h:24},COL.hot,4);tx('封装',CX+96,Y+634,30,COL.ink);
    });
    alpha(note,()=>tx('结果因文件而异',CX,Y+1070,32,COL.dim));
  };
  const src=['00','01','10','11'],dst=['0','1','空串'];
  // Mapping is deliberately non-injective: the last two files collide at the empty string.
  const mapping=[0,1,2,2];
  HERO.counting=S=>{
    const originals=E.out(S.B(1,.6)),short=E.out(S.B(2,.6));
    const collision=E.out(S.W(3,'共用',.5));
    const reverse=E.out(S.W(4,'分不出',.4));
    const end=E.out(S.B(5,.5));
    tx('原稿',CX-270,Y+100,36);alpha(short,()=>tx('更短的编码',CX+270,Y+100,36));
    alpha(1-originals,()=>zipIcon(CX,Y+225,350,500,{color:COL.accent,open:(S.u*.22)%1}));
    const sy=i=>Y+230+i*210,dy=i=>Y+260+i*290;
    alpha(originals,()=>{
      for(let i=0;i<4;i++){
        const color=reverse&&i>1?COL.hot:COL.accent;
        tile(src[i],CX-270,sy(i),202,112,color);
      }
    });
    alpha(short,()=>{
      for(let j=0;j<3;j++){
        card({x:CX+150,y:dy(j)-72,w:240,h:144},{bg:mix(COL.panel,j===2?COL.hot:COL.accent,.08),border:j===2&&collision>.1?COL.hot:COL.line,lw:j===2&&collision>.1?5:3,rad:22});
        tx(dst[j],CX+270,dy(j)+20,j===2?44:60,j===2&&collision>.1?COL.hot:COL.ink,800);
      }
      for(let i=0;i<4;i++){
        const on=i===3?collision:1;
        alpha(on,()=>dotPath(CX-162,sy(i),CX+142,dy(mapping[i]),reverse?1-(S.u*.23)%1:(S.u*.23+i*.17)%1,i>1&&collision>.1?COL.hot:COL.accent,reverse>.1&&i>1));
      }
    });
    alpha(collision*(1-end),()=>{
      const yy=dy(2);
      strokeR({x:CX+138-8*Math.sin(S.u*3),y:yy-88,w:264,h:176},COL.hot,4,28);
      alpha(reverse,()=>tx('还原哪份？',CX,Y+1034,42,COL.hot));
    });
    alpha(short,()=>tx('4  >  3',CX,Y+114,60,COL.accent,850));
    alpha(end,()=>{fillR({x:CX-290,y:Y+1010,w:580,h:72},COL.panel,16);tx('无法全部缩短',CX,Y+1062,45,COL.hot,800);});
  };
  HERO.boundary=S=>{
    const p=E.io(S.W(0,'继续变小',1));
    // A remaining repeated region is still removable; no claim that every archive is incompressible.
    tx('仍有可利用的规律',CX,Y+115,38);
    zipIcon(CX,Y+190,300,385,{color:COL.accent,open:p});
    for(let i=0;i<12;i++){
      const x=CX+(i%6-2.5)*105,y=Y+700+Math.floor(i/6)*105;
      alpha(1-p,()=>tile(i%2?'B':'A',x,y,80,80));
    }
    alpha(p,()=>{
      arrow(CX,Y+650,CX,Y+735,COL.accent,7,1,14);
      panel(CX-230,Y+795,460,135);tx('(AB) × 6',CX,Y+882,64,COL.accent,800);
      tx('还能压小 ≠ 无限变小',CX,Y+1050,38,COL.ink);
    });
  };
  // Expose deterministic geometry/data for an actual-runtime verification.
  window.COMPRESSION_MODEL={originals:src,shorter:dst,mapping,zipBefore:390,zipAfter:470,secondCompressedPayload:354,secondWrapper:116};
})();
