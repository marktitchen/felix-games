// Draws the game small (about 330 to 400 dots tall) and shows it at a whole number of screen dots each, so the pixels stay square.
const cv=document.getElementById('view'),g=cv.getContext('2d',{alpha:false});let W=640,ART_ON=0,Hh=360,DOT=2;
const PIC={};let ready=0;
const load=n=>PIC[n]?Promise.resolve():new Promise((ok,no)=>{const i=new Image();i.onload=()=>{PIC[n]=i;ready++;ok()};i.onerror=no;i.src='art/'+n+'.png'});
const FOOT={cargo:104,base:75,light:24,boat:40,tug:34,bow:26,whale:44,buoy:20,spire:26,rocks:28,depot:50,radar:34,jail:48,tower:20,ring:28,tents:36,garage:46,crates:14,drum:0,boss:72,depotX:40,radarX:30,jailX:34,scrap:14,rubble:32,
 flat:40,church:34,house:30,road:48,rig:36,barge:36,raft:28,wring:28,shed:38,trawler:36,boss2:80,w_base:66,w_boat:32,w_tug:26,w_buoy:13,w_cargo:90,w_scrap:10,raftX:28,bargeX:34,shedX:36,rigX:34,
 station:36,dome:26,farm:40,hangar:42,mast:14,ship:66,berg:30,ring3:28,boxes:32,ice:18,boss3:72,i_base:75,domeX:26,farmX:40,hangarX:40,mastX:14,boxesX:32,boss3X:70,
 habitat:44,relay:16,plant:40,factory:44,pylon:14,shuttle:46,crystal:22,mesa:34,ring4:27,pods:32,boss4:78,base4:66,relayX:16,plantX:38,factoryX:42,podsX:30,pylonX:14};
const pic=(k,n)=>PIC[k+(n||'')],FX=n=>PIC['fx'+(ART.P[n]||'')];
const filesOf=c=>['land','shade','move','fx',c.ground,...(c.n>1?['land','shade','move','fx'].map(k=>k+c.n):[])];
// the crates picture also holds the fuel drum: split it here
function fit(){const d=Math.min(devicePixelRatio||1,3),w=innerWidth*d,h=innerHeight*d,want=innerHeight<520?345:400;DOT=Math.max(1,Math.round(h/want));if(w/DOT>900)DOT=Math.ceil(w/900);W=Math.ceil(w/DOT);Hh=Math.ceil(h/DOT);cv.width=W;cv.height=Hh;cv.style.width=W*DOT/d+'px';cv.style.height=Hh*DOT/d+'px';g.imageSmoothingEnabled=false}
let heliShade,glow,BED=[];
// get ready for a chapter once its pictures are here
function prep(){const c=document.createElement('canvas'),v=ART.V[C.heli],m=pic('move',v[5]);c.width=v[2]*v[4];c.height=v[3]*12;const x=c.getContext('2d');x.drawImage(m,0,v[1],c.width,c.height,0,0,c.width,c.height);x.globalCompositeOperation='source-in';x.fillStyle=C.wet?'#050b18':'#46304e';x.fillRect(0,0,c.width,c.height);heliShade=c;
 BED=[];let q=5;const r=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<46;i++)BED.push([C.beds[i%C.beds.length],r()*WORLD,r()*WORLD*KY]);for(const p of POOLS)BED.push([p[0],p[1],p[2]*KY]);
 if(!glow){glow=document.createElement('canvas');glow.width=128;glow.height=76;const y=glow.getContext('2d'),d=y.createImageData(128,76),B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];for(let j=0;j<76;j++)for(let i=0;i<128;i++){const u=1-hyp((i-64)/64,(j-38)/38),l=Math.floor(clamp(u*1.5,0,1)*5+B[j%4*4+i%4]/16)/5;d.data[(j*128+i)*4+3]=clamp(l,0,1)*255}y.putImageData(d,0,0)}
 freshGround()}
const CH=512;let chunks={},stamps=[];
function freshGround(){chunks={};stamps=[]}
function paint(c,cx,cy,s){const f=ART.F[s[0]];if(f){const x=s[1]-f[2]/2-cx*CH,y=s[2]-f[3]/2-cy*CH;if(x<CH&&y<CH&&x+f[2]>0&&y+f[3]>0)c.drawImage(FX(s[0]),f[0],f[1],f[2],f[3],Math.round(x),Math.round(y),f[2],f[3])}
 else{const x=s[1]-cx*CH,y=s[2]-cy*CH;if(x>-60&&x<CH+60&&y>-60&&y<CH+60){c.fillStyle=C.n==4?'rgba(70,24,34,.4)':'rgba(92,68,84,.32)';for(let i=0;i<6;i++)c.fillRect(Math.round(x-16+i*5),Math.round(y+i*1.5),4,2)}}}
function chunk(cx,cy){const k=cx+','+cy;if(chunks[k])return chunks[k];const c=document.createElement('canvas');c.width=c.height=CH;const x=c.getContext('2d',{alpha:false}),S=PIC[C.ground].width;
 for(let a=-(cx*CH%S+S)%S;a<CH;a+=S)for(let b=-(cy*CH%S+S)%S;b<CH;b+=S)x.drawImage(PIC[C.ground],a,b);
 for(const s of BED)paint(x,cx,cy,s);for(const s of stamps)paint(x,cx,cy,s);return chunks[k]=x.canvas&&(x.canvas.c=x,x.canvas)}
