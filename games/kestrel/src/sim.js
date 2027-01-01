// The rules. Places are on flat ground, x to the right and y down the screen, 3840 each way; z is height.
// On screen: across = x, down = y * KY - z * KZ. Nothing here draws or makes a sound: it adds to G.ev and main.js reacts.
const KY=.6,KZ=.8,WORLD=3840,TAU=Math.PI*2;
const rnd=(a=1,b=0)=>b+(a-b)*Math.random(),clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot;
const turn=(a,b)=>{let d=(b-a)%TAU;return d>Math.PI?d-TAU:d<-Math.PI?d+TAU:d};
const toward=(a,b,m)=>a+clamp(turn(a,b),-m,m);
const MAX0={fuel:100,arm:600,gun:900,rk:24,seats:6},MAX={...MAX0};
// kind: health, size on the ground, height
const KIND0={radar:[260,34,40],depot:[420,52,45],jail:[300,56,35],mast:[260,28,80],tower:[90,20,70],gun:[150,26,14],sam:[170,24,20],buggy:[55,20,14],walk:[120,20,30],drone:[34,17,12],man:[10,11,14],garage:[340,54,45],tents:[90,44,20],deck:[420,26,64],bridge:[1900,44,70]};
const STILL=['tents','garage','depot','jail','radar','mast'];
let C,KIND,FLY,BASE,PAD,SCENE,POOLS;
function chapter(n){C=CHAPTERS[n];KIND={...KIND0,...C.kind};FLY=C.fly;BASE=C.BASE;PAD={x:BASE.x+C.PAD.dx,y:BASE.y+C.PAD.dy,z:C.PAD.z,r:C.PAD.r};SCENE=C.scene;POOLS=C.pools;Object.assign(MAX,MAX0,C.max)}
function newGame(){
 const G={t:0,ev:[],en:[],men:[],items:[],shots:[],rockets:[],missiles:[],marks:[],lives:3,lost:0,over:null,boss:null,saved:0,spawnT:14,said:{},fired:0,kills:0,near:0,danger:0,help:0,bliz:0,wind:1,bt:9,bolts:[],dev:[],sight:1};
 const E=(k,x,y,o={})=>{G.en.push(unit(k,x,y,o))};
 C.setup(E,(x,y,c,st='wait',g=0)=>G.men.push({x,y,z:g,g,c,st,a:Math.PI/2,ph:rnd(9),t:0}),(k,...l)=>{for(const[x,y]of l)G.items.push({k,x,y,z:0})});
 G.solid=SCENE.map(([n,x,y])=>[x,y,SOLID[n]||30]).concat([[BASE.x,BASE.y,130]],G.en.filter(e=>STILL.includes(e.k)&&e.k!='tents').map(e=>[e.x,e.y,e.r+8]));if(C.boss.at)G.solid.push([...C.boss.at,170]);
 if(C.weather=='devils')for(const[x,y]of[[1300,1700],[2600,2900],[3000,1050],[800,2900],[1900,900]])G.dev.push({x,y,a:rnd(TAU),s:rnd(1.15,.8)});
 G.H=newHeli();return G}
