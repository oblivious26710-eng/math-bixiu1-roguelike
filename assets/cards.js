"use strict";
/* 大题牌局 · 必修一卡牌构筑
   杀戮尖塔式：能量/手牌/抽弃牌/敌人意图/奖励选牌/路线节点。
   解题步骤是手牌：按正确顺序打出步骤牌造成大伤害并推进答题纸；打错步骤牌反噬。
   通用牌（打击/防御/灵感/检查）负责构筑与生存。支持键鼠/触屏/手柄(方向键+A选牌)。 */
const app=document.getElementById('app');
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const PROBLEMS=[
 {name:'指数方程怪',face:'👹',hp:64,atk:7,chapter:'第四章 · 指数函数',
  problem:'解方程：<b>4ˣ - 2ˣ⁺¹ - 8 = 0</b>',
  steps:[
   {text:'换元：令 t = 2ˣ（t > 0）',write:'解：令 t = 2ˣ > 0，则 4ˣ = t²，2ˣ⁺¹ = 2t。'},
   {text:'化为 t² - 2t - 8 = 0',write:'原方程化为 t² - 2t - 8 = 0。'},
   {text:'因式分解 (t-4)(t+2) = 0',write:'即 (t - 4)(t + 2) = 0，解得 t = 4 或 t = -2。'},
   {text:'舍去 t = -2（t > 0）',write:'∵ t = 2ˣ > 0，∴ 舍去 t = -2，取 t = 4。'},
   {text:'2ˣ = 4，得 x = 2',write:'∴ 2ˣ = 4，解得 x = 2。'}],
  traps:['两边直接开方','取对数 lg 后硬算','t = -2 也保留，x = -1','把 4ˣ 写成 2x²']},
 {name:'单调性证明兽',face:'🦁',hp:78,atk:8,chapter:'第三章 · 函数性质',
  problem:'证明：<b>f(x) = x + 1/x</b> 在 <b>[1, +∞)</b> 上单调递增。',
  steps:[
   {text:'任取 1 ≤ x₁ < x₂',write:'证明：任取 1 ≤ x₁ < x₂，'},
   {text:'作差 f(x₁) - f(x₂)',write:'f(x₁) - f(x₂) = (x₁ - x₂) + (1/x₁ - 1/x₂)'},
   {text:'通分化简为 (x₁-x₂)(1 - 1/(x₁x₂))',write:'= (x₁ - x₂)(1 - 1/(x₁x₂))。'},
   {text:'判符号：x₁-x₂<0，1-1/(x₁x₂)>0',write:'∵ x₂>x₁≥1，∴ x₁-x₂<0，x₁x₂>1，1-1/(x₁x₂)>0，'},
   {text:'∴ f(x₁) < f(x₂)，单调递增',write:'∴ f(x₁) - f(x₂) < 0，即 f(x₁) < f(x₂)，f(x) 在 [1,+∞) 上单调递增。'}],
  traps:['直接说图像是上升的','作差后不通分','判符号时把 1-1/(x₁x₂) 写成负','任取 x₁ > x₂ 也行']},
 {name:'三角函数巫妖',face:'🧙',hp:84,atk:9,chapter:'第五章 · 三角函数',
  problem:'已知 <b>f(x) = 2sin(2x + π/3)</b>，求最小正周期、最大值及单调递增区间。',
  steps:[
   {text:'周期 T = 2π/ω = 2π/2 = π',write:'解：最小正周期 T = 2π/2 = π；'},
   {text:'最大值 2（振幅 A=2）',write:'最大值 f(x)max = 2；'},
   {text:'令 -π/2+2kπ ≤ 2x+π/3 ≤ π/2+2kπ',write:'由 -π/2 + 2kπ ≤ 2x + π/3 ≤ π/2 + 2kπ（k∈Z），'},
   {text:'解得 -5π/12+kπ ≤ x ≤ π/12+kπ',write:'解得 -5π/12 + kπ ≤ x ≤ π/12 + kπ（k∈Z），'},
   {text:'∴ 递增区间 [-5π/12+kπ, π/12+kπ]',write:'∴ 单调递增区间为 [-5π/12+kπ, π/12+kπ]（k∈Z）。'}],
  traps:['周期 T = 2π（忘除 ω）','最大值是 1','直接对 2x 用 sin 递增区间','递增区间不加 kπ']},
 {name:'含参二次函数 · 最终 Boss',face:'🐲',hp:118,atk:11,chapter:'第二章 · 一元二次函数',
  problem:'已知 <b>f(x) = x² - 2ax + 1</b>，x ∈ [0, 2]，求 f(x) 的最小值 g(a)。',
  steps:[
   {text:'配方：f(x)=(x-a)²+1-a²，轴 x=a',write:'解：f(x) = (x-a)² + 1 - a²，对称轴 x = a。'},
   {text:'按轴在左/内/右分三类讨论',write:'按对称轴与区间 [0,2] 的位置分类讨论：'},
   {text:'① a<0：递增，min = f(0) = 1',write:'① a<0 时递增，f(x)min = f(0) = 1；'},
   {text:'② 0≤a≤2：min = f(a) = 1-a²',write:'② 0≤a≤2 时，f(x)min = f(a) = 1 - a²；'},
   {text:'③ a>2：递减，min = f(2) = 5-4a',write:'③ a>2 时递减，f(x)min = f(2) = 5 - 4a。'},
   {text:'汇总 g(a) 分段函数',write:'综上 g(a)=1(a<0)；1-a²(0≤a≤2)；5-4a(a>2)。'}],
  traps:['不分类，直接 min = 1-a²','a<0 时 min = f(2)','a>2 时 min = f(0)','只分 a 正负两类']}];
