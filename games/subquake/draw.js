// Draws the game onto a small canvas, one game pixel at a time. main.js stretches it to the screen in whole steps.
const cv=document.getElementById('c');let g=cv.getContext('2d',{alpha:false});let VW=384,VH=216,atlas=null,white=null;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const loadArt=()=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{atlas=canvas(i.width,i.height);atlas.getContext('2d').drawImage(i,0,0);white=canvas(i.width,i.height);const w=white.getContext('2d');w.drawImage(i,0,0);w.globalCompositeOperation='source-in';w.fillStyle='#fff';w.fillRect(0,0,i.width,i.height);ok()};i.onerror=no;i.src='atlas.png'});
/** Draws a picture centred on x, y. fx, fy mirror it. */
function spr(n,x,y,{fx=0,fy=0,lit=0}={}){const[a,b,w,h]=ATLAS[n],src=lit?white:atlas;x=Math.round(x-w/2);y=Math.round(y-h/2);if(x>VW||y>VH||x+w<0||y+h<0)return;if(fx||fy){g.save();g.translate(fx?x+w:x,fy?y+h:y);g.scale(fx?-1:1,fy?-1:1);g.drawImage(src,a,b,w,h,0,0,w,h);g.restore()}else g.drawImage(src,a,b,w,h,x,y,w,h)}
const box=(x,y,w,h,c)=>{g.fillStyle=css(c);g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const line=(x0,y0,x1,y1,c,s=1,gap=1)=>{const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));g.fillStyle=css(c);for(let i=0;i<=n;i+=gap)g.fillRect(Math.round(x0+(x1-x0)*i/n-(s-1)/2),Math.round(y0+(y1-y0)*i/n-(s-1)/2),s,s)};
const disc=(x,y,r,c)=>{x=Math.round(x);y=Math.round(y);g.fillStyle=css(c);for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt(r*r+r*.8-j*j));g.fillRect(x-w,y+j,w*2+1,1)}};
/** Something fiddly to draw is drawn once onto its own small canvas and stamped after that. */
const keep={};function kept(id,w,h,f,x,y){let c=keep[id];if(!c){c=keep[id]=canvas(w,h);const was=g;g=c.getContext('2d');f(w>>1);g=was}g.drawImage(c,Math.round(x)-(w>>1),Math.round(y)-(h>>1))}
const frame16=a=>((Math.round(a/(Math.PI/8))%16)+16)%16;
// ---------- the four worlds, painted when first needed
const worlds={};function world(w){return worlds[w]||(worlds[w]={sky:skySea(w),far:farLayer(w),mid:midLayer(w),top:surface(w)})}
const rocks={};function rock(st,n){const k=st+'/'+n;return rocks[k]||(rocks[k]=rockPiece(st,n))}
function forgetRocks(st){for(const k in rocks)if(!k.startsWith(st+'/'))delete rocks[k]}
const tile=(img,off,y)=>{off=((Math.round(off)%P)+P)%P;for(let x=-off;x<VW;x+=P)g.drawImage(img,x,y)};
function back(st,cx,cy,t){const w=STAGES[st].w,K=LOOKS[w],W=world(w),y=-Math.round(cy);if(y>0)box(0,0,VW,y,K.sky[0]);const b=y+WORLD;if(b<VH)box(0,b,VW,VH-b,K.rock[0]);
 tile(W.sky,cx*.12,y);tile(W.far,cx*.3+40,y);tile(W.mid,cx*.55,y);if(w<2)fish(cx,cy,t,w);tile(W.top[Math.floor(t*6)%8],cx,y+SEA-6)}
