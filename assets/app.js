"use strict";
/* 函数秘境 · 人教A版数学必修一动作肉鸽
   双摇杆射击 + 章节机制：集合筛选 / 抛物线危险区 / 奇偶镜像 / 指数分裂 / 正弦走位与旋转激光
   操作：键鼠 / 手柄(Gamepad API) / 触屏双摇杆 */
const cv=document.getElementById('game'),ctx=cv.getContext('2d');
const W=960,H=540,TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const dist2=(a,b)=>{const dx=a.x-b.x,dy=a.y-b.y;return dx*dx+dy*dy};
const rand=(a,b)=>a+Math.random()*(b-a),irand=(a,b)=>Math.floor(rand(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

const CHAPTERS=[
 {name:"第一章 · 集合与常用逻辑用语",short:"集合秘境",color:"#4cc9f0",quota:26,boss:"集合领主 · 并交魔像",
  mech:"敌人头顶有数字，只有属于当前集合 A 的敌人能被击伤！集合每 14 秒更换，看清条件再开火。",
  points:["集合的表示：列举法 / 描述法","交集 ∩、并集 ∪、补集","子集个数 2ⁿ","充分条件、必要条件、充要条件","全称量词 ∀ 与存在量词 ∃ 的否定"]},
 {name:"第二章 · 一元二次函数、方程和不等式",short:"抛物线峡谷",color:"#ffd166",quota:30,boss:"判别式巨兽 Δ",
  mech:"地面会刷出抛物线危险区：红色区域是 f(x)>0 的地带，站在两根之间（安全区）才不会掉血。",
  points:["不等式性质与基本不等式 a+b≥2√ab","二次函数对称轴 x=-b/2a、顶点","判别式 Δ 与方程根的个数","一元二次不等式：大于取两边，小于取中间"]},
 {name:"第三章 · 函数的概念与性质",short:"函数回廊",color:"#06d6a0",quota:32,boss:"奇偶双生子 f(-x)",
  mech:"敌人成对出现：奇函数怪与偶函数怪互为镜像。先击破发光的那只，另一只会同步受伤；打错顺序它会回血。",
  points:["定义域、值域、对应关系","单调性：增函数 / 减函数","奇函数 f(-x)=-f(x)，偶函数 f(-x)=f(x)","幂函数的图像与性质"]},
 {name:"第四章 · 指数函数与对数函数",short:"指数裂隙",color:"#ef476f",quota:34,boss:"指数母体 2ˣ",
  mech:"分裂怪死亡时会一分为二（指数增长！），优先集火。你的对数光环会让靠近的敌人减速——增长再快也压得住。",
  points:["指数幂运算：aᵐ·aⁿ=aᵐ⁺ⁿ","指数函数 y=aˣ 过定点 (0,1)","对数 logₐN 与指数互逆","对数函数定义域 x>0，底数>1 时递增"]},
 {name:"第五章 · 三角函数",short:"正弦星环",color:"#b388ff",quota:36,boss:"正弦君主 sin x",
  mech:"敌人沿正弦曲线蛇形走位，预判它们的波峰波谷。Boss 的旋转激光就是一条转动的终边，贴着安全扇区走。",
  points:["任意角与弧度制 π=180°","sin / cos / tan 的定义与符号","同角关系 sin²x+cos²x=1","y=Asin(ωx+φ) 的振幅与周期 2π/ω"]}
];
const SETS=[
 {label:"A = { x∈Z | -2 < x ≤ 3 }",test:n=>n>-2&&n<=3},
 {label:"A = { x | x 是偶数 }",test:n=>n%2===0},
 {label:"A = { x | x² < 9 }",test:n=>n*n<9},
 {label:"A = { x | x ≥ 0 }",test:n=>n>=0},
 {label:"A = { x | x 是奇数 }",test:n=>Math.abs(n%2)===1},
 {label:"A = { x∈Z | |x| ≤ 2 }",test:n=>Math.abs(n)<=2},
 {label:"A = { x | x < 0 }",test:n=>n<0},
 {label:"A = { x | 1 ≤ x ≤ 5 }",test:n=>n>=1&&n<=5}];
const UPGRADES=[
 {id:'dmg',icon:'⚔️',name:'导数锋刃',desc:'伤害 +25%',apply:p=>p.dmg*=1.25},
 {id:'rate',icon:'⚡',name:'极限连射',desc:'射速 +20%',apply:p=>p.rate*=1.2},
 {id:'multi',icon:'✦',name:'多项式散射',desc:'弹道 +1（伤害 -10%）',apply:p=>{p.shots++;p.dmg*=.9}},
 {id:'pierce',icon:'➶',name:'穿透定理',desc:'子弹穿透 +1 个敌人',apply:p=>p.pierce++},
 {id:'speed',icon:'🌀',name:'弧度疾风',desc:'移速 +12%，冲刺冷却 -20%',apply:p=>{p.speed*=1.12;p.dashCdMax*=.8}},
 {id:'hp',icon:'♥',name:'定义域扩张',desc:'生命上限 +25 并回复 25',apply:p=>{p.maxhp+=25;p.hp=Math.min(p.maxhp,p.hp+25)}},
 {id:'magnet',icon:'🧲',name:'引力场',desc:'经验吸附范围 +60%',apply:p=>p.magnet*=1.6},
 {id:'crit',icon:'💥',name:'判别式暴击',desc:'暴击率 +15%（暴击 2 倍伤害）',apply:p=>p.crit+=.15},
 {id:'bomb',icon:'☄️',name:'积分爆发',desc:'爆发充能 +1 次，范围伤害 +30%',apply:p=>{p.bombs++;p.bombDmg*=1.3}}];

let state='menu',chapter=0,unlocked=+(localStorage.getItem('fxmj_unlock')||0),best=+(localStorage.getItem('fxmj_best')||0);
let P,enemies,bullets,ebullets,gems,parts,texts,orbs,boss,shake,hitstop,spawnT,kills,score,combo,comboT,runT,quizT,setIdx,setT,zone,levelChoices,msg,msgT,padName='';
let menuSel=0,codex=false,muted=false,lastPad={},tutorial=null;
const keys={},mouse={x:W/2,y:H/3,down:false};
const touch={lx:0,ly:0,rx:0,ry:0,fire:false};

/* ---------- 音效（WebAudio 合成，无外部文件） ---------- */
let AC=null;function beep(f,d=.07,type='square',v=.05){if(muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}

/* ---------- 输入 ---------- */
addEventListener('keydown',e=>{keys[e.code]=true;
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
 if(e.code==='KeyM')muted=!muted;
 if(state==='menu'){if(e.code==='ArrowDown'||e.code==='KeyS')menuSel=(menuSel+1)%8;if(e.code==='ArrowUp'||e.code==='KeyW')menuSel=(menuSel+7)%8;
   if(e.code==='Enter'||e.code==='Space')menuConfirm();}
 else if(state==='levelup'){const n=['Digit1','Digit2','Digit3'].indexOf(e.code);if(n>=0)chooseUpgrade(n);}
 else if(state==='play'&&tutorial&&e.code==='Escape'){tutorial=null;state='menu'}
 else if(state==='play'&&(e.code==='KeyP'||e.code==='Escape'))state='pause';
 else if(state==='pause'&&(e.code==='KeyP'||e.code==='Escape'||e.code==='Enter'))state='play';
 else if((state==='over'||state==='win'||state==='clear')&&(e.code==='Enter'||e.code==='Space'))advance();
 if(state==='play'&&e.code==='KeyE')useBomb();});
addEventListener('keyup',e=>keys[e.code]=false);
cv.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*W;mouse.y=(e.clientY-r.top)/r.height*H});
cv.addEventListener('mousedown',e=>{if(e.button===0){mouse.down=true;if(state==='menu')menuClick();else if(state==='levelup')levelClick();else if(state!=='play'&&state!=='pause')advance();}
 if(e.button===2&&state==='play')tryDash()});
addEventListener('mouseup',()=>mouse.down=false);
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('gamepadconnected',e=>{padName=e.gamepad.id.slice(0,28);showMsg('🎮 手柄已连接：'+padName)});
function pad(){const gs=navigator.getGamepads?navigator.getGamepads():[];for(const g of gs)if(g&&g.connected)return g;return null}
function padPressed(g,i){const now=!!(g.buttons[i]&&g.buttons[i].pressed),was=!!lastPad[i];lastPad[i]=now;return now&&!was}
function pollPadMenus(){const g=pad();if(!g)return;
 if(state==='menu'){if(padPressed(g,13))menuSel=(menuSel+1)%8;if(padPressed(g,12))menuSel=(menuSel+7)%8;
  if(Math.abs(g.axes[1])>.6&&!lastPad.axis){menuSel=(menuSel+(g.axes[1]>0?1:7))%8;lastPad.axis=true}if(Math.abs(g.axes[1])<.3)lastPad.axis=false;
  if(padPressed(g,0))menuConfirm();}
 else if(state==='levelup'){if(padPressed(g,14))menuSel=(menuSel+2)%3;if(padPressed(g,15))menuSel=(menuSel+1)%3;
  if(Math.abs(g.axes[0])>.6&&!lastPad.axis){menuSel=(menuSel+(g.axes[0]>0?1:2))%3;lastPad.axis=true}if(Math.abs(g.axes[0])<.3)lastPad.axis=false;
  if(padPressed(g,0))chooseUpgrade(menuSel);}
 else if(state==='pause'){if(padPressed(g,9)||padPressed(g,0))state='play';}
 else if(state!=='play'){if(padPressed(g,0))advance();}}
/* 触屏双摇杆 */
function bindStick(id,cb){const el=document.getElementById(id),knob=el.querySelector('i');let idt=null;
 const move=e=>{const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  let dx=(e.clientX-cx)/(r.width/2),dy=(e.clientY-cy)/(r.height/2);const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}
  knob.style.transform=`translate(calc(-50% + ${dx*34}px),calc(-50% + ${dy*34}px))`;cb(dx,dy)};
 el.addEventListener('pointerdown',e=>{idt=e.pointerId;el.setPointerCapture(idt);move(e)});
 el.addEventListener('pointermove',e=>{if(e.pointerId===idt)move(e)});
 const end=e=>{if(e.pointerId===idt){idt=null;knob.style.transform='translate(-50%,-50%)';cb(0,0)}};
 el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);}
