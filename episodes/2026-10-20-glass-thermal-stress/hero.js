'use strict';
(() => {
 function line(ps,c,w=8){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ps.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke();}
 function cup(x,y,k,crack=0,mood='worried',level=.5){ctx.save();ctx.translate(x,y);ctx.scale(k,k);
 ctx.globalAlpha*=.35;ctx.fillStyle=COL.blue;ctx.beginPath();ctx.moveTo(-190,190-420*level);ctx.lineTo(190,190-420*level);ctx.lineTo(168,250);ctx.quadraticCurveTo(0,285,-168,250);ctx.closePath();ctx.fill();ctx.globalAlpha/=.35;
 line([[-205,-270],[-175,260],[0,285],[175,260],[205,-270]],COL.ink,13);ctx.strokeStyle=COL.ink;ctx.lineWidth=11;ctx.beginPath();ctx.ellipse(0,-270,205,42,0,0,Math.PI*2);ctx.stroke();
 line([[-170,-210],[-150,170]],COL.blue,7);face(0,40,65,mood,{color:COL.ink});
 if(crack>0){ctx.save();ctx.beginPath();ctx.rect(20,-240,180,480*crack);ctx.clip();line([[130,-220],[75,-130],[136,-60],[65,35],[110,105],[54,205]],COL.hot,16);ctx.restore();}ctx.restore();}
 function room(S,end=false){ctx.fillStyle=COL.mint;ctx.globalAlpha=.28;ctx.fillRect(0,250,W,1080);ctx.globalAlpha=1;ctx.fillStyle=COL.sun;ctx.globalAlpha=.45;ctx.fillRect(0,1110,W,220);ctx.globalAlpha=1;
 const p=end?1:clamp((S.t-.65)/1.15);cup(560,795,1.55,p,end?'worried':p>.1?'surprised':'happy',.35+.23*clamp(S.t/2));
 if(!end){ctx.save();ctx.translate(135,355);ctx.rotate(-.2);ctx.fillStyle=COL.sun;rr({x:-140,y:-40,w:260,h:150},28);ctx.fill();line([[90,20],[160,70],[180,145]],COL.sun,38);ctx.restore();line([[305,490],[407+8*Math.sin(S.t*8),650]],COL.blue,24);
 for(let i=0;i<3;i++){const v=(S.t*.65+i*.32)%1;line([[460+i*80,420-v*80],[475+i*80,370-v*80]],COL.dim,6);}pill('示意动画 · 请勿试裂',540,1260,{bg:COL.panel,size:31});
 }else{pill('有裂纹就停用',540,1220,{bg:COL.hot,size:37});}}
 HERO.moment=S=>room(S,S.type==='statement');
 HERO.cover=S=>{const b=S.box,k=Math.min(b.w/650,b.h/690);posterBg('#009E93','#00545F',{x:b.x+b.w/2,y:b.y+b.h/2});ctx.save();ctx.translate(b.x+b.w/2,b.y+b.h/2);ctx.scale(k,k);cup(0,0,1.25,1,'surprised');line([[-270,-300],[-220,-340]],COL.sun,18);line([[240,-260],[290,-290]],COL.sun,18);ctx.restore();};
 const cueI=S=>Math.max(0,S.cues.findIndex(c=>S.t>=c.t0&&S.t<c.t1));
 HERO.stress=S=>{const i=cueI(S);
 if(i===0 && S.t<S.cues[0].t0+3.5){media('glass',{x:220,y:365,w:640,h:665},S,{zoom:[1,1.04]});pill('玻璃杯 · 实拍',540,1100,{bg:COL.panel,size:36});pill('看杯壁内外受热',540,1210,{bg:COL.blue,size:35});credit('glass',970,1290);return;}
 cup(170,760,.43,i>=3?.65:0,i>=3?'surprised':'worried');ctx.setLineDash([10,12]);line([[250,740],[350,500]],COL.dim,5);line([[250,820],[350,1020]],COL.dim,5);ctx.setLineDash([]);
 txt('同一面杯壁的局部',620,370,{size:43,align:'center',color:COL.ink});
 // 连续玻璃剖面，颜色只表示温度；伸长差异是夸张示意。
 ctx.save();ctx.beginPath();ctx.rect(375,520,440,490);ctx.clip();ctx.globalAlpha=.4;ctx.fillStyle=COL.blue;ctx.fillRect(375,520,440,490);ctx.fillStyle=COL.hot;const depth=i===0?110+35*Math.sin(S.t):195;ctx.fillRect(375,520,depth,490);ctx.restore();
 line([[375,520],[815,520],[815,1010],[375,1010],[375,520]],COL.ink,8);
 pill('内侧先热',420,448,{bg:COL.hot,size:33});pill('外侧还凉',800,448,{bg:COL.blue,size:33});
 if(i>=1){arrow(425,650,425,545,COL.hot,10);arrow(425,865,425,980,COL.hot,10);arrow(765,650,765,620,COL.blue,10);arrow(765,865,765,900,COL.blue,10);}
 if(i>=2){line([[360,540],[332,540],[332,990],[360,990]],COL.dim,8);pill(i>=3?'受约束的膨胀 → 热应力':'里外连着，不能各自伸长',590,1100,{bg:COL.panel,size:32});}
 if(i>=3){const k=clamp(S.W(3,'裂纹',.8));ctx.save();ctx.beginPath();ctx.rect(570,520,200,500*k);ctx.clip();line([[690,535],[635,630],[700,710],[622,810],[680,905],[628,990]],COL.hot,13);ctx.restore();}
 pill(i>=3?'应力过大 → 缺陷处起裂':'温度差异 · 形变夸张示意',540,1240,{bg:i>=3?COL.hot:COL.panel,size:33});};
  HERO.compare=S=>{const i=cueI(S);txt('其他条件相近时',540,370,{size:41,align:'center',color:COL.ink});cup(290,690,.84,0,'worried');cup(790,690,.84,0,'worried');
  // 同样外轮廓，厚杯内壁明显内缩；薄杯内壁贴近外壁。
  for(const [x,inset] of [[290,36],[790,10]]){line([[x-172+inset,485],[x-147+inset,890],[x,907],[x+147-inset,890],[x+172-inset,485]],COL.ink,6);}
 txt('厚壁',290,1000,{size:38,align:'center'});txt('薄壁',790,1000,{size:38,align:'center'});
 ctx.globalAlpha=.5;ctx.fillStyle=COL.hot;ctx.fillRect(150,1045,140,90);ctx.fillStyle=COL.blue;ctx.fillRect(290,1045,140,90);ctx.fillStyle=COL.hot;ctx.fillRect(730,1045,50,90);ctx.fillStyle=COL.blue;ctx.fillRect(780,1045,50,90);ctx.globalAlpha=1;
 pill('里外均温较慢',290,1190,{bg:COL.panel,size:31});pill('不等于绝对安全',790,1190,{bg:COL.panel,size:31});if(i>=1)pill('材质 · 形状 · 损伤也有关',540,1280,{bg:COL.mint,size:33});};
})();
