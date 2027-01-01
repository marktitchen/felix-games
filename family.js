// Who is playing, what they think of each game, and the changing order of the home screen.
// Felix's saves keep the names they always had, so progress from before profiles is Felix's. BRIDGE in build.py puts
// "mum:" or "dad:" in front of every save while Mum or Dad plays, so nobody can touch anybody else's progress.
// Everything here is kept in localStorage under family-v1 and never leaves the device unless someone taps Send.
const Family=(()=>{
const $=i=>document.getElementById(i),KEY='family-v1',PEOPLE=[['felix','Felix'],['mum','Mum'],['dad','Dad']],COUNTS=20; // seconds before it counts as a play
const read=()=>{let d={};try{d=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}if(!PEOPLE.some(p=>p[0]==d.who))d.who='felix';d.games??={};return d};
const write=d=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}};
const dayOf=t=>{const d=new Date(t);return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')};
// one person's own copy of a save, whoever is playing now
const keyOf=(k,w)=>w=='felix'?k:w+':'+k;
const get=(k,w=read().who)=>{try{return JSON.parse(localStorage.getItem(keyOf(k,w)))}catch(e){return null}};
const set=(k,v,w=read().who)=>{try{localStorage.setItem(keyOf(k,w),JSON.stringify(v))}catch(e){}};
const tell=(t,detail)=>document.dispatchEvent(new CustomEvent(t,{detail}));
const mine=(d,who=d.who)=>d.games[who]??={};
const name=w=>PEOPLE.find(p=>p[0]==w)[1],face=w=>`<img src="who/${w}.png" alt="">`;
const change=f=>{const d=read();f(d);write(d);return d};
const thumb=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path ${d?'transform="rotate(180 12 12)" ':''}d="M1 21h4V9H1v12zm22-11c0-1.100-.9-2-2-2h-6.310l.95-4.570.03-.320c0-.410-.170-.790-.440-1.060L14.170 1 7.590 7.590C7.220 7.950 7 8.450 7 9v10c0 1.100.9 2 2 2h9c.830 0 1.540-.500 1.840-1.220l3.020-7.050c.090-.230.140-.470.140-.730v-2z"/></svg>`;
const add=(id,html,label)=>{const e=document.createElement('div');e.id=id;e.hidden=true;e.className='sheet';e.setAttribute('role','dialog');e.setAttribute('aria-label',label);e.innerHTML=html;document.body.append(e);return e};
const open=e=>{e.hidden=false;e.scrollTop=0;window.clips?.stop()},shut=e=>{e.hidden=true;window.clips?.start()};

// ---------- games for one person only ----------
// An entry with only:'mum' (ONLY in build.py) is taken out of GAMES while anyone else plays, so no part of the app can show or
// open it for them. For its own person it comes before everything else.
// side:'dad' (or 'dad mum') lets others open it, but only from a page of its own (northlamp/), never from the lists.
// only:'northlamp' is nobody's name, so that game is in no list at all.
const ALL=[...GAMES],find=id=>GAMES.find(g=>g.id==id)||ALL.find(g=>g.id==id&&g.side?.split(' ').includes(read().who));
function roster(){
 const w=read().who,l=ALL.filter(g=>!g.only||g.only==w);
 if(l.length==GAMES.length&&l.every((g,i)=>g==GAMES[i]))return;
 GAMES.splice(0,GAMES.length,...l);document.querySelector('#kinds [aria-pressed="true"]')?.click();      // draws the page again
}

// ---------- the order of the games ----------
// Each person's favourites come first, with a gold 1, 2 and 3 on the top three. Everything else takes turns.
// Favourite means played most lately: every play is a point, so is every five minutes, and points halve every ten days.
// Icons: the TOP favourites, then the rest in a new order each day, longest unplayed near the front.
// Big pictures: the FRONT favourites, then a new draw each time the app opens, someone else picks up, or a game is closed.
// New games: the newest NEW that came in the last FRESH days and this person hasn't played yet. They have the showcase at the front of
// the big pictures and a gold star, and their icons come straight after the favourites. Played once, a game takes its usual turn.
const TOP=6,FRONT=2,HALF=10,MEDALS=3,NEW=3,FRESH=14;
const midnight=t=>new Date(t).setHours(0,0,0,0),since=k=>Math.max(0,Math.round((midnight(Date.now())-new Date(k+'T00:00'))/864e5));
const points=r=>Object.entries(r?.days||{}).reduce((a,[k,[n,s]])=>a+(n+s/300)*.5**(since(k)/HALF),0);
// a steady number from 0 to 1 for a word, so today's order stays put all day
const chance=t=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^h>>>16)>>>0)/4294967296};
const weight=(days,r,luck)=>Math.min(30,days)*(.4+luck*.6)*(r?.vote<0?.2:1);
let turn={};
function sort(fresh,glide){
 roster();
 const d=read(),g=mine(d),now=Date.now(),today=dayOf(now),pts={},day={};
 for(const{id}of GAMES){
  const r=g[id],before=Object.keys(r?.days||{}).filter(k=>k<today).sort().at(-1);pts[id]=points(r);
  day[id]=weight(before?since(before):30,r,chance(today+d.who+id));
  if(fresh)turn[id]=weight(r?.last?(now-r.last)/864e5:30,r,Math.random());
 }
 // GAMES has the newest first. Each tab (Games, Learning) shows its own newest, and the other tab gets a star if something new is in it.
 const unplayed=GAMES.filter(x=>now-new Date(x.added)<FRESH*864e5&&!g[x.id]?.n),here=new Set([...$('icons').querySelectorAll('[data-play]')].map(e=>e.dataset.play));
 const news=unplayed.filter(x=>here.has(x.id)).slice(0,NEW).map(x=>x.id);window.starTabs?.(unplayed);
 put($('icons'),pts,TOP,day,news,glide);put($('big'),pts,FRONT,turn,news);
 if(fresh){$('big').scrollLeft=0;$('hall').scrollTop=0;$('big').dispatchEvent(new Event('scroll'))}
}
function put(box,pts,top,rest,news,glide){
 const id=e=>(e.matches('[data-play]')?e:e.querySelector('[data-play]'))?.dataset.play,had=[...box.children];
 if(had.every(id)){
  const own=had.filter(e=>GAMES.find(g=>g.id==id(e))?.only),best=had.filter(e=>pts[id(e)]>0&&!own.includes(e)).sort((a,b)=>pts[id(b)]-pts[id(a)]).slice(0,top),fresh=news.map(i=>had.find(e=>id(e)==i)).filter(e=>e&&!own.includes(e)&&!best.includes(e)),
   want=[...own,...box.id=='big'?[...fresh,...best]:[...best,...fresh],...had.filter(e=>!best.includes(e)&&!own.includes(e)&&!fresh.includes(e)).sort((a,b)=>rest[id(b)]-rest[id(a)])];
  const at=glide&&new Map(had.map(e=>[e,e.getBoundingClientRect()]));
  if(want.some((e,i)=>e!=had[i]))box.append(...want);
  want.forEach(e=>{e.classList.toggle('new',fresh.includes(e));const i=best.indexOf(e);if(i>=0&&i<MEDALS)e.dataset.rank=i+1;else delete e.dataset.rank});
  if(at&&!matchMedia('(prefers-reduced-motion:reduce)').matches)for(const e of want){
   const a=at.get(e),b=e.getBoundingClientRect(),x=a.left-b.left,y=a.top-b.top;
   if(x||y)e.animate([{transform:`translate(${x}px,${y}px)`},{transform:'none'}],{duration:700,easing:'cubic-bezier(.3,.7,.2,1)'})}
 }
 for(const w of watch)w.takeRecords();
}
// the round buttons draw the page again, so put it in order again before it is seen
const watch=['big','icons'].map(i=>{const w=new MutationObserver(()=>sort());w.observe($(i),{childList:true});return w});

// ---------- who is playing ----------
const who=add('who',`<div><h2>Who’s playing?</h2><div class="faces">${PEOPLE.map(([k,n])=>`<button data-who="${k}">${face(k)}<b>${n}</b></button>`).join('')}</div></div>`,'Who’s playing?');
const me=document.createElement('button');me.id='me';
{const h=document.querySelector('header h1'),box=document.createElement('div');box.id='title';h.before(box);box.append(me,h)}
const week=document.createElement('button');week.id='week';week.textContent='Felix’s week';$('title').append(week);
week.onclick=()=>grown('felix');
function dress(){const w=read().who;week.hidden=w=='felix';me.innerHTML=face(w);me.setAttribute('aria-label',name(w)+' is playing. Change player');for(const b of who.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.who==w)}
const ask=()=>{dress();open(who)};
me.onclick=ask;
who.onclick=e=>{const b=e.target.closest('[data-who]');if(!b)return;change(d=>d.who=b.dataset.who);dress();sort(true);shut(who);tell('app:profile',{who:b.dataset.who})};
// left alone for half an hour: whoever picks it up next may be someone else
let away=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)away=Date.now();else if(away&&Date.now()-away>18e5&&$('stage').hidden&&$('move').hidden){rate.hidden=true;rate.over?.();ask()}});

// ---------- playing time ----------
let now=null;
function start(id){tell('app:open',{id,who:read().who});now={id,who:read().who,s:0,at:Date.now()};now.tick=setInterval(()=>{if(!document.hidden)count()},5000);now.at=Date.now()}
function count(){
 const add=Math.min(6,(Date.now()-now.at)/1000);now.at=Date.now();
 const was=now.s;now.s+=add;
 if(now.s<COUNTS)return;
 change(d=>{const r=mine(d,now.who)[now.id]??={n:0,s:0,up:0,down:0};if(was<COUNTS){r.n++;r.s+=now.s}else r.s+=add;r.s=Math.round(r.s*10)/10;r.last=Date.now();
  const t=(r.days??={})[dayOf(Date.now())]??=[0,0];if(was<COUNTS){t[0]++;t[1]+=now.s}else t[1]+=add;t[1]=Math.round(t[1]*10)/10;for(const k of Object.keys(r.days).sort().slice(0,-60))delete r.days[k]});
}
// Called once the home screen is back. Cards then show one after another: each add-on calls Family.after(place, fn), where
// fn({id,who,seconds}) may return a promise that ends when its card has gone. The thumbs are at 50. No cards if another game opens next.
const cards=[],after=(place,fn)=>{cards.push({place,fn});cards.sort((a,b)=>a.place-b.place)};
async function stop(next){
 if(!now)return;clearInterval(now.tick);if(!document.hidden)count();
 const p=now;now=null;
 const about={id:p.id,who:p.who,seconds:Math.round(p.s)};tell('app:closed',{...about,next:next||null});
 if(next)return sort(true);
 for(const c of cards)try{await c.fn(about)}catch(e){console.error(e)}
 if(!now)sort(true,true);      // after the cards, so the icons can be seen moving to their new places
}
after(50,p=>{
 if(p.seconds<COUNTS)return;
 const g=find(p.id);rate.game=p;
 rate.querySelector('.pic').innerHTML=`<img src="${g.pic}" alt="${g.name}"${g.pixel?' class="pixel"':''}>`;
 rate.querySelector('.by').innerHTML=face(p.who);rate.className='sheet';open(rate);
 return new Promise(ok=>rate.over=ok);
});
const rated=()=>{shut(rate);rate.over?.()};

// ---------- thumbs ----------
const rate=add('rate',`<div><div class="pic"></div><div class="by"></div><div class="row"><button data-v="1" aria-label="I like it">${thumb(0)}</button><button data-v="-1" aria-label="I don’t like it">${thumb(1)}</button></div><button class="x" aria-label="Skip"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>`,'Did you like it?');
rate.onclick=e=>{
 if(rate.classList.contains('done'))return;
 if(e.target==rate||e.target.closest('.x'))return rated();
 const v=+e.target.closest('[data-v]')?.dataset.v;if(!v)return;
 const{id,who}=rate.game;
 change(d=>{const r=mine(d,who)[id];r[v>0?'up':'down']++;r.vote=v;r.votes=[...r.votes||[],[Date.now(),v]].slice(-40)});
 rate.classList.add('done',v>0?'yes':'no');setTimeout(rated,650);
};

// ---------- what everyone plays and likes, for the grown-ups ----------
const stats=add('stats',`<div><button class="x" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button><h2>What we play and like</h2><nav>${PEOPLE.map(([k,n])=>`<button data-tab="${k}">${face(k)}${n}</button>`).join('')}</nav><div id="found"></div><button id="send">Send this as a message</button><p id="sent" role="status"></p></div>`,'What we play and like');
let tab='felix';
const ago=t=>{const a=new Date(t),b=new Date;a.setHours(0,0,0,0);b.setHours(0,0,0,0);const n=Math.round((b-a)/864e5);return n<1?'today':n<2?'yesterday':n+' days ago'};
const long=s=>s<60?'under a minute':s<3570?Math.round(s/60)+' min':(s/3600).toFixed(1)+' hours',times=n=>n==1?'1 play':n+' plays';
function facts(w){
 const g=mine(read(),w),r=GAMES.filter(x=>g[x.id]).map(x=>({...x,...g[x.id]})).sort((a,b)=>b.n-a.n||b.s-a.s);
 return{all:r,groups:[['Likes',r.filter(x=>x.vote>0)],['Doesn’t like',r.filter(x=>x.vote<0)],['Played, no thumb yet',r.filter(x=>!x.vote)]],not:GAMES.filter(x=>!g[x.id]&&(!x.only||x.only==w))};
}
// ---------- the last seven days ----------
const TOPICS=[['letters','Letter sounds'],['words','Phonics check words'],['build','Word building'],['count','Counting'],['adding','Adding'],['music','Reading music'],['taking','Taking away'],['times','Times and sharing'],['clock','Telling the time']],AREAS=[['sounds','Sounds and first reading'],['numbers','Numbers']];
function weekly(w){
 const days=n=>Array.from({length:7},(_,i)=>{const d=new Date;d.setDate(d.getDate()-i-n);return dayOf(d)}),here=days(0),was=days(7),from=new Date;from.setHours(0,0,0,0);from.setDate(from.getDate()-6);
 const g=mine(read(),w),r=GAMES.map(x=>{const y=g[x.id],t=here.map(k=>y?.days?.[k]).filter(Boolean);return{...x,n:t.reduce((a,b)=>a+b[0],0),s:t.reduce((a,b)=>a+b[1],0),v:(y?.votes||[]).filter(v=>v[0]>=from).at(-1)?.[1]}}).filter(x=>x.n).sort((a,b)=>b.n-a.n||b.s-a.s);
 const on=here.filter(k=>Object.values(g).some(y=>y.days?.[k])).length,L=get('learn-v1',w)||{},runs=Object.values(get('pearlquest-v1',w)?.runs||{}).sort((a,b)=>a.when-b.when);
 const sum=(ks,t)=>ks.reduce((a,k)=>[a[0]+(L[k]?.[t]?.[0]||0),a[1]+(L[k]?.[t]?.[1]||0)],[0,0]),step=r=>Math.max(1,Math.min(8,Math.round(r.at)));
 const learn=[];
 for(const[t,n]of TOPICS){const a=sum(here,t),b=sum(was,t);if(a[1])learn.push([n,a[0]/a[1],`${a[0]} of ${a[1]} right ${t=='words'?'':'first time'}`.trim()+(b[1]?`. Week before: ${b[0]} of ${b[1]}`:'')])}
 for(const[t,n]of AREAS){const rs=runs.filter(x=>x.area==t),a=rs.at(-1),b=rs.at(-2);if(a)learn.push([n+', Pearl Quest',step(a)/8,`Step ${step(a)} of 8, done ${ago(a.when)}`+(b?`. Time before: step ${step(b)}`:'')])}
 return{r,on,learn,s:r.reduce((a,x)=>a+x.s,0),n:r.reduce((a,x)=>a+x.n,0)};
}
const list=l=>l.map(x=>x.name).join(', ');
function weekLines(w){
 const k=weekly(w);if(!k.r.length)return null;
 return{k,lines:[`Played on ${k.on} of the last 7 days: ${times(k.n)}, ${long(k.s)}.`,`Most played: ${list(k.r.slice(0,3))}.`,...[['Liked',1],['Didn’t like',-1]].map(([t,v])=>{const l=k.r.filter(x=>x.v==v);return l.length?`${t}: ${list(l)}.`:''}).filter(Boolean)]};
}
function weekHtml(w){
 const x=weekLines(w),k=x?.k||weekly(w);
 return`<section><h3>The last 7 days</h3>`+(x?x.lines.map(t=>`<p>${t}</p>`).join(''):`<p>Nothing played in the last 7 days.</p>`)
 +`<h3>Phonics and numbers</h3>`+(k.learn.length?k.learn.map(([n,f,t])=>`<div class="learn"><b>${n}</b><i><u style="width:${Math.round(f*100)}%"></u></i><small>${t}</small></div>`).join(''):`<p>Nothing to show yet. This fills in from Learning Island, the phonics check on the Phonics Keyboard, and Pearl Quest.</p>`)+`</section>`;
}
function paint(){
 for(const b of stats.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',b.dataset.tab==tab);
 const f=facts(tab),pic=x=>`<img src="${x.pic}" alt=""${x.pixel?' class="pixel"':''}>`;
 $('found').innerHTML=weekHtml(tab)+(f.all.length?`<h3>Everything so far</h3><p>${times(f.all.reduce((a,x)=>a+x.n,0))}, ${long(f.all.reduce((a,x)=>a+x.s,0))} in all. The thumb is the latest one given.</p>`:`<p>${name(tab)} hasn’t played anything yet since profiles arrived. A game counts after ${COUNTS} seconds.</p>`)
 +f.groups.filter(([,l])=>l.length).map(([t,l])=>`<h3>${t}</h3><ul>${l.map(x=>`<li>${pic(x)}<span><b>${x.name}</b><small>${times(x.n)}, ${long(x.s)}, last ${ago(x.last)}</small></span><span class="votes"><i class="up">${thumb(0)}${x.up}</i><i class="down">${thumb(1)}${x.down}</i></span></li>`).join('')}</ul>`).join('')
 +(f.not.length?`<h3>Not played yet</h3><div class="not">${f.not.map(x=>`<figure>${pic(x)}<figcaption>${x.name}</figcaption></figure>`).join('')}</div>`:'');
}
const words=()=>PEOPLE.map(([k,n])=>{const f=facts(k);if(!f.all.length)return n+': nothing played yet';
 const x=weekLines(k),l=weekly(k).learn;return n+'\n'+(x?'Last 7 days: '+x.lines.join(' ')+'\n':'')+l.map(([a,,b])=>a+': '+b).join('\n')+(l.length?'\n':'')+'So far. '+f.groups.filter(([,l])=>l.length).map(([t,l])=>t+': '+l.map(x=>`${x.name} (${times(x.n)}, ${long(x.s)}, ${x.up} up, ${x.down} down)`).join('; ')).join('\n')+(f.not.length?'\nNot played yet: '+f.not.map(x=>x.name).join(', '):'')}).join('\n\n');
function grown(w){tab=w;paint();$('sent').textContent='';open(stats)}
$('statsopen').onclick=()=>grown(read().who);
stats.onclick=async e=>{
 if(e.target==stats||e.target.closest('.x'))return shut(stats);
 const t=e.target.closest('[data-tab]');if(t){tab=t.dataset.tab;return paint()}
 if(e.target.id!='send')return;
 const text='What we play and like\n\n'+words();
 if(navigator.share)try{await navigator.share({text});return}catch(x){if(x.name=='AbortError')return}
 try{await navigator.clipboard.writeText(text);$('sent').textContent='Copied. Paste it into a message.'}catch(x){$('sent').textContent='It could not be sent from here.'}
};

ask();sort(true);
// For the add-ons. key/get/set take a save's plain name and a person (left out: whoever is playing). Never use bare localStorage out here.
return{find,who:()=>read().who,people:PEOPLE.map(([id,name])=>({id,name,face:`who/${id}.png`})),key:keyOf,get,set,after,start,stop,refresh(){dress();sort(true);tell('app:profile',{who:read().who})}};
})();
