/* AWAKE · the doorway between spaces, and the Attention Garden.
   Moments live on this device: text in localStorage, photos in IndexedDB. No counts, no streaks. */
(()=>{
const {$,$$,esc}=AW, app=$('#app');
const KEY='awake-garden-v1';
let G=[];try{G=JSON.parse(localStorage.getItem(KEY)||'[]')||[]}catch(e){G=[]}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(G))}catch(e){AW.toast('Couldn’t save on this device')}};
const uid=()=>'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);

/* ---------- photos (IndexedDB) ---------- */
let dbp=null;
const db=()=>dbp||(dbp=new Promise((ok,no)=>{const r=indexedDB.open('awake-garden',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
const tx=async(mode,fn)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('photos',mode);const st=t.objectStore('photos');const req=fn(st);t.oncomplete=()=>ok(req&&req.result);t.onerror=()=>no(t.error)})};
const putPhoto=(id,blob)=>tx('readwrite',s=>s.put(blob,id));
const getPhoto=id=>tx('readonly',s=>s.get(id));
const delPhoto=id=>tx('readwrite',s=>s.delete(id)).catch(()=>{});
async function shrink(file){
  const url=URL.createObjectURL(file);
  try{const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url});
    const k=Math.min(1,1400/Math.max(img.naturalWidth,img.naturalHeight));const c=document.createElement('canvas');
    c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    return await new Promise(ok=>c.toBlob(ok,'image/jpeg',.82))}finally{URL.revokeObjectURL(url)}}

/* ---------- spaces ---------- */
let space='ripples';
function setSpace(sp,quiet){
  space=sp;app.classList.toggle('sp-garden',sp==='garden');
  markTiles();
  if(sp==='garden'){renderGarden();AW.go('sGarden');if(location.hash!=='#garden')history.replaceState(null,'','#garden')}
  else{AW.go('sToday');if(location.hash==='#garden')history.replaceState(null,'',location.pathname+location.search)}
}
function markTiles(){$$('.sp-tile').forEach(t=>{const here=t.dataset.space===space;t.setAttribute('aria-current',here?'page':'false');t.disabled=here;
  let tag=t.querySelector('.sp-here');if(!tag){tag=document.createElement('em');tag.className='sp-here';tag.textContent='You’re here';t.querySelector('span').prepend(tag)}tag.hidden=!here})}
$('#bBrand').onclick=()=>{markTiles();AW.sheet('shSpaces')};
$$('.sp-tile').forEach(t=>t.onclick=()=>{AW.closeSheet();if(t.dataset.space!==space)setTimeout(()=>setSpace(t.dataset.space),250)});
addEventListener('hashchange',()=>{if(location.hash==='#garden'&&space!=='garden')setSpace('garden');else if(AW.isRip(location.hash.slice(1))&&space==='garden'){space='ripples';app.classList.remove('sp-garden')}});

/* ---------- drawing the garden ---------- */
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967295};
/* painted watercolor plants (img/garden): flowers for moments, a blossom branch for moments with a photo, an ensō stone for planted thoughts */
const SP={"flowers": ["aster-1", "aster-2", "bluebell-1", "bluebell-2", "buttercups-1", "buttercups-2", "cosmos-pink-1", "cosmos-pink-2", "cosmos-white-1", "cosmos-white-2", "daisy-1", "daisy-2", "grass-1", "grass-2", "lavender-1", "lavender-2", "poppy-1", "poppy-2", "poppy-ochre-1", "poppy-ochre-2", "umbel-1", "umbel-2", "wildrose-1", "wildrose-2"], "blossom": ["blossom-1", "blossom-2"], "stone": ["stone-1", "stone-2"]}, DIM={"aster-1": [116, 322], "aster-2": [121, 320], "blossom-1": [126, 331], "blossom-2": [127, 327], "bluebell-1": [97, 319], "bluebell-2": [136, 318], "buttercups-1": [150, 318], "buttercups-2": [156, 318], "cosmos-pink-1": [142, 347], "cosmos-pink-2": [138, 352], "cosmos-white-1": [141, 332], "cosmos-white-2": [143, 345], "daisy-1": [117, 327], "daisy-2": [123, 324], "grass-1": [86, 313], "grass-2": [112, 324], "lavender-1": [50, 331], "lavender-2": [72, 331], "poppy-1": [125, 326], "poppy-2": [129, 329], "poppy-ochre-1": [122, 326], "poppy-ochre-2": [127, 326], "stone-1": [185, 120], "stone-2": [180, 117], "umbel-1": [121, 335], "umbel-2": [123, 335], "wildrose-1": [128, 333], "wildrose-2": [114, 334]};
function spriteFor(m){const pool=m.kind==='ripple'?SP.stone:m.photo?SP.blossom:SP.flowers;return pool[Math.floor(hash(m.id+'k')*pool.length)]}
function renderGarden(newId){
  const f=$('#gField'),sorted=G.slice().sort((a,b)=>b.at-a.at),n=sorted.length;
  $('#gEmpty').hidden=n>0;
  const port=innerHeight>innerWidth;
  f.innerHTML=sorted.map((m,i)=>{
    const depth=n>1?i/Math.max(n-1,14):0;                       // newest in front, older ones drift back into the mist
    const x=10+hash(m.id+'p')*80,y=(port?94:93)-depth*(port?34:30)-hash(m.id+'y')*4;
    const sz=(port?190:220)*(1-depth*.5),op=1-depth*.4;
    const when=new Date(m.at).toLocaleDateString([], {month:'long',day:'numeric'});
    const label=(m.kind==='ripple'?'A thought you planted, ':'A moment you noticed, ')+when;
    const sp=spriteFor(m),[dw,dh]=DIM[sp],stoneK=m.kind==='ripple'?.34:1,h=sz*stoneK*(.88+hash(m.id+'h')*.24),w=h*dw/dh,flip=hash(m.id+'f')<.5?-1:1;
    return `<button class="fl${m.kind==='ripple'?' st':''}${m.id===newId?' new':''}" data-id="${m.id}" aria-label="${esc(label)}" style="left:${x}%;top:${y}%;width:${w.toFixed(0)}px;height:${h.toFixed(0)}px;opacity:${op};z-index:${100-Math.round(depth*99)};--sw:${(6+hash(m.id+'s')*4).toFixed(1)}s;--dl:-${(hash(m.id+'d')*6).toFixed(1)}s;--amp:${m.kind==='ripple'?0:(1.4+hash(m.id+'a')*1.6).toFixed(1)}deg;--fx:${flip}"><img src="img/garden/${sp}.webp" alt="" draggable="false"></button>`}).join('');
}
$('#gField').onclick=e=>{const b=e.target.closest('.fl');if(b)openMoment(b.dataset.id)};
addEventListener('resize',()=>{if(space==='garden')renderGarden()});

