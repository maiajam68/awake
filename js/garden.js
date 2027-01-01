/* AWAKE · Today / Garden, and the Garden itself: one place for what you noticed and what you kept.
   Entries live on this device: text in localStorage, photos in IndexedDB. No counts, no streaks. */
(()=>{
const {$,$$,esc}=AW, app=$('#app');
const KEY='awake-garden-v1';
let G=[];try{G=JSON.parse(localStorage.getItem(KEY)||'[]')||[]}catch(e){G=[]}
/* Change tracking for backup and sync: each entry gets mt (last changed) when it differs from what was last saved,
   and removed entries leave a small tombstone {id: time}, so a merge never brings back something you deleted. */
const DKEY='awake-garden-del',PVKEY='awake-photo-v';
let DEL={};try{DEL=JSON.parse(localStorage.getItem(DKEY)||'{}')||{}}catch(e){DEL={}}
let PV={};try{PV=JSON.parse(localStorage.getItem(PVKEY)||'{}')||{}}catch(e){PV={}}
const sig=m=>{const {mt,...r}=m;return JSON.stringify(r)};
let snap=new Map(G.map(m=>[m.id,sig(m)]));
function stamp(){const now=Date.now(),ids=new Set();
  for(const m of G){ids.add(m.id);const k=sig(m);if(snap.get(m.id)!==k){m.mt=now;snap.set(m.id,k)}if(DEL[m.id])delete DEL[m.id]}
  for(const id of [...snap.keys()])if(!ids.has(id)){snap.delete(id);DEL[id]=now}}
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(G));localStorage.setItem(DKEY,JSON.stringify(DEL));localStorage.setItem(PVKEY,JSON.stringify(PV))}catch(e){AW.toast('Couldn’t save on this device')}};
const save=()=>{stamp();persist();try{AW.syncPool(false)}catch(e){}try{window.AWSYNC&&AWSYNC.changed()}catch(e){}};
const uid=()=>'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);

/* ---------- one-time move: Collection, notes and My thoughts all become Garden entries ---------- */
(function merge(){
  if(localStorage.getItem('awake-merged-v1'))return;
  let S={};try{S=JSON.parse(localStorage.getItem(AW.LS)||'{}')||{}}catch(e){}
  const has=rid=>G.find(m=>m.kind==='ripple'&&m.rid===rid);
  Object.entries(S.kept||{}).forEach(([rid,at])=>{if(AW.isRip(rid)&&!has(rid))G.push({id:'k_'+rid,at:+at||Date.now(),kind:'ripple',rid,text:''})});
  (S.pool||[]).forEach(rid=>{if(AW.isRip(rid)&&!has(rid))G.push({id:'k_'+rid,at:Date.now()-1000,kind:'ripple',rid,text:''})});
  Object.entries(S.notes||{}).forEach(([nid,n])=>{if(!n||!n.text)return;const rid=AW.isRip(n.rid)?n.rid:'r1',e=has(rid);
    if(e&&!e.text)e.text=n.text;else G.push({id:'n_'+nid,at:n.at||Date.now(),kind:'ripple',rid,text:n.text})});
  try{localStorage.setItem(KEY,JSON.stringify(G));localStorage.setItem('awake-merged-v1','1')}catch(e){}
})();

/* ---------- photos (IndexedDB) ---------- */
let dbp=null;
const db=()=>dbp||(dbp=new Promise((ok,no)=>{const r=indexedDB.open('awake-garden',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
const tx=async(mode,fn)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('photos',mode);const req=fn(t.objectStore('photos'));t.oncomplete=()=>ok(req&&req.result);t.onerror=()=>no(t.error)})};
const putPhoto=(id,blob)=>tx('readwrite',s=>s.put(blob,id));
const getPhoto=id=>tx('readonly',s=>s.get(id));
const delPhoto=id=>tx('readwrite',s=>s.delete(id)).catch(()=>{});
async function shrink(file){const url=URL.createObjectURL(file);
  try{const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=url});
    const k=Math.min(1,1400/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');
    c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    return await new Promise(ok=>c.toBlob(ok,'image/jpeg',.82))}finally{URL.revokeObjectURL(url)}}