bindStick('stick-left',(x,y)=>{touch.lx=x;touch.ly=y});
bindStick('stick-right',(x,y)=>{touch.rx=x;touch.ry=y;touch.fire=Math.hypot(x,y)>.35});
document.getElementById('btn-dash').addEventListener('pointerdown',e=>{e.preventDefault();if(state==='play')tryDash()});
document.getElementById('btn-bomb').addEventListener('pointerdown',e=>{e.preventDefault();if(state==='play')useBomb()});

/* ---------- 游戏流程 ---------- */
function newPlayer(){return{x:W/2,y:H/2,r:15,hp:100,maxhp:100,speed:235,dmg:16,rate:4.2,shots:1,pierce:0,magnet:85,crit:.05,
 fireT:0,dashT:0,dashCd:0,dashCdMax:1.5,invuln:0,aim:0,level:1,xp:0,xpNext:6,bombs:1,bombDmg:90,vx:0,vy:0,face:1}}
function startChapter(ch,keep){tutorial=null;chapter=ch;const c=CHAPTERS[ch];
 if(!keep||!P)P=newPlayer();else{P.x=W/2;P.y=H/2;P.hp=Math.min(P.maxhp,P.hp+P.maxhp*.35);P.invuln=1.5}
 enemies=[];bullets=[];ebullets=[];gems=[];parts=[];texts=[];orbs=[];boss=null;
 shake=0;hitstop=0;spawnT=1;kills=0;combo=0;comboT=0;runT=0;quizT=14;setIdx=irand(0,SETS.length-1);setT=14;zone=null;
 if(!keep)score=0;state='play';showMsg(c.name+'\n'+c.mech,5);beep(523,.12,'triangle',.07);setTimeout(()=>beep(784,.14,'triangle',.07),110)}
function showMsg(t,d=3){msg=t;msgT=d}
function menuConfirm(){if(menuSel===0)startTutorial();
 else if(menuSel<6){const ch=menuSel-1;if(ch<=unlocked)startChapter(ch,false);else showMsg('先通关前面的章节解锁',2)}
 else if(menuSel===6)codex=!codex;else{muted=!muted}}
function menuClick(){for(let i=0;i<8;i++){const y=176+i*40;if(mouse.x>W/2-260&&mouse.x<W/2+260&&mouse.y>y-24&&mouse.y<y+14){menuSel=i;menuConfirm();return}}}
function advance(){if(state==='clear'){if(chapter>=4){state='win'}else startChapter(chapter+1,true)}
 else if(state==='over'||state==='win')state='menu'}
function levelClick(){for(let i=0;i<3;i++){const x=W/2-330+i*225;if(mouse.x>x&&mouse.x<x+210&&mouse.y>200&&mouse.y<380)chooseUpgrade(i)}}
function chooseUpgrade(i){if(!levelChoices||!levelChoices[i])return;levelChoices[i].apply(P);beep(880,.15,'triangle',.08);
 burst(P.x,P.y,'#ffd166',22,180);state='play';levelChoices=null}
