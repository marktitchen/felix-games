// The rules of the game, with no drawing in it. main.js reads the state S and the list of things that just happened, S.ev.
const hash=(x,y=0)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},clamp=(v,a,b)=>v<a?a:v>b?b:v;
const noise1=(x,s)=>{const i=Math.floor(x);let u=x-i;u=u*u*(3-2*u);return hash(i,s)*(1-u)+hash(i+1,s)*u};
const KIND={ // hits to sink, points, half width, half height
 patrol:{hp:5,pt:300,w:38,h:9},ship:{hp:30,pt:1000,w:84,h:12},freight:{hp:24,pt:800,w:72,h:11},plane:{hp:3,pt:400,w:24,h:8},mini:{hp:4,pt:200,w:20,h:10},manta:{hp:1,pt:100,w:18,h:7},hunter:{hp:14,pt:700,w:36,h:9},
 buoy:{hp:3,pt:300,w:11,h:9},mine:{hp:2,pt:50,w:8,h:8},crab:{hp:6,pt:250,w:18,h:11},jelly:{hp:4,pt:200,w:10,h:13},turret:{hp:7,pt:300,w:13,h:9},cturret:{hp:7,pt:300,w:13,h:9},berg:{hp:3,pt:50,w:8,h:16},
 dread:{hp:150,pt:20000,w:130,h:14,boss:1,n:'ORDINATE'},eel:{hp:85,pt:20000,w:17,h:15,boss:1,n:'LONG EEL'},drill:{hp:150,pt:25000,w:56,h:22,boss:1,n:'ICE DRILL'},kraken:{hp:150,pt:50000,w:34,h:38,boss:1,n:'KRAKEN'},claw:{hp:16,pt:2000,w:15,h:15}};
const LEVEL=[{n:'EASY',hull:8,fire:.6,shot:.78,cont:9},{n:'NORMAL',hull:8,fire:1,shot:1,cont:5},{n:'HARD',hull:5,fire:1.5,shot:1.2,cont:3}];
function floorY(st,x){const s=st*17+3;let y=266-noise1(x*.013,s)*28-noise1(x*.045,s+5)*9;for(const[cx,w,h]of STAGES[st].hump||[]){const u=Math.abs(x-cx)/w;if(u<1)y-=h*(.5+.5*Math.cos(u*Math.PI))}return y}
function roofY(st,x){const L=STAGES[st];if(!L.ceil)return-99;const s=st*13+40;const open=x<150?1:0;return(L.w==3?26:60)+noise1(x*.016,s)*34+noise1(x*.06,s+3)*12-open*20}
let S=null;
function newGame(stage,level,keep={}){const L=STAGES[stage],D=LEVEL[level];S={stage,level,t:0,ev:[],cam:0,camy:20,vw:keep.vw||384,vh:keep.vh||216,x:-60,y:150,vx:0,vy:0,f:1,turn:0,hull:D.hull,max:D.hull,inv:2.5,dead:0,over:0,win:0,
 lives:keep.lives??3,score:keep.score||0,bombs:keep.bombs??2,wpn:keep.wpn||'T',pow:keep.pow||1,cool:0,mcool:0,bcool:0,chain:0,ct:0,best:0,foes:[],shots:[],bul:[],kegs:[],caps:[],next:0,lock:null,wave:[],locked:0,check:keep.check||0,kills:0,total:0,hits:0,boss:null,go:0,sh:0,hush:0,hid:false,hidT:0,charge:0,br:null,strike:0,echo:null,pings:[],pcd:0,tx:0,ty:150,strikes:0,big:0,slips:0,nextLife:keep.nextLife||100000,seed:stage*99+7};
 if(S.check){S.cam=S.check;S.x=S.check+40;S.next=L.ev.findIndex(e=>e[0]>=S.check+S.vw+10);if(S.next<0)S.next=L.ev.length}return S}
const rnd=(a=0,b=1)=>{S.seed=(S.seed*16807+11)%2147483647;return a+(b-a)*S.seed/2147483647};
const E=(k,o)=>S.ev.push({k,...o});
const FIXED=k=>k=='turret'||k=='cturret'; // bolted down, so one beyond the edge can't be waited for
const PLAIN=k=>k!='berg'&&k!='mine'&&k!='claw'&&k!='buoy';
const PINGS={ship:4.4,hunter:5.2,buoy:3.2,dread:5,kraken:6,drill:6}; // who listens with sonar, and how often
function spawn(k,x,y,o={}){
 if(k=='wing'){const g={n:5,got:0,x:0,y:0};for(let i=0;i<5;i++)spawn('manta',x+i*26,y,{g,i,y0:y});return}
 const K=KIND[k],e={k,x,y:y??150,hp:K.hp,t:o.i?-o.i*.0:rnd(0,1),f:-1,fire:rnd(.6,1.8),hit:0,vx:0,vy:0,...o};
 if(k=='patrol'||k=='ship'||k=='freight'||k=='dread'||k=='buoy')e.y=SEA;if(k=='plane')e.y=34;if(k=='crab'||k=='turret')e.y=floorY(S.stage,x)-(k=='crab'?14:7);if(k=='cturret'||k=='berg')e.y=roofY(S.stage,x)+(k=='berg'?14:7);e.y0=e.y;
 if(k=='eel'){e.path=Array.from({length:240},()=>[x,170]);e.a=Math.PI;e.y=170}if(k=='kraken'){e.y=150}if(PLAIN(k)&&!K.boss)S.total++;S.foes.push(e);return e}
