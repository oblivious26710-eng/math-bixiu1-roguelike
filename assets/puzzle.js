"use strict";
/* 函数遗迹 · 人教A版数学必修一解谜冒险
   俯视角房间闯关：选择门 / 推箱分集合 / 调参机关(看图调函数) / 踏石序列
   操作：键鼠 / 手柄 / 触屏 */
const cv=document.getElementById('game'),ctx=cv.getContext('2d');
const W=960,H=540,TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rand=(a,b)=>a+Math.random()*(b-a);
const keys={},mouse={x:0,y:0};let padName='',lastPad={},muted=false;
let AC=null;function beep(f,d=.09,type='triangle',v=.06){if(muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
const ROOMS=[
 {ch:'第一章 · 集合',name:'集合之门',type:'doors',color:'#4cc9f0',
  intro:'遗迹大门只认集合 A = { x | -1 < x ≤ 2 } 的成员。走进写着正确数字的门！',
  q:'哪个数属于 A = { x | -1 < x ≤ 2 } ？',doors:['-1','2','3'],answer:1,
  hint:'注意端点：-1 那边是 <（不含），2 那边是 ≤（包含）。',
  why:'-1 不满足 -1<x（取等不成立），3 不满足 x≤2，只有 2 同时满足两边。描述法里端点含不含，看不等号有没有等号。'},
 {ch:'第一章 · 集合',name:'元素归仓',type:'push',color:'#4cc9f0',
  intro:'把数字方块推到对应的集合区域：偶数进左仓 A，奇数进右仓 B。站在方块旁朝它走就能推。',
  hint:'2、4 是偶数去左边；3、5 是奇数去右边。推错了可以绕到另一边推回来。',
  why:'集合的确定性：每个元素要么属于集合、要么不属于，没有中间状态。分类讨论就是把元素按规则分仓。'},
 {ch:'第二章 · 一元二次函数',name:'抛物线之桥',type:'tune',color:'#ffd166',
  intro:'断桥需要一条抛物线 y = ax² + bx + c 来连接。走到控制台前按 E 互动，调整 a、b、c，让抛物线顶点落在金色标记 (2, -1) 上。',
  params:[{k:'a',label:'a',min:-2,max:2,step:.5,val:1},{k:'b',label:'b',min:-8,max:8,step:1,val:0},{k:'c',label:'c',min:-4,max:8,step:1,val:3}],
  fn:(p,x)=>p.a*x*x+p.b*x+p.c,view:{x:[-2,6],y:[-4,8]},target:{x:2,y:-1},
  check:p=>Math.abs(-p.b/(2*p.a)-2)<.01&&Math.abs(p.a*4+p.b*2+p.c+1)<.01,
  goalText:p=>`当前顶点 (${(-p.b/(2*p.a)).toFixed(1)}, ${(p.a*4+p.b*2+p.c).toFixed(1)}) → 目标 (2, -1)`,
  hint:'顶点横坐标 = -b/(2a)。先选 a=1，再让 -b/2=2 得 b=-4，最后代入 x=2 让函数值=-1 求 c。',
  why:'y=x²-4x+3 的顶点是 (2,-1)：对称轴 x=-b/(2a)=2，顶点纵坐标是 x=2 时的函数值。配方 y=(x-2)²-1 也能直接读出顶点。'},
 {ch:'第二章 · 不等式',name:'安全区之门',type:'doors',color:'#ffd166',
  intro:'地面机关 f(x)=x²-5x+6。走进让 f(x)<0 成立的 x 值之门，其余门下是陷阱！',
  q:'哪个 x 使 x²-5x+6 < 0 ？',doors:['x = 1','x = 2.5','x = 4'],answer:1,
  hint:'先因式分解：(x-2)(x-3)<0。开口向上的抛物线，小于 0 在两根之间。',
  why:'x²-5x+6=(x-2)(x-3)，根是 2 和 3。开口向上时 f(x)<0 在两根之间（2<x<3），2.5 在里面。口诀：大于取两边，小于取中间。'},
 {ch:'第三章 · 函数性质',name:'奇偶回廊',type:'graphdoors',color:'#06d6a0',
  intro:'三扇门上刻着三种函数的图像。走进「偶函数」的那扇门——它的图像关于 y 轴对称。',
  q:'哪幅图像是偶函数？',doors:['y = x³','y = x²','y = 2ˣ'],answer:1,
  graphs:[x=>x*x*x/8,x=>x*x/4-2,x=>Math.pow(2,x)/3-2],
  hint:'偶函数满足 f(-x)=f(x)，图像左右镜像对称。想想 x² 和 x³ 谁对称。',
  why:'y=x² 满足 f(-x)=(-x)²=x²=f(x)，是偶函数，图像关于 y 轴对称；y=x³ 是奇函数（关于原点对称），y=2ˣ 非奇非偶。'},
 {ch:'第三章 · 函数性质',name:'单调踏石',type:'stones',color:'#06d6a0',
  intro:'河面上的踏石刻着 f(x)=2x-1 在不同 x 处的函数值。按函数值从小到大的顺序踩过去——增函数的脚印！踩错会回到岸边。',
  values:[-3,1,-1,5,3],hint:'先算：x=-1→-3，x=0→-1，x=1→1，x=2→3，x=3→5。从 -3 开始依次踩。',
  why:'f(x)=2x-1 是增函数：x 越大 f(x) 越大。踏石顺序 -3,-1,1,3,5 正对应 x=-1,0,1,2,3 的单调递增。'},
 {ch:'第四章 · 指数函数',name:'指数之塔',type:'tune',color:'#ef476f',
  intro:'塔顶的信号灯在点 (2, 9) 处。调整底数 a，让指数函数 y = aˣ 的图像穿过金色标记点。',
  params:[{k:'a',label:'a',min:1,max:5,step:.5,val:2}],
  fn:(p,x)=>Math.pow(p.a,x),view:{x:[-1,3.5],y:[-2,14]},target:{x:2,y:9},
  check:p=>Math.abs(p.a*p.a-9)<.01,goalText:p=>`x=2 时 y = a² = ${(p.a*p.a).toFixed(2)} → 目标 9`,
  hint:'图像过 (2,9) 意味着 a²=9，a>0 所以 a=3。',
  why:'y=3ˣ 过 (2,9) 因为 3²=9。指数函数 y=aˣ（a>0 且 a≠1）恒过 (0,1)，底数越大增长越快。'},
 {ch:'第四章 · 对数函数',name:'对数之钥',type:'doors',color:'#ef476f',
  intro:'宝箱的密码锁：log₂ x = 3。走进写着正确 x 的门拿钥匙。',
  q:'log₂ x = 3，则 x = ?',doors:['6','8','9'],answer:1,
  hint:'对数是指数的逆运算：log₂x=3 就是问 2 的几次方等于 x。',
  why:'log₂x=3 ⟺ x=2³=8。对数 logₐN=b 的意思就是 aᵇ=N，指数和对数互为逆运算。'},
 {ch:'第五章 · 三角函数',name:'正弦共振',type:'tune',color:'#b388ff',
  intro:'遗迹的声波机关需要 y = A·sin(ωx) 与金色目标波完全重合。调整振幅 A 和角频率 ω，让两条波叠在一起。',
  params:[{k:'A',label:'A 振幅',min:.5,max:3,step:.5,val:1},{k:'w',label:'ω 角频率',min:.5,max:3,step:.5,val:1}],
  fn:(p,x)=>p.A*Math.sin(p.w*x),targetFn:x=>2*Math.sin(2*x),view:{x:[-.5,6.5],y:[-3.2,3.2]},
  check:p=>p.A===2&&p.w===2,goalText:p=>`当前 A=${p.A}，ω=${p.w} → 目标波最高点 2，一个周期长 π`,
  hint:'目标波最高到 2，所以 A=2；它在 0~π 内走完一个周期，周期 T=2π/ω=π，所以 ω=2。',
  why:'y=2sin(2x)：振幅 A=2 决定最高点，周期 T=2π/ω=π。A 管“多高”，ω 管“多密”，这就是 y=Asin(ωx+φ) 的两个关键参数。'},
 {ch:'终章 · 综合',name:'函数王座',type:'doors',color:'#ffd700',
  intro:'最后的王座之门，综合考验：关于 f(x)=x²-2x，下列哪个说法正确？',
  q:'f(x) = x² - 2x 的正确说法是？',doors:['在 (1,+∞) 单调递增','是奇函数','最小值是 0'],answer:0,
  hint:'配方：f(x)=(x-1)²-1。对称轴 x=1，右边递增；最小值在 x=1 处取 -1。',
  why:'f(x)=(x-1)²-1：对称轴 x=1，(1,+∞) 上单调递增，最小值 -1；f(-x)=x²+2x≠±f(x)，非奇非偶。五章知识，王座加冕！'}];

let state='menu',roomIdx=0,unlockedRoom=+(localStorage.getItem('fxmj_puzzle_unlock')||0);
let stars=JSON.parse(localStorage.getItem('fxmj_puzzle_stars')||'{}');
let P,blocks,stones,mistakes,hintsUsed,msg,msgT,shake,parts=[],menuSel=0;
let tune=null,showHint=false,solvedTimer=0;
const touch={lx:0,ly:0};
function room(){return ROOMS[roomIdx]}
function showMsg(t,d=4){msg=t;msgT=d}
function burst(x,y,color,n=24){for(let i=0;i<n;i++){const a=rand(0,TAU),s=rand(50,240);
 parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,life:rand(.4,.9),color,r:rand(2,5)})}}