function gainXP(n){if(tutorial)return;P.xp+=n;while(P.xp>=P.xpNext){P.xp-=P.xpNext;P.level++;P.xpNext=Math.round(P.xpNext*1.45+3);
 levelChoices=shuffle(UPGRADES).slice(0,3);menuSel=0;state='levelup';beep(660,.18,'triangle',.09)}}
function burst(x,y,color,n=14,sp=150){for(let i=0;i<n;i++){const a=rand(0,TAU),s=rand(sp*.3,sp);
 parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rand(.3,.7),t:0,color,r:rand(2,4.5)})}}
function floatText(x,y,t,color='#fff',size=16){texts.push({x,y,t,color,size,life:1.15})}
function tryDash(){if(P.dashCd>0||P.dashT>0)return;if(tutorial)tutorial.dashes++;P.dashT=.18;P.dashCd=P.dashCdMax;P.invuln=Math.max(P.invuln,.3);beep(340,.08,'sine',.05)}
function useBomb(){if(P.bombs<=0){showMsg('爆发次数不足，升级时选「积分爆发」补充',2);return}P.bombs--;if(tutorial)tutorial.bombed=true;shake=14;hitstop=.06;
 burst(P.x,P.y,'#ff9f1c',60,420);ebullets=[];beep(120,.35,'sawtooth',.09);
 for(const e of[...enemies,...(boss?[boss]:[])])damageEnemy(e,P.bombDmg,true)}
function hurtPlayer(d){if(P.invuln>0||state!=='play')return;P.hp-=d;P.invuln=.7;shake=Math.max(shake,7);combo=0;
 burst(P.x,P.y,'#ff3860',16,200);beep(160,.16,'sawtooth',.08);
 if(P.hp<=0){P.hp=0;state='over';best=Math.max(best,score);localStorage.setItem('fxmj_best',best);beep(98,.6,'sawtooth',.1)}}

/* ---------- 敌人 ---------- */
function spawnEnemy(kind){const side=irand(0,3);let x,y;
 if(side===0){x=rand(0,W);y=-30}else if(side===1){x=rand(0,W);y=H+30}else if(side===2){x=-30;y=rand(0,H)}else{x=W+30;y=rand(0,H)}
 const scale=1+chapter*.35+runT/240;
 const base={x,y,vx:0,vy:0,t:rand(0,9),flash:0,shootT:rand(1.5,3),kind:kind||'chaser',pair:null,seed:rand(0,TAU)};
 if(base.kind==='chaser')Object.assign(base,{r:16,hp:34*scale,maxhp:34*scale,speed:rand(72,96),dmg:10,xp:1,color:'#8d6bff',label:'x'});
 if(base.kind==='tank')Object.assign(base,{r:26,hp:130*scale,maxhp:130*scale,speed:42,dmg:18,xp:3,color:'#ff9f1c',label:'Δ'});
 if(base.kind==='shooter')Object.assign(base,{r:15,hp:44*scale,maxhp:44*scale,speed:62,dmg:10,xp:2,color:'#4cc9f0',label:'f(x)'});
 if(base.kind==='splitter')Object.assign(base,{r:18,hp:40*scale,maxhp:40*scale,speed:78,dmg:10,xp:1,color:'#ef476f',label:'2ˣ',gen:0});
 if(base.kind==='mini')Object.assign(base,{r:11,hp:16*scale,maxhp:16*scale,speed:118,dmg:7,xp:1,color:'#ff7aa2',label:'2'});
 if(base.kind==='sine')Object.assign(base,{r:15,hp:46*scale,maxhp:46*scale,speed:86,dmg:11,xp:2,color:'#b388ff',label:'sin'});
 if(chapter===0)base.num=irand(-5,6);
 enemies.push(base);return base}
function spawnWave(){const c=CHAPTERS[chapter];if(tutorial||boss||enemies.length>24)return;
 if(kills>=c.quota){spawnBoss();return}
 const n=Math.min(2+Math.floor(runT/18)+chapter,7);
 for(let i=0;i<n;i++){let kind='chaser';const r=Math.random();
  if(chapter===0)kind=r<.75?'chaser':'shooter';
  else if(chapter===1)kind=r<.5?'chaser':r<.75?'tank':'shooter';
  else if(chapter===2){if(r<.45){const a=spawnEnemy('chaser'),b=spawnEnemy('shooter');
     a.label='f(x) 偶';b.label='f(-x) 奇';a.pair=b;b.pair=a;a.leader=true;b.leader=false;a.color='#06d6a0';b.color='#118ab2';continue}
   kind=r<.75?'chaser':'tank'}
  else if(chapter===3)kind=r<.55?'splitter':r<.8?'chaser':'shooter';
  else kind=r<.6?'sine':r<.82?'chaser':'tank';
  spawnEnemy(kind)}}
function spawnBoss(){const c=CHAPTERS[chapter],scale=1+chapter*.5;
 boss={x:W/2,y:-70,r:46,hp:1500*scale,maxhp:1500*scale,speed:56,dmg:22,xp:20,color:c.color,label:c.boss,kind:'boss',
  t:0,flash:0,shootT:2,phase:0,chargeT:4,vx:0,vy:0,seed:0,laserA:0};
 showMsg('⚠ BOSS：'+c.boss,3.5);beep(98,.5,'sawtooth',.1)}
function damageEnemy(e,d,ignoreShield){if(e.dead)return;
 if(chapter===0&&e.kind!=='boss'&&!ignoreShield&&!SETS[setIdx].test(e.num)){
  floatText(e.x,e.y-e.r-8,'∉ A 免疫','#9fb7ff',14);beep(220,.05,'square',.03);return}
 let crit=false;if(Math.random()<P.crit){d*=2;crit=true}
 e.hp-=d;e.flash=.09;floatText(e.x+rand(-8,8),e.y-e.r-6,Math.round(d)+(crit?'!':''),crit?'#ffd166':'#fff',crit?19:14);
 if(e.pair&&!e.pair.dead){if(e.leader)e.pair.hp-=d;else{e.hp+=d*.6;floatText(e.x,e.y-e.r-24,'先打发光的!','#7bf1d3',13)}}
 if(e.hp<=0)killEnemy(e);else if(e.pair&&e.pair.hp<=0)killEnemy(e.pair)}
