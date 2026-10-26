'use strict';
// 平面距离—时间示意。两次回放均为无量纲数学构造，不是测速实测、处罚判断或驾驶操作建议。
// TA=1, TB=1.25；路径端点导数均为0.7，确保“同终点速度、不同总用时”在模型中也成立。
(() => {
  const L=(s,x,y,size=34,color=COL.ink)=>txt(s,x,y,{size,weight:800,color,align:'center',base:'middle'});
  const fade=(a,f)=>{if(a<=.001)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  const A=COL.sun,B=COL.blue,SKIN='#D5A17D',METAL='#B6C5CF',RUBBER='#24333F',GLASS='#8CB1C0';
  const circle=(x,y,r,c,lw=0)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(lw){ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.stroke();}else{ctx.fillStyle=c;ctx.fill();}};
  function path(s,T=1){s=clamp(s);const a=.7*T;return a*s+(1-a)*(3*s*s-2*s*s*s);}
  function velocity(s,T=1){s=clamp(s);return .7+6*(1-.7*T)*s*(1-s)/T;}
  function clock(x,y,r,p=0,color=COL.ink){
    circle(x,y,r,COL.panel);circle(x,y,r,COL.dim,3);
    for(let i=0;i<12;i++){const a=i*Math.PI/6;line(x+Math.sin(a)*r*.78,y-Math.cos(a)*r*.78,x+Math.sin(a)*r*.9,y-Math.cos(a)*r*.9,COL.dim,2);}
    const a=-Math.PI/2+p*Math.PI*1.55;line(x,y,x+Math.cos(a)*r*.67,y+Math.sin(a)*r*.67,color,5);circle(x,y,4,color);
    ctx.beginPath();ctx.arc(x,y,r*.61,-Math.PI/2,a);ctx.strokeStyle=rgba(color,.32);ctx.lineWidth=8;ctx.stroke();
  }
  function gauge(x,y,r,v=.7,color=COL.accent,large=false){
    const g=ctx.createRadialGradient(x-r*.25,y-r*.4,r*.1,x,y,r);g.addColorStop(0,'#344956');g.addColorStop(1,'#122530');
    circle(x,y,r+7,METAL);circle(x,y,r+2,RUBBER);circle(x,y,r-4,g);circle(x,y,r-13,'#637E8A',2);
    for(let i=0;i<=20;i++){
      const a=(-1.2+2.4*i/20)*Math.PI/1.5-Math.PI/2;
      line(x+Math.cos(a)*r*.76,y+Math.sin(a)*r*.76,x+Math.cos(a)*r*.88,y+Math.sin(a)*r*.88,i%5===0?'#E3EBEE':'#718D9A',i%5===0?5:2.5);
    }
    const a=-Math.PI*1.3+clamp(v/1.5)*Math.PI*1.6;
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-r*.12,-5);ctx.lineTo(r*.72,0);ctx.lineTo(-r*.12,6);ctx.closePath();ctx.fill();ctx.restore();
    circle(x,y,r*.09,METAL);circle(x,y,r*.048,RUBBER);
    L('km/h',x,y+r*.52,large?31:22,'#DCE9EE');
    ctx.save();ctx.beginPath();ctx.arc(x,y,r-8,Math.PI*1.14,Math.PI*1.80);ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=3;ctx.stroke();ctx.restore();
  }
  function hand(x,y,side=1,k=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k*side,k);
    ctx.fillStyle=SKIN;ctx.beginPath();ctx.moveTo(-42,121);ctx.lineTo(-44,5);ctx.bezierCurveTo(-48,-39,-16,-54,7,-30);ctx.lineTo(37,-7);ctx.bezierCurveTo(57,7,49,31,34,29);ctx.lineTo(13,13);ctx.lineTo(20,119);ctx.closePath();ctx.fill();ctx.strokeStyle='#986B50';ctx.lineWidth=3;ctx.stroke();
    for(let i=0;i<3;i++)line(-35,-13+i*15,-13,-7+i*15,'#AE7A59',2,.75);
    fillR({x:-49,y:99,w:78,h:98},COL.accent,12);line(-38,108,15,108,METAL,2,.55);ctx.restore();
  }
  function wheel(x,y,r=200){
    circle(x,y,r,RUBBER,32);circle(x,y,r+11,'#53616A',3);circle(x,y,r-12,'#17232C',3);
    for(let s of [-1,1]){line(x+s*r*.80,y-r*.08,x+s*36,y+28,'#475B68',28);line(x+s*r*.80,y-r*.08,x+s*36,y+20,METAL,3,.6);}
    line(x,y+30,x,y+r*.90,'#354A56',42);fillR({x:x-70,y:y-16,w:140,h:102},RUBBER,34);line(x-35,y+24,x+35,y+24,METAL,3,.7);
    for(let s of [-1,1])hand(x+s*r*.91,y-r*.03,s<0?1:-1,.94);
  }
  function camera(x,y,k=1,flash=0){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);line(12,18,12,88,METAL,9);line(-25,89,38,89,METAL,5);
    fillR({x:-41,y:-22,w:94,h:48},COL.panel,8);strokeR({x:-41,y:-22,w:94,h:48},COL.dim,3,8);
    fillR({x:-45,y:-30,w:107,h:12},METAL,5);circle(42,1,13,RUBBER);circle(43,0,7,GLASS);circle(44,-2,3,'#ECF8FF');
    if(flash>0){circle(43,0,21+flash*21,rgba(A,flash*.35));line(65,-18,82,-31,A,4,flash);line(70,0,94,0,A,4,flash);}
    ctx.restore();
  }
  function cockpit(y,v,color,u=0,photo=false){
    // 第一视角车窗、仪表、双手；所有曲面本来就是圆，不用扭曲或非等比变换。
    const top=y-219;ctx.save();ctx.beginPath();ctx.rect(70,top,940,480);ctx.clip();
    const sky=ctx.createLinearGradient(0,top,0,top+250);sky.addColorStop(0,'#65A5C2');sky.addColorStop(1,'#CADCE0');fillR({x:70,y:top,w:940,h:480},sky);
    ctx.fillStyle='#536D76';ctx.beginPath();ctx.moveTo(457,top+82);ctx.lineTo(623,top+82);ctx.lineTo(1010,top+290);ctx.lineTo(70,top+290);ctx.closePath();ctx.fill();
    // 路面标线、护栏反光柱向镜头流动；终点瞬时回放在2.2秒冻结，不暗示停车。
    const travel=Math.min(u,2.2);
    for(let i=0;i<7;i++){
      const p=(i/7+travel*.57)%1,yy=top+93+p*p*211,ww=5+p*13;
      line(540,yy,540,yy+12+p*28,'#E1E7DB',ww);
      for(const s of [-1,1]){const xx=540+s*(61+p*p*397);line(xx,yy-7-p*25,xx,yy+8,METAL,3+p*5);}
    }
    line(490,top+90,140,top+280,'#E1E7DB',5,.8);line(590,top+90,940,top+280,'#E1E7DB',5,.8);
    const passing=clamp((u-.65)/1.55),gateScale=lerp(.74,2.8,passing);
    ctx.save();ctx.translate(540,top+138-120*passing*passing);ctx.scale(gateScale,gateScale);
    line(-217,-75,-217,25,METAL,7);line(208,-75,208,25,METAL,7);line(-217,-65,208,-65,METAL,7);
    camera(159,-48,.52,Math.max(0,1-Math.abs(u-1.25)*5));
    fillR({x:-152,y:-85,w:238,h:56},'#276E62',7);L('区间测速终点',-33,-57,29,'#ECF5F0');ctx.restore();
    fillR({x:70,y:y-12,w:940,h:285},'#344B59',37);line(95,y+9,983,y+9,'#819AA6',3,.6);
    gauge(540,y+49,134,v,color);wheel(540,y+184,225);
    // 大号行程计时界面只作相对比较，不显示虚构的车速、秒数或处罚结果。
    const timer=clamp(u/1.8),short=color===A;
    clock(242,y+66,62,timer*(short?.52:.88),color);L(short?'回放甲':'回放乙',242,y-22,31,color);
    fillR({x:761,y:y+25,w:216,h:127},'#192F3A',10);L('本次用时',869,y+57,31,'#CDDDE5');
    fillR({x:780,y:y+91,w:178,h:26},'#455D69',10);fillR({x:780,y:y+91,w:timer*(short?97:170),h:26},color,10);
    if(photo){img('camera',{x:115,y:top+23,w:262,h:175},{fit:'contain',rad:12});L('区间设备·实拍',245,top+223,26);}
    ctx.restore();
  }
  HERO.moment=S=>{
    const close=S.moment==='close',u=close?2.5:S.u,settle=E.io(clamp((u-.9)/1.25));
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();fillR({x:0,y:240,w:W,h:1100},mix(COL.bg,COL.accent,.22));
    cockpit(486,lerp(.96,.7,settle),A,u);cockpit(1000,lerp(.96,.7,settle),B,u);
    L('终点回放 · 示意',540,253,26,COL.ink);
    const photo=!close?clamp((u-3.7)/.3)*clamp((7.2-u)/.3):0;
    fade(photo,()=>{
      card({x:333,y:327,w:414,h:344},{bg:COL.panel,border:COL.line,lw:3,rad:18});img('camera',{x:349,y:342,w:382,h:255},{fit:'contain',rad:10});L('区间测速设备 · 波兰实拍',540,632,27);credit('camera',990,1310,{size:29});
    });ctx.restore();
  };
  function car(x,y,k=1,color=A){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    ctx.shadowColor=rgba(COL.ink,.18);ctx.shadowBlur=10;ctx.shadowOffsetY=7;
    for(let s of [-1,1])for(let yy of [-38,39])fillR({x:s<0?-49:32,y:yy-12,w:17,h:26},RUBBER,4);
    const g=ctx.createLinearGradient(-44,-90,44,90);g.addColorStop(0,mix(color,'#FFFFFF',.26));g.addColorStop(1,mix(color,'#000000',.15));
    fillR({x:-44,y:-92,w:88,h:184},g,28);ctx.shadowBlur=0;ctx.shadowOffsetY=0;strokeR({x:-44,y:-92,w:88,h:184},mix(color,COL.ink,.42),2,28);
    fillR({x:-35,y:-56,w:70,h:38},GLASS,10);fillR({x:-35,y:32,w:70,h:31},GLASS,10);fillR({x:-34,y:-13,w:68,h:40},mix(color,'#FFFFFF',.16),7);
    for(let s of [-1,1]){line(s*36,-8,s*36,26,METAL,2,.65);fillR({x:s<0?-39:23,y:-83,w:16,h:12},'#E8ECD1',4);fillR({x:s<0?-39:24,y:76,w:15,h:8},'#9C4B42',3);}
    fillR({x:-19,y:81,w:38,h:7},'#CED9D6',2);line(-24,-75,24,-75,METAL,2,.7);ctx.restore();
  }
  function road(y,s=1,color=A,top=false){
    const x0=215,x1=865;
    fillR({x:147,y:y-66,w:786,h:132},mix(COL.panel,COL.ink,.11),21);line(160,y-53,920,y-53,COL.faint,4);line(160,y+53,920,y+53,COL.faint,4);
    for(let i=0;i<10;i++)line(170+i*76,y,202+i*76,y,COL.dim,3,.45);
    line(x0,y-68,x0,y+68,COL.dim,3,.7,[7,7]);line(x1,y-68,x1,y+68,COL.dim,3,.7,[7,7]);
    line(x0,y+42,lerp(x0,x1,s),y+42,color,7,.85);ctx.save();ctx.translate(lerp(x0,x1,s),y);ctx.rotate(Math.PI/2);car(0,0,.67,color);ctx.restore();
    if(top){camera(201,y-145,.68);camera(850,y-145,.68);L('起点',215,y-90,30);L('终点',865,y-90,30);}
  }
  function timingBars(k=1,avg=false){
    const bx=326,by=1062,max=568;
    L(avg?'平均车速':'总用时',540,983,40);
    for(let i=0;i<2;i++){const y=by+i*132,c=i===0?A:B,f=avg?(i===0?1:.8):(i===0?.8:1);L(i===0?'甲':'乙',200,y,35,c);fillR({x:bx,y:y-22,w:max,h:44},rgba(COL.dim,.17),20);fillR({x:bx,y:y-22,w:max*f*k,h:44},c,20);}
  }
  HERO.records=S=>{
    const t0=S.W(0,'起点',.65),t1=S.W(0,'终点',.75),end=S.W(0,'驶出时间',.5),sub=S.W(1,'一减',.65),av=S.W(2,'平均速度',.6),safe=S.B(3,.6),replay=S.B(4,.7);
    if(S.t>=S.cues[3].t0 && S.t<S.cues[4].t0){
      const q=clamp((S.t-S.cues[3].t0)/S.cues[3].dur),pos=lerp(.06,.94,q);
      L('全程平稳行驶 · 示意',540,300,37);
      road(582,pos,A,true);road(826,pos,B,false);
      L('甲',122,582,34,A);L('乙',122,826,34,B);
      gauge(333,1062,90,.7,A);gauge(747,1062,90,.7,B);
      pill('全程平稳遵守限速',540,1240,{size:38,align:'center',bg:COL.accent,color:COL.on,h:73,rad:15});
      return;
    }
    const startAt=S.cues[0].t0+S.cues[0].dur*.22,endAt=S.cues[0].t0+S.cues[0].dur*.89;
    let p=clamp((S.t-startAt)/(endAt-startAt));
    let pa=path(p*1.25,1),pb=path(p,1.25);
    if(replay>.001){const elapsed=(S.t-S.cues[4].t0)/2.1;pa=path(elapsed,1);pb=path(elapsed/1.25,1.25);}
    L('同一段路 · 两次回放',540,300,36);L('甲',122,582,34,A);L('乙',122,826,34,B);
    road(582,pa,A,true);road(826,pb,B,false);
    if(sub<.01){
      fade(t0,()=>{clock(315,1035,63,.1,A);L('驶入',315,1136,32);});fade(t1,()=>{clock(765,1035,63,.76,A);L('驶出',765,1136,32);});
      fade(end,()=>{arrow(403,1035,673,1035,COL.accent,5,1,18);L('同一辆车',540,1218,32);});
    }else if(av<.01){
      fade(sub,()=>{clock(300,1035,63,.76,A);clock(555,1035,63,.1,A);L('−',428,1035,60);L('=',674,1035,51);clock(804,1035,63,.66,A);L('驶出',300,1140,32);L('驶入',555,1140,32);L('总用时',804,1140,32);});
    }else{
      timingBars(clamp(S.W(2,'越短',.8)),false);
      if(replay>.01 && S.t-S.cues[4].t0>2.625){gauge(417,580,65,.7,A);gauge(417,825,65,.7,B);}
    }
    fade(av*(1-safe),()=>{L('路程 ÷ 总用时 = 平均车速',540,1282,35);});
    if(replay>.01)L('终点瞬时相同 ≠ 全程相同',540,1282,33);
  };
  HERO.boundary=S=>{
    const limit=S.B(1,.65),u=S.u;
    fade(1-limit,()=>{
      L('终点这一刻',540,303,39);gauge(299,524,142,.7,A);gauge(781,524,142,.7,B);L('甲',299,725,34,A);L('乙',781,725,34,B);
      timingBars(1,true);L('瞬时相同 ≠ 平均相同',540,1285,35);
    });
    fade(limit,()=>{
      const x0=185,x1=909,y0=1118,yTop=465,yLimit=735,p=clamp((S.t-S.cues[1].t0)/Math.max(2,S.cues[1].dur*.63));
      L('均速合规 ≠ 每刻合规',540,306,39);L('速度变化示意',540,403,30,COL.dim);
      line(x0,yTop,x0,y0,COL.dim,4);line(x0,y0,x1,y0,COL.dim,4);L('车速',206,447,31);L('时间 →',795,1191,32);
      line(x0,yLimit,x1,yLimit,COL.hot,4,1,[12,10]);L('限速',850,yLimit-37,32,COL.hot);
      const fn=q=>.49+.62*Math.exp(-Math.pow((q-.46)/.18,2));
      const yy=q=>y0-fn(q)*390;
      ctx.lineWidth=8;ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=COL.accent;ctx.beginPath();for(let i=0;i<=160*p;i++){const q=i/160;const x=lerp(x0,x1,q),y=yy(q);i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();circle(lerp(x0,x1,p),yy(p),11,COL.accent);
      // 均值0.687左右；阈值约0.982。均值在限速下而一小段越线，仅说明数学边界。
      line(x0,y0-.687*390,x1,y0-.687*390,COL.blue,4,.8,[5,9]);L('全程平均',700,y0-.687*390+45,32,COL.blue);
      fade(S.W(1,'每一刻',.5),()=>{circle(lerp(x0,x1,.46),yy(.46),43,COL.hot,4);});
      L('全程平稳遵守限速',540,1280,36);
    });
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/930,b.h/800);
    posterBg('#137EA2','#124567',{x:cx,y:cy,rays:0});
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    // 驾驶舱实物特写；不把道路图、计时公式当海报主体。
    fillR({x:-446,y:-367,w:892,h:760},'#88B5C6',40);
    ctx.save();rr({x:-440,y:-361,w:880,h:748},34);ctx.clip();
    ctx.fillStyle='#536F78';ctx.beginPath();ctx.moveTo(-61,-308);ctx.lineTo(61,-308);ctx.lineTo(420,-70);ctx.lineTo(-420,-70);ctx.closePath();ctx.fill();
    line(0,-290,0,-237,'#F1EBDB',9);line(0,-202,0,-115,'#F1EBDB',15);
    line(-250,-315,-250,-180,METAL,10);line(-250,-302,278,-302,METAL,10);camera(252,-271,.75,.7);
    fillR({x:-141,y:-329,w:282,h:70},'#276E62',8);L('区间测速终点',0,-294,36,'#ECF5F0');
    fillR({x:-450,y:-74,w:900,h:480},'#344B59',37);line(-420,-55,420,-55,METAL,3,.55);
    gauge(0,23,191,.7,A,true);wheel(0,219,290);
    for(let s of [-1,1])for(let j=0;j<3;j++)line(s*250,18+j*15,s*377,18+j*15,RUBBER,6,.9);
    ctx.restore();ctx.restore();
  };
})();
