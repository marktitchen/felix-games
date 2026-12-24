/* Neon Flip: how the Overdrive levels look. Loaded before the page's own script and only draws: the rules are in levels.js. */
const OD={A:[0,240,255],B:[255,230,0],hot:[[255,47,160],[0,240,255]],mark(c,x,y,r){          // the two swap colours also have their own shapes: rings and arrows
  cx.strokeStyle=css(c?OD.B:OD.A);cx.lineWidth=Math.max(2,r*.22);cx.beginPath();if(c){cx.moveTo(x-r*.8,y+r*.5);cx.lineTo(x,y-r*.5);cx.lineTo(x+r*.8,y+r*.5)}else cx.arc(x,y,r*.6,0,TAU);cx.stroke()}};

/* ---------- scenery ---------- */
function odLayer(kind,near,g,w,h,u,r,rep){
 const dark=near?'rgba(10,4,34,.72)':'rgba(10,4,34,.4)',C=['#ff2fa0','#00f0ff','#ffe600','#9dff1f','#ff7a1f','#c04bff'];
 const lit=(c,b,f)=>{g.save();g.shadowColor=c;g.shadowBlur=b*u;g.fillStyle=g.strokeStyle=c;f();g.restore()};
 if(kind=='signs'){let x=0,n=0;while(x<w-5*u){const bw=(near?13:9)*u*(.7+r()),bh=(near?36:60)*u*(.55+r()*.7),X=x,wd=Math.min(bw,w-X),c=C[n++%6],q=r();g.fillStyle=dark;g.fillRect(X,h-bh,wd,bh);
   for(let a=X+1.6*u;a<X+wd-2.4*u;a+=2.8*u)for(let b=h-bh+3*u;b<h-3*u;b+=3.6*u)if(r()>.66){g.globalAlpha=near?.8:.4;g.fillStyle=C[(n+(r()*2|0))%6];g.fillRect(a,b,1.4*u,1.6*u);g.globalAlpha=1}
   if(near&&wd>8*u){const sx=X+wd*.2,sw=wd*.34,sy=h-bh+4*u,sh=17*u;g.fillStyle='#0b0a1f';g.fillRect(sx,sy,sw,sh);lit(c,2,()=>{g.lineWidth=.8*u;g.strokeRect(sx,sy,sw,sh);
     for(let i=0;i<3;i++){const cy=sy+sh*(.2+i*.3),k=sw*.24,cxx=sx+sw/2;g.beginPath();if((i+n)%3==0)g.arc(cxx,cy,k,0,TAU);else if((i+n)%3==1){g.moveTo(cxx-k,cy+k);g.lineTo(cxx,cy-k);g.lineTo(cxx+k,cy+k);g.closePath()}else{g.moveTo(cxx-k,cy-k);g.lineTo(cxx+k,cy);g.lineTo(cxx-k,cy+k)}g.stroke()}})}
   else if(!near)lit(c,2,()=>g.fillRect(X,h-bh,wd,.7*u));
   x+=bw+u*(near?4:.6)}}
 if(kind=='sun'){if(!near){const R0=31*u,X=w*.5,Y0=h-34*u,gr=g.createLinearGradient(0,Y0-R0,0,Y0+R0);gr.addColorStop(0,'#fff36b');gr.addColorStop(.45,'#ff8a1f');gr.addColorStop(1,'#ff1f8f');g.save();g.shadowColor='#ff7a3d';g.shadowBlur=7*u;g.fillStyle=gr;g.beginPath();g.arc(X,Y0,R0,0,TAU);g.fill();g.restore();
   g.globalCompositeOperation='destination-out';for(let i=0;i<7;i++)g.fillRect(X-R0*1.2,Y0-R0*.1+i*4.6*u,R0*2.4,(.7+i*.42)*u);g.globalCompositeOperation='source-over';
   for(let i=0;i<70;i++){g.fillStyle=`rgba(255,255,255,${.2+r()*.5})`;const s=u*(.3+r()*.5);g.fillRect(r()*w,r()*h*.4,s,s)}}
  for(let i=0;i<(near?8:10);i++){const X=(i+.2+r()*.6)*w/(near?8:10),bh=(near?26:36)*u*(.5+r()*.8),q=(near?15:12)*u;rep(X,q*1.6,()=>{g.fillStyle=near?'rgba(20,4,48,.86)':'rgba(40,6,70,.55)';g.beginPath();g.moveTo(-q,h);g.lineTo(0,h-bh);g.lineTo(q,h);g.fill();g.save();g.clip();lit(C[(i+near)%2],near?1:0,()=>{g.lineWidth=.45*u;g.globalAlpha=near?.45:.3;g.beginPath();for(let k=-3;k<4;k++){g.moveTo(0,h-bh);g.lineTo(k*q*.36,h)}for(let k=1;k<6;k++){g.moveTo(-q,h-bh+k*k*bh/30);g.lineTo(q,h-bh+k*k*bh/30)}g.stroke()});g.restore();lit(C[(i+near)%2],near?1.5:0,()=>{g.lineWidth=.8*u;g.globalAlpha=near?.7:.45;g.beginPath();g.moveTo(-q,h);g.lineTo(0,h-bh);g.lineTo(q,h);g.stroke()})})}}
 if(kind=='core'){const n=near?15:24;for(let i=0;i<n;i++){const c=C[[1,3,5,0][i%4]],X=(i+.2+r()*.5)*w/n,y=h*(near?.32+r()*.3:.05+r()*.35),k=(near?6:4)*u,d=r()>.5?1:-1;rep(X,k*4,()=>{g.fillStyle=dark;g.fillRect(-k*.7,y,k*1.4,h-y);lit(c,near?2:0,()=>{g.globalAlpha=near?.5:.3;g.lineWidth=(near?.9:.6)*u;g.beginPath();g.moveTo(0,h);g.lineTo(0,y+k*2);g.lineTo(d*k,y+k);g.lineTo(d*k,y);g.stroke();g.beginPath();g.arc(d*k,y-k*.35,k*.35,0,TAU);g.fill()})})}
  if(near)for(let i=0;i<5;i++){const X=(i+.5)*w/5,s=11*u;rep(X,s,()=>{const y=h*.16+(i%2)*h*.14,c=C[[1,3,0][i%3]];g.fillStyle='rgba(10,4,34,.8)';g.fillRect(-s/2,y,s,s);lit(c,2,()=>{g.lineWidth=.8*u;g.strokeRect(-s/2,y,s,s);g.fillRect(-s*.18,y+s*.32,s*.36,s*.36);for(let k=0;k<4;k++)for(const e of[-1,1]){g.fillRect(-s*.38+k*s*.23,y+(e<0?-s*.16:s*1.04),s*.07,s*.12)}})})}}
 if(kind=='dawn'){if(!near){for(let i=0;i<8;i++){const X=(i+r()*.7)*w/8,y=h*(.12+r()*.36),q=(9+r()*10)*u;rep(X,q*2.4,()=>{g.fillStyle='rgba(255,255,255,.1)';for(const[a,b,k]of[[-1,0,.5],[0,-.22,.7],[.9,.02,.46]]){g.beginPath();g.ellipse(a*q,y+b*q,q*k*1.5,q*k*.42,0,0,TAU);g.fill()}})}}
  for(let l=0;l<(near?2:3);l++){const top=near?.62+l*.16:.42+l*.14,a=.05-l*.008,pts=[];for(let i=0;i<=60;i++){const t=i/60*TAU;pts.push([i/60*w,h*(top+a*Math.sin(t*(2+l)+l*2)+a*.7*Math.sin(t*(5+l)+l)+a*.3*Math.sin(t*11+l*3))])}
   const line=()=>{g.beginPath();pts.forEach(p=>g.lineTo(...p))};line();g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.fillStyle=near?`rgba(12,6,44,${.6+l*.16})`:`rgba(24,10,70,${.26+l*.1})`;g.fill();lit(C[(l*2+near)%2?1:5],near?1.4:.6,()=>{g.globalAlpha=near?.7:.35;g.lineWidth=(near?.7:.45)*u;line();g.stroke()})}
  if(near)for(let i=0;i<16;i++){const X=(i+r()*.7)*w/16,b=(7+r()*9)*u,y=h*(.8+r()*.1);rep(X,b,()=>{g.fillStyle='rgba(10,4,34,.9)';for(let k=0;k<3;k++){g.beginPath();g.moveTo(0,y-b*(1-k*.22));g.lineTo(-b*(.2+k*.1),y-b*(.45-k*.24));g.lineTo(b*(.2+k*.1),y-b*(.45-k*.24));g.fill()}g.fillRect(-.4*u,y,.8*u,h-y)})}}
 if(kind=='throne'){if(!near){for(let i=0;i<14;i++){const a=i*TAU/14;g.fillStyle=i%2?'rgba(255,255,255,.1)':'rgba(10,4,34,.22)';g.beginPath();g.moveTo(w/2,h*.55);g.arc(w/2,h*.55,h*1.1,a,a+TAU/14);g.fill()}
   for(let i=0;i<40;i++){g.fillStyle=C[i%6];g.globalAlpha=.7;const s=u*(.8+r()*1.6);g.fillRect(r()*w,r()*h*.8,s,s);g.globalAlpha=1}}
  for(let i=0;i<(near?5:7);i++){const X=(i+.5)*w/(near?5:7),q=(near?8:7)*u,b=(near?24:40)*u*(1+(i%2)*.35),top=b+(near?20:18)*u,c=C[(i*2+(near?0:1))%6];rep(X,q*2.2,()=>{g.fillStyle=dark;g.fillRect(-q,h-b,q*2,b);for(let a=0;a<4;a++)for(let k=0;k<b/(q*.5);k++)if((a+k)%2){g.fillStyle='rgba(255,255,255,.1)';g.fillRect(-q+a*q*.5,h-b+k*q*.5,q*.5,Math.min(q*.5,b-k*q*.5))}
    for(const d of[-1,0,1]){g.fillStyle=d?dark:c;g.globalAlpha=d?1:near?.85:.45;g.beginPath();g.moveTo(d*q-q*.7,h-b);g.quadraticCurveTo(d*q*1.1,h-top,d*q*1.9,h-top+(d?6*u:-3*u));g.quadraticCurveTo(d*q*1.5,h-b-4*u,d*q+q*.7,h-b);g.fill();lit('#ffe600',near?2:0,()=>{g.beginPath();g.arc(d*q*1.9,h-top+(d?6*u:-3*u),1.7*u,0,TAU);g.fill()});g.globalAlpha=1}
    lit(c,near?2:0,()=>{g.globalAlpha=near?1:.5;g.beginPath();g.moveTo(-q*.55,h-b*.62);g.lineTo(-q*.1,h-b*.5);g.lineTo(-q*.55,h-b*.44);g.moveTo(q*.55,h-b*.62);g.lineTo(q*.1,h-b*.5);g.lineTo(q*.55,h-b*.44);g.fill()})})}}
}