function killEnemy(e){if(e.dead)return;e.dead=true;kills++;combo++;comboT=2.2;
 const pts=(e.kind==='boss'?1000:e.xp*20)*(1+Math.floor(combo/10));score+=pts;
 burst(e.x,e.y,e.color,e.kind==='boss'?90:20,e.kind==='boss'?380:210);shake=Math.max(shake,e.kind==='boss'?16:2.5);
 beep(e.kind==='boss'?80:rand(420,640),e.kind==='boss'?.6:.07,'square',.045);
 for(let i=0;i<e.xp;i++)gems.push({x:e.x+rand(-14,14),y:e.y+rand(-14,14),vx:rand(-40,40),vy:rand(-40,40),r:5});
 if(e.kind==='splitter'&&e.gen<2&&enemies.length<34)for(let i=0;i<2;i++){const m=spawnEnemy(e.gen===0?'splitter':'mini');
   m.x=e.x+rand(-16,16);m.y=e.y+rand(-16,16);m.gen=e.gen+1;m.r=Math.max(10,e.r-4);m.hp=m.maxhp*=.62}
 if(e.pair&&!e.pair.dead)killEnemy(e.pair);
 if(e.kind==='boss'){boss=null;ebullets=[];score+=500;
  unlocked=Math.max(unlocked,Math.min(4,chapter+1));localStorage.setItem('fxmj_unlock',unlocked);
  best=Math.max(best,score);localStorage.setItem('fxmj_best',best);state='clear';beep(784,.3,'triangle',.09)}}

/* ---------- 真理水晶（答题即战斗） ---------- */
function spawnQuiz(){const bank=window.QUESTIONS[chapter],item=pick(bank);
 const opts=shuffle([item.a,...item.w]);
 orbs=opts.map((t,i)=>{const a=-Math.PI/2+i*TAU/3;
  return{x:P.x+Math.cos(a)*190,y:P.y+Math.sin(a)*150,r:30,text:t,correct:t===item.a,why:item.why,t:0}});
 orbs.forEach(o=>{o.x=clamp(o.x,60,W-60);o.y=clamp(o.y,90,H-60)});
 showMsg('💎 真理水晶：'+item.q+'\n射击正确答案水晶！',6);beep(1046,.18,'triangle',.07)}
function hitOrb(o){if(o.correct){score+=300;combo+=5;P.hp=Math.min(P.maxhp,P.hp+18);P.bombs=Math.min(3,P.bombs+ (Math.random()<.4?1:0));
  burst(o.x,o.y,'#7bf1d3',46,320);floatText(o.x,o.y-40,'✔ '+o.why,'#7bf1d3',17);showMsg('✔ 回答正确！'+o.why,3.5);
  for(const e of[...enemies])damageEnemy(e,55,true);beep(1318,.22,'triangle',.09)}
 else{shake=12;if(!tutorial)hurtPlayer(12);burst(o.x,o.y,'#ff3860',40,300);floatText(o.x,o.y-40,'✘ 不是这个','#ff8fa3',17);
  if(tutorial){showMsg('✘ 不对哦，再想想——{1,2} 的子集有几个？',3);setTimeout(()=>{if(tutorial&&tutorial.step===4)spawnTutorialQuiz()},600)}else{showMsg('✘ 答错了，水晶爆炸并引来敌人！',3);for(let i=0;i<4;i++)spawnEnemy('chaser')}beep(140,.3,'sawtooth',.09)}
 orbs=[];quizT=rand(17,23);if(tutorial&&tutorial.step===4&&arguments[0]&&arguments[0].correct)tutorial.quizDone=true}