const unit=(k,x,y,o={})=>{const[hp,r,h]=KIND[k];return{k,x,y,hp,max:hp,r,h,a:rnd(TAU),ha:rnd(TAU),cd:rnd(2.5,.8),n:0,z:k=='drone'?56:0,home:[x,y],...o}};
const newHeli=()=>({x:PAD.x,y:PAD.y,z:PAD.z,vx:0,vy:0,a:-.6,tilt:0,fuel:MAX.fuel,arm:MAX.arm,gun:MAX.gun,rk:MAX.rk,st:'landed',gcd:0,rcd:0,side:1,lock:0,hook:null,rope:0,safe:2,spin:0,out:0,tg:null,rot:0});
const aboard=G=>G.men.filter(m=>m.st=='aboard').length;
const left=(G,k)=>{let n=0;for(const e of G.en)if(e.k==k)n++;return n};
const tasks=G=>({radar:2-left(G,'radar'),camps:C.jobs.every(j=>!left(G,j[0])),saved:G.saved,boss:!!G.boss?.dead});
const say=(G,k,once=1)=>{if(once&&G.said[k])return;G.said[k]=(G.said[k]||0)+1;G.ev.push(['say',k])};
const fx=(G,k,x,y,z=0,n=0)=>G.ev.push(['fx',k,x,y,z,n]),snd=(G,k,x,y)=>G.ev.push(['snd',k,x,y]);
function hurt(G,e,d){
 if(e.hp<=0||e.k=='bridge'&&!e.open)return;
 e.hp-=d;e.hit=.12;e.awake=1;if(e.hp>0)return;
 G.en.splice(G.en.indexOf(e),1);G.kills++;
 if(e.k=='man'){fx(G,'puff',e.x,e.y,4);G.marks.push({s:'fall',x:e.x,y:e.y,a:e.a,t:0});snd(G,'thud',e.x,e.y);return}
 const big=STILL.includes(e.k)&&e.k!='tents';if(e.k=='drone'){fx(G,'boomS',e.x,e.y,e.z);snd(G,'boom',e.x,e.y);G.ev.push(['later',.25,'puff',e.x,e.y,20]);return}
 if(e.k=='deck'){fx(G,'boomM',e.x,e.y,e.z+8);snd(G,'boom',e.x,e.y);e.boss.guns--;e.boss.holes.push([e.dx,e.dy]);if(!e.boss.guns){G.en.find(q=>q.k=='bridge').open=1;say(G,'bossguns')}return}
 if(e.k=='bridge'){e.boss.dead=.01;for(const m of G.missiles)m.life=0;return}
 fx(G,big?'boomL':'boomM',e.x,e.y,big?14:6);snd(G,big?'bigboom':'boom',e.x,e.y);G.ev.push(['shake',big?7:3]);
 G.marks.push({s:C.wreck[e.k]||C.wreck.small,x:e.x,y:e.y,smoke:big?90:18,t:0,ring:e.k=='gun'});
 if(!C.wet)G.ev.push(['burn',big?'burn1':'burn2',e.x,e.y]);
 if(e.k=='depot'){for(let i=0;i<5;i++)G.ev.push(['later',.15+i*.16,'boomM',e.x+rnd(60,-60),e.y+rnd(50,-50),10]);for(const q of[...G.en])if(q!==e&&hyp(q.x-e.x,q.y-e.y)<120)hurt(G,q,160);say(G,'depot')}
 if(e.k=='mast'){let i=0;for(const q of G.en)if(q.k=='drone')q.fall=.4+i++*.3;say(G,'mast')}if(e.k=='garage'&&C.jobs.some(j=>j[0]=='garage'))say(G,'garage');
 if(e.k=='radar')say(G,G.en.some(q=>q.k=='radar')?'radar1':'radar2');
 if(e.k=='jail'){say(G,'jail');for(const m of G.men)if(m.st=='jail'){m.st='wait';m.goto=[m.x+(m.x-e.x)*.6,e.y+85+rnd(16)]}}
}
function hitHeli(G,d){const H=G.H;if(H.safe>0||H.st=='dead'||H.st=='landed')return;H.arm-=d*(G.easy?.55:1);G.ev.push(['hit',d]);
 if(H.arm<=0){H.arm=0;down(G)}else if(H.arm<200&&!(G.said.hurtT>G.t)){G.said.hurtT=G.t+30;say(G,'hurt',0)}}
function down(G){const H=G.H;if(H.st=='dead')return;H.st='dead';H.out=0;H.hook=null;for(const m of G.men)if(m.st=='up'){m.st='wait';m.z=m.g}snd(G,'fall',H.x,H.y);G.missiles.length=0}
// what the guns lean towards: the nearest thing roughly ahead
function pick(G,range,cone){const H=G.H;let b=null,s=1e9;for(const e of G.en){if(e.k=='bridge'&&!e.open)continue;const dx=e.x-H.x,dy=e.y-H.y,d=hyp(dx,dy);if(d>range)continue;const o=Math.abs(turn(H.a,Math.atan2(dy,dx)));if(o>(d<150?2.6:cone))continue;
 const v=d+o*130-(e===H.tg?60:0)+(e.k=='tents'?160:e.k=='man'?40:0);if(v<s){s=v;b=e}}return b}
function enemyShot(G,e,x,y,z,sp,dm,err){err*=G.muddle;const H=G.H,d=hyp(H.x-x,H.y-y),t=d/sp,k=.55,tx=H.x+H.vx*t*k+rnd(err,-err),ty=H.y+H.vy*t*k+rnd(err,-err),a=Math.atan2(ty-y,tx-x),q=hyp(tx-x,ty-y)/sp;
 G.shots.push({x,y,z,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,vz:(H.z-z)/Math.max(q,.1),d:dm,t:q+.7,foe:1})}
