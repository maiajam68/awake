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
const PAL=[['#f1c3cb','#e7a3b0'],['#ddb86f','#c99a45'],['#a7bccb','#8aa4b8'],['#f4ead2','#dccfae'],['#c9b6d8','#ad98c2'],['#f2c9a4','#e2a77c']];
function flowerSVG(m){
  const r=hash(m.id),r2=hash(m.id+'x'),stemH=58+r*30,lean=(r2-.5)*14;
  const top=`${50+lean},${100-stemH}`;
  const stem=`<path d="M50 100 Q ${50+lean*.3} ${100-stemH*.55} ${top.replace(',',' ')}" stroke="#8a9f6a" stroke-width="2.8" fill="none" stroke-linecap="round" opacity=".85"/>`+
    `<path d="M${50+lean*.15} ${100-stemH*.35} q ${12+r*6} -6 ${20+r*6} -20 q -15 0 -20 20" fill="#a9bb9f" opacity=".8"/>`+`<path d="M${50+lean*.1} ${100-stemH*.18} q ${-12-r2*6} -4 ${-18-r2*6} -16 q 13 0 18 16" fill="#b7c6a6" opacity=".7"/>`;
  const [x,y]=top.split(',').map(Number);
  if(m.kind==='ripple'){ // a planted thought: a small ink ensō, the mark of Ripples
    return stem+`<g class="bloom"><circle cx="${x}" cy="${y}" r="17" fill="#f7f1e3" opacity=".92"/><path d="M ${x-13} ${y+6} A 14 14 0 1 1 ${x+12} ${y+8}" stroke="#574437" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/></g>`}
  const [c1,c2]=PAL[Math.floor(r2*PAL.length)],n=5+Math.floor(r*3),rad=15+r2*6;let pet='';
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+r*3,px=x+Math.cos(a)*rad*.62,py=y+Math.sin(a)*rad*.62;
    pet+=`<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${(rad*.62).toFixed(1)}" ry="${(rad*.36).toFixed(1)}" transform="rotate(${(a*180/Math.PI).toFixed(0)} ${px.toFixed(1)} ${py.toFixed(1)})" fill="${i%2?c1:c2}" opacity=".72"/>`}
  const centre=m.photo?'#7d8f5e':'#d9a441';
  return stem+`<g class="bloom">${pet}<circle cx="${x}" cy="${y}" r="${(rad*.3).toFixed(1)}" fill="${centre}" opacity=".9"/></g>`;
}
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
    return `<button class="fl${m.id===newId?' new':''}" data-id="${m.id}" aria-label="${esc(label)}" style="left:${x}%;top:${y}%;width:${sz*.6}px;height:${sz}px;opacity:${op};z-index:${100-Math.round(depth*99)};--sw:${(6+hash(m.id+'s')*4).toFixed(1)}s;--dl:-${(hash(m.id+'d')*6).toFixed(1)}s;--amp:${(1.6+hash(m.id+'a')*1.6).toFixed(1)}deg"><svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${flowerSVG(m)}</svg></button>`}).join('');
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
  const r=m.rid&&AW.ripBy(m.rid);$('#mQuote').hidden=!r;$('#mQuote').textContent=r?r.memo:'';$('#mOpen').hidden=!(editing&&r);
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
$('#mOpen').onclick=()=>{const rid=editing&&editing.rid;AW.closeSheet();if(rid){setSpace('ripples');AW.setRipple(rid);AW.go('sToday')}};
$('#bPlant').onclick=()=>openMoment(null);$('#gFirst').onclick=()=>openMoment(null);

/* the bridge from Ripples: plant the closing thought */
const plantBtn=$('#aPlant');
if(plantBtn)plantBtn.onclick=()=>{const r=AW.CUR();if(!r)return;openMoment(null,{kind:'ripple',rid:r.id})};

if(location.hash==='#garden')setSpace('garden');
window.AWG={setSpace,space:()=>space};
})();
