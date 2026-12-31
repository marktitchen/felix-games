// Family challenges: whoever is playing sees the face and score of the person just ahead of them, and tries to pass it.
// Reads the scores that the games already save, so no game had to change. To add a game, add one line to SCORES.
{
const $=i=>document.getElementById(i);
const people=()=>Family.people.map(p=>p.id),person=w=>Family.people.find(p=>p.id==w),ME=()=>Family.who();      // see family.js
const list=(o,ids)=>(ids||Object.keys(o||{})).map(k=>+(o||{})[k]||0),one=v=>[+v||0];
// key: the game's own save. get: its scores, one per level (0 is no score yet). low: smaller is better, like a race time.
// levels: show the level's number. top: nobody can score more than this, so reaching it counts as winning. open: can it be played yet?
const SCORES={
 'gemfang-isles':{key:'gemfang-isles-v1',get:s=>one(Object.keys(s.book||{}).length),top:110},      // creatures in the book
 'chomp-fusion':{key:'chomp-fusion-v1',get:s=>list(s.best),levels:1,open:()=>true},      // best score on each of the three difficulties
 'glitch-lab':{key:'glitchlab-v1',get:s=>one(s.best),open:s=>[0,1,2].every(j=>s.cogs?.['2-'+j]>0)},      // Glitch Storm, once robot 3 is fixed
 'beat-machine':{key:'beatmachine-v1',get:s=>Array.from({length:10},(_,i)=>+s.gigs?.[i]?.best||0),levels:1,top:100,unit:'%',open:(s,i)=>s.gigs?.[i-1]?.stars>0},      // the ten gigs
 'submerge':{key:'submerge-v1',get:s=>list(s.best),levels:1,open:(s,i)=>(s.stars||[])[i-1]>0},
 'numbeasts':{key:'numbeasts',get:s=>one(Object.keys(s.book||{}).length),top:26},      // beasts in the book
 'rift-beasts':{key:'rift-beasts',get:s=>one(Object.keys(s.book||{}).length),top:131},      // beasts in the book
 'tower-smash':{key:'tower-smash',get:s=>one(s.best)},
 'bass-drop':{key:'bassdrop-v1',get:s=>one(s.best)},
 'octo-piano':{key:'octo-piano-v1',get:s=>one(s.run)},
 'crumb-racers':{key:'crumb-v1',get:s=>list(s.time),low:1,levels:1,open:(s,i)=>{const b=(s.best||[])[i-1];return b>0&&b<4}},
 'neon-flip':{key:'neon-flip',get:s=>list(s.best,['free','fly','paradise','utopia','temple','houseu','ascend','cascada','replicant','horizonendin','decades','granulardrea','morning','letsbounce','blow','pearlz']),levels:1,top:100,open:()=>true,unit:'%'},
 'rocket-hopper':{key:'hopper-v1',get:s=>list(s.best),low:1,levels:1,open:(s,i)=>(s.done||[])[i-1]>0},
 'astro-squids':{key:'squids-v1',get:s=>one(s.best),open:s=>(s.done||[])[4]>0},
};
const saved=(who,id)=>Family.get(SCORES[id].key,who)||{};
const ahead=(S,a,b)=>!!a&&(!b||(S.low?a<b:a>b)||(!!S.top&&a>=S.top));      // is score a good enough to have beaten score b?
const text=(S,v)=>!v?'':S.low?(v>=60?(v/60|0)+':'+(v%60).toFixed(1).padStart(4,'0'):v.toFixed(1)):v.toLocaleString('en-GB')+(S.unit||'');

/** The best challenge in one game: the nearest score ahead of this person, or else a crown they are holding. */
function duel(id,me=ME()){
 const S=SCORES[id],s=saved(me,id),mine=S.get(s),others=people().filter(w=>w!=me).map(w=>[w,S.get(saved(w,id))]);
 let held=null;
 for(let i=0;i<Math.max(1,...others.map(o=>o[1].length));i++){
  if(!mine[i]&&S.open&&!(S.levels&&i==0)&&!S.open(s,i))continue;
  const r=others.map(([who,v])=>({who,v:v[i]||0})).filter(o=>o.v);if(!r.length)continue;
  const up=r.filter(o=>!ahead(S,mine[i],o.v)).sort((a,b)=>(a.v-b.v)*(S.low?-1:1))[0];
  if(up)return{id,i,...up,mine:mine[i]||0,near:mine[i]?S.low?up.v/mine[i]:mine[i]/up.v:0};
  const next=r.sort((a,b)=>(b.v-a.v)*(S.low?-1:1))[0];
  held={id,i,...next,mine:mine[i],won:1,near:S.low?mine[i]/next.v:next.v/mine[i]};
 }
 return held;
}

// ---------- the row on the home screen: a little race, with the crown at the far end ----------
const CROWN='<svg class="crown" viewBox="0 0 40 28" aria-hidden="true"><path d="M3 25 1 6l10 8 9-13 9 13 10-8-2 19z" fill="#ffc928" stroke="#0b0a1f" stroke-width="2" stroke-linejoin="round"/></svg>';
const CLOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 1h6v3H9z" fill="currentColor"/><circle cx="12" cy="14" r="8" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 9.500V14l3 2" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"/></svg>';
const face=(who,crown)=>`<span class="cface">${crown?CROWN:''}<img src="${person(who).face}" alt=""></span>`;
const score=(S,v)=>v?`${S.low?CLOCK:''}${text(S,v)}`:'';
function card(d){
 const g=GAMES.find(g=>g.id==d.id);if(!g)return'';
 const S=SCORES[d.id],me=ME(),[x,y,s]=g.icon,front=d.won?[me,d.mine]:[d.who,d.v],back=d.won?[d.who,d.v]:[me,d.mine];
 return`<button data-play="${g.id}" data-rival="${d.won?'':d.who}" class="${d.won?'won':''}" style="--at:${Math.min(1,d.near).toFixed(3)}" aria-label="${g.name}${S.levels?', level '+(d.i+1):''}. ${d.won?`You are ahead of ${person(d.who).name}, ${text(S,d.v)}`:`Beat ${person(d.who).name}, ${text(S,d.v)}`}">
<span class="cpic"><img src="${g.pic}" alt="" class="${g.pixel?'pixel':''}" style="width:${100/s}%;left:${-x/s*100}%;top:${-y/s*100}%">${S.levels?`<b>${d.i+1}</b>`:''}</span>
<span class="crace"><span class="lane"><i></i><span class="back">${face(back[0])}<em>${score(S,back[1])}</em></span><span class="front">${face(front[0],1)}<em>${score(S,front[1])}</em></span></span></span></button>`;
}
const row=document.createElement('section');row.id='duels';row.setAttribute('aria-label','Family challenges');row.hidden=true;$('icons').before(row);
function draw(){
 const all=Object.keys(SCORES).map(id=>duel(id)).filter(Boolean).sort((a,b)=>(a.won||0)-(b.won||0)||b.near-a.near);
 row.innerHTML=all.map(card).join('');row.hidden=!row.innerHTML;row.scrollLeft=0;
}

// ---------- the target beside the home button, and the moment it is passed ----------
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let gone=null,game=null,before={},clips={},ac=null,playing=null,later=0,bye=0;
const standing=id=>{const S=SCORES[id],mine=S.get(saved(ME(),id)),o={};for(const w of people())if(w!=ME())o[w]=S.get(saved(w,id)).map((v,i)=>v&&ahead(S,mine[i],v)?1:0);return{mine,o}};
function badge(pop){
 let b=$('target');const d=game&&SCORES[game]&&duel(game);
 if(!d){b?.remove();return}
 if(!b||!b.isConnected){b=document.createElement('div');b.id='target';b.setAttribute('role','status');$('stage').append(b)}
 const S=SCORES[game];
 b.className=pop?'pop':'';b.innerHTML=`${S.levels?`<b>${d.i+1}</b>`:''}${face(d.won?ME():d.who,1)}<em>${score(S,d.won?d.mine:d.v)}</em>`;
}
/** The game has just saved: has somebody been passed? */
function check(){
 if(!game||!SCORES[game])return;
 const now=standing(game),S=SCORES[game];let won=null;
 for(const w in now.o)now.o[w].forEach((v,i)=>{if(v&&!before.o[w]?.[i]&&now.mine[i]!=before.mine[i]){const t=S.get(saved(w,game))[i];if(!won||ahead(S,t,won.t))won={w,i,t}}});
 const moved=JSON.stringify(now)!=JSON.stringify(before);before=now;
 if(won){party(won.w,now.mine[won.i],S);badge(1)}else if(moved)badge();
}
function party(who,v,S){
 $('beat')?.remove();clearTimeout(bye);
 const b=document.createElement('div');b.id='beat';b.setAttribute('role','status');b.setAttribute('aria-label',`You beat ${person(who).name}!`);
 b.innerHTML=`<span class="lost">${face(who)}</span><span class="wins">${face(ME(),1)}</span><em>${score(S,v)}</em>`;
 document.body.append(b);
 gone=new Promise(ok=>{bye=setTimeout(()=>{b.classList.add('off');setTimeout(()=>{b.remove();gone=null;ok()},calm?0:400)},5200)});
 clearTimeout(later);later=setTimeout(()=>say(ME()=='felix'?'beat-'+who:who=='felix'?'beat-felix':''),2600);      // after the game's own cheer
}

// ---------- voice ----------
const AC=window.AudioContext||window.webkitAudioContext;
function wake(){if(!ac&&AC)ac=new AC;if(ac&&ac.state!='running')ac.resume().catch(()=>{})}
// Without this, an iPad in silent mode plays nothing (the same fix is in every game)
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
silentModeFix(()=>ac,()=>ac=null,wake);
async function say(n){
 if(!n||!ac)return;
 try{clips[n]||=fetch(`challenge/${n}.mp3`).then(r=>r.arrayBuffer());
  const b=await ac.decodeAudioData((await clips[n]).slice(0));try{playing?.stop()}catch(e){}
  playing=ac.createBufferSource();playing.buffer=b;playing.connect(ac.destination);playing.start()}catch(e){delete clips[n]}
}
row.addEventListener('click',e=>{const w=e.target.closest('[data-rival]')?.dataset.rival;wake();if(w)say('can-'+w)});

// ---------- joining in with the app ----------
document.addEventListener('app:open',e=>{const{id}=e.detail;if(!SCORES[id])return;game=id;before=standing(id);badge()});
document.addEventListener('app:closed',()=>{check();game=null;draw()});
document.addEventListener('app:profile',draw);
addEventListener('storage',check);      // the game in its frame has saved something
Family.after(10,()=>gone);              // the thumbs wait until the banner has gone
draw();
}