const GENERIC={
 strike:{id:'strike',icon:'✏️',name:'计算打击',cost:1,desc:'造成 7 点伤害。',tag:'攻击'},
 defend:{id:'defend',icon:'📐',name:'草稿防御',cost:1,desc:'获得 9 点格挡。',tag:'技能'},
 heavy:{id:'heavy',icon:'🧮',name:'验算重击',cost:2,desc:'造成 16 点伤害。',tag:'攻击'},
 inspire:{id:'inspire',icon:'💡',name:'灵感迸发',cost:0,desc:'抽 2 张牌。消耗。',tag:'技能 · 消耗',exhaust:true},
 check:{id:'check',icon:'🔍',name:'仔细检查',cost:1,desc:'回复 8 点生命。消耗。',tag:'技能 · 消耗',exhaust:true},
 combo:{id:'combo',icon:'🔥',name:'连击乘法',cost:1,desc:'每打出过 1 张正确步骤牌，造成 5 点伤害。',tag:'攻击'},
 shield2:{id:'shield2',icon:'🛡️',name:'分类讨论盾',cost:2,desc:'获得 16 点格挡，抽 1 张牌。',tag:'技能'}};
let S=null;
function newRun(){S={hp:72,maxhp:72,node:0,deck:['strike','strike','strike','defend','defend','inspire'],
 relics:[],gold:0,phase:'map',sel:0,feedback:null};render()}
function startBattle(idx){const p=PROBLEMS[idx];
 const stepCards=p.steps.map((s,i)=>({id:'step'+i,icon:'📜',name:'解题步骤',cost:1,step:i,
  desc:s.text,tag:'步骤牌 · 按顺序打'}));
 const trapCards=shuffle(p.traps).slice(0,2).map((t,i)=>({id:'trap'+i,icon:'🪤',name:'易错步骤',cost:1,step:-1,
  desc:t,tag:'步骤牌 · 按顺序打'}));
 S.battle={idx,p,ehp:p.hp,emax:p.hp,stepDone:0,energy:3,block:0,turn:1,combo:0,
  draw:shuffle([...S.deck.map(id=>({...GENERIC[id]})),...stepCards,...trapCards]),
  hand:[],discard:[],exhaust:[],intent:p.atk};
 S.phase='battle';S.feedback={kind:'info',text:'⚔️ '+p.name+' 出现了！把「解题步骤」牌按正确顺序打出造成大伤害；易错步骤会反噬。通用牌帮你生存和补刀。'};
 drawCards(6);render()}
