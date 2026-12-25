"use strict";
/* 大题连斩 · 快节奏动作 + 大题破招
   砍怪攒连击 → 破招时刻：三块步骤水晶出现，斩对正确下一步 = 处决大伤害+答题纸推进；斩错被 Boss 反击。
   打击感：顿帧、震屏、粒子、伤害数字、刀光、击退。手柄/键鼠/触屏。 */
const cv=document.getElementById('game'),ctx=cv.getContext('2d');
const W=960,H=540,TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rand=(a,b)=>a+Math.random()*(b-a),irand=(a,b)=>Math.floor(rand(a,b+1));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const PROBLEMS=[
 {name:'指数方程怪',face:'👹',color:'#ef476f',problem:'解方程 4ˣ - 2ˣ⁺¹ - 8 = 0',
  steps:[{t:'换元 t=2ˣ (t>0)',w:'令 t=2ˣ>0，则 4ˣ=t²，2ˣ⁺¹=2t'},
   {t:'t²-2t-8=0',w:'原方程化为 t²-2t-8=0'},
   {t:'(t-4)(t+2)=0',w:'(t-4)(t+2)=0，t=4 或 t=-2'},
   {t:'舍 t=-2，取 t=4',w:'t>0，舍去 t=-2，取 t=4'},
   {t:'2ˣ=4，x=2',w:'2ˣ=4，解得 x=2'}],
  traps:['两边直接开方','t=-2 也保留','4ˣ=2x²','取 lg 硬算','x=±2']},
 {name:'单调性证明兽',face:'🦁',color:'#06d6a0',problem:'证明 f(x)=x+1/x 在 [1,+∞) 单调递增',
  steps:[{t:'任取 1≤x₁<x₂',w:'任取 1≤x₁<x₂'},
   {t:'作差 f(x₁)-f(x₂)',w:'f(x₁)-f(x₂)=(x₁-x₂)+(1/x₁-1/x₂)'},
   {t:'化为 (x₁-x₂)(1-1/(x₁x₂))',w:'=(x₁-x₂)(1-1/(x₁x₂))'},
   {t:'判符号：差<0',w:'x₁-x₂<0，1-1/(x₁x₂)>0，∴差<0'},
   {t:'∴ f(x₁)<f(x₂)，递增',w:'∴f(x₁)<f(x₂)，单调递增'}],
  traps:['图像上升所以递增','作差不通分','1-1/(x₁x₂)<0','任取 x₁>x₂','求导证明']},
 {name:'三角函数巫妖',face:'🧙',color:'#b388ff',problem:'f(x)=2sin(2x+π/3)，求周期/最大值/递增区间',
  steps:[{t:'T=2π/2=π',w:'最小正周期 T=π'},
   {t:'最大值 2',w:'最大值 2'},
   {t:'-π/2+2kπ≤2x+π/3≤π/2+2kπ',w:'-π/2+2kπ≤2x+π/3≤π/2+2kπ'},
   {t:'-5π/12+kπ≤x≤π/12+kπ',w:'解得 -5π/12+kπ≤x≤π/12+kπ'},
   {t:'递增区间如上 (k∈Z)',w:'递增区间 [-5π/12+kπ, π/12+kπ]'}],
  traps:['T=2π','最大值 1','不对 2x+π/3 套区间','不加 kπ','递增区间 [0,π]']},
 {name:'含参二次 Boss',face:'🐲',color:'#ffd166',problem:'f(x)=x²-2ax+1，x∈[0,2]，求最小值 g(a)',
  steps:[{t:'配方，轴 x=a',w:'f(x)=(x-a)²+1-a²，轴 x=a'},
   {t:'按轴左/内/右分三类',w:'按轴与区间位置分三类：'},
   {t:'a<0：min=f(0)=1',w:'①a<0：min=f(0)=1'},
   {t:'0≤a≤2：min=1-a²',w:'②0≤a≤2：min=f(a)=1-a²'},
   {t:'a>2：min=f(2)=5-4a',w:'③a>2：min=f(2)=5-4a'},
   {t:'汇总 g(a) 分段',w:'g(a)=1 / 1-a² / 5-4a 分段'}],
  traps:['不分类 min=1-a²','a<0 时 min=f(2)','a>2 时 min=f(0)','只分正负两类','min 恒为 0']}];