function fish(cx,cy,t,w){for(let q=0;q<3;q++){const span=VW+220,bx=((q*260+t*(16+q*5)-cx*.8)%span+span)%span-110,by=108+q*34-cy;for(let i=0;i<8;i++){const x=Math.round(bx-(i%4)*13-(i>>2)*7),y=Math.round(by+(hash(i,q)*22)+Math.sin(t*2+i)*2),k=Math.floor(t*6+i)&1;box(x,y,5,2,w?'375':'750');box(x+1,y-1,3,1,w?'577':'773');box(x-2,y-1+k,2,1,w?'264':'630');box(x+4,y,1,1,'000')}}}
function ground(st,cx,cy){const y=-Math.round(cy),X=Math.round(cx);for(let n=Math.floor(X/256);n*256<X+VW;n++)g.drawImage(rock(st,n),n*256-X,y)}
// ---------- sparks, bubbles, blasts, numbers
let fx=[],shake=0,flash=0,ring=null;const add=o=>{if(fx.length<420)fx.push({t:0,vx:0,vy:0,life:1,...o})};
const bub=(x,y,n=1,s=6)=>{for(let i=0;i<n;i++)add({k:'b',x:x+(Math.random()-.5)*s,y:y+(Math.random()-.5)*s,vx:(Math.random()-.5)*14,vy:-14-Math.random()*22,life:.7+Math.random()*1.1,r:Math.random()<.35?1:0})};
const blast=(x,y,s)=>{add({k:'x',x,y,s,life:[.28,.42,.55,.8][s]});if(s>1)shake=Math.max(shake,s*2);if(y>SEA)bub(x,y,[2,6,12,24][s],[6,16,34,60][s]);else add({k:'x',x:x+6,y:y-8,s:Math.max(0,s-1),life:.5})};
const say=(x,y,s,c)=>add({k:'n',x,y,s,c,vy:-22,life:.85});
const splash=x=>{for(let i=0;i<10;i++)add({k:'s',x:x+(Math.random()-.5)*10,y:SEA,vx:(Math.random()-.5)*50,vy:-50-Math.random()*60,life:.6,g:200})};
function moveFx(d){for(const p of fx){p.t+=d;if(p.g)p.vy+=p.g*d;p.x+=p.vx*d;p.y+=p.vy*d;if(p.k=='b'&&p.y<SEA+2)p.t=9}fx=fx.filter(p=>p.t<p.life);shake=Math.max(0,shake-d*14);flash=Math.max(0,flash-d);if(ring&&(ring.t+=d)>.9)ring=null}
function drawFx(cx,cy,front){for(const p of fx){const x=p.x-cx,y=p.y-cy;if((p.k=='b')==front)continue;if(p.k=='b'){if(p.r){box(x-1,y-2,3,1,'467');box(x-1,y+2,3,1,'356');box(x-2,y-1,1,3,'467');box(x+2,y-1,1,3,'356');box(x-1,y-1,1,1,'777')}else box(x,y,1+(p.life>1.2),1+(p.life>1.2),'577')}
  else if(p.k=='x'){const f=BOOMS[p.s][Math.min(9,p.t/p.life*10|0)];g.drawImage(f,Math.round(x-f.width/2),Math.round(y-f.height/2))}else if(p.k=='c'){const q=p.t/p.life,h=p.h*Math.sin(Math.min(1,q*1.25)*2.6),w=p.w*(1-q*.35);for(let j=0;j<h;j++){const f=j/h,u=w*(1-f*.55)+Math.sin(j*.7+p.t*30)*1.5;box(x-u,y-j,u*2,1,(j+(p.t*60|0))%5<2?'777':'467');if(j&1)box(x-u*.5,y-j,u,1,'777')}}else if(p.k=='s')box(x,y,2,2,p.t<.3?'777':'467');else if(p.k=='n')words(g,p.s,x,y,{align:.5,a:p.c?'773':'777',b:p.c?'740':'567'});else box(x,y,1,1,p.t<p.life/2?'777':'750')}}
