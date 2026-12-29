/* Neon Flip: the rules of movement and all the levels.
   Everything is measured in beats of the music and in blocks. The hero is always at x = beat * v, so obstacles stay in time.
   Tap exactly on a beat and the hero lands exactly on the next one. test.js (in source/) plays every level with these rules. */
const STEP=1/64,JUMP=8.8,GRAV=17.6,FLYH=8,FLIPH=5;           // a jump lasts one beat and is 2.2 blocks high
/* The ways to move in the Overdrive levels, all with one finger:
   wave   a dart between two canyon walls: holding climbs, letting go dives, always at the same angle
   swing  over a pit: holding hooks the next glowing anchor, letting go flings the hero to the one after
   phase  like running, but every jump swaps the hero's colour, and things of the hero's own colour are only light
   tunnel seen from behind, inside a tube 12 steps round: holding spins one way, letting go the other
   bounce always bouncing on goo, one landing a beat: holding while landing makes a big bounce of two beats
   glide  running, but a jump stays up for as long as the finger does, and lands half a beat after letting go
   rail   three rails of light: each tap hops to the next one, up to the top, then down again
   Hills (level 15) are only drawn: everything is measured from the ground, so the timing is the same as on the flat. */
const HOP=1.3,LEAP=4.6,RAILS=[.3,2.7,5.1];
const TUBE=12,HOOKH=3,SWG=10.5,around=(a,b)=>((a-b)%TUBE+TUBE*1.5)%TUBE-TUBE/2;   // shortest way round the tube from b to a

