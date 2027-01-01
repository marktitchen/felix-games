// Today's three games and the sticker book. Adds its own row above the big pictures and its own full-screen book.
// Uses the app's own parts: GAMES (dashboard), window.play and #hall (shell.js), and Family (family.js) for who is playing,
// saving, the 'app:closed' and 'app:profile' events, and Family.after(90), which runs once the thumbs card has gone.
// Saved for each person as 'daily-v1':
//   day    today's date, picks: today's three game ids, secs: seconds played today by game id
//   won    true once today's sticker is earned, pend: that sticker's number until the pack is opened, last: the newest one
//   got    sticker number -> times won (2 or more is shiny)
//   games  game id -> [days played, last day played] (one day gives its sticker, SHINY days make it shiny)
//   log    date -> which of that day's three were played, for the last 60 days
{
const KEY='daily-v1',NEED=60,SHINY=3,COUNT=24;      // NEED: seconds in a game before it counts
const LEARN=['hen-spelling','pocket-reef','glitch-lab','midnight-train','nori-silent-sea','numbeasts','word-doors','felix-game','phonics-keyboard','skills-quest','submarine-rescue','block-builder','marble-run','glitch-cube','neon-knots','glitch-gates','reef-band'];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,here='daily/';
const el=(tag,cls,html='')=>{const e=document.createElement(tag);if(cls)e.className=cls;e.innerHTML=html;if(tag=='button')e.type='button';return e};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const date=(d=new Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const game=id=>GAMES.find(g=>g.id==id);

// ---------- what is saved ----------
const save=(s,who)=>Family.set(KEY,s,who);
function load(who=Family.who()){
 const s={day:'',picks:[],secs:{},won:false,pend:null,last:null,got:{},games:{},log:{},...Family.get(KEY,who)};
 const d=date();
 if(s.day!=d||s.picks.some(id=>!game(id))){
  const same=s.day==d;s.picks=choose(s,who);s.day=d;if(!same){s.secs={};s.won=false}
  save(s,who);
 }
 return s;
}
// One learning game, one that hasn't been played for longest, and one favourite. Not the same as the day before, and never
// a game this person last gave a thumbs down.
function choose(s,who){
 const old=new Set(s.picks),out=[],plays=Family.get('family-v1','felix')?.games?.[who]||{},lastDay=g=>s.games[g.id]?.[1]||'',days=g=>s.games[g.id]?.[0]||0;
 const ok=GAMES.filter(g=>!g.only&&!(plays[g.id]?.vote<0));      // a game for one person is always first anyway
 const mix=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 const take=(list,order,n)=>{let l=mix(list.filter(g=>!out.includes(g.id)));const fresh=l.filter(g=>!old.has(g.id));if(fresh.length)l=fresh;
  l=l.sort(order).slice(0,n);if(l.length)out.push(l[Math.random()*l.length|0].id)};
 const oldest=(a,b)=>lastDay(a)<lastDay(b)?-1:lastDay(a)>lastDay(b)?1:0,most=(a,b)=>days(b)-days(a);
 const learn=ok.filter(g=>LEARN.includes(g.id)),rest=ok.filter(g=>!LEARN.includes(g.id));
 if(!learn.length)learn.push(...GAMES.filter(g=>LEARN.includes(g.id)));if(rest.length<4)rest.splice(0,99,...GAMES.filter(g=>!g.only&&!LEARN.includes(g.id)));
 take(learn,oldest,4);take(rest,oldest,5);
 const loved=rest.filter(days);take(loved.length>4?loved:rest,most,loved.length>4?6:99);
 return mix(out);
}
const done=(s,id)=>(s.secs[id]||0)>=NEED;
// The next sticker: one not won yet while there are any, then the ones won least often, which turn shiny.
function nextSticker(s){
 const n=i=>s.got[i]||0,low=Math.min(...Array.from({length:COUNT},(_,i)=>n(i))),l=[];
 for(let i=0;i<COUNT;i++)if(n(i)==low&&i!==s.last)l.push(i);
 return l[Math.random()*l.length|0]??0;
}

// ---------- sound ----------
const DAILY_CLIPS=/*CLIPS*/{"today":[0,24867],"one":[24867,17762],"two":[42629,19643],"three":[62272,23613],"new_felix":[85885,24867],"new":[110752,20270],"done":[131022,29256],"game":[160278,26748],"shiny":[187026,25494],"locked":[212520,19016],"secret":[231536,22986],"new_felix~dad":[254522,30481],"new_felix~mum":[285003,30272]}/*END*/;      // written by source/voice.py
let ac=null,pack=null,voice=null,turn=0;
const wake=()=>{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac??=new A;if(ac.state!='running')ac.resume?.().catch(()=>{})};
function silentModeFix(getPlayer,dropPlayer,wakePlayer){
  const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
  const playback=()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}};
  let clip=null,checking=0;
  function silentClip(){
    if(!IOS)return;
    if(!clip){
      const n=22050,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),w=(o,t)=>[...t].forEach((c,i)=>b[o+i]=c.charCodeAt(0));
      w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,n,true);v.setUint32(28,n,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);
      let t='';for(const x of b)t+=String.fromCharCode(x);
      clip=document.createElement('audio');clip.setAttribute('playsinline','');clip.setAttribute('x-webkit-airplay','deny');clip.disableRemotePlayback=true;clip.preload='auto';clip.loop=true;clip.src='data:audio/wav;base64,'+btoa(t);
    }
    if(clip.paused){const q=clip.play();if(q)q.catch(()=>{})}
  }
  function unlock(){
    playback();silentClip();wakePlayer();
    const a=getPlayer();if(!a||checking)return;
    const t0=a.currentTime;
    checking=setTimeout(()=>{checking=0;       // a player that says it runs but is stuck is swapped for a new one
      if(a===getPlayer()&&!document.hidden&&a.state=='running'&&a.currentTime==t0){try{a.close()}catch(e){}dropPlayer();wakePlayer()}},900);
  }
  playback();
  for(const k of['touchend','pointerup','click','keydown'])addEventListener(k,unlock,true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clip?.pause()});
}
silentModeFix(()=>ac,()=>{ac=null},wake);
const bytes=Math.max(...Object.values(DAILY_CLIPS).map(c=>c[0]+c[1]));
const getPack=()=>pack??=fetch(here+'voice.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>pack=null);
const hush=()=>{turn++;try{voice?.stop()}catch(e){}voice=null};
const newLine=()=>{const k='new_felix~'+Family.who();return DAILY_CLIPS[k]?k:Family.who()=='felix'?'new_felix':'new'};      // the clip with this player's name, added by names() in build.py
async function say(k){
 hush();const my=turn,c=DAILY_CLIPS[k];wake();if(!ac||!c)return;
 const b=await getPack();if(!b)return;
 const at=b.byteLength-bytes+c[0];      // a copied mp3 can gain a tag at its front, so count from the end
 const a=await ac.decodeAudioData(b.slice(at,at+c[1])).catch(()=>null);if(!a||my!=turn)return;
 voice=ac.createBufferSource();voice.buffer=a;voice.connect(ac.destination);voice.start();
}
function notes(list,type='triangle',vol=.12){
 wake();if(!ac)return;
 list.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.075;o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.32);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.35)});
}
const tick=()=>notes([523,784]),tada=()=>notes([392,523,659,784,1047,1319]),rip=()=>notes([180,240,150,320],'sawtooth',.05);

