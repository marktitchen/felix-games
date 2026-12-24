/* Neon Flip: choosing the music before a level starts. Loaded before the page's own script.
   A level is measured in beats, so any song with a steady beat fits it: the level simply runs at that song's speed. */
const MORE={
 over:{n:'Starting Over',a:'Tricks & Traps',bpm:124,len:248,u:'https://opengameart.org/content/free-rhythm-game-music-pack-1',cc0:1},
 dance2:{n:'Dance Dance',a:'1000 Handz (1000Handz.com)',bpm:132.07,len:280,u:'https://freemusicarchive.org/music/1000-handz/cc-by-free-to-use-dancehouse-instrumentals/dance-dance/'},
 hardlove:{n:'Hard Love',a:'JMHBM (Beat Mekanik)',bpm:122.005,len:248,u:'https://freemusicarchive.org/music/beat-mekanik/single/hard-love/'},
 drift:{n:'Drift Away',a:'JMHBM (Beat Mekanik)',bpm:120.01,len:248,u:'https://freemusicarchive.org/music/beat-mekanik/single/drift-away/'},
 onlynow:{n:'Only Now',a:'JMHBM (Beat Mekanik)',bpm:160.005,len:312,u:'https://freemusicarchive.org/music/beat-mekanik/single/only-now/'},
 bigtime:{n:'Big Time',a:'Joseph Sacco',bpm:125,len:248,u:'https://freemusicarchive.org/music/joseph-sacco/elements-of-dubstep/big-time/'},
 goblins:{n:'Goblins',a:'Joseph Sacco',bpm:120.005,len:248,u:'https://freemusicarchive.org/music/joseph-sacco/elements-of-dubstep/goblins/'},
 funhouse:{n:'Fun House',a:'1000 Handz (1000Handz.com)',bpm:136,len:280,u:'https://freemusicarchive.org/music/1000-handz/ccby-free-to-use-halloweenspooky-instrumentals/fun-house/'},
 kungfu:{n:'8-Bit Kung Fu',a:'John Bartmann',bpm:139.995,len:280,u:'https://freemusicarchive.org/music/John_Bartmann/making-soundtracks-is-easy/8-bit-kung-fu/',cc0:1},
 blow:{n:'I Gonna Blow Your Circuits',a:'Lenny Pixels',bpm:140,len:280,u:'https://freemusicarchive.org/music/lenny-pixels/digital-groove-system-vol2/i-gonna-blow-your-circuits-8bit/'},
 upbeat:{n:'Upbeat',a:'Partee Citee',bpm:128.16,len:248,u:'https://freemusicarchive.org/music/party-city/upbeat/upbeat-2/'},
 pearlz:{n:'Pearlz',a:'1000 Handz (1000Handz.com)',bpm:140,len:280,u:'https://freemusicarchive.org/music/1000-handz/cc-by-free-to-use-dancehouse-instrumentals/pearlz/'},
 letsbounce:{n:"Let's Bounce",a:'1000 Handz (1000Handz.com)',bpm:122,len:248,u:'https://freemusicarchive.org/music/1000-handz/cc-by-free-to-use-dancehouse-instrumentals/lets-bounce/'},
 clone:{n:'Clone',a:'1000 Handz (1000Handz.com)',bpm:122.995,len:248,u:'https://freemusicarchive.org/music/1000-handz/cc-by-free-to-use-dancehouse-instrumentals/clone/'},
 heaven:{n:'8-Bit Heaven',a:'Geoff Harvey, Purple Planet Music (www.purple-planet.com)',bpm:120.01,len:248,u:'https://freemusicarchive.org/music/geoff-harvey-purple-planet-music/quirky-moments/8-bit-heaven/'},
 ghostparty:{n:'Halloween Ghost Party',a:'Loyalty Freak Music',bpm:130,len:248,u:'https://freemusicarchive.org/music/Loyalty_Freak_Music/WITCHY_BATTY_SPOOKY_HALLOWEEN_IN_SEPTEMBER_/Halloween_Ghost_Party/',cc0:1},
};
const LEN={free:248,fly:248,paradise:248,utopia:248,temple:248,houseu:248,ascend:248,cascada:248,replicant:248,horizonendin:280,decades:280,granulardrea:312,morning:256};     // in half beats
const INSIDE=['free','fly','paradise','utopia','temple','houseu','ascend','cascada'];                    // these are in music/, the rest in tracks/
const trackURL=id=>INSIDE.includes(id)||id.startsWith('morning')?`music/${id}.mp3`:(self.IN_APP?'../octo-piano/music/':'tracks/')+id+'.mp3';       // the app already holds the rest for Octo Piano
const TRACKS=[];
function allTracks(){if(!TRACKS.length){for(const L of LEVELS)TRACKS.push({id:L.id,n:SONG[L.id][0].replace(/ \(.*/,''),a:SONG[L.id][1],bpm:L.bpm,len:LEN[L.id]});
 // the long track: the bar where each part starts, and which part (32 strong bars) the other levels use
 Object.assign(TRACKS.find(t=>t.id=='morning'),{parts:[0,24,56,88,120,152,184],best:3});for(const id in MORE)TRACKS.push({id,...MORE[id]})}return TRACKS}
const track=id=>allTracks().find(t=>t.id==id);
/** How a song and a level go together. The song is nudged by up to 7% to run at the level's own speed. When that is not enough, the level runs at the
    song's speed: faster still counts, slower is only for practice, so nobody gets a best score the easy way. */
function fit(L,T){if(T.id==L.id)return{bpm:L.bpm,rate:1,per:1,counts:1,speed:0};let best=null;
 for(const per of[1,2,.5]){const e=T.bpm*per,rate=clamp(L.bpm/e,.93,1.07),bpm=e*rate,off=Math.abs(Math.log(bpm/L.bpm));if(bpm>L.bpm*1.25&&per!=.5)continue;if(!best||off<best.off-1e-6)best={bpm,rate,per,off}}
 best.speed=best.bpm<L.bpm*.985?-1:best.bpm>L.bpm*1.015?1:0;best.counts=best.speed<0?0:1;return best}

/* ---------- songs from this device ----------
   Kept in this browser only, in the same place as Octo Piano's "My songs", so in the app a song added in one game is in both. */
const box=(mode,fn)=>new Promise((ok,no)=>{const q=indexedDB.open('octo-piano',1);q.onupgradeneeded=()=>q.result.createObjectStore('songs',{keyPath:'id'});q.onerror=()=>no(q.error);q.onsuccess=()=>{const d=q.result,t=d.transaction('songs',mode),v=fn(t.objectStore('songs'));t.oncomplete=()=>{d.close();ok(v?.result)};t.onerror=t.onabort=()=>{d.close();no(t.error)}}});
const mine=o=>({id:o.id,n:o.name,a:'My song',bpm:o.bpm,len:o.len,own:1,pcm:o.pcm,sr:o.sr});
async function mySongs(){try{const a=await box('readonly',b=>b.getAll());allTracks();for(const o of a||[])if(!track(o.id))TRACKS.push(mine(o))}catch(e){}}
function ownBuffer(T){const b=ac.createBuffer(2,T.pcm[0].length,T.sr);for(const c of[0,1]){const d=b.getChannelData(c),q=T.pcm[c];for(let i=0;i<d.length;i++)d[i]=q[i]/32768}return b}
async function addSong(file){wake();if(!ac||pick.adding)return;pick.adding=1;hushSong();note('Listening for the beat\u2026');let step='open';
 try{const bytes=await file.arrayBuffer(),full=await decode(bytes);step='beat';await new Promise(f=>setTimeout(f,60));
  const sr=full.sampleRate,L=full.getChannelData(0),R=full.numberOfChannels>1?full.getChannelData(1):L,m=new Float32Array(L.length);for(let i=0;i<m.length;i++)m[i]=(L[i]+R[i])/2;
  const a=analyse(m,sr),i0=Math.round(a.from*sr),n=Math.min(L.length-i0,Math.round((a.len+8)*30/a.bpm*sr)+400);let pk=0,e=0;for(let i=i0;i<i0+n;i++){pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));e+=m[i]*m[i]}
  const k=Math.min(.98/(pk||1),.2/Math.sqrt(e/n||1)),pack=c=>{const o=new Int16Array(n);for(let i=0;i<n;i++)o[i]=c[i0+i]*k*32767;return o};
  const name=file.name.replace(/\.[^.]+$/,'').replace(/_/g,' ').replace(/^\d+[\s.-]+/,'').trim().slice(0,48)||'My song',o={id:'own-'+Date.now(),name,c:['#b3304a','#1f6f9e','#7a3fb8','#0d7d66','#a8480f'][TRACKS.filter(t=>t.own).length%5],bpm:a.bpm,len:a.len,charts:a.charts,sr,pcm:[pack(L),pack(R)]};
  let kept=1;try{await box('readwrite',b=>b.put(o))}catch(x){kept=0}
  TRACKS.push(mine(o));pick.adding=0;if($('pick').hidden)return;choose(o.id);if(!kept)note('Added, but there was no room to keep it, so it goes when you close the game.')
 }catch(x){pick.adding=0;choose(pick.id,1);note(x?.message=='short'?'The song needs to be at least 30 seconds long.':step=='open'?'That file could not be opened. Songs from a monthly plan such as Apple Music are locked. MP3 and M4A files you own work.':'No steady beat was found in it. Dance music works best.')}}