class Level{
 constructor(o){Object.assign(this,{solids:[],spikes:[],saws:[],pads:[],rings:[],gems:[],taps:[],way:[],walls:[],gates:[],anchors:[],canyons:[],beams:[],fx:[],pools:[],hills:null,cps:[0],modes:[{b:-99,m:'run'}],marks:[],end:124,cols:[]},o);o.make(this);
  const by=k=>(a,b)=>a[k]-b[k];this.solids.sort(by('x0'));this.spikes.sort(by('x'));this.saws.sort(by('x'));this.pads.sort(by('x'));this.rings.sort(by('x'));this.taps.sort(by('b'));this.way.sort(by('b'));this.modes.sort(by('b'));this.marks.sort(by('b'));for(const k of['walls','gates','anchors'])this[k].sort(by('x'));this.fx.sort(by('b'));this.beams.sort(by('b'))}
 // the colour a run of the plain taps has at beat b
 colourAt(b){const m=this.modes.findLast(m=>m.b<=b);return this.taps.filter(t=>!t.opt&&t.b>=m.b&&t.b<b).length%2}
 modeAt(b){let r=this.modes[0];for(const m of this.modes)if(m.b<=b)r=m;return r.m}
 tap(b,opt,h){this.taps.push({b,opt:!!opt,h})}
 // height of the ground at beat b, for drawing
 hill(b){const h=this.hills;if(!h)return 0;const i=h.findIndex(p=>p[0]>b);if(i<1)return i?h.at(-1)[1]:h[0][1];const[a,y]=h[i-1],[c,z]=h[i],t=(b-a)/(c-a);return y+(z-y)*t*t*(3-2*t)}
 solid(b0,b1,y0,y1,k){this.solids.push({x0:b0*this.v,x1:b1*this.v,y0,y1,k:k||0})}
 spike(b,y=0,d=1,z=1){this.spikes.push({x:b*this.v,y,d,z})}
 row(b0,b1,y=0,d=1,z=.7){const a=b0*this.v,w=b1*this.v-a,n=Math.max(1,Math.round(w/z)),hide=this.wet&&y==0&&d>0;if(hide)this.pools.push({x0:a,x1:a+w});for(let i=0;i<n;i++)this.spikes.push({x:a+(i+.5)*w/n,y,d,z,hide})}      // in some levels a pit is a pool, not spikes
 saw(b,y,r){this.saws.push({x:b*this.v,y,r})}
 cp(b){this.cps.push(b)}
 mode(b,m){this.modes.push({b,m});if(!this.cps.includes(b))this.cp(b)}
 // n spikes side by side: tap on beat b to clear them
 s(b,n=1,y=0){this.tap(b);for(let i=0;i<n;i++)this.spikes.push({x:(b+.5)*this.v+(i-(n-1)/2),y,d:1,z:1})}
 // one character a beat. 1-3 spikes, o saw, b hop on a block, p pad over a tower (2 beats), g extra jump for a gem, c a crusher that slams down (no jumping), . rest
 pat(b,t){[...t.replace(/ /g,'')].forEach((c,i)=>{const q=b+i;
  if(c>'0'&&c<'4')this.s(q,+c);
  else if(c=='o'){this.tap(q);this.saw(q+.5,.2,.95)}
  else if(c=='b'){this.tap(q);this.solid(q+.5,q+1.6,0,1)}
  else if(c=='p'){this.pads.push({x:q*this.v,y:0});this.solid(q+.5,q+1,0,3,1);this.row(q+.2,q+.5);this.row(q+1,q+1.2)}
  else if(c=='c')this.solid(q-.3,q+.45,1.75,5.2,8);
  else if(c=='g'){this.tap(q,1);this.gem(q+.5,2.6)}})}
 wgem(b){this.gem(b,this.middle(b).y)}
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
 // zigzag canyon, w high: how many beats each stretch lasts, going up first
 wave(b0,b1,runs,w){let at=b0+1;const turns=runs.map(r=>at+=r);while(at<b1-1.4)turns.push(at+=1);this.mode(b0,'wave');this.modes.push({b:b1,m:'run'});this.cp(b1);const W=.65*this.v,p=[[b0-1,1.6],[b0+1,1.6]];let d=1;
  for(const t of[...turns,b1]){const q=p.at(-1);p.push([t,q[1]+d*W*(t-q[0])]);d=-d}this.canyons.push({b0,b1,p,w})}
 // anchors: [beat, height]. Hold from half a beat before to half a beat after each one
 swing(b0,b1,list){this.mode(b0,'swing');this.modes.push({b:b1,m:'run'});list.forEach(([b,y])=>this.anchors.push({x:b*this.v,y,b,b0}));
  const e=list.at(-1)[0]+1.5;this.anchors.push({x:(e+.5)*this.v,y:2+HOOKH,b:e+.5,b0,land:1});this.row(b0+.4,e-.35,0,1,.8);this.solid(e-.3,b1+.02,0,2)}
 // Every jump swaps colour. '.' rest, 1-3 plain spikes, T a jump just to swap, w a wall that only the right colour gets through,
 // W a wall in the middle of a jump, f spikes of the hero's own colour: they do nothing, and jumping over them brings the wrong colour
 phase(b0,b1,t){this.mode(b0,'phase');this.modes.push({b:b1,m:'run'});this.cp(b1);let c=0;[...t.replace(/ /g,'')].forEach((k,i)=>{const q=b0+i,jump=/[123TW]/.test(k);
  if(jump){c^=1;if(k>'0'&&k<'4')this.s(q,+k);else this.tap(q)}
  if(k=='w'||k=='W')this.walls.push({x:(q+.5)*this.v,c});
  if(k=='f')for(const d of[-.5,.5])this.spikes.push({x:(q+.5)*this.v+d,y:0,d:1,z:1,c})})}
 // gates across the tube: [beat, middle of the gap, size of the gap, how many gaps]. spin: steps round a beat
 tunnel(b0,b1,gates,spin=3.4){this.mode(b0,'tunnel');this.modes.push({b:b1,m:'run'});this.cp(b1);this.spin=spin;for(const[b,c,g,n=1]of gates)this.gates.push({x:b*this.v,b,g,c:Array.from({length:n},(_,i)=>(c+i*TUBE/n+TUBE*4)%TUBE)})}
 // one character a landing. '.' small bounce, L small and under something low, H big, over a pillar (two beats), G the same with a gem, | flag
 bounce(b0,t){let b=b0;this.mode(b0,'bounce');for(const c of t){if(c=='|'){this.cp(b);continue}if(c=='L')this.solid(b+.14,b+.86,3,FLYH+1,6);if(c=='H'||c=='G'){this.tap(b);this.solid(b+.68,b+1.32,0,2.7,5);if(c=='G')this.gem(b+1,LEAP+1);b++}b++}this.modes.push({b,m:'run'});this.cp(b);return b}
 // [beat to press, beats to hold, 1 for a rock that catches anyone who holds too long]
 glide(b0,b1,holds){this.mode(b0,'glide');this.modes.push({b:b1,m:'run'});this.cp(b1);for(const[b,h,rock]of holds){this.tap(b,0,h);this.row(b+.45,b+h+.12);if(rock)this.solid(b+h+.74,b+h+.92,1.75,5.2,7)}}
 // each tap moves to the next rail, and crystals close the one it left
 rail(b0,b1,taps){this.mode(b0,'rail');this.modes.push({b:b1,m:'run'});this.cp(b1);let n=0,d=1;const ice=(b,l)=>this.solid(b-.1,b+.1,RAILS[l]-.15,RAILS[l]+1.15,4);
  taps.forEach((t,i)=>{const a=n,z=taps[i+1]??b1;this.tap(t);if(n+d>2||n+d<0)d=-d;n+=d;const o=3-a-n;ice(t+.6,a);if(i%2||z-t>1.4)ice(t+.6,o);if(z-t>1.4)ice(t+1.1,a)})}
 railAt(b){let n=0,d=1;const m=this.modes.findLast(m=>m.b<=b);for(const t of this.taps)if(t.b>=m.b&&t.b<b){if(n+d>2||n+d<0)d=-d;n+=d}return{n,d}}
 // the Glitch King fires on each beat listed and leaves one lane of three free: 0 low, 1 middle, 2 high
 boss(b0,b1,shots){this.fly(b0,b1,[]);this.king=[b0,b1];const Y=[0,2.7,5.3,FLYH];for(const[b,lane]of shots){for(let i=0;i<3;i++)if(i!=lane)this.beams.push({b,y0:Y[i]+(i&&lane<i?.3:0),y1:Y[i+1]-(lane>i?.3:0)});this.way.push({b,y:(Y[lane]+Y[lane+1])/2-.5})}}
 middle(b){for(const c of this.canyons)if(b>=c.b0-1&&b<=c.b1+.1){const f=c.p.findIndex(q=>q[0]>=b),i=f<0?c.p.length-1:Math.max(1,f),q=c.p[i],a=c.p[i-1];return{y:a[1]+(q[1]-a[1])*(b-a[0])/(q[0]-a[0]),w:c.w+Math.max(0,b<c.b0+2?(c.b0+2-b)*4:0)+Math.max(0,b>c.b1-1?(b-c.b1+1)*7:0),up:q[1]>a[1]}}return null}
}