/* ---------- the level ---------- */
/** Behind everything that can be hit: the sky colour spreading out from the hero, streaks of light and the Glitch King. */
OD.sky=(L,b)=>{if(L.scene=='dawn')OD.night(b/L.end);const c=L.cols.findLast(c=>c[0]<=b),t=c[0]?(b-c[0])/1.6:1;
 if(t<1){const r=ease(t)*Math.hypot(W,H),g=cx.createRadialGradient(PX*S,H*.5,r*.7,PX*S,H*.5,r);g.addColorStop(0,css(rgb(c[2]),.5*(1-t)));g.addColorStop(1,css(rgb(c[2]),0));cx.fillStyle=g;cx.beginPath();cx.arc(PX*S,H*.5,r,0,TAU);cx.fill()}
 cx.globalCompositeOperation='lighter';for(let i=0;i<18;i++){const k=1.2+(i*37%10)*.16,l=W*(.05+(i*53%10)*.012),x=W+l-((b*L.v*S*k*.55+i*W*.37)%(W+l*2)),y=H*((i*.618)%1)*.72;const g=cx.createLinearGradient(x,0,x+l,0),q=OD.hot[i%2];g.addColorStop(0,css(q,.55));g.addColorStop(1,css(q,0));cx.fillStyle=g;cx.fillRect(x,y,l,2.5)}cx.globalCompositeOperation='source-over'};