let state='menu',bossIdx=0,unlocked=+(localStorage.getItem('fxmj_slash_unlock')||0);
let P,enemies,parts,texts,runes,shake,hitstop,slowmo,spawnT,kills,quota,combo,comboT,score,stepDone,msg,msgT,menuSel=0,padName='',lastPad={},muted=false,slashFx=[];
const keys={},mouse={x:W/2,y:200,down:false},touch={lx:0,ly:0,rx:0,ry:0};
let AC=null;function beep(f,d=.06,type='square',v=.05){if(muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
function showMsg(t,d=3){msg=t;msgT=d}
function startBoss(i){bossIdx=i;const p=PROBLEMS[i];
 P={x:W/2,y:H-110,r:15,hp:100,maxhp:100,speed:300,aim:-Math.PI/2,face:1,slashT:0,slashCd:0,dashT:0,dashCd:0,invuln:0,walk:0};
 enemies=[];parts=[];texts=[];runes=null;shake=0;hitstop=0;slowmo=0;spawnT=.5;kills=0;quota=6+i;
 combo=0;comboT=0;score=score||0;stepDone=0;state='play';
 showMsg(p.face+' '+p.name+'\n'+p.problem+'\n砍满 '+quota+' 只小怪 → 破招时刻斩对下一步骤！',5);beep(392,.15,'sawtooth',.07)}
function burst(x,y,color,n=18,sp=260){for(let i=0;i<n;i++){const a=rand(0,TAU),s=rand(sp*.25,sp);
 parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,life:rand(.3,.75),color,r:rand(2,5)})}}
function floatText(x,y,t,color='#fff',size=17){texts.push({x,y,t,color,size,life:1})}
function spawnEnemy(){const side=irand(0,2);let x,y;
 if(side===0){x=rand(40,W-40);y=70}else if(side===1){x=-25;y=rand(120,H-60)}else{x=W+25;y=rand(120,H-60)}
 const kind=Math.random()<.22?'shooter':Math.random()<.3?'tank':'chaser';
 const base={x,y,vx:0,vy:0,t:rand(0,9),flash:0,kind,shootT:rand(1.4,2.6)};
 if(kind==='chaser')Object.assign(base,{r:16,hp:30,speed:rand(120,165),dmg:9,color:'#8d6bff',label:'x'});
 if(kind==='tank')Object.assign(base,{r:27,hp:95,speed:68,dmg:16,color:'#ff9f1c',label:'Δ'});
 if(kind==='shooter')Object.assign(base,{r:15,hp:38,speed:88,dmg:9,color:'#4cc9f0',label:'f(x)'});
 enemies.push(base)}
function spawnRunes(){const p=PROBLEMS[bossIdx];
 const opts=shuffle([{t:p.steps[stepDone].t,ok:true},...shuffle(p.traps).slice(0,2).map(t=>({t,ok:false}))]);
 runes=opts.map((o,i)=>({x:210+i*270,y:225,r:52,...o,age:0,hp:1}));
 slowmo=1.2;showMsg('⚡ 破招时刻！斩对正确下一步骤：\n第 '+(stepDone+1)+' 步该写什么？',4);beep(1046,.2,'triangle',.09)}
function hurtPlayer(d){if(P.invuln>0||state!=='play')return;P.hp-=d;P.invuln=.8;shake=Math.max(shake,9);combo=0;
 burst(P.x,P.y,'#ff3860',18,240);beep(150,.16,'sawtooth',.09);
 if(P.hp<=0){P.hp=0;state='dead';beep(90,.6,'sawtooth',.1)}}