/* ---------- Today | Garden ---------- */
let space='ripples';
function setSpace(sp){
  space=sp;app.classList.toggle('sp-garden',sp==='garden');
  $('#tabToday').setAttribute('aria-current',sp==='garden'?'false':'page');$('#tabGarden').setAttribute('aria-current',sp==='garden'?'page':'false');
  if(sp==='garden'){try{render()}catch(e){console.error(e)}AW.go('sGarden');if(location.hash!=='#garden')history.replaceState(null,'','#garden')}
  else{const c=AW.cur();if(c==='sGarden'||c==='sLib')AW.go('sToday');if(location.hash==='#garden')history.replaceState(null,'',location.pathname+location.search)}
}
$('#tabToday').onclick=()=>{if(space==='garden')setSpace('ripples');else{AW.setRipple(AW.todayRip().id);AW.go('sToday')}};
$('#tabGarden').onclick=()=>setSpace('garden');
$('#bBrand').onclick=()=>{setSpace('ripples');AW.setRipple(AW.todayRip().id);AW.go('sToday')};
addEventListener('hashchange',()=>{if(location.hash==='#garden'&&space!=='garden')setSpace('garden');else if(AW.isRip(location.hash.slice(1))&&space==='garden')setSpace('ripples')});

/* ---------- helpers ---------- */
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const dayKey=t=>{const d=new Date(t);return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const partOf=t=>{const h=new Date(t).getHours();return h<5?'night':h<12?'morning':h<17?'afternoon':h<21?'evening':'night'};
function ago(t){const days=Math.round((new Date(new Date().toDateString())-new Date(new Date(t).toDateString()))/864e5);
  if(days<=0)return 'Earlier today';if(days===1)return 'Yesterday';if(days<7)return days+' days ago';if(days<14)return 'Last week';
  if(days<31)return Math.round(days/7)+' weeks ago';if(days<60)return 'Last month';if(days<365)return Math.round(days/30.4)+' months ago';
  const y=Math.round(days/365);return y===1?'A year ago':y+' years ago'}
const ripOf=m=>m.kind==='ripple'&&m.rid&&AW.ripBy(m.rid);
const afterOf=m=>m.kind==='moment'&&m.rid&&AW.isRip(m.rid)&&AW.ripBy(m.rid);
const mainText=m=>{const r=ripOf(m);return r?r.memo:(m.text||'A moment, in a photo')};
function onThisDay(){const d=new Date(),same=(t,mo,yr)=>{const x=new Date(t);return x.getDate()===d.getDate()&&x.getMonth()===mo&&x.getFullYear()===yr};
  const pm=d.getMonth()===0?11:d.getMonth()-1,py=d.getMonth()===0?d.getFullYear()-1:d.getFullYear();
  const y=G.filter(m=>same(m.at,d.getMonth(),d.getFullYear()-1));if(y.length)return{m:y[0],label:'A year ago today'};
  const mo=G.filter(m=>same(m.at,pm,py));if(mo.length)return{m:mo[0],label:'A month ago today'};return null}
function yourWeek(){if(new Date().getDay()!==0)return null;const since=new Date(new Date().toDateString()).getTime()-6*864e5;
  const w=G.filter(m=>m.at>=since).sort((a,b)=>a.at-b.at);return w.length>=2?w.slice(-7):null}
function resurfaced(){const old=G.filter(m=>dayKey(m.at)!==dayKey(Date.now()));if(!old.length)return null;
  return old.slice().sort((a,b)=>a.at-b.at)[hash(String(dayKey(Date.now())))%old.length]}

/* ---------- a gentle prompt each day ---------- */
const PROMPTS=['What did you notice?','What sound did you hear today?','Who made you smile?','How was the light this morning?','What did you taste today?',
 'What small kindness did you see?','What was the sky doing today?','What made you slow down?','What surprised you today?','What did you see on the way?',
 'What smell stayed with you?','What did someone say today?','What was quiet today?','What did your hands do today?','What made you laugh?',
 'What changed since yesterday?','What was easy to miss today?','Who did you think of today?','What felt warm today?','What were the trees doing?',
 'What did you hear in a pause?','What did you enjoy today?','What did an animal show you?','How was your inner weather?','What do you want to remember?'];
const promptToday=()=>PROMPTS[Math.floor(Date.now()/864e5-new Date().getTimezoneOffset()/1440)%PROMPTS.length];

/* ---------- the journal ---------- */
let editingId=null;
const thumbs=new Map();
async function loadThumb(img,id){try{let u=thumbs.get(id);if(!u){const b=await getPhoto(id);if(!b)return;u=URL.createObjectURL(b);thumbs.set(id,u)}img.src=u}catch(e){}}
function itemHTML(m){
  const r=ripOf(m),d=new Date(m.at),when=esc(d.toLocaleDateString([], {weekday:'long',month:'short',day:'numeric'}))+' · '+partOf(m.at);
  if(m.id===editingId){
    return `<div class="gj-item edit" data-id="${m.id}">${r?`<span class="t q">${esc(r.memo)}</span>`:''}<textarea class="gj-ed" rows="3" maxlength="600" placeholder="${r?'A note on this thought (optional)':'What did you notice?'}">${esc(m.text||'')}</textarea><span class="gj-edb"><button class="ghost" data-act="del">Remove</button><button class="pri" data-act="done">Done</button></span></div>`}
  return `<div class="gj-item${r?' q':''}" data-id="${m.id}" role="button" tabindex="0">${m.photo?`<img alt="" data-ph="${m.id}">`:''}<span class="b"><span class="w">${r?`<span class="ens" aria-hidden="true"></span>${esc(r.title)} · `:''}${when}${afterOf(m)?` · after <i>${esc(afterOf(m).title)}</i>`:''}</span><span class="t">${esc(mainText(m))}</span>${r&&m.text?`<span class="n">${esc(m.text)}</span>`:''}</span></div>`}
function render(){
  const list=$('#gList');const sorted=G.slice().sort((a,b)=>b.at-a.at);
  $('#gEmpty').hidden=G.length>0;
  const od=onThisDay(),back=od&&od.m||resurfaced(),bk=$('#gBack');
  if(back){const r=ripOf(back);bk.hidden=false;bk.dataset.id=back.id;bk.setAttribute('role','button');bk.tabIndex=0;
    const lead=od&&od.m===back?od.label:esc(ago(back.at))+', you '+(r?'kept this':'noticed');
    bk.innerHTML=`<div class="k">${lead}</div><div class="t">${esc(mainText(back))}</div>`}else bk.hidden=true;
  const wk=$('#gWeek'),week=yourWeek();
  if(week){wk.hidden=false;wk.innerHTML=`<div class="k">Your week</div>`+week.map(m=>`<button class="wl" data-id="${m.id}"><span class="d">${esc(new Date(m.at).toLocaleDateString([], {weekday:'short'}))}</span><span>${esc(mainText(m))}</span></button>`).join('')}else wk.hidden=true;
  if($('#gIn').placeholder!==promptToday()){$('#gIn').placeholder=promptToday()}requestAnimationFrame(grow);
  let html='',month='';
  for(const m of sorted){const mk=new Date(m.at).toLocaleDateString([], {month:'long',year:'numeric'});
    if(mk!==month){month=mk;html+=`<div class="gj-month">${esc(mk)}</div>`}html+=itemHTML(m)}
  if(!sorted.length&&G.length)html=`<p class="gj-none">Nothing here yet.</p>`;
  list.innerHTML=html;
  list.querySelectorAll('img[data-ph]').forEach(img=>loadThumb(img,img.dataset.ph));
  const ed=list.querySelector('.gj-ed');if(ed){ed.focus();ed.setSelectionRange(ed.value.length,ed.value.length)}
  try{AW.renderChip()}catch(e){}
}

/* writing line: type, press return (or the arrow), done */
const inp=$('#gIn');let pend=null;
const grow=()=>{inp.style.height='auto';let h;if(!inp.value){inp.value=inp.placeholder;h=inp.scrollHeight;inp.value=''}else h=inp.scrollHeight;inp.style.height=Math.min(h,180)+'px';$('#gGo').disabled=!inp.value.trim()&&!pend};
inp.addEventListener('input',grow);
inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('#gForm').requestSubmit()}});
$('#gFile').onchange=async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;try{pend=await shrink(f);const ph=$('#gInPh');ph.src=URL.createObjectURL(pend);ph.hidden=false;grow()}catch(err){AW.toast('Couldn’t use that photo')}};
$('#gInPh').onclick=()=>{pend=null;$('#gInPh').hidden=true;grow()};
$('#gForm').onsubmit=async e=>{e.preventDefault();const t=inp.value.trim();if(!t&&!pend)return;
  const m={id:uid(),at:Date.now(),kind:'moment',text:t};
  if(pend){try{await putPhoto(m.id,pend);m.photo=true;m.pv=Date.now();PV[m.id]=m.pv}catch(err){AW.toast('Photo couldn’t be saved on this device')}}
  G.push(m);save();inp.value='';pend=null;$('#gInPh').hidden=true;grow();render();inp.blur();AW.toast('Added to your garden')};

