/* AWAKE · Garden backup and sync.
   Backup: one file with every entry and photo; restoring merges it in.
   Sync: a private code made on this device. The code never leaves the device: from it we derive
   (1) an id the server files your Garden under, and (2) an AES-GCM key. Entries and photos are
   encrypted here before upload, so the server only ever holds bytes it cannot read. */
(()=>{
const {$,toast}=AW, S=window.AWGSTORE;
if(!S||!crypto.subtle)return;
const CK='awake-sync-v1', UK='awake-sync-up', enc=new TextEncoder(), dec=new TextDecoder();
let cfg=null;try{cfg=JSON.parse(localStorage.getItem(CK)||'null')}catch(e){}
let UP={};try{UP=JSON.parse(localStorage.getItem(UK)||'{}')||{}}catch(e){}   // photo key -> entry id, already uploaded
const saveCfg=()=>{try{cfg?localStorage.setItem(CK,JSON.stringify(cfg)):localStorage.removeItem(CK);localStorage.setItem(UK,JSON.stringify(UP))}catch(e){}};

/* ---------- code: 15 random bytes, shown as 6 groups of 4 (Crockford base32: no I, L, O or U) ---------- */
const AL='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
function b32(bytes){let bits=0,val=0,out='';for(const b of bytes){val=(val<<8)|b;bits+=8;while(bits>=5){out+=AL[(val>>>(bits-5))&31];bits-=5}}if(bits)out+=AL[(val<<(5-bits))&31];return out}
function unb32(str){let bits=0,val=0;const out=[];for(const ch of str){const i=AL.indexOf(ch);if(i<0)return null;val=(val<<5)|i;bits+=5;if(bits>=8){out.push((val>>>(bits-8))&255);bits-=8}}return new Uint8Array(out)}
const clean=s=>String(s||'').toUpperCase().replace(/[^0-9A-Z]/g,'').replace(/O/g,'0').replace(/[IL]/g,'1').replace(/U/g,'V');
const pretty=c=>c.match(/.{1,4}/g).join('-');
function newCode(){return b32(crypto.getRandomValues(new Uint8Array(15)))}
function codeBytes(c){const k=clean(c);if(k.length!==24)return null;const b=unb32(k);return b&&b.length===15?b:null}

/* ---------- keys ---------- */
let K=null;   // {gid, key}
async function keysFor(code){
  const raw=codeBytes(code);if(!raw)throw new Error('code');
  const base=await crypto.subtle.importKey('raw',raw,'HKDF',false,['deriveBits','deriveKey']);
  const salt=enc.encode('AWAKE garden');
  const idb=await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info:enc.encode('id v1')},base,256);
  const key=await crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt,info:enc.encode('key v1')},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  return {gid:[...new Uint8Array(idb)].map(b=>b.toString(16).padStart(2,'0')).join(''),key};
}
async function seal(bytes){const iv=crypto.getRandomValues(new Uint8Array(12));const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},K.key,bytes);const out=new Uint8Array(12+ct.byteLength);out.set(iv);out.set(new Uint8Array(ct),12);return out}
async function open(buf){const b=new Uint8Array(buf);return crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},K.key,b.slice(12))}
async function photoKey(id,pv){const h=await crypto.subtle.digest('SHA-256',enc.encode(K.gid+':'+id+':'+(pv||0)));return [...new Uint8Array(h)].slice(0,20).map(b=>b.toString(16).padStart(2,'0')).join('')}

/* ---------- merging two copies of a Garden ---------- */
const mtOf=m=>m.mt||m.at||0;
function merge(a,b){
  const del={...a.del};for(const [id,t] of Object.entries(b.del||{}))del[id]=Math.max(del[id]||0,t);
  const map=new Map();for(const m of [...a.g,...(b.g||[])]){if(!m||!m.id)continue;const c=map.get(m.id);if(!c||mtOf(m)>mtOf(c))map.set(m.id,m)}
  let g=[...map.values()].filter(m=>!(del[m.id]&&del[m.id]>=mtOf(m)));
  // two devices that each Kept the same Ripple: keep one quiet entry for it (notes are never dropped)
  const seen={};g.sort((x,y)=>x.id<y.id?-1:1);
  g=g.filter(m=>{if(m.kind!=='ripple'||m.text||m.photo)return true;const k=m.rid;if(seen[k]){del[m.id]=Math.max(del[m.id]||0,mtOf(m));return false}seen[k]=1;return true});
  return {g,del};
}
const canon=x=>JSON.stringify({g:x.g.slice().sort((p,q)=>p.id<q.id?-1:1),del:Object.keys(x.del).sort().map(k=>[k,x.del[k]])});