function slash(){if(P.slashCd>0)return;P.slashCd=.26;P.slashT=.16;beep(rand(900,1150),.05,'square',.035);
 slashFx.push({x:P.x,y:P.y,a:P.aim,t:0});
 const range=104,arc=1.25;let hitAny=false;
 for(const e of enemies){const d=Math.hypot(e.x-P.x,e.y-P.y);
  let da=Math.abs(((Math.atan2(e.y-P.y,e.x-P.x)-P.aim+Math.PI*3)%TAU)-Math.PI);
  if(d<range+e.r&&da<arc){hitAny=true;const crit=Math.random()<.18,dmg=crit?52:30;
   e.hp-=dmg;e.flash=.1;e.vx+=Math.cos(P.aim)*(crit?520:340);e.vy+=Math.sin(P.aim)*(crit?520:340);
   floatText(e.x,e.y-e.r-8,dmg+(crit?'!!':''),crit?'#ffd166':'#fff',crit?24:17);
   burst(e.x,e.y,e.color,crit?22:12,300);if(crit)hitstop=Math.max(hitstop,.045);
   if(e.hp<=0&&!e.dead){e.dead=true;kills++;combo++;comboT=2.4;score+=20+combo*2;
    burst(e.x,e.y,e.color,30,380);shake=Math.max(shake,5);hitstop=Math.max(hitstop,.03);beep(520,.09,'square',.06)}}}
 if(runes)for(const r of runes){const d=Math.hypot(r.x-P.x,r.y-P.y);
  let da=Math.abs(((Math.atan2(r.y-P.y,r.x-P.x)-P.aim+Math.PI*3)%TAU)-Math.PI);
  if(d<range+r.r&&da<arc+0.3){hitRune(r);hitAny=true;break}}
 if(hitAny)shake=Math.max(shake,3)}
function hitRune(r){const p=PROBLEMS[bossIdx];
 if(r.ok){stepDone++;combo+=5;score+=300;hitstop=.12;shake=15;slowmo=.7;
  burst(r.x,r.y,'#ffd700',70,520);floatText(r.x,r.y-70,'破招!!','#ffd700',34);
  beep(1318,.3,'triangle',.1);runes=null;kills=0;quota+=1;
  showMsg('✔ '+p.steps[stepDone-1].w,3.5);
  if(stepDone>=p.steps.length){unlocked=Math.max(unlocked,Math.min(3,bossIdx+1));
   localStorage.setItem('fxmj_slash_unlock',unlocked);state=bossIdx>=3?'win':'clear';enemies=[]}}
 else{shake=13;hitstop=.07;burst(r.x,r.y,'#ff3860',46,420);
  floatText(r.x,r.y-70,'斩错了!','#ff8fa3',28);beep(130,.3,'sawtooth',.1);
  runes=null;kills=Math.max(0,kills-4);P.invuln=0;hurtPlayer(14);
  showMsg('✘ 这一步不对，Boss 反击！重新砍怪攒破招。',3.5)}}
function tryDash(){if(P.dashCd>0||P.dashT>0)return;P.dashT=.17;P.dashCd=.9;P.invuln=Math.max(P.invuln,.28);beep(340,.07,'sine',.05)}

/* 输入 */
addEventListener('keydown',e=>{keys[e.code]=true;
 if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
 if(e.code==='KeyM')muted=!muted;
 if(state==='menu'){if(e.code==='ArrowDown'||e.code==='KeyS')menuSel=(menuSel+1)%4;
  if(e.code==='ArrowUp'||e.code==='KeyW')menuSel=(menuSel+3)%4;
  if(e.code==='Enter'||e.code==='Space'){if(menuSel<=unlocked){score=0;startBoss(menuSel)}}}
 else if(state==='play'){if(e.code==='Space'||e.code==='KeyJ')slash();
  if(e.code==='ShiftLeft'||e.code==='ShiftRight'||e.code==='KeyK')tryDash()}
 else if(e.code==='Enter'||e.code==='Space'){if(state==='clear')startBoss(bossIdx+1);else if(state==='dead'||state==='win')state='menu'}});
addEventListener('keyup',e=>keys[e.code]=false);
cv.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*W;mouse.y=(e.clientY-r.top)/r.height*H});
cv.addEventListener('mousedown',e=>{if(e.button===0){mouse.down=true;
 if(state==='play')slash();else if(state==='clear')startBoss(bossIdx+1);
 else if(state==='dead'||state==='win')state='menu';
 else if(state==='menu'){const i=Math.floor((mouse.y-196)/52);if(i>=0&&i<4&&i<=unlocked){score=0;startBoss(i)}}}
 if(e.button===2&&state==='play')tryDash()});
