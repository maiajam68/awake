/* AWAKE · Attention Garden life: light that follows the day, the season's touches, rare visitors.
   Quiet by design: few particles, occasional visitors, everything stops when the garden isn't open. */
(()=>{
const app=document.getElementById('app'),sg=document.getElementById('sGarden'),field=document.getElementById('gField');
if(!sg)return;
const sky=document.createElement('div');sky.className='g-sky';document.getElementById('garden').appendChild(sky);
const tint=document.createElement('div');tint.className='g-tint';sg.insertBefore(tint,field.nextSibling);
const cv=document.createElement('canvas');cv.className='g-fx';cv.setAttribute('aria-hidden','true');sg.insertBefore(cv,tint.nextSibling);
const cx=cv.getContext('2d'),RM=matchMedia('(prefers-reduced-motion: reduce)');
let W=0,H=0,DPR=1;
const R=(a,b)=>a+Math.random()*(b-a);
function size(){DPR=Math.min(2,devicePixelRatio||1);W=sg.clientWidth;H=sg.clientHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);cx.setTransform(DPR,0,0,DPR,0,0);seed()}

/* ---------- light through the day ---------- */
const phaseOf=(d=new Date())=>{const h=d.getHours()+d.getMinutes()/60;return h>=5&&h<7.5?'dawn':h>=7.5&&h<16.5?'day':h>=16.5&&h<19?'golden':h>=19&&h<21?'dusk':'night'};
let phase=phaseOf();
const season=()=>document.documentElement.dataset.season||'autumn';
function applyLight(){phase=(window.__gPhase)||phaseOf();app.dataset.gtime=phase}

/* ---------- the season's touches ---------- */
let parts=[],stars=[],flies=[];
function seed(){
  const se=season(),n={spring:14,summer:10,autumn:10,winter:46}[se];parts=[];
  for(let i=0;i<n;i++)parts.push(newPart(se,true));
  stars=[];for(let i=0;i<70;i++)stars.push({x:R(0,1),y:R(0,.42),r:R(.5,1.5),p:R(0,6.3)});
  flies=[];for(let i=0;i<9;i++)flies.push({x:R(.05,.95),y:R(.55,.92),vx:R(-.01,.01),vy:R(-.006,.006),p:R(0,6.3)});
}
function newPart(se,anywhere){
  const p={se,x:R(-.05,1.05),y:anywhere?R(-.1,1):R(-.15,-.02),r:R(0,6.3),vr:R(-1,1),sz:R(.6,1.2),sw:R(.5,1.4),ph:R(0,6.3)};
  if(se==='winter'){p.vy=R(.012,.03);p.sz=R(.6,1.6)}
  else if(se==='summer'){p.y=anywhere?R(.2,.9):R(.6,1.05);p.vy=-R(.004,.01)} // dandelion seeds drift upward
  else p.vy=R(.02,.035);
  p.c=se==='spring'?['#f4c4cf','#f8d6dc','#efb3c0'][Math.floor(R(0,3))]:se==='autumn'?['#e08a55','#d9a441','#c9694a','#e6b46a'][Math.floor(R(0,4))]:'#fff';
  return p;
}
function drawPart(p,t){
  const x=p.x*W+Math.sin(t*p.sw+p.ph)*14,y=p.y*H;cx.save();cx.translate(x,y);cx.rotate(p.r);
  if(p.se==='winter'){cx.globalAlpha=.75;cx.fillStyle='#fff';cx.beginPath();cx.arc(0,0,1.6*p.sz,0,7);cx.fill()}
  else if(p.se==='summer'){cx.globalAlpha=.55;cx.strokeStyle='#fff';cx.lineWidth=.8;for(let k=0;k<7;k++){const a=k/7*6.28;cx.beginPath();cx.moveTo(0,0);cx.lineTo(Math.cos(a)*5*p.sz,Math.sin(a)*5*p.sz-3);cx.stroke()}cx.strokeStyle='rgba(120,110,90,.6)';cx.beginPath();cx.moveTo(0,0);cx.lineTo(0,7*p.sz);cx.stroke()}
  else if(p.se==='spring'){cx.globalAlpha=.72;cx.fillStyle=p.c;cx.beginPath();cx.ellipse(0,0,5*p.sz,3*p.sz,0,0,7);cx.fill()}
  else{cx.globalAlpha=.78;cx.fillStyle=p.c;cx.beginPath();cx.moveTo(0,-7*p.sz);cx.quadraticCurveTo(6*p.sz,0,0,7*p.sz);cx.quadraticCurveTo(-6*p.sz,0,0,-7*p.sz);cx.fill()}
  cx.restore();
}

/* ---------- rare visitors ---------- */
let visitor=null,nextVisit=performance.now()+R(5000,9000);
const WING=[['#f2b48a','#e9965f'],['#b9cfe6','#93b2d4'],['#f6ecc4','#e8d89a'],['#e7c3d6','#d6a3bf']];
function blooms(){return [...field.querySelectorAll('.fl:not(.st)')].map(b=>{const r=b.getBoundingClientRect(),s=sg.getBoundingClientRect();return{x:r.left-s.left+r.width/2,y:r.top-s.top+r.height*.14}}).filter(p=>p.y>0&&p.x>20&&p.x<W-20)}
function spawn(now){
  const day=phase==='dawn'||phase==='day'||phase==='golden',se=season();
  if(!day){nextVisit=now+R(30000,60000);return}
  if(se!=='winter'&&Math.random()<.72){
    const bl=blooms(),from={x:Math.random()<.5?-30:W+30,y:R(H*.25,H*.6)},land=bl.length?bl[Math.floor(R(0,bl.length))]:null;
    visitor={k:'fly',t0:now,from,land,to:{x:from.x<0?W+40:-40,y:R(H*.1,H*.4)},c:WING[Math.floor(R(0,WING.length))],dur1:R(5500,7500),stay:land?R(4500,8000):0,dur2:R(5000,7000)};
  }else visitor={k:'bird',t0:now,y:R(H*.12,H*.3),dir:Math.random()<.5?1:-1,dur:R(9000,13000)};
}
const bezP=(a,b,c,t)=>({x:(1-t)**2*a.x+2*(1-t)*t*b.x+t*t*c.x,y:(1-t)**2*a.y+2*(1-t)*t*b.y+t*t*c.y});
function drawButterfly(x,y,flap,ang,c){
  cx.save();cx.translate(x,y);cx.rotate(ang);const s=1.7;cx.scale(1,1);
  for(const side of[-1,1]){cx.save();cx.scale(side*Math.max(.12,flap),1);
    cx.globalAlpha=.82;cx.fillStyle=c[0];cx.beginPath();cx.ellipse(7*s,-5*s,8*s,6.5*s,-.5,0,7);cx.fill();
    cx.fillStyle=c[1];cx.beginPath();cx.ellipse(5.5*s,5*s,5*s,4*s,.4,0,7);cx.fill();
    cx.globalAlpha=.35;cx.strokeStyle='#6b5443';cx.lineWidth=.7;cx.beginPath();cx.ellipse(7*s,-5*s,8*s,6.5*s,-.5,0,7);cx.stroke();cx.restore()}
  cx.globalAlpha=.9;cx.strokeStyle='#4a3b31';cx.lineWidth=2.2;cx.beginPath();cx.moveTo(0,-10);cx.lineTo(0,12);cx.stroke();
  cx.lineWidth=.8;cx.beginPath();cx.moveTo(0,-10);cx.lineTo(-5,-18);cx.moveTo(0,-10);cx.lineTo(5,-18);cx.stroke();cx.restore();
}
function drawVisitor(now){
  const v=visitor,t=now-v.t0;
  if(v.k==='bird'){const p=t/v.dur;if(p>1){visitor=null;nextVisit=now+R(25000,50000);return}
    const x=v.dir>0?-30+p*(W+60):W+30-p*(W+60),y=v.y+Math.sin(p*9)*8,f=Math.sin(now/120)*5;
    cx.save();cx.globalAlpha=.55;cx.strokeStyle='#5c5a5f';cx.lineWidth=1.6;cx.lineCap='round';cx.beginPath();cx.moveTo(x-9,y-f);cx.quadraticCurveTo(x-4,y-2,x,y);cx.quadraticCurveTo(x+4,y-2,x+9,y-f);cx.stroke();cx.restore();return}
  let x,y,flap,ang=0;const wob=Math.sin(now/260)*10;
  if(t<v.dur1){const p=t/v.dur1,e=1-(1-p)**2,target=v.land||{x:W/2,y:H*.45},ctrl={x:(v.from.x+target.x)/2,y:Math.min(v.from.y,target.y)-120};
    ({x,y}=bezP(v.from,ctrl,target,e));y+=v.land?wob*(1-e):wob;flap=Math.abs(Math.sin(now/70));ang=Math.sin(now/400)*.25}
  else if(t<v.dur1+v.stay){x=v.land.x;y=v.land.y;const rest=(t-v.dur1)/700;flap=.35+.65*Math.abs(Math.sin(rest))*(Math.sin(now/1500)>.3?1:.15)}
  else{const p=(t-v.dur1-v.stay)/v.dur2;if(p>1){visitor=null;nextVisit=now+R(22000,45000);return}
    const start=v.land||{x:W/2,y:H*.45},ctrl={x:(start.x+v.to.x)/2,y:Math.min(start.y,v.to.y)-140};({x,y}=bezP(start,ctrl,v.to,p*p));y+=wob;flap=Math.abs(Math.sin(now/65));ang=Math.sin(now/380)*.3}
  drawButterfly(x,y,flap,ang,v.c);
}

/* ---------- night sky and fireflies ---------- */
function drawNight(t){
  const night=phase==='night',dusk=phase==='dusk';
  if(night){for(const s of stars){cx.globalAlpha=.35+.35*Math.sin(t*1.3+s.p);cx.fillStyle='#fff';cx.beginPath();cx.arc(s.x*W,s.y*H,s.r,0,7);cx.fill()}
    const mx=W*.8,my=H>W?H*.3:H*.17,g=cx.createRadialGradient(mx,my,4,mx,my,70);g.addColorStop(0,'rgba(255,250,230,.55)');g.addColorStop(1,'rgba(255,250,230,0)');
    cx.globalAlpha=1;cx.fillStyle=g;cx.beginPath();cx.arc(mx,my,70,0,7);cx.fill();cx.fillStyle='rgba(250,246,228,.95)';cx.beginPath();cx.arc(mx,my,17,0,7);cx.fill()}
  if((night||dusk)&&season()!=='winter')for(const f of flies){f.x+=f.vx*.016+Math.sin(t*.7+f.p)*.0006;f.y+=f.vy*.016+Math.cos(t*.5+f.p)*.0005;
    if(f.x<0||f.x>1)f.vx*=-1;if(f.y<.5||f.y>.95)f.vy*=-1;const a=Math.max(0,Math.sin(t*1.1+f.p));if(a<.05)continue;
    const x=f.x*W,y=f.y*H,g=cx.createRadialGradient(x,y,0,x,y,9);g.addColorStop(0,`rgba(255,240,150,${.9*a})`);g.addColorStop(1,'rgba(255,240,150,0)');cx.globalAlpha=1;cx.fillStyle=g;cx.beginPath();cx.arc(x,y,9,0,7);cx.fill()}
  cx.globalAlpha=1;
}

/* ---------- loop (only while the garden is open and visible) ---------- */
let run=false,last=0;
function frame(now){
  if(!run)return;requestAnimationFrame(frame);
  if(now-last<33)return;const dt=Math.min(.1,(now-last)/1000||.033);last=now;const t=now/1000;
  cx.clearRect(0,0,W,H);drawNight(t);
  for(const p of parts){p.y+=p.vy*dt;p.r+=p.vr*dt*.6;
    if(p.y>1.05||p.y<-.2){Object.assign(p,newPart(p.se,false))}drawPart(p,t)}
  if(!visitor&&now>nextVisit)spawn(now);if(visitor)drawVisitor(now);
}
function still(){cx.clearRect(0,0,W,H);drawNight(0)}
function update(){
  const on=app.classList.contains('sp-garden')&&!document.hidden;applyLight();
  if(on&&!run){size();if(RM.matches){still();return}run=true;last=0;requestAnimationFrame(frame)}
  if(!on)run=false;
}
new MutationObserver(update).observe(app,{attributes:true,attributeFilter:['class']});
document.addEventListener('visibilitychange',update);
addEventListener('resize',()=>{if(app.classList.contains('sp-garden'))size()});
setInterval(()=>{const p=phaseOf();if(p!==phase&&!window.__gPhase){applyLight();if(RM.matches&&run===false)still()}},60000);
applyLight();update();
})();
