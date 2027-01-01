// What's new: before a changed game opens, a short film with a spoken line shows what is new, then gives a reward.
// Each person sees each film once. How to add one is in project memory, /whats-new.md: record (source/voice.py), film
// (source/film.mjs), then add a line to FILMS. shell.js calls News.before() on every game's way in.
// It must never keep anybody out of a game: whatever goes wrong here, the game opens. A film that couldn't start is tried again next time.
const News=(()=>{
const gem='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#3fe0ff" d="M6 3h12l4 6-10 12L2 9z"/><path fill="#fff" opacity=".45" d="M6 3h6L8 9H2z"/><path fill="#0b0a1f" opacity=".18" d="M22 9 12 21l4-12z"/></svg>';
const tick='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#8fd6ff" stroke="#12103a" stroke-width="2"/><path d="M12 6v6l4 2" fill="none" stroke="#12103a" stroke-width="2.600" stroke-linecap="round"/></svg>';
const pearl='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#dcecff"/><path d="M4 15a8.500 8.500 0 0 0 16 0 10 10 0 0 1-16 0z" fill="#8fb4ff"/><ellipse cx="8.500" cy="8" rx="3.200" ry="2.200" fill="#fff" transform="rotate(-35 8.500 8)"/></svg>';
// name: its files, NAME.mp3 and NAME.mp4. A new film for a game takes the old one's place, with the next number.
// at: when the film stops and the reward shows, in seconds (giftAt from voice.py). loop: no film was made, so show the game's short clip from the home screen.
// gift: what is added to the game's own save (key), and how it looks. add() gets that save, or {} for somebody new, and changes it. Leave gift out to give a mystery sticker.
const FILMS={
 'hen-spelling':{name:'hen-spelling-1',at:9.44,loop:1},      // 24 more words, and different ones every go; a mystery sticker
 'word-doors':{name:'word-doors-1',at:10.24,loop:1},      // 59 more words, and different ones every go; a mystery sticker
 'glitch-lab':{name:'glitch-lab-1',at:11.4},      // Professor Fizz's science room; a mystery sticker
 'beat-machine':{name:'beat-machine-1',at:13.83},      // DJ Coral's lessons; a mystery sticker
 'midnight-train':{name:'midnight-train-2',at:11.4,gift:{key:'moss-v1',n:150,icon:tick,label:'150 sparks',add:s=>{s.sparks=(s.sparks||0)+150}}},
 'rift-beasts':{name:'rift-beasts-14',at:11.03,gift:{key:'rift-beasts',n:50,icon:gem,label:'50 gems',add:s=>{s.own??={};s.team??=[];s.gems=(s.gems||0)+50}}},
 'gemfang-isles':{name:'gemfang-isles-7',at:9.33,gift:{key:'gemfang-isles-v1',n:50,icon:gem,label:'50 gems',add:s=>{s.own??={};s.team??=[];s.gems=(s.gems||0)+50}}},
 'numbeasts':{name:'numbeasts-1',at:10.32,gift:{key:'numbeasts',n:20,icon:pearl,label:'20 pearls',add:s=>{s.v??=1;s.own??={};s.sk??=[0,0,0,0,0,0];s.pearls=(s.pearls||0)+20}}},
 'neon-flip':{name:'neon-flip-3',at:8.24,gift:{key:'neon-flip',n:1,icon:'<img src="news/neon-flip-3.webp" alt="">',label:'A new character',add:s=>{s.gift=[...new Set([...s.gift||[],8,10,11])]}}},      // Frost the wolf (and Pixel and Nova, for anyone who missed films 1 and 2)
};
const KEY='news-v1',here='news/',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,ms)),soon=(p,ms)=>Promise.race([p,wait(ms).then(()=>{throw Error('too slow')})]);
const file=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r});
const seen=who=>Family.get(KEY,who)||{};
const next=(id,who=Family.who())=>{const f=FILMS[id];return f&&!seen(who)[f.name]?f:null};

