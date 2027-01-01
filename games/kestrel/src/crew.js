// The deck crew: they come up through a hatch when the helicopter lands, mend it, fill it and load it, then go back down.
// The repairs themselves are in sim.js. G.hold keeps the helicopter on the deck until the last of them is in the ship (Mark's wish).
const HATCH=[-50,24],HOSE=[34,-44],JOBS=['weld','engine','fuel','load'];
let crew=null,bits=[],hatch=0,close=0,weldT=0,said1=0;
// what still needs doing, by job
const need=(H,j)=>j=='fuel'?H.fuel<MAX.fuel-.5:j=='load'?H.gun<MAX.gun-1||H.rk<MAX.rk-.1:H.arm<MAX.arm-1;
// where each one stands round the helicopter, whichever way it came down. s is the side nearer to us
function spots(a){const f=[Math.cos(a),Math.sin(a)],n=[-f[1],f[0]],s=n[1]>=0?1:-1,q=(u,v)=>[f[0]*u+n[0]*v*s,f[1]*u+n[1]*v*s];return{weld:q(20,27),load:q(-6,33),engine:q(-29,22),fuel:q(2,-34)}}
function crewStep(G,dt){const H=G.H,on=H.st=='landed';
 if(crew&&(crew.G!==G||Math.abs(crew.H.x-H.x)>1&&on&&crew.H!==H))crew=null;
 if(on&&(!crew||!crew.on)){const start=G.t<.5||H.new==null&&G.lost&&!crew,S=spots(H.a),job={};H.new=0;for(const j of JOBS)job[j]=need(H,j);const busy=JOBS.some(j=>job[j]);said1=busy?1:0;
  crew={G,H,on:1,t:0,busy,men:JOBS.map((j,i)=>{const p=S[j],l=hyp(...p),o=busy?1:1.55;return{j,to:busy?p:[HATCH[0]+4+i*15,HATCH[1]+26-Math.abs(i-1)*5],x:HATCH[0],y:HATCH[1],z:start&&!busy?0:-16,wait:start&&!busy?-9:i*.22,st:start&&!busy?'wave':'up',a:1,t:rnd(3),w:0,carry:j=='load'&&job.load,job:busy&&job[j]}})};
  if(start&&!busy)for(const m of crew.men){m.x=m.to[0];m.y=m.to[1]}}
 if(crew&&crew.on&&!on){crew.on=0;for(const m of crew.men)m.st=m.z<-1?'gone':'back'}
 let open=0,work=0;
 if(crew){crew.t+=dt;for(const m of crew.men){m.t+=dt;const go=(x,y,v)=>{const dx=x-m.x,dy=y-m.y,d=hyp(dx,dy);if(d<v*dt+1){m.x=x;m.y=y;return 1}m.a=Math.atan2(dy,dx);
    // round the helicopter, not through it
    let ux=dx/d,uy=dy/d;const r=hyp(m.x,m.y);if(on&&r<30&&d>24){ux+=m.x/r*.9;uy+=m.y/r*.9}m.x+=ux*v*dt;m.y+=uy*v*dt;return 0};
   if(m.st=='up'){if((m.wait-=dt)<0){open=1;m.z=Math.min(0,m.z+dt*60);if(!m.z)m.st='out'}else open=1}
   else if(m.st=='out'){if(go(...m.to,82)){m.a=Math.atan2(-m.y,-m.x);m.st=m.job?'work':'wave';m.w=0}}
   else if(m.st=='work'){work=1;m.w+=dt;if(m.j=='load'&&m.carry&&m.w>.45){m.carry=0;snd(G,'clank',H.x,H.y)}
    if(m.j=='load'&&m.w>.8&&need(H,'load')){m.st='fetch'}else if(m.w>1.7&&!need(H,m.j)){m.job=0;m.st='wave';m.t=rnd(1)}
    if(m.j=='weld'){if(Math.random()<dt*34)for(let i=0;i<3;i++)bits.push({x:m.x*.72,y:m.y*.72,z:11,vx:rnd(46,-46),vy:rnd(40,-24),vz:rnd(70,14),t:rnd(.55,.25)});if((weldT-=dt)<0){weldT=.33;snd(G,'weld',H.x,H.y)}}
    if(m.j=='engine'&&(m.k=(m.k||0)-dt)<0){m.k=.42;snd(G,'ratchet',H.x,H.y)}}
   else if(m.st=='fetch'){if(go(HATCH[0]+9,HATCH[1],92)){m.carry=1;m.st='out'}open=1}
   else if(m.st=='back'){open=1;if(go(...HATCH,120))m.st='down'}
   else if(m.st=='down'){open=1;m.z-=dt*60;if(m.z<-18)m.st='gone'}
   if(m.st=='wave'&&on)m.a=Math.atan2(-m.y,-m.x)*0+1.2}
  if(on&&said1&&crew.t>1&&!work&&!JOBS.some(j=>need(H,j))&&crew.men.every(m=>m.st=='wave')){said1=0;if(!G.men.some(m=>m.st=='aboard'||m.st=='out')){G.ev.push(['note','Repaired']);snd(G,'item')}crew.end=crew.t+.8}
  if(on&&(crew.end&&crew.t>crew.end||crew.busy&&crew.t>20)){crew.end=0;crew.busy=crew.t>20?0:crew.busy;for(const m of crew.men)if(m.st!='gone'&&m.st!='down'){m.st='back';m.carry=0}}
  if(!on&&crew.men.every(m=>m.st=='gone'))crew=null}
 const held=G.hold;G.hold=!!(on&&crew?.busy&&crew.men.some(m=>m.st!='gone'));if(held&&!G.hold&&on)G.ev.push(['note','Clear to take off']);
 hatch+=clamp(open-hatch,-dt*3,dt*6);
 for(let i=bits.length;i--;){const b=bits[i];b.t-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vz-=260*dt;if(b.z<0){b.z=0;b.vz*=-.4}if(b.t<0)bits.splice(i,1)}
 // the picture moves in a little while they work, so they can be seen
 close+=((on&&crew?.busy&&G.hold?1:0)-close)*Math.min(1,dt*(on?2.6:4.5))}
