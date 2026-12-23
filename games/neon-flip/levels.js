/* Neon Flip: the rules of movement and the eight levels.
   Everything is measured in beats of the music and in blocks. The hero is always at x = beat * v, so obstacles stay in time.
   Tap exactly on a beat and the hero lands exactly on the next one. test.js (in source/) plays every level with these rules. */
const STEP=1/64,JUMP=8.8,GRAV=17.6,FLYH=8,FLIPH=5;           // a jump lasts one beat and is 2.2 blocks high

class Level{
 constructor(o){Object.assign(this,{solids:[],spikes:[],saws:[],pads:[],rings:[],gems:[],taps:[],way:[],cps:[0],modes:[{b:-99,m:'run'}],marks:[],end:124,cols:[]},o);o.make(this);
  const by=k=>(a,b)=>a[k]-b[k];this.solids.sort(by('x0'));this.spikes.sort(by('x'));this.saws.sort(by('x'));this.pads.sort(by('x'));this.rings.sort(by('x'));this.taps.sort(by('b'));this.way.sort(by('b'));this.modes.sort(by('b'));this.marks.sort(by('b'))}
 modeAt(b){let r=this.modes[0];for(const m of this.modes)if(m.b<=b)r=m;return r.m}
 tap(b,opt){this.taps.push({b,opt:!!opt})}
 solid(b0,b1,y0,y1,k){this.solids.push({x0:b0*this.v,x1:b1*this.v,y0,y1,k:k||0})}
 spike(b,y=0,d=1,z=1){this.spikes.push({x:b*this.v,y,d,z})}
 row(b0,b1,y=0,d=1,z=.7){const a=b0*this.v,w=b1*this.v-a,n=Math.max(1,Math.round(w/z));for(let i=0;i<n;i++)this.spikes.push({x:a+(i+.5)*w/n,y,d,z})}
 saw(b,y,r){this.saws.push({x:b*this.v,y,r})}
 cp(b){this.cps.push(b)}
 mode(b,m){this.modes.push({b,m});if(!this.cps.includes(b))this.cp(b)}
 // n spikes side by side: tap on beat b to clear them
 s(b,n=1,y=0){this.tap(b);for(let i=0;i<n;i++)this.spikes.push({x:(b+.5)*this.v+(i-(n-1)/2),y,d:1,z:1})}
 // one character a beat. 1-3 spikes, o saw, b hop on a block, p pad over a tower (2 beats), g extra jump for a gem, . rest
 pat(b,t){[...t.replace(/ /g,'')].forEach((c,i)=>{const q=b+i;
  if(c>'0'&&c<'4')this.s(q,+c);
  else if(c=='o'){this.tap(q);this.saw(q+.5,.2,.95)}
  else if(c=='b'){this.tap(q);this.solid(q+.5,q+1.6,0,1)}
  else if(c=='p'){this.pads.push({x:q*this.v,y:0});this.solid(q+.5,q+1,0,3,1);this.row(q+.2,q+.5);this.row(q+1,q+1.2)}
  else if(c=='g'){this.tap(q,1);this.gem(q+.5,2.6)}})}
 gem(b,y){this.gems.push({x:b*this.v,y,b})}
 // steps up, one a beat, then a flat top for tail beats
 stairs(b,n,tail=1,gem){for(let k=0;k<n;k++){this.tap(b+k);this.solid(b+k+.5,b+k+1.5+(k==n-1?tail:0),0,k+1)}if(gem)this.gem(b+n+.4,n+.6)}
 // islands over a spike pit: hop up on beat b, then one hop a beat, n of them
 isles(b,n,h=1,w=.32,gemAt=-1){for(let k=1;k<h;k++){this.tap(b-h+k);this.solid(b-h+k+.5,b-h+k+1.5,0,k)}
  for(let k=0;k<=n;k++){const c=b+k+1,l=k?w:.5,r=k==n?.75:w;this.tap(b+k);this.solid(c-l,c+r,k||h==1?h-.6:0,h,2);if(k)this.row(c-1+w,c-w);if(k==gemAt)this.gem(c-.5,h+2.6)}
  this.solids.at(-1).y0=0}
 // climb to height 2, then one glowing ring a beat over a pit
 ringrun(b,n,gemAt=-1){this.stairs(b,2,-.05);const t=b+2;this.tap(t);for(let k=1;k<=n;k++){this.tap(t+k);this.rings.push({x:(t+k)*this.v,y:2.5});if(k==gemAt)this.gem(t+k+.5,4.8)}
  this.solid(t+n+.65,t+n+1.9,0,2);this.row(t+.45,t+n+.65)}
 // a low roof: jumping here is a crash
 roof(b0,b1){this.solid(b0,b1,1.7,2.7,1);this.row(b0+.05,b1-.05,1.7,-1,.7)}
 // gates to fly through: [beat, height of the middle, size of the gap]
 fly(b0,b1,gates){this.mode(b0,'fly');this.modes.push({b:b1,m:'run'});this.cp(b1);
  for(const[b,c,g]of gates){const w=.5/this.v;if(c-g/2>0)this.solid(b-w,b+w,0,c-g/2,1);if(c+g/2<FLYH)this.solid(b-w,b+w,c+g/2,FLYH,1);this.way.push({b,y:c-.5})}}
 flygem(b,y){this.gem(b,y+.5);this.way.push({b,y,opt:1})}
 // upside-down running: each tap swaps floor and roof. o: how soon the first spike comes, fill: spikes all along
 flip(b0,b1,taps,o=.65,fill=0){this.mode(b0,'flip');this.modes.push({b:b1,m:'run'});this.cp(b1);let up=0;
  taps.forEach((t,i)=>{this.tap(t);const y=up?FLIPH:0,d=up?-1:1,n=taps[i+1]??b1;this.spike(t+o,y,d);
   if(fill)for(let q=t+o+1/this.v;q<n+.5-.36;q+=1/this.v)this.spike(q,y,d);
   else if(n-t>1.6)this.spike((t+n)/2+.2,y,d);
   up=!up})}
}