const bullet=(x,y,a,v,o={})=>{v*=LEVEL[S.level].shot;S.bul.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,r:3,...o})};
const aim=(x,y)=>Math.atan2(S.ty-y,S.tx-x); // at you, or at the last place they heard you
function boom(x,y,s,blast=0){E('boom',{x,y,s});if(blast&&!S.dead&&Math.hypot(Math.max(0,Math.abs(S.x-x)-22),S.y-y)<blast)hurt()}
function hurt(){if(S.inv>0||S.dead||S.win)return;S.hull--;S.hits++;S.inv=1.4;S.chain=0;heard(1);E('hurt',{x:S.x,y:S.y});if(S.hull<=0){S.dead=.01;S.lives--;E('boom',{x:S.x,y:S.y,s:3});E('die',{})}}
function points(n){S.score+=n;if(S.score>=S.nextLife){S.nextLife+=150000;S.lives++;E('life',{})}}
function drop(x,y,c){const pool=c||(rnd()<.30?'P':rnd()<.40?'S':rnd()<.55?'H':rnd()<.72?'+':'B');S.caps.push({x,y:Math.max(y,SEA+18),c:!c&&pool==S.wpn&&rnd()<.5?'T':pool,t:0})}
function kill(e){if(e.gone)return;const K=KIND[e.k];e.gone=1;S.chain++;S.ct=2.5;S.best=Math.max(S.best,S.chain);const m=Math.min(8,1+(S.chain/5|0)),p=K.pt*m;points(p);if(PLAIN(e.k)&&!K.boss)S.kills++;E('pts',{x:e.x,y:e.y-8,n:p});
 if(K.boss){S.boss=e;e.gone=0;e.die=.01;S.bul.length=0;S.kegs.length=0;for(const q of S.foes)if(q!=e){q.gone=1;boom(q.x,q.y,1)}E('bossdead',{});return}
 boom(e.x,e.y+(e.k=='ship'||e.k=='freight'?-6:0),K.w>60?3:K.hp>5?2:1);if(e.g){e.g.got++;if(e.g.got==e.g.n){points(1000);drop(e.x,e.y);E('wing',{x:e.x,y:e.y})}}
 if(e.k=='freight')drop(e.x,SEA+20,S.hull<S.max?'+':'P');else if(e.k=='hunter'||e.k=='ship')rnd()<.6&&drop(e.x,e.y);if(e.k=='mine')boom(e.x,e.y,1,20);if(S.level==2&&e.k=='jelly')for(let i=0;i<6;i++)bullet(e.x,e.y,i*1.047,55)}
function hit(e,d,x,y){if(e.gone||e.die)return;if(e.k=='kraken'&&!e.open){E('clink',{x,y});return}e.hp-=d*(e.k=='dread'?(e.stun>0?2.2:.6):e.k=='eel'||e.k=='drill'?(e.stun>0?2.3:.65):1);e.hit=.07;E('hit',{x,y});if(e.hp<=0)kill(e)}
function bomb(){if(S.bombs<=0||S.bcool>0||S.dead||S.win)return;S.bombs--;S.bcool=1.2;S.inv=Math.max(S.inv,1.2);S.bul.length=0;S.kegs.length=0;E('bomb',{x:S.x,y:S.y});for(const e of[...S.foes])if(e.x>S.cam-30&&e.x<S.cam+S.vw+40)hit(e,KIND[e.k].boss?18:14,e.x,e.y)}
function fire(){const f=S.f,x=S.x+f*46,y=S.y+2,q=(dy,a,o={})=>S.shots.push({x,y:y+dy,vx:Math.cos(a)*330*f,vy:Math.sin(a)*330,t:0,...o,d:(o.d||1)*(S.strike>0?1.8:1),gold:S.strike>0});if(S.hid){q(0,0,{d:4+12*S.charge,h:1,big:1});S.cool=.34;S.charge=0;E('silent',{});return}if(S.shots.filter(s=>!s.m).length>16)return;
 if(S.wpn=='T'){S.cool=.17;if(S.pow==1)q(0,0,{d:1.35});else if(S.pow==2){q(-4,0,{d:1});q(5,0,{d:1})}else{q(-8,0,{d:1});q(1,0,{d:1});q(10,0,{d:1})}}
 else if(S.wpn=='S'){S.cool=.2;const n=S.pow+2;for(let i=0;i<n;i++)q(0,(i-(n-1)/2)*.17,{d:.85})}
 else{S.cool=.24;for(let i=0;i<S.pow;i++)q((i-(S.pow-1)/2)*8,(i-(S.pow-1)/2)*.35,{h:1,d:1.25})}E('fire',{})}
