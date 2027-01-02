// Puts it together: buttons, radio, the numbers on screen and the cards.
const $=i=>document.getElementById(i);let G=null,mode='title',paused=false,note=0,radio=[],talkT=0,laters=[],SAVE={};
try{SAVE=JSON.parse(localStorage.getItem('kestrel')||'{}')}catch(e){}
const keep=()=>{try{localStorage.setItem('kestrel',JSON.stringify(SAVE))}catch(e){}};
quiet.music=SAVE.music??.75;quiet.fx=SAVE.fx??1;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(SAVE.best&&!SAVE.bests)SAVE.bests={1:SAVE.best};SAVE.bests=SAVE.bests||{};SAVE.medals=SAVE.medals||{};
// --- touch: a stick on the left that starts under the thumb, two buttons on the right
const T={id:null,ox:0,oy:0,x:0,y:0},press={gun:new Set(),rk:new Set()},keys=new Set();
const stick=$('stick'),nub=$('nub');
function rest(){T.id=null;T.x=T.y=0;stick.style.cssText='';nub.style.transform=''}
addEventListener('pointerdown',e=>{if(e.pointerType=='touch'||e.pointerType=='pen')document.body.classList.add('t');if(mode!='play'||paused||e.target.closest('.btn,.card,#map'))return;
 if(e.pointerType=='mouse'){if(document.body.classList.contains('t'))return;press[e.button==2?'rk':'gun'].add('m');return}
 if(e.clientX<innerWidth*.5&&T.id===null){T.id=e.pointerId;const r=stick.offsetWidth/2,m=r+6;T.ox=clamp(e.clientX,m,innerWidth);T.oy=clamp(e.clientY,m,innerHeight-m);stick.style.cssText=`left:${T.ox-r}px;top:${T.oy-r}px;bottom:auto`;push(e)}});
function push(e){let x=e.clientX-T.ox,y=e.clientY-T.oy;const d=hyp(x,y),R=52;nub.style.transform=`translate(${x*Math.min(1,R/(d||1))}px,${y*Math.min(1,R/(d||1))}px)`;if(d<8){T.x=T.y=0;return}const m=Math.min(1,(d-8)/(R-8));T.x=x/d*m;T.y=y/d*m}
addEventListener('pointermove',e=>{if(e.pointerId===T.id)push(e)});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId===T.id)rest();if(e.pointerType=='mouse'){press.gun.delete('m');press.rk.delete('m')}for(const k in press)press[k].delete(e.pointerId);light()});
const light=()=>{$('bgun').classList.toggle('down',press.gun.size>0);$('brk').classList.toggle('down',press.rk.size>0)};
for(const[i,k]of[['bgun','gun'],['brk','rk']])$(i).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();document.body.classList.toggle('t',e.pointerType!='mouse'||document.body.classList.contains('t'));press[k].add(e.pointerId);light();buzz(8)});
const buzz=n=>{try{navigator.vibrate?.(n)}catch(e){}};
addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest('.scroll,input'))e.preventDefault()},{passive:false});document.addEventListener('dblclick',e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.code;if(e.target.matches?.('input')&&k.startsWith('Arrow'))return;if(/Arrow|Space/.test(k)&&mode=='play'&&!paused)e.preventDefault();if(e.repeat)return;document.body.classList.remove('t');
 if(['KeyP','KeyM','Escape'].includes(k)){if(mode=='play')paused?resume():pause();return}
 if(['Enter','Space'].includes(k)&&(mode!='play'||paused)){if(document.activeElement?.tagName!='BUTTON'){const b=document.querySelector('.card:not([hidden]) .go');if(b){e.preventDefault();b.click()}}return}keys.add(k)});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();press.gun.clear();press.rk.clear();rest();light()});