/* ---------- noting and revisiting a moment ---------- */
let editing=null,pendingPhoto=undefined,photoURL=null;
const whenText=t=>{const d=new Date(t),h=d.getHours(),part=h<5?'night':h<12?'morning':h<17?'afternoon':h<21?'evening':'night';
  return d.toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'})+' · '+part};
function showPhoto(blob){if(photoURL)URL.revokeObjectURL(photoURL);photoURL=blob?URL.createObjectURL(blob):null;$('#mPhoto').src=photoURL||'';$('#mPhotoWrap').hidden=!blob;$('#mAdd').hidden=!!blob}
async function openMoment(id,preset){
  editing=id?G.find(m=>m.id===id):null;pendingPhoto=undefined;openMoment.preset=preset||null;
  const m=editing||preset||{kind:'moment'};
  $('#mH').textContent=editing?(m.kind==='ripple'?'A thought you planted':'A moment you noticed'):(m.kind==='ripple'?'Plant this thought':'What did you notice?');
  $('#mWhen').textContent=whenText(editing?m.at:Date.now());
  const r=m.rid&&AW.ripBy(m.rid);$('#mQuote').hidden=!r;$('#mQuote').textContent=r?r.memo:'';
  $('#mText').value=m.text||'';$('#mText').placeholder=m.kind==='ripple'?'Anything you’d like to remember with it (optional)':'The light on the kitchen floor this morning…';
  $('#mDel').hidden=!editing;$('#mSave').textContent=editing?'Save':'Plant it';
  showPhoto(null);if(editing&&m.photo){try{showPhoto(await getPhoto(m.id))}catch(e){}}
  AW.sheet('shMoment');
}
$('#mFile').onchange=async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;try{pendingPhoto=await shrink(f);showPhoto(pendingPhoto)}catch(err){AW.toast('Couldn’t use that photo')}};
$('#mPhotoX').onclick=()=>{pendingPhoto=null;showPhoto(null)};
$('#mSave').onclick=async()=>{
  const text=$('#mText').value.trim(),preset=openMoment.preset;
  if(!editing&&!text&&pendingPhoto==null&&!(preset&&preset.kind==='ripple')){$('#mText').focus();return}
  let m=editing;
  if(!m){m={id:uid(),at:Date.now(),kind:preset?preset.kind:'moment'};if(preset&&preset.rid)m.rid=preset.rid;G.push(m)}
  m.text=text;
  if(pendingPhoto){try{await putPhoto(m.id,pendingPhoto);m.photo=true}catch(e){AW.toast('Photo couldn’t be saved on this device')}}
  else if(pendingPhoto===null&&m.photo){await delPhoto(m.id);m.photo=false}
  save();openMoment.preset=null;const wasNew=!editing;AW.closeSheet();
  if(space!=='garden')setSpace('garden');setTimeout(()=>renderGarden(wasNew?m.id:null),wasNew?350:0);
  AW.toast(wasNew?'Planted in your garden':'Saved');
};
$('#mDel').onclick=async()=>{if(!editing)return;const id=editing.id;G=G.filter(m=>m.id!==id);save();await delPhoto(id);AW.closeSheet();renderGarden();AW.toast('Removed from your garden')};
$('#bPlant').onclick=()=>openMoment(null);$('#gFirst').onclick=()=>openMoment(null);

/* the bridge from Ripples: plant the closing thought */
const plantBtn=$('#aPlant');
if(plantBtn)plantBtn.onclick=()=>{const r=AW.CUR();if(!r)return;openMoment(null,{kind:'ripple',rid:r.id})};

if(location.hash==='#garden')setSpace('garden');
window.AWG={setSpace,space:()=>space};
})();