function stamp(n,x,y){const s=[n,x,y*KY];stamps.push(s);if(stamps.length>500)stamps.shift();const r=ART.F[n]?70:60;for(const cx of new Set([Math.floor((s[1]-r)/CH),Math.floor((s[1]+r)/CH)]))for(const cy of new Set([Math.floor((s[2]-r)/CH),Math.floor((s[2]+r)/CH)])){const c=chunks[cx+','+cy];if(c)paint(c.c,cx,cy,s)}}
const cam={x:0,y:0,sh:0};let ox=0,oy=0;
function sprite(n,x,y,lift=0,sink=0){const a=ART.S[n],px=Math.round(x-a[2]/2-ox),py=Math.round(y*KY-a[3]+FOOT[n]-lift-oy);if(px>W||px+a[2]<0||py>Hh||py+a[3]<0)return;g.drawImage(pic('land',a[5]),a[0],a[1],a[2],a[3]-sink,px,py+sink,a[2],a[3]-sink)}
function shade(n,x,y){const a=ART.S[n],w=a[2]+a[4],px=Math.round(x-a[2]/2-ox),py=Math.round(y*KY-a[3]+FOOT[n]-oy);if(px>W||px+w<0||py>Hh||py+a[3]<0)return;const h=a[3]+a[6];g.globalAlpha=a[6]?1:.42;g.drawImage(pic('shade',a[5]),a[0],a[1],w,h,px,py+(a[6]?Math.round(Math.sin(clock*1.7+x)*.8):0),w,h)}
let clock=0;
function mover(n,i,x,y,z=0){const a=ART.V[n];g.drawImage(pic('move',a[5]),i%a[4]*a[2],a[1]+Math.floor(i/a[4])*a[3],a[2],a[3],Math.round(x-a[2]/2-ox),Math.round(y*KY-z*KZ-a[3]/2-oy),a[2],a[3])}
const dirOf=(a,n)=>((Math.round(a/TAU*n)%n)+n)%n;
function frame(n,x,y,i){const f=ART.F[n];i=Math.min(f[4]-1,i);g.drawImage(FX(n),f[0]+i*f[2],f[1],f[2],f[3],Math.round(x-f[2]/2),Math.round(y-f[3]/2),f[2],f[3])}
// short-lived things: [picture, x, y, z, age, length, drift]
let puffs=[];const LIFE={boomL:.95,boomM:.62,boomS:.34,smoke:1.9,puff:.4,dust:.7,trail:.55,spark:.12};
function addFx(k,x,y,z){if(puffs.length>260)puffs.shift();puffs.push({k,x,y,z,t:0})}
function drawFx(dt,low){for(let i=puffs.length;i--;){const p=puffs[i],isLow=p.k=='dust'||p.k=='puff'&&p.z<6;if(isLow!=low)continue;p.t+=dt;const L=LIFE[p.k],u=p.t/L;if(u>=1){puffs.splice(i,1);continue}
  if(p.k=='smoke'){p.z+=dt*26;p.x+=dt*11}const X=p.x-ox,Y=p.y*KY-p.z*KZ-oy;if(X<-80||X>W+80||Y<-90||Y>Hh+90)continue;
  if(p.k=='spark'){g.fillStyle='#fff6c8';g.fillRect(X-2|0,Y-1|0,5,2);g.fillStyle='#ffb52e';g.fillRect(X-1|0,Y-3|0,2,6);continue}
  const n=p.k=='trail'?'puff':p.k=='dust'?C.dust:p.k=='puff'&&low&&C.wet?C.dust:p.k;frame(n,X,Y-(p.k[0]=='b'?ART.F[n][3]*.12:0),Math.floor(u*ART.F[n][4]))}}
function rotor(H,sx,sy){if(C.duct){const c=Math.cos(H.a),s=Math.sin(H.a);for(const u of[-21,17])for(const v of[-27,27]){const x=sx+(u*c-v*s)*.8,y=sy+(u*s+v*c)*KY*.8-14*KZ*.8+1;g.fillStyle='rgba(190,214,226,.22)';g.beginPath();g.ellipse(x,y,9,9*KY,0,0,TAU);g.fill();g.strokeStyle='#cfe0e8';g.lineWidth=1;for(let b=0;b<2;b++){const a=H.rot*1.6*(v>0?1:-1)+b*Math.PI/2;g.beginPath();g.moveTo(x-Math.cos(a)*8,y-Math.sin(a)*8*KY);g.lineTo(x+Math.cos(a)*8,y+Math.sin(a)*8*KY);g.stroke()}}return}const c=Math.cos(H.a),s=Math.sin(H.a),dx=H.tilt==1?6:H.tilt==2?-5:0,cx=sx+c*dx*.9-c,cy=sy-31*KZ+s*dx*KY*.8,R=44;
 g.fillStyle='rgba(60,50,66,.13)';g.beginPath();g.ellipse(cx,cy,R,R*KY,0,0,TAU);g.fill();
 for(let k=0;k<2;k++){for(let b=0;b<4;b++){const a=H.rot*(H.st=='dead'?.5:1)-k*.22+b*TAU/4,x=Math.cos(a)*R,y=Math.sin(a)*R*KY;g.strokeStyle=C.night?k?'rgba(170,190,210,.25)':'#93a6b8':k?'rgba(50,42,56,.3)':'#2b2630';g.lineWidth=k?2:2;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+x,cy+y);g.stroke();if(!k){g.fillStyle='#e8dcb4';g.fillRect(cx+x*.9-1|0,cy+y*.9-1|0,3,2)}}}
 g.fillStyle='#17131c';g.fillRect(cx-2|0,cy-2|0,5,4);
 const tx=sx-c*48-s*3,ty=sy-s*48*KY-24*KZ;g.strokeStyle='#2b2630';g.lineWidth=1;for(let b=0;b<2;b++){const a=H.rot*1.7+b*Math.PI/2,x=Math.cos(a)*9*Math.abs(c),y=Math.sin(a)*8;g.beginPath();g.moveTo(tx-x,ty-y);g.lineTo(tx+x,ty+y);g.stroke()}}