/* a controller: stick or cross to fly and to pick, A or the right trigger gun, B, X or the left trigger rocket, Menu for the map and pause */
const KEYLINE=$('title').querySelector('.keys'),KEYWORDS=KEYLINE.textContent;Pad.change=on=>{KEYLINE.textContent=on?'Stick flies, A gun, B rocket, Menu button map':KEYWORDS};
let padAt='';let padSeen=-1;function padStep(dt){Pad.poll();if(Pad.seen!=padSeen){padSeen=Pad.seen;$('padline').textContent=padSeen?'Controller: connected':'Controller: press any button on it'}if(Pad.gone)pause();const card=document.querySelector('.card:not([hidden])'),now=card?.id||'';if(now!=padAt){padAt=now;Pad.eat()}if(!Pad.on)return;if(document.body.classList.contains('t')){document.body.classList.remove('t');rest()}if(Pad.hit('a','b','menu')&&!document.hidden)wake();
 if(!card){if(Pad.hit('menu','view'))pause();return}if(now=='pause'&&Pad.hit('menu','view'))return resume();
 Pad.menu(card,dt,{first:card.querySelector('.go'),back:now=='pause'?resume:null})}
function input(){let x=T.x,y=T.y,k=(...a)=>a.some(c=>keys.has(c));const kx=k('ArrowRight','KeyD')-k('ArrowLeft','KeyA'),ky=k('ArrowDown','KeyS')-k('ArrowUp','KeyW');if(kx||ky){const l=hyp(kx,ky);x=kx/l;y=ky/l}
 let gun=press.gun.size>0||k('Space','KeyJ','KeyZ'),rk=press.rk.size>0||k('KeyK','KeyX','ShiftLeft','ShiftRight');
 if(Pad.x||Pad.y){x=Pad.x;y=Pad.y}const b=Pad.now;gun=gun||!!(b.a||b.rt);rk=rk||!!(b.b||b.x||b.lt);
 return{x,y,gun,rk}}
// --- radio and small notes
const PRI={missile:3,crash:3,boss:4,near:4,bossguns:3,win:5,ten:4,storm:3,devil:3,mast:2,garage:2,jail:2,radar2:2,radar1:2,depot:2};
const said=k=>LINES[k+'_'+C.n]?k+'_'+C.n:LINES[k]?k:null;
function hear(k){if(!said(k))return;radio=radio.filter(r=>r!=k);if((PRI[k]||0)>=3){radio.unshift(k);if(talkT<9&&(PRI[$('radio').dataset.k]||0)<(PRI[k]||0))talkT=0}else if(radio.length<3)radio.push(k)}
function radioStep(dt){talkT-=dt;if(talkT>0)return;const k=radio.shift();const r=$('radio');if(!k){r.classList.remove('on');r.dataset.k='';return}r.dataset.k=k;const id=said(k);$('words').textContent=LINES[id][1];r.classList.add('on');talkT=(CLIPS[id]?.[1]||3.5)+.7;speak(id)}
function tell(t){$('note').textContent=t;$('note').classList.add('on');note=1.9}
// --- numbers
const last={};const put=(i,v)=>{if(last[i]!==v){last[i]=v;$(i).textContent=v}};const cls=(i,c,v)=>{const k=i+c;if(last[k]!==v){last[k]=v;$(i).classList.toggle(c,v)}};
function hud(){const H=G.H;const n=v=>String(Math.ceil(v)),bar=(i,v)=>{v=Math.round(clamp(v,0,1)*50)*2+'%';const u=$(i).children[1].firstChild;if(u.style.width!=v)u.style.width=v};put('fuel',n(H.fuel));put('arm',n(H.arm));put('rk',n(H.rk|0));put('gun',n(H.gun|0));bar('hfuel',H.fuel/MAX.fuel);bar('harm',H.arm/MAX.arm);bar('hrk',H.rk/MAX.rk);bar('hgun',H.gun/MAX.gun);put('saved',G.saved+'/'+G.men.length);put('seats',aboard(G)+'/'+MAX.seats);put('lives','×'+Math.max(0,G.lives));cls('hfuel','low',H.fuel<24);cls('harm','low',H.arm<170);cls('hrk','low',H.rk<1);cls('hgun','low',H.gun<60);const q=goals(G);put('gt',q.text);put('gn',q.at||'');cls('gn','man',q.at==C.jobs.length+1)}
let shownHelp='';
function helpLine(){const H=G.H;let t='';const touch=document.body.classList.contains('t');
 if(!SAVE.taught||G.help){if(H.st=='landed'&&G.t<30&&!G.saved)t=touch||Pad.on?'Push the stick to take off':'Take off with the arrow keys';else if(G.en.length&&H.tg&&!G.fired&&H.st=='fly')t=Pad.on?'Hold A to fire. It aims by itself.':touch?'Hold GUN. It aims by itself.':'Hold Space to fire. It aims by itself.';else if(H.st=='fly'&&!H.hook&&!aboard(G)&&!G.saved&&G.men.some(m=>m.st=='wait'&&hyp(m.x-H.x,m.y-H.y)<230))t='Slow down above them and the winch works by itself';else if(H.st=='fly'&&aboard(G)&&!G.saved&&hyp(H.x-PAD.x,H.y-PAD.y)<260)t='Let go over the yellow circle to land'}
 if(G.hold){const i=input();t=hyp(i.x,i.y)>.25?'Wait for the crew to go back inside':''}
 if(t!=shownHelp){shownHelp=t;$('help').textContent=t;$('help').classList.toggle('on',!!t)}}