function newState(L,b){const m=L.modeAt(b),r=m=='rail'?L.railAt(b):{n:0,d:1};return{b,land:b,T:1,n:r.n,d:r.d,from:RAILS[r.n],hop:-9,gl:0,y:m=='rail'?RAILS[r.n]:m=='fly'?3.5:m=='wave'?L.middle(b).y-.5:0,vy:0,m,g:1,c:m=='phase'?L.colourAt(b):0,hook:null,used:-1,ground:m!='fly'&&m!='wave'&&m!='tunnel',held:0,press:-9,off:-9,grab:-9,ring:new Set,pad:new Set,gem:new Set,ev:[],dead:0}}
// One small step of time. held: is the finger down. Returns nothing; look at s.dead and s.ev.
function step(s,L,held){
 if(s.dead)return;const dt=STEP,v=L.v,b=s.b+=dt,x=b*v,m=L.modeAt(b);
 if(m!=s.m){s.ev.push({t:'mode',m,from:s.m});s.m=m;s.ground=false;s.g=1;s.hook=null;s.c=0;if(m=='tunnel')s.y=0;if(m=='fly')s.vy=Math.max(-2,Math.min(2,s.vy*.4));if(m=='bounce')Object.assign(s,{land:b-dt,T:1});if(m=='rail')Object.assign(s,{n:0,d:1,from:s.y,hop:b})}
 if(held&&!s.held)s.press=b
 if(!held)s.gl=0;s.held=held;
 let py=s.y,was=s.ground;
 const run=m=='run'||m=='phase'||m=='glide';
 if(m=='wave'||m=='swing'||m=='tunnel'||m=='bounce'||m=='rail')return special(s,L,held,x);
 if(run){
  const want=held||b-s.press<.16;
  if(want&&(s.ground||b-s.off<.1)&&!(s.vy>0)){s.vy=JUMP;s.ground=false;s.off=-9;s.press=-9;s.ev.push({t:'jump'});if(m=='phase')s.c^=1;s.gl=m=='glide'&&held?1:0}
  // an early tap waits for the middle of the ring, so the next one is still in time
  if(b-s.press<.34&&!s.ground)for(let i=0;i<L.rings.length;i++){const r=L.rings[i];if(r.x>x+2)break;if(s.ring.has(i)||r.x-x>.3||x-r.x>1.6||Math.abs(r.y-.5-s.y)>2.3)continue;
   s.ring.add(i);const T=1-(x-r.x)/v;s.vy=(r.y-.5-s.y)/T+GRAV/2*T;  // always back at ring height one beat later, however late the tap
   s.press=-9;s.ground=false;s.ev.push({t:'ring',i});break}
  if(s.gl&&s.vy<=0&&!s.ground){s.vy=-.2;s.y+=s.vy*dt}
  else if(!s.ground){s.y+=s.vy*dt-GRAV*dt*dt/2;s.vy-=GRAV*dt}else{s.vy=0;s.y-=.02}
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
   else if(!run&&s.y+1<o.y0+.32){s.y=o.y0-1;s.vy=Math.min(0,s.vy)}
   else if(s.y>o.y1-.32);
   else{s.dead=1;return}}}
 for(let i=0;i<L.pads.length;i++){const p=L.pads[i];if(p.x>x+1)break;if(!s.pad.has(i)&&Math.abs(p.x-x)<.5&&s.y<p.y+.4&&run){s.pad.add(i);s.vy=JUMP*1.5;s.ground=false;s.y=Math.max(s.y,.01);s.ev.push({t:'pad',i})}}
 if(was&&!s.ground&&s.vy<=0&&run){s.off=b;s.vy=0}
 if(!was&&s.ground)s.ev.push({t:'land',vy:py-s.y});
 for(const k of L.spikes){if(k.x>x+2)break;if(k.x<x-2||k.c!=null&&k.c==s.c)continue;const hw=.2*k.z,h=.62*k.z,a=k.d>0?k.y:k.y-h;if(Math.abs(k.x-x)<hw+.32&&s.y+.16<a+h&&s.y+.84>a){s.dead=1;return}}
 for(const k of L.saws){if(k.x>x+3)break;if(Math.hypot(k.x-x,k.y-s.y-.5)<k.r*.82+.32){s.dead=1;return}}
 for(const k of L.walls){if(k.x>x+1)break;if(Math.abs(k.x-x)<.45&&k.c!=s.c){s.dead=1;return}}
 lasers(s,L);if(s.dead)return;
 gems(s,L,x);
}
function lasers(s,L){for(const k of L.beams)if(s.b>k.b&&s.b<k.b+.2&&s.y+.8>k.y0&&s.y+.2<k.y1){s.dead=1;return}}
function gems(s,L,x){
 L.gems.forEach((k,i)=>{if(!s.gem.has(i)&&Math.abs(k.x-x)<1&&Math.abs(k.y-s.y-.5)<1.15){s.gem.add(i);s.ev.push({t:'gem',i})}});
}

