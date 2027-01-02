/* Controllers (Xbox, PlayStation and the like), shared by every Northlamp game. The master copy is /mnt/project-files/gamepad/pad.js: change it there.
 Pad.poll() once a picture, then: Pad.now.a (held), Pad.hit('a') (just pressed), Pad.x and Pad.y (left stick or cross, -1 to 1), Pad.dir(dt) (one menu step, repeating),
 Pad.menu(root,dt,{first,back,extra}) (moves round a screen's own buttons and sliders), Pad.eat() (what is held now counts only once let go and pressed again).
 Pad.on: the controller was used last. The page's root has the class "padon" meanwhile. Pad.gone: it has just been switched off */
const Pad=(()=>{
 const NAMES=['a','b','x','y','lb','rb','lt','rt','view','menu','ls','rs','up','down','left','right'];
 const ODD=['a','b','x','y','lb','rb','view','menu','ls','rs'],met={}; // the usual order when the browser doesn't know the controller
 const P={on:0,seen:0,x:0,y:0,rx:0,ry:0,now:{},was:{},gone:0,change:null};let ate={},count=0,stepT=0,stepD='',root0=null,at=-1,virt=0,slide=null,last=null,ring=null,ringOn=0;
 const style=document.createElement('style');style.textContent='.padon,.padon *{cursor:none!important}:where(.padon) :focus{outline:3px solid #fff;outline-offset:3px}#padring{position:fixed;z-index:2147483000;pointer-events:none;border:4px solid #fff;border-radius:12px;box-shadow:0 0 0 2px #000,inset 0 0 0 2px #000;box-sizing:border-box}#padring[hidden]{display:none}';document.head.append(style);
 const using=v=>{if(P.on==v)return;P.on=v;document.documentElement.classList.toggle('padon',!!v);if(!v&&ring)ring.hidden=true;P.change?.(v)};
 for(const n of['pointerdown','keydown'])addEventListener(n,e=>{if(e.isTrusted)using(0)},true);
 // a stick at rest is never quite still, so the middle of it counts as nothing
 const stick=(x=0,y=0)=>{const l=Math.hypot(x,y);if(l<.24)return[0,0];const k=Math.min(1,(l-.24)/.68)/l;return[x*k,y*k]};
 P.poll=()=>{let g=[],woken=0;try{g=[...(navigator.getGamepads?.()||[])].filter(q=>q&&q.connected)}catch(e){}
  // Windows can list ghosts (headsets, virtual controllers, a wheel) beside the real one. A button or stick counts only once it has been seen at rest, so one that is stuck never blocks the rest
  for(const q of g){const k=q.index+q.id,m=met[k]??={b:[],l:0,r:0,used:0};m.fresh=m.seen?0:1;m.seen=1;q.buttons.forEach((b,i)=>{const d=b.pressed||b.value>.4;if(!d)m.b[i]=1;else if(m.b[i])m.used=1;else if(m.fresh)woken=1});if(Math.hypot(q.axes[0]||0,q.axes[1]||0)<.24)m.l=1;if(Math.hypot(q.axes[2]||0,q.axes[3]||0)<.24)m.r=1}
  // an odd one beside a proper one is left out until somebody presses a button on it
  if(g.some(q=>q.mapping=='standard'))g=g.filter(q=>q.mapping=='standard'||met[q.index+q.id].used);
  P.seen=g.length;P.gone=count&&!g.length?1:0;count=g.length;P.was=P.now;P.now={};P.x=P.y=P.rx=P.ry=0;
  for(const q of g){const m=met[q.index+q.id],odd=q.mapping!='standard';(odd?ODD:NAMES).forEach((n,i)=>{const b=q.buttons[i];if(b&&m.b[i]&&(b.pressed||b.value>.4))P.now[n]=1});
   // an odd one's cross is often a single dial: eight steps from up, clockwise, and out of range at rest
   const t=odd&&q.axes.length>9?Math.round((q.axes[9]+1)*3.5):-1;if(t>=0&&t<8&&q.axes[9]>=-1.01&&q.axes[9]<=1.01&&q.axes[9]!=0){if([7,0,1].includes(t))P.now.up=1;if([1,2,3].includes(t))P.now.right=1;if([3,4,5].includes(t))P.now.down=1;if([5,6,7].includes(t))P.now.left=1}
   const[x,y]=m.l?stick(q.axes[0],q.axes[1]):[0,0],[u,v]=m.r&&!odd?stick(q.axes[2],q.axes[3]):[0,0];if(Math.hypot(x,y)>Math.hypot(P.x,P.y))P.x=x,P.y=y;if(Math.hypot(u,v)>Math.hypot(P.rx,P.ry))P.rx=u,P.ry=v}
  for(const n in ate)if(P.now[n])P.now[n]=0;else delete ate[n];
  const cx=(P.now.right||0)-(P.now.left||0),cy=(P.now.down||0)-(P.now.up||0);if(cx||cy){const l=Math.hypot(cx,cy);P.x=cx/l;P.y=cy/l}
  if(woken||Object.values(P.now).some(Boolean)||Math.hypot(P.x,P.y)>.4||Math.hypot(P.rx,P.ry)>.4)using(1);
  if(ring&&!ringOn)ring.hidden=true;ringOn=0;return count};
 P.hit=(...k)=>k.some(n=>P.now[n]&&!P.was[n]);
 P.eat=()=>{for(const n in P.now)if(P.now[n])ate[n]=1;P.was={...P.now};root0=null}; // a new screen: nothing is picked on it yet
 const way=()=>{const x=P.x,y=P.y;return Math.max(Math.abs(x),Math.abs(y))<.5?'':Math.abs(x)>Math.abs(y)?x>0?'right':'left':y>0?'down':'up'};
 P.dir=dt=>{const d=way();if(d!=stepD){stepD=d;stepT=.38;return d}if(!d||(stepT-=dt)>0)return'';stepT=.12;return d};
 // the nearest thing that way. Things straight ahead win over things off to one side
 const near=(R,i,d)=>{const a=R[i],side=d=='left'||d=='right';let best=-1,low=1e9;R.forEach((b,j)=>{if(j==i)return;const mid=side?(b.left+b.right-a.left-a.right)/2:(b.top+b.bottom-a.top-a.bottom)/2,gap={right:b.left-a.right,left:a.left-b.right,down:b.top-a.bottom,up:a.top-b.bottom}[d];
   if((d=='right'||d=='down'?mid:-mid)<=1||gap<-.45*Math.min(side?a.right-a.left:a.bottom-a.top,side?b.right-b.left:b.bottom-b.top))return;
   const off=side?Math.max(0,b.top-a.bottom,a.top-b.bottom):Math.max(0,b.left-a.right,a.left-b.right);if(side&&off>(a.bottom-a.top)*1.6)return;
   const cross=Math.abs(side?b.top+b.bottom-a.top-a.bottom:b.left+b.right-a.left-a.right)/2,s=Math.max(0,gap)+off*2.5+cross*.3;if(s<low){low=s;best=j}});return best};
 P.near=near;
 const show=r=>{if(!ring){ring=document.createElement('div');ring.id='padring';document.body.append(ring)}ring.hidden=false;ringOn=1;ring.style.left=r.left-5+'px';ring.style.top=r.top-5+'px';ring.style.width=r.right-r.left+10+'px';ring.style.height=r.bottom-r.top+10+'px'};P.ring=show;
 const fire=(e,n)=>e.dispatchEvent(new Event(n,{bubbles:true}));
 /* first: what A presses when nothing is picked yet. start: what to light up instead, when A must not press it unseen. back: what B does. extra: places on a picture, [{left,top,right,bottom,go}] */
 P.menu=(root,dt,{first,start,back,scroll,extra=[]}={})=>{if(!P.on)return;
  const els=[...root.querySelectorAll('button,a[href],input[type=range]')].filter(e=>!e.disabled&&e.getClientRects().length&&getComputedStyle(e).visibility!='hidden'),all=[...els,...extra],n=els.length;if(!all.length)return;
  if(root!=root0){root0=root;at=-1;virt=0;slide=last=null}
  const focus=j=>{at=j;virt=j>=n;if(virt)document.activeElement?.blur?.();else(last=els[j]).focus({focusVisible:true})};
  // the button just pressed can be greyed out for a moment: wait for it instead of sliding on to its neighbour
  if(!virt&&last?.disabled&&last.getClientRects().length&&!way()&&!P.hit('lb','rb')){if(P.hit('b'))back?.();return}
  let i=virt?Math.min(at,all.length-1):els.indexOf(document.activeElement),had=i>=0;
  if(i<0){if(at>=0){i=Math.min(at,all.length-1);had=1}else if(first){i=els.indexOf(first);if(i<0)return;had=1}else i=n<all.length?n+(+start||0):Math.max(0,els.indexOf(start));focus(i)}else if(!virt){at=i;last=els[i]}
  const e=i<n?els[i]:null,range=e?.type=='range',rects=()=>all.map((q,j)=>j<n?q.getBoundingClientRect():q);let d=P.dir(dt);
  if(range){const lo=+e.min||0,hi=+e.max||100,st=+e.step||1,w=way(),h=w=='left'?-1:w=='right'?1:0,set=v=>{const o=e.value;e.value=v;if(e.value!=o){slide.moved=1;fire(e,'input')}};
   if(!slide||slide.e!=e)slide={e,v:+e.value,t:0,moved:0};if(!h){if(slide.moved)fire(e,'change');slide=null}
   else if(st/(hi-lo)>.02){if(d)set(+e.value+h*st)}else{slide.t+=dt;slide.v=Math.max(lo,Math.min(hi,slide.v+h*(hi-lo)*dt*Math.min(1,Math.hypot(P.x,P.y))*(slide.t<.3?.035:Math.min(.5,.035+(slide.t-.3)*.4))));set(slide.v)}
   if(h)d=''}
  let j=-1;if(P.hit('lb','rb'))j=(i+(P.hit('rb')?1:-1)+all.length)%all.length;
  else if(d){const R=rects();
   // sliders side by side: left and right belong to the slider, so up and down go along the row
   if(range&&(d=='up'||d=='down')){const row=els.map((q,k)=>k).filter(k=>els[k].type=='range'&&R[k].top<R[i].bottom&&R[k].bottom>R[i].top),k=row[row.indexOf(i)+(d=='down'?1:-1)];if(k!=null)j=k}
   if(j<0)j=near(R,i,d)}
  const s=scroll||root.querySelector('.scroll')||root;if(s){if(P.ry)s.scrollTop+=P.ry*900*dt;if(d&&j<0)s.scrollTop+=d=='down'?130:d=='up'?-130:0}
  if(j>=0)focus(j);if(virt)show(all[at]);
  if(P.hit('a')){if(!had)return;const q=all[at];if(virt)q.go();else if(q.type!='range')q.click()}else if(P.hit('b'))back?.()};
 return P})();
