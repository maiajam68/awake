/* AWAKE · native bridge.
   Only active inside the Android/iOS app (Capacitor). On the website this file does nothing.
   It gives the app an object that behaves like the <audio> element it already uses for narration,
   backed by the native player (plays with the screen locked, lock-screen controls, working volume),
   plus a way to drive the music pad natively. */
(()=>{
const C=window.Capacitor;
if(!C||!C.isNativePlatform||!C.isNativePlatform())return;
document.documentElement.classList.add('native');
const A=C.Plugins&&C.Plugins.AwakeAudio;
const SITE='https://awake.beinghere.workers.dev/';
if(!A){window.AWN={site:SITE};return}

let meta={title:'AWAKE',artist:'AWAKE',artwork:null};
const now=()=>performance.now();

class NativeNarration extends EventTarget{
  constructor(){
    super();
    this._src='';this._t=0;this._at=now();this._dur=NaN;
    this.paused=true;this.ended=false;this._vol=1;this._muted=false;this._rate=1;
    A.addListener('state',s=>this._state(s));
  }
  // ---- source ----
  get src(){return this._src}
  set src(v){this._src=v?new URL(v,location.href).href:''}
  removeAttribute(n){if(n==='src')this._src=''}
  load(){
    this._t=0;this._at=now();this._dur=NaN;this.ended=false;
    if(!this.paused){this.paused=true;this._fire('pause')}
    if(!this._src){A.clear().catch(()=>{});return}
    A.open({url:this._src,title:meta.title,artist:meta.artist,artwork:meta.artwork||undefined}).catch(()=>{});
  }
  // ---- time ----
  get duration(){return this._dur}
  get currentTime(){
    if(this.paused)return this._t;
    const t=this._t+(now()-this._at)/1000*this._rate;
    return isFinite(this._dur)?Math.min(t,this._dur):t;
  }
  set currentTime(v){v=Math.max(0,+v||0);this._t=v;this._at=now();this.ended=false;A.seek({time:v}).catch(()=>{})}
  get playbackRate(){return this._rate}
  set playbackRate(r){this._t=this.currentTime;this._at=now();this._rate=+r||1;A.setRate({rate:this._rate}).catch(()=>{})}
  // ---- volume (the Voice slider) ----
  get volume(){return this._vol}
  set volume(v){this._vol=Math.max(0,Math.min(1,+v));this._pushVol()}
  get muted(){return this._muted}
  set muted(m){this._muted=!!m;this._pushVol()}
  _pushVol(){A.setVoiceVolume({volume:this._muted?0:this._vol}).catch(()=>{})}
  // ---- transport ----
  play(){
    if(!this._src)return Promise.reject(new Error('no source'));
    if(this.ended){this._t=0;this.ended=false}
    if(this.paused){this.paused=false;this._at=now();this._fire('play')}
    return A.play().then(()=>{});
  }
  pause(){
    if(this.paused)return;
    this._t=this.currentTime;this.paused=true;this._fire('pause');
    A.pause().catch(()=>{});
  }
  _fire(type){this.dispatchEvent(new Event(type))}
  // ---- reports from the native player ----
  _state(s){
    if(!s)return;
    if(s.duration>0)this._dur=s.duration;
    if(typeof s.time==='number'){this._t=s.time;this._at=now()}
    if(s.reason==='ended'){
      if(!this.ended){this.ended=true;if(!this.paused){this.paused=true;this._fire('pause')}this._t=isFinite(this._dur)?this._dur:this._t;this._fire('ended')}
      return;
    }
    if(s.playing){
      if(this.paused){this.paused=false;this._fire('play')}       // started from the lock screen or headphones
      if(s.reason==='playing')this._fire('playing');
    }else if(s.reason==='paused'&&!this.paused&&!this.ended){
      this.paused=true;this._fire('pause');                        // paused from the lock screen, a call, or unplugged headphones
    }
  }
}

const narration=new NativeNarration();
let musicUrl=null;
window.AWN={
  site:SITE,
  narration,
  meta(m){meta=Object.assign({},meta,m)},
  music(url,volume){musicUrl=url;A.music({url:url||null,volume:volume==null?undefined:volume}).catch(()=>{})},
  musicVolume(v){A.music({url:musicUrl,volume:v}).catch(()=>{})}
};
})();