// The same beat finder as Octo Piano's, with its tile charts, so the song also plays there.
const B64='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
const packChart=c=>{let p=0;return c.map(([a,d,h])=>{const o=B64[Math.min(63,Math.round((a-p)*2))]+B64[Math.min(63,Math.round(d*2))]+B64[Math.max(0,Math.min(63,h-55))];p=a;return o}).join('')};
function analyse(x,sr,fix){
 const dec=Math.max(1,Math.round(sr/22050)),fs=sr/dec,n=Math.floor(x.length/dec),N=1024,hop=256,F=Math.floor((n-N)/hop);
 if(F<fs/hop*25)throw new Error('short');
 const y=new Float32Array(n);for(let i=0;i<n;i++){let a=0;for(let j=0;j<dec;j++)a+=x[i*dec+j];y[i]=a/dec}
 const win=new Float32Array(N),cs=new Float32Array(N/2),sn=new Float32Array(N/2),rev=new Uint16Array(N);
 for(let i=0;i<N;i++){win[i]=.5-.5*Math.cos(2*Math.PI*i/N);let r=0;for(let b=0;b<10;b++)if(i>>b&1)r|=1<<(9-b);rev[i]=r}
 for(let i=0;i<N/2;i++){cs[i]=Math.cos(2*Math.PI*i/N);sn[i]=-Math.sin(2*Math.PI*i/N)}
 const re=new Float32Array(N),im=new Float32Array(N),edges=[1,3,6,10,16,26,42,68,110,180,300,480],B=edges.length-1;
 let prev=new Float32Array(B);const low=new Float32Array(F),mid=new Float32Array(F),mel=new Float32Array(F),chr=[],nrg=new Float32Array(F),pit=new Float32Array(F);
 for(let f=0;f<F;f++){
  for(let i=0;i<N;i++){re[rev[i]]=y[f*hop+i]*win[i];im[i]=0}
  for(let L=2;L<=N;L<<=1){const h=L>>1,st=N/L;for(let i=0;i<N;i+=L)for(let j=0;j<h;j++){const c=cs[j*st],s=sn[j*st],k=i+j+h,a=re[k]*c-im[k]*s,b=re[k]*s+im[k]*c;re[k]=re[i+j]-a;im[k]=im[i+j]-b;re[i+j]+=a;im[i+j]+=b}}
  const cur=new Float32Array(B);let e=0,best=0,bi=0;
  for(let b=0;b<B;b++){let p=0;for(let k=edges[b];k<edges[b+1];k++){const q=re[k]*re[k]+im[k]*im[k];p+=q;if(k>=10&&k<90&&q*k>best){best=q*k;bi=k}}e+=p;cur[b]=Math.log(1+p*3);const d=Math.max(0,cur[b]-prev[b]);if(b<2)low[f]+=d;else mid[f]+=d*(b<9?1:.7);if(b>2&&b<9)mel[f]+=d}
  const c12=new Float32Array(12);for(let k=10;k<90;k++)c12[((Math.round(12*Math.log2(k/10))%12)+12)%12]+=Math.sqrt(re[k]*re[k]+im[k]*im[k]);chr.push(c12);
  nrg[f]=e;pit[f]=bi;prev=cur;
 }
 const fr=fs/hop,all=new Float32Array(F),norm=a=>{let m=0;for(const v of a)m+=v;m=m/a.length||1;return a.map(v=>v/m)},lo=norm(low),mi=norm(mid),me=norm(mel);
 for(let i=0;i<F;i++)all[i]=lo[i]*1.2+mi[i];
 // tempo: how well the sound repeats at one, two and four beats
 let mean=0;for(const v of all)mean+=v;mean/=F;const o=all.map(v=>Math.min(v,mean*8)-mean),ac=l=>{const k=Math.floor(l),t=l-k;let s=0;for(let i=0;i<F-k-1;i+=1)s+=o[i]*(o[i+k]*(1-t)+o[i+k+1]*t);return s/(F-k)};
 let bpm=0,top=-1e9;
 if(fix)bpm=fix.bpm;else for(let b=72;b<=178;b+=.5){const l=fr*60/b,s=(ac(l)+ac(2*l)*.8+ac(4*l)*.8)*Math.exp(-.5*(Math.log2(b/125)/.55)**2);if(s>top){top=s;bpm=b}}
 // exact tempo and first beat: line a ruler up with the beats
 const beatEnv=lo.map((v,i)=>Math.min(v,12)*1.5+Math.min(mi[i],8)),at=(a,p)=>{const k=Math.floor(p),t=p-k;return k<0||k+1>=F?0:a[k]*(1-t)+a[k+1]*t};
 let bb=bpm,ph=0;top=-1;
 for(const [r,st,ps]of[[fix?.02:.8,.04,2],[.05,.005,.5]]){const c=bb,p0=ph;let first=top<0;for(let b=c-r;b<=c+r;b+=st){const l=fr*60/b;for(let p=first?0:p0-4;p<(first?l:p0+4);p+=ps){let s=0,m=0;for(let q=p;q<F;q+=l){s+=at(beatEnv,q);m++}s/=m;if(s>top){top=s;bb=b;ph=p}}}}
 bpm=fix?fix.bpm:bb;const beat=fr*60/bpm;while(ph-beat>-4)ph-=beat;if(fix)ph=-N*.5/hop;
 const beats=Math.floor((F-ph)/beat)-1;
 // which beat starts the bar: strongest changes in loudness and bass
 const be=[],bc=[];for(let k=0;k<beats;k++){let s=0,c=0;const h=new Float32Array(12);for(let i=Math.max(0,Math.round(ph+k*beat));i<ph+(k+1)*beat;i++){s+=nrg[i]||0;c++;if(chr[i])for(let j=0;j<12;j++)h[j]+=chr[i][j]}const z=Math.hypot(...h)||1;bc.push(h.map(v=>v/z));be.push(Math.log(1e-6+s/c))}
 const avg=(a,b)=>{a=Math.max(0,a);b=Math.min(beats,b);let s=0;for(let i=a;i<b;i++)s+=be[i];return b>a?s/(b-a):0};
 const loudest=Math.max(...be),jump=[0,0,0,0],turn=[0,0,0,0];
 for(let k=4;k<beats-4;k++)if(be[k]>loudest-4&&be[k-1]>loudest-6){const q=k%4;jump[q]+=Math.min(1,(avg(k,k+4)-avg(k-4,k))**2);let d=0;for(let j=0;j<12;j++)d+=(bc[k][j]-bc[k-1][j])**2;turn[q]+=d}
 const share=a=>{const t=a[0]+a[1]+a[2]+a[3]||1;return a.map(v=>v/t)},J=share(jump),U=share(turn);let bar=0;if(!fix)for(let q=1;q<4;q++)if(U[q]+J[q]*.6>U[bar]+J[bar]*.6)bar=q;
 // the minute to play: a build-up of 12 bars or so, then the biggest lift in loudness
 const bars=Math.floor((beats-bar)/4),want=fix?fix.len/8+1:Math.min(bars,Math.max(16,Math.round(62*bpm/240/4)*4));let s0=0;top=-1e9;
 if(!fix)for(let b=0;b+want<=bars;b++){const d=bar+4*(b+Math.min(12,want>>1)),s=(avg(d,d+32)-avg(d-16,d))+avg(d,bar+4*(b+want))*.8+avg(bar+4*b,d)*.15;if(s>top+.02){top=s;s0=b}}
 const first=ph+(bar+4*s0)*beat,len=(want-1)*8,u=beat/2,str=[],pt=[],lv=[];
 for(let k=0;k<=len;k++){const c=first+k*u;let m=0,e=0,q=0;for(let i=Math.round(c-3);i<=c+3;i++)m=Math.max(m,(me[i]||0)+(mi[i]||0)*.25+(lo[i]||0)*.12);for(let i=Math.round(c+1);i<c+u;i++){e+=nrg[i]||0;q+=1}str.push(m);lv.push(e/q);pt.push(pit[Math.min(F-1,Math.round(c+3))]||10)}
 // tiles: the strongest sounds of each bar, never more than about 3.4 a second
 const loud=[...lv].sort((a,b)=>a-b)[Math.floor(lv.length*.85)]||1,most=Math.min(6,Math.floor(3.4*240/bpm/1)),pick=[];
 for(let b=0;b<len/8;b++){
  const act=Math.min(1,lv.slice(b*8,b*8+8).reduce((a,v)=>a+v,0)/8/loud),k=Math.max(2,Math.round(2.4+(most-2.4)*Math.sqrt(act))-(b%2?0:1)),mx=Math.max(...str.slice(b*8,b*8+8),1e-6);
  const c=[0,1,2,3,4,5,6,7].map(i=>[str[b*8+i]/mx+[.3,0,.1,.04,.2,0,.1,.04][i],b*8+i]).sort((a,b)=>b[0]-a[0]),got=[];
  const hold=b%4==2;if(hold)got.push(b*8);                 // every fourth bar starts with a long tile
  for(const [,i]of c){if(got.length>=k)break;if(got.includes(i)||hold&&i%8<4)continue;if(got.some(g=>Math.abs(g-i)<2)&&got.filter(g=>Math.abs(g-i)<2).length>1)continue;if(got.includes(i-1)&&got.includes(i-2)||got.includes(i+1)&&got.includes(i+2))continue;got.push(i)}
  pick.push(...got.sort((a,b)=>a-b));
 }
 const chart=pick.map((a,i)=>{const gap=(pick[i+1]??len)-a;let still=gap>=4;for(let j=1;still&&j<gap;j++)still=lv[a+j]>lv[a]*.18;return[a,gap>=4?(still||a%32==16?Math.min(gap,6):2):gap,Math.round(12*Math.log2(pt[a]/10))+60]});
 // The harder two levels: also the quick sounds between the half beats (sixteenths), and long tiles with others falling beside them
 const s16=[],p16=[];for(let k=0;k<=2*len;k++){const c=first+k*u/2;let m=0;for(let i=Math.round(c-2);i<=c+2;i++)m=Math.max(m,(me[i]||0)+(mi[i]||0)*.35+(lo[i]||0)*.12);s16.push(m);p16.push(pit[Math.min(F-1,Math.max(0,Math.round(c+3)))]||10)}
 const dense=(rate,cap,quick,run,odd,longs)=>{
  const got=new Set(),held={},full=Math.min(cap,rate*240/bpm);
  for(let b=0;b<len/8;b++){
   const act=Math.min(1,lv.slice(b*8,b*8+8).reduce((a,v)=>a+v,0)/8/loud),k=Math.round(3+(full-3)*Math.sqrt(act)),o=b*16,mx=Math.max(...s16.slice(o,o+16),1e-6);
   const free=i=>{let r=1;for(let j=i-1;got.has(j);j--)r++;for(let j=i+1;got.has(j);j++)r++;return r<=run};
   let n=0,q=0;if(longs&&b%4==2){got.add(o);held[o]=longs;n=1}
   const c=Array.from({length:16},(_,i)=>[s16[o+i]/mx+(i%2?odd:i==0?.3:i==8?.2:i%4==0?.12:.04),o+i]).sort((a,b)=>b[0]-a[0]);
   for(const [,i]of c){if(n>=k)break;if(got.has(i)||i%2&&q>=quick||!free(i))continue;got.add(i);n++;q+=i%2}
  }
  const l=[...got].sort((a,b)=>a-b);
  return l.map((a,i)=>[a/2,held[a]||Math.min(2,((l[i+1]??2*len)-a)/2),Math.round(12*Math.log2(p16[a]/10))+60]);
 };
 const charts=[chart,dense(3.7,8,2,3,-.3,4),dense(5.4,12,6,4,-.1,6)].map(packChart);
 return{bpm:+bpm.toFixed(3),from:Math.max(0,(first*hop+N*.5)/fs+.005),len,charts};
}