const TURN=.16; // seconds to swing round
// ---------- hiding and striking. Below the cold layer, with the guns quiet, nobody can hear you.
const LAYER=190,QUIET=48; // depth of the cold layer; how fast you may drift while a sonar ring goes over
function heard(t=.7){if(S.hid){S.echo=null;E('heard',{x:S.x,y:S.y});for(const e of S.foes)e.fire=Math.max(e.fire,.35)}S.hid=false;S.hidT=0;S.hush=-t;S.charge=0}
function ping(x,y,mx=460){if(S.pcd>0)return false;S.pcd=1;S.pings.push({x,y,r:6,mx});E('ping',{});return true}
function quiet(d,inp){const v=Math.hypot(S.vx,S.vy);S.strike-=d;S.pcd-=d;S.deep=S.y>LAYER;
 for(const p of S.pings){const was=p.r,q=Math.hypot(p.x-S.x,p.y-S.y);p.r+=165*d;if(p.r>p.mx)p.gone=1;if(was<q&&p.r>=q&&S.hid){if(v>QUIET)heard(1);else{S.slips++;points(200);S.charge=Math.min(1,S.charge+.25);E('slip',{x:S.x,y:S.y-26})}}}S.pings=S.pings.filter(p=>!p.gone);
 if(S.dead||S.win||S.br){S.hid=false;S.charge=0;S.hush=Math.min(S.hush,0)}
 else if(!S.deep||inp.fire||inp.mis||S.cool>0||S.mcool>0){if(S.hid){S.hid=false;S.hidT=0}S.hush=Math.min(0,S.hush+d);S.charge=0}
 else{S.hush=Math.min(1,S.hush+d*2.4);if(S.hush>=1&&!S.hid){S.hid=true;S.hidT=0;S.echo={x:S.x,y:S.y,f:S.f};E('hide',{})}if(S.hid){S.hidT+=d;const c=S.charge;S.charge=Math.min(1,c+d*.62);if(c<1&&S.charge>=1)E('ready',{});if(inp.y<-.55&&S.charge>=.35){S.br={t:0,pw:S.charge,n:0,seen:[],air:0};S.hid=false;S.charge=0;S.f=Math.abs(inp.x)>.25?Math.sign(inp.x):S.f;S.turn=0;E('launch',{x:S.x,y:S.y})}}}
 if(S.hid&&S.echo){S.tx=S.echo.x;S.ty=S.echo.y}else{S.tx=S.x;S.ty=S.y;S.echo=null}}
/** The strike: straight up through whatever is above, and out of the water. Under a roof it brings the roof down instead. */
function breach(d,inp){const b=S.br,top=STAGES[S.stage].ceil?Math.max(SEA+22,roofY(S.stage,S.x)+30):null;b.t+=d;S.inv=Math.max(S.inv,.12);S.vx+=(clamp(inp.x,-1,1)*150-S.vx)*Math.min(1,d*9);
 if(!b.air){S.vy=-(350+110*b.pw);if(top==null&&S.y<SEA+4){b.air=1;S.vy=-(265+55*b.pw);E('breach',{x:S.x,y:SEA})}}else S.vy+=920*d;S.x+=S.vx*d;S.y+=S.vy*d;
 S.bul=S.bul.filter(q=>Math.hypot(q.x-S.x,q.y-S.y)>40);S.kegs=S.kegs.filter(q=>Math.hypot(q.x-S.x,q.y-S.y)>40);
 for(const e of S.foes){if(e.gone||e.die||e.k=='berg'||b.seen.includes(e))continue;const K=KIND[e.k];if(Math.abs(e.x-S.x)>K.w*.9+24||Math.abs(e.y-S.y)>K.h+18)continue;b.seen.push(e);
  if(e.k!='mine'){b.n++;S.strikes++;S.big=Math.max(S.big,b.n);const p=500*b.n;points(p);E('ram',{x:e.x,y:e.y,n:b.n,p})}
  if(K.boss){if(e.k=='kraken'&&!e.open){e.look=3;E('clink',{x:S.x,y:S.y})}else{if(e.k!='kraken')e.stun=Math.max(e.stun||0,4);hit(e,(e.k=='kraken'?20:11)+(e.k=='kraken'?14:5)*b.pw,S.x,S.y)}}else hit(e,60,e.x,e.y)}
 const land=b.air&&S.vy>0&&S.y>SEA+26,roof=top!=null&&S.y<=top;if(!land&&!roof)return;
 if(roof){S.y=top;E('quake',{x:S.x,y:top-26});for(const e of[...S.foes]){if(e.k=='berg'&&!e.fall&&Math.abs(e.x-S.x)<260)e.fall=.2;else if(!KIND[e.k].boss&&Math.hypot(e.x-S.x,e.y-S.y)<130)hit(e,7,e.x,e.y)}for(const q of[-150,-86,86,150]){const e=spawn('berg',S.x+q+rnd(-14,14),0);e.fall=.12+rnd(0,.25);e.mine=1}}
 else{E('splash',{x:S.x,y:SEA});for(const e of[...S.foes])if(!KIND[e.k].boss&&Math.abs(e.x-S.x)<100+KIND[e.k].w&&e.y<SEA+40&&!b.seen.includes(e))hit(e,8,e.x,e.y)}
 S.bul=S.bul.filter(q=>Math.hypot(q.x-S.x,q.y-S.y)>120);S.br=null;S.vy=roof?70:120;S.strike=3;S.inv=Math.max(S.inv,.9);S.hush=-.5}