function newState(L,b){const m=L.modeAt(b);return{b,y:m=='fly'?3.5:0,vy:0,m,g:1,ground:m!='fly',held:0,press:-9,off:-9,ring:new Set,pad:new Set,gem:new Set,ev:[],dead:0}}
// One small step of time. held: is the finger down. Returns nothing; look at s.dead and s.ev.
function step(s,L,held){
 if(s.dead)return;const dt=STEP,v=L.v,b=s.b+=dt,x=b*v,m=L.modeAt(b);
 if(m!=s.m){s.ev.push({t:'mode',m,from:s.m});s.m=m;s.ground=false;s.g=1;if(m=='fly')s.vy=Math.max(-2,Math.min(2,s.vy*.4))}
 if(held&&!s.held)s.press=b
 s.held=held;
 let py=s.y,was=s.ground;
 if(m=='run'){
  const want=held||b-s.press<.16;
  if(want&&(s.ground||b-s.off<.1)&&!(s.vy>0)){s.vy=JUMP;s.ground=false;s.off=-9;s.press=-9;s.ev.push({t:'jump'})}
  // an early tap waits for the middle of the ring, so the next one is still in time
  if(b-s.press<.34&&!s.ground)for(let i=0;i<L.rings.length;i++){const r=L.rings[i];if(r.x>x+2)break;if(s.ring.has(i)||r.x-x>.3||x-r.x>1.6||Math.abs(r.y-.5-s.y)>2.3)continue;
   s.ring.add(i);const T=1-(x-r.x)/v;s.vy=(r.y-.5-s.y)/T+GRAV/2*T;  // always back at ring height one beat later, however late the tap
   s.press=-9;s.ground=false;s.ev.push({t:'ring',i});break}
  if(!s.ground){s.y+=s.vy*dt-GRAV*dt*dt/2;s.vy-=GRAV*dt}else{s.vy=0;s.y-=.02}
 }else if(m=='fly'){
  s.vy+=(held?15:-14)*dt;s.vy=Math.max(-4.6,Math.min(4.6,s.vy));s.y+=s.vy*dt;
 }else{
  if(s.ground&&b-s.press<.2){s.g=-s.g;s.vy=0;s.ground=false;s.press=-9;s.ev.push({t:'flip'})}
  if(!s.ground){s.vy-=32*s.g*dt;s.y+=s.vy*dt}
 }
 const top=m=='fly'?FLYH-1:m=='flip'?FLIPH-1:99;s.ground=false;
 if(s.y<=0){if(s.vy<=0){s.ground=true;s.vy=0}s.y=0}
 if(s.y>=top){s.y=top;if(s.vy>=0){s.vy=0;if(m=='flip')s.ground=true}}
 for(const o of L.solids){if(o.x0>x+.42)break;if(o.x1<x-.42)continue;
  if(s.y<o.y1&&s.y+1>o.y0){
   if(s.y>o.y1-.32&&(s.vy<=0||m=='fly')){s.y=o.y1;s.vy=Math.max(0,s.vy);s.ground=true}
   else if(m!='run'&&s.y+1<o.y0+.32){s.y=o.y0-1;s.vy=Math.min(0,s.vy)}
   else if(s.y>o.y1-.32);
   else{s.dead=1;return}}}
 for(let i=0;i<L.pads.length;i++){const p=L.pads[i];if(p.x>x+1)break;if(!s.pad.has(i)&&Math.abs(p.x-x)<.5&&s.y<p.y+.4&&m=='run'){s.pad.add(i);s.vy=JUMP*1.5;s.ground=false;s.y=Math.max(s.y,.01);s.ev.push({t:'pad',i})}}
 if(was&&!s.ground&&s.vy<=0&&m=='run'){s.off=b;s.vy=0}
 if(!was&&s.ground)s.ev.push({t:'land',vy:py-s.y});
 for(const k of L.spikes){if(k.x>x+2)break;if(k.x<x-2)continue;const hw=.2*k.z,h=.62*k.z,a=k.d>0?k.y:k.y-h;if(Math.abs(k.x-x)<hw+.32&&s.y+.16<a+h&&s.y+.84>a){s.dead=1;return}}
 for(const k of L.saws){if(k.x>x+3)break;if(Math.hypot(k.x-x,k.y-s.y-.5)<k.r*.82+.32){s.dead=1;return}}
 L.gems.forEach((k,i)=>{if(!s.gem.has(i)&&Math.abs(k.x-x)<1&&Math.abs(k.y-s.y-.5)<1.15){s.gem.add(i);s.ev.push({t:'gem',i})}});
}