addEventListener('mouseup',()=>mouse.down=false);cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('gamepadconnected',e=>{padName=e.gamepad.id.slice(0,26);showMsg('🎮 手柄已连接',2.5)});
function pad(){const gs=navigator.getGamepads?navigator.getGamepads():[];for(const g of gs)if(g&&g.connected)return g;return null}
function padPressed(g,i){const now=!!(g.buttons[i]&&g.buttons[i].pressed),was=!!lastPad[i];lastPad[i]=now;return now&&!was}
function bindStick(id,cb){const el=document.getElementById(id);if(!el)return;const knob=el.querySelector('i');let idt=null;
 const move=e=>{const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  let dx=(e.clientX-cx)/(r.width/2),dy=(e.clientY-cy)/(r.height/2);const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}
  knob.style.transform=`translate(calc(-50% + ${dx*34}px),calc(-50% + ${dy*34}px))`;cb(dx,dy)};
 el.addEventListener('pointerdown',e=>{idt=e.pointerId;el.setPointerCapture(idt);move(e)});
 el.addEventListener('pointermove',e=>{if(e.pointerId===idt)move(e)});
 const end=e=>{if(e.pointerId===idt){idt=null;knob.style.transform='translate(-50%,-50%)';cb(0,0)}};
 el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end)}
bindStick('stick-left',(x,y)=>{touch.lx=x;touch.ly=y});
bindStick('stick-right',(x,y)=>{touch.rx=x;touch.ry=y});
document.getElementById('btn-dash').addEventListener('pointerdown',e=>{e.preventDefault();if(state==='play')tryDash()});
document.getElementById('btn-bomb').addEventListener('pointerdown',e=>{e.preventDefault();if(state==='play')slash()});

let ebullets=[];
function update(dt){if(msgT>0)msgT-=dt;
 const g=pad();
 if(g&&state==='menu'){if(padPressed(g,13))menuSel=(menuSel+1)%4;if(padPressed(g,12))menuSel=(menuSel+3)%4;
  if(padPressed(g,0)&&menuSel<=unlocked){score=0;startBoss(menuSel)}}
 if(g&&(state==='clear'||state==='dead'||state==='win')&&padPressed(g,0)){
  if(state==='clear')startBoss(bossIdx+1);else state='menu'}
 if(state!=='play')return;
 if(hitstop>0){hitstop-=dt;return}
 if(slowmo>0){slowmo-=dt;dt*=.35}
 comboT-=dt;if(comboT<=0)combo=0;
 let mx=(keys.KeyD?1:0)-(keys.KeyA?1:0),my=(keys.KeyS?1:0)-(keys.KeyW?1:0);
 if(g){const dz=v=>Math.abs(v)<.18?0:v;
  if(dz(g.axes[0])||dz(g.axes[1])){mx=dz(g.axes[0]);my=dz(g.axes[1])}
  const rx=dz(g.axes[2]),ry=dz(g.axes[3]);
  if(Math.hypot(rx,ry)>.3)P.aim=Math.atan2(ry,rx);
  if(padPressed(g,2))slash();if(padPressed(g,0))tryDash();
  if(g.buttons[7]&&g.buttons[7].pressed)slash()}
 if(touch.lx||touch.ly){mx=touch.lx;my=touch.ly}
 if(Math.hypot(touch.rx,touch.ry)>.3)P.aim=Math.atan2(touch.ry,touch.rx);
 const m=Math.hypot(mx,my);if(m>1){mx/=m;my/=m}
 if(!g&&!touch.rx&&!touch.ry)P.aim=Math.atan2(mouse.y-P.y,mouse.x-P.x);
 if(mouse.down)slash();
 P.slashCd-=dt;P.slashT-=dt;P.dashCd-=dt;P.invuln-=dt;
 const dashMul=P.dashT>0?3.4:1;P.dashT-=dt;
 P.x=clamp(P.x+mx*P.speed*dashMul*dt,30,W-30);P.y=clamp(P.y+my*P.speed*dashMul*dt,86,H-30);
 if(mx)P.face=mx>0?1:-1;if(m>.1)P.walk+=dt*11;
 if(P.dashT>0)parts.push({x:P.x,y:P.y,vx:-mx*80,vy:-my*80,t:0,life:.28,color:'#7bf1d3',r:9});
 if(!runes){if(kills>=quota){for(const e of enemies)burst(e.x,e.y,e.color,16,300);enemies=[];ebullets=[];spawnRunes()}
  else{spawnT-=dt;if(spawnT<=0&&enemies.length<16){spawnT=Math.max(.3,.62-bossIdx*.07);spawnEnemy();if(Math.random()<.5)spawnEnemy()}}}
 for(const e of enemies){e.t+=dt;e.flash-=dt;
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;
  e.x+=e.vx*dt;e.y+=e.vy*dt;e.vx*=.86;e.vy*=.86;
  if(e.kind==='shooter'){if(d>270){e.x+=dx/d*e.speed*dt;e.y+=dy/d*e.speed*dt}
   e.shootT-=dt;if(e.shootT<=0&&d<440){e.shootT=2.3;const a=Math.atan2(dy,dx);
    ebullets.push({x:e.x,y:e.y,vx:Math.cos(a)*300,vy:Math.sin(a)*300,r:6,dmg:11,life:2.6})}}
  else{e.x+=dx/d*e.speed*dt;e.y+=dy/d*e.speed*dt}
  if(d<e.r+P.r-2)hurtPlayer(e.dmg)}
 enemies=enemies.filter(e=>!e.dead);
 for(const b of ebullets){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
  if(Math.hypot(b.x-P.x,b.y-P.y)<b.r+P.r){b.life=0;hurtPlayer(b.dmg)}}
 ebullets=ebullets.filter(b=>b.life>0);
 if(runes)for(const r of runes)r.age+=dt;
 for(const p of parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.9;p.vy*=.9}
 parts=parts.filter(p=>p.t<p.life);
 for(const t of texts){t.y-=46*dt;t.life-=dt}texts=texts.filter(t=>t.life>0);
 for(const f of slashFx)f.t+=dt;slashFx=slashFx.filter(f=>f.t<.16);
 shake=Math.max(0,shake-55*dt)}