function step(d,inp){const L=STAGES[S.stage],D=LEVEL[S.level];S.t+=d;S.inv-=d;S.cool-=d;S.mcool-=d;S.bcool-=d;if((S.ct-=d)<0&&S.chain){S.chain=0}
 if(S.dead){S.dead+=d;if(S.dead>2.2){if(S.lives<=0)S.over=1;else{S.dead=0;S.hull=S.max;S.inv=3;S.pow=Math.max(1,S.pow-1);S.bombs=Math.max(S.bombs,2);S.x=S.cam+50;S.y=150;S.vx=S.vy=0;E('back',{})}}}
 else if(S.br){breach(d,inp);S.turn=0;S.x=clamp(S.x,S.cam+40,S.cam+S.vw-56);if(inp.bomb)bomb()}
 else{let{x,y}=inp;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}const v=158,q=Math.min(1,d*26);S.vx+=(x*v-S.vx)*q;S.vy+=(y*v*.86-S.vy)*q;S.x+=S.vx*d;S.y+=S.vy*d;if(S.hid&&y>-.55)S.y=Math.max(S.y,LAYER+4); // the layer holds you under until you push hard
  if(!inp.fire&&Math.abs(x)>.25&&Math.sign(x)!=S.f&&S.turn<=0){S.f=Math.sign(x);S.turn=TURN}S.turn-=d;
  S.x=clamp(S.x,S.t<1.500&&!S.win?S.cam-60:S.cam+40,S.win?9e9:S.cam+S.vw-56);S.y=clamp(S.y,Math.max(SEA+22,roofY(S.stage,S.x)+30),Math.min(floorY(S.stage,S.x-24),floorY(S.stage,S.x+24))-16);if(S.t<1.4&&S.x<S.cam+90)S.x+=90*d;
  if(inp.fire&&S.cool<=0&&S.turn<=0&&!S.win)fire();if(inp.mis&&S.mcool<=0&&!S.win){S.mcool=.32;S.shots.push({x:S.x+S.f*6,y:S.y-18,vx:S.vx*.3,vy:-120,d:2.5,t:0,m:1});E('mis',{})}if(inp.bomb)bomb()}
 quiet(d,inp);
 // the screen follows you, and holds still for a wave or a boss
 if(!S.win){const want=S.x-S.vw*(S.f>0?.34:.52),end=L.len-S.vw,lo=S.lock?S.lock:S.check,hi=S.lock?S.lock:end;S.cam+=clamp((clamp(want,lo,Math.max(lo,hi))-S.cam)*Math.min(1,d*4.5),-230*d,230*d);if(Math.abs(clamp(want,lo,Math.max(lo,hi))-S.cam)<.5)S.cam=clamp(want,lo,Math.max(lo,hi))}
 const wy=clamp(S.y-S.vh*.52,0,Math.max(0,Math.min(62,WORLD-S.vh)));S.camy=S.vh>WORLD?-(S.vh-WORLD)*.5:S.camy+(wy-S.camy)*Math.min(1,d*(S.br?8:4));
 const edge=S.cam+S.vw;
 while(!S.lock&&S.next<L.ev.length&&L.ev[S.next][0]<edge+20){const[x,k,y,o]=L.ev[S.next++];if(k=='lock'){S.lock=S.cam;S.locked=S.t;S.wave=o.wave.map(w=>[...w]);E('lock',{})}else spawn(k,Math.max(x,edge+KIND[k=='wing'?'manta':k].w+2),y,o)}
 if(S.lock&&!S.boss){while(S.wave.length&&S.wave[0][0]<S.t-S.locked){const w=S.wave.shift();spawn(w[1],edge+(KIND[w[1]]?.w||20)+6,w[2])}if(!S.wave.length&&!S.foes.some(e=>PLAIN(e.k)&&e.x>S.cam+4&&e.x<edge+(FIXED(e.k)?-14:90))){S.check=S.cam;S.lock=null;S.go=3;E('go',{})}}S.go-=d;
 if(!S.boss&&!S.win&&S.cam>=L.len-S.vw-2&&S.next>=L.ev.length){if(L.boss){if(!S.warn){S.warn=.01;S.lock=S.cam;S.check=Math.max(1,S.cam-60);E('warn',{})}else if((S.warn+=d)>3.2&&!S.dead){for(const e of S.foes)if(!KIND[e.k].boss){e.gone=1}const k=L.boss;S.boss=spawn(k,edge+(k=='dread'?160:k=='kraken'?70:90),160);S.boss.full=S.boss.hp;if(k=='kraken')for(let i=0;i<4;i++)spawn('claw',edge+60,150,{own:S.boss,i})}}
  else if(!S.foes.some(e=>PLAIN(e.k)&&e.x>S.cam+4&&e.x<edge+(FIXED(e.k)?-14:60)))win()}
 if(S.win){S.win+=d;S.f=1;S.vx+=(240-S.vx)*d*1.500;S.x+=S.vx*d*(S.dead?0:1)}
 foes(d,D,edge);
 // your shots
 for(const s of S.shots){s.t+=d;if(s.m){s.vy=Math.max(-330,s.vy-700*d)}else if(s.h){let b=null,bd=s.big?330:170;for(const e of S.foes){const q=Math.hypot(e.x-s.x,e.y-s.y);if(!e.gone&&!e.die&&q<bd&&e.y>SEA-20&&!(e.k=='kraken'&&!e.open)){bd=q;b=e}}if(b){const a=Math.atan2(b.y-s.y,b.x-s.x),c=Math.atan2(s.vy,s.vx);let k=((a-c+9.42478)%6.28319)-3.14159;const n=c+clamp(k,-7*d,7*d);s.vx=Math.cos(n)*300;s.vy=Math.sin(n)*300}}
  s.x+=s.vx*d;s.y+=s.vy*d;if(!s.m&&s.y<SEA+4)s.gone=1;if(s.x<S.cam-20||s.x>edge+20||s.y<-30)s.gone=1;if(s.y>floorY(S.stage,s.x)||s.y<roofY(S.stage,s.x)){s.gone=1;E('clink',{x:s.x,y:s.y})}
  for(const e of S.foes){if(s.gone)break;if(e.gone||e.die)continue;const K=KIND[e.k],top=e.k=='ship'||e.k=='freight'||e.k=='patrol'?16:e.k=='dread'?34:0;if(Math.abs(s.x-e.x)<K.w+3&&s.y<e.y+K.h+3&&s.y>e.y-K.h-3-top){if(s.big&&PLAIN(e.k)&&!K.boss&&e.hp<=s.d&&(s.n=(s.n||0)+1)<3){}else s.gone=1;hit(e,s.d,s.x,s.y)}else if(e.k=='eel')for(let i=1;i<13;i++){const q=e.path[i*15];if(q&&Math.hypot(q[0]-s.x,q[1]-s.y)<13){s.gone=1;hit(e,s.d*.25,s.x,s.y);break}}}
  if(!s.gone)for(const k of S.kegs)if(Math.abs(k.x-s.x)<8&&Math.abs(k.y-s.y)<9){s.gone=k.gone=1;points(20);boom(k.x,k.y,1);break}
  if(!s.gone)for(const k of S.bul)if(k.hp&&Math.abs(k.x-s.x)<9&&Math.abs(k.y-s.y)<8){s.gone=k.gone=1;points(50);boom(k.x,k.y,0);break}}
 // theirs
 for(const b of S.bul){b.t+=d;if(b.g)b.vy+=b.g*d;if(b.home&&b.t<3){const a=aim(b.x,b.y),c=Math.atan2(b.vy,b.vx),v=Math.hypot(b.vx,b.vy);let k=((a-c+9.42478)%6.28319)-3.14159;const n=c+clamp(k,-1.5*d,1.5*d);b.vx=Math.cos(n)*v;b.vy=Math.sin(n)*v}b.x+=b.vx*d;b.y+=b.vy*d;
  if(b.x<S.cam-30||b.x>edge+60||b.y<-20||b.t>9||b.y>floorY(S.stage,b.x)||(b.t>.4&&b.y<roofY(S.stage,b.x)))b.gone=1;if(!S.dead&&Math.abs(b.x-S.x)<30+b.r&&Math.abs(b.y-S.y-3)<6+b.r&&S.inv<=0){b.gone=1;boom(b.x,b.y,0);hurt()}}
 for(const k of S.kegs){k.t+=d;k.vy=Math.min(k.v||46,k.vy+90*d);k.y+=k.vy*d*(k.y<SEA?2.4:1);k.x+=Math.sin(k.t*3)*4*d;if(!S.dead&&Math.abs(k.x-S.x)<34&&Math.abs(k.y-S.y)<14||k.y>Math.min(k.to,floorY(S.stage,k.x)-4)){k.gone=1;boom(k.x,k.y,2,26)}}
 for(const c of S.caps){c.t+=d;c.x-=12*d;c.y=clamp(c.y+Math.sin(c.t*3)*10*d,SEA+18,floorY(S.stage,c.x)-14);if(c.t>14||c.x<S.cam-20)c.gone=1;if(!S.dead&&Math.abs(c.x-S.x)<48&&Math.abs(c.y-S.y)<20){c.gone=1;take(c.c,c)}}
 for(const k of['foes','shots','bul','kegs','caps'])S[k]=S[k].filter(o=>!o.gone)}