function step(G,dt,inp){
 G.t+=dt;weather(G,dt);const H=G.H;let mag=hyp(inp.x,inp.y);H.rot+=dt*(H.st=='landed'?22:30);H.safe-=dt;
 // --- flying
 if(H.st=='fly'||H.st=='landed'){
  const tvx=inp.x*215,tvy=inp.y*172/KY,k=(mag>.1?2:1.9)*(C.duct?.86:1),ovx=H.vx,ovy=H.vy;
  if(H.st=='landed'){H.vx=H.vy=0;if(mag>.25&&!G.hold&&!(G.men.some(m=>m.st=='out'))){H.st='fly';H.up=.5;snd(G,'lift')}}
  else{H.vx+=(tvx-H.vx)*Math.min(1,k*dt);H.vy+=(tvy-H.vy)*Math.min(1,k*dt);if(G.bliz>0&&H.up<=0&&hyp(H.x-PAD.x,H.y-PAD.y)>150)H.vx+=95*G.wind*G.bliz*dt;H.x+=H.vx*dt;H.y+=H.vy*dt;
   for(const[p,v]of[['x','vx'],['y','vy']]){if(H[p]<70){H[p]=70;H[v]=0}if(H[p]>WORLD-70){H[p]=WORLD-70;H[v]=0}}}
  const sp=hyp(H.vx,H.vy);H.sp=sp;H.up=Math.max(0,(H.up||0)-dt);
  H.tg=pick(G,430,1.15);if(H.lock>0)H.lock-=dt;if(inp.gun||inp.rk)H.lock=.45;
  if(H.st=='fly'){if(H.lock>0&&H.tg)H.a=toward(H.a,Math.atan2(H.tg.y-H.y,H.tg.x-H.x),4.6*dt);else if(mag>.15)H.a=toward(H.a,Math.atan2(tvy,tvx),4.4*dt)}
  const fwd=((H.vx-ovx)*Math.cos(H.a)+(H.vy-ovy)*Math.sin(H.a))/dt,run=(H.vx*Math.cos(H.a)+H.vy*Math.sin(H.a));H.lean=(H.lean||0)+((fwd*.004+run*.0032)-(H.lean||0))*Math.min(1,6*dt);H.tilt=H.lean>.42?1:H.lean<-.3?2:0;
  // --- landing on the Heron
  const pd=hyp(H.x-PAD.x,H.y-PAD.y);
  if(H.st=='fly'){let want=FLY;if(pd<PAD.r&&mag<.2&&!H.up&&sp<70&&!H.hook){want=PAD.z;H.x+=(PAD.x-H.x)*Math.min(1,2.5*dt);H.y+=(PAD.y-H.y)*Math.min(1,2.5*dt);if(H.z<PAD.z+1.2){H.st='landed';H.z=PAD.z;snd(G,'land');H.unl=.5;H.a0=1}}
   H.z+=clamp(want-H.z,-38*dt,60*dt)}
  if(H.st=='landed'){const r=dt;H.fuel=Math.min(MAX.fuel,H.fuel+34*r);H.arm=Math.min(MAX.arm,H.arm+170*r);H.gun=Math.min(MAX.gun,H.gun+330*r);H.rk=Math.min(MAX.rk,H.rk+9*r);
   H.unl-=dt;if(H.unl<=0){const m=G.men.find(m=>m.st=='aboard');if(m){m.st='out';m.x=H.x-6;m.y=H.y+26;m.z=PAD.z;m.t=0;H.unl=.45}}
   if(!G.over&&G.boss?.dead>3&&G.saved>=G.men.length)G.over='win'}
  else{H.fuel-=dt*(.5+sp*.0011);if(H.fuel<=0){H.fuel=0;down(G)}if(H.fuel<24&&!(G.said.fuelT>G.t)){G.said.fuelT=G.t+40;say(G,'fuel',0)}}
  // --- winch: slow down over somebody and it works by itself
  if(H.st=='fly'&&!H.hook&&sp<95&&mag<.55){
   const full=aboard(G)>=MAX.seats;let b=null,s=1e9;
   for(const m of G.men)if(m.st=='wait'){const d=hyp(m.x-H.x,m.y-H.y);if(d<(m.g?62:100)&&d<s){if(full){if(!(G.said.fullT>G.t)){G.said.fullT=G.t+15;say(G,'full',0)}}else{s=d;b=m}}}
   if(!b)for(const m of G.items){const d=hyp(m.x-H.x,m.y-H.y);if(d<75&&d<s){s=d;b=m}}
   if(b){H.hook=b;b.t=0;if(b.c)say(G,'pick')}}
  const hk=H.hook;
  if(hk){const d=hyp(hk.x-H.x,hk.y-H.y);
   if(hk.z<=(hk.g||0)){H.rope=Math.min(1,H.rope+dt*2.6);if(d>125){H.hook=null}else if(hk.c){const g=Math.min(d,95*dt);if(d>9){hk.x+=(H.x-hk.x)/d*g;hk.y+=(H.y-hk.y)/d*g;hk.a=Math.atan2(H.y-hk.y,H.x-hk.x);hk.run=1}else hk.run=0;if(d<24&&H.rope>=1){hk.z=(hk.g||0)+.1;hk.st='up';hk.run=0;snd(G,'winch')}}
    else if(H.rope>=1){hk.z=.1;snd(G,'winch')}}
   else{hk.x+=(H.x-hk.x)*Math.min(1,6*dt);hk.y+=(H.y-hk.y)*Math.min(1,6*dt);hk.z+=62*dt;if(hk.z>=H.z-14){H.hook=null;if(hk.c){hk.st='aboard';snd(G,'pick');G.ev.push(['note',aboard(G)>=MAX.seats?'Full: fly home to '+C.home:'On board '+aboard(G)+' of '+MAX.seats]);if(aboard(G)>=MAX.seats){G.said.fullT=G.t+15;say(G,'full',0)}}
     else{G.items.splice(G.items.indexOf(hk),1);if(hk.k=='drum'){H.fuel=Math.min(MAX.fuel,H.fuel+50);G.ev.push(['note','Fuel +50'])}else{H.rk=Math.min(MAX.rk,H.rk+12);H.gun=Math.min(MAX.gun,H.gun+450);H.arm=Math.min(MAX.arm,H.arm+120);G.ev.push(['note','Rockets, bullets and repairs'])}snd(G,'item')}}}}
  else H.rope=Math.max(0,H.rope-dt*3);
  // --- guns
  H.gcd-=dt;H.rcd-=dt;
  if(H.st=='fly'&&inp.gun&&H.gcd<=0&&H.gun>=1){H.gcd=.085;H.gun--;G.fired++;const t=H.tg,x=H.x+Math.cos(H.a)*26,y=H.y+Math.sin(H.a)*26,z=H.z-4;let ax=t?t.x:H.x+Math.cos(H.a)*270,ay=t?t.y:H.y+Math.sin(H.a)*270,az=t?(t.z||0)+Math.min(t.h*.5,24):0;
   if(t?.v){const q=hyp(ax-x,ay-y)/680;ax+=Math.cos(t.a)*t.v*q;ay+=Math.sin(t.a)*t.v*q}ax+=rnd(9,-9);ay+=rnd(9,-9);const d=Math.max(20,hyp(ax-x,ay-y)),q=d/680;G.shots.push({x,y,z,vx:(ax-x)/q,vy:(ay-y)/q,vz:(az-z)/q,d:C.n==3?6.2:5.5,t:q+.12});snd(G,'gun')}
  else if(inp.gun&&H.gun<1&&H.gcd<=0){H.gcd=.4;snd(G,'click')}
  if(H.st=='fly'&&inp.rk&&H.rcd<=0){if(H.rk>=1){H.rcd=.42;H.rk--;H.side*=-1;const s=H.side*15;G.rockets.push({x:H.x-Math.sin(H.a)*s,y:H.y+Math.cos(H.a)*s,z:H.z-10,a:H.a,v:170,t:0,tg:H.tg});snd(G,'rocket')}else{H.rcd=.4;snd(G,'click')}}
 }else if(H.st=='dead'){H.out+=dt;H.a+=dt*7;H.x=clamp(H.x+H.vx*dt*.6,70,WORLD-70);H.y=clamp(H.y+H.vy*dt*.6,70,WORLD-70);
  if(!H.boom){H.z-=46*dt;if(H.z<=0){H.boom=1;H.z=0;H.out=0;G.lost++;G.lives--;fx(G,'boomL',H.x,H.y,8);snd(G,'bigboom',H.x,H.y);G.ev.push(['shake',9],C.wet?['shake',1]:['burn','burn1',H.x,H.y]);G.marks.push({s:C.wreck.small,x:H.x,y:H.y,smoke:40,t:0});let i=0;for(const m of G.men)if(m.st=='aboard'){m.st='wait';m.z=m.g=0;const a=i++*1.1+.4;m.x=clamp(H.x+Math.cos(a)*46,90,WORLD-90);m.y=clamp(H.y+Math.sin(a)*46,90,WORLD-90)}if(G.lives>0)say(G,'crash',0)}}
  else if(H.out>3){if(G.lives>0){G.H=newHeli()}else if(!G.over)G.over='lost'}}
 // --- our bullets and rockets, and theirs
 for(let i=G.shots.length;i--;){const b=G.shots[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.t-=dt;let gone=b.t<=0;
  if(b.foe){if(H.st=='fly'&&hyp(b.x-H.x,(b.y-H.y)*.8)<17&&Math.abs(b.z-H.z)<18){hitHeli(G,b.d);gone=1}}
  else{for(const e of G.en)if(hyp(b.x-e.x,b.y-e.y)<e.r+5&&b.z<(e.z||0)+e.h+6&&b.z>(e.z||0)-16){hurt(G,e,b.d);fx(G,'spark',b.x,b.y,b.z);if(Math.random()<.3)snd(G,'clank',b.x,b.y);gone=1;break}
   if(!gone&&b.z<=0){fx(G,'puff',b.x,b.y);gone=1}}
  if(gone)G.shots.splice(i,1)}
 for(let i=G.rockets.length;i--;){const b=G.rockets[i];b.t+=dt;b.v=Math.min(560,b.v+720*dt);let zt=0;const t=b.tg&&G.en.includes(b.tg)?b.tg:null;if(t){b.a=toward(b.a,Math.atan2(t.y-b.y,t.x-b.x),3.6*dt);zt=(t.z||0)+Math.min(16,t.h*.4)}
  const left=t?Math.max(.05,hyp(t.x-b.x,t.y-b.y)/b.v):Math.max(.05,.75-b.t);b.z+=(zt-b.z)*Math.min(1,dt/left);b.x+=Math.cos(b.a)*b.v*dt;b.y+=Math.sin(b.a)*b.v*dt;fx(G,'trail',b.x,b.y,b.z);
  let gone=b.t>1.7||b.z<=1&&!t;for(const e of G.en)if(hyp(b.x-e.x,b.y-e.y)<e.r+6&&b.z<(e.z||0)+e.h+12)gone=1;
  if(gone){G.rockets.splice(i,1);fx(G,'boomM',b.x,b.y,b.z);snd(G,'boom',b.x,b.y);if(!C.wet)G.ev.push(['burn','burn2',b.x,b.y]);for(const e of[...G.en]){const d=hyp(b.x-e.x,b.y-e.y)-e.r;if(d<44)hurt(G,e,85*(1-Math.max(0,d)/70))}}}
 G.lockOn=0;
 for(let i=G.missiles.length;i--;){const b=G.missiles[i];b.life-=dt;b.v=Math.min(b.top,b.v+260*dt);const d=hyp(H.x-b.x,H.y-b.y);if(b.life>.3&&H.st=='fly'){b.a=toward(b.a,Math.atan2(H.y+H.vy*.25-b.y,H.x+H.vx*.25-b.x),b.tr*G.sight*dt);G.lockOn=Math.max(G.lockOn,1-d/700)}
  b.z+=clamp(H.z-b.z,-60*dt,60*dt);b.x+=Math.cos(b.a)*b.v*dt;b.y+=Math.sin(b.a)*b.v*dt;fx(G,'trail',b.x,b.y,b.z);
  if(H.st=='fly'&&d<20&&Math.abs(b.z-H.z)<26){hitHeli(G,140);b.life=0}if(b.life<=0){G.missiles.splice(i,1);fx(G,'boomM',b.x,b.y,b.z);snd(G,'boom',b.x,b.y)}}
 // --- raiders
 const radar=G.en.some(e=>e.k=='radar'),live=H.st=='fly';let dg=0;
 for(const e of [...G.en]){e.cd-=dt;if(e.hit>0)e.hit-=dt;const dx=H.x-e.x,dy=H.y-e.y,d=hyp(dx,dy),aim=Math.atan2(dy,dx);if(live&&d<460&&!STILL.includes(e.k))dg=1;if(e.fall&&(e.fall-=dt)<=0){hurt(G,e,999);continue}
  if(e.k=='gun'||e.k=='deck'){const R=(e.k=='deck'?470:410)*G.sight;if(live&&d<R+60)e.a=toward(e.a,aim,(e.k=='deck'?1.5:1.7)*dt);
   if(live&&d<R&&e.cd<=0&&Math.abs(turn(e.a,aim))<.3){e.n=e.n>0?e.n-1:4;e.cd=e.n?.17:rnd(2.1,1.5);if(e.n){const s=e.n%2?4:-4;enemyShot(G,e,e.x+Math.cos(e.a)*24-Math.sin(e.a)*s,e.y+Math.sin(e.a)*24+Math.cos(e.a)*s,(e.z||0)+12,370,14,24);snd(G,'foegun',e.x,e.y)}}}
  else if(e.k=='sam'){const R=(radar?600:330)*G.sight;if(C.samv){e.ha+=.13*dt;e.x+=Math.cos(e.ha)*C.samv*dt;e.y+=Math.sin(e.ha)*C.samv*dt;if(Math.random()<dt*3)fx(G,'dust',e.x-Math.cos(e.ha)*26,e.y-Math.sin(e.ha)*26,1)}if(live&&d<R+80)e.a=toward(e.a,aim,1.3*dt);if(live&&d<R&&e.cd<=0){e.cd=radar?4.6:7;G.missiles.push({x:e.x,y:e.y,z:14,a:aim+rnd(.5,-.5),v:60,top:radar?345:310,tr:radar?1.75:.95,life:radar?4.4:3.2});snd(G,'missile',e.x,e.y);say(G,'missile')}}
  else if(e.k=='man'||e.k=='tower'){const R=(e.k=='man'?250:330)*G.sight;if(live&&d<R){e.a=aim;if(e.cd<=0){e.cd=rnd(2,1.1);enemyShot(G,e,e.x,e.y,e.k=='man'?13+e.z:62,300,e.k=='man'?5:8,24);snd(G,'rifle',e.x,e.y)}e.v=0}
   else if(e.k=='man'&&!e.fix){e.wt=(e.wt||0)-dt;if(e.wt<0){e.wt=rnd(4,1.5);e.v=e.v?0:26;e.a=Math.atan2(e.home[1]+rnd(60,-60)-e.y,e.home[0]+rnd(60,-60)-e.x)}e.x+=Math.cos(e.a)*(e.v||0)*dt;e.y+=Math.sin(e.a)*(e.v||0)*dt}}
  else if(e.k=='drone'){if(live&&d<440*G.sight)e.awake=1;if(d>700)e.awake=0;e.o=e.o||(Math.random()<.5?1:-1);const q=e.awake&&live?Math.atan2(e.y-H.y,e.x-H.x)+e.o*.9:G.t*.5+e.cd*0+e.ha,c=e.awake&&live?[H.x,H.y,135]:[...e.home,110],tx=c[0]+Math.cos(q)*c[2]-e.x,ty=c[1]+Math.sin(q)*c[2]-e.y,l=hyp(tx,ty)||1,v=Math.min(e.awake?165:80,l*2);e.vx=(e.vx||0)+(tx/l*v-(e.vx||0))*2.2*dt;e.vy=(e.vy||0)+(ty/l*v-(e.vy||0))*2.2*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;e.z=56+Math.sin(G.t*3+e.ha)*4;e.a=toward(e.a,live&&e.awake?aim:Math.atan2(e.vy,e.vx),4*dt);
   if(live&&d<250*G.sight&&e.cd<=0){e.cd=rnd(1.9,1.1);enemyShot(G,e,e.x,e.y,e.z,310,7,22);snd(G,'rifle',e.x,e.y)}}
  else if(e.k=='buggy'||e.k=='walk'){const slow=e.k=='walk',Q=C.buggy||{v:125,idle:62,r:185};if(live&&d<470*G.sight)e.awake=1;if(d>760)e.awake=0;let tx,ty;if(e.awake&&live){e.o=e.o||(Math.random()<.5?1:-1);const q=Math.atan2(e.y-H.y,e.x-H.x)+e.o*.8;tx=H.x+Math.cos(q)*Q.r;ty=H.y+Math.sin(q)*Q.r}else{if(!e.go||hyp(e.go[0]-e.x,e.go[1]-e.y)<30)e.go=[e.home[0]+rnd(230,-230),e.home[1]+rnd(230,-230)];[tx,ty]=e.go}
   let wa=Math.atan2(ty-e.y,tx-e.x);for(const s of G.solid){const sx=e.x-s[0],sy=e.y-s[1],q=hyp(sx,sy);if(q<s[2]+34){const away=Math.atan2(sy,sx);wa=away+(turn(away,wa)>0?1:-1)*(q<s[2]+8?.3:1.2);if(q<s[2]){e.x+=sx/q*60*dt;e.y+=sy/q*60*dt}}}
   e.a=toward(e.a,wa,(slow?1.6:2.6)*dt);const v=slow?(e.awake?56:34):e.awake?Q.v:Q.idle;e.st=(e.st||0)+(e.v||0)*dt;e.v=(e.v||0)+clamp(v-(e.v||0),-90*dt,90*dt);e.x=clamp(e.x+Math.cos(e.a)*e.v*dt,60,WORLD-60);e.y=clamp(e.y+Math.sin(e.a)*e.v*dt,60,WORLD-60);e.ga=aim;if(Math.random()<dt*(slow?1.5:C.wet?13:7))fx(G,'dust',e.x-Math.cos(e.a)*14,e.y-Math.sin(e.a)*14,2);
   if(live&&d<(slow?360:320)*G.sight&&e.cd<=0){e.n=e.n>0?e.n-1:4;e.cd=e.n?.12:rnd(2.8,1.7);if(e.n){enemyShot(G,e,e.x,e.y,slow?26:20,320,slow?11:9,28);snd(G,'foegun',e.x,e.y)}}}}
 // the garage keeps sending more until it, or what it runs on, is gone
 const Sp=C.spawn;if(left(G,'garage')&&left(G,Sp.needs)){G.spawnT-=dt;if(G.spawnT<0){G.spawnT=Sp.every;if(left(G,Sp.k)<Sp.max)G.en.push(unit(Sp.k,Sp.at[0],Sp.at[1],{a:2.4,home:Sp.home}))}}
 // --- our people
 for(const m of G.men){m.t+=dt;if(m.goto&&m.st=='wait'){const d=hyp(m.goto[0]-m.x,m.goto[1]-m.y);if(d<4){m.goto=null;m.run=0}else{m.run=1;m.a=Math.atan2(m.goto[1]-m.y,m.goto[0]-m.x);m.x+=Math.cos(m.a)*50*dt;m.y+=Math.sin(m.a)*50*dt}}
  if(m.st=='wait'&&H.hook!==m&&!m.goto)m.run=0;
  if(m.st=='out'){m.run=1;m.a=2.5;m.x+=Math.cos(m.a)*62*dt;m.y+=Math.sin(m.a)*62*dt;if(m.t>1.25){m.st='home';G.saved++;snd(G,'saved');G.ev.push(['note',G.saved+' of '+G.men.length+' home']);if(!G.men.some(q=>q.st=='aboard'||q.st=='out')){if(G.saved<G.men.length)say(G,'home',0)}}}}
 for(const m of G.marks){m.t+=dt;if(m.smoke>0){m.smoke-=dt;if(Math.random()<dt*(m.smoke>20?5:3))fx(G,'smoke',m.x+rnd(14,-14),m.y+rnd(6,-6),16)}}
 // --- the big one: comes when the camps are done and everybody has been picked up
 const T=tasks(G),D=C.boss,run=D.type=='launch';
 if(!G.boss&&T.camps&&!G.men.some(m=>['wait','up','jail'].includes(m.st))){const B=G.boss={x:(D.from||D.at)[0],y:(D.from||D.at)[1],a:Math.atan2(.967,-1),guns:D.guns.length,dead:0,holes:[],cd:5,left:G.easy&&D.easy||D.time,rise:0};
  const[,,w,h]=typeof ART=='undefined'?[0,0,311,249]:ART.S[D.spr],foot=typeof FOOT=='undefined'?72:FOOT[D.spr];
  const add=(k,px,py,z,hp)=>{const e=unit(k,0,0,{boss:B,dx:px-w/2,dy:(py-h+foot+z*KZ)/KY,z,h:18,a:2.4,cd:rnd(2)});e.x=B.x+e.dx;e.y=B.y+e.dy;if(hp)e.hp=e.max=hp;G.en.push(e)};
  for(const q of D.guns)add('deck',q[0],q[1],D.deck);add('bridge',D.head[0],D.head[1],D.hz||D.deck,D.headhp);say(G,'boss');G.ev.push(['shake',4],['horn'])}
 const B=G.boss;if(B){
  if(!B.dead){dg=1;const d=hyp(H.x-B.x,H.y-B.y);
   if(run){const o=B.left;B.left-=dt;if(o>60&&B.left<=60)say(G,'near');if(o>10&&B.left<=10)say(G,'ten');if(B.left<=0&&!G.over){G.over='base';G.ev.push(['shake',12]);snd(G,'bigboom')}
    if(Math.random()<dt*(B.left<30?16:6))fx(G,'dust',B.x+rnd(60,-60),B.y+rnd(40,-20),20);if(B.left<12&&Math.random()<dt*6)G.ev.push(['shake',3])}
   else{const togo=B.x-D.stop,v=(H.st=='dead'?.4:1)*(G.easy?D.ve:D.v);if(togo>0){B.x-=v*dt;B.y+=.967*v*dt}else if(!G.over)G.over='base';
    if(Math.random()<dt*(C.wet?26:9))fx(G,'dust',B.x+rnd(110,-90),B.y+rnd(90,-20),2);if(Math.random()<dt*6)fx(G,'smoke',B.x-10,B.y-10,120);if(!C.wet)G.ev.push(['tracks',B.x,B.y]);
    if(togo<620)say(G,'near')}
   if(D.launch){B.lt=(B.lt||6)-dt;if(B.lt<0){B.lt=17;if(left(G,D.launch)<3)G.en.push(unit(D.launch,B.x+90,B.y+60,{a:.8,awake:1,home:[B.x-300,B.y+300]}))}}
   if(D.wake&&!B.guns&&!B.woke){B.woke=1;for(const q of[-1,1])G.en.push(unit(D.wake,B.x+q*150,B.y+q*130,{awake:1,home:[B.x-300,B.y+290]}))}
   B.cd-=dt;if(live&&d<620*G.sight&&B.cd<0){B.cd=B.guns?7:4.6;G.missiles.push({x:B.x+20,y:B.y-60,z:80,a:rnd(TAU),v:40,top:300,tr:1.2,life:4});snd(G,'missile',B.x,B.y)}}
  else{const o=B.dead;B.dead+=dt;if(B.dead<3){if(Math.floor(o*6)!=Math.floor(B.dead*6)){fx(G,Math.random()<.4?'boomL':'boomM',B.x+rnd(110,-110),B.y+rnd(50,-70),rnd(run?140:70));snd(G,'boom',B.x,B.y);G.ev.push(['shake',5])}}
   else if(o<3){fx(G,'boomL',B.x-40,B.y,30);fx(G,'boomL',B.x+50,B.y-20,20);fx(G,'boomL',B.x,B.y+20,run?90:10);snd(G,'bigboom',B.x,B.y);G.ev.push(['shake',12]);if(!C.wet)G.ev.push(['burn','burn1',B.x,B.y],['burn','burn1',B.x+60,B.y-40]);if(C.wet)for(const q of[-90,-20,60,110])G.marks.push({s:'w_scrap',x:B.x+q,y:B.y-q*.5+20,smoke:q==60?999:20,t:0});else G.marks.push({s:run?'boss3X':'rubble',x:B.x,y:B.y,smoke:999,t:0});for(const e of[...G.en])if(e.k=='deck'&&e.boss)G.en.splice(G.en.indexOf(e),1);say(G,'last')}}
  for(const e of G.en)if(e.boss){e.x=B.x+e.dx;e.y=B.y+e.dy}}
 G.danger+=((dg||G.missiles.length?1:0)-G.danger)*Math.min(1,dt*(dg?2.5:.35));
}
// lightning, blizzards and dust devils
function weather(G,dt){const H=G.H,up=H.st=='fly';G.muddle=C.confuse&&!left(G,'radar')?1.9:1;G.sight=1;
 if(C.weather=='storm'){G.bt-=dt;if(G.bt<0&&up){G.bt=rnd(G.easy?13:9,G.easy?8:5);const x=clamp(H.x+H.vx*1.1+rnd(70,-70),90,WORLD-90),y=clamp(H.y+H.vy*1.1+rnd(70,-70),90,WORLD-90);if(hyp(x-PAD.x,y-PAD.y)>330){G.bolts.push({x,y,t:-1.7});G.ev.push(['snd','crackle'])}}
  for(let i=G.bolts.length;i--;){const b=G.bolts[i],o=b.t;b.t+=dt;if(o<0&&b.t>=0){G.ev.push(['bolt',b.x,b.y]);snd(G,'thunder');fx(G,'boomS',b.x,b.y,4);if(up&&hyp(b.x-H.x,b.y-H.y)<72)hitHeli(G,95);for(const e of[...G.en])if(!e.boss&&hyp(b.x-e.x,b.y-e.y)<70)hurt(G,e,130)}if(b.t>.35)G.bolts.splice(i,1)}}
 if(C.weather=='blizzard'){const p=(G.t+8)%50,o=G.bliz;G.bliz=clamp(Math.min((p-31)/2.5,(50-p)/2.5),0,1);if(!o&&G.bliz){G.wind=Math.random()<.5?1:-1;say(G,'storm');G.ev.push(['snd','wind'])}G.sight=1-G.bliz*.55}
 for(const d of G.dev){if(Math.random()<dt*.5)d.a+=rnd(1,-1);d.x+=Math.cos(d.a)*46*dt;d.y+=Math.sin(d.a)*46*dt;if(d.x<150||d.x>WORLD-150||d.y<150||d.y>WORLD-150||hyp(d.x-PAD.x,d.y-PAD.y)<420)d.a=Math.atan2(WORLD/2-d.y,WORLD/2-d.x)+rnd(.5,-.5);
  if(Math.random()<dt*14)fx(G,'dust',d.x+rnd(24,-24),d.y+rnd(24,-24),2);const q=hyp(d.x-H.x,d.y-H.y);if(up&&q<170&&hyp(H.x-PAD.x,H.y-PAD.y)>200){const f=(1-q/170)*330*dt,a=Math.atan2(d.y-H.y,d.x-H.x)+.9;H.vx+=Math.cos(a)*f;H.vy+=Math.sin(a)*f;if(q<62){H.a+=5*dt;d.hit=(d.hit||0)-dt;if(d.hit<=0){d.hit=.3;hitHeli(G,13)}say(G,'devil')}}}
}
// what to do next, for the line at the top and the arrows at the edge of the screen
function goals(G){const H=G.H,n=(l)=>l.sort((a,b)=>hyp(a.x-H.x,a.y-H.y)-hyp(b.x-H.x,b.y-H.y))[0],o=[];
 const w=n(G.men.filter(m=>m.st=='wait')),job=C.jobs.find(j=>left(G,j[0])),near=job&&n(G.en.filter(e=>e.k==job[0])),ab=aboard(G),B=G.boss,D=C.boss,home='land on '+C.home;let text='',at=0;
 if(B&&!B.dead){at=C.jobs.length+2;o.push({x:B.x,y:B.y,c:'goal'});const t=Math.max(0,Math.ceil(B.left||0)),clock=D.type?`Launch in ${t/60|0}:${String(t%60).padStart(2,'0')}. `:'';text=clock+(B.guns?(D.type?'Destroy the ':'Stop '+D.name+': destroy its ')+(B.guns>1?B.guns+' guns':'last gun'):'Hit '+D.weak+'!')}
 else if(ab>=MAX.seats||B&&B.dead&&!w){text=ab?'Fly home and '+home:'L'+home.slice(1);o.push({...PAD,c:'home'})}
 else if(near){at=C.jobs.indexOf(job)+1;text=job[1]>1&&left(G,job[0])==1?job[4]:job[3];o.push({x:near.x,y:near.y,c:'goal'})}
 else if(w){at=C.jobs.length+1;text='Pick up everyone left '+C.place}else if(ab){text='Fly home and '+home;o.push({...PAD,c:'home'})}
 if(w&&ab<MAX.seats&&!(B&&!B.dead))o.push({x:w.x,y:w.y,z:20+(w.g||0),c:'man'});
 if((H.fuel<30||H.arm<170)&&!o.some(q=>q.c=='home')){o.push({...PAD,c:'home'});const f=H.fuel<30&&n(G.items.filter(i=>i.k=='drum'));if(f)o.push({x:f.x,y:f.y,c:'fuel'})}
 return{text,o,at,near}}
// the whole mission as numbered steps: the same numbers are on both maps, on the pause card and beside the line at the top
function steps(G){const L=C.jobs.map(([k,of,text])=>({k,of,text,got:of-left(G,k)})),t=tasks(G);L.push({k:'men',of:G.men.length,got:t.saved,text:'Bring everyone home'});if(G.boss)L.push({k:'boss',of:1,got:+t.boss,text:'Stop '+C.boss.name});return L}