// --- cards
const show=id=>{for(const c of document.querySelectorAll('.card'))c.hidden=c.id!=id;document.body.dataset.mode=id||'play'};
function begin(){if(!here)return;crew=null;bits=[];close=0;wake();play('ui');G=newGame();G.easy=SAVE.easy;freshGround();puffs=[];laters=[];radio=[];talkT=0;cam.jump=1;mode='play';paused=false;show('');rest();hear('start');hear('plan');$('radio').classList.remove('on')}
function pause(){if(mode!='play'||paused)return;paused=true;show('pause');const q=goals(G);$('jobs').innerHTML=steps(G).map((s,i)=>`<li class="${s.got>=s.of?'done':i+1==q.at?'next':''} ${s.k=='men'?'man':''}"><b>${s.got>=s.of?'✓':i+1}</b><span>${s.text}${s.of>1&&s.got<s.of?` (${s.got} of ${s.of})`:''}</span></li>`).join('');drawMap($('mapc'),G);hush()}
function resume(){if(!paused)return;wake();paused=false;show('');rest();prev=0}
const mins=s=>`${s/60|0}:${String(s%60|0).padStart(2,'0')}`;
function finish(w){mode='end';paused=false;for(const m of['gun','rk'])press[m].clear();rest();light();
 const win=w=='win',D=C.boss,n=C.n;$('emore').hidden=true;$('estory').textContent='';
 if(win){hear('win');SAVE.taught=1;const t=Math.round(G.t),old=SAVE.bests[n],R=['Bronze','Silver','Gold'],md=G.lost||G.again?(G.lost<2&&!G.again?1:0):t<C.gold?2:1;if(!old||t<old)SAVE.bests[n]=t;SAVE.medals[n]=Math.max(SAVE.medals[n]||0,md);keep();
  $('eh').textContent=n==4?'The sea is going home':'Everyone is home';$('ep').textContent=R[md]+' medal';$('estats').innerHTML=`<div><b>${mins(t)}</b>Time</div><div><b>${G.saved}/${G.men.length}</b>Rescued</div><div><b>${G.lost}</b>Helicopters lost</div><div><b>${mins(SAVE.bests[n])}</b>Best time</div>`;
  $('estory').textContent=LINES[said('win')][1];if(n<4){$('ego').textContent='Next: '+CHAPTERS[n+1].name;$('ego').onclick=()=>{toTitle();choose(n+1)};$('emore').hidden=false}else{$('ego').textContent='Fly it again';$('ego').onclick=begin}}
 else{const b=w=='base';$('eh').textContent=b?D.lost:'No helicopters left';$('ep').textContent=b?D.tip:'Carry on from here with three more. Everything you have done stays done.';$('estats').innerHTML='';$('ego').textContent=b?D.retry:'Carry on';$('ego').onclick=()=>{wake();G.over=null;G.again=1;G.lives=Math.max(G.lives,b?2:3);if(b){for(const e of G.en)if(e.boss){e.hp=e.max}const B=G.boss;if(D.from){B.x=D.from[0];B.y=D.from[1]}else B.left=G.easy?D.easy:D.time;G.said.near=G.said.ten=0}if(b||G.H.st=='dead')G.H=newHeli();G.missiles.length=0;G.shots.length=0;cam.jump=1;mode='play';show('');rest();prev=0}}
 setTimeout(()=>show('end'),win?1600:500)}