/* ---------- the sheet ---------- */
const pick={i:0,id:'',adding:0,turn:0,src:null,g:null};
const note=t=>{$('pnote').textContent=t};
const STAR='<svg viewBox="0 0 24 24"><path d="m12 1.500 3.200 6.800 7.300 1-5.300 5.200 1.300 7.400L12 18.300l-6.500 3.600 1.300-7.400L1.500 9.300l7.300-1z"/></svg>',
 SNAIL='<svg viewBox="0 0 24 24"><path d="M2 20h15c3 0 4-2 4-5V9.500l1.500-3M21 9.500l-2.500-3" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/><path d="M10 5a6.500 6.500 0 1 0 6.500 6.500A4.500 4.500 0 0 0 12 7.200a3.600 3.600 0 0 0-3.600 3.600A2.700 2.700 0 0 0 11 13.500" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg>',
 FAST='<svg viewBox="0 0 24 24"><path d="M2 4v16l9-8zM12 4v16l10-8z"/></svg>';
/** A picture for each song, made from its name: two bright colours and a pattern. */
function cover(c,id){const g=c.getContext('2d'),n=c.width=c.height=160,r=rng([...id].reduce((a,k)=>(a*31+k.charCodeAt(0))%99991,7)+1);for(let i=0;i<4;i++)r();
 const P=['#ff2fa0','#00d8ff','#ffd400','#8dff2f','#ff6a1f','#a23dff','#2f6bff'],a=r()*7|0,b=(a+1+(r()*5|0))%7,k=r()*5|0,gr=g.createLinearGradient(0,0,n,n);gr.addColorStop(0,P[a]);gr.addColorStop(1,P[b]);g.fillStyle=gr;g.fillRect(0,0,n,n);g.translate(n/2,n/2);g.rotate(r()*6);g.fillStyle='#0b0a1fc0';g.strokeStyle='#ffffffd0';g.lineWidth=7;
 if(k==0)for(let i=0;i<9;i++){const h=20+r()*95;g.fillRect(-72+i*16,-h/2,10,h)}
 if(k==1)for(let i=4;i;i--){g.beginPath();g.arc(0,0,i*17,0,TAU);g.stroke()}
 if(k==2)for(let i=0;i<10;i+=2){g.beginPath();g.moveTo(0,0);g.arc(0,0,130,i*TAU/10,(i+1)*TAU/10);g.fill()}
 if(k==3)for(let i=-3;i<4;i++){g.beginPath();g.moveTo(-90,i*26+18);for(let x=-90;x<=90;x+=30)g.lineTo(x,i*26+((x/30&1)?18:-4));g.stroke()}
 if(k==4)for(let i=0;i<5;i++)for(let j=0;j<5;j++)if(i+j&1)g.fillRect(-85+i*34,-85+j*34,34,34);
 g.beginPath();g.arc(0,0,20,0,TAU);g.fillStyle='#fff';g.fill();g.beginPath();g.arc(0,0,8,0,TAU);g.fillStyle='#0b0a1f';g.fill()}