function drawCards(n){const b=S.battle;for(let i=0;i<n;i++){if(!b.draw.length){b.draw=shuffle(b.discard);b.discard=[]}
 if(b.draw.length)b.hand.push(b.draw.pop())}}
function damageEnemy(d){const b=S.battle;b.ehp-=d;
 if(b.ehp<=0&&b.stepDone>=b.p.steps.length)winBattle();
 else if(b.ehp<=0){b.ehp=1;S.feedback={kind:'info',text:'Boss 只剩 1 血——但大题必须写完步骤才能终结它！把剩余步骤牌打出来。'}}}
function playCard(i){const b=S.battle,c=b.hand[i];if(!c||c.cost>b.energy)return;
 b.energy-=c.cost;b.hand.splice(i,1);
 if(c.step!==undefined){if(c.step===b.stepDone){b.stepDone++;b.combo++;
   const dmg=15+b.combo*2;S.feedback={kind:'ok',text:'✔ 步骤正确！造成 '+dmg+' 点伤害，答题纸写下一行。'};
   damageEnemy(dmg);if(S.phase!=='battle'){render();return}}
  else{b.combo=0;const back=7;hurt(back);
   S.feedback={kind:'bad',text:'✘ 这一步不对（'+(c.step===-1?'这是易错步骤':'顺序错了，现在该第 '+(b.stepDone+1)+' 步')+'），反噬 '+back+' 点伤害！这张牌被消耗。'};
   b.exhaust.push(c);if(S.hp<=0){S.phase='dead'}render();return}
  b.exhaust.push(c)}
 else if(c.id==='strike'){damageEnemy(7);S.feedback={kind:'info',text:'✏️ 计算打击，造成 7 点伤害。'};b.discard.push(c)}
 else if(c.id==='heavy'){damageEnemy(16);S.feedback={kind:'info',text:'🧮 验算重击，造成 16 点伤害。'};b.discard.push(c)}
 else if(c.id==='defend'){b.block+=9;S.feedback={kind:'info',text:'📐 获得 9 点格挡。'};b.discard.push(c)}
 else if(c.id==='shield2'){b.block+=16;drawCards(1);S.feedback={kind:'info',text:'🛡️ 获得 16 点格挡，抽 1 张牌。'};b.discard.push(c)}
 else if(c.id==='inspire'){drawCards(2);S.feedback={kind:'info',text:'💡 灵感迸发，抽 2 张牌。'};b.exhaust.push(c)}
 else if(c.id==='check'){S.hp=Math.min(S.maxhp,S.hp+8);S.feedback={kind:'ok',text:'🔍 仔细检查，回复 8 点生命。'};b.exhaust.push(c)}
 else if(c.id==='combo'){const d=b.combo*5;damageEnemy(d);S.feedback={kind:'info',text:'🔥 连击乘法：已完成 '+b.combo+' 步，造成 '+d+' 点伤害。'};b.discard.push(c)}
 if(S.phase==='battle')render()}
function hurt(d){const b=S.battle;const blocked=Math.min(b?b.block:0,d);if(b)b.block-=blocked;S.hp-=(d-blocked)}
function endTurn(){const b=S.battle;b.discard.push(...b.hand);b.hand=[];
 const atk=b.intent+(b.turn%3===0?4:0);hurt(atk);
 if(S.hp<=0){S.phase='dead';render();return}
 b.turn++;b.energy=3;b.block=0;b.intent=b.p.atk+Math.floor(b.turn/3)*2;
 drawCards(6);S.feedback={kind:'bad',text:'👹 '+b.p.name+' 攻击了你，造成 '+atk+' 点伤害（格挡抵消一部分）。新回合：能量回满，抽 5 张。'};
 render()}