// ---------- the boats
const NAMES={patrol:['patrol',31,52],ship:['ship',67,120],freight:['freight',52,86],dread:['dread',101,176]};
function foe(e,cx,cy,t){const x=e.x-cx,y=e.y-cy,lit=e.hit>0||(e.die&&Math.floor(e.die*14)%3==0);
 switch(e.k){
 case'patrol':case'ship':case'freight':case'dread':{const[n,wl,h]=NAMES[e.k],bob=Math.round(Math.sin(e.t*1.6)*1.2);spr(n,x,y-wl+h/2+bob,{fx:1,lit});const w=KIND[e.k].w;for(let i=-w;i<w;i+=5)if(hash(i,Math.floor(t*5))>.35)box(x+i,y-1+(hash(i)>.5),3,1,'777');if(Math.random()<.2)bub(e.x+w,SEA+6,1,8);break}
 case'eel':for(let i=23;i>0;i--){const q=e.path[Math.min(239,i*8)];if(!q)continue;const big=i<15;spr(big?(i&1?'seg0':'seg1'):(i<20?'seg1':'ten1'),q[0]-cx,q[1]-cy,{lit})}{const back=Math.cos(e.a)<0,a=back?Math.PI-e.a:e.a;spr('head'+(e.open?1:0)+'_'+frame16(a),x,y,{fx:back,lit})}break;
 case'drill':spr('drill'+(Math.floor(e.t*(e.st=='go'||e.st=='aim'?26:9))%4),x+(e.st=='aim'?Math.round(Math.sin(e.t*70)):0),y+4,{fx:e.f<0,lit});break;
 case'kraken':for(const c of S.foes)if(c.k=='claw')for(let i=0;i<10;i++){const u=i/10,s=c.i%2?1:-1,bx=e.x-10,by=e.y+s*22+(c.i>1?s*14:0),mx=(bx+c.x)/2+10,my=(by+c.y)/2+s*34,q=1-u;spr(i<6?'ten0':'ten1',q*q*bx+2*q*u*mx+u*u*c.x-cx,q*q*by+2*q*u*my+u*u*c.y-cy)}spr('kraken'+(e.open?1:0),x,y-1,{lit});if(!e.open){for(let j=-8;j<=8;j++){const w=Math.sqrt(289-j*j*4.2)|0;box(x-w,y+6+j,w*2,1,j%4?'223':'455')}}break;
 case'claw':spr('claw'+frame16(Math.atan2(S.y-e.y,S.x-e.x)),x,y,{lit});break;
 case'buoy':{const b=Math.round(Math.sin(e.t*2)*1.5);spr('buoy',x,y-6+b,{lit});if(e.pg<.5&&Math.floor(t*12)&1)disc(x,y-27+b,3,'773');break}
 case'mine':spr('mine'+(e.arm&&Math.floor(t*8)&1?1:0),x,y,{lit});if(e.y<floorY(S.stage,e.x)-20)for(let q=y+14;q<floorY(S.stage,e.x)-cy;q+=4)box(x-(q&4?1:0),q,1,2,'122');break;
 case'crab':spr('crab'+(Math.floor(e.t*6)&1),x,y+2,{lit});break;case'jelly':spr('jelly'+(Math.floor(e.t*4)&1),x,y+4,{lit});break;
 case'turret':case'cturret':{const u=e.k=='cturret',a=e.a??Math.PI,r=14;line(x+Math.cos(a)*5,y+Math.sin(a)*5,x+Math.cos(a)*r,y+Math.sin(a)*r,'001',5);line(x+Math.cos(a)*5,y+Math.sin(a)*5,x+Math.cos(a)*r,y+Math.sin(a)*r,'355',3);spr('turret',x,y,{fy:u,lit});break}
 case'berg':spr('berg',x+(e.fall&&e.fall<.45?Math.round(Math.sin(e.fall*90)):0),y,{lit});break;
 case'plane':spr('plane',x,y+Math.sin(e.t*4)*1.5,{fx:1,lit});break;
 default:spr(e.k,x,y,{fx:1,lit});if((e.k=='mini'||e.k=='hunter')&&Math.random()<.12)bub(e.x+KIND[e.k].w,e.y,1,4)}}