function startRoom(i){roomIdx=i;const r=room();P={x:W/2,y:H-90,r:15,face:1,walk:0};
 mistakes=0;hintsUsed=0;showHint=false;tune=null;solvedTimer=0;shake=0;parts=[];
 blocks=r.type==='push'?[{x:330,y:250,v:2},{x:430,y:330,v:3},{x:530,y:250,v:4},{x:630,y:330,v:5}].map(b=>({...b,r:26})):null;
 stones=r.type==='stones'?r.values.map((v,i)=>({x:190+i*145,y:300+((i%2)?-55:55),v,r:42,done:false})):null;
 if(r.type==='stones')stones.expected=[...r.values].sort((a,b)=>a-b);
 state='play';showMsg(r.ch+' · '+r.name+'\n'+r.intro,7);beep(523,.14)}
function solveRoom(){const r=room();const star=mistakes===0&&hintsUsed===0?3:(mistakes+hintsUsed<=2?2:1);
 stars[roomIdx]=Math.max(stars[roomIdx]||0,star);localStorage.setItem('fxmj_puzzle_stars',JSON.stringify(stars));
 unlockedRoom=Math.max(unlockedRoom,Math.min(ROOMS.length-1,roomIdx+1));localStorage.setItem('fxmj_puzzle_unlock',unlockedRoom);
 state='solved';solvedTimer=0;burst(P.x,P.y,r.color,50);beep(784,.2);setTimeout(()=>beep(1046,.25),140)}