function special(s,L,held,x){
 const dt=STEP,v=L.v,b=s.b;s.ground=false;
 if(s.m=='wave'){const W=.65*v,c=L.middle(b);s.vy=held?W:-W;s.y+=s.vy*dt;if(b<c.b0||b<L.canyons.find(c=>b<=c.b1).b0+1)s.y=Math.max(0,s.y);
  if(Math.abs(s.y+.5-c.y)>c.w/2-.26){s.dead=1;return}}
 else if(s.m=='bounce'||s.m=='rail'){const was=s.y;
  if(s.m=='bounce'){
   if(b>=s.land+s.T-1e-9){s.land+=s.T;s.T=held||b-s.press<.3?2:1;s.press=-9;s.ev.push({t:'boing',big:s.T>1})}
   else if(s.T==1&&s.press>s.land&&b-s.land<.18){s.T=2;s.press=-9;s.ev.push({t:'boing',big:1})}      // a slightly late press still counts
   const u=(b-s.land)/s.T;s.y=4*(s.T>1?LEAP:HOP)*u*(1-u)}
  else{if(s.press>=b-1e-9){s.press=-9;if(s.n+s.d>2||s.n+s.d<0)s.d=-s.d;s.n+=s.d;s.from=s.y;s.hop=b;s.ev.push({t:'hop'})}
   const u=Math.min(1,(b-s.hop)/.2);s.y=s.from+(RAILS[s.n]-s.from)*u*u*(3-2*u)}
  s.vy=(s.y-was)/dt;
  for(const o of L.solids){if(o.x0>x+.3)break;if(o.x1<x-.3)continue;if(s.y+.16<o.y1&&s.y+.84>o.y0){s.dead=1;return}}}
 else if(s.m=='tunnel'){s.vy=held?L.spin:-L.spin;s.y=(s.y+s.vy*dt+TUBE)%TUBE;
  for(const g of L.gates){if(g.x>x+1)break;if(Math.abs(g.x-x)<.3&&!g.c.some(c=>Math.abs(around(s.y,c))<g.g/2-.3)){s.dead=1;return}}}
 else{
  const A=L.anchors,a=v/2;let n=A[s.used+1];while(n&&n.x<x-1.5&&!s.hook){s.used++;n=A[s.used+1]}
  // fling towards the next anchor so as to arrive in time, if there is enough speed
  const fling=(t,p)=>{const T=(t.x-a-x)/v;s.vy=T>.12?Math.max(-9,Math.min(9.5,((t.y-HOOKH-s.y)/T+SWG/2*T)*p)):2};
  if(s.hook){const k=s.hook,d=x-k.x;s.L+=(Math.hypot(a,HOOKH)-s.L)*(1-Math.exp(-dt*7));const y=k.y-Math.sqrt(Math.max(.2,s.L*s.L-d*d));
   if(!held||d>a+1.3){const p=Math.min(1,.55+d/a*.6);s.hook=null;s.ev.push({t:'let'});if(d>a+1.3)s.vy=1;else if(n)fling(n,Math.max(0,p))}else{s.vy=(y-s.y)/dt;s.y=y}}
  else if(n&&!n.land&&held&&s.press>s.grab&&n.x-x<a+1.1){s.hook=n;s.used++;s.grab=b;s.L=Math.hypot(n.x-x,n.y-s.y);s.ev.push({t:'hook'})}
  else{if(b<=L.modes.findLast(m=>m.b<=b).b+dt*1.5)fling(n,1);s.y+=s.vy*dt-SWG*dt*dt/2;s.vy-=SWG*dt}
  for(const o of L.solids){if(o.x0>x+.42)break;if(o.x1<x-.42||o.k==1&&o.y1<1)continue;if(s.y<o.y1&&s.y+1>o.y0){if(s.y>o.y1-.6){s.y=o.y1;s.vy=0;s.ground=true}else{s.dead=1;return}}}
  if(s.y<.45&&!s.ground&&b>L.modes.findLast(m=>m.b<=b).b+.4){s.dead=1;return}}
 lasers(s,L);if(!s.dead)gems(s,L,x);
}
// How a perfect player holds and lets go: used by the show on the menu, the lights on the ground, the helping hand and test.js
function robot(L,s,aim=0){const b=s.b;
 if(s.m=='fly'){const w=L.way.find(w=>w.b+.12>b)||{y:3};return s.y+s.vy*.16<w.y-.05+aim?1:0}
 if(s.m=='wave'){const c=L.middle(b+.03),d=s.y+.5-c.y-aim;return c.up?d<.3?1:0:d<-.3?1:0}
 if(s.m=='tunnel'){const g=L.gates.find(g=>g.b+.06>b);if(!g)return b*4&1;const d=g.c.map(c=>around(c+aim,s.y)).sort((p,q)=>Math.abs(p)-Math.abs(q))[0];return Math.abs(d)<.08?b*8&1:d>0?1:0}
 if(s.m=='swing')return L.anchors.some(k=>!k.land&&b>=k.b-.5&&b<k.b+.5)?1:0;
 for(const t of L.taps){if(t.b>b)break;if(b<t.b+(t.h||.14))return 1}return 0}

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
/* ---------- Overdrive: harder levels in bright cyberpunk colours ---------- */
,{id:'replicant',od:1,bpm:128,v:6,bolts:2,drop:48,scene:'signs',hot:['#ff2fa0','#f8ff2e'],cols:[[0,'#3d0066','#ff2fa0'],[16,'#003b5c','#00f0ff'],[32,'#5c004a','#ff5a1f'],[48,'#4a0080','#ff1fd1'],[74,'#005a52','#2bffb0'],[108,'#6b0052','#ffe600']],make(L){
 L.pat(4,'2.2.11.'); L.wave(14,30,[1,1,1,1,1,1,1.5,1.5,1,1,1,1,1],4.4); L.pat(32,'3..'); L.cp(35); L.phase(36,46,'..W..Ww.');
 L.wave(48,74,[1,1,.5,.5,1,.5,.5,1,1,1,.5,.5,.5,.5,1.5,1.5,.5,.5,1,1,.5,.5,.5,.5,1,1,.5,.5,1],3.2);L.wgem(58.5);L.cp(61);
 L.pat(76,'11.3..'); L.cp(82); L.phase(84,106,'..2.f.W.3.w1.f.TW.2'); L.gem(95.5,2.6);
 L.wave(108,121,[1,.5,.5,.5,.5,1,1,.5,.5,1,1,1,1],3);L.wgem(116);}},
{id:'horizonendin',od:1,bpm:140,v:6.2,bolts:3,drop:48,end:136,scene:'sun',hot:['#ffe600','#ff2f7d'],cols:[[0,'#4a0072','#ff7a1f'],[16,'#6b003e','#ff3d5a'],[48,'#1f0080','#ff2fd6'],[72,'#004a66','#12cfc0'],[100,'#700038','#ffd400'],[124,'#2b0090','#00e5ff']],make(L){
 L.pat(4,'3..2.11.'); L.swing(14,24,[[15.5,6],[17.5,6.5],[19.5,6],[21.5,6]]); L.pat(27,'3.b.'); L.cp(33); L.isles(35,5,1,.27,3); L.pat(43,'2.');
 L.swing(48,68,[[49.5,6],[51.5,7],[53.5,6],[55.5,7.4],[57.5,6],[59.5,6],[61.5,7],[63.5,6],[65.5,6]]);L.gem(57.5,2.4);
 L.pat(70,'2.111.'); L.wave(78,98,[1,.5,.5,1,1,.5,.5,.5,.5,1,1.5,1.5,.5,.5,1,1,.5,.5,.5,.5,1],3.3);
 L.pat(100,'3..'); L.cp(103); L.ringrun(105,4); L.cp(114);
 L.fly(116,132,[[119,3,3.1],[120.5,5,3],[122,3,3],[123.5,5.4,3],[125,3.4,3],[126.5,2.4,2.9],[128,4.4,2.9]]);L.flygem(130.3,6); L.pat(133.5,'2');}},
{id:'decades',od:1,bpm:143,v:6.4,bolts:4,drop:32,end:136,scene:'core',hot:['#00f6ff','#c6ff00'],cols:[[0,'#003d5c','#00e1ff'],[16,'#52007a','#ff28e0'],[32,'#12007a','#7a5cff'],[56,'#005744','#a8ff00'],[84,'#6b0052','#ff5f9e'],[108,'#004a75','#00ffc8']],make(L){
 L.pat(4,'3.11.2.'); L.tunnel(14,30,[[17.5,3,5.2],[20,9,5],[22.5,6,4.8],[25,1,4.6],[27.5,8,4.6]]); 
 L.pat(32,'2.3.'); L.cp(36); L.phase(38,56,'..1.w.2f.WW..3w.1');L.gem(48.5,2.6);
 L.flip(58,78,[61,62,63,64.5,65.5,66.5,68,69,70,71,72.5,73.5],.6,1);L.gem(70.25,2.5);
 L.pat(80,'3.o.'); L.tunnel(86,108,[[89,2,4.4],[91,7,4,2],[93,4,4.2],[95,10,4],[97,1,3.8,2],[99,4,4],[101,8,4],[102.5,5,3.8,2],[104,2,4],[105.5,6,3.8,2]]);
 L.pat(110,'2.'); L.cp(113); L.swing(115,125,[[116.5,6],[118.5,7],[120.5,6],[122.5,6.4]]);L.gem(120.5,2.4); L.pat(128,'3.11.2');}},
{id:'granulardrea',od:1,bpm:150,v:6.6,bolts:5,drop:64,end:152,scene:'throne',hot:['#ff2fd6','#00f6ff'],cols:[[0,'#001f70','#00c8ff'],[16,'#4d0080','#d42bff'],[32,'#6b0048','#ff2f8f'],[48,'#703000','#ffae00'],[64,'#58008a','#ff1fe0'],[80,'#005c50','#1fffa0'],[96,'#702000','#ff8a1f'],[112,'#15008f','#2fa8ff'],[136,'#7a0068','#ffe600']],make(L){
 L.pat(4,'2.3.1.'); L.phase(12,26,'..W.2w.1.f.W'); L.pat(28,'3..'); L.swing(32,42,[[33.5,6],[35.5,7],[37.5,6],[39.5,6.6]]);
 L.pat(45,'2.'); L.cp(47); L.pat(49,'111.3..2.1111');
 L.wave(64,80,[1,.5,.5,.5,.5,1,1,.5,.5,.5,.5,1,1.5,1.5,.5,.5,1],3.3);L.wgem(71.5);
 L.tunnel(82,96,[[85,4,4.2],[87,9,3.8,2],[89,1,4],[90.5,5,3.8,2],[92,8,4],[93.5,5,3.8,2]]);
 L.flip(98,112,[101,102,103,104,105.5,106.5,107.5,108.5],.58,1);L.gem(103.25,2.5);
 L.boss(114,142,[[118,1],[120,2],[122,1],[124,0],[126,1],[128,2],[130,1],[132,0],[134,1],[136,2],[138,1],[140,0]]);L.flygem(129,6.4);L.cp(127);
 L.pat(144,'2.11.2');}},