/** The sky of the long level: stars and northern lights that fade as the sun comes up. p: how much of the level is done */
OD.night=p=>{const dark=clamp(1-(p-.35)/.4,0,1),r=rng(5);if(dark>0){for(let i=0;i<90;i++){const x=((r()-p*.5)%1+1)%1*W,y=r()*H*.6,s=1+r()*2;cx.fillStyle=`rgba(255,255,255,${dark*(.35+.45*r())})`;cx.fillRect(x,y,s,s)}
  cx.globalCompositeOperation='lighter';for(let k=0;k<3;k++){const c=[OD.hot[1],[120,80,255],OD.hot[0]][k],y0=H*(.12+k*.07);const g=cx.createLinearGradient(0,y0-H*.06,0,y0+H*.3);g.addColorStop(0,css(c,0));g.addColorStop(.25,css(c,.3*dark));g.addColorStop(1,css(c,0));cx.fillStyle=g;cx.beginPath();const f=x=>Math.sin(x*5+clock*.25+k*2)*H*.045+Math.sin(x*11-clock*.17+k)*H*.02;for(let i=0;i<=24;i++)cx.lineTo(i/24*W,y0+f(i/24)-H*.05);for(let i=24;i>=0;i--)cx.lineTo(i/24*W,y0+f(i/24)+H*.3);cx.fill()}cx.globalCompositeOperation='source-over'}
 const up=ease(clamp((p-.5)/.5,0,1));if(up>0){const x=W*.62,y=GY-H*(.02+up*.44)+H*.12,q=H*.15,sun=cx.createLinearGradient(0,y-q,0,y+q);shine([255,190,90],x,y,H*(.35+up*.45),.8*up);sun.addColorStop(0,'#fff6b0');sun.addColorStop(1,'#ff9a4a');cx.fillStyle=sun;cx.beginPath();cx.arc(x,y,q,0,TAU);cx.fill()}};