/* ---------- 更新 ---------- */
function update(dt){pollPadMenus();if(msgT>0)msgT-=dt;
 if(state!=='play')return;
 if(hitstop>0){hitstop-=dt;return}
 runT+=dt;comboT-=dt;if(comboT<=0)combo=0;
 /* 输入方向 */
 let mx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
 let my=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);
 let firing=mouse.down||keys.Space,aimX=mouse.x,aimY=mouse.y,useAimPoint=true;
 const g=pad();
 if(g){const dz=v=>Math.abs(v)<.18?0:v;
  if(dz(g.axes[0])||dz(g.axes[1])){mx=dz(g.axes[0]);my=dz(g.axes[1])}
  const rx=dz(g.axes[2]),ry=dz(g.axes[3]);
  if(Math.hypot(rx,ry)>.25){P.aim=Math.atan2(ry,rx);firing=true;useAimPoint=false}
  if(g.buttons[7]&&g.buttons[7].pressed)firing=true;
  if(padPressed(g,0))tryDash();if(padPressed(g,3))useBomb();if(padPressed(g,9))state='pause'}
 if(touch.lx||touch.ly){mx=touch.lx;my=touch.ly}
 if(touch.fire){P.aim=Math.atan2(touch.ry,touch.rx);firing=true;useAimPoint=false}
 const mm=Math.hypot(mx,my);if(mm>1){mx/=mm;my/=mm}
 if(keys.ShiftLeft||keys.ShiftRight)tryDash();
 P.dashCd-=dt;P.invuln-=dt;
 const dashMul=P.dashT>0?3.1:1;P.dashT-=dt;
 const _ox=P.x,_oy=P.y;P.x=clamp(P.x+mx*P.speed*dashMul*dt,24,W-24);P.y=clamp(P.y+my*P.speed*dashMul*dt,64,H-24);if(tutorial)tutorial.moveDist+=Math.hypot(P.x-_ox,P.y-_oy);
 if(mx)P.face=mx>0?1:-1;
 if(P.dashT>0)parts.push({x:P.x,y:P.y,vx:-mx*60,vy:-my*60,life:.3,t:0,color:'#7bf1d3',r:9});
 if(useAimPoint&&(mouse.down||keys.Space||mm===0))P.aim=Math.atan2(aimY-P.y,aimX-P.x);
 else if(firing&&useAimPoint)P.aim=Math.atan2(aimY-P.y,aimX-P.x);
 else if(!firing&&mm>.1&&!g&&!touch.fire)P.aim=Math.atan2(my,mx);
 /* 射击 */
 P.fireT-=dt;
 if(firing&&P.fireT<=0){P.fireT=1/P.rate;beep(rand(720,820),.04,'square',.022);
  for(let i=0;i<P.shots;i++){const spread=(i-(P.shots-1)/2)*.11,a=P.aim+spread+rand(-.015,.015);
   bullets.push({x:P.x+Math.cos(P.aim)*20,y:P.y+Math.sin(P.aim)*20,vx:Math.cos(a)*640,vy:Math.sin(a)*640,
    r:5,dmg:P.dmg,pierce:P.pierce,life:.85,hit:new Set()})}}
 /* 章节机制计时 */
 if(chapter===0&&!tutorial){setT-=dt;if(setT<=0){setT=14;let n;do{n=irand(0,SETS.length-1)}while(n===setIdx);setIdx=n;
   showMsg('集合已更换：'+SETS[setIdx].label,3);beep(587,.12,'triangle',.06)}}
 if(chapter===1){if(!zone||runT>zone.until){const a=rand(180,420),b=a+rand(190,300);
   zone={a,b,until:runT+9,root1:a,root2:b};showMsg(`抛物线 f(x)=(x-${Math.round(a/4)})(x-${Math.round(b/4)})：站在两根之间的绿色安全区！`,3.5)}}
 if(!tutorial){quizT-=dt;if(quizT<=0&&!orbs.length)spawnQuiz()}
 spawnT-=dt;if(spawnT<=0){spawnT=Math.max(1.15,2.6-runT/70);spawnWave()}
 /* 子弹 */
 for(const b of bullets){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
  for(const o of orbs)if(dist2(b,o)<(b.r+o.r)**2){b.life=0;hitOrb(o);break}
  if(b.life<=0)continue;
  for(const e of[...enemies,...(boss?[boss]:[])]){if(e.dead||b.hit.has(e))continue;
   if(dist2(b,e)<(b.r+e.r)**2){b.hit.add(e);damageEnemy(e,b.dmg,false);
    if(b.pierce>0)b.pierce--;else{b.life=0;break}}}}
 bullets=bullets.filter(b=>b.life>0&&b.x>-30&&b.x<W+30&&b.y>-30&&b.y<H+30);
 /* 敌人 */
 const all=[...enemies,...(boss?[boss]:[])];
 for(const e of all){if(e.dead)continue;e.t+=dt;e.flash-=dt;
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;let sp=e.speed;
  if(chapter===3&&d<150)sp*=.45; /* 对数光环减速 */
  if(e.kind==='boss')updateBoss(e,dt,d,dx,dy);
  else if(e.kind==='sine'){const px=-dy/d,py=dx/d,s=Math.sin(e.t*4+e.seed)*120;
   e.x+=(dx/d*sp+px*s)*dt;e.y+=(dy/d*sp+py*s)*dt}
  else if(e.kind==='shooter'){if(d>265){e.x+=dx/d*sp*dt;e.y+=dy/d*sp*dt}
   else if(d<190){e.x-=dx/d*sp*dt;e.y-=dy/d*sp*dt}
   e.shootT-=dt;if(e.shootT<=0&&d<430){e.shootT=rand(2.1,3);const a=Math.atan2(dy,dx);
    ebullets.push({x:e.x,y:e.y,vx:Math.cos(a)*245,vy:Math.sin(a)*245,r:6,dmg:11,life:3.2});beep(300,.06,'square',.025)}}
  else{e.x+=dx/d*sp*dt;e.y+=dy/d*sp*dt}
  if(d<e.r+P.r-2)hurtPlayer(e.dmg)}
 enemies=enemies.filter(e=>!e.dead);
 /* 敌弹 */
 for(const b of ebullets){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
  if(dist2(b,P)<(b.r+P.r)**2){b.life=0;hurtPlayer(b.dmg)}}
 ebullets=ebullets.filter(b=>b.life>0&&b.x>-40&&b.x<W+40&&b.y>-40&&b.y<H+40);
 /* 抛物线危险区伤害 */
 if(chapter===1&&zone&&(P.x<zone.a||P.x>zone.b)){P.zoneT=(P.zoneT||0)+dt;
  if(P.zoneT>.55){P.zoneT=0;P.invuln=0;hurtPlayer(6);floatText(P.x,P.y-30,'f(x)>0 危险区!','#ffd166',15)}}
 else P.zoneT=0;
 /* 经验宝石 */
 for(const gm of gems){const d=Math.hypot(P.x-gm.x,P.y-gm.y);
  if(d<P.magnet){gm.x+=(P.x-gm.x)/d*420*dt;gm.y+=(P.y-gm.y)/d*420*dt}
  else{gm.x+=gm.vx*dt;gm.y+=gm.vy*dt;gm.vx*=.9;gm.vy*=.9}
  if(d<26){gm.got=true;score+=5;beep(1180,.05,'sine',.03);gainXP(1);if(state!=='play')return}}
 gems=gems.filter(gm=>!gm.got);
 for(const o of orbs)o.t+=dt;
 for(const p of parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.92;p.vy*=.92}
 parts=parts.filter(p=>p.t<p.life);
 for(const t of texts){t.y-=34*dt;t.life-=dt}texts=texts.filter(t=>t.life>0);
 shake=Math.max(0,shake-46*dt);if(tutorial)updateTutorial(dt)}
function updateBoss(e,dt,d,dx,dy){e.shootT-=dt;e.chargeT-=dt;
 if(e.y<118)e.y+=70*dt;
 else{const sp=e.speed*(e.hp<e.maxhp*.35?1.45:1);
  e.x+=Math.sin(e.t*.8)*sp*dt;e.y+=Math.cos(e.t*.63)*sp*.55*dt;
  e.x=clamp(e.x,80,W-80);e.y=clamp(e.y,92,300)}
 if(e.shootT<=0){e.shootT=e.hp<e.maxhp*.35?1.7:2.4;const mode=irand(0,2);
  if(mode===0){const n=14+chapter*2;for(let i=0;i<n;i++){const a=i/n*TAU+e.t;
   ebullets.push({x:e.x,y:e.y,vx:Math.cos(a)*185,vy:Math.sin(a)*185,r:6,dmg:13,life:4})}}
  else if(mode===1){const base=Math.atan2(dy,dx);for(let i=-2;i<=2;i++){const a=base+i*.17;
   ebullets.push({x:e.x,y:e.y,vx:Math.cos(a)*285,vy:Math.sin(a)*285,r:6,dmg:13,life:3})}}
  else{for(let i=0;i<3;i++)spawnEnemy(chapter===3?'splitter':chapter===4?'sine':'chaser')}
  beep(220,.14,'sawtooth',.05)}
 if(chapter===4){e.laserA+=dt*.75;const la=e.laserA%TAU;
  const pa=Math.atan2(P.y-e.y,P.x-e.x);let diff=Math.abs(((pa-la+Math.PI*3)%TAU)-Math.PI);
  if(diff<.055&&d>e.r)hurtPlayer(16)}
 if(e.chargeT<=0){e.chargeT=rand(3.6,5);e.vx=dx/d*430;e.vy=dy/d*430;showMsg('Boss 冲锋！用冲刺躲开',1.4)}
 if(Math.hypot(e.vx,e.vy)>10){e.x+=e.vx*dt;e.y+=e.vy*dt;e.vx*=.94;e.vy*=.94;
  e.x=clamp(e.x,60,W-60);e.y=clamp(e.y,80,H-80)}}


