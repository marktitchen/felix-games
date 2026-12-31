// All the music and effects are made here by sums when the page opens, so nothing has to download except the radio voice.
let ac=null,out=null,bus={},bufs={},voiceBuf=null,raw={},SR=32000,quiet={music:.75,fx:1};
const early={},soundFile=u=>early[u]??=(async()=>{const r=await fetch(u);if(!r.ok)throw 0;const b=await r.arrayBuffer(),o=new(self.OfflineAudioContext||self.webkitOfflineAudioContext)(2,1,48000);return new Promise((ok,no)=>{const p=o.decodeAudioData(b,ok,no);if(p?.catch)p.catch(no)})})().catch(e=>{delete early[u];throw e});
soundFile('voice.mp3').then(b=>voiceBuf=b).catch(()=>{});
const make=(s,f)=>{const a=new Float32Array(s*SR|0);let n1=0,n2=0;for(let i=0;i<a.length;i++){const t=i/SR,w=Math.random()*2-1;n1+=(w-n1)*.12;n2+=(w-n2)*.03;a[i]=f(t,w,n1*3,n2*6,i/a.length)}return a};
const S1=x=>Math.sin(x*6.28318),sq=x=>x%1<.5?1:-1,X=Math.exp;
const FXS={
 gun:()=>make(.09,(t,w,a)=>(w*.5+a+S1(170*t-500*t*t)*.7)*X(-t*48)*.5),
 foegun:()=>make(.11,(t,w,a)=>(a*1.4+S1(110*t)*.5)*X(-t*38)*.45),rifle:()=>make(.12,(t,w)=>w*X(-t*50)*.4),click:()=>make(.03,(t,w)=>w*X(-t*160)*.4),
 clank:()=>make(.12,(t,w)=>(sq(910*t)+sq(1430*t))*X(-t*38)*.12),thud:()=>make(.2,(t,w,a)=>a*X(-t*18)*.6),
 rocket:()=>make(.7,(t,w,a,b)=>(a*.9+w*.16)*Math.min(1,t*20)*X(-t*4.4)*.8),missile:()=>make(.9,(t,w,a,b)=>(a+S1(300*t+260*t*t)*.12)*Math.min(1,t*8)*X(-t*3)*.7),
 boom:()=>make(.9,(t,w,a,b)=>Math.tanh((b*1.5+a*.8*X(-t*7)+S1(70*t-30*t*t)*X(-t*6))*X(-t*4.2)*2.2)*.75),
 bigboom:()=>make(2,(t,w,a,b)=>Math.tanh((b*2+a*X(-t*5)+S1(52*t-10*t*t)*1.3*X(-t*3))*X(-t*2.1)*2.4)*.95),
 hit:()=>make(.22,(t,w,a)=>(a+sq(190*t)*.35)*X(-t*18)*.6),fall:()=>make(2.2,(t)=>(S1(620*t-190*t*t)*.22+sq(310*t-95*t*t)*.07)*(1-t/2.2)),
 lift:()=>make(.6,(t,w,a,b)=>b*Math.sin(t/.6*3.14)*.7),land:()=>make(.3,(t,w,a,b)=>(b+S1(80*t))*X(-t*14)*.5),
 winch:()=>make(.8,(t,w,a)=>(sq(88*t)*.09+sq(131*t)*.05+a*.08)*(t<.72?1:0)),
 weld:()=>make(.36,(t,w,a)=>(Math.random()<.25?w:0)*.16*Math.sin(t/.36*3.14)+sq(100*t)*.03*Math.sin(t/.36*3.14)),ratchet:()=>make(.2,(t,w)=>w*X(-((t*26)%1)*9)*(t<.16?.16:0)),
 pick:()=>make(.34,t=>(sq((t<.09?440:t<.18?554:659)*t)*.16)*X(-Math.max(0,t-.2)*20)),item:()=>make(.3,t=>sq((t<.08?330:t<.16?494:660)*t)*.15*X(-Math.max(0,t-.16)*18)),
 saved:()=>make(.5,t=>(sq((t<.1?523:t<.2?659:784)*t)*.13+S1((t<.1?1046:t<.2?1318:1568)*t)*.1)*X(-Math.max(0,t-.2)*8)),
 beep:()=>make(.09,t=>sq(1180*t)*.13),low:()=>make(.16,t=>sq(520*t)*.12),horn:()=>make(3,(t,w,a,b)=>Math.tanh((S1(58*t)+S1(87.500*t)*.8+sq(58.4*t)*.4)*1.6)*Math.min(1,t*4)*Math.min(1,(3-t)*1.4)*.6),
 crackle:()=>make(1.5,(t,w)=>(Math.random()<.02+t*.05?w:0)*.35+S1((900+500*t)*t)*.03*t),thunder:()=>make(2.6,(t,w,a,b)=>Math.tanh((w*X(-t*30)*1.4+b*2.6*X(-t*1.5)*(.6+.4*S1(3.1*t))+a*X(-t*6))*1.8)*.9),
 wind:()=>make(4,(t,w,a,b)=>(a*.35+b*.5)*(.6+.4*S1(.7*t))*Math.sin(t/4*3.14)*.8),
 ui:()=>make(.06,t=>sq(660*t)*.12*X(-t*30)),
 rotor:()=>{const f=11,s=1;return make(s,(t,w,a,b)=>{const p=(t*f)%1;return(b*1.1+a*.25)*(.25+.9*X(-p*5.5))*.6})},
};
// --- the tune: 16 bars in D minor for FM synth, made as two layers. The second fades in when there is danger.
const BARS=16,hz=n=>440*2**((n-69)/12);
const SONGS={
1:{bpm:122,ROOT:[38,38,34,36,38,41,43,45,38,38,34,36,31,34,36,33],TH:[3,3,4,4,3,4,3,4,3,3,4,4,3,4,4,4],BL:[0,,0,12,,0,10,,0,,0,12,,7,10,12],K:[0,3,6,10],arp:3.5,
 LEAD:[[0,6,74],[6,2,77],[8,6,76],[14,2,72],[16,10,69],[28,4,72],[32,6,74],[38,2,77],[40,4,81],[44,4,79],[48,10,76],[60,4,72],[64,6,74],[70,2,76],[72,6,77],[78,2,79],[80,8,81],[88,8,77],[96,6,79],[102,2,77],[104,4,76],[108,4,74],[112,12,73],
  [128,3,81],[131,3,79],[134,2,77],[136,6,74],[144,3,81],[147,3,84],[150,2,82],[152,8,81],[160,3,82],[163,3,81],[166,2,77],[168,6,74],[176,8,76],[184,8,79],[192,3,82],[195,3,81],[198,2,79],[200,8,74],[208,4,77],[212,4,82],[216,8,81],[224,8,79],[232,8,76],[240,14,73]]},
2:{bpm:106,ROOT:[33,33,41,40,33,33,38,40,41,43,36,33,38,41,40,40],TH:[3,3,4,4,3,3,3,4,4,4,4,3,3,4,4,4],BL:[0,,,0,,,0,12,,0,,7,,,12,10],K:[0,6,10],arp:2,
 LEAD:[[0,10,76],[10,6,74],[16,12,72],[28,4,71],[32,8,69],[40,8,72],[48,14,71],[64,10,76],[74,6,79],[80,12,81],[92,4,79],[96,6,77],[102,6,76],[108,4,74],[112,14,76],[128,4,81],[132,4,84],[136,8,81],[144,4,83],[148,4,86],[152,8,83],[160,6,84],[166,6,83],[172,4,79],[176,12,81],[188,4,76],[192,6,77],[198,6,81],[204,4,86],[208,8,84],[216,8,81],[224,10,83],[234,6,80],[240,14,76]]},
3:{bpm:134,ROOT:[40,40,36,38,40,43,45,35,36,38,43,40,36,38,35,35],TH:[3,3,4,4,3,4,3,4,4,4,4,3,4,4,4,4],BL:[0,0,12,0,0,12,0,7,0,0,12,0,10,12,7,12],K:[0,4,8,12],arp:7,
 LEAD:[[0,2,76],[2,2,79],[4,4,83],[8,8,81],[16,2,79],[18,2,78],[20,4,76],[24,8,71],[32,2,72],[34,2,76],[36,4,79],[40,8,76],[48,2,74],[50,2,78],[52,4,81],[56,8,78],[64,4,79],[68,4,83],[72,8,88],[80,4,86],[84,4,83],[88,8,79],[96,4,81],[100,4,84],[104,8,81],[112,6,78],[118,10,75],[128,8,84],[136,4,83],[140,4,79],[144,8,81],[152,4,78],[156,4,74],[160,8,83],[168,8,86],[176,12,83],[188,4,79],[192,8,76],[200,8,84],[208,8,78],[216,8,86],[224,8,87],[232,8,83],[240,14,78]]},
4:{bpm:114,ROOT:[36,36,37,36,36,32,34,36,41,37,32,39,41,37,31,31],TH:[3,3,4,3,3,4,4,3,3,4,4,4,3,4,4,4],BL:[0,,0,0,,0,12,,0,0,,7,,0,12,0],K:[0,2,6,8,11],arp:1.41,
 LEAD:[[0,12,72],[12,4,75],[16,12,79],[28,4,77],[32,6,77],[38,6,73],[44,4,80],[48,14,79],[64,6,72],[70,6,75],[76,4,79],[80,10,84],[90,6,80],[96,6,82],[102,6,77],[108,4,74],[112,14,75],[128,6,77],[134,6,80],[140,4,84],[144,12,85],[156,4,80],[160,8,87],[168,8,84],[176,8,82],[184,8,79],[192,6,80],[198,6,77],[204,4,84],[208,8,85],[216,8,80],[224,8,83],[232,8,79],[240,14,74]]}};