function boatAt(x,y,f,vy,turn,lit,dark,leap){let n,fx=f<0;if(leap){const a=Math.atan2(-vy,190),A=[-.8,-.45,.45,.8,1.1];let i=2;for(let j=0;j<5;j++)if(Math.abs(A[j]-a)<Math.abs(A[i]-a))i=j;return spr('subb'+i,x,y,{fx})}const tilt=clamp(Math.round(vy/52),-2,2);n=(dark?'subd':'sub')+(2-tilt);if(turn>0){const p=1-turn/TURN;if(p<.5)fx=!fx;n='subt'+(p>.25&&p<.75?1:0)}
 if(turn>0||lit)return spr(n,x,y,{fx,lit});
 // the lamp shines ahead and the screw spins behind, so front and back are never in doubt
 const s=fx?-1:1,a=tilt*.12,at=(u,v)=>[Math.round(x+s*(u*Math.cos(a)-v*Math.sin(a))),Math.round(y+u*Math.sin(a)+v*Math.cos(a))],[lx,ly]=at(31,0);
 if(!dark&&(y>SEA-(S?.camy||0)+6||!S))kept('lamp'+tilt+s,140,80,(cx,cy=40)=>{for(let u=0;u<42;u++)for(let v=-2-u*.18;v<=2+u*.18;v++){const X=Math.round(cx+s*(u*Math.cos(a)-v*Math.sin(a))),Y=Math.round(cy+u*Math.sin(a)+v*Math.cos(a));if([0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5][(Y&3)*4+(X&3)]<9*(1-u/42))box(X,Y,1,1,u<16?'776':'576')}},lx,ly);
 spr(n,x,y,{fx});const[px,py]=at(-34,0),h=[4,3,1,3][Math.floor(performance.now()/45)%4];box(px-1,py-h-1,3,h*2+3,'001');box(px,py-h,1,h*2+1,h>2?'763':'740')}
let hint='';
const CAPS={P:0,S:1,'+':2,H:3,B:4,T:5};
// ---------- hiding: colder light below the layer, lights out, rings of sound, and what the enemy thinks it can hear
let tint=0;const shine=v=>{tint+=clamp(v-tint,-.06,.06)};
let cold=null;function gloom(cx,cy,t){cold=cold||coldLine();const y=LAYER-cy;tile(cold[Math.floor(t*4)%4],cx*.9,y-6);g.fillStyle='rgba(0,16,60,.22)';if(y<VH)g.fillRect(0,Math.max(0,y),VW,VH);shine(S.hid?1:0);if(tint>0){g.fillStyle=`rgba(0,8,52,${Math.round(tint*4)/4*.42})`;g.fillRect(0,0,VW,VH)}
 for(const p of S.pings){const n=Math.min(420,Math.round(p.r*1.3)+16),near=S.hid&&Math.abs(Math.hypot(p.x-S.x,p.y-S.y)-p.r)<70,c=near?'773':'577';for(let i=0;i<n;i++){const a=i/n*6.2832,X=p.x-cx+Math.cos(a)*p.r,Y=p.y-cy+Math.sin(a)*p.r;if(Y>SEA-cy&&X>-3&&X<VW&&Y<VH){box(X,Y,near?3:2,near?3:2,c);if(p.r>14&&i%2)box(X-Math.cos(a)*6,Y-Math.sin(a)*6,2,2,'356')}}}
 if(S.hid&&S.echo&&S.hidT>.25){const x=S.echo.x-cx,q=S.echo.y-cy;g.globalAlpha=Math.floor(t*6)&1?.16:.26;spr('sub2',x,q,{fx:S.echo.f<0,lit:1});g.globalAlpha=1;words(g,'?',x-4,q-25,{big:1,k:3,a:'773',b:'740'})}
 for(const e of S.foes)if(e.lost&&PINGS[e.k]&&!e.die)words(g,'?',e.x-cx-3,Math.max(26,e.y-cy-KIND[e.k].h-(e.y<=SEA?34:22)),{big:1,a:'773',b:'740'})}