/** The Glitch King's head, about two units wide. mouth: 0 shut to 1 wide open. */
function kingHead(g,t,mouth){const O='#0b0a1f',w=Math.sin(t*2.2)*.06,part=(c,f)=>{g.beginPath();f();g.fillStyle=c;g.fill();g.stroke()};g.lineJoin='round';g.lineWidth=.055;g.strokeStyle=O;
 for(const[d,c]of[[-1,'#ff2fa0'],[1,'#00d8ff']]){part(c,()=>{g.moveTo(d*.08,-.5);g.quadraticCurveTo(d*.6,-1.5,d*1.25+w,-.85);g.quadraticCurveTo(d*.85,-.95,d*.82,-.2)});part('#ffe600',()=>g.arc(d*1.25+w,-.82,.14,0,TAU))}
 part('#8a2bff',()=>{g.moveTo(-.42,-.5);g.quadraticCurveTo(-.2,-1.35,w*2,-1.62);g.quadraticCurveTo(.2,-1.2,.42,-.5)});part('#ffe600',()=>g.arc(w*2,-1.64,.15,0,TAU));
 part('#f4eaff',()=>{g.moveTo(-.82,-.45);g.quadraticCurveTo(0,-.72,.82,-.45);g.quadraticCurveTo(.9,.35,0,.98);g.quadraticCurveTo(-.9,.35,-.82,-.45)});
 g.save();g.clip();g.fillStyle='#c9a8ff';g.fillRect(0,-1,1,2);g.fillStyle='#ff2fa0';g.fillRect(-.9,.02,.36,.07);g.fillStyle='#00d8ff';g.fillRect(.5,.1,.4,.06);g.restore();
 for(const d of[-1,1]){part(O,()=>{g.moveTo(d*.64,-.42);g.lineTo(d*.12,-.16);g.quadraticCurveTo(d*.3,.12,d*.6,-.06);g.closePath()});g.fillStyle=mouth>.5?'#ff2f4d':'#ffe600';g.beginPath();g.arc(d*.4-.05,-.13,.08+mouth*.03,0,TAU);g.fill()}
 const m=.1+mouth*.32;part(O,()=>{g.moveTo(-.56,.2);g.quadraticCurveTo(0,.3,.56,.2);g.quadraticCurveTo(.36,.3+m,0,.34+m);g.quadraticCurveTo(-.36,.3+m,-.56,.2)});
 g.fillStyle='#fff';g.beginPath();for(let i=0;i<6;i++){const x=-.42+i*.14;g.moveTo(x,.25);g.lineTo(x+.07,.25+m*.45);g.lineTo(x+.14,.25)}g.fill();if(mouth>.15){g.fillStyle=`rgba(255,47,160,${mouth})`;g.beginPath();g.arc(0,.32+m*.5,m*.32,0,TAU);g.fill()}}