/* tap to edit in place (photos open the larger view) */
function openItem(id){const m=G.find(x=>x.id===id);if(!m)return;if(m.photo||afterOf(m)){openSheet(m);return}editingId=id;render()}
function finishEdit(){const el=$('#gList .gj-item.edit');if(!el)return;const m=G.find(x=>x.id===el.dataset.id);
  if(m){const v=el.querySelector('.gj-ed').value.trim();if(m.kind==='moment'&&!v&&!m.photo){remove(m.id);editingId=null;return}if(v!==(m.text||'')){m.text=v;save()}}editingId=null;render()}
$('#gList').addEventListener('click',e=>{
  const a=e.target.closest('[data-act]');if(a){if(a.dataset.act==='done')finishEdit();else{const id=a.closest('.gj-item').dataset.id;editingId=null;remove(id)}return}
  const it=e.target.closest('.gj-item');if(!it||it.classList.contains('edit')||it.dataset.swiped)return;if(editingId)finishEdit();openItem(it.dataset.id)});
$('#gList').addEventListener('keydown',e=>{if(e.target.classList.contains('gj-ed')&&e.key==='Escape'){editingId=null;render();return}
  const it=e.target.closest('.gj-item');if(it&&!it.classList.contains('edit')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openItem(it.dataset.id)}});
