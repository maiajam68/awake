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
  if(sp==='garden'){try{renderGarden()}catch(e){console.error(e)}AW.go('sGarden');if(location.hash!=='#garden')history.replaceState(null,'','#garden')}
  else{AW.go('sToday');if(location.hash==='#garden')history.replaceState(null,'',location.pathname+location.search)}
}
function markTiles(){$$('.sp-tile').forEach(t=>{const here=t.dataset.space===space;t.setAttribute('aria-current',here?'page':'false');t.disabled=here;
  let tag=t.querySelector('.sp-here');if(!tag){tag=document.createElement('em');tag.className='sp-here';tag.textContent='You’re here';t.querySelector('span').prepend(tag)}tag.hidden=!here})}
$('#bBrand').onclick=()=>{markTiles();AW.sheet('shSpaces')};
$$('.sp-tile').forEach(t=>t.onclick=()=>{AW.closeSheet();if(t.dataset.space!==space)setTimeout(()=>setSpace(t.dataset.space),250)});
addEventListener('hashchange',()=>{if(location.hash==='#garden'&&space!=='garden')setSpace('garden');else if(AW.isRip(location.hash.slice(1))&&space==='garden'){space='ripples';app.classList.remove('sp-garden')}});

/* ---------- the journal ---------- */
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const dayKey=t=>{const d=new Date(t);return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const partOf=t=>{const h=new Date(t).getHours();return h<5?'night':h<12?'morning':h<17?'afternoon':h<21?'evening':'night'};
function ago(t){const days=Math.round((new Date(new Date().toDateString())-new Date(new Date(t).toDateString()))/864e5);
  if(days<=0)return 'Earlier today';if(days===1)return 'Yesterday';if(days<7)return days+' days ago';if(days<14)return 'Last week';
  if(days<31)return Math.round(days/7)+' weeks ago';if(days<60)return 'Last month';if(days<365)return Math.round(days/30.4)+' months ago';
  const y=Math.round(days/365);return y===1?'A year ago':y+' years ago'}
const bodyOf=m=>{const r=m.kind==='ripple'&&m.rid&&AW.ripBy(m.rid);return r?r.memo+(m.text?' '+m.text:''):m.text||'A moment, in a photo'};
function resurfaced(){                 // one earlier moment, chosen once per day
  const old=G.filter(m=>dayKey(m.at)!==dayKey(Date.now()));if(!old.length)return null;
  return old.slice().sort((a,b)=>a.at-b.at)[hash(String(dayKey(Date.now())))%old.length]}
const thumbs=new Map();
async function loadThumb(img,id){try{let u=thumbs.get(id);if(!u){const b=await getPhoto(id);if(!b)return;u=URL.createObjectURL(b);thumbs.set(id,u)}img.src=u}catch(e){}}
function renderGarden(){
  const list=$('#gList'),sorted=G.slice().sort((a,b)=>b.at-a.at);
  $('#gEmpty').hidden=sorted.length>0;
  const back=resurfaced(),bk=$('#gBack');
  if(back){const r=back.kind==='ripple';bk.hidden=false;bk.dataset.id=back.id;bk.setAttribute('role','button');bk.tabIndex=0;
    bk.innerHTML=`<div class="k">${esc(ago(back.at))}, you ${r?'kept this thought':'noticed'}</div><div class="t">${esc(r?bodyOf(back):back.text||'A moment, in a photo')}</div>`}
  else bk.hidden=true;
  let html='',month='';
  for(const m of sorted){
    const d=new Date(m.at),mk=d.toLocaleDateString([], {month:'long',year:'numeric'});
    if(mk!==month){month=mk;html+=`<div class="gj-month">${esc(mk)}</div>`}
    const r=m.kind==='ripple';
    html+=`<button class="gj-item${r?' q':''}" data-id="${m.id}">${m.photo?`<img alt="" data-ph="${m.id}">`:''}<span class="b"><span class="w">${r?'<span class="ens" aria-hidden="true"></span>':''}${esc(d.toLocaleDateString([], {weekday:'long',month:'short',day:'numeric'}))} · ${partOf(m.at)}</span><span class="t">${esc(bodyOf(m))}</span></span></button>`}
  list.innerHTML=html;
  list.querySelectorAll('img[data-ph]').forEach(img=>loadThumb(img,img.dataset.ph));
}
$('#gList').onclick=e=>{const b=e.target.closest('.gj-item');if(b)openMoment(b.dataset.id)};
$('#gBack').onclick=()=>{const id=$('#gBack').dataset.id;if(id)openMoment(id)};
$('#gBack').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#gBack').click()}};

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
  if(pendingPhoto||pendingPhoto===null)thumbs.delete(m.id);
  if(space!=='garden')setSpace('garden');else renderGarden();
  AW.toast(wasNew?'Added to your garden':'Saved');
};
$('#mDel').onclick=async()=>{if(!editing)return;const id=editing.id;G=G.filter(m=>m.id!==id);save();await delPhoto(id);thumbs.delete(id);AW.closeSheet();renderGarden();AW.toast('Removed from your garden')};
$('#bPlant').onclick=()=>openMoment(null);$('#gNote').onclick=()=>openMoment(null);

/* the bridge from Ripples: plant the closing thought */
const plantBtn=$('#aPlant');
if(plantBtn)plantBtn.onclick=()=>{const r=AW.CUR();if(!r)return;openMoment(null,{kind:'ripple',rid:r.id})};

if(location.hash==='#garden')setSpace('garden');
window.AWG={setSpace,space:()=>space};
})();