OD.kingAt=(L,b)=>{const k=L.king;if(!k||b<k[0]-1||b>k[1]-.5)return null;const t=ease(clamp((b-k[0]+1)/2,0,1)),u=L.beams.find(q=>q.b>b-.2),near=u?clamp(1-(u.b-b),0,1):0;return{x:W*(1.25-.43*t)+Math.sin(b*.8)*S*.3,y:H*.43+Math.sin(b*TAU/8)*S*.35,k:H*.2,near}};
OD.king=(L,b)=>{const q=OD.kingAt(L,b);if(!q)return;shine(OD.hot[0],q.x,q.y,q.k*2.2,.5+q.near*.3);cx.save();cx.translate(q.x,q.y);cx.rotate(Math.sin(b*TAU/16)*.08);cx.scale(q.k,q.k);kingHead(cx,clock,q.near);cx.restore()};

/** Canyons, colour walls, swinging lights. */
OD.world=(L,s,b,X,Y,pulse)=>{const v=L.v,ba=(X.from-1)/v,bb=(X.to+1)/v,hot=OD.hot,line=css(mix(hot[0],W3,.65));
 for(const c of L.canyons){const a=Math.max(ba,c.b0-1),z=Math.min(bb,c.b1);if(z<=a)continue;const B=c.p.map(p=>p[0]).filter(q=>q>a&&q<z);for(let q=a;q<z;q+=.12)B.push(q);B.push(z);B.sort((p,q)=>p-q);const M=B.map(q=>[X(q*v),L.middle(q)]);
  for(const d of[1,-1]){const e=M.map(([x,m])=>[x,Y(m.y+d*m.w/2)]),edge=()=>{cx.beginPath();e.forEach(([x,y])=>cx.lineTo(x,y))},far=d>0?-60:H+60;edge();cx.lineTo(M.at(-1)[0],far);cx.lineTo(M[0][0],far);cx.closePath();const g=cx.createLinearGradient(0,Y(4)-d*S*1.5,0,far);g.addColorStop(0,css(mix(deep,INK,.35),.96));g.addColorStop(1,css(mix(neon,INK,.72),.96));cx.fillStyle=g;cx.fill();
   cx.save();cx.clip();cx.strokeStyle=css(neon,.35);cx.lineWidth=S*.1;for(let k=1;k<4;k++){cx.beginPath();e.forEach(([x,y])=>cx.lineTo(x,y-d*S*k*.8));cx.stroke()}cx.restore();
   cx.lineJoin='round';for(const[w,q]of[[S*.55,css(hot[d>0?0:1],.22+pulse*.12)],[S*.22,css(hot[d>0?0:1],.95)],[3,'#fff']]){edge();cx.lineWidth=w;cx.strokeStyle=q;cx.stroke()}}}
 for(const k of L.walls){if(k.x<X.from||k.x>X.to)continue;const x=X(k.x),c=k.c?OD.B:OD.A,ok=k.c==s.c,near=k.x-b*v,t=Y(5.4),y=Y(0),w=S*.62;if(near<-.5&&!run.crash){cx.globalAlpha=clamp(1+(near+.5)/3,0,1)}
  shine(c,x,(t+y)/2,S*2.6,ok?.25:.5);cx.fillStyle=css(c,ok?.22:.62);cx.fillRect(x-w/2,t,w,y-t);cx.strokeStyle=css(mix(c,W3,.4));cx.lineWidth=ok?2:4;cx.strokeRect(x-w/2,t,w,y-t);for(let i=0;i<5;i++)OD.mark(k.c,x,t+(i+.5)*(y-t)/5,S*.24);cx.globalAlpha=1}
 for(const k of L.spikes){if(k.c==null||k.x<X.from||k.x>X.to)continue;OD.mark(k.c,X(k.x),Y(k.y+1.35),S*.2)}
 const next=L.anchors[s.m=='swing'?s.used+1:0];
 for(const k of L.anchors){if(k.x<X.from||k.x>X.to||k.land)continue;const x=X(k.x),y=Y(k.y),on=s.hook==k,me=k==next||on,c=on?W3:hot[0];shine(hot[0],x,y,S*(me?2.2:1.3)*(1+pulse*.15),me?.9:.5);cx.strokeStyle=css(hot[0],.6);cx.lineWidth=4;cx.beginPath();cx.moveTo(x,-60);cx.lineTo(x,y-S*.4);cx.stroke();
  cx.fillStyle='#0b0a1f';cx.strokeStyle=css(mix(c,W3,.3));cx.lineWidth=S*.15;cx.beginPath();for(let i=0;i<6;i++){const a=i*TAU/6+clock*(me?1.5:.4);cx.lineTo(x+Math.cos(a)*S*.52,y+Math.sin(a)*S*.52)}cx.closePath();cx.fill();cx.stroke();cx.fillStyle=css(c);cx.beginPath();cx.arc(x,y,S*.2,0,TAU);cx.fill();
  const q=k.b-.5-b;if(me&&!on&&q>-.3&&q<1.2){cx.globalAlpha=1-Math.max(0,q)/1.2;cx.strokeStyle='#fff';cx.lineWidth=3;cx.beginPath();cx.arc(x,y,S*.6+Math.max(0,q)*S*1.3,0,TAU);cx.stroke();cx.globalAlpha=1}}};