/* ---------- talking to the server ---------- */
const base=()=>'/api/garden/'+K.gid;
async function pull(){
  const r=await fetch(base(),{cache:'no-store'});
  if(r.status===404)return {v:0,data:{g:[],del:{}}};
  if(!r.ok)throw new Error('pull '+r.status);
  const v=parseInt(r.headers.get('x-v')||'0',10);
  let data;try{data=JSON.parse(dec.decode(await open(await r.arrayBuffer())))}catch(e){throw new Error('decrypt')}
  return {v,data:{g:data.g||[],del:data.del||{}}};
}
async function push(v,data){
  const body=await seal(enc.encode(JSON.stringify({g:data.g,del:data.del,t:Date.now()})));
  const r=await fetch(base(),{method:'PUT',headers:{'x-v':String(v),'content-type':'application/octet-stream'},body});
  if(r.status===409)return false;
  if(!r.ok)throw new Error('push '+r.status);
  return true;
}

/* ---------- one sync round ---------- */
let busy=false,again=false,status='';
async function syncNow(){
  if(!cfg||!K)return;
  if(busy){again=true;return}busy=true;setStatus('Syncing…');
  try{
    for(let n=0;n<4;n++){
      const remote=await pull(), local=S.state(), m=merge(local,remote.data);
      if(canon(m)!==canon(local))S.apply(m.g,m.del);
      await fetchPhotos(m.g);
      if(canon(m)===canon(remote.data)&&remote.v>0)break;
      if(await push(remote.v,m))break;               // someone else synced in between: merge again
    }
    await sendPhotos();
    cfg.last=Date.now();saveCfg();setStatus('');
  }catch(e){
    console.warn('sync',e);
    setStatus(e.message==='decrypt'?'This code doesn’t open that garden.':navigator.onLine===false?'Offline. Will sync when you’re back online.':'Couldn’t sync just now. Will try again.');
  }finally{busy=false;renderSync();if(again){again=false;setTimeout(syncNow,400)}}
}
async function fetchPhotos(g){
  const have=S.pv();
  for(const m of g){
    if(!m.photo)continue;const pv=m.pv||0;
    if(have[m.id]===pv&&await S.hasPhoto(m.id))continue;
    if(have[m.id]===undefined&&pv===0&&await S.hasPhoto(m.id))continue;     // older photo made before versions existed
    const key=await photoKey(m.id,pv);
    try{const r=await fetch(base()+'/p/'+key,{cache:'no-store'});if(!r.ok)continue;
      const blob=new Blob([await open(await r.arrayBuffer())],{type:'image/jpeg'});await S.putPhoto(m.id,blob,pv);UP[key]=m.id}catch(e){}
  }
  S.refresh();
}
async function sendPhotos(){
  const {g,del}=S.state(),live=new Set();
  for(const m of g){
    if(!m.photo)continue;const key=await photoKey(m.id,m.pv||0);live.add(key);if(UP[key])continue;
    const blob=await S.getPhoto(m.id).catch(()=>null);if(!blob)continue;
    const body=await seal(new Uint8Array(await blob.arrayBuffer()));
    const r=await fetch(base()+'/p/'+key,{method:'PUT',headers:{'content-type':'application/octet-stream'},body});
    if(r.ok){UP[key]=m.id;saveCfg()}
  }
  for(const [key,id] of Object.entries(UP)){                  // photos that were replaced or removed
    if(live.has(key))continue;if(!del[id]&&g.find(m=>m.id===id&&m.photo))continue;
    try{await fetch(base()+'/p/'+key,{method:'DELETE'})}catch(e){}delete UP[key];
  }
  saveCfg();
}

let changeT=0;
window.AWSYNC={changed(){if(!cfg)return;clearTimeout(changeT);changeT=setTimeout(syncNow,1500)},now:syncNow};

/* ---------- start, join, stop ---------- */
async function start(code,joining){
  const k=await keysFor(code);K=k;
  if(joining){                                       // check the code opens an existing garden before mixing anything
    let rem;try{rem=await pull()}catch(e){K=null;throw e}
    if(rem.v===0){K=null;throw new Error('empty')}
  }
  cfg={code:clean(code),since:Date.now()};UP={};saveCfg();
  await syncNow();
}
function stop(){cfg=null;K=null;UP={};saveCfg();renderSync()}

