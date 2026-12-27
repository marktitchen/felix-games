// How to play: a short film for each game that needs one. It plays by itself the first time each person opens that game.
// After that, the "?" beside the house plays it again. The button in the same place skips it.
// Adding a film: put GAMEFOLDER.mp4 in felix-app/howto/ (howto/source/README.md says how to make one). build.py finds it.
// It must never keep anybody out of a game: whatever goes wrong here, the game opens. A film that couldn't start is tried again next time.
const Howto=(()=>{
const FILMS=["astro-squids", "bass-drop", "crumb-racers", "lightning-fists", "moon-palace", "neon-knuckles", "peg-knight", "pocket-reef", "rocket-game", "rocket-hopper", "submerge"];
const KEY='howto-v1',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,ms)),soon=(p,ms)=>Promise.race([p,wait(ms).then(()=>{throw Error('too slow')})]);
const file=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r});
const has=id=>FILMS.includes(id),seen=who=>Family.get(KEY,who)||{},next=(id,who=Family.who())=>has(id)&&!seen(who)[id];
const ASK='<path d="M7.500 8.500a4.500 4.500 0 1 1 6.700 4c-1.500.9-2.200 1.700-2.200 3.500" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round"/><circle cx="12" cy="20.600" r="2.100"/>',SKIP='<path d="M4 4.500 12.500 12 4 19.500zM12.500 4.500 21 12l-8.500 7.500z"/>';
let end=null,btn=null;      // end(): stops the film that is running
const face=()=>{if(!btn)return;btn.classList.toggle('skip',!!end);btn.setAttribute('aria-label',end?'Skip the film':'How to play');btn.innerHTML=`<span><svg viewBox="0 0 24 24" aria-hidden="true">${end?SKIP:ASK}</svg></span>`};

/** Plays the film over the game's place. sound: a running AudioContext, or null for no sound. Resolves true if it was watched or skipped. */
async function film(id,stage,sound){
 end?.();
 const g=GAMES.find(g=>g.id==id),box=document.createElement('div');let voice=null,link='',how='';
 const left=new Promise(ok=>{end=(w='skip')=>{how=how||w;ok()}});const mine=end;face();
 try{
  // the whole film is fetched first (from the iPad itself once the app is stored), so it can't stop half way
  const got=await Promise.race([left,soon(Promise.all([file(`howto/${id}.mp4`).then(r=>r.blob()),file(`howto/${id}.mp3`).then(r=>r.arrayBuffer()).catch(()=>null)]),5000)]);
  if(how)return how=='skip';
  const said=sound&&got[1]?await soon(sound.decodeAudioData(got[1]),2500).catch(()=>null):null;if(how)return how=='skip';
  box.id='howto';box.setAttribute('role','dialog');box.setAttribute('aria-label',`How to play ${g.name}`);
  const v=document.createElement('video');v.muted=v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');v.disableRemotePlayback=true;
  v.src=link=URL.createObjectURL(new Blob([got[0]],{type:'video/mp4'}));box.append(v);stage.append(box);
  await soon(v.play(),3000);if(how)return how=='skip';
  box.classList.add('on');
  // the sound follows the picture: it starts where the film is, and starts again there if the two drift apart
  const hush=()=>{try{voice?.stop()}catch(e){}voice=null};let zero=0;
  const speak=()=>{hush();if(!said||sound.state!='running'||v.currentTime>=said.duration)return;voice=sound.createBufferSource();voice.buffer=said;voice.connect(sound.destination);voice.start(0,v.currentTime);zero=sound.currentTime-v.currentTime};
  speak();
  let stuck=0,at=performance.now(),was=-1;
  while(stuck<3&&!v.ended&&!how){
   await Promise.race([left,wait(80)]);const now=performance.now(),d=(now-at)/1000;at=now;
   if(document.hidden){hush();v.pause();continue}
   if(v.currentTime!=was){was=v.currentTime;stuck=0;if(said&&(!voice||Math.abs(sound.currentTime-zero-was)>.25))speak()}else{stuck+=Math.min(d,.5);if(stuck>.3)hush();if(v.paused&&!v.ended)v.play().catch(()=>{})}
  }
  return how!='home';
 }catch(e){console.warn('How to play:',e.message);return false}
 finally{if(end==mine){end=null;face()}try{voice?.stop()}catch(e){}if(link)setTimeout(()=>URL.revokeObjectURL(link),1000);box.classList.add('off');setTimeout(()=>box.remove(),calm?0:300)}
}
/** On the way into a game. sound(): the sound player that the tap on the game started, or null */
async function before(id,stage,sound){
 const who=Family.who();if(!next(id,who))return;
 if(await film(id,stage,sound())){const d=seen(who);d[id]=Date.now();Family.set(KEY,d,who)}
}
/** The "?" pressed during a game: the game pauses itself as it does when the iPad is locked, and goes quiet while the film runs */
let busy=false;
async function again(id,stage,frame){
 if(busy)return;busy=true;try{await replay(id,stage,frame)}finally{busy=false}
}
async function replay(id,stage,frame){
 const w=frame.contentWindow,d=frame.contentDocument;let a=null;
 try{const A=window.AudioContext||window.webkitAudioContext;if(A){a=new A;await Promise.race([a.resume().catch(()=>{}),wait(400)])}}catch(e){}
 const old=d&&Object.getOwnPropertyDescriptor(d,'hidden'),tell=()=>d.dispatchEvent(new Event('visibilitychange'));let paused=false;
 try{Object.defineProperty(d,'hidden',{configurable:true,get:()=>true});paused=true;tell();w.dispatchEvent(new Event('app:hush'))}catch(e){}
 await film(id,stage,a?.state=='running'?a:null);
 try{a?.close().catch(()=>{})}catch(e){}
 if(!frame.isConnected)return;
 try{if(paused){if(old)Object.defineProperty(d,'hidden',old);else delete d.hidden;w.dispatchEvent(new Event('app:unhush'));tell()}w.focus()}catch(e){}
}
/** Adds the button to the strip above a game that has a film */
function button(id,stage,frame){
 btn=null;if(!has(id))return;
 const b=btn=document.createElement('button');b.className='how';face();
 b.onclick=()=>{if(end)end();else if(stage.classList.contains('on'))again(id,stage,frame)};stage.append(b);
}
return{has,next,before,button,stop:()=>end?.('home'),FILMS};
})();