// ---------- pictures ----------
const crop=g=>{const c=g.pixel?'pixel':'';if(!g.icon)return`<img src="${g.pic}" alt="" class="${c}" style="width:100%;height:100%;object-fit:cover">`;
 const[x,y,s]=g.icon;return`<img src="${g.pic}" alt="" class="${c}" style="width:${100/s}%;left:${-x/s*100}%;top:${-y/s*100}%">`};
const src=i=>`${here}stickers/${String(i+1).padStart(2,'0')}.webp`;
const sheen=i=>`<i class="sheen" style="-webkit-mask-image:url(${src(i)});mask-image:url(${src(i)})"></i>`;
const drawn=(i,n)=>`<span class="stk${n?n>1?' shiny':'':' off'}"><img src="${src(i)}" alt="">${n>1?sheen(i):''}</span>`;
const badge=(g,days)=>`<span class="stk gs${days?days>=SHINY?' shiny':'':' off'}"><span class="cut">${crop(g)}</span>${days>=SHINY?'<i class="sheen"></i>':''}</span>`;
const TICK='<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path d="M6.500 12.500l3.800 3.800 7.400-8"/></svg>';
const PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.500v17a1.500 1.500 0 002.300 1.300l13.400-8.500a1.500 1.500 0 000-2.600L7.300 2.200A1.500 1.500 0 005 3.500z"/></svg>';
const BOLT='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 1 4 14h6l-2 9L19 9h-7z"/></svg>';
const BOOK='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 8h40a6 6 0 0 1 6 6v36a6 6 0 0 1-6 6H10z" fill="#8250ff"/><path d="M10 8h7v48h-7a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z" fill="#38b6ff"/><path d="m37 17 4.300 9.200 10 1.200-7.400 6.900 2 9.900-8.900-5-8.900 5 2-9.900-7.400-6.900 10-1.200z" fill="#ffc928" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>';

