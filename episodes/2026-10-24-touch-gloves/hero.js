'use strict';
// 平面触点/电容变化示意，不是电极尺寸、强度或阈值的实测图。
(() => {
  const skin='#E9B992', knit='#254A62';
  const L=(s,x,y,c=COL.ink,size=36)=>txt(s,x,y,{size,weight:800,color:c,align:'center',base:'middle'});
  function path(points,c,w=4){ctx.save();ctx.lineWidth=w;ctx.strokeStyle=c;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke();ctx.restore();}
  function fade(a,f){if(a<.005)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();}
  function finger(x,y,k,glove=false,patch=false){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(-.10);
    const g=ctx.createLinearGradient(-100,0,150,380);g.addColorStop(0,glove?'#47718B':'#F9D6B3');g.addColorStop(1,glove?knit:skin);
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-38,245);ctx.lineTo(-38,40);ctx.bezierCurveTo(-39,-10,35,-14,38,38);ctx.lineTo(42,169);ctx.bezierCurveTo(77,142,104,154,116,184);ctx.bezierCurveTo(148,163,170,187,173,218);ctx.bezierCurveTo(207,211,225,241,224,274);ctx.lineTo(204,381);ctx.lineTo(188,500);ctx.lineTo(-65,500);ctx.lineTo(-81,371);ctx.bezierCurveTo(-114,349,-156,282,-178,248);ctx.bezierCurveTo(-196,219,-158,195,-134,218);ctx.lineTo(-38,296);ctx.closePath();ctx.fill();
    path([[44,205],[50,277]],glove?'#8BA5B5':'#B98569',3);path([[114,218],[119,282]],glove?'#8BA5B5':'#B98569',3);path([[174,250],[170,297]],glove?'#8BA5B5':'#B98569',3);
    if(glove){for(let j=0;j<12;j++)for(let i=0;i<4;i++){const yy=43+j*32,xx=-24+i*15;path([[xx-4,yy-5],[xx,yy],[xx+4,yy-5]],rgba('#B4C8D0',.6),2);}for(let i=0;i<9;i++)path([[-55+i*29,409],[-54+i*29,495]],'#69889C',3);}
    else{ctx.fillStyle='#FBE0CA';ctx.beginPath();ctx.ellipse(0,40,22,30,0,0,Math.PI*2);ctx.fill();path([[-29,143],[22,145]],'#BD917A',3);}
    if(patch){ctx.fillStyle='#AEB7BC';ctx.beginPath();ctx.ellipse(0,48,30,38,0,0,Math.PI*2);ctx.fill();for(let i=0;i<5;i++)path([[-22,24+i*10],[22,24+i*10]],'#5B727F',2);}
    ctx.restore();
  }
  function phone(x,y,k,scroll=0,grid=false){
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    const g=ctx.createLinearGradient(-260,0,260,0);g.addColorStop(0,'#88969C');g.addColorStop(.08,'#283A46');g.addColorStop(.5,'#465B67');g.addColorStop(1,'#152A36');ctx.fillStyle=g;rr({x:-260,y:-450,w:520,h:900},55);ctx.fill();
    fillR({x:-240,y:-425,w:480,h:850},COL.panel,40);fillR({x:-70,y:-410,w:140,h:20},'#192D3A',10);
    if(!grid){ctx.save();rr({x:-220,y:-342,w:440,h:696},12);ctx.clip();for(let i=-1;i<8;i++){const yy=-310+i*145-scroll;fillR({x:-192,y:yy,w:105,h:105},i===2?COL.accent:COL.blue,16,i===2?.95:.35);fillR({x:-62,y:yy+8,w:240,h:15},COL.ink,7,.6);fillR({x:-62,y:yy+45,w:190,h:11},COL.dim,5,.5);fillR({x:-62,y:yy+76,w:140,h:11},COL.dim,5,.4);}ctx.restore();}
    fillR({x:-72,y:393,w:144,h:8},COL.ink,4);path([[-265,-210],[-265,-120]],'#7F949D',5);path([[265,-170],[265,-80]],'#7F949D',5);
    ctx.restore();
  }
  HERO.moment=S=>{
    const close=S.moment==='close',u=close?2.2:S.u;
    const p=E.io(clamp((u-.65)/1.25)),again=close?0:Math.sin(clamp((u-2.2)/1.2)*Math.PI)*25;
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();
    const g=ctx.createLinearGradient(0,240,0,1340);g.addColorStop(0,'#21829A');g.addColorStop(1,'#2F6A72');ctx.fillStyle=g;ctx.fillRect(0,240,W,1100);
    // 街边窗框与座椅只交代环境，主角是同一手机裸手/戴手套的两种状态。
    path([[0,430],[1080,430]],'#82C5CB',9);path([[70,240],[70,1100]],'#5FABB7',16);path([[1020,240],[1020,1100]],'#5FABB7',16);fillR({x:0,y:1130,w:W,h:210},'#9A795D',0);
    phone(302,780,.76,310*p);phone(778,780,.76,0);
    finger(315,934-160*p,.69,false);finger(791,934-160*p+again,.69,true);
    if(!close&&u>3.2&&u<7.1){img('glove_phone',{x:130,y:270,w:820,h:245},{fit:'cover',rad:16,focus:[.5,.51]});pill('手套与手机 · 实拍',540,542,{align:'center',size:30,bg:COL.panel,color:COL.ink,h:48});credit('glove_phone',978,1308,{size:24});}
    ctx.restore();
  };
  function grid(x,y,w,h,px,py,strength,reveal=1){
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    // 正交感应网的信号变化画成平面热区；不是电流穿透玻璃。
    for(let i=0;i<7;i++){const xx=x+i*w/6;path([[xx,y],[xx,y+h*reveal]],COL.dim,3);}
    for(let j=0;j<10;j++){const yy=y+j*h/9;path([[x,yy],[x+w*reveal,yy]],COL.dim,3);}
    for(let i=0;i<7;i++)for(let j=0;j<10;j++){const xx=x+i*w/6,yy=y+j*h/9,d=Math.hypot((xx-px)/70,(yy-py)/75),a=Math.exp(-d*d/2)*strength;ctx.fillStyle=mix(COL.panel,COL.accent,a);ell(xx,yy,8+10*a,8+10*a);}
    if(strength>.1){ctx.strokeStyle=rgba(COL.accent,.7*strength);ctx.lineWidth=5;ctx.beginPath();ctx.arc(px,py,38,0,Math.PI*2);ctx.stroke();}
    ctx.restore();
  }
  function meter(x,y,w,strength){
    fillR({x,y,w,h:30},COL.dim,15,.2);fillR({x,y,w:w*strength,h:30},COL.accent,15);line(x+w*.48,y-18,x+w*.48,y+48,COL.ink,3,1,[6,6]);
  }
  HERO.sense=S=>{
    const intro=E.out(S.B(0,.9)),net=S.W(1,'感应网',1.0),touch=S.W(1,'改变',.6),det=S.W(2,'判断',.4),move=S.W(3,'一路移动',1.5);
    const live=Math.max(.55*S.W(0,'感应',.8),touch);
    L(net>.3?'感应网 · 平面示意':'轻触，不是压下去',540,296);
    const px=540+80*Math.sin(S.u*1.8)*move,py=850-230*move;
    phone(540,780,.91,0,true);
    fade(move,()=>phone(540,780,.91,155*move,false));
    fade(1-.65*move,()=>grid(355,470,370,625,px,py,live,intro));
    finger(px,py-15+140*(1-intro),.48,false);
    fade(det,()=>{pill('电容变化',540,1181,{align:'center',size:38,bg:COL.accent,color:COL.on,h:64});});
    if(det<.9){L('触点附近的信号',540,1210,COL.ink,34);}
    fade(move,()=>{arrow(765,900,765,660,COL.accent,7,1,22);L('触点跟着手指走',540,1283,COL.ink,32);});
  };
  HERO.glove=S=>{
    const glass=S.W(1,'玻璃',.5),patch=S.W(2,'导电材料',.7);
    L('同一块屏幕，比较触摸信号',540,300,COL.ink,36);
    phone(302,725,.72,0,true);phone(778,725,.72,0,true);
    const yy=730+45*Math.sin(S.u*1.6);grid(165,440,274,550,310,yy,.95);grid(641,440,274,550,786,yy,lerp(.14,.85,patch));
    // 盖板保持在原来的屏幕位置，用高亮外缘和反光线指认，不画电流穿透。
    fade(glass*(1-patch),()=>{
      [140,616].forEach(x=>{
        strokeR({x,y:432,w:324,h:587},COL.accent,6,20);
        path([[x+218,457],[x+292,531]],rgba(COL.accent,.65),5);
        path([[x+242,455],[x+299,512]],rgba(COL.accent,.45),3);
      });
    });
    finger(315,yy-10,.60,false);finger(791,yy-10,.60,true,patch>.8);
    L('裸手',300,1093);L(patch>.5?'导电指尖':'普通厚手套',778,1093,COL.accent,34);
    meter(140,1170,350,.86);meter(590,1170,350,lerp(.17,.84,patch));L('识别线仅为示意',540,1264,COL.dim,30);
    fade(glass*(1-patch),()=>{
      pill('玻璃盖板 · 绝缘',540,366,{align:'center',size:34,bg:COL.panel,border:COL.ink,color:COL.ink,h:60});
      path([[432,397],[165,416],[165,448]],COL.accent,4);
      path([[648,397],[641,416],[641,448]],COL.accent,4);
    });
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/870,b.h/850);
    posterBg('#159BBA','#03485C',{x:cx,y:cy,rays:0});ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    phone(-65,-5,.88,0);finger(58,42,.88,true);ctx.restore();
  };
})();