let song=0,fxDone=0;
async function tune(n){const{bpm,ROOT,TH,BL,K,arp,LEAD}=SONGS[n],STEP=60/bpm/4,N=Math.round(BARS*16*STEP*SR),A=new Float32Array(N),B=new Float32Array(N);
 const fm=(o,at,len,n,v,{r=1,i=2,d=6,a=.004,fb=0,sus=0,vib=0}={})=>{const f=hz(n),s=Math.round(at*STEP*SR),L=Math.round((len*STEP+.12)*SR),hold=len*STEP;for(let k=0;k<L;k++){const t=k/SR,e=Math.min(1,t/a)*(sus?Math.min(1,(hold+.1-t)*12):X(-t*d))*(t>hold?X(-(t-hold)*40):1);if(e<=0)continue;const vb=vib?1+.004*S1(5.5*t)*Math.min(1,t*3):1,m=S1(f*r*t*vb)*i*(sus?.6+.4*X(-t*5):X(-t*d*.9));o[(s+k)%N]+=Math.sin(6.28318*f*t*vb+m)*e*v}};
 const kit=(o,at,k,v)=>{const s=Math.round(at*STEP*SR),L=(k=='k'?.22:k=='s'?.2:k=='o'?.18:k=='t'?.28:.045)*SR;let n=0,q=0;for(let j=0;j<L;j++){const t=j/SR,w=Math.random()*2-1;q=w-n;n=w;let y=k=='k'?Math.tanh(S1(48*t+5.500*(1-X(-t*34))/2)*2)*X(-t*13):k=='s'?(q*.42+S1(190*t)*.6*X(-t*22))*X(-t*17):k=='t'?S1((140-120*t)*t)*X(-t*10):q*.36*X(-t*(k=='o'?17:70));o[(s+j)%N]+=y*v}};
 for(let b=0;b<BARS;b++){const r=ROOT[b],m=TH[b],at=b*16;
  BL.forEach((n,i)=>{if(n!=null){const q=n==10&&m==4?9:n;fm(A,at+i,1.2,r+q,.3,{r:1,i:2.6,d:9});if(b%2||i%4==0)fm(B,at+i,1,r+q+12,.09,{r:2,i:3,d:14})}});
  const ch=[0,m,7,12];for(let i=0;i<16;i++){if(i%2==0||i%8==7)fm(A,at+i,1,r+24+ch[[0,1,2,3,2,1,2,1,0,2,1,3,2,3,1,2][i]],i%4?.05:.07,{r:arp,i:1.4,d:11})}
  for(const n of ch.slice(0,3))fm(A,at,15.5,r+24+n,.035,{r:1.002,i:.9,sus:1,a:.25});
  for(let i=0;i<16;i+=2)kit(A,at+i,'h',i%4==2?.3:.14);kit(A,at,'k',.42);kit(A,at+10,'k',.3);
  for(const i of b%4==3?[...K,14]:K)kit(B,at+i,'k',.62);kit(B,at+4,'s',.5);kit(B,at+12,'s',.55);for(let i=0;i<16;i++)kit(B,at+i,i%8==6?'o':'h',i%2?.12:.22);
  if(b%4==3){kit(B,at+13,'t',.4);kit(B,at+14,'s',.4);kit(B,at+15,'s',.5)}
  for(const i of[0,6,12])for(const n of[0,7,12])fm(B,at+i,2.4,r+12+n,.075,{r:1,i:4.5,d:7});
  await new Promise(r=>setTimeout(r));if(song!=n)return}
 for(const[s,l,n]of LEAD){fm(B,s,l-.3,n,.115,{r:1,i:2.2,sus:1,a:.012,vib:1});fm(B,s+.06,l-.3,n-12,.04,{r:2,i:1.6,sus:1,a:.02});fm(B,s+3,l*.6,n,.03,{r:1,i:1.5,sus:1,a:.02})}
 const lim=a=>{for(let i=0;i<N;i++)a[i]=Math.tanh(a[i]*1.05)*.8};lim(A);lim(B);raw.mA=A;raw.mB=B;delete bufs.mA;delete bufs.mB;if(layer){const o=layer,t=ac.currentTime;for(const k of['a','b']){o[k].g.gain.setTargetAtTime(0,t,.2);o[k].s.stop(t+1.2)}layer=null}if(ac)start()}