/* ---------- 新手教程 ---------- */
const TUT_STEPS=[
 {title:'① 移动',body:'手柄左摇杆 / WASD / 左虚拟摇杆 —— 在场上走一圈试试'},
 {title:'② 瞄准射击',body:'手柄右摇杆推向目标自动开火；键鼠用鼠标瞄准+左键。打掉 3 个靶子！'},
 {title:'③ 冲刺（无敌帧）',body:'手柄 A / Shift / 右键 —— 冲刺时短暂无敌，躲弹幕和 Boss 冲锋全靠它。冲 2 次'},
 {title:'④ 核心机制：集合筛选',body:'当前 A = { x | x 是偶数 }。只有偶数敌人能被打伤，奇数有护盾免疫——只打 2 和 4！'},
 {title:'⑤ 真理水晶',body:'战斗中会刷出问题水晶，射击正确答案：回血+全屏伤害。答错会爆炸引怪哦'},
 {title:'⑥ 爆发清场',body:'手柄 Y / E —— 爆发能清掉全屏弹幕并重创敌人。被包围时用它，现在试一次！'},
 {title:'🎉 教程完成！',body:'升级三选一、连击、每章 Boss 都在正式关卡里等你。按 Enter 开始第一章'}];
function dummy(x,y,label,num){const e=spawnEnemy('chaser');e.x=x;e.y=y;e.speed=0;e.dmg=0;e.hp=e.maxhp=30;e.label=label;if(num!==undefined)e.num=num;return e}
function startTutorial(){chapter=0;P=newPlayer();P.bombs=2;enemies=[];bullets=[];ebullets=[];gems=[];parts=[];texts=[];orbs=[];boss=null;
 shake=0;hitstop=0;spawnT=999;kills=0;score=0;combo=0;runT=0;setIdx=1;setT=999;zone=null;msg=null;msgT=0;
 tutorial={step:0,moveDist:0,dashes:0,bombed:false,quizDone:false,baseKills:0};state='play';beep(659,.15,'triangle',.08)}
function spawnTutorialQuiz(){const item={q:'集合 {1,2} 的子集个数是？',a:'4',w:['2','3'],why:'2 个元素有 2²=4 个子集'};
 const opts=shuffle([item.a,...item.w]);
 orbs=opts.map((t,i)=>{const a=-Math.PI/2+i*TAU/3;
  return{x:clamp(P.x+Math.cos(a)*200,70,W-70),y:clamp(P.y+Math.sin(a)*150,110,H-90),r:30,text:t,correct:t===item.a,why:item.why,t:0}});
 showMsg('💎 真理水晶：'+item.q,6)}
function tutNext(){tutorial.step++;tutorial.baseKills=kills;beep(880,.16,'triangle',.08);burst(P.x,P.y,'#7bf1d3',26,220);
 const st=tutorial.step;
 if(st===1){dummy(240,180,'靶');dummy(720,180,'靶');dummy(480,120,'靶')}
 if(st===3){setIdx=1;dummy(250,200,'2',2);dummy(420,150,'3',3);dummy(560,150,'4',4);dummy(710,200,'5',5)}
 if(st===4){enemies=[];spawnTutorialQuiz()}
 if(st===5){for(let i=0;i<8;i++){const a=i/8*TAU;const e=dummy(P.x+Math.cos(a)*170,P.y+Math.sin(a)*140,'怪');e.hp=e.maxhp=60}}
 if(st===6){enemies=[];orbs=[];ebullets=[];score+=500}}
function updateTutorial(dt){const t=tutorial;if(!t)return;
 if(t.step===0&&t.moveDist>340)tutNext();
 else if(t.step===1&&kills-t.baseKills>=3)tutNext();
 else if(t.step===2&&t.dashes>=2)tutNext();
 else if(t.step===3&&kills-t.baseKills>=2){enemies=[];tutNext()}
 else if(t.step===4&&t.quizDone)tutNext();
 else if(t.step===5&&t.bombed)tutNext();
 else if(t.step===6&&(keys.Enter||keys.Space)){tutorial=null;startChapter(0,false)}}
function drawTutorial(){const t=tutorial,st=TUT_STEPS[t.step];
 ctx.fillStyle='#0b0a20e6';rr(W/2-360,H-104,720,86,16);ctx.fill();ctx.strokeStyle='#7bf1d3';ctx.lineWidth=2;ctx.stroke();
 text(st.title,W/2,H-82,19,'#7bf1d3','center',true);
 text(st.body,W/2,H-52,15,'#eef0ff');
 for(let i=0;i<TUT_STEPS.length;i++){ctx.fillStyle=i<t.step?'#06d6a0':i===t.step?'#ffd166':'#3a3670';
  ctx.beginPath();ctx.arc(W/2-66+i*22,H-28,5,0,TAU);ctx.fill()}
 text('Esc 跳过教程',W-70,H-28,12,'#8f93c9')}