/** Three lamps that fill while you wait, then an arrow. */
function ready(x,y,t){const n=Math.floor(S.charge*3+.01);for(let i=0;i<3;i++){box(x-14+i*10,y+12,8,4,'000');box(x-13+i*10,y+13,6,2,i<n?'773':'235')}if(S.charge>=.35){const b=Math.floor(t*(S.charge>=1?9:4))%2*3,c=S.charge>=1?'773':'577';for(let k=0;k<2;k++)for(let i=0;i<6;i++){box(x-i-1,y-25-b-k*7+i,3,2,'000');box(x+i-1,y-25-b-k*7+i,3,2,'000')}for(let k=0;k<2;k++)for(let i=0;i<6;i++){box(x-i,y-25-b-k*7+i,2,1,c);box(x+i-1,y-25-b-k*7+i,2,1,c)}}}
/** The whole playing screen, without the numbers on top. */
function scene(t){const sx=calm?0:Math.round((Math.random()-.5)*shake),sy=calm?0:Math.round((Math.random()-.5)*shake),cx=Math.round(S.cam)+sx,cy=Math.round(S.camy)+sy;back(S.stage,cx,cy,t);
 drawFx(cx,cy,false);const order=e=>e.k=='mine'||e.k=='berg'?0:KIND[e.k].boss?1:2;
 for(const e of S.foes)if(e.k!='kraken'&&e.k!='eel'&&(e.k=='turret'||e.k=='cturret'||e.k=='berg'))foe(e,cx,cy,t);ground(S.stage,cx,cy);
 for(const e of S.foes)if(!(e.k=='turret'||e.k=='cturret'||e.k=='berg'))order(e)<2&&foe(e,cx,cy,t);for(const e of S.foes)if(!(e.k=='turret'||e.k=='cturret'||e.k=='berg'))order(e)==2&&foe(e,cx,cy,t);
 gloom(cx,cy,t);
 const b=S.boss;if(b&&b.k=='drill'&&!b.die&&(b.st=='aim'||(b.st=='back'&&b.q<1))&&Math.floor(t*14)&1){for(let x=-(t*160%24);x<VW;x+=24){box(x,b.ty-cy-1,14,3,'700');box(x,b.ty-cy,14,1,'763')}}
 for(const k of S.kegs){spr('keg'+(Math.floor(k.t*7)%4),k.x-cx,k.y-cy);if(Math.random()<.15)bub(k.x,k.y-6,1,4)}
 for(const c of S.caps){if(c.t>11&&Math.floor(t*10)&1)continue;const x=c.x-cx,y=c.y-cy;spr('cap'+CAPS[c.c],x,y);words(g,c.c,x-2,y-3,{b:'777'})}
 for(const s of S.shots){if(s.m)spr('miss',s.x-cx,s.y-cy);else{if(s.big||s.gold){const r=s.big?6+(Math.floor(t*20)&1)*2:3;kept('glow'+r,r*2+3,r*2+3,c=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if((i+j)&1&&i*i+j*j<=r*r)box(c+i,c+j,1,1,r>4?'776':'763')},s.x-cx,s.y-cy)}spr('tor'+frame16(Math.atan2(s.vy,s.vx)),s.x-cx,s.y-cy)}if(s.y>SEA&&Math.random()<.4)bub(s.x-Math.sign(s.vx||1)*(s.m?0:8),s.y+(s.m?12:0),1,3)}
 if(!S.dead&&!(S.inv>0&&!S.br&&!(S.strike>2)&&Math.floor(t*16)&1&&!S.win)){boatAt(S.x-cx,S.y-cy,S.f,S.vy,S.turn,S.inv>1.28&&S.t>3&&S.hits>0&&!S.br,S.hid,S.br);if(S.charge>0&&S.hid)ready(S.x-cx,S.y-cy,t);if(Math.random()<.25)bub(S.x-S.f*36,S.y,1,6)}
 for(const b of S.bul){const x=b.x-cx,y=b.y-cy;if(b.tor){spr('etor'+frame16(Math.atan2(b.vy,b.vx)),x,y);if(Math.random()<.3)bub(b.x+8,b.y,1,3)}else{const k=Math.floor(t*12)&1;kept('shot'+k,11,11,c=>{disc(c,c,4,'301');disc(c,c,3,k?'704':'726');disc(c,c,1,'777')},x,y)}}
 drawFx(cx,cy,true);if(S.br&&!S.dead)boatAt(S.x-cx,S.y-cy,S.f,S.vy,0,0,0,S.br);
 if(ring){const r=ring.t*VW*1.1;for(let i=0;i<150;i++){const a=i/150*6.2832;for(const[o,c]of[[0,'777'],[-7,'773'],[-14,'740']])box(ring.x-cx+Math.cos(a)*(r+o)-2,ring.y-cy+Math.sin(a)*(r+o)*.8-2,5,5,c)}}
 if(flash>0&&!calm){g.fillStyle='#fff';const n=flash>.12?1:2;for(let y=0;y<VH;y+=n)g.fillRect(0,y,VW,1)}}