function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function text(t,x,y,size=16,color='#fff',align='center',bold=false){ctx.fillStyle=color;ctx.font=(bold?'700 ':'')+size+'px "PingFang SC","Microsoft YaHei",sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(t,x,y)}
function drawBG(color){const grd=ctx.createRadialGradient(W/2,H/2,60,W/2,H/2,640);
 grd.addColorStop(0,'#22104a');grd.addColorStop(1,'#07061a');ctx.fillStyle=grd;ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='#ffffff0d';for(let x=0;x<=W;x+=48){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}
 for(let y=0;y<=H;y+=48){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
 ctx.strokeStyle=color+'55';ctx.lineWidth=2;ctx.beginPath();
 for(let x=0;x<=W;x+=6){const y=H*.78+Math.sin(x/80+performance.now()/900)*36;x===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.stroke()}
function drawPlayer(){if(P.invuln>0&&P.dashT<=0&&Math.floor(performance.now()/60)%2===0)ctx.globalAlpha=.4;
 ctx.save();ctx.translate(P.x,P.y);ctx.scale(P.face,1);
 const bob=Math.abs(Math.sin(P.walk))*3;
 ctx.fillStyle='#0007';ctx.beginPath();ctx.ellipse(0,22,16,5,0,0,TAU);ctx.fill();
 ctx.fillStyle='#2b1b5e';ctx.beginPath();ctx.moveTo(-16,20-bob);ctx.quadraticCurveTo(-19,-8,0,-13-bob);ctx.quadraticCurveTo(19,-8,16,20-bob);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#b388ff';ctx.lineWidth=2;ctx.stroke();
 ctx.fillStyle='#ffe3d3';ctx.beginPath();ctx.arc(0,-17-bob,12.5,0,TAU);ctx.fill();
 ctx.fillStyle='#f4f6ff';ctx.beginPath();ctx.arc(-6,-23-bob,8.5,0,TAU);ctx.arc(6,-25-bob,9.5,0,TAU);ctx.fill();
 ctx.fillStyle='#241b4d';rr(-12,-29-bob,24,6.5,3);ctx.fill();
 ctx.beginPath();ctx.moveTo(-7,-29-bob);ctx.lineTo(0,-50-bob);ctx.lineTo(9,-29-bob);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#ffd166';ctx.stroke();
 ctx.fillStyle='#241b4d';ctx.beginPath();ctx.arc(4.5,-16-bob,2.1,0,TAU);ctx.fill();
 ctx.restore();ctx.globalAlpha=1;
 /* 刀 */
 ctx.save();ctx.translate(P.x,P.y);ctx.rotate(P.aim+(P.slashT>0?-.9+P.slashT*9:.5));
 ctx.strokeStyle='#e8f6ff';ctx.lineWidth=4;ctx.shadowColor='#4cc9f0';ctx.shadowBlur=10;
 ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(52,0);ctx.stroke();ctx.restore()}
function drawGame(){const p=PROBLEMS[bossIdx];ctx.save();
 if(shake>0)ctx.translate(rand(-shake,shake),rand(-shake,shake));
 drawBG(p.color);
 text(p.face,W/2,58,44);text(p.name,W/2,92,17,p.color,'center',true);
 /* Boss 血条 = 步骤进度 */
 ctx.fillStyle='#2a2456';rr(W/2-230,108,460,13,7);ctx.fill();
 ctx.fillStyle=p.color;rr(W/2-230,108,460*(1-stepDone/p.steps.length),13,7);ctx.fill();
 text(p.problem,W/2,140,16,'#fff','center',true);
 if(runes)for(const r of runes){const pulse=1+Math.sin(r.age*6)*.06;
  ctx.save();ctx.translate(r.x,r.y);ctx.scale(pulse,pulse);
  ctx.fillStyle='#3d2408';ctx.strokeStyle='#ffd700';ctx.lineWidth=3;ctx.shadowColor='#ffd700';ctx.shadowBlur=22;
  ctx.beginPath();ctx.moveTo(0,-58);ctx.lineTo(44,0);ctx.lineTo(0,58);ctx.lineTo(-44,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  ctx.font='700 14.5px "PingFang SC","Microsoft YaHei",sans-serif';
  const lines=[];let cur='';
  for(const ch of r.t){if(ctx.measureText(cur+ch).width>196&&cur){lines.push(cur);cur=ch}else cur+=ch}
  if(cur)lines.push(cur);
  ctx.fillStyle='#0b0a20e6';rr(r.x-112,r.y-lines.length*11-9,224,lines.length*22+18,11);ctx.fill();
  ctx.strokeStyle='#ffd70088';ctx.lineWidth=1.5;ctx.stroke();
  lines.forEach((l,i)=>text(l,r.x,r.y+(i-(lines.length-1)/2)*22,14.5,'#fff','center',true))}
 for(const e of enemies){ctx.save();ctx.translate(e.x,e.y);
  ctx.fillStyle=e.flash>0?'#fff':e.color;ctx.beginPath();
  if(e.kind==='tank'){for(let i=0;i<6;i++){const a=i/6*TAU+e.t*2;i===0?ctx.moveTo(Math.cos(a)*e.r,Math.sin(a)*e.r):ctx.lineTo(Math.cos(a)*e.r,Math.sin(a)*e.r)}ctx.closePath()}
  else ctx.arc(0,0,e.r,0,TAU);
  ctx.fill();ctx.strokeStyle='#0b0a20';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#161233';ctx.beginPath();ctx.arc(-5,-3,3,0,TAU);ctx.arc(5,-3,3,0,TAU);ctx.fill();ctx.restore();
  text(e.label,e.x,e.y-e.r-11,13,'#fff','center',true)}
 drawPlayer();
 for(const f of slashFx){ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.a);
  ctx.strokeStyle=`rgba(160,230,255,${1-f.t/.16})`;ctx.lineWidth=9;ctx.shadowColor='#4cc9f0';ctx.shadowBlur=16;
  ctx.beginPath();ctx.arc(0,0,86,-1.15+f.t*7,.2+f.t*7);ctx.stroke();ctx.restore()}
 for(const b of ebullets){ctx.fillStyle='#ff3860';ctx.shadowColor='#ff3860';ctx.shadowBlur=10;
  ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,TAU);ctx.fill();ctx.shadowBlur=0}
 for(const pt of parts){ctx.globalAlpha=1-pt.t/pt.life;ctx.fillStyle=pt.color;
  ctx.beginPath();ctx.arc(pt.x,pt.y,pt.r,0,TAU);ctx.fill()}
 ctx.globalAlpha=1;
 for(const t of texts){ctx.globalAlpha=clamp(t.life,0,1);text(t.t,t.x,t.y,t.size,t.color,'center',true)}
 ctx.globalAlpha=1;ctx.restore();
 /* HUD */
 ctx.fillStyle='#0b0a20cc';ctx.fillRect(0,0,W,46);
 ctx.fillStyle='#2a2456';rr(16,14,200,16,8);ctx.fill();
 ctx.fillStyle=P.hp>30?'#06d6a0':'#ff3860';rr(16,14,200*clamp(P.hp/P.maxhp,0,1),16,8);ctx.fill();
 text('HP '+Math.ceil(P.hp),116,22,13,'#071018','center',true);
 text(runes?'⚡ 破招时刻：斩对正确步骤！':'砍怪 '+Math.min(kills,quota)+' / '+quota+' 攒破招',W/2,22,16,runes?'#ffd700':'#fff','center',true);
 text('分数 '+score+(combo>2?' · '+combo+' 连击!':''),W-16,22,15,'#ffd166','right',true);
 /* 答题纸小条 */
 if(stepDone>0){ctx.fillStyle='#fff8e7e8';rr(16,H-34,Math.min(620,stepDone*150),26,7);ctx.fill();
  text('📝 '+p.steps.slice(0,stepDone).map(s=>s.w).join(' → ').slice(-52),26,H-21,12.5,'#2b2118','left')}
 if(msgT>0&&msg){const lines=(runes?msg.split('\n').slice(0,1):msg.split('\n'));
  const bh=lines.length*24+14,by=H-bh-44;
  ctx.fillStyle='#0b0a20d9';rr(W/2-410,by,820,bh,13);ctx.fill();ctx.strokeStyle=p.color;ctx.stroke();
  lines.forEach((l,i)=>text(l,W/2,by+19+i*24,15,i===0?'#ffd166':'#fff','center',i===0))}}
function drawMenu(){drawBG('#ffd166');
 text('大 题 连 斩',W/2,78,52,'#fff','center',true);
 text('砍怪攒连击 · 破招时刻斩对解题步骤 · 一刀推进一整道大题',W/2,122,16,'#c9ccff');
 PROBLEMS.forEach((p,i)=>{const y=196+i*52,sel=i===menuSel;
  ctx.fillStyle=sel?'#3b2a86':'#171233aa';rr(W/2-300,y-24,600,44,13);ctx.fill();
  if(sel){ctx.strokeStyle=p.color;ctx.lineWidth=2;ctx.stroke()}
  text((i<=unlocked?p.face+' ':'🔒 ')+p.name+'：'+p.problem,W/2,y-2,16,i>unlocked?'#666b96':'#fff','center',sel)});
 text((padName?'🎮 已连接 · ':'')+'方向键/手柄选择，Enter/A 开打',W/2,H-26,13,'#8f93c9')}
function drawCenter(title,lines,color){drawGame();ctx.fillStyle='#050510c9';ctx.fillRect(0,0,W,H);
 text(title,W/2,200,40,color,'center',true);
 lines.forEach((l,i)=>text(l,W/2,258+i*34,17,'#eef0ff'));
 text('按 Enter / 手柄 A 继续',W/2,258+lines.length*34+30,14,'#8f93c9')}
function draw(){ctx.clearRect(0,0,W,H);
 if(state==='menu')drawMenu();
 else if(state==='clear')drawCenter('🎉 '+PROBLEMS[bossIdx].name+' 斩杀！',
  ['完整过程：'+PROBLEMS[bossIdx].steps.map(s=>s.w).join(' → '),'分数 '+score],'#ffd166');
 else if(state==='win')drawCenter('🏆 四道大题全部连斩！',['指数、单调、三角、含参分类——套路全刻进肌肉记忆了','最终分数 '+score],'#ffd700');
 else if(state==='dead')drawCenter('💀 倒在了大题面前',['小提示：冲刺有无敌帧，破招时先看清三块水晶再斩','分数 '+score],'#ff8fa3');
 else drawGame()}
let last=performance.now();
function loop(now){const dt=Math.min(.033,(now-last)/1000);last=now;update(dt);draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