// places on the deck, on the screen
const dk=(x,y,z=0)=>[Math.round(PAD.x+x-ox),Math.round((PAD.y+y)*KY-(PAD.z+z)*KZ-oy)];
// far: what is behind the helicopter. near: what is in front, and the sparks
function drawCrew(G,near){if(!crew&&hatch<.02)return;const H=G.H;
 if(!near&&hatch>.02){const[X,Y]=dk(...HATCH);g.fillStyle='#17131a';g.fillRect(X-8,Y-4,17,9);g.fillStyle='#ff8a2e';g.fillRect(X-8,Y-5,17,1);g.fillRect(X-9,Y-4,1,9);g.fillRect(X+9,Y-4,1,9);g.fillStyle='#5a5560';const w=Math.round(16*(1-hatch));if(w)g.fillRect(X-8+16-w,Y-4,w,9);g.fillStyle='#8a8490';g.fillRect(X+9,Y-4-Math.round(hatch*7),2,Math.round(hatch*7)+8)}
 if(crew){const L=crew.men.filter(m=>m.st!='gone'&&(m.y>=0)==near).sort((a,b)=>a.y-b.y);
  const f=crew.men.find(m=>m.j=='fuel');if(!near&&f&&f.st=='work'){const[a,b]=dk(...HOSE),[c,d]=dk(f.x,f.y,8),[e,h]=dk(f.x*.35,f.y*.35,14);for(const[w,k]of[[4,'#1a1418'],[2,(f.t*5|0)%2?'#ffb52e':'#e89a1e']]){g.strokeStyle=k;g.lineWidth=w;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo((a+c)/2,Math.max(b,d)+13,c,d);g.lineTo(e,h);g.stroke()}g.fillStyle='#d8452a';g.fillRect(a-3,b-6,7,8);g.fillStyle='#fff3dc';g.fillRect(a-1,b-4,3,2)}
  for(const m of L){const run=m.st=='out'||m.st=='back'||m.st=='fetch',b=(m.t*8|0)%2,i=run?(m.carry?10:3)+b:m.st=='work'?(m.j=='weld'?6+(m.t*4|0)%2:m.j=='engine'?8+(m.t*5|0)%2:m.j=='load'?m.carry?10:8:5):m.st=='wave'?1+(m.t*3|0)%2:0;
   const[X,Y]=dk(m.x,m.y);g.save();if(m.z<0){g.beginPath();g.rect(X-20,Y-40,40,43);g.clip()}else{g.globalAlpha=.4;g.fillStyle='#1b1720';g.fillRect(X-5,Y-1,12,3);g.globalAlpha=1}mover('crew',i*8+dirOf(m.a,8),PAD.x+m.x,PAD.y+m.y,PAD.z+m.z);g.restore()}}
 if(near){const m=crew?.men.find(m=>m.j=='weld'&&m.st=='work');if(m&&(m.t*17|0)%3){const[X,Y]=dk(m.x*.72,m.y*.72,11);g.globalCompositeOperation='lighter';for(const[r,a]of[[26,.10],[15,.18],[7,.35]]){g.fillStyle=`rgba(130,200,255,${a})`;g.beginPath();g.ellipse(X,Y,r,r*.8,0,0,TAU);g.fill()}g.globalCompositeOperation='source-over';g.fillStyle='#fff';g.fillRect(X-2,Y-1,4,3);g.fillRect(X-1,Y-2,2,5)}
  for(const b of bits){const[X,Y]=dk(b.x,b.y,b.z);g.fillStyle=b.t>.28?'#fff6c8':b.t>.12?'#ffc13d':'#e8622a';g.fillRect(X,Y,b.t>.2?2:1,b.t>.2?2:1)}}}