function wrong(why){mistakes++;shake=9;beep(160,.2,'sawtooth',.07);showMsg('✘ 不对哦。'+(why||'再想想，或者按 H 看提示。'),3.5)}

/* ---------- 输入 ---------- */
addEventListener('keydown',e=>{keys[e.code]=true;
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
 if(e.code==='KeyM')muted=!muted;
 if(state==='menu'){if(e.code==='ArrowDown'||e.code==='KeyS')menuSel=(menuSel+1)%(ROOMS.length+1);
  if(e.code==='ArrowUp'||e.code==='KeyW')menuSel=(menuSel+ROOMS.length)%(ROOMS.length+1);
  if(e.code==='Enter'||e.code==='Space')menuConfirm()}
 else if(state==='tune'){tuneKey(e.code)}
 else if(state==='play'){if(e.code==='KeyE'||e.code==='Space')interact();
  if(e.code==='KeyH')useHint();if(e.code==='Escape')state='menu'}
 else if(state==='solved'&&(e.code==='Enter'||e.code==='Space'))nextRoom()});
addEventListener('keyup',e=>keys[e.code]=false);
cv.addEventListener('mousemove',e=>{const r=cv.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*W;mouse.y=(e.clientY-r.top)/r.height*H});
cv.addEventListener('mousedown',()=>{if(state==='menu')menuClick();else if(state==='tune')tuneClick();else if(state==='solved')nextRoom()});
addEventListener('gamepadconnected',e=>{padName=e.gamepad.id.slice(0,26);showMsg('🎮 手柄已连接：'+padName,3)});
function pad(){const gs=navigator.getGamepads?navigator.getGamepads():[];for(const g of gs)if(g&&g.connected)return g;return null}
function padPressed(g,i){const now=!!(g.buttons[i]&&g.buttons[i].pressed),was=!!lastPad[i];lastPad[i]=now;return now&&!was}
function pollPad(){const g=pad();if(!g)return;
 if(state==='menu'){if(padPressed(g,13))menuSel=(menuSel+1)%(ROOMS.length+1);
  if(padPressed(g,12))menuSel=(menuSel+ROOMS.length)%(ROOMS.length+1);
  if(padPressed(g,0))menuConfirm()}
 else if(state==='tune'){if(padPressed(g,14))tuneKey('ArrowLeft');if(padPressed(g,15))tuneKey('ArrowRight');
  if(padPressed(g,12))tuneKey('ArrowUp');if(padPressed(g,13))tuneKey('ArrowDown');
  if(padPressed(g,0))tuneKey('Enter');if(padPressed(g,1))tuneKey('Escape')}
 else if(state==='play'){if(padPressed(g,0))interact();if(padPressed(g,3))useHint();if(padPressed(g,1))state='menu'}
 else if(state==='solved'){if(padPressed(g,0))nextRoom()}}