function take(c,at){points(500);if(c=='P')S.pow=Math.min(3,S.pow+1);else if(c=='+')S.hull=Math.min(S.max,S.hull+3);else if(c=='B')S.bombs=Math.min(5,S.bombs+1);else if(S.wpn==c)S.pow=Math.min(3,S.pow+1);else S.wpn=c;E('cap',{c,x:at.x,y:at.y})}
function win(){S.win=.01;S.br=null;S.lock=null;S.pings.length=0;S.bul.length=S.kegs.length=0;E('win',{})}
const keg=(x,y,to,v)=>S.kegs.push({x,y,vy:10,t:0,to:to??clamp(S.ty+rnd(-34,34),112,250),v});
function foes(d,D,edge){for(const e of S.foes){if(e.gone)continue;const K=KIND[e.k],on=e.x<edge+K.w&&e.x>S.cam-K.w,near=Math.abs(e.x-S.tx),blind=S.hid&&S.hidT>1.2;e.t+=d;e.hit-=d;if(e.stun>0)e.stun-=d;if(on&&!blind)e.fire-=d*D.fire;e.lost=blind;if(PINGS[e.k]&&on&&!e.die&&!S.warn==!K.boss){e.pg=(e.pg??1.6)-d;if(e.pg<0)e.pg=ping(e.x,Math.max(e.y,SEA+8))?PINGS[e.k]:.3}const shoot=e.fire<0&&!S.dead&&!S.win&&!e.die,re=v=>{e.fire=v*rnd(.85,1.15)};
 if(e.die){e.die+=d;if(Math.floor(e.die*9)!=Math.floor((e.die-d)*9))boom(e.x+rnd(-K.w,K.w)*.9,e.y+rnd(-K.h,K.h)*(e.k=='dread'?1.5:1),1+(rnd()<.4));e.y+=e.k=='dread'?d*9:0;if(e.die>3.2){e.gone=1;boom(e.x,e.y,3);boom(e.x-40,e.y,3);boom(e.x+40,e.y,3);E('big',{});win()}continue}
 switch(e.k){
 case'patrol':e.x-=26*d;if(shoot&&near<150){keg(e.x+14,SEA+4);re(1.5)}break;
 case'ship':if(e.x>S.cam+S.vw*.68)e.x-=30*d;else e.x-=(S.lock?0:9)*d;if(shoot){if(e.n=((e.n||0)+1)%3)for(const q of[-1,0,1])keg(e.x+q*44,SEA+6,rnd(120,230));else for(const q of[-.3,0,.3])bullet(e.x-56,SEA+8,aim(e.x-56,SEA+8)+q,82);re(2.4)}break;
 case'freight':e.x-=16*d;break;
 case'buoy':break;
 case'plane':e.x-=92*d;if(shoot){if(S.stage>1&&!e.b&&e.x<S.cam+S.vw*.7){e.b=1;spawn('buoy',e.x,SEA);E('drop',{})}else keg(e.x,e.y+8);re(.55)}break;
 case'mini':e.vx+=((e.x>S.cam+S.vw*.62?-60:-22)-e.vx)*d*3;e.x+=e.vx*d;e.y+=(clamp(Math.min(S.ty,176)-e.y,-26,26)+Math.sin(e.t*2.500)*16)*d;if(shoot&&e.x>S.tx+50){bullet(e.x-24,e.y+3,Math.PI,125,{tor:1,hp:1,r:4});E('efire',{x:e.x});re(1.9)}break;
 case'manta':e.x-=112*d;e.y=e.y0+Math.sin((e.x-e.i*8)*.022)*34;if(e.x<S.cam-60)e.gone=1;break;
 case'hunter':{const tx=S.cam+S.vw*(.70+.12*Math.sin(e.t*.7)),ty=clamp(S.ty+Math.sin(e.t*.9+e.y0)*46,SEA+34,S.hid?212:180);e.vx+=(clamp((tx-e.x)*1.200,-70,70)-e.vx)*d*2;e.vy+=(clamp((ty-e.y)*.9,-32,32)-e.vy)*d*2;e.x+=e.vx*d;e.y+=e.vy*d;if(shoot){e.n=(e.n||0)+1;if(e.n%3)for(const q of[-.24,0,.24])bullet(e.x-34,e.y,Math.PI+q,92);else bullet(e.x-34,e.y,Math.PI,74,{tor:1,home:1,hp:1,r:4});E('efire',{x:e.x});re(1.700)}break}
 case'mine':e.y=e.y0+Math.sin(e.t*1.500)*5;e.arm=Math.abs(e.x-S.x)<74&&Math.abs(e.y-S.y)<54;break;
 case'crab':e.x+=((e.f=Math.sign(S.tx-e.x)||1)*(near>40&&!blind?20:0))*d;e.y=floorY(S.stage,e.x)-14;if(shoot){bullet(e.x,e.y-14,clamp(aim(e.x,e.y),-2.700,-.44),86);re(1.500)}break;
 case'jelly':e.y=clamp(e.y+Math.sin(e.t*2.200)*28*d+(Math.min(S.ty,180)-e.y)*.16*d,SEA+26,222);e.x-=12*d;if(shoot){for(let i=0;i<6;i++)bullet(e.x,e.y,i*1.047+e.t,52);re(2.600)}break;
 case'turret':case'cturret':if(shoot){e.n=((e.n||0)+1)%4;bullet(e.x,e.y+(e.k=='turret'?-8:8),aim(e.x,e.y),94);re(e.n?.24:1.900)}e.a=aim(e.x,e.y);break;
 case'berg':if(!e.fall&&Math.abs(e.x-S.x)<46&&!S.dead){e.fall=.01;E('crack',{x:e.x})}if(e.fall){e.fall+=d;if(e.fall>.45){e.vy+=230*d;e.y+=e.vy*d;for(const o of S.foes)if(o!=e&&!o.gone&&o.k!='berg'&&o.k!='mine'&&Math.abs(o.x-e.x)<KIND[o.k].w+6&&Math.abs(o.y-e.y)<KIND[o.k].h+12){e.gone=1;hit(o,KIND[o.k].boss?5:9,e.x,e.y);boom(e.x,e.y,1);break}}if(e.y>floorY(S.stage,e.x)-12){e.gone=1;boom(e.x,e.y,1)}}break;
 case'dread':dread(e,d,edge,shoot,re);break;case'eel':eel(e,d,edge,shoot,re);break;case'drill':drill(e,d,edge,shoot,re);break;case'kraken':kraken(e,d,edge,shoot,re);break;case'claw':claw(e,d);break}
 if(e.x<S.cam-K.w-60&&!K.boss&&e.k!='claw')e.gone=1;
 if(!S.dead&&S.inv<=0&&on&&!(e.stun>0)&&!(e.k=='berg'&&e.mine)&&e.k!='buoy'&&Math.abs(e.x-S.x)<K.w*.85+28&&Math.abs(e.y-S.y)<K.h*.85+8){hurt();if(!K.boss&&e.k!='claw')hit(e,4,e.x,e.y)}}}