// ---------- the row on the home screen ----------
const row=el('section');row.id='daily';row.setAttribute('aria-label',"Today's three games");
document.getElementById('show').before(row);
function draw(pop){
 const s=load(),ready=s.pend!=null;
 row.innerHTML=s.picks.map(id=>{const g=game(id),p=Math.min(1,(s.secs[id]||0)/NEED),ok=p>=1;
  return`<button class="pick${ok?' ok':''}${ok&&id==pop?' pop':''}" data-play="${id}" aria-label="Play ${g.name}${ok?', done today':''}"><span class="face">${g.tile?`<img src="${g.tile.pic}" alt="" style="width:100%;height:100%;object-fit:cover">`:crop(g)}</span><svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><rect x="3" y="3" width="94" height="94" rx="23"/><rect class="bar" x="3" y="3" width="94" height="94" rx="23" pathLength="100" stroke-dasharray="${p?p*100:0} 200"/></svg>${ok?TICK:''}</button>`}).join('')
  +`<svg class="to" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4l8 8-8 8"/></svg>`
  +`<button id="prize" class="${ready?'ready':s.won?'won':''}" aria-label="${ready?'Open your sticker':s.won?"Today's sticker":'Mystery sticker'}">${ready?`<span class="mini">${BOLT}</span>`:s.won&&s.last!=null?drawn(s.last,s.got[s.last]):'<b>?</b>'}</button>`
  +`<button id="bookopen" aria-label="Sticker book">${BOOK}</button>`;
}
row.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id=='bookopen'){tick();open()}
 else if(b.id=='prize'){const s=load();s.pend!=null?openPack():say(s.won?'done':'today')}
 else hush()});

