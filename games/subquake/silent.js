// ---- sound in silent mode ----
// iPhone and iPad mute Web Audio in silent mode. Two things switch the page to "playback" sound, which is heard anyway:
// the audio session type (newer iOS), and a silent looping clip started by a tap (iOS 18 and earlier).
// iOS only lets sound start as a finger lifts, so this runs on every lift, tap and key press.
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