/** A mystery sticker for the sticker book (daily/daily.js): one not won yet while there are any, then the ones won least often */
function sticker(who){
 const s=Family.get('daily-v1',who)||{},got=s.got??={},n=i=>got[i]||0,all=Array.from({length:24},(_,i)=>i),low=Math.min(...all.map(n)),l=all.filter(i=>n(i)==low&&i!==s.pend),i=l[Math.random()*l.length|0]??0;
 got[i]=n(i)+1;Family.set('daily-v1',s,who);
 return`<img src="daily/stickers/${String(i+1).padStart(2,'0')}.webp" alt="">`;
}
function give(f,who){
 const g=f.gift;let html;
 if(g){const s=Family.get(g.key,who)||{};g.add(s);Family.set(g.key,s,who);html=`${g.icon}<b>+${g.n}</b>`}else html=sticker(who);
 const d=seen(who);d[f.name]=Date.now();Family.set(KEY,d,who);
 return html;
}

let stop=null;      // ends the film at once, when somebody goes home
document.addEventListener('app:closed',()=>stop?.());
/** Resolves when the game may open. sound(): the sound player that the tap on the game started, or null */
async function before(id,stage,sound){
 const f=next(id);if(!f)return;
 const who=Family.who(),g=GAMES.find(g=>g.id==id),box=document.createElement('div');let voice=null,link='',gone=false;
 const left=new Promise(ok=>stop=()=>{gone=true;ok()});
 try{
  // the whole film is fetched first (from the iPad itself once the app is stored), so it can't stop half way
  const[film,words]=await soon(Promise.all([file(f.loop?g.clip:here+f.name+'.mp4').then(r=>r.blob()),file(here+f.name+'.mp3').then(r=>r.arrayBuffer()).catch(()=>null)]),4000);
  if(gone)return;
  const a=sound(),said=a&&words?await soon(a.decodeAudioData(words),2000).catch(()=>null):null;if(gone)return;
  box.id='news';box.setAttribute('role','dialog');box.setAttribute('aria-label',`What’s new in ${g.name}`);
  const v=document.createElement('video');v.muted=v.playsInline=true;v.loop=!!f.loop;v.setAttribute('muted','');v.setAttribute('playsinline','');v.disableRemotePlayback=true;
  v.src=link=URL.createObjectURL(new Blob([film],{type:'video/mp4'}));box.append(v);stage.append(box);
  await soon(v.play(),3000);if(gone)return;
  box.classList.add('on');
  if(said&&a.state=='running'){voice=a.createBufferSource();voice.buffer=said;voice.connect(a.destination);voice.start()}
  // counts only the time the film really runs. Stuck for 3 seconds: carry on to the reward
  let ran=0,stuck=0,at=performance.now(),was=-1;
  while(ran<f.at&&stuck<3&&!v.ended&&!gone){
   await wait(60);const now=performance.now(),d=(now-at)/1000;at=now;if(document.hidden)continue;
   if(v.currentTime!=was){was=v.currentTime;ran+=Math.min(d,.5);stuck=0}else{stuck+=Math.min(d,.5);if(v.paused)v.play().catch(()=>{})}
  }
  if(gone)return;
  const card=document.createElement('button');card.className='gift';card.setAttribute('aria-label',(f.gift?.label||'A new sticker')+'. Play');
  card.innerHTML='<i></i><span>'+give(f,who)+'</span>';box.append(card);
  const rest=said?said.duration-f.at+.5:2.5;
  await Promise.race([wait(Math.max(2.5,rest)*1000),wait(700).then(()=>new Promise(ok=>card.onclick=ok)),left]);
 }catch(e){console.warn('What’s new:',e.message)}
 finally{stop=null;try{voice?.stop()}catch(e){}if(link)setTimeout(()=>URL.revokeObjectURL(link),1000);box.classList.add('off');setTimeout(()=>box.remove(),calm?0:300)}
}
return{before,next,FILMS};
})();