function bindStick(id,cb){const el=document.getElementById(id);if(!el)return;const knob=el.querySelector('i');let idt=null;
 const move=e=>{const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  let dx=(e.clientX-cx)/(r.width/2),dy=(e.clientY-cy)/(r.height/2);const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}
  knob.style.transform=`translate(calc(-50% + ${dx*34}px),calc(-50% + ${dy*34}px))`;cb(dx,dy)};
 el.addEventListener('pointerdown',e=>{idt=e.pointerId;el.setPointerCapture(idt);move(e)});
 el.addEventListener('pointermove',e=>{if(e.pointerId===idt)move(e)});
 const end=e=>{if(e.pointerId===idt){idt=null;knob.style.transform='translate(-50%,-50%)';cb(0,0)}};
 el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end)}
bindStick('stick-left',(x,y)=>{touch.lx=x;touch.ly=y});
document.getElementById('btn-dash').addEventListener('pointerdown',e=>{e.preventDefault();
 if(state==='play')interact();else if(state==='tune')tuneKey('Enter');else if(state==='solved')nextRoom();else if(state==='menu')menuConfirm()});
document.getElementById('btn-bomb').addEventListener('pointerdown',e=>{e.preventDefault();if(state==='play')useHint()});
function menuConfirm(){if(menuSel<ROOMS.length){if(menuSel<=unlockedRoom)startRoom(menuSel);else showMsg('先通关前面的房间',2)}
 else muted=!muted}
function menuClick(){for(let i=0;i<=ROOMS.length;i++){const y=150+i*34;
 if(mouse.x>W/2-320&&mouse.x<W/2+320&&mouse.y>y-20&&mouse.y<y+14){menuSel=i;menuConfirm();return}}}
function useHint(){if(!showHint){showHint=true;hintsUsed++;beep(988,.12)}showMsg('💡 提示：'+room().hint,6)}
function nextRoom(){if(roomIdx>=ROOMS.length-1)state='win';else startRoom(roomIdx+1)}
function interact(){const r=room();
 if(r.type==='tune'&&Math.hypot(P.x-W/2,P.y-330)<115){tune={sel:0,params:r.params.map(p=>({...p}))};state='tune';beep(659,.12)}}
function tuneVals(){const o={};tune.params.forEach(p=>o[p.k]=p.val);return o}
function tuneKey(code){const r=room();
 if(code==='ArrowLeft'||code==='KeyA')tune.sel=(tune.sel+tune.params.length-1)%tune.params.length;
 else if(code==='ArrowRight'||code==='KeyD')tune.sel=(tune.sel+1)%tune.params.length;
 else if(code==='ArrowUp'||code==='KeyW'){const p=tune.params[tune.sel];p.val=clamp(+(p.val+p.step).toFixed(2),p.min,p.max);beep(700,.05,'square',.03)}
 else if(code==='ArrowDown'||code==='KeyS'){const p=tune.params[tune.sel];p.val=clamp(+(p.val-p.step).toFixed(2),p.min,p.max);beep(560,.05,'square',.03)}
 else if(code==='Escape'||code==='KeyB'){state='play';tune=null}
 else if(code==='Enter'||code==='Space'){if(r.check(tuneVals())){tune=null;solveRoom()}
  else wrong('参数还不对，看图再调一调。')}}
function tuneClick(){const r=room();
 tune.params.forEach((p,i)=>{const y=428+i*34;
  if(mouse.y>y-16&&mouse.y<y+16){tune.sel=i;
   if(mouse.x>W/2+120&&mouse.x<W/2+165)tuneKey('ArrowDown');
   if(mouse.x>W/2+175&&mouse.x<W/2+220)tuneKey('ArrowUp')}});
 if(mouse.x>W/2-90&&mouse.x<W/2+90&&mouse.y>492&&mouse.y<528)tuneKey('Enter')}

