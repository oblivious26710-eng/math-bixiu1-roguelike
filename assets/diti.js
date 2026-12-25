"use strict";
/* 大题攻坚战 · 例题试玩：含参二次函数分类讨论（必修一经典大题）
   分步选择 + 亲手填计算 + 答题纸同步书写 + 规范过程复盘；支持键鼠/手柄/触屏 */
const app=document.getElementById('app');
let M=2,C=1,step=0,hp=100,score=0,combo=0,mistakes=0,hints=0,sel=0,fillVal=0,feedback=null,finished=false;
let lastPad={};
function problemHTML(){return `已知函数 <b>f(x) = x² - 2ax + ${C}</b>，x ∈ [0, ${M}]。<br>
 (1) 当 a = 1 时，求 f(x) 的最小值；<br>
 (2) 求 f(x) 的最小值 g(a)（用 a 表示）。`}
function steps(){return [
 {tag:'审题 · 找对称轴',type:'choice',
  q:'第一步先干什么？这道题的突破口是？',
  opts:['先求导数','先配方找对称轴 x = a','先代入 x = 0','先画出 a 的图像'],ans:1,
  hint:'二次函数在闭区间上的最值，先看对称轴和区间的位置关系。',
  ok:'对！f(x) = (x-a)² + '+C+' - a²，对称轴 x = a。含参最值 = 对称轴与区间的位置关系。',
  bad:'必修一还没学导数。二次函数最值题的第一反应永远是：配方、找对称轴。',
  write:`解：f(x) = (x - a)² + ${C} - a²，对称轴为 x = a。`},
 {tag:'第(1)问 · 判断位置',type:'choice',
  q:`a = 1 时，对称轴 x = 1 与区间 [0, ${M}] 的关系是？`,
  opts:['对称轴在区间左侧','对称轴在区间内部','对称轴在区间右侧'],ans:1,
  hint:`1 在 0 和 ${M} 之间。`,
  ok:'对称轴在区间内，最小值就在顶点处取得。',
  bad:`x=1 明明落在 [0, ${M}] 里面。轴在区间内 → 最小值在顶点。`,
  write:`(1) a = 1 时对称轴 x = 1 ∈ [0, ${M}]，`},
 {tag:'第(1)问 · 亲手计算',type:'fill',
  q:'最小值 f(1) = 1 - 2 + '+C+' = ？（输入数字）',ans:C-1,
  hint:'把 x=1 代入 x²-2x+'+C+'。',
  ok:'计算正确。第(1)问拿下！',
  bad:'代入算一遍：1² - 2×1 + '+C+'。',
  write:`∴ f(x)min = f(1) = ${C-1}。`},
 {tag:'第(2)问 · 分类讨论框架',type:'choice',
  q:'a 是参数，对称轴 x = a 会移动。按什么标准分类？',
  opts:['按 a 的正负分两类','按对称轴在区间左 / 内 / 右分三类','不用分类，直接套顶点','按 x 的正负分'],ans:1,
  hint:'对称轴相对区间 [0,'+M+'] 只有三种位置。',
  ok:'这就是含参大题的核心框架：轴在左、轴在内、轴在右，三类讨论。',
  bad:'直接套顶点会丢分——a 不在区间内时顶点根本取不到。必须按轴的位置分三类。',
  write:`(2) 对称轴 x = a，按 a 与区间 [0, ${M}] 的位置分类讨论：`},
 {tag:'分类① 轴在左侧',type:'choice',
  q:'当 a < 0 时，f(x) 在 [0, '+M+'] 上的单调性与最小值是？',
  opts:[`单调递增，最小值 f(0) = ${C}`,'单调递减，最小值 f('+M+')','先减后增，最小值 f(a)'],ans:0,
  hint:'对称轴在区间左边，整个区间都在轴的右侧，开口向上 → 递增。',
  ok:'轴左 → 区间内递增 → 最小值在左端点 f(0)。',
  bad:'画个图：轴在 0 的左边，区间 [0,'+M+'] 全在轴右边，开口向上所以一路递增。',
  write:`① a < 0 时，f(x) 在 [0, ${M}] 上单调递增，f(x)min = f(0) = ${C}；`},
 {tag:'分类② 轴在区间内',type:'choice',
  q:'当 0 ≤ a ≤ '+M+' 时，最小值是？',
  opts:['f(0) = '+C,'f(a) = '+C+' - a²','f('+M+') = '+(M*M+C)+' - '+(2*M)+'a'],ans:1,
  hint:'轴在区间内，最小值在顶点 x=a 处，代入配方形式。',
  ok:'顶点值 f(a) = (a-a)² + '+C+' - a² = '+C+' - a²。',
  bad:'轴在区间内就取顶点值，把 x=a 代入 f(x)=(x-a)²+'+C+'-a²。',
  write:`② 0 ≤ a ≤ ${M} 时，f(x)min = f(a) = ${C} - a²；`},
 {tag:'分类③ 轴在右侧',type:'choice',
  q:'当 a > '+M+' 时，f(x) 在 [0, '+M+'] 上的单调性与最小值是？',
  opts:['单调递增，最小值 f(0)',`单调递减，最小值 f(${M}) = ${M*M+C} - ${2*M}a`,'先增后减，最小值 f(a)'],ans:1,
  hint:'轴在区间右边，整个区间在轴左侧，开口向上 → 递减，最小值在右端点。',
  ok:'轴右 → 区间内递减 → 最小值在右端点 f('+M+')。',
  bad:'轴在 '+M+' 的右边，区间全在轴左侧，越靠近轴越小，所以递减、右端点最小。',
  write:`③ a > ${M} 时，f(x) 在 [0, ${M}] 上单调递减，f(x)min = f(${M}) = ${M*M+C} - ${2*M}a。`},
 {tag:'汇总 · 写出 g(a)',type:'choice',
  q:'最后汇总，g(a) 的正确写法是？',
  opts:[`g(a) = ${C} - a²（对所有 a）`,
        `g(a) = ${C}（a<0）；${C}-a²（0≤a≤${M}）；${M*M+C}-${2*M}a（a>${M}）`,
        `g(a) = ${C}（a≤0）；${M*M+C}-${2*M}a（a>0）`],ans:1,
  hint:'把三类的结果按 a 的范围拼成分段函数，边界别写错。',
  ok:'分段函数汇总完成，这就是大题的满分结尾。',
  bad:'三类结果都要写进分段函数，漏一类扣一类分。',
  write:`综上，g(a) = ${C} (a<0)；${C}-a² (0≤a≤${M})；${M*M+C}-${2*M}a (a>${M})。`},
 {tag:'易错点复盘',type:'choice',
  q:'这道题最容易丢分的地方是？',
  opts:['计算粗心','忘记分类讨论，直接用顶点值当最小值','没写“解”字'],ans:1,
  hint:'想想 a=10 的时候，顶点 x=10 在区间里吗？',
  ok:'对！含参最值的灵魂就是分类讨论。记住框架：先找轴，再比位置，分三类。',
  bad:'计算错只扣小分；不分类讨论，整道第(2)问基本全丢。',
  write:'（框架：找对称轴 → 与区间比位置 → 左/内/右三类 → 分段汇总）'}]}