OD.rope=(s,x,y,X,Y)=>{if(!s.hook)return;const hx=X(s.hook.x),hy=Y(s.hook.y);for(const[w,c]of[[S*.3,css(OD.hot[1],.3)],[S*.12,css(OD.hot[1])],[2.5,'#fff']]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.moveTo(x,y-S*.2);cx.lineTo(hx,hy);cx.stroke()}};
/** The dart the hero rides through a canyon. */
OD.dart=()=>{cx.strokeStyle='#fff';cx.lineWidth=3;cx.fillStyle=css(OD.hot[1]);cx.beginPath();cx.moveTo(S*.72,0);cx.lineTo(-S*.6,-S*.42);cx.lineTo(-S*.3,0);cx.lineTo(-S*.6,S*.42);cx.closePath();cx.fill();cx.stroke();cx.fillStyle=css(OD.hot[0]);cx.beginPath();cx.moveTo(S*.72,0);cx.lineTo(-S*.6,S*.42);cx.lineTo(-S*.3,0);cx.fill()};
OD.aura=(s,x,y)=>{const c=s.c?OD.B:OD.A,r=S*.92;shine(c,x,y,S*1.9,.8);cx.strokeStyle=css(c);cx.lineWidth=S*.13;cx.beginPath();cx.arc(x,y,r,0,TAU);cx.stroke();cx.strokeStyle='#fff';cx.lineWidth=2;cx.stroke();for(let i=0;i<3;i++){const a=clock*3+i*TAU/3;OD.mark(s.c,x+Math.cos(a)*r,y+Math.sin(a)*r,S*.2)}};
/** Lasers: thin lines for a beat as a warning, then the shot. It swells and fades, so nothing flashes. */
OD.beams=(L,b,X,Y)=>{const q=OD.kingAt(L,b),x1=q?q.x-q.k*.3:W+60;for(const k of L.beams){const t=b-k.b;if(t<-1.15||t>.55)continue;const y0=Y(k.y1),h=(k.y1-k.y0)*S,c=OD.hot[0];
  if(t<0){const a=ease(1+t/1.15);cx.fillStyle=css(c,.1+a*.16);cx.fillRect(-60,y0,x1+60,h);cx.strokeStyle=css(mix(c,W3,.5),.35+a*.6);cx.lineWidth=2+a*2;cx.setLineDash([S*.4,S*.25]);cx.lineDashOffset=clock*S*4;cx.strokeRect(-70,y0+3,x1+70,h-6);cx.setLineDash([]);continue}
  const a=t<.08?t/.08:1-ease(clamp((t-.16)/.39,0,1)),g=cx.createLinearGradient(0,y0,0,y0+h);g.addColorStop(0,css(c,.25*a));g.addColorStop(.2,css(c,.9*a));g.addColorStop(.5,css(mix(c,W3,.75),.9*a));g.addColorStop(.8,css(c,.9*a));g.addColorStop(1,css(c,.25*a));cx.fillStyle=g;cx.fillRect(-60,y0,x1+60,h)}};

/* ---------- the tunnel, seen from behind ----------
   The stripes run lengthways, so rushing through it never makes the picture blink. Only thin rings fly past. */
OD.inside=(L,b)=>{const i=L.modes.findLastIndex(m=>m.b<=b),m=L.modes[i];if(m.m!='tunnel')return 0;const z=L.modes[i+1]?.b??1e9;return Math.min(1,(b-m.b)/.7+.02,(z-b)/.5+.02)};
OD.tube=(L,b)=>{const R0=Math.min(H*.47,W*.4),q=d=>1/Math.max(.12,1+d*.8),sway=calm?0:1,bx=Math.sin(b*.21)*W*.16*sway,by=Math.sin(b*.29+1)*H*.13*sway,turn=Math.sin(b*TAU/32)*.5*sway;
 return{at:(d,y,r=1)=>{const k=q(d),a=Math.PI/2-y/TUBE*TAU+turn;return[W/2+bx*(1-k)+Math.cos(a)*R0*k*r,H*.52+by*(1-k)+Math.sin(a)*R0*k*r]},c:d=>{const k=q(d);return[W/2+bx*(1-k),H*.52+by*(1-k),R0*k]},ang:y=>Math.PI/2-y/TUBE*TAU+turn}};