// The whole of a six-minute track, 184 bars. Its quiet parts, with no kick drum, are for gliding; the running is where the kick is.
// drop1 is the first, smaller burst.
{id:'morning',od:1,bpm:121,v:5.6,bolts:4,drop1:32,drop:480,end:728,scene:'dawn',hot:['#ff4fb8','#5cf2ff'],cols:[[0,'#050726','#1b2f8f'],[32,'#26085c','#c03dff'],[64,'#0a0b45','#4a3dff'],[160,'#1d0a5c','#9a3dff'],[256,'#06305c','#1fc8ff'],[288,'#33086b','#e03dff'],[384,'#5c0a5c','#ff4fc4'],[480,'#7a2050','#ff8a5c'],[512,'#6b1f6e','#ff6fa8'],[608,'#7a2f80','#ff9a5c'],[640,'#96387f','#ffb04a'],[704,'#c04f8f','#ffd66a']],make(L){
 const waves=(b0,b1,runs,w)=>L.wave(b0,b1,runs,w),swings=(b0,n,hs)=>L.swing(b0,b0+n*2+2,Array.from({length:n},(_,i)=>[b0+1.5+i*2,hs[i%hs.length]]));
 // midnight: the party starts at once. Four bars of tune, a build in the air, then the first drop at 32
 L.pat(5,'1..1.11.'); L.fly(15,31,[[19,3.4,5],[22.5,5,4.8],[26,3.4,4.8]]); L.cp(31.5);
 L.pat(34,'1.1.2...'); L.pat(42,'b.2.11..'); L.cp(48.3); L.pat(50,'111.2.p...');
 // on it goes
 L.pat(64,'1.1.2...'); L.pat(72,'1.2.11..'); L.cp(80); L.pat(82,'b.2.o...'); L.isles(92,4,1,.32); L.pat(100,'2.'); L.cp(104); L.pat(106,'111.2.p...'); L.ringrun(118,3); L.cp(127);
 L.flip(128,152,[131,132,133.5,135,136,137,138.5,140,141,142.5,144,145,146,147.5],.65); L.pat(154,'2.1.');
 // the first build, up in the canyon and across the lights
 waves(160,192,[1,1,1,.5,.5,1,1,.5,.5,.5,.5,1.5,1.5,1,1,.5,.5,1,1,.5,.5,.5,.5,1,1,1.5,1.5],3.7); L.cp(177); L.pat(195,'2.b.');
 swings(202,8,[6,6.6,6,7.2]);L.gem(215.5,2.4); L.pat(222,'11.2..'); L.phase(230,254,'..W.1.w2f..W.3.w1f.TW');
 // bare chords: down the tunnel
 L.tunnel(256,286,[[260,3,5],[263,8,4.8],[266,1,4.8,2],[269,6,4.6],[272,11,4.6],[275,4,4,2],[278,9,4.4],[281,2,4.4],[283.5,7,4.2]],3.2);
 // the longest climb
 L.pat(290,'2.2.11.2.b.2.'); L.cp(304); L.stairs(306,3,.8); L.pat(313,'2.111.'); L.cp(319); L.isles(322,5,2,.3); L.pat(331,'3.'); L.cp(334); L.phase(336,360,'..2.W.wf1.WW..3.w2f.T');
 L.pat(362,'2.o.111.p...2.'); L.cp(377); L.ringrun(379,5); L.cp(389); L.roof(390.2,391.6); L.pat(393,'2.11.3..');
 L.flip(402,428,[405,406,407,408.5,409.5,410.5,412,413,414,415.5,416.5,417.5,419,420,421,422.5],.6,1);
 L.pat(430,'3.2.'); L.cp(436); waves(438,466,[1,.5,.5,1,1,.5,.5,.5,.5,1.5,1.5,1,1,.5,.5,.5,.5,1,1,1,1,.5,.5],3.4); L.pat(468,'11.3.'); L.cp(474); L.pat(476,'2');L.gem(476.5,3);
 // the drop at 480: over the clouds, then the last build
 L.fly(480,512,[[485,3,4],[488,5,3.8],[491,3.4,3.8],[494,5.4,3.8],[497,3,3.6],[500,2.4,3.6],[503,4.6,3.6],[506,6,3.6],[509,4,3.6]]); L.cp(495);
 L.tunnel(514,544,[[518,4,4.6],[520.5,9,4.2,2],[523,1,4.4],[525.5,6,4,2],[528,10,4.2],[530.5,3,4,2],[533,8,4.2],[535.5,1,3.9,2],[538,5,4.2],[540.5,10,3.9,2]],3.2);
 swings(546,8,[6,7,6,6.6]); waves(566,576,[1,.5,.5,1,1],3.6);
 L.pat(578,'3.2.111.'); L.cp(587); L.isles(589,5,1,.28); L.pat(597,'2.3.11.2');
 // bare again
 L.fly(608,636,[[612,3.2,3.8],[615,5.2,3.6],[618,3,3.6],[621,4.8,3.6],[624,6,3.5],[627,4,3.5],[630,2.6,3.5]]);
 // the last run, and out into the sunrise
 L.pat(640,'2.111.3..'); L.cp(650); L.ringrun(652,4); L.cp(662); L.pat(664,'p...3.o.2.'); L.cp(675); L.phase(677,694,'..W.w2f.W.3.w1'); L.pat(696,'11.2..');
 L.fly(704,726,[[709,3.4,4.6],[713,5,4.8],[717,5.8,5],[721,4.4,5]]);L.flygem(715,6);}},