/* ---------- 绘制 ---------- */
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function text(t,x,y,size=16,color='#fff',align='center',bold=false){ctx.fillStyle=color;ctx.font=(bold?'700 ':'')+size+'px "PingFang SC","Microsoft YaHei",sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(t,x,y)}
function drawBG(){const c=CHAPTERS[chapter]||CHAPTERS[0];
 const grd=ctx.createRadialGradient(W/2,H/2,60,W/2,H/2,640);grd.addColorStop(0,'#1a1440');grd.addColorStop(1,'#090818');
 ctx.fillStyle=grd;ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='#ffffff10';ctx.lineWidth=1;
 for(let x=0;x<=W;x+=48){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}
 for(let y=0;y<=H;y+=48){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
 ctx.strokeStyle=c.color+'55';ctx.lineWidth=2;ctx.beginPath();
 for(let x=0;x<=W;x+=6){const y=H*.72+Math.sin(x/95+performance.now()/2400)*44;x===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.stroke();
 if(chapter===1&&zone&&state==='play'){ctx.fillStyle='#ff38602b';ctx.fillRect(0,54,zone.a,H-54);ctx.fillRect(zone.b,54,W-zone.b,H-54);
  ctx.fillStyle='#06d6a022';ctx.fillRect(zone.a,54,zone.b-zone.a,H-54);
  ctx.strokeStyle='#ffd166';ctx.setLineDash([7,6]);ctx.beginPath();
  for(let x=0;x<=W;x+=8){const y=470-((x-zone.a)*(x-zone.b))/-260;x===0?ctx.moveTo(x,clamp(y,60,530)):ctx.lineTo(x,clamp(y,60,530))}ctx.stroke();ctx.setLineDash([]);
  text('x₁ 两根之间 f(x)<0 安全', (zone.a+zone.b)/2,86,15,'#7bf1d3','center',true);
  text('f(x)>0',zone.a/2,86,14,'#ff8fa3');text('f(x)>0',(zone.b+W)/2,86,14,'#ff8fa3')}}
function drawPlayer(){if(P.invuln>0&&Math.floor(performance.now()/70)%2===0&&P.dashT<=0)ctx.globalAlpha=.45;
 ctx.save();ctx.translate(P.x,P.y);
 if(chapter===3){ctx.strokeStyle='#ef476f44';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,150,0,TAU);ctx.stroke();
  text('ln 光环：敌人减速',0,-162,12,'#ff9db8')}
 ctx.rotate(P.aim);ctx.fillStyle='#ffd166';rr(12,-4,24,8,4);ctx.fill();
 ctx.fillStyle='#fff3b0';ctx.beginPath();ctx.arc(38,0,4,0,TAU);ctx.fill();ctx.restore();
 ctx.save();ctx.translate(P.x,P.y);ctx.scale(P.face,1);
 const bob=Math.sin(performance.now()/130)*2;
 ctx.fillStyle='#2b1b5e';ctx.beginPath();ctx.moveTo(-17,20+bob);ctx.quadraticCurveTo(-20,-8,0,-14+bob);ctx.quadraticCurveTo(20,-8,17,20+bob);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#b388ff';ctx.lineWidth=2;ctx.stroke();
 ctx.fillStyle='#ffe3d3';ctx.beginPath();ctx.arc(0,-18+bob,13,0,TAU);ctx.fill();
 ctx.fillStyle='#f4f6ff';ctx.beginPath();ctx.arc(-7,-24+bob,9,0,TAU);ctx.arc(6,-26+bob,10,0,TAU);ctx.fill();
 ctx.fillStyle='#241b4d';rr(-13,-30+bob,26,7,3);ctx.fill();
 ctx.beginPath();ctx.moveTo(-8,-30+bob);ctx.lineTo(0,-52+bob);ctx.lineTo(10,-30+bob);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#ffd166';ctx.stroke();
 ctx.fillStyle='#241b4d';ctx.beginPath();ctx.arc(5,-17+bob,2.2,0,TAU);ctx.fill();
 ctx.fillStyle='#ffcf87';rr(3,-11+bob,13,8,2);ctx.fill();text('🍞',10,-7+bob,10);
 ctx.restore();ctx.globalAlpha=1}
function drawEnemy(e){ctx.save();ctx.translate(e.x,e.y);
 const vulnerable=chapter!==0||e.kind==='boss'||SETS[setIdx].test(e.num);
 if(e.pair&&e.leader){ctx.strokeStyle='#7bf1d3';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,e.r+7+Math.sin(performance.now()/160)*2,0,TAU);ctx.stroke()}
 ctx.fillStyle=e.flash>0?'#ffffff':e.color;
 ctx.beginPath();
 if(e.kind==='tank'||e.kind==='boss'){for(let i=0;i<6;i++){const a=i/6*TAU+e.t*.4;i===0?ctx.moveTo(Math.cos(a)*e.r,Math.sin(a)*e.r):ctx.lineTo(Math.cos(a)*e.r,Math.sin(a)*e.r)}ctx.closePath()}
 else if(e.kind==='shooter'){ctx.moveTo(e.r,0);ctx.lineTo(0,e.r);ctx.lineTo(-e.r,0);ctx.lineTo(0,-e.r);ctx.closePath()}
 else ctx.arc(0,0,e.r,0,TAU);
 ctx.fill();ctx.strokeStyle='#0b0a20';ctx.lineWidth=2;ctx.stroke();
 if(!vulnerable){ctx.strokeStyle='#9fb7ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,e.r+5,0,TAU);ctx.stroke()}
 ctx.fillStyle='#161233';ctx.beginPath();ctx.arc(-e.r*.32,-3,3,0,TAU);ctx.arc(e.r*.32,-3,3,0,TAU);ctx.fill();
 ctx.strokeStyle='#161233';ctx.beginPath();ctx.arc(0,4,e.r*.34,.15*Math.PI,.85*Math.PI);ctx.stroke();
 ctx.restore();
 const label=chapter===0&&e.kind!=='boss'?String(e.num):e.label;
 text(label,e.x,e.y-e.r-14,e.kind==='boss'?17:14,vulnerable?'#fff':'#9fb7ff','center',true);
 if(e.hp<e.maxhp){ctx.fillStyle='#0009';rr(e.x-e.r,e.y+e.r+5,e.r*2,5,3);ctx.fill();
  ctx.fillStyle='#06d6a0';rr(e.x-e.r,e.y+e.r+5,e.r*2*clamp(e.hp/e.maxhp,0,1),5,3);ctx.fill()}
 if(e.kind==='boss'&&chapter===4){ctx.save();ctx.strokeStyle='#ff3860cc';ctx.lineWidth=7;ctx.shadowColor='#ff3860';ctx.shadowBlur=16;
  ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.x+Math.cos(e.laserA)*900,e.y+Math.sin(e.laserA)*900);ctx.stroke();ctx.restore()}}
function drawHUD(){const c=CHAPTERS[chapter];
 ctx.fillStyle='#0b0a20cc';ctx.fillRect(0,0,W,54);ctx.fillStyle=c.color;ctx.fillRect(0,52,W,2);
 text(c.short,18,18,16,c.color,'left',true);
 text(tutorial?'🎓 新手教程':boss?'BOSS 战':`击破 ${Math.min(kills,c.quota)} / ${c.quota}`,18,39,13,'#c9ccff','left');
 ctx.fillStyle='#2a2456';rr(170,12,210,16,8);ctx.fill();ctx.fillStyle=P.hp/P.maxhp>.3?'#06d6a0':'#ff3860';
 rr(170,12,210*clamp(P.hp/P.maxhp,0,1),16,8);ctx.fill();
 text(`HP ${Math.ceil(P.hp)}/${P.maxhp}`,275,20,13,'#071018','center',true);
 ctx.fillStyle='#2a2456';rr(170,34,210,10,5);ctx.fill();ctx.fillStyle='#4cc9f0';rr(170,34,210*clamp(P.xp/P.xpNext,0,1),10,5);ctx.fill();
 text('Lv.'+P.level,392,27,16,'#ffd166','left',true);
 text('分数 '+score,560,20,16,'#fff','left',true);
 if(combo>2)text(combo+' 连击!',560,40,14,'#ffd166','left',true);
 text('☄ 爆发 ×'+P.bombs,760,20,14,P.bombs?'#ffb703':'#777','left',true);
 text('冲刺 '+(P.dashCd<=0?'就绪':P.dashCd.toFixed(1)+'s'),760,40,13,P.dashCd<=0?'#7bf1d3':'#999','left');
 if(chapter===0)text(SETS[setIdx].label+'  只打属于 A 的敌人（'+Math.ceil(setT)+'s 后更换）',W/2,72,16,'#aee9ff','center',true);
 if(msgT>0&&msg){const lines=msg.split('\n');ctx.fillStyle='#0b0a20d9';
  const wdt=Math.min(860,Math.max(...lines.map(l=>l.length))*17+44);
  rr(W/2-wdt/2,86,wdt,lines.length*25+18,12);ctx.fill();ctx.strokeStyle=c.color;ctx.stroke();
  lines.forEach((l,i)=>text(l,W/2,86+24+i*25,16,'#fff','center',i===0))}}
function drawGame(){ctx.save();if(shake>0)ctx.translate(rand(-shake,shake),rand(-shake,shake));
 drawBG();
 for(const gm of gems){ctx.fillStyle='#4cc9f0';ctx.save();ctx.translate(gm.x,gm.y);ctx.rotate(performance.now()/300);
  ctx.fillRect(-4,-4,8,8);ctx.restore()}
 for(const o of orbs){const pulse=1+Math.sin(o.t*5)*.07;ctx.save();ctx.translate(o.x,o.y);ctx.scale(pulse,pulse);
  ctx.fillStyle='#123a5e';ctx.strokeStyle='#7bf1d3';ctx.lineWidth=3;ctx.shadowColor='#06d6a0';ctx.shadowBlur=18;
  ctx.beginPath();ctx.moveTo(0,-34);ctx.lineTo(27,0);ctx.lineTo(0,34);ctx.lineTo(-27,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  text(o.text,o.x,o.y,16,'#fff','center',true)}
 for(const e of enemies)drawEnemy(e);if(boss)drawEnemy(boss);
 drawPlayer();
 for(const b of bullets){ctx.fillStyle='#fff3b0';ctx.shadowColor='#ffd166';ctx.shadowBlur=9;
  ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,TAU);ctx.fill();ctx.shadowBlur=0}
 for(const b of ebullets){ctx.fillStyle='#ff3860';ctx.shadowColor='#ff3860';ctx.shadowBlur=10;
  ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,TAU);ctx.fill();ctx.shadowBlur=0}
 for(const p of parts){ctx.globalAlpha=1-p.t/p.life;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,TAU);ctx.fill()}
 ctx.globalAlpha=1;
 for(const t of texts){ctx.globalAlpha=clamp(t.life,0,1);text(t.t,t.x,t.y,t.size,t.color,'center',true)}
 ctx.globalAlpha=1;ctx.restore();drawHUD();if(tutorial)drawTutorial()}