$('go').onclick=begin;$('map').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();pause()});$('map').addEventListener('click',()=>pause());$('back').onclick=resume;$('restart').onclick=begin;$('home').onclick=toTitle;$('ehome').onclick=toTitle;$('emore').onclick=begin;
function toTitle(){mode='title';close=0;cv.style.transform='';paused=false;radio=[];$('radio').classList.remove('on');show('title');marks();wake();scene();prev=0}
for(const[i,k]of[['vmusic','music'],['vfx','fx']]){$(i).value=quiet[k]*100;$(i).oninput=()=>{quiet[k]=$(i).value/100;SAVE[k]=quiet[k];keep();volumes()}}
const lv=()=>{for(const b of document.querySelectorAll('[data-easy]'))b.setAttribute('aria-pressed',String(!!SAVE.easy==!!+b.dataset.easy))};for(const b of document.querySelectorAll('[data-easy]'))b.onclick=()=>{SAVE.easy=+b.dataset.easy;keep();lv();wake();play('ui');if(G)G.easy=SAVE.easy};lv();
// --- choosing a chapter: its pictures are fetched the first time it is picked
let here=0,want=0;
const MEDAL=['Bronze medal','Silver medal','Gold medal'];
function marks(){for(const b of document.querySelectorAll('#chs button')){const n=+b.dataset.n,m=SAVE.medals[n];b.setAttribute('aria-pressed',String(n==want));b.querySelector('i').className=m!=null?'m'+m:SAVE.bests[n]?'m1':'';b.setAttribute('aria-label',`Chapter ${n}, ${CHAPTERS[n].name}${m!=null?', '+MEDAL[m]:''}`)}
 const t=SAVE.bests[want];$('best').textContent=t?'Best time '+mins(t)+(SAVE.medals[want]!=null?', '+MEDAL[SAVE.medals[want]].toLowerCase():''):''}
async function choose(n){if(want==n&&here)return;want=n;here=0;const c=CHAPTERS[n];$('cname').textContent=c.name;$('story').textContent=c.story;$('craft').textContent=c.craft;$('go').disabled=true;$('go').textContent='Loading';marks();
 try{await Promise.all(filesOf(c).map(load));if(want!=n)return;chapter(n);prep();scene();tuneFor(n);here=n;SAVE.ch=n;keep();$('go').disabled=false;$('go').textContent='Fly'}catch(e){if(want==n){want=0;$('go').disabled=false;$('go').textContent='Try again';$('go').onclick=()=>{$('go').onclick=begin;choose(n)}}}}
for(const b of document.querySelectorAll('#chs button'))b.onclick=()=>{wake();play('ui');choose(+b.dataset.n)};
// --- what happened this step, made into pictures and sound
function events(){const H=G.H;for(const e of G.ev){const[k,a,b,c,d]=e;if(k=='fx')addFx(a,b,c,d);else if(k=='snd'){let v=1,p=0;if(b!=null){const q=hyp(b-H.x,c-H.y);v=clamp(1.15-q/900,0,1);p=clamp((b-H.x)/500,-.7,.7)}if(v>.02)play(a,v*(a=='gun'?.6:1),rnd(1.06,.94),p)}else if(k=='shake')cam.sh=Math.max(cam.sh,a);else if(k=='say')hear(a);else if(k=='note')tell(a);else if(k=='burn')stamp(a,b,c);else if(k=='later')laters.push([G.t+a,b,c,d,e[5]]);else if(k=='hit'){cam.sh=Math.max(cam.sh,a>50?7:2.5);play('hit',a>50?1:.6);buzz(a>50?60:15);$('flash').style.opacity=a>50?.5:.22;flash=.12}else if(k=='horn')play('horn');else if(k=='bolt'){G.flash=1;cam.sh=Math.max(cam.sh,4)}else if(k=='tracks'){if(!G.tr||hyp(a-G.tr[0],b-G.tr[1])>26){G.tr=[a,b];stamp('t',a+80,b-60);stamp('t',a-40,b+30)}}}
 G.ev.length=0;for(let i=laters.length;i--;)if(laters[i][0]<G.t){const l=laters.splice(i,1)[0];addFx(l[1],l[2],l[3],l[4]);play('boom')}}