OD.tunnel=(L,s,b,pulse,blink)=>{const k=OD.inside(L,b),T=OD.tube(L,b),hot=OD.hot,n=TUBE;cx.save();if(k<1){cx.beginPath();cx.arc(W/2,H*.52,ease(k)*Math.hypot(W,H)*.6,0,TAU);cx.clip()}
 cx.fillStyle=css(mix(deep,INK,.5));cx.fillRect(-60,-60,W+120,H+120);const[fx,fy]=T.c(9);shine(mix(neon,W3,.4),fx,fy,H*.3,.9);
 const step=.75,first=Math.ceil((b-1)/step);
 for(let i=first+13;i>=first-1;i--){const d0=i*step-b,d1=d0+step;if(d1<-1)continue;const near=clamp(1-d0/9,0,1);
  for(const o of[0,1]){cx.beginPath();for(let w=0;w<n;w++){if((w&1)!=o)continue;const p=[T.at(d0,w),T.at(d0,w+1),T.at(d1,w+1),T.at(d1,w)];p.forEach((e,j)=>j?cx.lineTo(...e):cx.moveTo(...e));cx.closePath()}cx.fillStyle=o?css(mix(deep,neon,.2+.42*near)):css(mix(deep,neon,.05+.12*near));cx.fill()}}
 for(let i=first+13;i>=first-1;i--){const d0=i*step-b;if(d0<-1)continue;const near=clamp(1-d0/9,0,1);if(i%4==0){const[x,y,r]=T.c(d0);cx.strokeStyle=css(hot[i/4&1],.35+near*.5);cx.lineWidth=2+near*near*8;cx.beginPath();cx.arc(x,y,r,0,TAU);cx.stroke()}}
 cx.strokeStyle=css(mix(neon,W3,.4),.3);cx.lineWidth=2;cx.beginPath();for(let w=0;w<n;w++){cx.moveTo(...T.at(9,w));cx.lineTo(...T.at(-.9,w))}cx.stroke();
 for(let i=L.gates.length;i--;){const g=L.gates[i],d=g.b-b;if(d>7||d<-.55)continue;const a=d<0?1+d/.55:clamp((7-d)/1.5,0,1),c=hot[i&1],m=g.c.length;cx.globalAlpha=a;
  for(let j=0;j<m;j++){const from=g.c[j]+g.g/2,to=g.c[j]+TUBE/m-g.g/2,p=[],N=Math.max(3,Math.round((to-from)*1.5));for(let e=0;e<=N;e++)p.push(T.at(d,from+(to-from)*e/N));for(let e=N;e>=0;e--)p.push(T.at(d,from+(to-from)*e/N,.45));
   cx.beginPath();p.forEach(e=>cx.lineTo(...e));cx.closePath();cx.fillStyle=css(c,.82);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=clamp(5-d,1.5,5);cx.stroke();
   for(const e of[from,to]){const[x,y]=T.at(d,e,.95);shine(W3,x,y,clamp(S*.5/(1+d*.8),2,S),.6)}}
  cx.globalAlpha=1}
 if(trail.length>2&&!run.crash){cx.lineCap='round';cx.lineJoin='round';for(const[c,w,o]of[[hot[1],.3,.4],[W3,.08,.9]]){cx.strokeStyle=css(c,o);cx.lineWidth=S*w;cx.beginPath();trail.forEach(p=>{const d=(p.x-b*L.v)/L.v;if(d>-.8)cx.lineTo(...T.at(d,p.y-.5,.8))});cx.stroke()}}
 const[x,y]=T.at(0,s.y,.82);OD.me=[x,y];if(!run.crash){shine(hot[1],x,y,S*1.8,.8);cx.save();cx.globalAlpha=blink;cx.translate(x,y);cx.rotate(T.ang(s.y)-Math.PI/2-(s.held?.3:-.3));cx.scale(S*1.15,S*1.15);person(cx,save.skin,clock,s.held?1:-1,run.heat>0);cx.restore()}
 cx.restore()};