$('#gBack').onclick=()=>{const id=$('#gBack').dataset.id;if(id)openItem(id)};
$('#gWeek').onclick=e=>{const b=e.target.closest('.wl');if(b)openItem(b.dataset.id)};

/* swipe an entry away, with undo */
let sw=null;
$('#gList').addEventListener('pointerdown',e=>{const it=e.target.closest('.gj-item');if(!it||it.classList.contains('edit')||e.button>0)return;sw={it,x:e.clientX,y:e.clientY,dx:0,on:false}});
addEventListener('pointermove',e=>{if(!sw)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;
  if(!sw.on){if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.4){sw.on=true;sw.it.style.transition='none'}else if(Math.abs(dy)>12){sw=null;return}else return}
  sw.dx=dx;sw.it.style.transform=`translateX(${dx}px)`;sw.it.style.opacity=String(1-Math.min(1,Math.abs(dx)/320))},{passive:true});
addEventListener('pointerup',()=>{if(!sw)return;const {it,dx,on}=sw;sw=null;if(!on)return;it.dataset.swiped='1';setTimeout(()=>delete it.dataset.swiped,50);
  it.style.transition='transform .25s,opacity .25s';
  if(Math.abs(dx)>Math.min(140,it.offsetWidth*.35)){it.style.transform=`translateX(${dx>0?'110%':'-110%'})`;it.style.opacity='0';setTimeout(()=>remove(it.dataset.id),220)}
  else{it.style.transform='';it.style.opacity=''}});
addEventListener('pointercancel',()=>{if(sw){sw.it.style.transform='';sw.it.style.opacity='';sw=null}});

let undoT=0,lastRemoved=null;
function remove(id){const i=G.findIndex(x=>x.id===id);if(i<0)return;lastRemoved=G[i];G.splice(i,1);save();render();try{AW.renderSettle()}catch(e){}
  const u=$('#gUndo');$('#gUndoTx').textContent=lastRemoved.kind==='ripple'?'Thought removed':'Moment removed';u.hidden=false;
  clearTimeout(undoT);undoT=setTimeout(()=>{u.hidden=true;if(lastRemoved&&lastRemoved.photo)delPhoto(lastRemoved.id);lastRemoved=null},6000)}
$('#gUndoB').onclick=()=>{if(!lastRemoved)return;G.push(lastRemoved);lastRemoved=null;save();clearTimeout(undoT);$('#gUndo').hidden=true;render();try{AW.renderSettle()}catch(e){}};