// ---------- numbers and bars
function hud(t,touch,hi){const L=8,T=7,y2=T+15,b=S.boss;words(g,'SCORE',L,T,{big:1});words(g,String(S.score).padStart(6,'0'),L+46,T,{big:1,a:'773',b:'740'});words(g,'HULL',L,y2,{big:1});
 for(let i=0;i<S.max;i++){const x=L+46+i*7,on=i<S.hull,low=S.hull<3&&Math.floor(t*6)&1;box(x,y2,7,11,'000');box(x,y2,6,10,on?(low?'700':'053'):'311');if(on){box(x,y2,6,4,low?'754':'375');box(x,y2,6,1,low?'777':'677')}}
 const R=VW-8;words(g,'x'+Math.max(0,S.lives-1),R,T,{big:1,align:1});{const x=R-46,y=T;box(x,y+2,22,6,'001');box(x+1,y+3,20,2,'567');box(x+2,y+5,17,2,'245');box(x+8,y-1,6,4,'001');box(x+9,y,4,3,'567');box(x+3,y+7,14,1,'600')}words(g,'x'+S.bombs,R,y2,{big:1,align:1});spr('cap4',R-34,y2+6);words(g,'B',R-36,y2+3);
 spr('cap'+CAPS[S.wpn],R-66,y2+6);words(g,S.wpn,R-68,y2+3);for(let i=0;i<3;i++)box(R-52,y2+7-i*4,5,3,i<S.pow?'773':'311');
 {const y=y2+15,c=S.br||S.strike>0?['STRIKE','773','740']:S.hid?(S.charge>=1?['PUSH UP','773','740']:['SILENT','577','256']):S.deep?['HUSH','577','356']:['HEARD','766','611'];words(g,c[0],L,y,{big:1,a:c[1],b:c[2]})}
 if(hint&&!S.dead){const w=hint.length*6+14,x=Math.round((VW-w)/2);box(x-1,VH*.30-6,w+2,19,'577');box(x,VH*.30-5,w,17,'013');words(g,hint,VW/2,VH*.30,{align:.5,b:'777'})}
 if(S.chain>4)words(g,'CHAIN '+S.chain+'  x'+Math.min(8,1+(S.chain/5|0)),L,y2+32,{a:'773',b:'750'});
 if(!touch){words(g,'DEPTH',VW-82,VH-17,{big:1});words(g,String(Math.max(0,Math.round((S.y-SEA)*1.2))).padStart(3,'0'),VW-8,VH-17,{big:1,align:1,a:'773',b:'740'})}
 if(b&&!b.die){const w=Math.min(190,VW-(touch?VW*.5:200)),x=Math.round((VW-w)/2),y=touch?y2+22:VH-14;words(g,KIND[b.k].n,VW/2,y-10,{align:.5,a:'777',b:'764'});box(x-2,y-2,w+4,9,'000');box(x-1,y-1,w+2,7,'777');box(x,y,w,5,'200');const q=Math.max(0,b.hp/b.full)*w;box(x,y,q,5,'700');box(x,y,q,2,'743')}
 if(S.warn&&S.warn<3.2&&!b){if(Math.floor(t*5)&1||calm){const y=VH*.42;box(0,y-13,VW,1,'700');box(0,y-11,VW,30,'200');box(0,y+20,VW,1,'700');words(g,'WARNING',VW/2,y-3,{big:1,k:3,align:.5,a:'773',b:'700'})}}
 if(S.go>0&&Math.floor(t*4)&1){words(g,'GO',VW-58,VH*.42,{big:1,k:4,a:'773',b:'740'});words(g,'>',VW-20,VH*.42,{big:1,k:4,a:'773',b:'740'})}}