function winBattle(){const b=S.battle;S.hp=Math.min(S.maxhp,S.hp+10);S.gold+=30+b.idx*15;S.node++;
 if(b.idx>=PROBLEMS.length-1){S.phase='win'}
 else{S.phase='reward';S.rewardChoices=shuffle(['heavy','check','combo','shield2','inspire','defend']).slice(0,3)}
 S.feedback=null;render()}
window.playCard=playCard;window.endTurn=endTurn;
window.startNode=function(){if(S.node<PROBLEMS.length)startBattle(S.node)};
window.pickReward=function(id){if(id)S.deck.push(id);S.phase='map';render()};
window.rest=function(){S.hp=Math.min(S.maxhp,S.hp+22);S.phase='map';S.rested=true;render()};
window.newRun=newRun;
function cardHTML(c,i){const dis=S.phase==='battle'&&c.cost>S.battle.energy;
 return `<button class="playcard ${c.step!==undefined?'step':''} ${dis?'disabled':''}" ${S.phase==='battle'?`onclick="playCard(${i})"`:`onclick="pickReward('${c.id}')"`}>
 <span class="cost">${c.cost}</span><div class="icon">${c.icon}</div><div class="name">${c.name}</div>
 <div class="desc">${c.desc}</div><div class="tag">${c.tag}</div></button>`}
function topHTML(){return `<div class="top"><div><h1>🃏 大题牌局</h1>
 <div class="sub">卡牌构筑打大题 · 出牌推进解题步骤</div></div>
 <div><span class="pill">❤️ ${Math.max(0,S.hp)} / ${S.maxhp}</span>
 <span class="pill">🪙 ${S.gold}</span><span class="pill">🎴 牌组 ${S.deck.length} 张</span></div></div>`}
