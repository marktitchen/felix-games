// Northlamp Games: Mark's own grown-up games, on Dad's and Mum's profiles. A strip on the home screen opens the studio screen,
// and each game has its own page there. This app is public, so nothing private goes in here:
//   Rocket Hopper Afterglow (added with Mark's yes, 2026-12-30) is a link to Mark's private copy too.
//   Null Citizen is only a link to Mark's private copy (Mark's choice, 2026-12-30), and its files are never put in the app.
//   Feedback answers are only a link: Google shows them to nobody but the form's owner.
// Mum sees all the same games (Mark's ask, 2027-01-01), with Mum's own saves, mumNote in place of note, and no feedback part.
// Kestrel plays in the app, full screen, and is also first in Dad's own list of games (ONLY in build.py). Mark chose to have it public with no code (2026-12-31).
//   Subquake (Mark's ask, 2027-01-01) is a link to Mark's private copy too. Mark hasn't been asked about making it public.
// To give a game a form: fill in answers and form. To add a game: one more entry in LIST and its pictures in this folder.
// Tomorrow Called plays in the app: it is Mum's game (ONLY in build.py), marked side:'dad' so it opens from here too, with Dad's own saves. Kestrel is the other way round, side:'mum'.
{
const mum=()=>Family.who()=='mum',KEY='northlamp-v1',here='northlamp/';
const LIST=[
 {id:'tc',name:'Tomorrow Called',title:'art',pic:'tomorrow-called.webp',alt:'Tomorrow Called. A figure in a bright doorway under a red light, casting two shadows.',
  line:'You were meant to sleep for two years. It’s been forty-one.',about:'A tense puzzle adventure on a silent space station, where your own voice calls from tomorrow. All five levels.',
  play:'last-signal',note:'This is the full game, with your own save. Mum’s place is not touched.',mumNote:'This is the full game. It carries on from your own place.',
  shots:[['tc-1.webp','A man in an orange jacket runs past a row of sleeping crew.'],['tc-2.webp','Broken cables spark on the floor in front of windows onto a ringed planet.']],
  answers:'https://docs.google.com/forms/d/1lNiHviez04CNxNPw6MLzMpCtdhPnbRzuw4FqPh2P57k/edit#responses',
  form:'https://docs.google.com/forms/d/e/1FAIpQLSfg9vVaJl3sDc5Vwop5x-5QWl0Ya3ZrBBBrHHUQ6uOdm1EdIw/viewform',
  more:[['Demo page on itch.io','https://northlampgames.itch.io/tomorrow-called?password=orangejacket']]},
 {id:'nc',name:'Null Citizen',title:'text',pic:'null-citizen.webp',alt:'A courier in a yellow scarf looks out over a rainy neon city.',
  line:'The city recorded your death. You are still breathing.',about:'A cyberpunk adventure about a courier declared dead at 02:14. Level one: Dead on Paper.',
  link:'https://claude.ai/artifact/CV65za2Cvqi85kXgFgPHK1',note:'Opens your private copy in Claude, so it needs the internet and your sign-in.',mumNote:'Opens in Claude, so it needs the internet and Dad’s Claude sign-in on this device.',
  shots:[['nc-1.webp','The courier stands beside dark water in the sewers.'],['nc-2.webp','A night market under neon signs.']]},
 {id:'ag',name:'Rocket Hopper Afterglow',title:'art',pic:'afterglow.webp',alt:'Rocket Hopper Afterglow. A battered little ship flies through a glowing cave above lava.',
  line:'The lift is dead, so you’re flying in.',about:'Fly a battered ship through 12 caves, watch your fuel, and find the recordings an earlier crew left behind.',
  link:'https://claude.ai/artifact/XGeS8dNP5pfCTApdhNhxiG',note:'Opens your private copy in Claude, so it needs the internet and your sign-in.',mumNote:'Opens in Claude, so it needs the internet and Dad’s Claude sign-in on this device.',
  shots:[['ag-1.webp','The ship hovers between mossy rocks and floating mines in a flooded green cavern.'],['ag-2.webp','The ship flies under hanging icicles in a frozen cave.']]},
 {id:'ks',name:'Kestrel',title:'name',pic:'kestrel.webp',alt:'Kestrel. An orange helicopter sits on the deck of a rescue ship stranded on a dried-up sea.',
  line:'Somebody is stealing the sea.',about:'Fly a rescue helicopter through four chapters: a dried-up sea, a drowned town, a frozen station and the red planet.',
  play:'kestrel',note:'Fills the whole screen, and works without the internet.',
  shots:[['ks-1.webp','The helicopter on its ship at night in the rain over a flooded town.'],['ks-2.webp','A four-rotor craft on its landing deck on the red planet.']]},
 {id:'sq',name:'Subquake',title:'art',pic:'subquake.webp',alt:'Subquake. Dive, hide, strike. A pixel art submarine glides over a sunken city at sunset.',
  line:'Dive. Hide. Strike.',about:'A 16-bit style submarine game. Hide in the deep, go silent, then burst up through the enemy. Eight stages and four bosses.',
  link:'https://claude.ai/artifact/U3odD7XjiLvYBEsRmMzt3K',note:'Opens your private copy in Claude, so it needs the internet and your sign-in.',mumNote:'Opens in Claude, so it needs the internet and Dad’s Claude sign-in on this device.',
  shots:[['sq-1.webp','The submarine fires torpedoes under a huge battleship dropping depth charges.'],['sq-2.webp','The submarine faces a purple mechanical kraken with snapping claws.']]},
];
const out=(url,text,cls,extra='')=>`<a class="${cls}" href="${url}" target="_blank" rel="noopener"${extra}>${text}</a>`;
const tri='<svg viewBox="0 0 18 20" aria-hidden="true"><path d="M0 0l18 10L0 20z"/></svg>';
const seen=id=>{const t=Family.get(KEY)?.[id];if(!t)return'';const n=Math.round((new Date().setHours(0,0,0,0)-new Date(t).setHours(0,0,0,0))/864e5);
 return`You last looked ${n<1?'today':n<2?'yesterday':n+' days ago'} at ${new Date(t).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}.`};

const strip=document.createElement('button');strip.id='nlopen';strip.type='button';strip.hidden=true;strip.setAttribute('aria-label','Northlamp Games');
strip.innerHTML=`<img src="${here}logo.webp" alt=""><span>${LIST.map(g=>`<img src="${here+g.pic}" alt="">`).join('')}</span>`;
document.getElementById('show').before(strip);
const box=document.createElement('div');box.id='nl';box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Northlamp Games');document.body.append(box);
let at=null,back=null;
const top=t=>`<button class="nlback" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>${t}</button>`;
const art=g=>`<img src="${here+g.pic}" alt="${g.alt}">`+(g.title=='text'?`<b class="nc" aria-hidden="true">Null<br>Citizen</b>`:g.title=='name'?`<b class="nm" aria-hidden="true">${g.name}</b>`:'');
const studio=()=>`${top('Home')}<h2><img class="logo" src="${here}logo.webp" alt="Northlamp Games"></h2><div class="two">${LIST.map(g=>`<button type="button" data-g="${g.id}" aria-label="${g.name}"><span class="art">${art(g)}</span></button>`).join('')}</div>`;
const page=g=>`${top('Northlamp Games')}<div class="art">${art(g)}</div><div class="cols"><div><h2>${g.name}</h2><p class="line">${g.line}</p><p>${g.about}</p>
${g.play?`<button type="button" class="nlgo" data-run="${g.play}">${tri}Play</button>`:out(g.link,tri+'Play','nlgo')}<p class="small">${mum()&&g.mumNote||g.note}</p></div>
${mum()?'':`<section><h3>Tester feedback</h3>${g.answers?`<p>The number at the top of the answers page is how many people have filled it in.</p>${out(g.answers,'See the answers','nlgo line2',` data-seen="${g.id}"`)}<p class="small" id="nlseen">${seen(g.id)}</p><p class="small">Only your Google account can open the answers.</p>${out(g.form,'Form testers fill in','txt')}`:'<p>No feedback form for this game yet.</p>'}${(g.more||[]).map(([t,u])=>out(u,t,'txt')).join('')}</section>`}</div>
<div class="shots">${g.shots.map(([p,a])=>`<img src="${here+p}" alt="${a}">`).join('')}</div>`;
function show(id){at=id;const g=LIST.find(g=>g.id==id);box.innerHTML=`<div class="in">${g?page(g):studio()}</div>`;box.scrollTop=0;if(box.hidden){box.hidden=false;window.clips?.stop()}box.querySelector('.nlback').focus({preventScroll:true})}
function close(){box.hidden=true;box.innerHTML='';at=null;window.clips?.start()}
strip.onclick=()=>show('studio');
box.onclick=e=>{
 if(e.target.closest('.nlback'))return at=='studio'?(close(),strip.focus({preventScroll:true})):show('studio');
 const g=e.target.closest('[data-g]');if(g)return show(g.dataset.g);
 const r=e.target.closest('[data-run]');if(r){back=at;close();return window.play(r.dataset.run)}
 const s=e.target.closest('[data-seen]');if(s){Family.set(KEY,{...Family.get(KEY),[s.dataset.seen]:Date.now()});document.getElementById('nlseen').textContent=seen(s.dataset.seen)}
};
addEventListener('keydown',e=>{if(e.key=='Escape'&&!box.hidden)box.querySelector('.nlback').click()});
Family.after(95,p=>{const b=back;back=null;if(b&&p.who==Family.who())show(b)});      // home from the game: back on its page
const dress=()=>{strip.hidden=Family.who()=='felix';if(!box.hidden)close()};
document.addEventListener('app:profile',dress);dress();
}
