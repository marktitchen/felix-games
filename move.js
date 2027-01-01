// Moves everyone's progress to another shortcut. Each Home Screen shortcut keeps its own saved data, so this puts
// everything the games saved into one file, and loads that file into the new shortcut. Nothing leaves the device.
// It copies every localStorage entry and every IndexedDB database, so a new game needs no change here.
// File: "FELIXSAVE1", header length (4 bytes), SHA-256 of the header, header (JSON), then the raw pictures and songs.
{
const $=i=>document.getElementById(i),MAGIC='FELIXSAVE1',HEAD=MAGIC.length+4+32,TYPES={ArrayBuffer,Int16Array,Uint8Array,Float32Array};
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),sha=async b=>hex(await crypto.subtle.digest('SHA-256',b));
const wait=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const ended=t=>new Promise((ok,no)=>{t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)});
const code=h=>[0,2,4,6].map(i=>'ACDEFGHJKLMNPQRTUVWXYZ234679'[parseInt(h.slice(i,i+2),16)%28]).join('');

// Everything saved here: a header that is always the same for the same progress, and the raw parts it points to
async function read(){
 const saved={},dbs=[],parts=[],lens=[];
 for(const k of Object.keys(localStorage).sort())saved[k]=localStorage.getItem(k);
 const tidy=v=>{
  if(v instanceof ArrayBuffer||ArrayBuffer.isView(v)){
   const t=v.constructor.name;if(!TYPES[t])throw Error('cannot copy '+t);
   const b=v instanceof ArrayBuffer?new Uint8Array(v):new Uint8Array(v.buffer,v.byteOffset,v.byteLength);
   parts.push(b);return{$part:parts.length-1,t}}
  if(v instanceof Blob||v instanceof Map||v instanceof Set||v instanceof Date)throw Error('cannot copy '+v.constructor.name);
  if(Array.isArray(v))return v.map(tidy);
  if(v&&typeof v=='object')return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,tidy(x)]));
  return v};
 for(const{name}of(await indexedDB.databases()).sort((a,b)=>a.name<b.name?-1:1)){
  const d=await wait(indexedDB.open(name)),stores=[];
  try{for(const s of d.objectStoreNames){
   const o=d.transaction(s).objectStore(s),[keys,rows]=await Promise.all([wait(o.getAllKeys()),wait(o.getAll())]);
   if(rows.length)stores.push({name:s,keyPath:o.keyPath,keys,rows:rows.map(tidy)});
  }if(stores.length)dbs.push({name,version:d.version,stores})}finally{d.close()}
 }
 for(const p of parts)lens.push([p.byteLength,await sha(p)]);
 const head=JSON.stringify({saved,dbs,parts:lens});
 return{head,parts,sum:await sha(new TextEncoder().encode(head))};
}
const toFile=x=>{
 const h=new TextEncoder().encode(x.head),n=new Uint8Array(4);new DataView(n.buffer).setUint32(0,h.length);
 return new File([MAGIC,n,Uint8Array.from(x.sum.match(/../g),b=>parseInt(b,16)),h,...x.parts],`Felix progress ${code(x.sum)}.felix`,{type:'application/octet-stream'})};
async function fromFile(f){
 const bad=()=>Error('bad file'),a=new Uint8Array(await f.slice(0,HEAD).arrayBuffer());
 if(a.length<HEAD||new TextDecoder().decode(a.slice(0,MAGIC.length))!=MAGIC)throw bad();
 let at=HEAD+new DataView(a.buffer).getUint32(MAGIC.length);
 const h=await f.slice(HEAD,at).arrayBuffer(),sum=hex(a.slice(MAGIC.length+4));
 if(await sha(h)!=sum)throw bad();
 const head=new TextDecoder().decode(h),parts=[];
 for(const[n,s]of JSON.parse(head).parts){const b=new Uint8Array(await f.slice(at,at+=n).arrayBuffer());if(b.length!=n||await sha(b)!=s)throw bad();parts.push(b)}
 return{head,parts,sum};
}
// Makes this shortcut's progress exactly what is in x
async function write(x){
 const{saved,dbs}=JSON.parse(x.head);
 const whole=v=>{
  if(Array.isArray(v))return v.map(whole);
  if(v&&typeof v=='object'){
   if('$part'in v){const b=x.parts[v.$part],buf=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);return v.t=='ArrayBuffer'?buf:new TYPES[v.t](buf)}
   return Object.fromEntries(Object.entries(v).map(([k,y])=>[k,whole(y)]))}
  return v};
 const here=(await indexedDB.databases()).map(d=>d.name);
 for(const name of new Set([...here,...dbs.map(d=>d.name)])){
  const want=dbs.find(d=>d.name==name),old=here.includes(name);
  const q=old?indexedDB.open(name):indexedDB.open(name,want.version);
  q.onupgradeneeded=()=>{for(const s of want?.stores||[])q.result.createObjectStore(s.name,s.keyPath?{keyPath:s.keyPath}:{})};
  const d=await wait(q);
  try{const names=[...d.objectStoreNames];if(!names.length)continue;
   const t=d.transaction(names,'readwrite'),done=ended(t);
   for(const n of names)t.objectStore(n).clear();
   for(const s of want?.stores||[])s.rows.forEach((r,i)=>s.keyPath?t.objectStore(s.name).put(whole(r)):t.objectStore(s.name).put(whole(r),s.keys[i]));
   await done}finally{d.close()}
 }
 localStorage.clear();for(const k in saved)localStorage.setItem(k,saved[k]);
}
async function load(x){
 const before=await read();
 try{await write(x);if((await read()).sum!=x.sum)throw Error('did not match')}
 catch(e){await write(before);throw e}
}