/* ---------- 更新 ---------- */
const DOOR_X=[240,480,720];
function update(dt){pollPad();if(msgT>0)msgT-=dt;shake=Math.max(0,shake-40*dt);
 for(const p of parts){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=160*dt}parts=parts.filter(p=>p.t<p.life);
 if(state==='solved'){solvedTimer+=dt;return}
 if(state!=='play')return;
 let mx=(keys.KeyD?1:0)-(keys.KeyA?1:0),my=(keys.KeyS?1:0)-(keys.KeyW?1:0);
 const g=pad();if(g){const dz=v=>Math.abs(v)<.18?0:v;
  if(dz(g.axes[0])||dz(g.axes[1])){mx=dz(g.axes[0]);my=dz(g.axes[1])}
  if(g.buttons[14].pressed)mx=-1;if(g.buttons[15].pressed)mx=1;
  if(g.buttons[12].pressed)my=-1;if(g.buttons[13].pressed)my=1}
 if(touch.lx||touch.ly){mx=touch.lx;my=touch.ly}
 const m=Math.hypot(mx,my);if(m>1){mx/=m;my/=m}
 const sp=225,nx=clamp(P.x+mx*sp*dt,44,W-44),ny=clamp(P.y+my*sp*dt,120,H-44);
 if(mx)P.face=mx>0?1:-1;if(m>.1)P.walk+=dt*9;
 const r=room();
 if(r.type==='push'){let px=nx,py=ny;
  for(const b of blocks){if(Math.abs(px-b.x)<P.r+b.r-4&&Math.abs(py-b.y)<P.r+b.r-4){
    const bx=clamp(b.x+(px-P.x),70,W-70),by=clamp(b.y+(py-P.y),150,H-70);
    let blocked=false;for(const o of blocks)if(o!==b&&Math.abs(bx-o.x)<b.r+o.r-4&&Math.abs(by-o.y)<b.r+o.r-4)blocked=true;
    if(!blocked){b.x=bx;b.y=by}else{px=P.x;py=P.y}}}
  P.x=px;P.y=py;
  const ok=blocks.every(b=>b.v%2===0?b.x<300:b.x>W-300);
  if(ok)solveRoom()}
 else{P.x=nx;P.y=ny}
 if(r.type==='doors'||r.type==='graphdoors'){
  DOOR_X.forEach((dx,i)=>{if(Math.abs(P.x-dx)<46&&P.y<168){
   if(i===r.answer)solveRoom();else{P.y=H-110;wrong('这扇门不对。')}}})}
 if(r.type==='stones'){for(const s of stones){if(!s.done&&Math.hypot(P.x-s.x,P.y-s.y)<s.r){
   const expected=stones.expected[stones.filter(x=>x.done).length];
   if(s.v===expected){s.done=true;beep(660+stones.filter(x=>x.done).length*90,.14);burst(s.x,s.y,'#06d6a0',16);
    if(stones.every(x=>x.done))solveRoom()}
   else{stones.forEach(x=>x.done=false);P.x=W/2;P.y=H-90;wrong('顺序错了，踏石重置。想想增函数：x 越大，f(x) 越大。')}}}}
}