// ---------- bosses
const rage=e=>e.hp<e.full*.4?1:0;
function dread(e,d,edge,shoot,re){if(e.stun>0)shoot=false;const mid=S.cam+S.vw*.56;e.x+=clamp(mid+Math.sin(e.t*.42)*S.vw*.17-e.x,-44,44)*d;if(!shoot)return;const r=rage(e),n=e.n=((e.n||0)+1)%4;
 if(n==0||n==2){const gap=rnd(0,6)|0;for(let i=0;i<7;i++)if(i!=gap&&i!=gap+1)keg(S.cam+24+i*(S.vw-48)/6,SEA+4+hash(i,n)*8,226,58+r*14);re(r?2.300:3)}
 else if(n==1){for(const x of[-96,-60,60,96])for(let i=-1;i<=1;i++)bullet(e.x+x,SEA+10,aim(e.x+x,SEA+10)+i*.26,78+r*16);E('efire',{x:e.x});re(1.800)}else{spawn('mini',edge+24,rnd(130,210));if(r)spawn('mini',edge+70,rnd(130,210));re(1.600)}}
function eel(e,d,edge,shoot,re){const r=rage(e),q=e.t*.62*(1+r*.35),hunt=S.hid&&S.hidT>.5&&S.echo&&!(e.stun>0)&&!(e.rest>0);let tx=S.cam+S.vw*(.56+.36*Math.sin(q)),ty=clamp(150+Math.sin(q*1.700+1)*54,SEA+34,206);e.rest=(e.rest||0)-d;if(e.stun>0){shoot=false;e.open=1;e.y+=Math.sin(e.t*9)*20*d;e.x+=Math.cos(e.a)*14*d;e.path.unshift([e.x,e.y,e.a]);e.path.length=240;return}if(hunt){tx=S.echo.x;ty=S.echo.y;if(Math.hypot(tx-e.x,ty-e.y)<26){e.stun=3.4;e.rest=8;S.echo={...S.echo};E('bite',{x:e.x,y:e.y});boom(e.x,e.y+8,1);return}}let a=Math.atan2(ty-e.y,tx-e.x),k=((a-e.a+9.42478)%6.28319)-3.14159;e.a+=clamp(k,-2.600*d,2.600*d);const v=(108+r*34)*(hunt?1.55:1);e.x+=Math.cos(e.a)*v*d;e.y+=Math.sin(e.a)*v*d;e.y=clamp(e.y,SEA+32,244);
 e.path.unshift([e.x,e.y,e.a]);e.path.length=240;e.open=e.fire<.45;if(shoot){const b=aim(e.x,e.y);for(let i=-2-r;i<=2+r;i++)bullet(e.x+Math.cos(e.a)*22,e.y+Math.sin(e.a)*22,b+i*.2,86);E('efire',{x:e.x});re(r?1.500:2.200)}
 if(S.inv<=0&&!S.dead&&!(e.rest>7))for(let i=1;i<13;i++){const p=e.path[i*15];if(p&&Math.abs(p[0]-S.x)<36&&Math.abs(p[1]-S.y)<15){hurt();break}}}