function tuneFor(n){if(song==n)return;song=n;if(fxDone)tune(n)}
(async()=>{for(const k in FXS){raw[k]=FXS[k]();await new Promise(r=>setTimeout(r))}if(ac)start();fxDone=1;await tune(song||1)})();
const bufOf=k=>{if(bufs[k])return bufs[k];if(!raw[k])return null;const b=ac.createBuffer(1,raw[k].length,SR);b.copyToChannel?b.copyToChannel(raw[k],0):b.getChannelData(0).set(raw[k]);return bufs[k]=b};
function wake(){if(!ac){const C=self.AudioContext||self.webkitAudioContext;if(!C)return;ac=new C();out=ac.createDynamicsCompressor();out.threshold.value=-12;out.connect(ac.destination);bufs={};bus={};for(const k of['music','fx','voice']){bus[k]=ac.createGain();bus[k].connect(out)}bus.voice.gain.value=1.35;volumes()}
 if(ac.state!='running'&&!document.hidden)ac.resume().catch(()=>{});start()}
function volumes(){if(!ac)return;bus.music.gain.setTargetAtTime(quiet.music*.5*(duck?.45:1),ac.currentTime,.12);bus.fx.gain.value=quiet.fx*.8}
let duck=0,layer=null,rot=null;
function loop(k,to,v){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=bufOf(k);s.loop=true;g.gain.value=v;s.connect(g);g.connect(to);return{s,g}}
function start(){if(!ac)return;if(!layer&&raw.mA&&raw.mB){const a=loop('mA',bus.music,.9),b=loop('mB',bus.music,0),t=ac.currentTime+.05;a.s.start(t);b.s.start(t);layer={a,b,ac}}
 if(!rot&&raw.rotor){rot=loop('rotor',bus.fx,0);rot.s.start()}}