/* ---------- 绘制 ---------- */
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function text(t,x,y,size=16,color='#fff',align='center',bold=false){ctx.fillStyle=color;ctx.font=(bold?'700 ':'')+size+'px "PingFang SC","Microsoft YaHei",sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(t,x,y)}
function wrap(t,x,y,maxW,size,color,lh=24){let line='',yy=y;for(const ch of t){if(ctx.measureText(line+ch).width>maxW&&line){text(line,x,yy,size,color);line=ch;yy+=lh}else line+=ch}
 if(line)text(line,x,yy,size,color);return yy}
function drawBG(color){const grd=ctx.createRadialGradient(W/2,H/2,60,W/2,H/2,640);
 grd.addColorStop(0,'#1c1745');grd.addColorStop(1,'#090818');ctx.fillStyle=grd;ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='#ffffff0d';for(let x=0;x<=W;x+=48){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}
 for(let y=0;y<=H;y+=48){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
 ctx.strokeStyle=color+'66';ctx.lineWidth=3;rr(28,104,W-56,H-132,18);ctx.stroke()}
function drawPlayer(){ctx.save();ctx.translate(P.x,P.y);ctx.scale(P.face,1);
 const bob=Math.abs(Math.sin(P.walk))*3;
 ctx.fillStyle='#0006';ctx.beginPath();ctx.ellipse(0,22,16,5,0,0,TAU);ctx.fill();
 ctx.fillStyle='#2b1b5e';ctx.beginPath();ctx.moveTo(-16,20-bob);ctx.quadraticCurveTo(-19,-8,0,-13-bob);ctx.quadraticCurveTo(19,-8,16,20-bob);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#b388ff';ctx.lineWidth=2;ctx.stroke();
 ctx.fillStyle='#ffe3d3';ctx.beginPath();ctx.arc(0,-17-bob,12.5,0,TAU);ctx.fill();
 ctx.fillStyle='#f4f6ff';ctx.beginPath();ctx.arc(-6,-23-bob,8.5,0,TAU);ctx.arc(6,-25-bob,9.5,0,TAU);ctx.fill();
 ctx.fillStyle='#241b4d';rr(-12,-29-bob,24,6.5,3);ctx.fill();
 ctx.beginPath();ctx.moveTo(-7,-29-bob);ctx.lineTo(0,-50-bob);ctx.lineTo(9,-29-bob);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#ffd166';ctx.stroke();
 ctx.fillStyle='#241b4d';ctx.beginPath();ctx.arc(4.5,-16-bob,2.1,0,TAU);ctx.fill();
 ctx.fillStyle='#ffcf87';rr(3,-10-bob,12,7.5,2);ctx.fill();text('🍞',9,-6-bob,9);ctx.restore()}
function drawRoom(){const r=room();ctx.save();if(shake>0)ctx.translate(rand(-shake,shake),rand(-shake,shake));
 drawBG(r.color);
 text(r.ch+' · '+r.name,44,34,20,r.color,'left',true);
 text('房间 '+(roomIdx+1)+' / '+ROOMS.length,W-44,34,15,'#c9ccff','right');
 text('失误 '+mistakes+' · 提示 '+hintsUsed+' · H 提示 · Esc 菜单',W-44,60,13,'#8f93c9','right');
 if(r.q)text(r.q,W/2,72,19,'#fff','center',true);
 if(r.type==='doors'||r.type==='graphdoors'){DOOR_X.forEach((dx,i)=>{
   ctx.fillStyle='#241b4d';rr(dx-62,112,124,86,12);ctx.fill();ctx.strokeStyle=r.color;ctx.lineWidth=3;ctx.stroke();
   ctx.fillStyle='#ffd166';ctx.beginPath();ctx.arc(dx+44,158,5,0,TAU);ctx.fill();
   if(r.type==='graphdoors'){drawMiniGraph(dx,148,r.graphs[i],r.color);text(r.doors[i],dx,186,15,'#fff','center',true)}
   else text(r.doors[i],dx,156,24,'#fff','center',true)})}
 if(r.type==='push'){ctx.fillStyle='#4cc9f022';rr(44,150,256,H-210,14);ctx.fill();
  ctx.strokeStyle='#4cc9f0';ctx.setLineDash([8,6]);rr(44,150,256,H-210,14);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle='#ef476f22';rr(W-300,150,256,H-210,14);ctx.fill();
  ctx.strokeStyle='#ef476f';ctx.setLineDash([8,6]);rr(W-300,150,256,H-210,14);ctx.stroke();ctx.setLineDash([]);
  text('A = { 偶数 }',172,176,19,'#aee9ff','center',true);text('B = { 奇数 }',W-172,176,19,'#ffb3c6','center',true);
  for(const b of blocks){const home=b.v%2===0?b.x<300:b.x>W-300;
   ctx.fillStyle=home?'#14532d':'#3b2a86';rr(b.x-b.r,b.y-b.r,b.r*2,b.r*2,10);ctx.fill();
   ctx.strokeStyle=home?'#06d6a0':'#b388ff';ctx.lineWidth=3;ctx.stroke();
   text(b.v,b.x,b.y,26,'#fff','center',true)}}
 if(r.type==='stones'){ctx.fillStyle='#0e3a5c88';ctx.fillRect(40,190,W-80,240);
  text('f(x) = 2x - 1，按函数值从小到大踩',W/2,214,16,'#aee9ff','center',true);
  for(const s of stones){ctx.fillStyle=s.done?'#14532d':'#3b2a86';
   ctx.beginPath();ctx.ellipse(s.x,s.y,s.r,s.r*.72,0,0,TAU);ctx.fill();
   ctx.strokeStyle=s.done?'#06d6a0':'#b388ff';ctx.lineWidth=3;ctx.stroke();
   text(s.v,s.x,s.y,24,'#fff','center',true);if(s.done)text('✔',s.x,s.y-34,18,'#06d6a0')}}
 if(r.type==='tune'){ctx.fillStyle='#241b4d';rr(W/2-95,272,190,104,14);ctx.fill();
  ctx.strokeStyle=r.color;ctx.lineWidth=3;ctx.stroke();
  text('⚙ 函数控制台',W/2,302,19,'#fff','center',true);
  text('走近按 E / 手柄 A 互动',W/2,334,14,'#c9ccff');
  drawMiniGraph(W/2,246,x=>r.fn(Object.fromEntries(r.params.map(p=>[p.k,p.val])),x),r.color,150,54)}
 drawPlayer();
 for(const p of parts){ctx.globalAlpha=1-p.t/p.life;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,TAU);ctx.fill()}
 ctx.globalAlpha=1;ctx.restore();
 if(msgT>0&&msg){const lines=msg.split('\n');ctx.fillStyle='#0b0a20e8';
  const wdt=820,hgt=lines.length>1?86:52;rr(W/2-wdt/2,H-hgt-14,wdt,hgt,14);ctx.fill();
  ctx.strokeStyle=r.color;ctx.stroke();
  lines.forEach((l,i)=>{ctx.font=(i===0?'700 ':'')+'15px "PingFang SC","Microsoft YaHei",sans-serif';
   if(ctx.measureText(l).width>780)wrap(l,W/2,H-hgt+16+i*44,780,15,i===0?'#ffd166':'#eef0ff',21);
   else text(l,W/2,H-hgt+8+(i+.5)*(hgt/lines.length),15,i===0?'#ffd166':'#eef0ff','center',i===0)})}}
function drawMiniGraph(cx,cy,fn,color,w=104,h=58){ctx.save();ctx.translate(cx,cy);
 ctx.strokeStyle='#ffffff33';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-w/2,0);ctx.lineTo(w/2,0);ctx.moveTo(0,-h/2);ctx.lineTo(0,h/2);ctx.stroke();
 ctx.strokeStyle=color;ctx.lineWidth=2.5;ctx.beginPath();let started=false;
 for(let px=-w/2;px<=w/2;px+=3){const x=px/(w/2)*2.4,y=fn(x),py=clamp(-y*9,-h/2,h/2);
  if(!started){ctx.moveTo(px,py);started=true}else ctx.lineTo(px,py)}ctx.stroke();ctx.restore()}