// ---------- full-screen cards ----------
const layer=(cls,label)=>{const d=el('div','dl '+cls);d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',label);document.body.append(d);window.clips?.stop();return d};
const shut=d=>{d.classList.add('bye');setTimeout(()=>{d.remove();if(!document.querySelector('.dl')&&document.getElementById('stage').hidden)window.clips?.start()},calm?0:220)};
const RAYS='<span class="rays" aria-hidden="true"></span>';
// Shows one sticker large until it is tapped, then drops it into the book button
function show(html,line,label){return new Promise(ok=>{
 const d=layer('win',label);d.innerHTML=`${RAYS}<button class="big" aria-label="Put it in the book">${html}</button>`;tada();say(line);
 let gone=false,since=Date.now();
 d.onclick=async()=>{if(gone||Date.now()-since<700)return;gone=true;
  const b=d.querySelector('.big'),t=document.getElementById('bookopen')?.getBoundingClientRect(),f=b.getBoundingClientRect();
  if(!calm&&t&&t.width){d.classList.add('fly');b.style.transform=`translate(${t.left+t.width/2-f.left-f.width/2}px,${t.top+t.height/2-f.top-f.height/2}px) scale(.12) rotate(200deg)`;await wait(430);tick();
   document.getElementById('bookopen').animate?.([{transform:'none'},{transform:'scale(1.2)'},{transform:'none'}],260)}
  shut(d);ok()};
})}
let opening=false;
async function openPack(){
 let s=load();if(s.pend==null||opening)return;opening=true;
 const d=layer('win',"Today's sticker"),i=s.pend;
 d.innerHTML=`${RAYS}<button class="pack" aria-label="Open your sticker"><span class="lid"></span><span class="bag">${BOLT}</span></button>`;
 (new Image).src=src(i);
 await new Promise(ok=>d.querySelector('.pack').onclick=ok);
 hush();rip();d.querySelector('.pack').classList.add('torn');await wait(calm?0:420);
 // counted only now, and from a fresh read, so nothing is lost if the app was closed with the pack unopened
 s=load();s.pend=null;s.last=i;s.got[i]=(s.got[i]||0)+1;save(s);
 d.remove();draw();
 await show(drawn(i,s.got[i]),s.got[i]==2?'shiny':newLine(),'New sticker');
 opening=false;
}

// ---------- a game has been played ----------
// Counted and saved the moment a game closes. What was won is shown later, once the other cards have gone.
let news=[];
document.addEventListener('app:closed',({detail:{id,who,seconds}})=>{
 if(!game(id)||!(seconds>0))return;
 const s=load(who),before=s.secs[id]||0,was=s.picks.filter(p=>done(s,p)).length;
 s.secs[id]=before+seconds;
 if(before<NEED&&s.secs[id]>=NEED){
  const g=s.games[id]??=[0,''];if(g[1]!=s.day){g[0]++;g[1]=s.day;if(g[0]==1||g[0]==SHINY)news.push({id,days:g[0]})}
  if(s.picks.includes(id)){
   s.log[s.day]=s.picks.filter(p=>done(s,p));for(const d of Object.keys(s.log).sort().slice(0,-60))delete s.log[d];
   news=news.filter(n=>!n.step);news.push({id,step:was+1});
   if(was+1==s.picks.length&&!s.won){s.won=true;s.pend??=nextSticker(s)}
  }
 }
 save(s,who);draw(id);
});
Family.after(90,async()=>{
 const list=news.sort((a,b)=>(a.step||0)-(b.step||0));news=[];
 for(const n of list){
  if(n.days)await show(badge(game(n.id),n.days),n.days>=SHINY?'shiny':'game','New sticker');
  else if(n.step<load().picks.length){draw(n.id);tick();say(n.step==1?'one':'two')}
  else if(load().pend!=null){say('three');await openPack()}
 }
});
document.addEventListener('app:profile',()=>{for(const d of document.querySelectorAll('.dl'))d.remove();opening=false;news=[];hush();draw()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush();else if(!document.querySelector('.dl'))draw()});      // a new day gets three new games

// ---------- the sticker book ----------
let page='daily';
function open(){
 const d=layer('book','Sticker book');
 d.innerHTML=`<header><button class="back" aria-label="Close the book"><svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8"/></svg></button><nav><button data-p="daily" aria-label="Mystery stickers"><img src="${src(0)}" alt=""></button><button data-p="games" aria-label="Game stickers"><svg viewBox="0 0 48 48"><path d="M14 13h20a12 12 0 0 1 11.500 9l2 9a6.500 6.500 0 0 1-11.500 5.500L32 32H16l-4 4.500A6.500 6.500 0 0 1 .5 31l2-9A12 12 0 0 1 14 13z" fill="#38b6ff"/><path d="M14 18v8M10 22h8" stroke="#0b0a1f" stroke-width="3.500" stroke-linecap="round"/><circle cx="32" cy="25" r="2.600" fill="#0b0a1f"/><circle cx="37" cy="19.500" r="2.600" fill="#0b0a1f"/></svg></button></nav></header><main></main>`;
 const main=d.querySelector('main');
 const fill=()=>{const s=load();
  for(const b of d.querySelectorAll('nav button'))b.setAttribute('aria-pressed',b.dataset.p==page);
  main.className=page;main.scrollTop=0;
  const tilt=i=>`style="--r:${(i*37%11)-5}deg"`;
  main.innerHTML=page=='daily'
   ?Array.from({length:COUNT},(_,i)=>`<button data-i="${i}" ${tilt(i)} aria-label="${s.got[i]?'Sticker':'Mystery sticker'} ${i+1}">${drawn(i,s.got[i]||0)}</button>`).join('')
   :GAMES.map((g,i)=>`<button data-g="${g.id}" ${tilt(i)} aria-label="${g.name}${s.games[g.id]?.[0]?'':', not won yet'}">${badge(g,s.games[g.id]?.[0]||0)}</button>`).join('')};
 d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.className=='back'){hush();shut(d)}
  else if(b.dataset.p){page=b.dataset.p;tick();fill()}
  else if(b.dataset.i){const s=load(),n=s.got[b.dataset.i]||0;n?look(drawn(+b.dataset.i,n)):say('secret')}
  else if(b.dataset.g){const s=load(),g=game(b.dataset.g),n=s.games[g.id]?.[0]||0;if(!n)say('locked');look(badge(g,n),g,d)}});
 fill();
}
// One sticker close up. A game's sticker has a play button, so the book leads back to forgotten games.
function look(html,g,book){
 const d=layer('look',g?g.name:'Sticker');d.innerHTML=`<div class="big">${html}</div>${g?`<button class="go2" aria-label="Play ${g.name}">${PLAY}</button>`:''}`;
 d.onclick=e=>{if(g&&e.target.closest('.go2')){hush();window.play(g.id,d.querySelector('.big'));setTimeout(()=>{d.remove();book.remove()},450)}else{hush();shut(d)}};
}
draw();
}