let lastAt={};
function play(k,v=1,rate=1,pan=0){if(!ac||ac.state!='running')return;const b=bufOf(k);if(!b)return;const t=ac.currentTime;if(t-(lastAt[k]||-1)<(k=='gun'?.05:.03))return;lastAt[k]=t;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=v;s.connect(g);if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(bus.fx)}else g.connect(bus.fx);s.start()}
function mood(danger,rotor,rate){if(!ac)return;const t=ac.currentTime;layer?.b.g.gain.setTargetAtTime(danger,t,.4);if(rot){rot.g.gain.setTargetAtTime(rotor,t,.12);rot.s.playbackRate.setTargetAtTime(rate,t,.15)}}
let talk=null;
function speak(k){if(!ac||!voiceBuf||!CLIPS[k])return;try{talk?.stop()}catch(e){}const[a,d]=CLIPS[k],s=ac.createBufferSource();s.buffer=voiceBuf;s.connect(bus.voice);s.start(0,a,d);talk=s;duck=1;volumes();s.onended=()=>{if(talk==s){talk=null;duck=0;volumes()}}}
function hush(){try{talk?.stop()}catch(e){}if(ac)ac.suspend().catch(()=>{})}
function silentModeFix(getPlayer,dropPlayer,wakePlayer){
  const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
  const playback=()=>{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}};
  let clip=null,checking=0;
  function silentClip(){
    if(!IOS)return;
    if(!clip){
      const n=22050,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),w=(o,t)=>[...t].forEach((c,i)=>b[o+i]=c.charCodeAt(0));
      w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,n,true);v.setUint32(28,n,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);
      let t='';for(const x of b)t+=String.fromCharCode(x);
      clip=document.createElement('audio');clip.setAttribute('playsinline','');clip.setAttribute('x-webkit-airplay','deny');clip.disableRemotePlayback=true;clip.preload='auto';clip.loop=true;clip.src='data:audio/wav;base64,'+btoa(t);
    }
    if(clip.paused){const q=clip.play();if(q)q.catch(()=>{})}
  }
  function unlock(){
    playback();silentClip();wakePlayer();
    const a=getPlayer();if(!a||checking)return;
    const t0=a.currentTime;
    checking=setTimeout(()=>{checking=0;       // a player that says it runs but is stuck is swapped for a new one
      if(a===getPlayer()&&!document.hidden&&a.state=='running'&&a.currentTime==t0){try{a.close()}catch(e){}dropPlayer();wakePlayer()}},900);
  }
  playback();
  for(const k of['touchend','pointerup','click','keydown','app:sound'])addEventListener(k,unlock,true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clip?.pause()});
}
silentModeFix(()=>ac,()=>{ac=null;layer=null;rot=null},wake);
