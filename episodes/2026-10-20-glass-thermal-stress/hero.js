'use strict';
(() => {
 const HOT='#FF704F', COOL='#58C9FF', WHITE='#F3FBFF';
 function stroke(points,c,w=8){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke();}
 function glass(x,y,k,crack=0,faceMood='worried',level=.64){ctx.save();ctx.translate(x,y);ctx.scale(k,k);
 ctx.fillStyle='rgba(118,221,255,.22)';ctx.beginPath();ctx.moveTo(-205,-270);ctx.lineTo(-175,260);ctx.quadraticCurveTo(0,310,175,260);ctx.lineTo(205,-270);ctx.closePath();ctx.fill();
 ctx.fillStyle='rgba(61,189,248,.65)';ctx.beginPath();ctx.moveTo(-190,220-450*level);ctx.lineTo(190,220-450*level);ctx.lineTo(172,254);ctx.quadraticCurveTo(0,290,-172,254);ctx.closePath();ctx.fill();
 stroke([[-205,-270],[-175,260],[0,285],[175,260],[205,-270]],WHITE,13);ctx.strokeStyle=WHITE;ctx.lineWidth=11;ctx.beginPath();ctx.ellipse(0,-270,205,42,0,0,Math.PI*2);ctx.stroke();
 stroke([[-165,-210],[-146,170]],'rgba(255,255,255,.65)',7);
 face(0,30,65,faceMood,{color:WHITE});
 if(crack>0){ctx.save();ctx.beginPath();ctx.rect(-70,-230,260,450*crack);ctx.clip();stroke([[130,-220],[75,-130],[136,-60],[65,35],[110,105],[54,205]],HOT,16);stroke([[136,-60],[170,-32]],HOT,10);ctx.restore();}
 ctx.restore();}
 function room(S,end=false){ctx.fillStyle='#006F7A';ctx.fillRect(0,210,W,1130);ctx.fillStyle='#07505E';ctx.fillRect(0,1090,W,250);
 // 冷开场一秒内开始倒水，1–2 秒裂纹已明显展开。
 const p=end?0:clamp((S.t-.75)/1.25);glass(555,785,1.55,p,end?'happy':'surprised',end?.5:.36+.23*clamp(S.t/2));
 if(!end){ctx.save();ctx.translate(145,360);ctx.rotate(-.28);ctx.fillStyle='#FFBB64';rr({x:-150,y:-40,w:260,h:150},28);ctx.fill();stroke([[90,20],[150,50],[175,120]],'#FFBB64',38);ctx.restore();
 stroke([[310,505],[405+12*Math.sin(S.t*8),680]],'#FFCE83',25);
 for(let i=0;i<3;i++){let v=(S.t*.65+i*.32)%1;stroke([[480+i*75,405-v*105],[490+i*75,360-v*105]],'rgba(255,242,213,.65)',7);}
 pill('动画示意 · 请勿试裂',540,1235,{bg:'#123D4B',size:29});
 }else{pill('热饮适用说明 ✓',540,1220,{bg:COL.mint,size:34});}}
 HERO.moment=S=>room(S,S.type==='statement');
 HERO.cover=S=>{const b=S.box,k=Math.min(b.w/740,b.h/760);posterBg('#00A7A2','#005866',{x:b.x+b.w/2,y:b.y+b.h/2});ctx.save();ctx.translate(b.x+b.w/2,b.y+b.h/2+5);ctx.scale(k,k);glass(0,0,1.28,1,'surprised');stroke([[-270,-330],[-220,-340]],'#FFDA55',18);stroke([[240,-260],[290,-290]],'#FFDA55',18);ctx.restore();};
 const cueI=S=>Math.max(0,S.cues.findIndex(c=>S.t>=c.t0&&S.t<c.t1));
 HERO.stress=S=>{const i=cueI(S);
 if(i===0 && S.cues[0] && S.t<S.cues[0].t0+S.cues[0].dur*.63){media('glass',{x:210,y:355,w:660,h:770},S,{zoom:[1,1.04]});pill('玻璃杯 · 实拍',540,1190,{bg:COL.blue,size:36});credit('glass',970,1280);return;}
 txt('杯壁局部放大',540,350,{size:44,align:'center',color:COL.ink});
 // 一整面连续杯壁，红色内侧想伸长，蓝色外侧暂未跟上。
 const grow=.1*Math.sin(S.t*3)+.9;
 ctx.fillStyle='rgba(88,201,255,.16)';ctx.fillRect(285,480,510,525);
 for(let r=0;r<6;r++){
  const yy=525+r*78;ctx.fillStyle=HOT;ell(350,yy,23,23);ctx.fillStyle=COOL;ell(730,yy,23,23);
  stroke([[374,yy],[705,yy+(i>0?Math.sin(r)*12:0)]],'rgba(230,247,255,.58)',7);
 }
 pill('内侧先热',330,1100,{bg:HOT,size:35});pill('外侧还凉',750,1100,{bg:COOL,size:35});
 arrow(350,655,350,490-60*grow,HOT,12);arrow(350,860,350,990+35*grow,HOT,12);
 if(i>0){stroke([[780,535],[810,535],[810,965],[780,965]],COOL,11);}
 if(i>=2){const k=clamp(S.B(2,.8));stroke([[530,500],[490,600],[550,675],[488,785],[545,870],[500,990]].slice(0,Math.max(2,Math.ceil(6*k))),HOT,13);emote('sweat',770,580,1,{size:50});}
 face(540,1225,60,i>=2?'surprised':'worried',{color:WHITE});
 if(i===4){pill('发现裂纹 → 停用',540,390,{bg:HOT,size:39});}
 };
 HERO.compare=S=>{const p=cueI(S)===0?clamp(S.B(0,1.2)):1;
 txt('同材质 · 同形状的示意',540,370,{size:39,align:'center',color:COL.ink});
 glass(310,725,.88,p,'surprised');glass(780,725,.88,0,'worried');
 // 厚薄以紧贴杯子的剖条表达，不把开裂画成普遍结局。
 ctx.fillStyle=HOT;ctx.fillRect(140,1010,165,58);ctx.fillStyle=COOL;ctx.fillRect(305,1010,165,58);
 ctx.fillStyle=HOT;ctx.fillRect(650,1010,55,58);ctx.fillStyle=COOL;ctx.fillRect(705,1010,55,58);
 pill('厚壁：均温慢',310,1140,{bg:COL.blue,size:31});pill('薄：也非保险',780,1140,{bg:COL.blue,size:31});
 if(cueI(S)>=1){pill('看适用说明，不猜厚薄',540,1260,{bg:COL.mint,size:36});}
 };
})();