function drawMenu(){chapter=clamp(menuSel-1,0,4);drawBG();
 text('函 数 秘 境',W/2,74,52,'#fff','center',true);
 text('人教A版数学必修一 · 双摇杆动作肉鸽',W/2,116,18,'#c9ccff');
 text('知识不是答题板——集合决定打谁，抛物线决定站哪，正弦决定怎么躲。',W/2,144,15,'#8f93c9');
 const items=['🎓 新手教程（第一次玩先点这里）',...CHAPTERS.map((c,i)=>(i<=unlocked?'▶ ':'🔒 ')+c.name),codex?'📖 关闭知识图鉴':'📖 知识图鉴（五章考点）',(muted?'🔇 音效：关':'🔊 音效：开')];
 items.forEach((t,i)=>{const y=176+i*40,sel=i===menuSel;
  ctx.fillStyle=sel?'#3b2a86':'#171233aa';rr(W/2-300,y-24,600,38,12);ctx.fill();
  if(sel){ctx.strokeStyle=CHAPTERS[clamp(i-1,0,4)].color;ctx.lineWidth=2;ctx.stroke()}
  text(t,W/2,y-4,17,i>=1&&i<6&&(i-1)>unlocked?'#666b96':'#fff','center',sel)});
 if(codex){ctx.fillStyle='#0b0a20f2';rr(90,58,W-180,H-116,18);ctx.fill();ctx.strokeStyle='#6d4cff';ctx.stroke();
  text('📖 必修一知识图鉴',W/2,92,26,'#ffd166','center',true);let y=132;
  CHAPTERS.forEach(c=>{text(c.name,130,y,16,c.color,'left',true);y+=24;
   c.points.forEach(p=>{text('· '+p,150,y,14,'#e6e8ff','left');y+=21});y+=10});
  text('按 ↑↓ 选择章节，Enter 开始；手柄 A 确认',W/2,H-78,14,'#8f93c9')}
 else text((padName?'🎮 '+padName+' 已连接 · ':'')+'最高分 '+best+' · 方向键/手柄选择，Enter/A 开始',W/2,H-22,14,'#8f93c9')}
function drawLevelup(){drawGame();ctx.fillStyle='#050510bb';ctx.fillRect(0,0,W,H);
 text('⬆ 升级！选择一项强化（数字键 1/2/3 · 手柄方向键 + A）',W/2,130,25,'#ffd166','center',true);
 levelChoices.forEach((u,i)=>{const x=W/2-330+i*225,sel=i===menuSel;
  ctx.fillStyle=sel?'#3b2a86':'#171233';rr(x,190,210,190,18);ctx.fill();
  ctx.strokeStyle=sel?'#ffd166':'#4c3a9e';ctx.lineWidth=sel?3:2;ctx.stroke();
  text(u.icon,x+105,238,42);text(u.name,x+105,292,21,'#fff','center',true);
  text(u.desc,x+105,330,15,'#c9ccff');text('['+(i+1)+']',x+105,362,14,'#8f93c9')})}
function drawCenter(title,lines,color='#ffd166'){drawGame();ctx.fillStyle='#050510c9';ctx.fillRect(0,0,W,H);
 text(title,W/2,190,42,color,'center',true);
 lines.forEach((l,i)=>text(l,W/2,250+i*34,18,'#eef0ff'));
 text('按 Enter / 手柄 A 继续',W/2,250+lines.length*34+34,15,'#8f93c9')}
function draw(){ctx.clearRect(0,0,W,H);
 if(state==='menu')drawMenu();
 else if(state==='levelup')drawLevelup();
 else if(state==='pause'){drawGame();ctx.fillStyle='#050510aa';ctx.fillRect(0,0,W,H);
  text('⏸ 暂停',W/2,220,40,'#fff','center',true);text('P / Esc / 手柄 Start 继续',W/2,275,17,'#c9ccff')}
 else if(state==='clear')drawCenter('🎉 '+CHAPTERS[chapter].short+' 通关！',
   ['本章机制：'+CHAPTERS[chapter].mech,'当前分数：'+score,chapter>=4?'你已走完必修一全部五章！':'下一章已解锁，状态保留并回复 35% 生命']);
 else if(state==='over')drawCenter('💀 秘境陨落',['到达：'+CHAPTERS[chapter].name,'分数：'+score+'（最高 '+best+'）','小提示：'+CHAPTERS[chapter].mech],'#ff8fa3');
 else if(state==='win')drawCenter('🏆 必修一 · 全章制霸！',['集合、不等式、函数、指数对数、三角——全部拿下','最终分数：'+score,'回菜单可以重刷任意章节冲高分']);
 else drawGame()}
let last=performance.now();
function loop(now){const dt=Math.min(.033,(now-last)/1000);last=now;update(dt);draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