/* ---------- backup file ---------- */
const blobToData=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
async function exportFile(){
  const {g,del}=S.state(),photos={};
  for(const m of g)if(m.photo){const b=await S.getPhoto(m.id).catch(()=>null);if(b)photos[m.id]=await blobToData(b)}
  const d=new Date(),name=`AWAKE Garden ${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`;
  const file=new File([JSON.stringify({app:'awake-garden',v:1,exported:Date.now(),g,del,photos})],name,{type:'application/json'});
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'AWAKE Garden'});return}}
  catch(e){if(e&&e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);
}
async function importFile(file){
  let d;try{d=JSON.parse(await file.text())}catch(e){toast('That file isn’t a Garden copy');return}
  if(!d||d.app!=='awake-garden'||!Array.isArray(d.g)){toast('That file isn’t a Garden copy');return}
  const local=S.state(),before=new Set(local.g.map(m=>m.id));
  const m=merge(local,{g:d.g,del:d.del||{}});
  S.apply(m.g,m.del);
  const have=S.pv();
  for(const e of m.g){const src=d.photos&&d.photos[e.id];if(!e.photo||!src)continue;
    if(have[e.id]===(e.pv||0)&&await S.hasPhoto(e.id))continue;
    try{const b=await (await fetch(src)).blob();await S.putPhoto(e.id,b,e.pv||0)}catch(x){}}
  S.refresh();
  const added=m.g.filter(e=>!before.has(e.id)).length;
  toast(added?`Restored ${added} ${added===1?'entry':'entries'}`:'Everything in that copy was already here');
  AWSYNC.changed();
}

/* ---------- Settings + sheet ---------- */
const ago=t=>{const s=(Date.now()-t)/1000;return s<60?'just now':s<3600?Math.round(s/60)+' min ago':s<86400?Math.round(s/3600)+' h ago':new Date(t).toLocaleDateString(undefined,{month:'short',day:'numeric'})};
function setStatus(s){status=s;renderSync()}
function renderSync(){
  const on=!!cfg;
  $('#gsState').textContent=on?(status||(cfg.last?'On · synced '+ago(cfg.last):'On')):'Off';
  $('#syOff').hidden=on;$('#syOn').hidden=!on;
  if(on){$('#syCode').innerHTML=cfg.code.match(/.{1,4}/g).join('-<wbr>');$('#syStatus').textContent=status||(cfg.last?'Last synced '+ago(cfg.last)+'.':'Not synced yet.')}
}
$('#gsExport').onclick=()=>exportFile().catch(()=>toast('Couldn’t make a copy'));
$('#gsImport').onclick=()=>$('#gsFile').click();
$('#gsFile').onchange=e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(f)importFile(f)};
$('#gsSync').onclick=()=>{renderSync();$('#syJoinBox').hidden=true;$('#syIn').value='';AW.sheet('shSync')};
$('#syStart').onclick=async()=>{const b=$('#syStart');b.disabled=true;try{await start(newCode(),false);toast('Sync is on')}catch(e){toast('Couldn’t start sync. Check your connection.');stop()}finally{b.disabled=false}};
$('#syHave').onclick=()=>{$('#syJoinBox').hidden=false;setTimeout(()=>$('#syIn').focus(),50)};
$('#syJoin').onclick=async()=>{const v=$('#syIn').value;if(!codeBytes(v)){toast('A code has 24 letters and numbers');return}
  const b=$('#syJoin');b.disabled=true;
  try{await start(v,true);toast('Joined. Your gardens are merged.')}
  catch(e){cfg=null;saveCfg();toast(e.message==='empty'?'No garden found for that code':e.message==='decrypt'?'That code doesn’t match':'Couldn’t join. Check your connection.')}
  finally{b.disabled=false;renderSync()}};
$('#syIn').addEventListener('input',e=>{const c=clean(e.target.value).slice(0,24);const p=c?pretty(c):'';if(e.target.value!==p)e.target.value=p});
$('#syCopy').onclick=async()=>{try{await navigator.clipboard.writeText(pretty(cfg.code));toast('Code copied')}catch(e){toast('Couldn’t copy. Select the code instead.')}};
$('#syNow').onclick=()=>syncNow();
$('#syStop').onclick=()=>{stop();toast('Sync is off on this device. Your entries stay here.')};

/* ---------- when to sync ---------- */
renderSync();
if(cfg&&codeBytes(cfg.code))keysFor(cfg.code).then(k=>{K=k;syncNow()}).catch(()=>{});else if(cfg){cfg=null;saveCfg()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cfg&&K&&Date.now()-(cfg.last||0)>20000)syncNow()});
addEventListener('online',()=>{if(cfg&&K)syncNow()});
setInterval(()=>{if(!document.hidden&&cfg&&K)renderSync()},60000);
})();