/* ---------- the larger view (photos) and the note on a Ripple ---------- */
let sheetFor=null,pendingPhoto=undefined,photoURL=null;
const whenText=t=>new Date(t).toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'})+' · '+partOf(t);
function showPhoto(blob){if(photoURL)URL.revokeObjectURL(photoURL);photoURL=blob?URL.createObjectURL(blob):null;$('#mPhoto').src=photoURL||'';$('#mPhotoWrap').hidden=!blob;$('#mAdd').hidden=!!blob}
async function openSheet(m,preset){
  sheetFor=m||null;pendingPhoto=undefined;const base=m||preset;const r=ripOf(base)||afterOf(base),after=!!afterOf(base);
  $('#mH').textContent=after?(m?'A moment you noticed':'Where did you notice this today?'):r?(m&&m.text?'Your note':'A note on this thought'):'A moment you noticed';
  $('#mWhen').textContent=whenText(m?m.at:Date.now());
  $('#mQuote').hidden=!r;$('#mQuote').textContent=r?r.memo:'';
  $('#mText').value=(m&&m.text)||'';$('#mText').placeholder=after?'A moment today where this was true…':r?'What does this thought bring up for you?':'What did you notice?';
  $('#mDel').hidden=!(m&&(m.text||!r||after));$('#mDel').textContent=r&&!after?'Delete note':'Remove';$('#mSave').textContent=m?'Save':after?'Add to garden':'Save';
  $('#mAdd').hidden=!!r&&!after;showPhoto(null);if(m&&m.photo){try{showPhoto(await getPhoto(m.id))}catch(e){}}
  openSheet.preset=preset||null;AW.sheet('shMoment');
}
$('#mFile').onchange=async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;try{pendingPhoto=await shrink(f);showPhoto(pendingPhoto)}catch(err){AW.toast('Couldn’t use that photo')}};
$('#mPhotoX').onclick=()=>{pendingPhoto=null;showPhoto(null)};
$('#mSave').onclick=async()=>{
  const text=$('#mText').value.trim(),preset=openSheet.preset;let m=sheetFor,isNew=false;
  if(!m){if(!preset)return;m={id:uid(),at:Date.now(),kind:preset.kind,rid:preset.rid,text:''};G.push(m);isNew=true}
  m.text=text;
  if(pendingPhoto){try{await putPhoto(m.id,pendingPhoto);m.photo=true;m.pv=Date.now();PV[m.id]=m.pv;thumbs.delete(m.id)}catch(e){AW.toast('Photo couldn’t be saved on this device')}}
  else if(pendingPhoto===null&&m.photo){await delPhoto(m.id);m.photo=false;thumbs.delete(m.id)}
  if(m.kind==='moment'&&!m.text&&!m.photo){remove(m.id);AW.closeSheet();return}
  save();AW.closeSheet();if(space==='garden')render();try{AW.renderSettle()}catch(e){}
  AW.toast(m.kind==='ripple'?(isNew?'Kept, with your note':'Note saved'):isNew?'Added to your garden':'Saved')};
$('#mDel').onclick=()=>{const m=sheetFor;if(!m)return;AW.closeSheet();
  if(m.kind==='ripple'&&!afterOf(m)){m.text='';save();try{AW.renderSettle()}catch(e){}AW.toast('Note deleted');if(space==='garden')render()}else remove(m.id)};

/* ---------- what Ripples asks of the Garden ---------- */
const entryFor=rid=>G.filter(m=>m.kind==='ripple'&&m.rid===rid).sort((a,b)=>b.at-a.at)[0]||null;
window.AWG={
  isKept:rid=>!!entryFor(rid),
  entryFor,
  toggleKeep(rid){const e=entryFor(rid);
    if(e){const had=G.filter(m=>m.kind==='ripple'&&m.rid===rid);G=G.filter(m=>!(m.kind==='ripple'&&m.rid===rid));save();
      AW.toast(had.some(x=>x.text)?'Removed from your garden, with your note':'Removed from your garden')}
    else{G.push({id:uid(),at:Date.now(),kind:'ripple',rid,text:''});save();AW.toast('Kept in your garden')}},
  noteOn(rid){const e=entryFor(rid);openSheet(e,e?null:{kind:'ripple',rid})},
  noticeAfter(rid){openSheet(null,{kind:'moment',rid})},
  poolItems(){return G.map(m=>m.kind==='ripple'?{id:m.rid}:(m.text?{id:m.id,kind:'note',text:m.text,rid:'garden'}:null)).filter(Boolean)},
  daily(){const m=resurfaced()||(G.length?G.slice().sort((a,b)=>b.at-a.at)[0]:null);return m?{text:mainText(m)}:null}
};
window.AWGS={setSpace,space:()=>space};
/* for backup and sync (js/sync.js): read the Garden, and replace it with a merged copy without re-stamping */
window.AWGSTORE={
  state:()=>({g:JSON.parse(JSON.stringify(G)),del:{...DEL}}),
  pv:()=>({...PV}),
  apply(g,del){const gone=G.filter(m=>m.photo&&!g.find(x=>x.id===m.id&&x.photo));G=g;DEL=del;snap=new Map(G.map(m=>[m.id,sig(m)]));persist();
    gone.forEach(m=>{delPhoto(m.id);delete PV[m.id];thumbs.delete(m.id)});persist();
    try{AW.syncPool(false)}catch(e){}if(space==='garden'&&!editingId)render();try{AW.renderSettle();AW.renderChip()}catch(e){}},
  getPhoto,async putPhoto(id,blob,pv){await putPhoto(id,blob);PV[id]=pv;thumbs.delete(id);persist()},
  hasPhoto:async id=>!!(await getPhoto(id).catch(()=>null)),
  refresh(){if(space==='garden'&&!editingId)render()}
};

if(location.hash==='#garden')setSpace('garden');
try{AW.renderChip();AW.renderSettle()}catch(e){}
})();