function drawTune(){drawRoom();const r=room();ctx.fillStyle='#050510d9';ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#171233';rr(150,52,W-300,H-80,20);ctx.fill();ctx.strokeStyle=r.color;ctx.lineWidth=2;ctx.stroke();
 text('⚙ '+r.name+' · 调参机关',W/2,88,23,r.color,'center',true);
 /* 坐标图 */
 const gx=250,gy=118,gw=460,gh=250,v=r.view;
 const X=x=>gx+(x-v.x[0])/(v.x[1]-v.x[0])*gw,Y=y=>gy+gh-(y-v.y[0])/(v.y[1]-v.y[0])*gh;
 ctx.fillStyle='#0b0a20';rr(gx,gy,gw,gh,10);ctx.fill();
 ctx.strokeStyle='#ffffff22';ctx.lineWidth=1;
 for(let x=Math.ceil(v.x[0]);x<=v.x[1];x++){ctx.beginPath();ctx.moveTo(X(x),gy);ctx.lineTo(X(x),gy+gh);ctx.stroke();text(x,X(x),gy+gh+14,11,'#8f93c9')}
 for(let y=Math.ceil(v.y[0]);y<=v.y[1];y+=2){ctx.beginPath();ctx.moveTo(gx,Y(y));ctx.lineTo(gx+gw,Y(y));ctx.stroke();text(y,gx-16,Y(y),11,'#8f93c9')}
 ctx.strokeStyle='#ffffff55';ctx.beginPath();ctx.moveTo(gx,Y(0));ctx.lineTo(gx+gw,Y(0));ctx.moveTo(X(0),gy);ctx.lineTo(X(0),gy+gh);ctx.stroke();
 const plot=(fn,color,width,dash)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash||[]);ctx.beginPath();let st=false;
  for(let px=0;px<=gw;px+=3){const x=v.x[0]+px/gw*(v.x[1]-v.x[0]),y=fn(x);
   if(y<v.y[0]-1||y>v.y[1]+1){st=false;continue}
   if(!st){ctx.moveTo(gx+px,Y(clamp(y,v.y[0],v.y[1])));st=true}else ctx.lineTo(gx+px,Y(clamp(y,v.y[0],v.y[1])))}
  ctx.stroke();ctx.setLineDash([])};
 if(r.targetFn)plot(r.targetFn,'#ffd700',3,[7,6]);
 plot(x=>r.fn(tuneVals(),x),r.color,3.5);
 if(r.target){ctx.fillStyle='#ffd700';ctx.shadowColor='#ffd700';ctx.shadowBlur=14;
  ctx.beginPath();ctx.arc(X(r.target.x),Y(r.target.y),7,0,TAU);ctx.fill();ctx.shadowBlur=0;
  text(`(${r.target.x}, ${r.target.y})`,X(r.target.x)+34,Y(r.target.y)-14,14,'#ffd700','left',true)}
 text(r.goalText(tuneVals()),W/2,398,16,'#fff','center',true);
 tune.params.forEach((p,i)=>{const y=428+i*34,sel=i===tune.sel;
  ctx.fillStyle=sel?'#3b2a86':'#241b4d';rr(W/2-230,y-16,460,32,9);ctx.fill();
  if(sel){ctx.strokeStyle='#ffd166';ctx.stroke()}
  text(p.label+' = '+p.val,W/2-60,y,17,'#fff','center',sel);
  text('－',W/2+142,y,20,'#ffb3c6','center',true);text('＋',W/2+197,y,20,'#7bf1d3','center',true)});
 const by=428+tune.params.length*34+8;
 ctx.fillStyle='#14532d';rr(W/2-90,by,180,36,10);ctx.fill();ctx.strokeStyle='#06d6a0';ctx.stroke();
 text('✔ 确认机关 (Enter)',W/2,by+18,16,'#fff','center',true);
 text('←→ 选参数 · ↑↓ 调整 · Esc 返回',W/2,by+52,13,'#8f93c9')}