function hushSong(){pick.turn++;const s=pick.src;pick.src=null;if(s&&ac){const t=ac.currentTime;try{pick.g.gain.cancelScheduledValues(t);pick.g.gain.setTargetAtTime(0,t,.05);s.stop(t+.25)}catch(e){}}}
/** Plays some of the song, from where it gets going. */
async function listen(T){hushSong();const my=pick.turn;pick.wait=1;$('play').classList.add('load');let ok=1;try{await loadSong(T)}catch(e){ok=0}if(my!=pick.turn)return;pick.wait=0;$('play').classList.remove('load');
 if(!ok){note('This song did not load. The level still plays, without music.');return}if(!ac||!song.buf||song.id!=T.id)return;
 const f=fit(LEVELS[pick.i],T),s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+.03;s.buffer=song.buf;s.playbackRate.value=f.rate;s.connect(g);g.connect(mus);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.8,t+.15);g.gain.setValueAtTime(.8,t+11);g.gain.linearRampToValueAtTime(0,t+13);
 s.start(t,song.zero+(T.parts?0:Math.min(48,Math.floor(T.len/16)*4))*60/T.bpm);s.stop(t+13.1);pick.src=s;pick.g=g}
const tag=(L,T)=>{const f=fit(L,T);return f.speed<0?`<i class="tag slow">${SNAIL}</i>`:f.speed>0?`<i class="tag fast">${FAST}</i>`:T.id==L.id?`<i class="tag">${STAR}</i>`:''};
function shelf(){const L=LEVELS[pick.i],A=allTracks(),l=[track(L.id),...(L.id=='morning'?[]:[track('morning')]),...A.filter(t=>t.own).reverse(),...A.filter(t=>!t.own&&t.id!=L.id&&t.id!='morning').sort((a,b)=>fit(L,b).counts-fit(L,a).counts)];
 const row=$('songs'),at=row.scrollLeft;row.replaceChildren(...l.map(T=>{const b=document.createElement('button');b.dataset.id=T.id;b.setAttribute('aria-pressed',T.id==pick.id);b.setAttribute('aria-label',`${T.n}, ${T.a}`);b.innerHTML=`<canvas></canvas>${tag(L,T)}<span></span>`;b.lastChild.textContent=T.n;cover(b.firstChild,T.id);return b}));
 const add=document.createElement('label');add.className='add';add.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="3.400" stroke-linecap="round"/></svg><span>Add a song</span><input type="file" accept="audio/*,.mp3,.m4a,.aac,.wav" aria-label="Add a song from this device">';row.children[0].after(add);
 add.querySelector('input').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)addSong(f)};row.scrollLeft=at}