function render(){
 if(S.phase==='map'){const names=['指数方程怪','单调性证明兽','三角函数巫妖','含参二次 Boss'];
  app.innerHTML=topHTML()+`<div class="card center"><h2>🗺️ 攻坚路线</h2>
  <div class="map">${names.map((n,i)=>`<span class="node ${i<S.node?'done':i===S.node?'now':''}">${i<S.node?'✔':'⚔️'}<br>${n}</span>${i<3?'<span>→</span>':''}`).join('')}</div>
  <p class="muted">每场战斗是一道完整大题：步骤牌按顺序打出造成大伤害，易错步骤反噬；<br>
  通用牌负责打击、防御、抽牌。打赢选一张新牌加入牌组，构筑你的解题流派。</p>
  <p><button class="act" onclick="startNode()">⚔️ 进入战斗：${names[S.node]}</button>
  ${!S.rested&&S.node>0?'<button class="act ghost" onclick="rest()">🔥 篝火休息（回 22 血，仅一次）</button>':''}</p></div>`;return}
 if(S.phase==='reward'){app.innerHTML=topHTML()+`<div class="card center"><h2>🎉 战斗胜利！选择一张牌加入牌组</h2>
  <div class="rewards">${S.rewardChoices.map(id=>cardHTML({...GENERIC[id]},0)).join('')}</div>
  <p><button class="act ghost" onclick="pickReward(null)">跳过（牌组更精简）</button></p></div>`;return}
 if(S.phase==='win'){app.innerHTML=topHTML()+`<div class="card center"><div class="grade">🏆</div>
  <h2>大题牌局 · 全通关！</h2><p class="muted">指数方程、单调性证明、三角函数、含参分类讨论——四道大题全部攻克，剩余生命 ${S.hp}，金币 ${S.gold}。</p>
  <p><button class="act" onclick="newRun()">↻ 再来一局</button></p></div>`;return}
 if(S.phase==='dead'){app.innerHTML=topHTML()+`<div class="card center"><div class="grade">💀</div>
  <h2>倒在了大题面前…</h2><p class="muted">小提示：步骤牌别乱打，先想顺序；防御牌留到敌人重击回合（每 3 回合）；灵感牌帮你找关键步骤。</p>
  <p><button class="act" onclick="newRun()">↻ 重新开始</button></p></div>`;return}
 const b=S.battle,p=b.p;
 app.innerHTML=topHTML()+`<div class="arena"><div>
  <div class="card enemy"><div class="face">${p.face}</div><h2>${p.name}</h2>
   <div class="sub">${p.chapter} · 第 ${b.turn} 回合</div>
   <div style="display:flex;justify-content:center;margin:8px 0"><div class="bar"><i style="width:${Math.max(0,b.ehp/b.emax*100)}%"></i></div></div>
   <div>Boss 血量 ${Math.max(0,b.ehp)} / ${b.emax} · 步骤进度 ${b.stepDone} / ${p.steps.length}</div>
   <div class="intent">⚠️ 意图：下回合攻击 ${b.intent+(b.turn%3===0?4:0)} 点${b.turn%3===0?'（重击回合！）':''}</div></div>
  <div class="card problem" style="margin-top:12px">${p.problem}</div>
  <div class="feedback ${S.feedback?S.feedback.kind:''}">${S.feedback?S.feedback.text:''}</div>
  <div class="hand">${b.hand.map((c,i)=>cardHTML(c,i)).join('')||'<p class="muted">手牌打空了，结束回合抽新牌。</p>'}</div>
  <div class="controls"><span class="pill">⚡ 能量 ${b.energy} / 3</span>
   <span class="pill">🛡️ 格挡 ${b.block}</span><span class="pill">🔥 连击 ${b.combo}</span>
   <span class="pill">抽牌堆 ${b.draw.length} · 弃牌堆 ${b.discard.length}</span>
   <button class="act" onclick="endTurn()">结束回合 ▶</button></div>
  <p class="muted center">键盘 1-9 出牌 · 空格结束回合 · 手柄方向键选牌 A 出牌 Y 结束回合</p></div>
  <div class="paper"><h3>📝 答题纸（同步书写）</h3>
   ${p.steps.slice(0,b.stepDone).map(s=>`<div class="line">${s.write}</div>`).join('')}
   <div class="line dim">▸ 下一步该写什么？从手牌里找出来打出去…</div></div></div>`}
let lastPad={};
addEventListener('keydown',e=>{if(!S)return;
 if(S.phase==='battle'){const n=parseInt(e.key);if(n>=1&&n<=9)playCard(n-1);
  if(e.code==='Space'){e.preventDefault();endTurn()}
  if(e.code==='ArrowRight')S.sel=Math.min(S.battle.hand.length-1,(S.sel||0)+1);
  if(e.code==='ArrowLeft')S.sel=Math.max(0,(S.sel||0)-1);
  if(e.code==='Enter')playCard(S.sel||0)}
 else if(e.code==='Enter'){if(S.phase==='map')startNode();else if(S.phase==='win'||S.phase==='dead')newRun()}});
function padLoop(){const gs=navigator.getGamepads?navigator.getGamepads():[];let g=null;
 for(const x of gs)if(x&&x.connected)g=x;
 if(g&&S){const press=i=>{const now=!!(g.buttons[i]&&g.buttons[i].pressed),was=!!lastPad[i];lastPad[i]=now;return now&&!was};
  if(S.phase==='battle'){if(press(15))S.sel=Math.min(S.battle.hand.length-1,(S.sel||0)+1);
   if(press(14))S.sel=Math.max(0,(S.sel||0)-1);
   if(press(0))playCard(S.sel||0);if(press(3))endTurn()}
  else if(press(0)){if(S.phase==='map')startNode();else if(S.phase==='win'||S.phase==='dead')newRun()}}
 requestAnimationFrame(padLoop)}
newRun();requestAnimationFrame(padLoop);