function drawMenu(){drawBG('#b388ff');
 text('函 数 遗 迹',W/2,58,46,'#fff','center',true);
 text('人教A版数学必修一 · 解谜冒险',W/2,94,17,'#c9ccff');
 text('用集合开门，调抛物线搭桥，对齐正弦波——想清楚了再动手。',W/2,120,14,'#8f93c9');
 const items=[...ROOMS.map((r,i)=>{const st=stars[i]?' '+'★'.repeat(stars[i])+'☆'.repeat(3-stars[i]):'';
   return (i<=unlockedRoom?'▶ ':'🔒 ')+r.ch+' · '+r.name+st}),(muted?'🔇 音效：关':'🔊 音效：开')];
 items.forEach((t,i)=>{const y=150+i*34,sel=i===menuSel;
  ctx.fillStyle=sel?'#3b2a86':'#171233aa';rr(W/2-320,y-20,640,32,10);ctx.fill();
  if(sel){ctx.strokeStyle=i<ROOMS.length?ROOMS[i].color:'#ffd166';ctx.lineWidth=2;ctx.stroke()}
  text(t,W/2,y-3,15,i<ROOMS.length&&i>unlockedRoom?'#666b96':'#fff','center',sel)});
 const total=Object.values(stars).reduce((a,b)=>a+b,0);
 text((padName?'🎮 '+padName+' 已连接 · ':'')+'总星星 '+total+' / 30 · 方向键/手柄选择，Enter/A 进入',W/2,H-18,13,'#8f93c9')}
function drawSolved(){drawRoom();const r=room();ctx.fillStyle='#050510c4';ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#171233';rr(170,120,W-340,300,20);ctx.fill();ctx.strokeStyle=r.color;ctx.lineWidth=2;ctx.stroke();
 text('🎉 机关解开！',W/2,168,32,'#ffd166','center',true);
 text('★'.repeat(stars[roomIdx]||1)+'☆'.repeat(3-(stars[roomIdx]||1)),W/2,208,30,'#ffd700');
 text('📖 知识点',W/2,246,17,r.color,'center',true);
 ctx.font='16px "PingFang SC","Microsoft YaHei",sans-serif';
 wrap(r.why,W/2,282,540,16,'#eef0ff',26);
 text(roomIdx>=ROOMS.length-1?'按 Enter / 手柄 A 登上王座':'按 Enter / 手柄 A 进入下一房间',W/2,392,15,'#8f93c9')}
function drawWin(){drawBG('#ffd700');
 text('🏆 函数王座 · 加冕！',W/2,170,44,'#ffd700','center',true);
 const total=Object.values(stars).reduce((a,b)=>a+b,0);
 text('必修一五章全部通关，总星星 '+total+' / 30',W/2,230,20,'#fff');
 text('集合、不等式、函数、指数对数、三角——你不是背下来的，是亲手用出来的。',W/2,272,16,'#c9ccff');
 text('按 Enter 回菜单，可以重刷房间拿满三星',W/2,330,15,'#8f93c9')}
addEventListener('keydown',e=>{if(state==='win'&&(e.code==='Enter'||e.code==='Space'))state='menu'});
function draw(){ctx.clearRect(0,0,W,H);
 if(state==='menu')drawMenu();else if(state==='tune')drawTune();
 else if(state==='solved')drawSolved();else if(state==='win')drawWin();else drawRoom()}
let last=performance.now();
function loop(now){const dt=Math.min(.033,(now-last)/1000);last=now;update(dt);draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