/* ---------- three worlds with a move each: bouncing on goo, gliding over lava, rails of light in the ice ---------- */
{id:'letsbounce',od:1,wet:1,bpm:122,v:5.6,bolts:3,drop:40,scene:'goo',hot:['#8dff2f','#d05cff'],cols:[[0,'#14063d','#7a3dff'],[12,'#063a34','#2fe08a'],[40,'#2a0a5e','#c04bff'],[66,'#0c3d22','#8dff2f'],[92,'#101a66','#38b6ff'],[112,'#3a0a66','#6fe02f']],make(L){
 L.pat(4,'2.1.11.'); L.bounce(12,'..H..H..L.HH..LL.G.');
 L.pat(38,'1.'); L.pat(41,'2.11.p...'); L.cp(50.5); L.pat(52,'c.2.'); L.isles(57,4,1,.3,2); L.pat(64,'2.');
 L.bounce(68,'..HL.H|..LHLG.HL');
 L.pat(90,'1.'); L.fly(92,108,[[95.5,3,4],[98,5,3.9],[100.5,3,3.8],[103,5.2,3.8],[105.5,3.4,3.8]]); L.pat(110,'1.'); L.bounce(112,'..HLH.L.');}},
{id:'blow',od:1,wet:1,bpm:140,v:6,bolts:4,drop:68,end:136,scene:'magma',hot:['#ff5a1f','#ffe14a'],
 hills:[[0,0],[10,0],[14,2.6],[18,.6],[23,4],[29,1],[33,2.6],[38,0],[43,0],[47,2.4],[52,2.4],[56,.4],[61,3],[66,0],[69,0],[73,3.4],[77,.8],[82,4.4],[86,1.4],[91,4],[96,.6],[100,2.6],[106,0],[111,0]],
 cols:[[0,'#2b0540','#ff3d5a'],[12,'#4a0a5c','#ff6a1f'],[32,'#3a0a66','#ff2fa0'],[68,'#33062e','#ff5a1f'],[100,'#4a0072','#ff4f6e'],[116,'#4a0f1a','#ffa01f']],make(L){
 L.pat(4,'2.11.'); L.glide(12,31,[[15,1],[18,2],[22,1],[25,3]]);
 L.pat(33,'2.o.11.'); L.cp(41); L.isles(43,4,1,.3); L.pat(50,'2.c.2.'); L.cp(56.5); L.pat(58,'p...2.11.');
 L.glide(68,100,[[71,1],[73,1],[75,2,1],[78,1],[80,1],[82,3,1],[87,1],[89,1],[91,1],[93,1],[95,2,1]]);L.gem(84,3.1);L.cp(85.7);
 L.pat(102,'3.11.2.c.'); L.cp(110.6); L.wave(112,126,[1,.5,.5,1,1,.5,.5,.5,.5,1,1.5,1.5],3.3);L.wgem(119); L.pat(128,'2.11.g');}},
{id:'pearlz',od:1,bpm:140,v:6.4,bolts:5,drop:52,end:138,scene:'ice',hot:['#5cf2ff','#b57aff'],cols:[[0,'#0a1050','#3d6bff'],[14,'#1f0a6b','#8f5cff'],[36,'#06305c','#1fd0ff'],[52,'#33087a','#c04bff'],[80,'#071f6b','#38a8ff'],[92,'#2a0a80','#a07aff'],[120,'#4a0a7a','#5cf2ff']],make(L){
 L.pat(4,'3.c.2.1.'); L.rail(14,34,[17,18.5,20,21,23,24.5,26,27,28.5,30,31]);
 L.pat(36,'3.2.c.'); L.cp(43); L.pat(44,'p...3.');
 L.rail(52,78,[55,56,57,58.5,60,61,62,63.5,66,67,68.5,70,71,72,73.5,75]);L.gem(61.6,5.6);L.cp(64.6);
 L.pat(80,'111.3.c.'); L.cp(88.5); L.glide(90,106,[[92,1],[94,2,1],[97,1],[99,1],[101,2,1]]);L.gem(95.2,3.1);
 L.bounce(108,'..HLGL.'); L.rail(118,134,[121,122,123,124,125.5,126.5,127.5,129,130,131]);}}
];
LEVELS.forEach((o,i)=>LEVELS[i]=new Level(o));