const COL={goal:'#ffd23f',man:'#5fe3ff',home:'#8fe88a',fuel:'#ff9a3d'};
function draw(G,dt,opt={}){
 const H=G.H,tg=!opt.show&&H.st=='fly'&&H.lock>0?H.tg:null,k=tg?.42:0,lx=opt.show?C.show[0]+30-W*.24:H.x+H.vx*.36+(tg?clamp(tg.x-H.x,-W*.6,W*.6)*k:0),ly=opt.show?C.show[1]*KY+87:H.y*KY-H.z*KZ*.5+H.vy*KY*.32-Hh*.03+(tg?((tg.y-H.y)*KY-(tg.z||0)*KZ)*k:0);
 if(cam.jump){cam.x=lx;cam.y=ly;cam.jump=0}cam.x+=(lx-cam.x)*Math.min(1,3.2*dt);cam.y+=(ly-cam.y)*Math.min(1,3.2*dt);cam.sh=Math.max(0,cam.sh-dt*16);clock+=dt;
 const q=opt.calm?0:cam.sh;ox=Math.round(clamp(cam.x-W/2,opt.show?-999:0,Math.max(0,WORLD-W))+rnd(q,-q));oy=Math.round(clamp(cam.y-Hh/2,0,WORLD*KY-Hh)+rnd(q,-q));
 if(C.wet){const f=Math.floor(clock*4)%6*384,p=PIC.sea;for(let x=Math.floor(ox/512)*512;x<ox+W;x+=512)for(let y=Math.floor(oy/384)*384;y<oy+Hh;y+=384)g.drawImage(p,0,f,512,384,x-ox,y-oy,512,384);
  for(const s of BED){const f=ART.F[s[0]],x=s[1]-f[2]/2-ox|0,y=s[2]-f[3]/2-oy|0;if(x<W&&y<Hh&&x+f[2]>0&&y+f[3]>0)g.drawImage(FX(s[0]),f[0],f[1],f[2],f[3],x,y,f[2],f[3])}}
 else for(let cx=Math.floor(ox/CH);cx*CH<ox+W;cx++)for(let cy=Math.floor(oy/CH);cy*CH<oy+Hh;cy++)g.drawImage(chunk(cx,cy),cx*CH-ox,cy*CH-oy);
 // light on the pools
 g.fillStyle=C.n==3?'#8fc0dc':'#d8fbf4';for(const[p,x,y]of POOLS){if(p[0]=='c')continue;const f=ART.F[p],X=x-ox,Y=y*KY-oy;if(X<-330||X>W+330||Y<-210||Y>Hh+210)continue;for(let i=0;i<7;i++){const t=(G.t*.35+i*.37+x)%1,k=Math.floor(G.t*.35+i*.37+x)*7+i*13,a=k*2.4,r=(k*.618%1)*.6;if(t<.35)g.fillRect(X+Math.cos(a)*r*f[2]/2|0,Y+Math.sin(a)*r*f[3]/2|0,t<.12||t>.24?2:5,1)}}
 // everything standing on the ground, far to near, shadows first
 const L=[];for(const[n,x,y]of SCENE)L.push([y,n,x,y]);L.push([BASE.y,C.base,BASE.x,BASE.y]);
 for(const m of G.marks)if(m.s!='fall'){if(m.ring)L.push([m.y-1,C.skin.ring,m.x,m.y]);L.push([m.y,m.s,m.x,m.y])}
 const B=G.boss,D=C.boss;if(B?B.dead<3:D.at)L.push([(B||{y:D.at[1]}).y,D.spr,...(B?[B.x,B.y]:D.at)]);
 for(const e of G.en){if(STILL.includes(e.k)||e.k=='tower')L.push([e.y,C.skin[e.k],e.x,e.y]);else if(e.k=='gun'||e.k=='sam'&&C.n==4)L.push([e.y-14,C.skin.ring,e.x,e.y-2])}
 for(const l of L)shade(l[1],l[2],l[3]);g.globalAlpha=.42;
 g.fillStyle='#46304e';if(C.wet)g.fillStyle='#050b18';for(const e of G.en)if(['buggy','walk','drone'].includes(e.k)||e.k=='sam'&&C.n!=4){const b=e.k=='sam',q=e.k=='drone';g.beginPath();g.ellipse(e.x+(q?22:5)-ox|0,e.y*KY+(q?8:1)-oy|0,b?25:q?11:17,b?11:q?5:8,0,0,TAU);g.fill()}
 for(const m of G.men)if(m.st=='wait'&&!m.g&&!C.wet)g.fillRect(m.x-4-ox|0,m.y*KY-1-oy|0,11,3);for(const m of G.en)if(m.k=='man'&&!m.z)g.fillRect(m.x-4-ox|0,m.y*KY-1-oy|0,11,3);g.globalAlpha=1;
 drawFx(dt,true);
 // the winch shows who it can reach
 for(const e of G.en)if(['man','buggy','sam','gun','walk'].includes(e.k))L.push([e.y+(e.z?70:0),0,e]);
 for(const m of G.men)if(m.st=='wait'||m.st=='jail')L.push([m.st=='jail'?-1:m.y+(m.g?70:0),1,m]);for(const m of G.items)if(m.z<=0)L.push([m.y,2,m]);for(const m of G.marks)if(m.s=='fall'&&m.t<4)L.push([m.y-4,3,m]);
 L.sort((a,b)=>a[0]-b[0]);
 for(const l of L){if(l[1]===0){const e=l[2];if(e.x<ox-60||e.x>ox+W+60)continue;if(e.k=='man')mover(C.skin.man,(e.v?(3+(G.t*6+e.home[0]|0)%2):0)*8+dirOf(e.a,8),e.x,e.y,e.z);else if(e.k=='buggy'){mover(C.skin.buggy,dirOf(e.a,16),e.x,e.y,C.n==4?5+Math.sin(G.t*5+e.home[0])*1.5:0);if(C.skin.bgun)mover('bgun',dirOf(e.awake?e.ga:e.a,16),e.x-Math.cos(e.a)*5,e.y-Math.sin(e.a)*5,16)}
    else if(e.k=='walk')mover((e.st/11|0)%2?'walkA':'walkB',dirOf(e.a,16),e.x,e.y,14);
    else if(e.k=='sam'){if(C.n==4)mover('rack4',dirOf(e.a,16),e.x,e.y,8);else{const h=C.samv!=null?e.ha:Math.PI/4,c=Math.cos(h)*8,s=Math.sin(h)*8;mover(C.skin.sam,dirOf(h,16),e.x,e.y);mover('rack',dirOf(e.a,16),e.x-c,e.y-s,11)}}else mover(C.skin.gun,dirOf(e.a,32),e.x,e.y,2)}
  else if(l[1]===1){const m=l[2];if(m.st=='jail')continue;person(G,m)}
  else if(l[1]===2)item(l[2],0);
  else if(l[1]===3){const m=l[2];if(m.t>3&&(m.t*8|0)%2)continue;const v=ART.V[C.skin.man],i=dirOf(m.a,8);g.save();g.translate(m.x-ox|0,m.y*KY-oy|0);g.rotate(Math.PI/2*Math.min(1,m.t*5));g.drawImage(pic('move',v[5]),i*v[2],v[1],v[2],v[3],-v[2]/2|0,-v[3]/2|0,v[2],v[3]);g.restore()}
  else{sprite(l[1],l[2],l[3],0,B&&B.dead&&C.wet&&l[1]==D.spr?B.dead*30|0:0);if(B&&l[1]==D.spr)bossTop(G,B)}}
 for(const m of G.men)if(m.st=='out')person(G,m);
 for(const e of G.en)if(e.k=='drone')mover('drone',dirOf(e.a,16),e.x,e.y,e.z);
 for(const d of G.dev)devil(d);
 // helicopter: shadow, rope, body
 const land=hyp(H.x-PAD.x,H.y-PAD.y)<88?PAD.z:0,sx=Math.round(H.x-ox),sy=Math.round(H.y*KY-H.z*KZ-oy);
 sky(G,dt,opt,sx,sy);
 if(!H.boom){const i=H.tilt*32+dirOf(H.a,32),v=ART.V[C.heli],k=H.z-land;g.globalAlpha=.36;g.drawImage(heliShade,i%8*v[2],Math.floor(i/8)*v[3],v[2],v[3],Math.round(sx-v[2]/2-k*.42),Math.round(H.y*KY-land*KZ-oy-v[3]*.36+4+k*.1),v[2],v[3]*.76);g.globalAlpha=1;
  if(H.st=='fly'&&k<66&&Math.random()<dt*(H.sp<90?16:5)){const a=rnd(TAU);addFx(land?'puff':'dust',H.x+Math.cos(a)*52,H.y+Math.sin(a)*52,land)}
  if(H.rope>0){const h=H.hook,ex=h?h.x-ox:H.x-ox,top=sy+2,full=h&&h.z>0?h.y*KY-h.z*KZ-oy-(h.c?17:8):h?(h.y*KY-h.z*KZ-oy-(h.c?16:4)):H.y*KY-oy-4;g.strokeStyle='#2b2630';g.lineWidth=1;g.beginPath();g.moveTo(sx+.5,top);g.lineTo(sx+(ex-sx)*H.rope+.5,top+(full-top)*H.rope);g.stroke();g.fillStyle='#ffd23e';g.fillRect(sx+(ex-sx)*H.rope-1|0,top+(full-top)*H.rope-1|0,3,3);if(h&&h.z>0)h.c?person(G,h):item(h,h.z)}
  if(!opt.show)drawCrew(G,false);mover(C.heli,i,H.x,H.y,H.z);if(!opt.show)drawCrew(G,true);rotor(H,sx,sy);
  if(H.arm<170&&Math.random()<dt*9)addFx('smoke',H.x-Math.cos(H.a)*10,H.y-Math.sin(H.a)*10,H.z+18);if(H.st=='dead')addFx('smoke',H.x,H.y,H.z+14)}
 for(const b of G.shots){const X=b.x-ox,Y=b.y*KY-b.z*KZ-oy,v=hyp(b.vx,b.vy),ux=b.vx/v,uy=(b.vy*KY-b.vz*KZ)/v;if(b.foe){g.fillStyle='#7a1f14';g.fillRect(X-3|0,Y-3|0,6,6);g.fillStyle='#ff6a2a';g.fillRect(X-2|0,Y-2|0,4,4);g.fillStyle='#ffe9a0';g.fillRect(X-1|0,Y-1|0,2,2)}else{for(let i=0;i<4;i++){g.fillStyle=C.plasma?i<2?'#e8ffff':'#38d8f0':i<2?'#fff3b0':'#ffb52e';g.fillRect(X-ux*i*4-1|0,Y-uy*i*4-1|0,3,2)}}}
 for(const b of G.rockets)dart(b,'#e9e2d0','#d8452a');for(const b of G.missiles)dart(b,'#fff','#ff3a24');
 drawFx(dt,false);
 if(opt.show)return;
 // brackets round the thing the guns lean towards
 const t=H.tg;if(t&&H.st=='fly'){const X=t.x-ox|0,Y=t.y*KY-((t.z||0)+t.h*.45)*KZ-oy|0,r=Math.max(11,Math.min(40,t.r*.9))+Math.round(Math.sin(G.t*8)),h=r*.8|0;g.fillStyle='#2a1218';for(const p of[1,0]){if(!p)g.fillStyle='#ff5a3c';for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]]){g.fillRect(X+i*r-(i>0?6:0)+p,Y+j*h+p,7,2);g.fillRect(X+i*r+p-(i>0?1:0),Y+j*h-(j>0?5:0)+p,2,7)}}
  const w=Math.max(22,Math.min(60,t.r*1.4))|0,by=Y+h+6;g.fillStyle='#2a1218';g.fillRect(X-w/2-1|0,by-1,w+2,5);g.fillStyle='#ffc13d';g.fillRect(X-w/2|0,by,Math.ceil(w*t.hp/t.max),3)}
 for(const m of G.missiles){const X=m.x-ox,Y=m.y*KY-m.z*KZ-oy;if((G.t*10|0)%2){g.strokeStyle='#ff3a24';g.lineWidth=2;g.strokeRect((X-9|0)+.5,(Y-9|0)+.5,18,18)}}
 if(close>.06)return;      // moved in on the deck crew: no arrows over them
 edges(G,opt.top||60,opt.bot||30);
 // arrows to the next jobs
 const placed=[];for(const o of goals(G).o){const X=o.x-ox,Y=o.y*KY-(o.z||20)*KZ-oy,mx=26,top=opt.top||60,bot=opt.bot||30;if(X>mx&&X<W-mx&&Y>top&&Y<Hh-bot){const y=Y-(o.c=='goal'?52:o.c=='man'?34:30)+Math.sin(G.t*5)*3|0;tri(X|0,y,Math.PI/2,COL[o.c]);continue}
  const cx=W/2,cy=Hh/2,a=Math.atan2(Y-cy,X-cx),k=Math.min((W/2-mx)/Math.abs(Math.cos(a)||.001),((a<0?cy-top:cy-bot))/Math.abs(Math.sin(a)||.001));let ax=cx+Math.cos(a)*k,ay=cy+Math.sin(a)*k;for(const p of placed)if(hyp(p[0]-ax,p[1]-ay)<24){if(Math.abs(Math.cos(a))>.7)ay+=24;else ax+=26}[ax,ay]=clear(ax,ay,13);placed.push([ax,ay]);tri(ax|0,ay|0,a,COL[o.c],1)}
}
function person(G,m){const hang=m.st=='up',i=hang?1:m.run?3+(G.t*7+m.ph|0)%2:m.st=='wait'?1+(G.t*3+m.ph|0)%2:0,d=m.run?dirOf(m.a,8):2;if(C.wet&&m.st=='wait'&&!m.g){const a=ART.V[m.c],k=i*8+d,X=Math.round(m.x-ox),Y=Math.round(m.y*KY-oy+Math.sin(G.t*2+m.ph)*1.5);g.drawImage(pic('move',a[5]),k%a[4]*a[2],a[1]+Math.floor(k/a[4])*a[3],a[2],a[3]*.42|0,X-a[2]/2|0,Y-14,a[2],a[3]*.42|0);g.lineWidth=3;for(const[c,w]of[['#7a1f14',5],['#ff7a2e',3]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(X,Y+2,8,4,0,0,TAU);g.stroke()}g.fillStyle='#fff';g.fillRect(X-9,Y+1,3,2);g.fillRect(X+6,Y+1,3,2);return}
 mover(m.c,i*8+d,m.x,m.y,m.z)}
const DEV=['#6e2a2a','#9a4030','#b85a3a','#d88a58'];
function devil(d){const X=d.x-ox,Y=d.y*KY-oy;if(X<-80||X>W+80||Y<-20||Y>Hh+130)return;for(let i=0;i<16;i++){const u=i/15,w=7+u*u*30,y=Y-u*104,x=X+Math.sin(clock*2.4+u*5)*7*u,a=clock*(9-u*4)+i*1.3;g.lineWidth=5;g.strokeStyle='rgba(150,64,44,.30)';g.fillStyle='rgba(226,140,96,.17)';g.beginPath();g.ellipse(x,y,w,w*.3,0,0,TAU);g.fill();g.stroke();g.lineWidth=2;for(let k=0;k<3;k++){g.strokeStyle=DEV[(i+k)%4];g.beginPath();g.ellipse(x,y,w,w*.3,0,a+k*2.1,a+k*2.1+1.1);g.stroke()}}}
// weather and darkness, over everything but the markers
let dark=null,drops=[];
function sky(G,dt,opt,sx,sy){const H=G.H;
 if(C.weather=='storm'){for(const b of G.bolts){const X=b.x-ox|0,Y=b.y*KY-oy|0;if(b.t<0){const u=1+b.t/1.7,r=70*(1.25-u*.35);g.lineWidth=2;g.strokeStyle=(clock*12|0)%2?'#bfe8ff':'#6fb4e8';for(const q of[1,.62])if(q==1||u>.5){g.beginPath();g.ellipse(X,Y,r*q,r*q*KY,0,0,TAU);g.stroke()}}}}
 if(C.night||G.bliz>.02){if(!dark||dark.width!=W||dark.height!=Hh){dark=document.createElement('canvas');dark.width=W;dark.height=Hh}const x=dark.getContext('2d');x.globalCompositeOperation='source-over';x.clearRect(0,0,W,Hh);
  const spot=(X,Y,r,a=1)=>{if(X<-r||X>W+r||Y<-r||Y>Hh+r)return;x.globalAlpha=a;x.drawImage(glow,X-r|0,Y-r*KY|0,r*2|0,r*2*KY|0)};
  if(C.night){const fl=G.flash>0?G.flash:0;x.fillStyle=`rgba(4,9,30,${C.night*(1-fl*.8)})`;x.fillRect(0,0,W,Hh);x.globalCompositeOperation='destination-out';
   if(!H.boom){const c=Math.cos(H.a),s=Math.sin(H.a);spot(sx,sy+6,70,.85);for(const[d,r]of[[60,44],[115,66],[185,96]])spot(H.x+c*d-ox,(H.y+s*d)*KY-oy,r,.8)}
   spot(BASE.x-ox,BASE.y*KY-30-oy,280);for(const m of G.men)if(m.st=='wait'||m.st=='out')spot(m.x-ox,m.y*KY-m.z*KZ-8-oy,46+Math.sin(clock*5+m.ph)*3,.9);
   for(const e of G.en){const f={radar:96,depot:110,jail:110,garage:110,gun:44,sam:56,buggy:46,man:30,deck:60,bridge:120}[e.k];if(f)spot(e.x-ox,e.y*KY-(e.z||0)*KZ-14-oy,f,.75)}
   for(const m of G.marks)if(m.smoke>0)spot(m.x-ox,m.y*KY-10-oy,70+rnd(6),.8);for(const p of puffs)if(p.k[0]=='b')spot(p.x-ox,p.y*KY-p.z*KZ-oy,(p.k=='boomL'?190:p.k=='boomM'?120:60)*(1-p.t/LIFE[p.k]*.6));
   for(const b of G.shots)spot(b.x-ox,b.y*KY-b.z*KZ-oy,17,.7);for(const b of[...G.rockets,...G.missiles])spot(b.x-ox,b.y*KY-b.z*KZ-oy,46,.9);if(opt.show)spot(C.show[0]-ox,C.show[1]*KY-40-oy,170,.8);x.globalAlpha=1;g.drawImage(dark,0,0);
   if(!H.boom&&H.st!='dead'){const c=Math.cos(H.a),s=Math.sin(H.a),X=H.x+c*140-ox,Y=(H.y+s*140)*KY-oy,hx=sx+c*24,hy=sy+s*24*KY+3,nx=-(Y-hy),ny=X-hx,l=hyp(nx,ny)||1,q=58;g.globalCompositeOperation='lighter';g.fillStyle='rgba(120,150,150,.13)';g.beginPath();g.moveTo(hx,hy);g.lineTo(X+nx/l*q,Y+ny/l*q*.75);g.lineTo(X-nx/l*q,Y-ny/l*q*.75);g.closePath();g.fill();g.beginPath();g.ellipse(X,Y,q,q*KY,0,0,TAU);g.fill();g.globalCompositeOperation='source-over'}}
  else{x.fillStyle=`rgba(226,236,246,${.8*G.bliz})`;x.fillRect(0,0,W,Hh);x.globalCompositeOperation='destination-out';spot(sx,sy+20,190,.9);spot(BASE.x-ox,BASE.y*KY-30-oy,210,.6);x.globalAlpha=1;g.drawImage(dark,0,0)}}
 for(const b of G.bolts)if(b.t>=0&&b.t<.3){const X=b.x-ox,Y=b.y*KY-oy;let q=b.x|0;const r=()=>((q=q*16807%2147483647)/2147483647-.5);const pts=[[X,Y]];for(let y=Y-24,x=X;y>-30;y-=26){x+=r()*46;pts.push([x,y])}for(const[w,c]of[[7,'rgba(110,170,255,.5)'],[3,'#fff']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}}
 if(G.flash>0){G.flash-=dt*4;if(!opt.calm){g.fillStyle=`rgba(200,225,255,${Math.max(0,G.flash)*.35})`;g.fillRect(0,0,W,Hh)}}
 const n=C.weather=='storm'?90:C.weather=='blizzard'?60+G.bliz*170|0:C.weather=='devils'?26:0;if(!n)return;while(drops.length<n)drops.push([rnd(1),rnd(1),rnd(1.3,.7)]);
 const S=C.weather=='storm',M=C.weather=='devils',w=G.wind*(.12+G.bliz*1.5),vx=S?-.22:M?.35:w,vy=S?2.1:M?.03:.22+G.bliz*.15;g.fillStyle=S?'rgba(170,205,230,.5)':M?'rgba(236,170,120,.5)':'#fff';
 for(let i=0;i<n;i++){const d=drops[i];d[0]+=vx*d[2]*dt*.6;d[1]+=vy*d[2]*dt*(S?1:.8);const X=(((d[0]*W-ox*.9)%W)+W)%W|0,Y=(((d[1]*Hh-oy*.9)%Hh)+Hh)%Hh|0;if(S){g.fillRect(X,Y,1,5);g.fillRect(X-1,Y+5,1,5)}else if(M)g.fillRect(X,Y,d[2]>1?3:2,1);else{const l=G.bliz*9|0;g.fillRect(X,Y,2+l,d[2]>1.1?2:1)}}}

function item(m,z){const a=ART.S.crates,X=Math.round(m.x-ox),Y=Math.round(m.y*KY-z*KZ-oy);const s=m.k=='drum'?[40,20]:[0,39];g.globalAlpha=.35;g.fillStyle='#46304e';if(!z)g.fillRect(X-8,Y-2,24,5);g.globalAlpha=1;g.drawImage(PIC.land,a[0]+s[0],a[1],s[1],a[3],X-(s[1]>>1),Y-a[3]+6,s[1],a[3])}
function bossTop(G,B){for(const[dx,dy]of B.holes){const X=B.x+dx-ox|0,Y=(B.y+dy)*KY-C.boss.deck*KZ-oy|0;g.fillStyle='#17131a';g.beginPath();g.ellipse(X,Y,17,9,0,0,TAU);g.fill();g.fillStyle=(G.t*9+X|0)%3?'#ff8a1e':'#ffd24a';g.fillRect(X-6+(G.t*7|0)%4,Y-3,6,3);if(Math.random()<.05)addFx('smoke',B.x+dx,B.y+dy,50)}
 for(const e of G.en)if(e.k=='deck')mover(C.skin.gun,dirOf(e.a,32),e.x,e.y,e.z);const b=G.en.find(e=>e.k=='bridge');if(b?.open&&Math.random()<.07)addFx('boomS',b.x+rnd(30,-30),b.y,b.z+rnd(20))}
function dart(b,c,n){const X=b.x-ox,Y=b.y*KY-b.z*KZ-oy,x=Math.cos(b.a),y=Math.sin(b.a)*KY;g.fillStyle='#2b2630';for(let i=-1;i<4;i++)g.fillRect(X-x*i*3-2|0,Y-y*i*3-2|0,5,5);g.fillStyle=c;for(let i=0;i<3;i++)g.fillRect(X-x*i*3-1|0,Y-y*i*3-1|0,3,3);g.fillStyle=n;g.fillRect(X+x*3-1|0,Y+y*3-1|0,3,3);g.fillStyle='#ffd24a';g.fillRect(X-x*13-2|0,Y-y*13-2|0,4,4)}
function tri(x,y,a,c,big){const r=big?10:7;for(const[d,f]of[[3,'#2a1218'],[0,c]]){g.fillStyle=f;g.beginPath();for(const k of[0,2.5,-2.5])g.lineTo(x+Math.cos(a+k)*(r+d),y+Math.sin(a+k)*(r+d));g.closePath();g.fill()}}
// enemies are everything that can shoot; the big one has its own mark
const foes=G=>G.en.filter(e=>!STILL.includes(e.k)&&!e.boss);
// what both maps share. Red ground: enemies. Yellow number: the job to do, with the same number as in the list. Blue: people
const INK='#1a0c14';let zc=null;
function zones(x,G,k,r,line){const w=x.canvas.width,h=x.canvas.height;zc??=document.createElement('canvas');if(zc.width!=w||zc.height!=h){zc.width=w;zc.height=h}const z=zc.getContext('2d');z.globalCompositeOperation='source-over';z.clearRect(0,0,w,h);
 const all=(q,c)=>{z.fillStyle=c;z.beginPath();for(const e of foes(G)){const X=e.x*k,Y=e.y*KY*k;z.moveTo(X+q,Y);z.ellipse(X,Y,q,q*.8,0,0,TAU)}z.fill()};if(line){all(r*k+line,'#ff5a48');z.globalCompositeOperation='destination-out';all(r*k,'#000');z.globalCompositeOperation='source-over'}all(r*k,'rgba(255,52,40,.42)');x.drawImage(zc,0,0)}
function badge(x,X,Y,r,n,on){x.fillStyle=INK;x.beginPath();x.arc(X,Y,r*1.2,0,TAU);x.fill();x.fillStyle=on?COL.goal:'#6d5360';x.beginPath();x.arc(X,Y,r,0,TAU);x.fill();x.fillStyle=on?INK:'#fff3dc';x.font=`${r*1.7}px JB,monospace`;x.textAlign='center';x.textBaseline='middle';x.fillText(n,X,Y+r*.06)}
function craft(x,X,Y,a,r){x.save();x.translate(X,Y);x.rotate(Math.atan2(Math.sin(a)*KY,Math.cos(a)));x.beginPath();x.moveTo(r,0);x.lineTo(-r*.7,r*.7);x.lineTo(-r*.3,0);x.lineTo(-r*.7,-r*.7);x.closePath();x.lineWidth=r*.4;x.lineJoin='round';x.strokeStyle=INK;x.stroke();x.fillStyle='#fff';x.fill();x.restore()}
function house(x,X,Y,r){for(const[q,c]of[[r*1.35,INK],[r,COL.home]]){x.fillStyle=c;x.beginPath();x.moveTo(X,Y-q*1.1);x.lineTo(X+q*1.1,Y);x.lineTo(X+q*.75,Y);x.lineTo(X+q*.75,Y+q*.9);x.lineTo(X-q*.75,Y+q*.9);x.lineTo(X-q*.75,Y);x.lineTo(X-q*1.1,Y);x.closePath();x.fill()}}
// the small live map, always on: only the next job, the people, where the enemies are, home and you
const mini=document.getElementById('mini'),mx=mini.getContext('2d');let miniT=0;
function drawMini(G,dt){if((miniT-=dt)>0)return;miniT=.1;{const r=mini.getBoundingClientRect(),f=cv.width/(cv.clientWidth||1);miniR=r.right*f;miniB=r.bottom*f;miniY=r.top*f;miniLow=r.top>innerHeight/2;const q=document.querySelector('#hud .l').getBoundingClientRect();plR=q.right*f;plB=q.bottom*f}const x=mx,w=mini.width/2,h=mini.height/2,k=w/WORLD,H=G.H,q=goals(G),beat=Math.sin(clock*5)*.5+.5;x.setTransform(2,0,0,2,0,0);x.globalAlpha=1;x.clearRect(0,0,w,h);x.fillStyle='rgba(26,12,20,.62)';x.fillRect(0,0,w,h);zones(x,G,k,170,0);
 house(x,PAD.x*k,PAD.y*KY*k,8);const men=q.at==C.jobs.length+1;for(const m of G.men)if(m.st=='wait'){const X=m.x*k,Y=m.y*KY*k,r=men?6+beat*2:5;x.fillStyle=INK;x.beginPath();x.arc(X,Y,r+2,0,TAU);x.fill();x.fillStyle=COL.man;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill()}
 const t=G.boss&&!G.boss.dead?G.boss:q.near;if(t&&!men&&q.at){const X=clamp(t.x*k,16,w-16),Y=clamp(t.y*KY*k,16,h-16);x.strokeStyle=COL.goal;x.lineWidth=2.5;x.globalAlpha=1-beat*.8;x.beginPath();x.arc(X,Y,15+beat*9,0,TAU);x.stroke();x.globalAlpha=1;badge(x,X,Y,12,q.at,1)}
 craft(x,H.x*k,H.y*KY*k,H.a,12)}
// nothing at the edge may hide behind the small map
let miniR=0,miniB=0,miniY=0,miniLow=false,plR=0,plB=0;function clear(x,y,r){if((x<plR+r||x>W-plR-r)&&y<plB+r)y=plB+r+1|0;      // nor behind the readouts
 if(miniLow?x>miniR+r||y<miniY-r:x>miniR+r||y>miniB+r)return[x,y];return x<miniR*.5?[x,miniLow?miniY-r-2|0:miniB+r+2|0]:[miniR+r+2|0,y]}
// red marks at the edge for enemies close by but out of sight
function edges(G,top,bot){const H=G.H;if(H.st!='fly')return;const L=foes(G).map(e=>[hyp(e.x-H.x,e.y-H.y),e]).filter(q=>q[0]<620).sort((a,b)=>a[0]-b[0]);let n=0;
 for(const[d,e]of L){const X=e.x-ox,Y=e.y*KY-(e.z||0)*KZ-10-oy;if(X>4&&X<W-4&&Y>4&&Y<Hh-4)continue;if(n++>4)break;const cx=W/2,cy=Hh/2,a=Math.atan2(Y-cy,X-cx),k=Math.min((W/2-9)/Math.abs(Math.cos(a)||.001),((a<0?cy-top:cy-bot)+12)/Math.abs(Math.sin(a)||.001));let x=cx+Math.cos(a)*k|0,y=cy+Math.sin(a)*k|0;const r=d<440?4:3;
  [x,y]=clear(x,y,r+3);g.fillStyle='#2a1218';g.fillRect(x-r-2,y-r-2,r*2+4,r*2+4);g.fillStyle=d<440&&(clock*6|0)%2?'#fff':'#ff3b2f';g.fillRect(x-r,y-r,r*2,r*2)}}
// the map on the pause card. Sizes are in screen pixels (u), so the words read the same on a phone and a big screen
function drawMap(c,G){const x=c.getContext('2d'),w=c.width,h=c.height,k=w/WORLD,u=w/Math.max(200,Math.min(c.clientWidth||w,(c.clientHeight||h)/KY)),H=G.H,q=goals(G),S=steps(G);
 x.globalAlpha=1;x.fillStyle={salt:'#6b5a63',sea:'#17324e',snow:'#50677c',mars:'#4a2f33'}[C.ground];x.fillRect(0,0,w,h);x.imageSmoothingEnabled=true;x.globalAlpha=.16;for(const b of BED){const f=ART.F[b[0]];x.drawImage(FX(b[0]),f[0],f[1],f[2],f[3],(b[1]-f[2]/2)*k,(b[2]-f[3]/2)*k,f[2]*k,f[3]*k)}x.globalAlpha=1;
 zones(x,G,k,190,1.5*u);
 const used=[],hits=(a,b)=>a[0]<b[0]+b[2]&&b[0]<a[0]+a[2]&&a[1]<b[1]+b[3]&&b[1]<a[1]+a[3],hold=(X,Y,r)=>used.push([X-r,Y-r,r*2,r*2]);
 // a word beside its mark: under it, or over, right or left if something is there already
 const word=(t,X,Y,r,bg,fg,z=15)=>{x.font=`${z*u}px J,monospace`;const W=x.measureText(t).width+10*u,T=(z+5)*u;let b=null;for(const[a,d]of[[X-W/2,Y+r],[X-W/2,Y-r-T],[X+r,Y-T/2],[X-r-W,Y-T/2]]){const o=[clamp(a,2*u,w-W-2*u),clamp(d,2*u,h-T-2*u),W,T];b??=o;if(!used.some(p=>hits(o,p))){b=o;break}}used.push(b);x.fillStyle=bg;x.fillRect(...b);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.fillText(t,b[0]+W/2,b[1]+T/2+u*.5)};
 const L=[],hx=H.x*k,hy=H.y*KY*k,px=PAD.x*k,py=PAD.y*KY*k,out=H.st!='landed';
 for(const e of G.en){const i=C.jobs.findIndex(j=>j[0]==e.k);if(i>=0)L.push([e.x*k,e.y*KY*k,i+1,q.at==i+1,e===q.near,C.short[e.k]])}
 if(G.boss&&!G.boss.dead)L.push([clamp(G.boss.x*k,24*u,w-24*u),clamp(G.boss.y*KY*k,24*u,h-24*u),C.jobs.length+2,1,1,C.boss.name.replace(/^the (.)/,(m,a)=>a.toUpperCase())]);L.sort((a,b)=>b[4]-a[4]||b[3]-a[3]);
 // people standing together are one mark with how many there are
 const P=[];for(const m of G.men)if(m.st=='wait'){const p=P.find(p=>hyp(p[0]/p[2]-m.x,p[1]/p[2]-m.y)<260);if(p){p[0]+=m.x;p[1]+=m.y;p[2]++}else P.push([m.x,m.y,1])}
 for(const l of L)hold(l[0],l[1],(l[4]?19:13)*u);for(const p of P)hold(p[0]/p[2]*k,p[1]/p[2]*KY*k,10*u);hold(px,py,11*u);if(out)hold(hx,hy,12*u);
 // fuel and ammo only when they are needed: the nearest one that isn't under another mark
 const need=[];for(const[t,n,f]of[H.fuel<50&&['drum','Fuel','#ff9a3d'],(H.rk<8||H.gun<250||H.arm<250)&&['crate','Ammo','#c3e06a']].filter(Boolean)){const i=G.items.filter(i=>i.k==t).sort((a,b)=>hyp(a.x-H.x,a.y-H.y)-hyp(b.x-H.x,b.y-H.y)).find(i=>!used.some(p=>hits([i.x*k-7*u,i.y*KY*k-7*u,14*u,14*u],p)));if(i){need.push([n,i.x*k,i.y*KY*k,f]);hold(i.x*k,i.y*KY*k,7*u)}}
 for(const[,X,Y,f]of need){x.fillStyle=INK;x.fillRect(X-7*u,Y-7*u,14*u,14*u);x.fillStyle=f;x.fillRect(X-5*u,Y-5*u,10*u,10*u)}
 house(x,px,py,10*u);
 for(const[a,b,n]of P){const X=a/n*k,Y=b/n*KY*k,r=5*u,W=(n>1?28:16)*u;x.fillStyle=INK;x.fillRect(X-W/2-2*u,Y-12*u,W+4*u,24*u);x.fillStyle=COL.man;x.fillRect(X-W/2,Y-10*u,W,20*u);x.fillStyle=INK;const i=X-(n>1?6*u:0);x.beginPath();x.arc(i,Y-4.5*u,3.2*u,0,TAU);x.fill();x.fillRect(i-4*u,Y-.5*u,8*u,7.5*u);if(n>1){x.font=`${17*u}px JB,monospace`;x.textAlign='center';x.textBaseline='middle';x.fillText(n,X+7*u,Y+u*.5)}}
 for(const[X,Y,n,on,top]of[...L].reverse()){if(top){x.strokeStyle=COL.goal;x.lineWidth=2.5*u;x.beginPath();x.arc(X,Y,20*u,0,TAU);x.stroke()}badge(x,X,Y,(top?13.5:10)*u,n,on)}
 for(const l of L)if(l[4])word('Next: '+l[5],l[0],l[1],23*u,COL.goal,INK,17);if(out){craft(x,hx,hy,H.a,13*u);word('You',hx,hy,13*u,INK,'#fff')}word(out?'Home':'You are home',px,py,12*u,INK,COL.home);for(const l of L)if(!l[4])word(l[5],l[0],l[1],13*u,'rgba(26,12,20,.78)','#fff3dc',14);for(const[n,X,Y,f]of need)word(n,X,Y,8*u,INK,f,14)
}
