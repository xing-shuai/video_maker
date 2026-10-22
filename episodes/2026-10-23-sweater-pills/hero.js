'use strict';
// 固定种子的二维纤维路径示意，不是显微实测，也不宣称一次摩擦即可成球。
(() => {
  const wool='#B88669', light='#DDB69A', dark='#765340', skin='#EDBE9D';
  const fade=(a,f)=>{if(a<.002)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  const text=(s,x,y,c=COL.ink,z=36)=>txt(s,x,y,{size:z,weight:800,color:c,align:'center',base:'middle'});
  function stroke(points,c,w=4,p=1){ctx.save();ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=c;ctx.beginPath();let n=Math.max(1,Math.floor((points.length-1)*clamp(p)));points.slice(0,n+1).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.restore();}
  function knit(r,scale=1){
    const dx=29*scale,dy=36*scale;ctx.save();ctx.beginPath();ctx.rect(r.x,r.y,r.w,r.h);ctx.clip();
    for(let row=-1;row<r.h/dy+1;row++)for(let col=0;col<r.w/dx+1;col++){
      const x=r.x+col*dx+(row%2)*2,y=r.y+row*dy;
      stroke([[x+3,y+2],[x+dx*.49,y+dy*.86],[x+dx-3,y+2]],rgba(dark,.42),3*scale);
      stroke([[x+7,y+3],[x+dx*.49,y+dy*.65]],rgba(light,.65),2*scale);
    }ctx.restore();
  }
  function ball(x,y,r,seed=1,a=1){
    ctx.save();ctx.translate(x,y);ctx.globalAlpha*=a;
    // 不画圆形硬边和同心环：毛球是参差的绒团，不是带孔纽扣。
    for(let j=0;j<11;j++){
      const ang=h1(seed*31+j*4)*Math.PI*2,rr=r*(.42+.37*h1(seed*13+j));
      ctx.fillStyle=mix(wool,dark,.1+.23*h1(seed+j));
      ell(Math.cos(ang)*r*.32,Math.sin(ang)*r*.30,rr,rr*.82);
    }
    for(let j=0;j<13;j++){
      const pts=[],ang=h1(seed*17+j)*Math.PI*2,ox=(h1(seed*9+j)-.5)*r*.8,oy=(h1(seed*5+j)-.5)*r*.8;
      for(let i=0;i<28;i++){const t=i/27,px=(t-.5)*r*1.48,py=Math.sin(t*Math.PI*(2.1+h1(seed+j)*2)+j)*r*.27;pts.push([ox+px*Math.cos(ang)-py*Math.sin(ang),oy+px*Math.sin(ang)+py*Math.cos(ang)]);}
      stroke(pts,j%3?light:dark,Math.max(1.3,r*.065));
    }
    for(let j=0;j<21;j++){const t=j*Math.PI*2/21+.18*h1(seed+j),ext=r+4+6*h1(seed*3+j);stroke([[Math.cos(t)*r*.67,Math.sin(t)*r*.67],[Math.cos(t)*ext,Math.sin(t)*ext]],j%2?dark:light,1.7);}
    ctx.restore();
  }
  function sweater(x,y,k,turn=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    const outline=()=>{ctx.beginPath();ctx.moveTo(-150,-360);ctx.lineTo(-320,-305);ctx.quadraticCurveTo(-337,-300,-350,-270);ctx.lineTo(-450,205);ctx.lineTo(-320,250);ctx.lineTo(-230,-15);ctx.lineTo(-230,390);ctx.quadraticCurveTo(-230,420,-205,420);ctx.lineTo(205,420);ctx.quadraticCurveTo(230,420,230,390);ctx.lineTo(230,-15);ctx.lineTo(320,250);ctx.lineTo(450,205);ctx.lineTo(350,-270);ctx.quadraticCurveTo(337,-300,320,-305);ctx.lineTo(150,-360);ctx.closePath();};
    ctx.save();outline();ctx.clip();const g=ctx.createLinearGradient(-460,-100,460,120);g.addColorStop(0,wool);g.addColorStop(.45,light);g.addColorStop(1,wool);ctx.fillStyle=g;ctx.fillRect(-460,-370,920,810);knit({x:-460,y:-365,w:920,h:800},1.2);
    fillR({x:-230,y:355,w:460,h:65},wool);for(let i=-218;i<230;i+=17)stroke([[i,360],[i,420]],dark,3);
    ctx.restore();
    // 明确的罗纹领口、袖口与拼缝，保持前后同一衣服。
    ctx.fillStyle=dark;ctx.beginPath();ctx.ellipse(0,-338,140,83,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=wool;ctx.beginPath();ctx.ellipse(0,-319,136,68,0,0,Math.PI);ctx.lineTo(-136,-319);ctx.fill();
    for(let i=-115;i<=115;i+=15){const v=i/130;stroke([[i,-318],[i,-291+29*Math.sqrt(1-v*v)]],light,4);}
    [[-385,224,-.33],[385,224,.33]].forEach(([cx,cy,a])=>{ctx.save();ctx.translate(cx,cy);ctx.rotate(a);fillR({x:-66,y:-23,w:132,h:57},dark,4);for(let j=-55;j<65;j+=14)stroke([[j,-19],[j,31]],light,3);ctx.restore();});
    stroke([[-230,-282],[-230,-12]],dark,4);stroke([[230,-282],[230,-12]],dark,4);
    // 起球区域在右袖，胸前保持平整，贯穿全片。
    const pills=[[356,-20,17],[380,43,22],[331,87,19],[403,113,15],[353,162,23],[323,28,12],[414,47,14]];
    pills.forEach(([xx,yy,rr],i)=>ball(xx,yy,rr,i+3,.4+.6*turn));
    ctx.restore();
  }
  HERO.moment=S=>{
    const close=S.moment==='close',u=S.u,turn=close?1:E.io(clamp((u-.45)/1.9)),move=close?0:42*Math.sin(clamp(u/2.6)*Math.PI);
    const camera=close?1.21:1+.21*E.io(clamp((u-.5)/2.2));
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();
    const bg=ctx.createLinearGradient(0,240,1080,1300);bg.addColorStop(0,'#386F73');bg.addColorStop(1,'#224B60');ctx.fillStyle=bg;ctx.fillRect(0,240,W,1100);
    // 衣柜框和衣杆作生活背景，主角占安全区大半。
    fillR({x:25,y:270,w:34,h:1070},'#795C48');fillR({x:1020,y:270,w:34,h:1070},'#795C48');stroke([[62,310],[1018,310]],'#B7C3C0',12);
    // 镜头向袖子等比推近，衣服和衣架同组运动，不拉伸任何轮廓。
    ctx.save();ctx.translate(720,760);ctx.scale(camera,camera);ctx.translate(-720,-760);
    stroke([[540,312],[540,342],[324,390],[756,390],[540,342]],'#CEBEA1',7);
    ctx.save();ctx.translate(510,780-move);ctx.rotate(close?0:lerp(-.14,.025,turn)+.018*Math.sin(u*1.3));sweater(0,0,.96,1);ctx.restore();ctx.restore();
    // 手沿明显的上移轨迹指向已有毛球，不暗示搓一下就瞬间成球。
    ctx.save();ctx.translate(-turn*40,-turn*240);fit({x:745,y:1215,w:230,h:285},ART.point.w,ART.point.h,()=>ART.point.draw({sleeve:'#3B637D'}),'bottom');ctx.restore();
    if(!close&&u>2.7&&u<6.0){img('sweater',{x:92,y:350,w:300,h:215},{fit:'cover',rad:12});pill('毛衣 · 实拍',242,600,{align:'center',size:30,h:50,bg:COL.panel,color:COL.ink});credit('sweater',970,1304,{size:28});}
    ctx.restore();
  };
  function cloth(r){fillR(r,wool,12);knit(r,1.25);}
  function yarn(x,y,w,pull=0,coil=0,u=0,reveal=1){
    // 纱线的多根纤维是固定路径；沿路径显露松出的末端和缠结，不扭曲整块布。
    for(let j=0;j<13;j++){
      const pts=[];for(let i=0;i<=100;i++){const t=i/100;pts.push([x+t*w,y+(j-6)*5+Math.sin(t*Math.PI*5+j*.48)*15]);}stroke(pts,j%3?dark:light,5,reveal);
    }
    const ends=[[.25,-92],[.38,-153],[.5,-126],[.63,-174],[.74,-108]];
    ends.forEach(([f,h],i)=>{const pts=[];for(let j=0;j<=44;j++){const t=j/44;pts.push([x+w*f+t*24+Math.sin(t*2+i)*14,y+h*t]);}stroke(pts,i%2?COL.accent:dark,5,pull);});
    if(coil>0){fade(coil,()=>{ends.forEach(([f,h],i)=>{stroke([[x+w*f+18,y+h*.9],[x+w*.51,y-165]],dark,4);});ball(x+w*.51,y-180,70,7);});}
    if(pull>.1){const sx=x+90+(Math.sin(u*2.6)+1)*(w-180)/2;arrow(sx-55,y+100,sx+55,y+100,COL.accent,6,1,18);}
  }
  HERO.fibres=S=>{
    const zoom=E.out(S.B(0,1.2)),pull=S.W(1,'纤维末端',1.4),coil=S.W(2,'缠住',1.4),named=S.W(3,'起毛起球',.5);
    text('同一只袖子',540,290);
    ctx.save();ctx.beginPath();ctx.rect(85,340,910,350);ctx.clip();sweater(520,620,.95,1);ctx.restore();
    ctx.strokeStyle=COL.accent;ctx.lineWidth=6;ctx.beginPath();ctx.arc(861,637,53,0,Math.PI*2);ctx.stroke();
    arrow(828,680,600,743,COL.accent,5,zoom,18);
    const r={x:105,y:820,w:870,h:440};cloth(r);
    fade(zoom,()=>{yarn(155,1105,760,pull,coil,S.u,clamp(S.u/4));});
    // 指出正在放大的纱线，沿真实路径移动的高亮不是布面形变。
    const scan=(S.u%3.4)/3.4;ctx.fillStyle=COL.accent;ell(155+scan*760,1105+Math.sin(scan*Math.PI*5+2.88)*15,7,7);
    pill(coil>.5?'毛羽缠成球':pull>.2?'露出的纤维末端':'一根纱线 = 许多纤维',540,778,{align:'center',size:34,h:62,bg:COL.panel,color:COL.ink});
    fade(named,()=>{pill('起毛起球',540,365,{align:'center',size:40,h:70,bg:COL.accent,color:COL.on});});
  };
  HERO.anchor=S=>{
    const linked=S.W(0,'纤维连着',.6),rub=S.W(1,'蹭',.6),limit=S.B(2,.6);
    text('毛球还连着布面',540,290);
    cloth({x:140,y:650,w:800,h:175});
    for(let i=0;i<4;i++)stroke([[410+i*29,675],[470+i*17,593],[540+(i-1.5)*18,510]],i%2?COL.accent:dark,5);
    ball(540,470,96,7);fade(linked,()=>{pill('连接纤维',780,575,{align:'center',size:35,h:62,bg:COL.panel,color:COL.ink});arrow(730,604,592,624,COL.accent,5,1,16);});
    // 下半屏仍是同一件毛衣的两个部位，不另开质量判断题。
    const a={x:104,y:950,w:390,h:290},b={x:586,y:950,w:390,h:290};cloth(a);cloth(b);
    [[652,1024,23],[745,1130,30],[896,1070,26],[820,992,21],[650,1195,20]].forEach(([x,y,r],i)=>ball(x,y,r,i+2));
    text('胸前',298,897,COL.ink,36);text('袖子',782,897,COL.ink,36);
    fade(rub,()=>{const d=45*Math.sin(S.u*2.7);arrow(670+d,1269,864+d,1269,COL.accent,6,1,18);});
    const shine=(S.u%3)/3;ctx.fillStyle=COL.accent;ell(410+130*shine,675-165*shine,7,7);
    fade(limit,()=>{pill('不能只凭毛球判质量',540,355,{align:'center',size:35,h:65,bg:COL.accent,color:COL.on});});
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/900,b.h/760);
    posterBg('#7450C4','#3E226E',{x:cx,y:cy,rays:0});ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    // 一段带罗纹袖口的袖子，毛球是主角，不画抽象原理图。
    ctx.save();ctx.rotate(-.18);cloth({x:-340,y:-310,w:680,h:570});fillR({x:-340,y:240,w:680,h:115},dark,12);for(let j=-320;j<340;j+=26)stroke([[j,251],[j,344]],light,8);
    [[-210,-180,40],[100,-140,50],[-80,60,48],[235,70,35],[-225,125,30],[170,-280,29]].forEach(([x,y,r],i)=>ball(x,y,r,i+1));ctx.restore();ctx.restore();
  };
})();