function choose(id,quiet){const L=LEVELS[pick.i],T=track(id)||track(L.id),f=fit(L,T);pick.id=T.id;(save.song??={})[L.id]=T.id==L.id?undefined:T.id;store();shelf();
 $('pname').textContent=T.n;$('partist').textContent=T.a;cover($('pcover'),T.id);
 note(f.speed<0?'Slower than this level, so this is just for practice. No scores or gems are saved.':f.speed>0?'Faster than this level. Harder, and scores count!':T.id==L.id?T.parts?'Six minutes, from midnight to sunrise.':'The music this level was made for.':'Runs at this level\u2019s own speed. Scores count.');if(!quiet)listen(T)}
function openPick(i){pick.i=i;run.i=i;const L=LEVELS[i];$('plevel').innerHTML=`<b>${i+1}</b><span class="bolts">${L.od?SKULL.repeat(L.bolts-1):BOLT.repeat(L.bolts)}</span>`;$('plevel').className=L.od?'od':'';$('pick').hidden=false;$('songs').scrollLeft=0;choose(save.song?.[L.id]||L.id)}
function shutPick(){hushSong();pick.wait=0;$('play').classList.remove('load');$('pick').hidden=true}
function setupPick(){mySongs();$('songs').onclick=e=>{const b=e.target.closest('button');if(b){choose(b.dataset.id);$('songs').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})}};
 $('play').onclick=()=>{if(pick.adding)return;const i=pick.i,id=pick.id;hushSong();start(i,$('play'),track(id))};$('pshut').onclick=()=>{shutPick();toMenu()}}
