// The app around the games. Each game runs in its own frame below the clock strip, so it never leaves the app.
{
const $=i=>document.getElementById(i),stage=$('stage'),hall=$('hall');
const standalone=navigator.standalone===true||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let frame=null,from='inset(0)',busy=false;

// iPhone and iPad allow sound only after a tap. The tap that opens a game starts a sound player here, and the game takes it
// over as it loads (BRIDGE in build.py), so its music plays at once. A game makes its own if this one isn't running.
let sound=null;
const startSound=()=>{endSound();const A=window.AudioContext||window.webkitAudioContext;if(!A||navigator.userActivation?.isActive===false)return;
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 try{sound=new A({latencyHint:'interactive'});sound.resume().catch(()=>{})}catch(e){sound=null}};
const endSound=()=>{try{sound?.close().catch(()=>{})}catch(e){}sound=null};
window.soundReady=()=>sound?.state=='running';
window.giveSound=()=>{if(!soundReady())return null;const a=sound;sound=null;return a};

function play(id,el){
 const g=Family.find(id);if(!g||busy||frame)return;
 busy=true;startSound();
 const b=el?.getBoundingClientRect();
 from=b?`inset(${Math.max(0,b.top)}px ${Math.max(0,innerWidth-b.right)}px ${Math.max(0,innerHeight-b.bottom)}px ${Math.max(0,b.left)}px round 28px)`:'inset(40% round 28px)';
 stage.className=g.full?'full':'';stage.style.cssText=`background:${g.bar};clip-path:${calm?'inset(0)':from}`;
 stage.innerHTML='';
 const img=new Image;img.src=g.pic;img.alt='';if(g.pixel)img.className='pixel';
 frame=document.createElement('iframe');frame.title=g.name;frame.allow='autoplay; fullscreen';
 const f=frame,show=()=>{if(f!==frame||stage.classList.contains('on'))return;stage.classList.add('on');try{f.contentWindow.focus()}catch(e){}};
 // a game that has changed shows its film first (news/news.js), then a new player sees how to play it (howto/howto.js); the game opens after them, or at once if there are none
 const load=()=>{if(f!==frame)return;f.onload=()=>setTimeout(show,calm?0:260);f.src='games/'+g.id+'/index.html?p='+Family.who()};
 Family.start(id);window.clips?.stop();
 const out=document.createElement('button');out.setAttribute('aria-label','Home');
 out.innerHTML='<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 3l9 8v10h-6v-6H9v6H3z"/></svg></span>';out.onclick=()=>home();
 const pitch=document.createElement('div');pitch.id='pitch';pitch.append(frame);stage.append(pitch,img,out);try{typeof Howto=='object'&&Howto.button(id,stage,f)}catch(e){}stage.hidden=false;stage.offsetWidth;
 stage.style.clipPath='inset(0)';
 setTimeout(()=>{busy=false},500);
 const player=()=>f===frame&&soundReady()?sound:null,first=(on,go)=>{try{on()?on().before(id,stage,player).then(go,go):go()}catch(e){go()}};
 first(()=>typeof News=='object'&&News.next(id)?News:null,()=>f===frame&&first(()=>typeof Howto=='object'&&Howto.next(id)?Howto:null,load));
}
// How far a full-screen game must keep its words from each edge (the clock, the camera, the bar at the bottom), turned round with it when it is drawn sideways
window.edges=()=>{const e=document.createElement('i');e.style.cssText='position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.append(e);
 const c=getComputedStyle(e),[t,r,b,l]=['Top','Right','Bottom','Left'].map(k=>parseFloat(c['padding'+k])||0);e.remove();return stage.classList.contains('quarter')?{t:r,r:b,b:l,l:t}:{t,r,b,l}};
window.play=play;      // play(game id, the element pressed), for the add-ons
function home(next){
 if(!frame||busy)return;
 busy=true;const f=frame;try{Howto.stop()}catch(e){}try{screen.orientation.unlock()}catch(e){}
 try{f.contentWindow.dispatchEvent(new Event('pagehide'))}catch(e){}      // saves the drawing and stops all sound, see BRIDGE in build.py
 stage.style.opacity=0;
 setTimeout(()=>{f.remove();frame=null;stage.hidden=true;stage.innerHTML='';stage.style.cssText='';busy=false;endSound();window.clips?.start();Family.stop(next);window.lookForNew?.();if(next)play(next)},700);
}
hall.addEventListener('click',e=>{const b=e.target.closest('[data-play]');if(b)play(b.dataset.play,b)});
addEventListener('message',e=>{if(e.origin!==location.origin||!frame||e.source!==frame.contentWindow)return;
 if(e.data=='app:home')home();
 // a full: true game fills the whole screen, so the home button shows only while nobody is playing (title, pause, end)
 else if(e.data=='app:flying'||e.data=='app:resting')stage.classList.toggle('flying',e.data=='app:flying');
 // the phone has been turned but its rotation lock keeps the screen still: draw the game a quarter turn round instead
 else if(e.data=='app:sideways')stage.classList.add('quarter');else if(typeof e.data=='string'&&e.data.startsWith('app:play:'))home(e.data.slice(9))});
matchMedia('(orientation:landscape)').addEventListener('change',()=>stage.classList.remove('quarter'));
for(const n of['gesturestart','dblclick'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});

const splash=$('splash');
setTimeout(()=>{splash.style.opacity=0;setTimeout(()=>splash.hidden=true,360)},calm?200:900);
if(!standalone&&/iPad|iPhone|Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)$('add').hidden=false;
if(/iPhone/.test(navigator.userAgent))$('device').textContent='iPhone';
$('skip').onclick=()=>$('add').hidden=true;

// Keeps a copy of every game on the device, so they open at once and work with no internet.
// A new version downloads in the background. Once all of it is here, "Update ready" shows at the top of the home screen.
// Tapping it switches version and opens the app again. Only the stored files change: nothing here touches saved progress.
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').then(reg=>{
 const sw=navigator.serviceWorker,b=$('update'),text=b.innerHTML;let looked=Date.now(),going=false;
 const show=()=>{if(reg.waiting&&sw.controller)b.hidden=false};
 const follow=()=>reg.installing?.addEventListener('statechange',show);
 show();follow();reg.addEventListener('updatefound',follow);
 // an app left open for days never loads its page again, so look for a new version when it comes back to the screen
 const look=ms=>{if(document.hidden||Date.now()-looked<ms)return;looked=Date.now();reg.update().catch(()=>{})};
 document.addEventListener('visibilitychange',()=>look(6e5));window.lookForNew=()=>look(6e4);      // and each time somebody comes back from a game
 const go=()=>{if(going){going=false;location.reload()}};
 sw.addEventListener('controllerchange',go);
 // a new version that was ready before the app was opened is put in at once, while the opening picture still shows
 if(reg.waiting&&sw.controller&&performance.now()<4000&&!frame){going=true;reg.waiting.postMessage('update');setTimeout(()=>{going=false},6000)}
 b.onclick=()=>{
  if(going)return;going=true;b.disabled=true;b.textContent='Updating';
  if(!reg.waiting)return go();      // it has already switched by itself
  reg.waiting.postMessage('update');
  setTimeout(()=>{if(!going)return;going=false;b.disabled=false;b.innerHTML=text;$('updatesay').hidden=false},15000);
 };
}).catch(()=>{});
navigator.storage?.persist?.().catch(()=>{});
}