let STEPS=steps();
function esc(s){return s}
function render(){const total=STEPS.length;
 if(finished){const grade=mistakes===0&&hints===0?'S':mistakes+hints<=2?'A':mistakes+hints<=5?'B':'C';
  app.innerHTML=`<div class="top"><div><h1>⚔️ 大题攻坚战</h1><div class="sub">含参二次函数 · 分类讨论</div></div></div>
  <div class="grid"><div class="card center"><div class="grade">${grade}</div>
   <p class="problem">大题攻克！得分 <b>${score}</b> · 失误 ${mistakes} · 提示 ${hints}</p>
   <p class="muted">这道题的套路：<b>配方找对称轴 → 轴与区间比位置 → 左/内/右三类 → 分段汇总</b>。<br>
   考场上遇到含参二次函数最值，就是这个框架换数字。</p>
   <p><button class="act" onclick="variant()">🔀 变式重刷（换数字）</button>
   <button class="act ghost" onclick="restart()">↻ 再打一遍</button></p></div>
   <div class="paper"><h3>📝 完整规范过程</h3>${STEPS.map(s=>`<div class="line show">${s.write}</div>`).join('')}</div></div>`;
  return}
 const s=STEPS[step];
 app.innerHTML=`
 <div class="top"><div><h1>⚔️ 大题攻坚战</h1><div class="sub">必修一典型大题 · 含参二次函数分类讨论</div></div>
 <div class="bars"><span>Boss 血量<span class="bar bossbar"><i style="width:${(1-step/total)*100}%"></i></span></span>
 <span>生命<span class="bar hpbar"><i style="width:${hp}%"></i></span></span>
 <span class="combo">${combo>1?combo+' 连击!':''}</span><span>得分 ${score}</span></div></div>
 <div class="grid"><div>
  <div class="card problem">${problemHTML()}</div>
  <div class="card" style="margin-top:14px"><span class="step-tag">第 ${step+1} / ${total} 步 · ${s.tag}</span>
   <div class="q">${s.q}</div>
   ${s.type==='choice'?`<div class="opts">${s.opts.map((o,i)=>`<button class="opt ${i===sel?'sel':''}" onclick="choose(${i})"><span class="key">${'ABCD'[i]}</span>${o}</button>`).join('')}</div>`
   :`<div class="fillrow"><span style="font-size:20px">f(1) =</span>
     <input id="fill" type="number" inputmode="numeric" value="${fillVal}" oninput="fillVal=this.value">
     <button class="act" onclick="submitFill()">✔ 出招</button>
     <span class="muted">手柄：↑↓ 调数字，A 确认</span></div>`}
   <div class="feedback ${feedback?feedback.kind:''}">${feedback?feedback.text:''}</div>
   <p style="margin:14px 0 0"><button class="act ghost" onclick="useHint()">💡 提示（-30 分）</button>
   <span class="muted"> 键盘 1-4 选选项 · 手柄方向键+A</span></p>
  </div></div>
  <div class="paper"><h3>📝 答题纸（同步书写）</h3>
   ${STEPS.slice(0,step).map(x=>`<div class="line show">${x.write}</div>`).join('')}
   <div class="line show dim">▸ 正在写第 ${step+1} 步…</div></div></div>`;
 const inp=document.getElementById('fill');if(inp&&document.activeElement!==inp)inp.focus()}