function drill(e,d,edge,shoot,re){const r=rage(e);e.st=e.st||'in';e.q=(e.q||0)+d;const home=S.cam+S.vw-72;
 if(e.st=='in'){e.f=-1;e.x+=clamp(home-e.x,-90,90)*d*1.500;e.y+=clamp(Math.min(S.ty,200)-e.y,-44,44)*d;if(shoot){for(const q of[-.4,-.13,.13,.4])bullet(e.x-30,e.y,Math.PI+q,88);E('efire',{x:e.x});re(1.300)}if(e.q>(r?3:4.200)){e.st='aim';e.q=0;e.ty=clamp(S.ty,116,214);E('line',{y:e.ty})}}
 else if(e.st=='jam'){e.x+=Math.sin(e.t*50)*20*d;if(!(e.stun>0)){e.st='go';e.q=0;E('dash',{})}}
 else if(e.st=='aim'){e.y+=(e.ty-e.y)*d*5;e.x+=16*d;if(e.q>(r?.75:1.050)){e.st='go';e.q=0;E('dash',{})}}
 else if(e.st=='go'){e.x-=(r?430:350)*d;if(S.hid&&!e.jam&&e.x<S.cam+S.vw*.46){e.jam=1;e.st='jam';e.stun=3.2;E('jam',{x:e.x-50,y:e.y});boom(e.x-50,e.y,2)}if(e.x<S.cam-120){e.st='back';e.q=0;for(let i=0;i<3+r*2;i++)spawn('berg',S.cam+rnd(60,S.vw-60),0,{fall:.01-i*.25});e.jam=0;e.ty=clamp(S.ty,116,214);E('line',{y:e.ty})}}
 else if(e.st=='back'){e.f=1;e.y+=(e.ty-e.y)*d*6;if(e.q>1)e.x+=(r?390:310)*d;if(e.x>edge+130){e.st='in';e.q=0;e.f=-1}}}