/* id is the music file in music/. bolts: how hard. drop: the bar where the music kicks in. cols: sky colours, changing at each beat listed. */
const LEVELS=[
{id:'free',bpm:120,v:4,bolts:1,drop:48,scene:'city',cols:[[0,'#0a1550','#2a62ff'],[48,'#2a0d63','#9a4bff'],[72,'#08305c','#22b8ff'],[104,'#3a0f6b','#c04bff']],make(L){
 L.marks.push({b:3,say:'jump'});
 L.pat(4,'1...1...1...'); L.cp(16); L.pat(18,'1.1...b.'); L.pat(26,'g...'); L.cp(32); L.pat(34,'1.1.b...1.1.');
 L.fly(48,72,[[53,3.5,5],[57,4.5,4.6],[61,3.5,4.4],[65,4.6,4.4],[69,3.4,4.4]]);L.flygem(59,1.6);
 L.pat(74,'1.1.2...'); L.stairs(82,2,1.2,1); L.cp(88); L.pat(90,'1.1.b...p...1.');
 L.fly(104,118,[[108,3,4.4],[111,5,4.4],[114,3.4,4.4]]);L.pat(120,'1');}},
{id:'fly',bpm:125,v:4.2,bolts:1,drop:64,scene:'circus',cols:[[0,'#2b0a5e','#8e3dff'],[32,'#0a2466','#2f8bff'],[64,'#4a0b62','#ff4bd8'],[96,'#160f66','#5a6bff']],make(L){
 L.pat(4,'1...2...1.1.'); L.cp(16); L.pat(18,'b...2...p...'); L.cp(32); L.stairs(34,3,1,1); L.pat(41,'1.1.2'); L.cp(48); L.pat(50,'11..2..g...');
 L.fly(64,88,[[68,3,4.2],[71,5,4.2],[74,3,4.2],[77,5.2,4],[80,3.6,4],[83,2.6,4]]);L.flygem(85.5,5.6);
 L.pat(90,'1.2.11..'); L.cp(98); L.marks.push({b:98.5,say:'ring'}); L.ringrun(100,1); L.cp(107); L.pat(109,'2.b..2..p...');}},
{id:'paradise',bpm:129,v:4.4,bolts:2,drop:48,scene:'glitch',cols:[[0,'#06324f','#13c8ff'],[24,'#1b1166','#6a5cff'],[48,'#4b0a55','#ff3fc4'],[80,'#0a2a70','#2f9bff'],[108,'#2d0b6b','#a14bff']],make(L){
 L.pat(4,'2...1.1.2...'); L.cp(16); L.pat(18,'11..b.2.'); L.cp(26); L.isles(28,3); L.pat(35,'2..g'); L.cp(39); L.pat(41,'2.11.');
 L.marks.push({b:47,say:'flip'}); L.flip(48,72,[52,54,56,58,60,62,64,66,68,69.5],.75);L.gem(61,4.4);
 L.pat(74,'2.1.'); L.cp(80); L.ringrun(82,2,1); L.cp(90); L.pat(92,'p...2.');
 L.fly(98,116,[[102,3,3.8],[104.5,5,3.8],[107,3,3.8],[109.5,5,3.8],[112,3.6,3.8]]); L.pat(118,'11.2');}},
{id:'utopia',bpm:127,v:4.6,bolts:2,drop:56,scene:'space',cols:[[0,'#0d0b4f','#4257ff'],[28,'#33096b','#b13cff'],[56,'#062e5e','#1fd0ff'],[88,'#4c0a4a','#ff4fae'],[108,'#120f66','#6d63ff']],make(L){
 L.pat(4,'2.1.2...11..'); L.cp(16); L.isles(18,4,1,.3,2); L.pat(26,'2.'); L.cp(28); L.pat(30,'p..2.1.b...2.'); L.cp(44); L.roof(46.2,47.8); L.pat(49,'2.111.');
 L.fly(56,80,[[60,3,3.8],[62,4.6,3.8],[64,6,3.8],[66.5,4,3.6],[69,2.2,3.6],[71.5,4.2,3.6],[74,6,3.6],[76.5,4,3.6]]);
 L.pat(82,'111..'); L.cp(88); L.ringrun(90,3,2); L.cp(98);
 L.flip(98,116,[101,102.5,104,105,106.5,108,109,110.5,112],.7);L.gem(105.25,2.5); L.pat(118,'2.2');}},
{id:'temple',bpm:128,v:4.8,bolts:3,drop:40,scene:'city',cols:[[0,'#3a0a66','#c13cff'],[40,'#071f6b','#2f7bff'],[72,'#063f55','#1ff0e0'],[100,'#4a0a5e','#ff46d0']],make(L){
 L.pat(4,'2.2.11..2.'); L.cp(14); L.stairs(16,3,.6); L.pat(22,'2.'); L.cp(25); L.isles(27,5,1,.28,3); L.pat(36,'2.');
 L.flip(40,64,[43,44,45.5,47,48,49.5,51,52,53,54.5,56,57,58,59.5,61],.65);
 L.pat(66,'2.o.11.2.'); L.cp(76); L.ringrun(78,4,3); L.cp(87); L.roof(88.2,89.8); L.pat(91,'111.2.p...');
 L.fly(102,118,[[105.5,2.6,3.6],[107.5,4.6,3.5],[109.5,2.6,3.5],[111.5,5,3.5],[113.5,3,3.5]]);L.flygem(116,6); L.pat(120,'2');}},
{id:'houseu',bpm:129,v:5,bolts:3,drop:48,scene:'glitch',cols:[[0,'#0a0f5c','#3d6bff'],[32,'#3b0a6b','#a83cff'],[48,'#5a0a4c','#ff3f9e'],[80,'#062b66','#1fb4ff'],[108,'#360a72','#b04bff']],make(L){
 L.pat(4,'2.11.2.o.2.'); L.cp(16); L.isles(20,4,2,.28,2); L.pat(28,'2.'); L.cp(31); L.pat(33,'111.2.p..2.11.');
 L.fly(48,72,[[51.5,3,3.5],[53.5,5.2,3.4],[55.5,3,3.4],[57.5,5.2,3.4],[59.5,3.2,3.3],[61,2.4,3.3],[63,4.6,3.3],[65,6,3.3],[67,4,3.3]]);
 L.pat(74,'1111.'); L.cp(80); L.ringrun(82,4,4); L.cp(91); L.roof(92.2,93.6); L.pat(95,'2.3..');
 L.flip(100,118,[103,104,105,106.5,107.5,108.5,110,111,112,113,114.5],.62);L.gem(106.75,2.5); L.pat(120,'2');}},
{id:'ascend',bpm:130,v:5.4,bolts:4,drop:48,scene:'space',cols:[[0,'#24086b','#7d4bff'],[24,'#062c63','#16a8ff'],[48,'#560a5a','#ff43e0'],[76,'#0b0f6b','#4a5cff'],[104,'#063f5c','#20e4ff']],make(L){
 L.pat(4,'3..2.11.2.'); L.cp(15); L.isles(17,5,1,.26,3); L.pat(25,'3..'); L.cp(29); L.pat(31,'1111.o.2.p..3..'); 
 L.flip(48,74,[51,52,53,54,55.5,56.5,57.5,59,60,61,62,63.5,64.5,65.5,67,68,69,70],.6,1);L.gem(60.25,2.5);
 L.pat(76,'3..11.'); L.cp(83); L.ringrun(85,5,4); L.cp(95); L.roof(96,97.3); L.pat(98.5,'2.111');
 L.fly(105,120,[[108,3,3.3],[109.7,5,3.2],[111.4,3,3.2],[113.1,5.2,3.2],[114.8,3.2,3.2],[116.5,5,3.2]]); L.pat(122,'1');}},
{id:'cascada',bpm:131,v:5.8,bolts:5,drop:56,scene:'circus',cols:[[0,'#0a1a66','#2f6bff'],[28,'#430a66','#cf3cff'],[56,'#063a63','#1fd8ff'],[80,'#5a0a55','#ff3fb8'],[104,'#1d0b78','#7a4bff']],make(L){
 L.pat(4,'3.2.3.111.'); L.cp(15); L.isles(18,5,2,.25,2); L.pat(27,'3.'); L.cp(30); L.roof(31,32.3); L.pat(33.5,'3.'); L.pat(36,'p.3.1111.'); L.cp(45); L.ringrun(47,4);
 L.fly(56,78,[[59,3,3.1],[60.6,5,3],[62.2,3,3],[63.8,5.2,3],[65.4,3.2,3],[67,2.2,2.9],[68.6,4.2,2.9],[70.2,6,2.9],[71.8,4,2.9],[73.4,2.6,2.9]]);L.flygem(76,6);
 L.flip(78,102,[81,82,83,84,85,86.5,87.5,88.5,89.5,91,92,93,94,95,96.5,97.5],.56,1);
 L.pat(104,'3.o.2.11.'); L.cp(113); L.pat(115,'3.3.g3.2');}}
];
LEVELS.forEach((o,i)=>LEVELS[i]=new Level(o));