// ---------- the screen ----------
const OWNER={'beakstreet-v1':'hen-spelling','kestrel':'kestrel','submerge-16bit-v1':'subquake','gemfang-isles-v1':'gemfang-isles','chomp-fusion-v1':'chomp-fusion','pocketreef-v1':'pocket-reef','last-signal':'last-signal','last-signal-answer':'last-signal','last-signal-log':'last-signal','last-signal-settings':'last-signal','last-signal-edition':'last-signal','last-signal-before':'last-signal','last-signal-answer-before':'last-signal','last-signal-log-before':'last-signal','glitchlab-v1':'glitch-lab','beatmachine-v1':'beat-machine','submerge-v1':'submerge','moss-v1':'midnight-train','nori-v1':'nori-silent-sea','numbeasts':'numbeasts','jib-v1':'word-doors','shipshape-v1':'shipshape','rift-beasts':'rift-beasts','volt-city':'volt-city','comet-karts':'comet-karts','tower-smash':'tower-smash','moon-palace-v1':'moon-palace','voltray-v1':'volt-ray','bassdrop-v1':'bass-drop','squids-v1':'astro-squids','crumb-v1':'crumb-racers','drawing-pad':'drawing-pad','drawing-pad-brush':'drawing-pad','felixGame':'felix-game','marblerun-v1':'marble-run','neon-flip':'neon-flip',
 'octo-piano-v1':'octo-piano','octo-piano':'octo-piano','peg-v1':'peg-knight','phonics-check':'phonics-keyboard','rocket-v1':'rocket-game','hopper-v1':'rocket-hopper',
 'subrescue-v1':'submarine-rescue','thunder-roll':'thunder-roll','pearlquest-v1':'skills-quest','reefband-v1':'reef-band','glitchcube-v1':'glitch-cube','neonknots-v1':'neon-knots','glitchgates-v1':'glitch-gates','lightning-fists':'lightning-fists','neon-knuckles':'neon-knuckles','blockbuilder-v1':'block-builder','pip-v1':'pip-lights','learn-v1':'felix-game'};
const games=x=>{const h=JSON.parse(x.head),ids=new Set([...Object.keys(h.saved),...h.dbs.map(d=>d.name)].map(k=>OWNER[k.replace(/^(mum|dad):/,'')]));return GAMES.filter(g=>ids.has(g.id))};
let now=null,file=null,next=null,busy=false;
const say=t=>$('movesay').textContent=t;
function show(x){
 now=x;file=toFile(x);const g=games(x);
 $('movepics').replaceChildren(...g.map(g=>Object.assign(new Image,{src:g.pic,alt:g.name})));
 $('movecode').textContent=g.length?`Saved progress in ${g.length} ${g.length==1?'game':'games'}. Check code: ${code(x.sum)}`:'No saved progress on this shortcut yet.';
 $('movesave').disabled=!g.length;
}
$('moveopen').onclick=async()=>{
 $('move').hidden=false;$('movesure').hidden=true;$('movesave').disabled=true;$('movepics').replaceChildren();$('movecode').textContent='Looking at the saved progress';say('');
 try{show(await read())}catch(e){say('The saved progress could not be read, so nothing was copied.')}
};
$('moveclose').onclick=()=>{if(!busy)$('move').hidden=true};
$('movesave').onclick=async()=>{
 const done=`Keep the file "${file.name}". Next, open the new shortcut and load it there.`;
 if(navigator.canShare?.({files:[file]}))try{await navigator.share({files:[file]});say(done);return}catch(e){if(e.name=='AbortError'){say('Not saved. Tap Save a copy, then choose Save to Files.');return}}
 const a=document.createElement('a'),u=a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),60000);say(done);
};
$('moveload').onclick=()=>{$('movefile').value='';$('movefile').click()};
$('movefile').onchange=async()=>{
 const f=$('movefile').files[0];if(!f||busy)return;$('movesure').hidden=true;
 try{next=await fromFile(f)}catch(e){say('That is not a full copy of the saved progress. Nothing here was changed.');return}
 if(!now){say('The progress on this shortcut could not be read, so nothing was changed.');return}
 if(next.sum==now.sum){say(`This shortcut already has everything in that file. Code ${code(now.sum)} matches.`);return}
 if(games(now).length){say(`This shortcut already has progress in ${games(now).length} ${games(now).length==1?"game":"games"}. Loading the file replaces it.`);$('movesure').hidden=false;return}
 bring();
};
$('movesure').onclick=()=>bring();
async function bring(){
 if(busy)return;busy=true;$('movesure').hidden=true;say('Loading');
 try{await load(next);show(next);Family.refresh();say(`Everything arrived. Code ${code(next.sum)} matches the file.`)}
 catch(e){say('The progress could not be loaded. This shortcut is as it was before.')}
 busy=false;
}
}