function kraken(e,d,edge,shoot,re){const r=rage(e),n=S.foes.filter(q=>q.k=='claw'&&!q.gone).length;e.x+=clamp(S.cam+S.vw*.76-e.x,-50,50)*d;e.y=150+Math.sin(e.t*.8)*24;e.q=(e.q||0)+d;const was=e.open;e.look=(e.look||0)-d;if(S.hid&&S.hidT>.6)e.look=Math.max(e.look,2.6);e.open=e.look>0||e.q%13>11.4;if(e.open&&!was){E('eye',{});e.fire=Math.min(e.fire,.6)}
 if(!n){e.re=(e.re||0)+d;if(e.re>13){e.re=0;for(let i=0;i<2+r*2;i++)spawn('claw',e.x,e.y,{own:e,i})}}
 if(shoot){if(e.open){const m=12+r*4;for(let i=0;i<m;i++)bullet(e.x-6,e.y+6,i/m*6.28319+e.t,66+r*12);re(1.050)}else{for(const q of[-.2,.2])bullet(e.x-30,e.y+20,aim(e.x,e.y)+q,92);re(1.500)}E('efire',{x:e.x})}}
function claw(e,d){const o=e.own;if(o.gone||o.die){e.gone=1;return}const s=e.i%2?1:-1,b=e.i<2?1:.62;e.q=(e.q||e.i*1.300)+d;const c=e.q%5.200;let tx,ty;if(c<3.600){tx=o.x-70*b-Math.sin(e.t*1.300+e.i)*26;ty=o.y+s*(58*b)+Math.cos(e.t*1.700+e.i*2)*20;e.lx=S.tx;e.ly=S.ty}else if(c<4.300){tx=o.x-50;ty=o.y+s*70;e.wind=1}else{tx=e.lx??o.x-60;ty=e.ly??o.y;if(e.wind){e.wind=0;E('dash',{})}}const k=c>4.300?4.200:2.600;e.vx+=((tx-e.x)*k-e.vx)*d*7;e.vy+=((ty-e.y)*k-e.vy)*d*7;const v=Math.hypot(e.vx,e.vy),mx=235;if(v>mx){e.vx*=mx/v;e.vy*=mx/v}e.x+=e.vx*d;e.y=clamp(e.y+e.vy*d,SEA+10,248)}
if(typeof module!='undefined')module.exports={LAYER,newGame,step,floorY,roofY,KIND,LEVEL,get S(){return S}};
