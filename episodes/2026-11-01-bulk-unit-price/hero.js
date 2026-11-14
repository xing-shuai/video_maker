'use strict';
// 一组作者构造的算术示例，不是商品实测或当日报价。
// 同款同品质以同一无品牌袋型/纸色/纹样表示；只刚体移动、转动、等比缩放。
(() => {
  const SKIN='#D9A67F', SEAM='#E9D8B1';
  const label=(s,x,y,size=36,c=COL.ink)=>txt(s,x,y,{size,weight:800,color:c,align:'center',base:'middle'});
  const fade=(a,f)=>{if(a<=0)return;ctx.save();ctx.globalAlpha*=clamp(a);f();ctx.restore();};
  const oval=(x,y,rx,ry,c,a=1)=>fade(a,()=>{ctx.fillStyle=c;ell(x,y,rx,ry);});
  function bag(x,y,k=1,rot=0,large=false,open=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(k,k);
    // 压合封边、立式袋底折边、两侧折线、无品牌窗形纸标。
    const w=large?232:188,h=large?342:268;
    ctx.beginPath();ctx.moveTo(-w/2+8,-h/2);ctx.lineTo(w/2-8,-h/2);ctx.lineTo(w/2+11,h/2-28);ctx.lineTo(w/2-6,h/2);ctx.lineTo(-w/2+5,h/2);ctx.lineTo(-w/2-10,h/2-29);ctx.closePath();ctx.fillStyle=COL.blue;ctx.fill();
    fillR({x:-w/2+12,y:-h/2+8,w:w-24,h:21},COL.ink,3);line(-w/2+15,-h/2+19,w/2-15,-h/2+19,SEAM,3,.65);
    fillR({x:-w/2+18,y:-h*.30,w:w-36,h:h*.50},COL.panel,16);
    // 包装窗与分摊小份用同一粒形，不画成薯条。食品形状不用于推断真实品类。
    fillR({x:-49,y:-31,w:98,h:78},mix(COL.sun,COL.panel,.35),9);
    for(let i=0;i<13;i++){ctx.save();ctx.translate(-33+(i%5)*17,-16+Math.floor(i/5)*18);ctx.rotate(-.3+(i%3)*.25);oval(0,0,7,5,COL.sun);ctx.restore();}
    line(-w/2+10,h/2-27,w/2-8,h/2-27,SEAM,4,.7);line(-w/2+22,-h/2+42,-w/2+12,h/2-39,COL.panel,4,.35);
    line(w/2-24,-h/2+43,w/2-12,h/2-37,COL.ink,5,.16);
    if(open>0){ctx.save();ctx.translate(0,-h/2+15);ctx.rotate(-.16*open);fillR({x:-w/2+10,y:-11,w:w-20,h:22},COL.blue,3);ctx.restore();}
    ctx.restore();
  }
  function palm(x,y,k=1,rot=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(k,k);
    // 指向货架的食指、合拢三指与相连腕掌。
    ctx.beginPath();ctx.moveTo(-37,178);ctx.lineTo(-43,61);ctx.bezierCurveTo(-65,37,-62,7,-47,-1);ctx.bezierCurveTo(-35,-6,-22,4,-19,20);ctx.lineTo(-15,-103);ctx.bezierCurveTo(-15,-131,14,-132,17,-103);ctx.lineTo(23,-8);ctx.bezierCurveTo(54,-28,78,4,69,40);ctx.lineTo(39,92);ctx.lineTo(40,178);ctx.closePath();ctx.fillStyle=SKIN;ctx.fill();
    for(let i=0;i<3;i++){fillR({x:15+i*11,y:4+i*15,w:39,h:32},SKIN,16);line(27+i*9,25+i*14,43+i*8,27+i*14,mix(SKIN,COL.ink,.27),2);}
    fillR({x:-43,y:155,w:87,h:30},COL.panel,5);fillR({x:-45,y:183,w:91,h:260},COL.accent,7);ctx.restore();
  }
  function shelf(){
    fillR({x:0,y:240,w:W,h:1100},mix(COL.blue,COL.bg,.53));
    for(let j=0;j<2;j++){const y=300+j*620;fillR({x:20,y,w:1040,h:38},COL.panel,5);line(20,y+39,1060,y+39,COL.ink,4,.18);}
    // 侧面货架孔、下方购物车栏杆，均只是生活背景。
    fillR({x:35,y:240,w:22,h:1080},COL.dim,3,.25);fillR({x:1022,y:240,w:22,h:1080},COL.dim,3,.25);
    for(let j=0;j<7;j++)fillR({x:39,y:350+j*125,w:14,h:15},COL.ink,3,.28);
    fillR({x:80,y:1159,w:920,h:19},COL.ink,6,.28);for(let i=0;i<7;i++)line(125+i*135,1178,164+i*123,1340,COL.ink,7,.2);
  }
  function shelfTag(x,y,price){
    fillR({x:x-127,y:y-51,w:254,h:102},COL.panel,5);
    label('每100g',x,y-21,32);label(price+'元',x,y+24,45);
  }
  HERO.moment=S=>{
    const close=S.moment==='close',u=S.u;
    // 0.3秒封面掀开后即开始伸手，1–2秒到达大袋前；不是静止的开场。
    const reach=close?1:E.io(clamp((u-.25)/1.25));
    const hesitate=close?0:E.io(clamp((u-1.5)/.7));
    const push=close?0:E.io(clamp((u-1.15)/.55))*(1-E.io(clamp((u-2.7)/.65)));
    ctx.save();ctx.beginPath();ctx.rect(0,240,W,1100);ctx.clip();shelf();
    bag(313,708,1.32,-.035,false);bag(737-push*65,670,1.35,.035,true);
    shelfTag(313,1010,4);shelfTag(737,1010,5);label('示意价',540,1112,34);
    const lookLeft=close?0:E.io(clamp((u-5.7)/1.0))*(1-E.io(clamp((u-9.8)/1.0)));
    palm(lerp(1100,933,reach)-hesitate*10-lookLeft*424-push*65,lerp(1390,1006,reach)+hesitate*14,.96,-.55);
    ctx.restore();
  };
  function base(){fillR({x:75,y:250,w:930,h:1055},mix(COL.panel,COL.bg,.42),30,.38);label('示意价 · 同款商品',540,313,39);}
  function coin(x,y,k=.8){ctx.save();ctx.translate(x,y);ctx.scale(k,k);oval(0,3,19,19,COL.hot);oval(0,0,19,19,COL.sun);oval(0,0,12,12,COL.sun);line(-6,0,6,0,COL.ink,2,.42);ctx.restore();}
  function portion(x,y,k=1,alpha=1){fade(alpha,()=>{ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    // 透明小份只是数学分摊单位，不暗示超市拆卖。
    fillR({x:-57,y:-46,w:114,h:92},COL.panel,12);fillR({x:-48,y:-35,w:96,h:61},mix(COL.sun,COL.panel,.35),9);
    for(let i=0;i<13;i++){ctx.save();ctx.translate(-33+(i%5)*17,-19+Math.floor(i/5)*15);ctx.rotate(-.3+(i%3)*.25);oval(0,0,7,5,COL.sun);ctx.restore();}
    line(-45,35,45,35,COL.ink,3,.2);ctx.restore();});}
  function portions(count,y,money,qtyP,costP,fromX,fromY){
    const gap=count===2?205:169,start=540-(count-1)*gap/2;
    for(let i=0;i<count;i++){
      const a=clamp(qtyP*1.5-i/count*.5),b=E.io(a),x=start+i*gap;
      portion(lerp(fromX,x,b),lerp(fromY,y,b),lerp(.4,1,b),clamp(a*3));
      const c=clamp(costP*1.55-i/count*.55);fade(c,()=>{for(let j=0;j<money;j++)coin(x+(j-(money-1)/2)*18,y+85,.61);});
    }
    if(qtyP>.96)label('每份100g',540,y-84,34);
    fade(costP,()=>label('每份'+money+'元',count===2?807:805,y+134,38));
  }
  HERO.divide=S=>{
    base();const small=E.io(S.W(1,'分成两份',1.1)),smallCost=E.io(S.W(1,'也平分',1.1));
    const big=E.io(S.W(2,'分成五份',1.45)),bigCost=E.io(S.W(2,'跟着平分',1.25));
    const cue0=S.t<S.cues[1].t0;
    bag(316,511,.77,-.04,false,small);bag(750,490,.76,.035,true,big);
    label('200g · 8元',316,666,41);label('500g · 25元',750,666,41);
    // 从同一袋里展开等份，钱随后沿同一路径分摊；结果保留到下一句。
    portions(2,864,4,small,smallCost,316,560);
    portions(5,1118,5,big,bigCost,750,560);
    if(cue0){const p=E.out(S.W(0,'每一百克',.45));fade(S.B(0,.7,.4),()=>{portion(540,1001,1.8);});fade(p,()=>label('100g',540,1160,77));}
    if(small>0&&small<1)arrow(316,700,390,766,COL.blue,5,small,14);
    if(big>0&&big<1)arrow(750,700,750,1010,COL.blue,5,big,14);
  };
  function comparison(S){
    // 相同数量两份固定大小，不能用大小本身再次混淆比较。
    portion(321,668,1.9);portion(759,668,1.9);
    label('小袋中100g',321,483,40);label('大袋中100g',759,483,40);
    const p=E.out(S.W(0,'并排',.65));
    fade(p,()=>{for(let j=0;j<4;j++)coin(321+(j-1.5)*43,834,1);for(let j=0;j<5;j++)coin(759+(j-2)*43,834,1);label('4元',321,956,91);label('5元',759,956,91);});
    line(540,542,540,1034,COL.ink,3,.14,[8,10]);
    return p;
  }
  HERO.equal=S=>{
    base();const stage=S.t<S.cues[1].t0?0:S.t<S.cues[2].t0?1:2;
    comparison(S);
    if(stage===0){fade(S.W(0,'更便宜',.5),()=>pill('这个例子里',540,1175,{size:42,bg:COL.sun,color:COL.ink,align:'center',h:72}));}
    if(stage===1){
      const p=E.out(S.W(1,'单位价',.4));fade(p,()=>pill('单位价',540,1163,{size:54,bg:COL.blue,color:COL.on,align:'center',h:89}));
      // 文字之外的小袋/大袋轮廓沿两份上方轻移，提醒看的是同量而非总包。
      const grow=E.io(S.W(1,'装得多',.7));bag(280-grow*20,1155,.42,-.1,false);bag(796+grow*20,1135,.47,.1,true);
    }
    if(stage===2){
      // 必要边界集中一屏：同款、实付价、一致的100g，逐一印在同一张价签上。
      fillR({x:133,y:1070,w:812,h:204},COL.panel,13);
      const a=E.out(S.W(2,'同款',.4)),b=E.out(S.W(2,'实付',.4)),c=E.out(S.W(2,'相同单位',.4));
      fade(a,()=>label('同款 · 品质一样',540,1111,40));
      fade(b,()=>label('实付价格',333,1200,38));fade(c,()=>label('相同单位',751,1200,38));
    }
  };
  HERO.cover=S=>{
    const b=S.box,cx=b.x+b.w/2,cy=b.y+b.h/2,k=Math.min(b.w/940,b.h/820);
    posterBg('#663DB2','#39266B',{x:cx,y:cy,rays:0});
    ctx.save();ctx.translate(cx,cy);ctx.scale(k,k);
    // 商品袋为唯一主题；同款大小对照和伸手动作，不拿虚构价钱做封面。
    bag(-220,-4,1.53,-.08,false);bag(190,-18,1.65,.065,true);
    palm(230,282,1.06,-.17);ctx.restore();
  };
})();