let flash=0,prev=0,acc=0,beepT=0,demo=null;
function scene(){demo=newGame();demo.solid=[];demo.H.st='fly';demo.H.z=FLY;demo.H.a=-.5;demo.en=[];demo.items=[];demo.dev=[];const[x,y,z]=C.show;demo.men=demo.men.slice(0,3);demo.men.forEach((m,i)=>{m.x=z?x-24+i*24:x-50+i*32;m.y=z?y-4+i%2*14:y+342+i%2*18;m.z=m.g=z;m.st='wait'});freshGround();puffs=[];cam.jump=1}
function tick(now){requestAnimationFrame(tick);if(document.hidden||!here)return;let dt=prev?Math.min(.05,(now-prev)/1000):1/60;prev=now;padStep(dt);
 if(mode=='title'){demo.t+=dt;const H=demo.H;H.rot+=dt*30;H.x=C.show[0]+70+Math.sin(demo.t*.35)*22;H.y=C.show[1]+255+Math.sin(demo.t*.5)*14;if(C.weather=='storm'&&(demo.bt-=dt)<0){demo.bt=rnd(9,5);demo.flash=1;play('thunder',.5)}H.a=2.5+Math.sin(demo.t*.4)*.25;H.sp=0;H.vx=H.vy=0;draw(demo,dt,{show:1,calm});mood(.0,.1,1);return}
 if(paused){return}
 if(mode=='play'||mode=='end'){acc+=dt;const inp=mode=='play'?input():{x:0,y:0};let n=0;while(acc>=1/60&&n<4){step(G,1/60,inp);events();acc-=1/60;n++}if(n==4)acc=0;
  const H=G.H,k=cv.height/innerHeight,sm=innerHeight<520;crewStep(G,dt);events();const D=devicePixelRatio>3?3:devicePixelRatio||1,z=calm?1:1+close*.95;cv.style.transformOrigin=`${(H.x-ox)*DOT/D}px ${(H.y*KY-H.z*KZ-oy)*DOT/D}px`;cv.style.transform=z>1.004?`scale(${z.toFixed(3)})`:'';draw(G,dt,{calm,top:(sm?100:120)*k,bot:(sm?44:60)*k});hud();drawMini(G,dt);if(mode=='play')helpLine();radioStep(dt);
  if(note>0&&(note-=dt)<=0)$('note').classList.remove('on');if(flash>0&&(flash-=dt)<=0)$('flash').style.opacity=0;
  if(G.lockOn>0){beepT-=dt;if(beepT<=0){play('beep');beepT=.42-.32*G.lockOn}}else if(H.fuel<24&&H.st=='fly'){beepT-=dt;if(beepT<=0){play('low');beepT=1.6}}
  mood(mode=='end'?0:G.danger*.95,H.st=='dead'?.05:H.st=='landed'?.2:.3,.92+(H.sp||0)*.0007);
  if(G.over&&mode=='play')finish(G.over)}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode=='play')pause();hush();keys.clear();rest()}else{prev=0;if(!paused&&ac)wake()}});
addEventListener('resize',()=>{fit();cam.jump=1});fit();
show('title');requestAnimationFrame(tick);choose(CHAPTERS[SAVE.ch]?SAVE.ch:1);