function advance(okText){score+=100+combo*20;combo++;feedback={kind:'ok',text:'✔ '+okText};
 step++;sel=0;fillVal=0;if(step>=STEPS.length)finished=true;render()}
function punish(badText){mistakes++;combo=0;hp=Math.max(10,hp-15);score=Math.max(0,score-20);
 feedback={kind:'bad',text:'✘ '+badText+'（生命 -15，再试一次这一步）'};render()}
window.choose=function(i){const s=STEPS[step];if(i===s.ans)advance(s.ok);else punish(s.bad)};
window.submitFill=function(){const s=STEPS[step];const v=parseFloat(document.getElementById('fill').value);
 if(v===s.ans)advance(s.ok);else punish(s.bad)};
window.useHint=function(){hints++;score=Math.max(0,score-30);
 feedback={kind:'hint',text:'💡 '+STEPS[step].hint};render()};
window.restart=function(){step=0;hp=100;score=0;combo=0;mistakes=0;hints=0;feedback=null;finished=false;STEPS=steps();render()};
window.variant=function(){M=M===2?3:2;C=C===1?2:1;restart()};
addEventListener('keydown',e=>{if(finished){if(e.code==='Enter')variant();return}
 const s=STEPS[step];
 if(s.type==='choice'){const n=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);
  if(n>=0&&n<s.opts.length)choose(n);
  if(e.code==='ArrowDown')sel=Math.min(s.opts.length-1,sel+1);
  if(e.code==='ArrowUp')sel=Math.max(0,sel-1);
  if(e.code==='Enter')choose(sel);render()}
 else{if(e.code==='Enter')submitFill();
  if(e.code==='ArrowUp'){fillVal=(+fillVal||0)+1;render()}
  if(e.code==='ArrowDown'){fillVal=(+fillVal||0)-1;render()}}
 if(e.code==='KeyH')useHint()});
function padLoop(){const gs=navigator.getGamepads?navigator.getGamepads():[];let g=null;
 for(const x of gs)if(x&&x.connected)g=x;
 if(g){const press=i=>{const now=!!(g.buttons[i]&&g.buttons[i].pressed),was=!!lastPad[i];lastPad[i]=now;return now&&!was};
  if(finished){if(press(0))variant()}
  else{const s=STEPS[step];
   if(s.type==='choice'){if(press(13))sel=Math.min(s.opts.length-1,sel+1);
    if(press(12))sel=Math.max(0,sel-1);if(press(0))choose(sel);render()}
   else{if(press(12)){fillVal=(+fillVal||0)+1;render()}
    if(press(13)){fillVal=(+fillVal||0)-1;render()}if(press(0))submitFill()}
   if(press(3))useHint()}}
 requestAnimationFrame(padLoop)}
render();requestAnimationFrame(padLoop);
