'use strict';
// 射频传播与散热是两套示意：蓝色波纹只示意无线信号，红色向上曲线只示意热。
// 波长、强度与人群图标均非实测，不画粒子撞击基因链，不以低光子能量推出绝对安全。
(() => {
  const TAU=Math.PI*2;
  const label=(s,x,y,size=36,color=COL.ink)=>txt(s,x,y,{size,weight:800,color,align:'center',base:'middle'});
  const fade=(a,f)=>{if(a<.001)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  const oval=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fillStyle=c;ctx.fill();};
  function pillow(x,y,k=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    oval(0,128,360,38,rgba(COL.ink,.11));
    ctx.beginPath();ctx.moveTo(-335,-151);ctx.bezierCurveTo(-398,-55,-372,103,-335,151);ctx.bezierCurveTo(-125,178,164,183,335,145);ctx.bezierCurveTo(374,40,374,-72,334,-151);ctx.bezierCurveTo(144,-181,-128,-182,-335,-151);ctx.closePath();ctx.fillStyle=COL.panel;ctx.fill();
    ctx.beginPath();ctx.moveTo(-312,-133);ctx.bezierCurveTo(-344,-43,-340,62,-311,128);ctx.bezierCurveTo(-120,150,138,153,310,123);ctx.bezierCurveTo(340,38,340,-61,309,-132);ctx.bezierCurveTo(130,-153,-130,-153,-312,-133);ctx.closePath();ctx.strokeStyle=COL.dim;ctx.lineWidth=3;ctx.stroke();
    for(const sign of [-1,1]){line(sign*305,-130,sign*267,-98,COL.faint,3);line(sign*304,125,sign*260,97,COL.faint,3);}ctx.restore();
  }
  function phone(x,y,k=1,on=0,note=0,charge=0,angle=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(k,k);
    oval(8,305,163,22,rgba(COL.ink,.14));
    fillR({x:-155,y:-294,w:310,h:600},COL.dim,44);
    fillR({x:-151,y:-300,w:302,h:597},COL.ink,44);
    fillR({x:-137,y:-282,w:274,h:556},mix(COL.ink,COL.blue,.12+.75*on),32);
    line(-154,-183,-154,-118,COL.ink,8);line(154,-149,154,-68,COL.ink,8);
    fillR({x:-47,y:-267,w:94,h:15},COL.ink,8);oval(68,-259,6,6,COL.dim);
    line(-51,253,51,253,mix(COL.dim,COL.panel,on*.7),5);
    fade(on,()=>{
      for(let i=0;i<3;i++)fillR({x:77+i*13,y:-246-i*5,w:7,h:10+i*5},COL.panel,2);
      fillR({x:64,y:-220,w:46,h:18},COL.panel,4);fillR({x:68,y:-216,w:30,h:10},COL.mint,2);
      for(let i=0;i<4;i++)for(let j=0;j<3;j++)fillR({x:-109+j*82,y:36+i*43,w:54,h:25},[COL.mint,COL.sun,COL.accent2][(i+j)%3],7,.55);
    });
    fade(note,()=>{
      fillR({x:-118,y:-152,w:236,h:100},COL.panel,17);
      fillR({x:-99,y:-131,w:40,h:37},COL.mint,9);
      line(-45,-125,87,-125,COL.ink,5);line(-45,-103,60,-103,COL.dim,4);
      line(-99,-79,78,-79,COL.faint,3);
    });
    if(charge){
      fillR({x:-28,y:291,w:56,h:42},COL.panel,9);
      ctx.beginPath();ctx.moveTo(0,333);ctx.bezierCurveTo(0,422,182,368,194,466);ctx.strokeStyle=COL.dim;ctx.lineWidth=12;ctx.stroke();
      ctx.beginPath();ctx.moveTo(0,333);ctx.bezierCurveTo(0,422,182,368,194,466);ctx.strokeStyle=COL.panel;ctx.lineWidth=6;ctx.stroke();
    }
    ctx.restore();
  }
  function hand(x,y,k=1,rot=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(k,k);
    const skin='#D7A47C',shade='#BE8763';
    // 刚性平移、旋转整只手，指节轮廓不随动作拉伸。
    ctx.beginPath();ctx.moveTo(-85,240);ctx.lineTo(-81,24);ctx.bezierCurveTo(-80,-25,-49,-73,-29,-100);ctx.bezierCurveTo(-13,-123,8,-106,1,-82);ctx.lineTo(-13,-31);ctx.lineTo(49,-81);ctx.bezierCurveTo(69,-96,90,-82,76,-62);ctx.lineTo(38,-20);ctx.bezierCurveTo(110,-26,113,11,79,30);ctx.bezierCurveTo(119,48,105,74,76,80);ctx.bezierCurveTo(105,107,78,128,59,129);ctx.lineTo(58,240);ctx.closePath();ctx.fillStyle=skin;ctx.fill();
    line(-46,23,-12,44,shade,3);line(5,66,54,60,shade,3);line(12,98,55,94,shade,3);
    fillR({x:-98,y:179,w:178,h:100},COL.accent,13);line(-82,194,62,194,COL.panel,4,.6);ctx.restore();
  }
  function bed(){
    fillR({x:0,y:240,w:W,h:1100},mix(COL.blue,COL.panel,.53));
    fillR({x:60,y:260,w:960,h:140},COL.accent,26);
    for(let i=0;i<4;i++)line(90,315+i*20,990,315+i*20,COL.panel,2,.17);
    fillR({x:0,y:444,w:W,h:896},mix(COL.blue,COL.panel,.25),60);
    for(let i=0;i<8;i++)line(-100+i*200,630,100+i*200,1340,COL.panel,3,.25);
  }
  function table(x=730,y=1050,w=300,h=210){
    fillR({x,y,w,h},COL.sun,15);fillR({x:x+10,y:y+24,w:w-20,h:h-50},mix(COL.sun,COL.panel,.2),9);
    line(x+20,y+48,x+w-20,y+48,COL.dim,3);fillR({x:x+w*.4,y:y+75,w:w*.2,h:9},COL.ink,4);
    fillR({x:x+15,y:y+h-5,w:20,h:55},COL.ink,5);fillR({x:x+w-35,y:y+h-5,w:20,h:55},COL.ink,5);
  }
  function waves(x,y,u,alpha=1,dir=1){
    fade(alpha,()=>{for(let i=0;i<4;i++){
      const p=(u*.5+i/4)%1,r=36+p*225;
      ctx.beginPath();ctx.arc(x,y,r,dir===1?-.7:Math.PI-.7,dir===1?.7:Math.PI+.7);ctx.strokeStyle=rgba(COL.blue,(1-p)*.8);ctx.lineWidth=5;ctx.stroke();
    }});
  }
  function antenna(x,y,k=1){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    ctx.beginPath();ctx.moveTo(-67,128);ctx.lineTo(0,-133);ctx.lineTo(67,128);ctx.closePath();ctx.strokeStyle=COL.ink;ctx.lineWidth=8;ctx.stroke();
    for(let i=0;i<4;i++)line(-17-i*13,-75+i*52,17+i*13,-75+i*52,COL.ink,5);
    line(-46,-130,46,-130,COL.ink,7);fillR({x:-79,y:-165,w:33,h:100},COL.accent,9);fillR({x:46,y:-165,w:33,h:100},COL.accent,9);ctx.restore();
  }
  function waveRow(y,fast,u,c){
    ctx.save();ctx.beginPath();ctx.rect(320,y-80,570,160);ctx.clip();ctx.beginPath();
    for(let i=0;i<=145;i++){const x=320+i*4,yy=y+Math.sin(i/(fast?2.8:16)-u*3)*34;i?ctx.lineTo(x,yy):ctx.moveTo(x,yy);}ctx.strokeStyle=c;ctx.lineWidth=6;ctx.stroke();ctx.restore();
  }
  function heat(x,y,u,covered=0){
    for(let i=0;i<4;i++){
      const p=(u*.23+i/4)%1,top=covered?Math.min(p,.45):p;
      ctx.beginPath();for(let j=0;j<15;j++){
        const yy=y-top*160-j*4,xx=x+(i-1.5)*46+Math.sin(j*.45-u*2+i)*9;j?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);
      }ctx.strokeStyle=rgba(COL.hot,(1-p)*.7);ctx.lineWidth=6;ctx.stroke();
    }
  }
  function research(x,y,k,u){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    fillR({x:-245,y:-167,w:490,h:338},COL.panel,17);
    fillR({x:-228,y:-148,w:456,h:62},COL.blue,10);label('人群研究',0,-116,37,COL.on);
    for(let i=0;i<5;i++){
      const xx=-168+i*84;oval(xx,-20,17,17,COL.dim);fillR({x:xx-22,y:4,w:44,h:69},COL.dim,12);
      line(xx-13,76,xx-13,112,COL.dim,10);line(xx+13,76,xx+13,112,COL.dim,10);
    }
    const sweep=(u*.14)%1;fillR({x:-217+sweep*416,y:-64,w:20,h:192},COL.blue,6,.13);ctx.restore();
  }
  HERO.moment=S=>{
    const close=S.moment==='close',u=S.u;
    const off=clamp((u-.70)/.40),notify=close?0:clamp((u-1.80)/.30),rest=E.io(clamp((u-.80)/1.70));
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();bed();pillow(490,645,1.25);
    if(close){table(704,1015,330,240);phone(865,864,.57,0,0,1,-.12);hand(730,1180,.75,-.3);}
    else{
      phone(lerp(585,592,rest),lerp(855,792,rest),1.19,Math.max(1-off,notify*.7),notify,0,-.13);
      hand(lerp(787,844,rest),lerp(1060,1155,rest),1.02,-.35);
      fade(clamp((u-.02)/.13)*clamp((3.7-u)/.4),()=>{
        img('phone',{x:85,y:255,w:360,h:241},{fit:'contain',rad:12});
        label('手机 · 实拍',265,521,30);credit('phone',998,1304,{size:30});
      });
    }
    ctx.restore();
  };
  HERO.radio=S=>{
    const energy=S.W(1,'每一份',.7),study=S.W(2,'实际研究',.7);
    label('黑屏 ≠ 断了信号',540,310,44);
    pillow(300,692,.60);phone(315,601,.76,.12,.6,0,-.06);antenna(799,572,.68);
    waves(424,500,S.u,1-energy*.72);waves(743,500,S.u+.6,1-energy*.72,-1);
    label('手机',310,873,34);label('网络',800,755,34);
    fade(1-energy,()=>{
      label('无线电波',650,870,41,COL.blue);waveRow(1050,false,S.u,COL.blue);
      fillR({x:160,y:1014,w:104,h:73},COL.panel,9);line(166,1020,212,1057,COL.blue,4);line(212,1057,258,1020,COL.blue,4);
      label('传信号',600,1153,39,COL.blue);label('波纹是示意，不是可见光',540,1275,29,COL.dim);
    });
    fade(energy*(1-study),()=>{
      label('手机电波',188,1030,35,COL.blue);waveRow(1025,false,S.u,COL.blue);
      label('每份能量低',618,1090,34,COL.blue);
      label('X光',188,1198,35,COL.hot);waveRow(1190,true,S.u,COL.hot);
      label('每份能量高',618,1252,34,COL.hot);
    });
    fade(study,()=>{research(540,1080,.94,S.u);});
  };
  HERO.bedside=S=>{
    const evidence=S.t>=S.cues[1].t0,result=S.t>=S.cues[2].t0,limit=S.t>=S.cues[3].t0,distance=S.t>=S.cues[4].t0;
    if(!evidence){
      const pull=E.io(S.W(0,'别塞',1.1));
      label('充电别压在枕头下',540,308,44,COL.hot);
      fillR({x:85,y:450,w:910,h:776},mix(COL.blue,COL.panel,.45),40);
      phone(540,870,.83,.18,0,1,-.08);heat(540,637,S.u,1-pull);
      pillow(lerp(540,815,pull),lerp(700,500,pull),.50);
      fade(pull,()=>{label('把热散出去',540,1266,38,COL.hot);});
      // 红色只表示设备热，不表示射频或脑部损伤。
    }else if(!distance){
      pillow(540,535,1.13);phone(835,718,.56,0,0,0,-.1);
      research(500,1012,1.23,S.u);
      if(!result){label('用得久，有没有差别？',540,320,42);label('记录使用情况',540,1280,36,COL.blue);}
      else if(!limit){label('未见脑瘤风险明确增加',540,320,42);}
      else{label('研究还在继续',540,320,44);label('不等于任何用法都安全',540,1290,36,COL.hot);}
    }else{
      const move=E.io(S.W(4,'挪到',1.7));
      label('不放心，就放远些',540,310,44);
      fillR({x:70,y:439,w:940,h:850},mix(COL.blue,COL.panel,.42),35);
      pillow(355,665,.75);table(712,1104,285,140);
      // 侧脸只是头部轮廓；手机移到床头柜，形状和大小不变。
      ctx.beginPath();ctx.ellipse(288,729,94,112,-.2,0,TAU);ctx.fillStyle='#D7A47C';ctx.fill();
      ctx.beginPath();ctx.arc(280,700,94,Math.PI,TAU);ctx.strokeStyle=COL.ink;ctx.lineWidth=23;ctx.stroke();line(317,721,340,726,COL.ink,4);
      ctx.beginPath();ctx.moveTo(344,734);ctx.lineTo(355,753);ctx.lineTo(343,758);ctx.strokeStyle=COL.dim;ctx.lineWidth=3;ctx.stroke();line(320,777,340,775,COL.dim,3);oval(207,747,13,23,'#BE8763');
      const x=lerp(519,860,move),y=lerp(795,1008,move);phone(x,y,.44,0,0,0,-.07);
      waves(x-69,y-80,S.u,lerp(.9,.2,move),-1);
      label(move>.6?'到身体的射频更少':'同一部手机',540,1255,37,COL.blue);
      label('定性示意 · 非实测',540,1311,28,COL.dim);
    }
  };
  HERO.cover=S=>{
    const b=S.box,k=Math.min(b.w/960,b.h/820),cx=b.x+b.w/2,cy=b.y+b.h/2;
    posterBg('#257B8E','#12546F',{x:cx,y:cy,rays:0});
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    pillow(-55,15,1.12);phone(61,3,.97,.7,1,0,-.18);hand(260,256,.85,-.35);
    ctx.restore();
  };
})();
