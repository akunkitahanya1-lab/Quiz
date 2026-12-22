(()=>{'use strict';
const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d');
const fxCv=$('fxCv'),fxG=fxCv.getContext('2d');
const BASE_H=270,BASE_GROUND_Y=220;
let VW=480,VH=270,groundShift=0;
g.imageSmoothingEnabled=false;
const R=(ctx,c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x|0,y|0,w|0,h|0)};
const PASS=70;
const isTouchDevice=()=>'ontouchstart' in window||navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
const reduced=()=>!!sv.calm||(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);

/* ================= SAVE STATE (GRADE 1 ONLY) ================= */
const SAVE_KEY='pa_g1_v1';
const fresh=()=>({done:[0,0,0,0,0,0],score:[[],[],[],[],[],[]],weak:[[],[],[],[],[],[]],hist:[],badges:[],coins:0,stars:0,mas:80,mv:50,sv:75,mute:0,mus:1,calm:0,fs:0,touchMode:0});
let sv=fresh();
try{
  const d=JSON.parse(localStorage.getItem(SAVE_KEY))||{};
  for(const k in sv){const v=d[k],a=sv[k];if(Array.isArray(a)){if(Array.isArray(v))sv[k]=v}else if(Number.isFinite(v))sv[k]=v}
  sv.done=fresh().done.map((_,i)=>Math.max(0,Math.min(10,sv.done[i]|0)));
  for(const k of['score','weak'])sv[k]=fresh()[k].map((_,i)=>Array.isArray(sv[k][i])?sv[k][i]:[]);
}catch(e){}
const save=()=>{try{localStorage.setItem(SAVE_KEY,JSON.stringify(sv))}catch(e){}};

function applyTouchClass(){
  const on=sv.touchMode===1?true:sv.touchMode===2?false:isTouchDevice();
  document.body.classList.toggle('touch-on',on);
}

/* ================= SVG ICONS ================= */
const svgHeart=f=>`<svg class="ico-svg" viewBox="0 0 12 10" aria-hidden="true"><path d="M1 2h2V1h2v1h2V1h2v1h2v3H9v2H7v2H5V7H3V5H1V2z" fill="${f?'#ff4757':'#4a4268'}" stroke="#131033" stroke-width=".8"/></svg>`;
const svgCoin=()=>`<svg class="ico-svg" viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1" width="8" height="10" fill="#ffd23f" stroke="#131033" stroke-width="1"/><rect x="4" y="3" width="4" height="6" fill="#fff2a6"/></svg>`;
const svgLock=()=>`<svg class="ico-svg" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 5V3h4v2" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="2" y="5" width="8" height="6" fill="currentColor"/></svg>`;
const svgCheck=()=>`<svg class="ico-svg" viewBox="0 0 12 12" aria-hidden="true"><polyline points="2,6 5,9 10,3" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;

/* ================= AUDIO ENGINE ================= */
let AC=null,masterG=null,mg=null,sg=null,bgT=null,bgStep=0,lastSfx={};
function ac(){
  if(AC){if(AC.state==='suspended')AC.resume().catch(()=>{});return AC}
  try{
    AC=new(window.AudioContext||window.webkitAudioContext)();
    const comp=AC.createDynamicsCompressor();
    comp.threshold.value=-14;comp.knee.value=20;comp.ratio.value=8;comp.attack.value=.005;comp.release.value=.1;
    masterG=AC.createGain();mg=AC.createGain();sg=AC.createGain();
    mg.connect(masterG);sg.connect(masterG);masterG.connect(comp);comp.connect(AC.destination);
    vol();
  }catch(e){}
  return AC;
}
function vol(){
  if(!AC)return;
  masterG.gain.value=sv.mute?0:sv.mas/100;
  mg.gain.value=sv.mute||!sv.mus?0:(sv.mv/100)*0.42;
  sg.gain.value=sv.mute?0:(sv.sv/100)*0.88;
}
function canPlay(key,cd=55){const n=performance.now();if(lastSfx[key]&&n-lastSfx[key]<cd)return false;lastSfx[key]=n;return true}
function tone(f,d,ty='square',sl=0,out=null,gain=.14){
  if(sv.mute||!ac())return;
  try{
    const o=AC.createOscillator(),v=AC.createGain(),t=AC.currentTime;
    o.type=ty;o.frequency.setValueAtTime(f,t);
    if(sl)o.frequency.linearRampToValueAtTime(sl,t+d);
    v.gain.setValueAtTime(0.001,t);
    v.gain.linearRampToValueAtTime(gain,t+0.01);
    v.gain.exponentialRampToValueAtTime(0.001,t+d);
    o.connect(v);v.connect(out||sg);o.start(t);o.stop(t+d+0.01);
  }catch(e){}
}
const seq=(arr,d=.08,ty='square',gn=.13)=>arr.forEach((f,i)=>setTimeout(()=>tone(f,d,ty,0,sg,gn),i*d*800));
const S={
  click:()=>{if(canPlay('clk',40))tone(420,.07,'square',560)},
  hover:()=>{if(canPlay('hov',75))tone(620,.035,'triangle',740,sg,.07)},
  select:()=>{if(canPlay('sel',40))seq([520,660],.05,'square',.1)},
  confirm:()=>seq([440,587,784],.065,'square',.12),
  correct:()=>seq([523,659,784,1047],.095,'square',.14),
  incorrect:()=>seq([260,210],.12,'triangle',.14),
  back:()=>tone(360,.08,'triangle',240),
  unlock:()=>seq([523,659,784,988,1319],.08,'square',.13),
  start:()=>seq([392,523,659,784],.08,'square',.13),
  jump:()=>{if(canPlay('jmp',90))tone(280,.14,'square',620,sg,.12)},
  land:()=>{if(canPlay('lnd',90))tone(140,.08,'triangle',85,sg,.1)},
  collect:()=>{if(canPlay('col',50))seq([988,1319],.07,'square',.11)},
  checkpoint:()=>seq([392,523,659,784],.08,'triangle',.13),
  monsterMove:()=>{if(canPlay('mm',450))tone(120,.05,'triangle',95,sg,.04)},
  monsterHit:()=>{if(canPlay('mh',60))tone(180,.18,'sawtooth',75,sg,.13)},
  stageComplete:()=>seq([523,659,784,659,1047],.1,'square',.14),
  bossIn:()=>seq([196,185,175,165,131],.14,'sawtooth',.12),
  victory:()=>seq([523,659,784,1047,784,1047,1319],.11,'square',.14),
  hurt:()=>{if(canPlay('hrt',120))tone(300,.16,'sawtooth',120,sg,.13)},
  defeat:()=>seq([330,294,262,220],.13,'triangle',.12)
};
const BGM_WORLDS=[
  {base:262,pat:[0,2,4,2,5,4,2,0,0,3,5,3,4,2,1,0],ty:'triangle',ms:220},
  {base:294,pat:[0,4,2,5,4,2,3,1,0,2,4,6,5,3,2,0],ty:'sine',ms:205},
  {base:330,pat:[0,2,5,4,2,0,3,5,4,2,6,4,5,3,1,0],ty:'triangle',ms:195},
  {base:220,pat:[0,3,2,4,1,3,0,2,4,2,1,0,3,1,0,0],ty:'sine',ms:260},
  {base:247,pat:[0,2,4,5,4,2,0,4,5,4,2,1,0,2,4,0],ty:'square',ms:185}
];
function bgm(w){
  clearInterval(bgT);bgT=null;
  if(w==null||sv.mute||!sv.mus)return;
  const cfg=BGM_WORLDS[w%5],PR=[1,9/8,5/4,4/3,3/2,5/3,15/8,2];
  bgStep=0;
  bgT=setInterval(()=>{
    if(st==='pause'||st==='quiz'||sv.mute||!sv.mus)return;
    const n=cfg.pat[bgStep%16];
    tone(cfg.base*PR[n%PR.length]*(bgStep%32<16?1:.5),cfg.ms/1150,cfg.ty,0,mg,0.09);
    bgStep++;
  },cfg.ms);
}

/* ================= FX PARTICLES ================= */
let fxP=[],fxT=[],shakeT=0,shakeMag=0;
function resizeFx(){fxCv.width=window.innerWidth;fxCv.height=window.innerHeight}
function burst(x,y,col='#ffd23f',n=10){
  if(reduced())return;
  for(let i=0;i<n;i++){
    const a=Math.random()*Math.PI*2,sp=1.5+Math.random()*3.8;
    fxP.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-1.2,l:18+Math.random()*14,m:32,s:4+Math.random()*4,c:Array.isArray(col)?col[i%col.length]:col});
  }
}
function floatText(x,y,txt,col='#ffd23f'){fxT.push({x,y,vy:-1.1,l:42,m:42,txt,col})}
function shake(mag=3,t=8){if(!reduced()){shakeMag=mag;shakeT=t}}
function tickFx(){
  if(!fxP.length&&!fxT.length){fxG.clearRect(0,0,fxCv.width,fxCv.height);return}
  fxG.clearRect(0,0,fxCv.width,fxCv.height);
  for(let i=fxP.length-1;i>=0;i--){
    const q=fxP[i];q.x+=q.vx;q.y+=q.vy;q.vy+=0.16;q.l--;
    fxG.globalAlpha=Math.max(0,q.l/q.m);fxG.fillStyle=q.c;fxG.fillRect(q.x|0,q.y|0,q.s|0,q.s|0);
    if(q.l<=0)fxP.splice(i,1);
  }
  fxG.font='10px "Press Start 2P","Courier New",monospace';fxG.textAlign='center';
  for(let i=fxT.length-1;i>=0;i--){
    const q=fxT[i];q.y+=q.vy;q.l--;
    fxG.globalAlpha=Math.max(0,q.l/q.m);fxG.fillStyle='#131033';fxG.fillText(q.txt,q.x+1,q.y+1);
    fxG.fillStyle=q.col;fxG.fillText(q.txt,q.x,q.y);
    if(q.l<=0)fxT.splice(i,1);
  }
  fxG.globalAlpha=1;
}

/* ================= GSAP HELPERS ================= */
function animPress(el){
  if(!el||reduced())return;
  if(window.gsap){gsap.fromTo(el,{scale:0.9},{scale:1,duration:0.22,ease:'back.out(2.2)',overwrite:'auto'})}
}
function animPageIn(id,mode='pop'){
  const box=id&&document.querySelector('#'+id+' .box');
  if(!box||reduced())return;
  if(window.gsap){
    gsap.killTweensOf(box);
    const from=mode==='slide'?{x:36,opacity:0}:mode==='zoom'?{scale:0.86,opacity:0}:{y:16,opacity:0};
    gsap.fromTo(box,from,{x:0,y:0,scale:1,opacity:1,duration:0.24,ease:'power2.out'});
    const items=box.querySelectorAll('.card,.st-card,.opt-card');
    if(items.length)gsap.fromTo(items,{y:10,opacity:0},{y:0,opacity:1,duration:0.2,stagger:0.03,ease:'power1.out',overwrite:'auto'});
  }else{box.classList.remove('pop');void box.offsetWidth;box.classList.add('pop')}
}
function animShake(el){
  if(!el||reduced())return;
  if(window.gsap)gsap.fromTo(el,{x:-6},{x:0,duration:0.28,ease:'elastic.out(2,0.2)',overwrite:'auto'});
}

/* ================= PIKO SPRITE SHEET ================= */
const AN={idle:[0,4,14],walk:[1,6,7],run:[2,6,4],jump:[3,2,8],fall:[4,2,8],land:[5,3,4],celebrate:[6,4,8],hurt:[7,2,8],talk:[8,4,9]};
const SHEET=[new Image(),new Image()];
function piko(x2,name,t,x,y,s=1,left=0){
  const[r,n,d]=AN[name]||AN.idle,f=Math.floor(t/d)%n,im=SHEET[left];
  x2.imageSmoothingEnabled=false;
  if(im&&im.naturalWidth)x2.drawImage(im,f*40,r*52,40,52,x|0,y|0,40*s,52*s);
  else{
    x2.save();x2.translate((x+20*s)|0,(y+44*s)|0);x2.scale((left?-1:1)*s,s);
    R(x2,'#131033',-9,-28,18,28);R(x2,'#7a4a22',-8,-8,6,8);R(x2,'#7a4a22',2,-8,6,8);
    R(x2,'#2f80ed',-7,-18,14,10);R(x2,'#ffd23f',-1,-15,2,2);R(x2,'#ffd23f',-1,-12,2,2);
    R(x2,'#ffd4a8',-7,-28,14,10);R(x2,'#e63946',-8,-34,16,7);R(x2,'#fff',-1,-32,4,4);
    x2.restore();
  }
}

/* ================= ADAPTIVE 4-LAYER PARALLAX BACKGROUNDS ================= */
const WORLD_PAL=[
  {name:'GREEN HILLS',sky1:'#3a9dff',sky2:'#87e0ff',mt1:'#398856',mt2:'#4bb56e',g1:'#45c840',g2:'#2c9129',d1:'#8b5a2b',d2:'#5c3818',prop:'#2d7a36'},
  {name:'CANDY FOREST',sky1:'#ff99c8',sky2:'#ffe0f0',mt1:'#b565a7',mt2:'#d88fd0',g1:'#ff85c0',g2:'#e05297',d1:'#9d4edd',d2:'#5a189a',prop:'#ff5d8f'},
  {name:'SKY ISLAND',sky1:'#48bfe3',sky2:'#caf0f8',mt1:'#90e0ef',mt2:'#edf6f9',g1:'#72efdd',g2:'#4ea8de',d1:'#7b9eb8',d2:'#4d6b82',prop:'#48bfe3'},
  {name:'CRYSTAL CAVE',sky1:'#140b2e',sky2:'#2c1654',mt1:'#3c1e6e',mt2:'#5a2d9c',g1:'#56cfe1',g2:'#3a86ff',d1:'#312c51',d2:'#1e1a36',prop:'#72efdd'},
  {name:'LEARNING CASTLE',sky1:'#3d405b',sky2:'#81b29a',mt1:'#5e548e',mt2:'#7d6ea8',g1:'#b8b8d1',g2:'#7a7a96',d1:'#52526b',d2:'#36364a',prop:'#ffd23f'}
];
function drawWorldBG(wIdx,cx,t){
  const p=WORLD_PAL[wIdx%5],syOff=groundShift;
  const skySplit=110+syOff;
  R(g,p.sky1,0,0,VW,skySplit);
  R(g,p.sky2,0,skySplit,VW,VH-skySplit);
  const sunX=Math.max(40,VW-72),sunY=Math.max(18,Math.round(syOff*0.22)+22);
  if(wIdx===3){
    const starCount=Math.max(28,Math.round(VW/14));
    for(let i=0;i<starCount;i++){const sx=(i*73)%VW,sy=(i*41)%Math.max(120,skySplit+20);R(g,((t>>3)+i)%4===0?'#72efdd':'#fff',sx,sy,2,2)}
  }else if(wIdx===4){
    R(g,'#fff2cc',sunX+2,sunY+2,22,22);R(g,'#ffd23f',sunX+5,sunY+5,16,16);
  }else{
    R(g,'#ffba08',sunX,sunY,28,28);R(g,'#ffd23f',sunX+4,sunY+4,20,20);
  }
  const cloudWrap=VW+240;
  const cloudCount=Math.max(6,Math.ceil(cloudWrap/160));
  for(let i=0;i<cloudCount;i++){
    const x=(((i*170-cx*.14+t*.14)%cloudWrap)+cloudWrap)%cloudWrap-80;
    const y=Math.max(16,24+Math.round(syOff*0.35)+(i%3)*24);
    if(wIdx!==3){R(g,'rgba(255,255,255,.9)',x,y,46,10);R(g,'rgba(255,255,255,.9)',x+8,y-6,28,8)}
    if(i%2===0&&wIdx<3){
      const bw=VW+120;
      const bx=(((i*120-cx*.2+t*.45)%bw)+bw)%bw-40;
      const by=y+18,fl=(t>>3)&1;
      R(g,'#131033',bx,by,4,2);R(g,'#131033',bx-3,by+(fl?-2:1),3,2);R(g,'#131033',bx+4,by+(fl?-2:1),3,2);
    }
  }
  const mtCount=Math.ceil(VW/140)+2;
  for(let j=-1;j<mtCount;j++){
    const mx=j*140-((cx*.28)%140),mh=142+syOff+(j&1)*16;
    R(g,p.mt1,mx,mh,140,VH-mh);R(g,p.mt2,mx+14,mh-8,96,12);
    if(wIdx===2){R(g,'#56cfe1',mx+58,mh+6,8,70)}
    if(wIdx===3){R(g,'#72efdd',mx+26,mh-16,10,20);R(g,'#ff70a6',mx+92,mh-12,8,16)}
  }
  const propCount=Math.ceil(VW/96)+2;
  for(let j=-1;j<propCount;j++){
    const ex=j*96-((cx*.55)%96);
    if(wIdx===0){R(g,'#6e3b17',ex+30,178+syOff,10,48);R(g,'#237a24',ex+18,158+syOff,34,24);R(g,'#38d36f',ex+22,162+syOff,22,12)}
    else if(wIdx===1){R(g,'#fff',ex+30,176+syOff,8,48);R(g,'#ff5d8f',ex+16,162+syOff,36,18);R(g,'#ffd23f',ex+24,166+syOff,8,6)}
    else if(wIdx===2){R(g,'#edf6f9',ex+16,174+syOff,52,14);R(g,'#90e0ef',ex+24,188+syOff,36,8)}
    else if(wIdx===3){R(g,'#56cfe1',ex+26,184+syOff,12,40);R(g,'#c77dff',ex+42,194+syOff,10,30)}
    else{
      R(g,'#6e6e8a',ex+20,148+syOff,36,78);R(g,'#ffd23f',ex+32,164+syOff,12,16);
      const fl=(t>>4)&1;R(g,'#e63946',ex+38,132+syOff,14+(fl?2:0),9);R(g,'#fff',ex+37,130+syOff,2,18);
    }
  }
}

/* ================= MONSTERS ================= */
function drawMonster(ctx,e,t){
  if(e.dead&&!(e.deadT>0))return;
  ctx.save();ctx.translate(e.x|0,e.y|0);ctx.scale(e.dir,1);
  if(e.dead){const k=e.deadT/18;ctx.scale(1+(1-k)*.5,Math.max(.1,k));ctx.globalAlpha=k}
  if(e.hitT>0&&!e.dead){ctx.translate((t&1)?2:-2,0);ctx.globalAlpha=0.72}
  const walking=e.state==='walk',a=walking?((t>>3)&1):0;
  if(e.t==='bloby'){
    const sq=walking?Math.abs(Math.sin(t*0.18))*3:Math.sin(t*0.09)*1.2;
    const wd=walking?Math.sin(t*0.18)*1.5:0;
    R(ctx,'#131033',-9-wd,-12+sq,18+wd*2,12-sq);
    R(ctx,'#2ec44d',-8-wd,-11+sq,16+wd*2,10-sq);
    R(ctx,'#7bf17b',-6,-10+sq,6,3);
    R(ctx,'#fff',-5,-8+sq,4,4);R(ctx,'#fff',1,-8+sq,4,4);
    R(ctx,'#131033',-3,-7+sq,2,2);R(ctx,'#131033',3,-7+sq,2,2);
    R(ctx,'#145c22',-2,-3+sq,4,1);
  }else if(e.t==='spiky'){
    R(ctx,'#131033',-8,-12,16,10);R(ctx,'#ff8a2b',-7,-11,14,8);R(ctx,'#ffd166',-5,-10,10,3);
    for(let i=0;i<4;i++){const dy=(a&&i%2)?1:0;R(ctx,'#131033',-7+i*4,-17+dy,3,6);R(ctx,'#e63946',-6+i*4,-16+dy,2,4)}
    R(ctx,'#fff',-4,-7,3,3);R(ctx,'#fff',2,-7,3,3);R(ctx,'#131033',-3,-6,2,2);R(ctx,'#131033',3,-6,2,2);
    R(ctx,'#a84400',-6,-2,4,2+(a?1:0));R(ctx,'#a84400',2,-2,4,2+(a?0:1));
  }else if(e.t==='crawbit'){
    const bob=walking?((t>>2)&1):0;
    R(ctx,'#131033',-9,-9+bob,18,7);R(ctx,'#3a9dff',-8,-8+bob,16,5);R(ctx,'#90e0ef',-6,-7+bob,12,2);
    for(let i=0;i<3;i++){const ly=(walking&&(i+a)%2)?1:0;R(ctx,'#131033',-7+i*6,-2,3,3-ly);R(ctx,'#1d5fa7',-6+i*6,-2,1,2-ly)}
    R(ctx,'#fff',-3,-8+bob,4,4);R(ctx,'#fff',2,-8+bob,4,4);
    R(ctx,'#131033',-1,-7+bob,2,2);R(ctx,'#131033',4,-7+bob,2,2);
    if(e.state==='idle')R(ctx,'#ffd23f',-1,-4+bob,2,1);
    else R(ctx,'#131033',-2,-4+bob,4,1);
  }else{
    const stomp=walking?(a?1:0):0;
    R(ctx,'#131033',-11,-20+stomp,22,18);R(ctx,'#6c757d',-10,-19+stomp,20,16);R(ctx,'#adb5bd',-9,-18+stomp,18,5);
    R(ctx,'#343a40',-7,-12+stomp,14,5);R(ctx,'#ffd23f',-5,-11+stomp,3,3);R(ctx,'#ffd23f',2,-11+stomp,3,3);
    R(ctx,'#495057',-9,-4,6,5+(a?1:0));R(ctx,'#495057',3,-4,6,5+(a?0:1));
  }
  ctx.restore();ctx.globalAlpha=1;
}

/* ================= PIXEL ILLUSTRATION LIBRARY ================= */
function drawApple(ctx,x,y,s=1){ctx.save();ctx.translate(x|0,y|0);ctx.scale(s,s);R(ctx,'#131033',-6,-4,12,11);R(ctx,'#e63946',-5,-3,10,9);R(ctx,'#ff758f',-3,-1,3,3);R(ctx,'#4f2d14',-1,-7,2,4);R(ctx,'#38d36f',1,-7,4,3);ctx.restore()}
function drawOrange(ctx,x,y,s=1){ctx.save();ctx.translate(x|0,y|0);ctx.scale(s,s);R(ctx,'#131033',-6,-5,12,11);R(ctx,'#ff8a2b',-5,-4,10,9);R(ctx,'#ffd166',-3,-2,3,3);R(ctx,'#2d8a2d',-1,-7,3,3);ctx.restore()}
function drawBall(ctx,x,y,s=1,col='#3a9dff'){ctx.save();ctx.translate(x|0,y|0);ctx.scale(s,s);R(ctx,'#131033',-6,-6,12,12);R(ctx,col,-5,-5,10,10);R(ctx,'#fff',-3,-3,4,3);ctx.restore()}
function drawCount(ctx,n,W2,H2,kind='apple'){
  const count=Math.max(0,Math.min(10,n|0));if(!count)return;
  const cols=count<=5?count:Math.ceil(count/2),rows=count<=5?1:2,s=count<=4?1.35:count<=6?1.15:0.95;
  const gx=Math.min(28,(W2-16)/cols),gy=rows===1?0:24,sx=(W2-(cols-1)*gx)/2,sy=rows===1?H2/2+2:H2/2-10;
  for(let i=0;i<count;i++){const r=Math.floor(i/cols),c=i%cols;const ix=sx+c*gx,iy=sy+r*gy;if(kind==='orange')drawOrange(ctx,ix,iy,s);else if(kind==='ball')drawBall(ctx,ix,iy,s);else drawApple(ctx,ix,iy,s)}
}
function drawMathExpr(ctx,a,op,b,W2,H2){
  R(ctx,'#fff6cc',8,H2/2-26,W2-16,52);
  ctx.strokeStyle='#131033';ctx.lineWidth=3;ctx.strokeRect(8,H2/2-26,W2-16,52);
  ctx.fillStyle='#131033';ctx.font='bold 24px "Courier New",monospace';
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(`${a} ${op} ${b} = ?`,W2/2,H2/2+1);
}
function drawNum(ctx,n,W2,H2,col='#131033'){R(ctx,'#fff6cc',W2/2-28,H2/2-22,56,44);ctx.strokeStyle='#131033';ctx.lineWidth=3;ctx.strokeRect(W2/2-28,H2/2-22,56,44);ctx.fillStyle=col;ctx.font='bold 28px "Courier New",monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(n),W2/2,H2/2+2)}
function drawTxtTile(ctx,txt,W2,H2,col='#e63946'){R(ctx,'#e8f4ff',W2/2-54,H2/2-20,108,40);ctx.strokeStyle='#131033';ctx.lineWidth=3;ctx.strokeRect(W2/2-54,H2/2-20,108,40);ctx.fillStyle=col;ctx.font=txt.length>6?'bold 12px "Courier New",monospace':txt.length>4?'bold 15px "Courier New",monospace':'bold 24px "Courier New",monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,W2/2,H2/2+1)}
function drawSwatch(ctx,hex,W2,H2){R(ctx,'#131033',W2/2-28,H2/2-18,56,36);R(ctx,hex,W2/2-24,H2/2-14,48,28);R(ctx,'rgba(255,255,255,.35)',W2/2-20,H2/2-10,12,6)}
function drawShape(ctx,s,W2,H2){
  const cx=W2/2,cy=H2/2;ctx.save();ctx.strokeStyle='#131033';ctx.lineWidth=3;
  if(s===0){ctx.fillStyle='#3a9dff';ctx.beginPath();ctx.arc(cx,cy,18,0,7);ctx.fill();ctx.stroke()}
  else if(s===1){R(ctx,'#131033',cx-18,cy-18,36,36);R(ctx,'#3a9dff',cx-14,cy-14,28,28)}
  else if(s===2){ctx.fillStyle='#38d36f';ctx.beginPath();ctx.moveTo(cx,cy-19);ctx.lineTo(cx-22,cy+17);ctx.lineTo(cx+22,cy+17);ctx.closePath();ctx.fill();ctx.stroke()}
  else if(s===3){R(ctx,'#131033',cx-30,cy-13,60,26);R(ctx,'#ff8a2b',cx-26,cy-9,52,18)}
  else if(s===4){ctx.fillStyle='#a855f7';ctx.beginPath();ctx.moveTo(cx,cy-20);ctx.lineTo(cx+20,cy);ctx.lineTo(cx,cy+20);ctx.lineTo(cx-20,cy);ctx.closePath();ctx.fill();ctx.stroke()}
  else{ctx.fillStyle='#ffd23f';ctx.beginPath();for(let i=0;i<10;i++){const r=i%2?8:20,a=i*Math.PI/5-Math.PI/2;ctx[i?'lineTo':'moveTo'](cx+r*Math.cos(a),cy+r*Math.sin(a))}ctx.closePath();ctx.fill();ctx.stroke()}
  ctx.restore();
}
function drawAnimal(ctx,type,W2,H2){
  const cx=W2/2,cy=H2/2+4;ctx.save();ctx.translate(cx|0,cy|0);
  if(type==='cat'){R(ctx,'#131033',-14,-12,28,22);R(ctx,'#ff9f1c',-12,-10,24,18);R(ctx,'#131033',-14,-20,8,9);R(ctx,'#ff9f1c',-12,-18,5,7);R(ctx,'#131033',6,-20,8,9);R(ctx,'#ff9f1c',7,-18,5,7);R(ctx,'#fff',-7,-5,5,5);R(ctx,'#fff',2,-5,5,5);R(ctx,'#000',-5,-4,2,3);R(ctx,'#000',4,-4,2,3);R(ctx,'#ff70a6',-2,1,4,3)}
  else if(type==='dog'){R(ctx,'#131033',-14,-12,28,22);R(ctx,'#a97142',-12,-10,24,18);R(ctx,'#593518',-18,-8,6,14);R(ctx,'#593518',12,-8,6,14);R(ctx,'#fff',-7,-5,5,5);R(ctx,'#fff',2,-5,5,5);R(ctx,'#000',-5,-4,2,3);R(ctx,'#000',4,-4,2,3)}
  else if(type==='fish'){R(ctx,'#131033',-14,-10,26,20);R(ctx,'#3a9dff',-12,-8,22,16);R(ctx,'#131033',10,-12,10,24);R(ctx,'#ff8a2b',12,-9,6,18);R(ctx,'#fff',-7,-4,5,5);R(ctx,'#000',-6,-3,2,3)}
  else if(type==='bird'){R(ctx,'#131033',-12,-10,24,20);R(ctx,'#e63946',-10,-8,20,16);R(ctx,'#ffd23f',10,-4,8,6);R(ctx,'#fff',-4,-5,5,5);R(ctx,'#000',-2,-4,2,3)}
  else{R(ctx,'#131033',-15,-12,30,22);R(ctx,'#fff',-13,-10,26,18);R(ctx,'#222',-10,-8,8,8);R(ctx,'#222',4,-4,7,8);R(ctx,'#ff99ac',-7,1,14,7)}
  ctx.restore();
}
function drawFruit(ctx,type,W2,H2){
  const cx=W2/2,cy=H2/2;
  if(type==='apple')drawApple(ctx,cx,cy,1.9);
  else if(type==='orange')drawOrange(ctx,cx,cy,1.9);
  else if(type==='banana'){ctx.save();ctx.strokeStyle='#131033';ctx.lineWidth=10;ctx.beginPath();ctx.arc(cx,cy+8,18,Math.PI*1.15,Math.PI*1.85);ctx.stroke();ctx.strokeStyle='#ffd23f';ctx.lineWidth=6;ctx.stroke();ctx.restore()}
  else{[[0,-7],[-7,0],[7,0],[-4,7],[4,7]].forEach(([dx,dy])=>{R(ctx,'#131033',cx+dx-5,cy+dy-5,10,10);R(ctx,'#8e44ad',cx+dx-4,cy+dy-4,8,8)})}
}
function drawVehicle(ctx,type,W2,H2){
  const cx=W2/2,cy=H2/2;ctx.save();ctx.translate(cx|0,cy|0);
  if(type==='plane'){R(ctx,'#131033',-24,-6,48,12);R(ctx,'#3a9dff',-22,-4,44,8);R(ctx,'#131033',-5,-16,10,32);R(ctx,'#fff',-3,-14,6,28)}
  else if(type==='ship'){R(ctx,'#131033',-22,2,44,12);R(ctx,'#e63946',-20,4,40,8);R(ctx,'#131033',-9,-10,18,14);R(ctx,'#fff',-7,-8,14,10)}
  else if(type==='train'){R(ctx,'#131033',-24,-10,48,20);R(ctx,'#38d36f',-22,-8,44,16);R(ctx,'#ffd23f',-16,-5,10,7);R(ctx,'#ffd23f',6,-5,10,7)}
  else{R(ctx,'#131033',-24,-10,48,20);R(ctx,'#ff8a2b',-22,-8,44,16);R(ctx,'#bde0fe',-16,-5,12,7);R(ctx,'#bde0fe',4,-5,12,7)}
  ctx.restore();
}
function drawObj(ctx,type,W2,H2){
  const cx=W2/2,cy=H2/2;ctx.save();ctx.translate(cx|0,cy|0);
  if(type==='book'){R(ctx,'#131033',-14,-14,28,28);R(ctx,'#e63946',-12,-12,24,24);R(ctx,'#fff8e7',-9,-9,18,18);R(ctx,'#131033',-1,-12,3,24)}
  else if(type==='chair'){R(ctx,'#131033',-10,-16,7,30);R(ctx,'#8d5524',-8,-14,3,26);R(ctx,'#131033',-10,0,20,7);R(ctx,'#8d5524',-8,2,16,3)}
  else if(type==='table'){R(ctx,'#131033',-20,-7,40,9);R(ctx,'#b07d4b',-18,-5,36,5);R(ctx,'#131033',-16,2,5,14);R(ctx,'#131033',11,2,5,14)}
  else if(type==='bag'){R(ctx,'#131033',-13,-11,26,24);R(ctx,'#ff8a2b',-11,-9,22,20);R(ctx,'#ffd23f',-5,0,10,7)}
  else{drawBall(ctx,0,0,2,'#e63946')}
  ctx.restore();
}
function drawWeather(ctx,type,W2,H2){
  const cx=W2/2,cy=H2/2;
  if(type==='sun'){ctx.fillStyle='#ffd23f';ctx.strokeStyle='#131033';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,13,0,7);ctx.fill();ctx.stroke()}
  else if(type==='rain'){R(ctx,'#90a4ae',cx-20,cy-12,40,14);for(let i=-1;i<=1;i++)R(ctx,'#3a9dff',cx+i*11,cy+6,4,10)}
  else if(type==='cloud'){R(ctx,'#131033',cx-22,cy-7,44,18);R(ctx,'#fff',cx-20,cy-5,40,14)}
  else{R(ctx,'#38d36f',cx-22,cy-5,34,4);R(ctx,'#72efdd',cx-16,cy+3,36,4)}
}
function drawPlant(ctx,type,W2,H2){
  const cx=W2/2,cy=H2/2;
  if(type==='root'){R(ctx,'#7a4a22',cx-24,cy,48,16);R(ctx,'#d4a373',cx-12,cy+5,24,4)}
  else if(type==='leaf'){R(ctx,'#131033',cx-14,cy-9,28,18);R(ctx,'#38d36f',cx-12,cy-7,24,14)}
  else if(type==='flower'){R(ctx,'#2d8a2d',cx-2,cy,4,18);R(ctx,'#ff70a6',cx-11,cy-12,22,16);R(ctx,'#ffd23f',cx-4,cy-7,8,6)}
  else{R(ctx,'#6e3b17',cx-4,cy-2,8,20);R(ctx,'#38d36f',cx-16,cy-18,32,18)}
}
function drawBody(ctx,type,W2,H2){
  const cx=W2/2,cy=H2/2;
  if(type==='eye'){ctx.fillStyle='#fff';ctx.strokeStyle='#131033';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(cx,cy,20,11,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#3a9dff';ctx.beginPath();ctx.arc(cx,cy,7,0,7);ctx.fill();ctx.fillStyle='#000';ctx.beginPath();ctx.arc(cx,cy,3,0,7);ctx.fill()}
  else if(type==='ear'){R(ctx,'#131033',cx-10,cy-14,20,28);R(ctx,'#ffd4a8',cx-8,cy-12,16,24)}
  else if(type==='hand'){R(ctx,'#131033',cx-12,cy-3,24,18);R(ctx,'#ffd4a8',cx-10,cy-1,20,14);for(let i=-2;i<=1;i++)R(ctx,'#ffd4a8',cx+i*5+1,cy-12,4,12)}
  else{R(ctx,'#131033',cx-16,cy-5,32,16);R(ctx,'#6e3b17',cx-14,cy-3,28,12)}
}
function drawVis(cvEl,vis){
  if(!cvEl)return;const ctx=cvEl.getContext('2d'),W2=cvEl.width,H2=cvEl.height;
  ctx.imageSmoothingEnabled=false;R(ctx,'#fffdf5',0,0,W2,H2);if(!vis)return;
  if(vis.k==='count')drawCount(ctx,vis.v,W2,H2,vis.sym||'apple');
  else if(vis.k==='math')drawMathExpr(ctx,vis.a,vis.op,vis.b,W2,H2);
  else if(vis.k==='num')drawNum(ctx,vis.v,W2,H2);
  else if(vis.k==='letter')drawTxtTile(ctx,vis.v,W2,H2,vis.col||'#e63946');
  else if(vis.k==='color')drawSwatch(ctx,vis.v,W2,H2);
  else if(vis.k==='shape')drawShape(ctx,vis.v,W2,H2);
  else if(vis.k==='animal')drawAnimal(ctx,vis.v,W2,H2);
  else if(vis.k==='fruit')drawFruit(ctx,vis.v,W2,H2);
  else if(vis.k==='vehicle')drawVehicle(ctx,vis.v,W2,H2);
  else if(vis.k==='object')drawObj(ctx,vis.v,W2,H2);
  else if(vis.k==='weather')drawWeather(ctx,vis.v,W2,H2);
  else if(vis.k==='plant')drawPlant(ctx,vis.v,W2,H2);
  else if(vis.k==='body')drawBody(ctx,vis.v,W2,H2);
  else if(vis.k==='pattern'){const arr=vis.v,gap=(W2-20)/arr.length;arr.forEach((c,i)=>R(ctx,c,12+i*gap,H2/2-11,Math.max(12,gap-6),22))}
}
function drawStageIllust(cvEl,si,sn){
  const ctx=cvEl.getContext('2d'),W2=cvEl.width,H2=cvEl.height,wp=WORLD_PAL[si%5];
  ctx.imageSmoothingEnabled=false;R(ctx,wp.sky2,0,0,W2,H2);R(ctx,wp.g1,0,H2-16,W2,16);
  if(sn===10){drawBossCanvas(ctx,W2/2,H2/2+4,0.6,'idle',0);return}
  if(si===0){if(sn<=2)drawNum(ctx,sn,W2,H2-10);else if(sn<=4)drawCount(ctx,Math.min(6,sn),W2,H2-10,'apple');else if(sn<=6)drawMathExpr(ctx,sn-3,'+',2,W2,H2-10);else if(sn<=8)drawMathExpr(ctx,sn,'-',2,W2,H2-10);else drawShape(ctx,sn%6,W2,H2-10)}
  else if(si===1){if(sn<=2)drawNum(ctx,sn,W2,H2-10);else if(sn<=4)drawSwatch(ctx,COL[sn%6][2],W2,H2-10);else if(sn<=6)drawFruit(ctx,['apple','orange','banana','grape'][sn%4],W2,H2-10);else if(sn<=8)drawAnimal(ctx,['cat','dog','fish','bird'][sn%4],W2,H2-10);else drawObj(ctx,['book','chair','table','bag'][sn%4],W2,H2-10)}
  else if(si===2){if(sn<=3)drawTxtTile(ctx,['A','I','U','E','O'][sn%5],W2,H2-10);else if(sn<=6)drawObj(ctx,['book','chair','table','bag','ball'][sn%5],W2,H2-10);else drawTxtTile(ctx,['BU - ..','BO - ..','ME - ..','TA - ..','KU - ..'][sn%5],W2,H2-10,'#2f80ed')}
  else if(si===3){if(sn%3===1)drawAnimal(ctx,['cat','fish','bird','dog'][sn%4],W2,H2-10);else if(sn%3===2)drawPlant(ctx,['leaf','flower','tree','root'][sn%4],W2,H2-10);else drawWeather(ctx,['sun','rain','cloud','wind'][sn%4],W2,H2-10)}
  else if(si===4){if(sn%2===1)drawVehicle(ctx,['plane','ship','train','bus'][sn%4],W2,H2-10);else drawBody(ctx,['eye','ear','hand','foot'][sn%4],W2,H2-10)}
  else{if(sn%3===1)drawSwatch(ctx,COL[sn%COL.length][2],W2,H2-10);else if(sn%3===2)drawShape(ctx,sn%6,W2,H2-10);else drawVis(cvEl,{k:'pattern',v:[COL[0][2],COL[1][2],COL[0][2],COL[1][2]]})}
}
function drawResIcon(cvEl,ok){
  const ctx=cvEl.getContext('2d'),W2=cvEl.width,H2=cvEl.height;R(ctx,'#fffdf5',0,0,W2,H2);
  ctx.strokeStyle='#131033';ctx.lineWidth=3;
  if(ok){ctx.fillStyle='#38d36f';ctx.beginPath();ctx.arc(W2/2,H2/2,18,0,7);ctx.fill();ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(W2/2-8,H2/2);ctx.lineTo(W2/2-2,H2/2+7);ctx.lineTo(W2/2+9,H2/2-7);ctx.stroke()}
  else{ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(W2/2,H2/2,18,0,7);ctx.fill();ctx.stroke();R(ctx,'#131033',W2/2-2,H2/2-10,5,12);R(ctx,'#131033',W2/2-2,H2/2+5,5,5)}
}
function drawBossCanvas(ctx,cx,cy,s,act,t){
  ctx.save();ctx.translate(cx|0,cy|0);ctx.scale(s,s);
  const bob=act==='defeat'?14:Math.sin(t*0.1)*3;ctx.translate(0,bob);if(act==='defeat')ctx.globalAlpha=.4;
  R(ctx,'#131033',-24,-24,48,48);R(ctx,'#5c2d91',-21,-21,42,42);R(ctx,'#ffd23f',-21,-21,42,4);R(ctx,'#ffd23f',-21,17,42,4);
  R(ctx,'#e63946',-28,-14,8,28);R(ctx,'#e63946',20,-14,8,28);
  R(ctx,'#ffd23f',-12,-32,24,9);R(ctx,'#ffd23f',-10,-36,5,5);R(ctx,'#ffd23f',-2,-38,5,7);R(ctx,'#ffd23f',6,-36,5,5);
  R(ctx,act==='hit'?'#fff':'#00f5ff',-13,-9,9,7);R(ctx,act==='hit'?'#fff':'#00f5ff',4,-9,9,7);
  R(ctx,'#ffd23f',-7,5,14,8);ctx.restore();ctx.globalAlpha=1;
}

/* ================= GRADE 1 (KELAS 1 SD/MI) QUESTION BANK ================= */
const rn=n=>Math.floor(Math.random()*n),sh=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=rn(i+1);[b[i],b[j]]=[b[j],b[i]]}return b};
const SUBJ=['Matematika','Bahasa Inggris','Bahasa Indonesia','Sains Dasar','Pengetahuan Umum','Warna & Bentuk'];
const DESC=['Angka 1–10, hitung, tambah, kurang','Numbers, colors, fruits, animals','Huruf vokal, benda, suku kata','Hewan, tumbuhan, dan cuaca','Transportasi & anggota tubuh','Warna dasar, bentuk & pola'];
const QTY=[2,3,3,4,4,4,4,4,4,4];
const LV=['Pemula','Dasar','Mudah','Mudah Plus','Menengah','Menengah Plus','Mahir','Tantangan','Persiapan Ujian','Ujian Boss'];
const NID=['NOL','SATU','DUA','TIGA','EMPAT','LIMA','ENAM','TUJUH','DELAPAN','SEMBILAN','SEPULUH'];
const NEN=['ZERO','ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','TEN'];
const COL=[['MERAH','RED','#e63946'],['BIRU','BLUE','#3a9dff'],['KUNING','YELLOW','#ffd23f'],['HIJAU','GREEN','#38d36f'],['HITAM','BLACK','#222222'],['UNGU','PURPLE','#9b51e0'],['JINGGA','ORANGE','#ff8a2b'],['COKELAT','BROWN','#8d5524']];
const SHP=['LINGKARAN','PERSEGI','SEGITIGA','PERSEGI PANJANG','BELAH KETUPAT','BINTANG'];

function makeQ(id,subj,stage,topic,question,visual,answerType,correctOpt,wrongOpts,hint,explanation){
  const seen=new Set([correctOpt.label]);
  const wr=wrongOpts.filter(o=>{if(seen.has(o.label))return false;seen.add(o.label);return true}).slice(0,3);
  return{id,subject:subj,stage,topic,question,visual,answerType,options:sh([correctOpt,...wr]),correctAnswer:correctOpt.label,hint,explanation};
}
function buildQ(si,stNum){
  const out=[],cnt=QTY[stNum-1];
  for(let i=0;i<cnt;i++){
    if(si===0){
      // MATEMATIKA KELAS 1 SD/MI
      if(stNum<=2){
        const n=1+(((stNum-1)*3+i)%10);
        out.push(makeQ(`m1-${stNum}-${i}`,SUBJ[si],stNum,'Angka 1–10',`[S${stNum}.${i+1}] Angka apakah ini?`,{k:'num',v:n},'word',{label:NID[n]},[n-1,n+1,n+2,n-2].filter(x=>x>=0&&x<=10&&x!==n).map(x=>({label:NID[x]})),'Hitung dari satu.',`Angka ${n} dibaca ${NID[n]}.`));
      }else if(stNum<=4){
        const syms=['apple','orange','ball'];
        const n=2+(i+stNum)%7;
        const sym=syms[(i+stNum)%3];
        const nm=sym==='apple'?'apel':sym==='orange'?'jeruk':'bola';
        out.push(makeQ(`m1-${stNum}-${i}`,SUBJ[si],stNum,'Menghitung',`Berapa jumlah ${nm} ini?`,{k:'count',v:n,sym},'word',{label:NID[n]},[n-1,n+1,n+2,n-2].filter(x=>x>=1&&x<=10&&x!==n).map(x=>({label:NID[x]})),'Hitung satu per satu.',`Jumlah ${nm} ada ${n} (${NID[n]}).`));
      }else if(stNum<=6){
        const a=1+(((stNum-4)*2+i)%5),b=1+((stNum+i*2)%5);
        const ans=a+b;
        out.push(makeQ(`m1-${stNum}-${i}`,SUBJ[si],stNum,'Penjumlahan','Berapa hasil penjumlahan ini?',{k:'math',a,op:'+',b},'word',{label:String(ans)},[ans-1,ans+1,ans+2,ans-2].filter(x=>x>=0&&x<=10&&x!==ans).map(x=>({label:String(x)})),`Hitung maju ${b} langkah dari ${a}.`,`${a} + ${b} = ${ans}.`));
      }else if(stNum<=8){
        const a=5+(((stNum-6)*2+i)%5),b=1+((stNum+i)%Math.min(4,a-1));
        const ans=a-b;
        out.push(makeQ(`m1-${stNum}-${i}`,SUBJ[si],stNum,'Pengurangan','Berapa hasil pengurangan ini?',{k:'math',a,op:'-',b},'word',{label:String(ans)},[ans-1,ans+1,ans+2,ans-2].filter(x=>x>=0&&x<=10&&x!==ans).map(x=>({label:String(x)})),`Hitung mundur ${b} langkah dari ${a}.`,`${a} - ${b} = ${ans}.`));
      }else{
        const s=(stNum+i)%6;
        out.push(makeQ(`m1-${stNum}-${i}`,SUBJ[si],stNum,'Bangun Datar','Bentuk apakah ini?',{k:'shape',v:s},'word',{label:SHP[s]},[0,1,2,3,4,5].filter(x=>x!==s).map(x=>({label:SHP[x]})),'Lihat jumlah sisinya.',`Ini adalah ${SHP[s]}.`));
      }
    }else if(si===1){
      // BAHASA INGGRIS KELAS 1 SD/MI
      if(stNum<=2){
        const n=1+(((stNum-1)*3+i)%9);
        out.push(makeQ(`e1-${stNum}-${i}`,SUBJ[si],stNum,'Numbers',`[S${stNum}.${i+1}] What number is this?`,{k:'num',v:n},'word',{label:NEN[n]},[n-1,n+1,n+2,n-2].filter(x=>x>=1&&x<=10&&x!==n).map(x=>({label:NEN[x]})),'Count from one in English.',`${n} is ${NEN[n]}.`));
      }else if(stNum<=4){
        const c=(stNum+i)%6;
        out.push(makeQ(`e1-${stNum}-${i}`,SUBJ[si],stNum,'Colors','What color is this?',{k:'color',v:COL[c][2]},'word',{label:COL[c][1]},[0,1,2,3,4,5].filter(x=>x!==c).map(x=>({label:COL[x][1]})),'Look at the color.',`It is ${COL[c][1]}.`));
      }else if(stNum<=6){
        const F=[['APPLE','apple'],['ORANGE','orange'],['BANANA','banana'],['GRAPE','grape']];
        const f=F[(stNum+i)%4];
        out.push(makeQ(`e1-${stNum}-${i}`,SUBJ[si],stNum,'Fruits','What fruit is this?',{k:'fruit',v:f[1]},'word',{label:f[0]},F.filter(x=>x[0]!==f[0]).map(x=>({label:x[0]})),'Look at the fruit.',`This is ${f[0]}.`));
      }else if(stNum<=8){
        const A=[['CAT','cat'],['DOG','dog'],['FISH','fish'],['BIRD','bird'],['COW','cow']];
        const a=A[(stNum+i)%A.length];
        out.push(makeQ(`e1-${stNum}-${i}`,SUBJ[si],stNum,'Animals','What animal is this?',{k:'animal',v:a[1]},'word',{label:a[0]},A.filter(x=>x[0]!==a[0]).map(x=>({label:x[0]})),'Look closely at the animal.',`This is a ${a[0]}.`));
      }else{
        const O=[['BOOK','book'],['CHAIR','chair'],['TABLE','table'],['BAG','bag'],['BALL','ball']];
        const o=O[(stNum+i)%O.length];
        out.push(makeQ(`e1-${stNum}-${i}`,SUBJ[si],stNum,'Objects','What object is this?',{k:'object',v:o[1]},'word',{label:o[0]},O.filter(x=>x[0]!==o[0]).map(x=>({label:x[0]})),'Look at the classroom object.',`This is a ${o[0]}.`));
      }
    }else if(si===2){
      // BAHASA INDONESIA KELAS 1 SD/MI
      if(stNum<=3){
        const V=[['A','VOKAL A'],['I','VOKAL I'],['U','VOKAL U'],['E','VOKAL E'],['O','VOKAL O']];
        const v=V[(stNum+i)%5];
        out.push(makeQ(`i1-${stNum}-${i}`,SUBJ[si],stNum,'Huruf Vokal','Nama huruf apakah ini?',{k:'letter',v:v[0]},'word',{label:v[1]},V.filter(x=>x[0]!==v[0]).map(x=>({label:x[1]})),'Vokal: A, I, U, E, O.',`Ini adalah ${v[1]}.`));
      }else if(stNum<=6){
        const O=[['BUKU','book'],['KURSI','chair'],['MEJA','table'],['TAS','bag'],['BOLA','ball']];
        const o=O[(stNum+i)%O.length];
        out.push(makeQ(`i1-${stNum}-${i}`,SUBJ[si],stNum,'Benda Sekitar','Apa nama benda ini?',{k:'object',v:o[1]},'word',{label:o[0]},O.filter(x=>x[0]!==o[0]).map(x=>({label:x[0]})),'Lihat bentuk bendanya.',`Ini adalah ${o[0]}.`));
      }else{
        const SY=[['BU - ...','BUKU','book'],['BO - ...','BOLA','ball'],['ME - ...','MEJA','table'],['TA - ...','TAS','bag'],['KU - ...','KURSI','chair']];
        const item=SY[(stNum+i)%SY.length];
        out.push(makeQ(`i1-${stNum}-${i}`,SUBJ[si],stNum,'Suku Kata','Kata apa yang dimulai suku kata ini?',{k:'letter',v:item[0],col:'#2f80ed'},'word',{label:item[1]},SY.filter(x=>x[1]!==item[1]).map(x=>({label:x[1]})),`Awalannya "${item[0].split(' ')[0]}".`,`${item[1]} dimulai dengan ${item[0].split(' ')[0]}.`));
      }
    }else if(si===3){
      // SAINS DASAR KELAS 1 SD/MI
      if(stNum%3===1){
        const A=[['KUCING','cat'],['IKAN','fish'],['BURUNG','bird'],['ANJING','dog'],['SAPI','cow']];
        const a=A[(stNum+i)%A.length];
        out.push(makeQ(`s1-${stNum}-${i}`,SUBJ[si],stNum,'Hewan','Hewan apakah ini?',{k:'animal',v:a[1]},'word',{label:a[0]},A.filter(x=>x[0]!==a[0]).map(x=>({label:x[0]})),'Perhatikan cirinya.',`Ini adalah ${a[0]}.`));
      }else if(stNum%3===2){
        const P=[['AKAR','root'],['DAUN','leaf'],['BUNGA','flower'],['POHON','tree']];
        const pt=P[(stNum+i)%4];
        out.push(makeQ(`s1-${stNum}-${i}`,SUBJ[si],stNum,'Tumbuhan','Bagian tumbuhan apakah ini?',{k:'plant',v:pt[1]},'word',{label:pt[0]},P.filter(x=>x[0]!==pt[0]).map(x=>({label:x[0]})),'Lihat bagian pohonnya.',`Ini adalah ${pt[0]}.`));
      }else{
        const W=[['CERAH','sun'],['HUJAN','rain'],['BERAWAN','cloud'],['BERANGIN','wind']];
        const wt=W[(stNum+i)%4];
        out.push(makeQ(`s1-${stNum}-${i}`,SUBJ[si],stNum,'Cuaca','Cuaca apakah ini?',{k:'weather',v:wt[1]},'word',{label:wt[0]},W.filter(x=>x[0]!==wt[0]).map(x=>({label:x[0]})),'Lihat langitnya.',`Ini cuaca ${wt[0]}.`));
      }
    }else if(si===4){
      // PENGETAHUAN UMUM KELAS 1 SD/MI
      if(stNum%2===1){
        const V=[['PESAWAT','plane'],['KAPAL','ship'],['KERETA','train'],['BUS','bus']];
        const v=V[(stNum+i)%4];
        out.push(makeQ(`g1-${stNum}-${i}`,SUBJ[si],stNum,'Transportasi','Kendaraan apakah ini?',{k:'vehicle',v:v[1]},'word',{label:v[0]},V.filter(x=>x[0]!==v[0]).map(x=>({label:x[0]})),'Di mana jalannya?',`Ini adalah ${v[0]}.`));
      }else{
        const B=[['MATA','eye'],['TELINGA','ear'],['TANGAN','hand'],['KAKI','foot']];
        const b=B[(stNum+i)%4];
        out.push(makeQ(`g1-${stNum}-${i}`,SUBJ[si],stNum,'Anggota Tubuh','Bagian tubuh apakah ini?',{k:'body',v:b[1]},'word',{label:b[0]},B.filter(x=>x[0]!==b[0]).map(x=>({label:b[0]})),'Tunjuk bagian yang sama.',`Ini adalah ${b[0]}.`));
      }
    }else{
      // WARNA & BENTUK KELAS 1 SD/MI
      if(stNum%3===1){
        const c=(stNum+i)%6;
        out.push(makeQ(`c1-${stNum}-${i}`,SUBJ[si],stNum,'Warna Dasar','Warna apakah ini?',{k:'color',v:COL[c][2]},'word',{label:COL[c][0]},[0,1,2,3,4,5].filter(x=>x!==c).map(x=>({label:COL[x][0]})),'Lihat warnanya.',`Ini warna ${COL[c][0]}.`));
      }else if(stNum%3===2){
        const s=(stNum+i)%6;
        out.push(makeQ(`c1-${stNum}-${i}`,SUBJ[si],stNum,'Bentuk','Pilih gambar bentuk ini!',{k:'letter',v:SHP[s].slice(0,8)},'visual',{label:SHP[s],vis:{k:'shape',v:s}},[0,1,2,3,4,5].filter(x=>x!==s).map(x=>({label:SHP[x],vis:{k:'shape',v:x}})),'Perhatikan sisinya.',`Bentuk yang benar ${SHP[s]}.`));
      }else{
        const a=(stNum+i)%4,b=(a+1)%4;
        out.push(makeQ(`c1-${stNum}-${i}`,SUBJ[si],stNum,'Pola Warna','Lanjutkan pola ini!',{k:'pattern',v:[COL[a][2],COL[b][2],COL[a][2],COL[b][2]]},'visual',{label:COL[a][0],vis:{k:'color',v:COL[a][2]}},[0,1,2,3].filter(x=>x!==a).map(x=>({label:COL[x][0],vis:{k:'color',v:COL[x][2]}})),'Polanya bergantian.',`Berikutnya ${COL[a][0]}.`));
      }
    }
  }
  return out;
}
function stageQs(si,stNum){
  if(stNum===10)return sh([...buildQ(si,2),...buildQ(si,5),...buildQ(si,7),...buildQ(si,9)]).slice(0,4).map((q,i)=>({...q,id:`boss-g1-${si}-${i}`,stage:10}));
  return buildQ(si,stNum).slice(0,4);
}

/* ================= PLATFORMER LEVEL ================= */
const WK=[['tree','pine','bush','flower','rock','sign'],['candy','bush','flower','mush','rock','fence'],['bush','flower','rock','fence','sign','pine'],['crystal','rock','mush','crystal','rock','bush'],['pine','bush','flower','fence','rock','torch']];
const LMK=['house','candy','tower','bigcrystal','castle'];
function gen(w,l,n){
  let seed=(w*131+l*17+7)>>>0;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  const segs=[],plats=[],ents=[],boards=[],coins=[],decor=[],cps=[];let x=0,y=BASE_GROUND_Y;
  const N=2*n+3,ET=['bloby','crawbit','spiky','rocky'],kinds=WK[w%5];
  for(let i=0;i<N;i++){
    const sw=i===0?250:200+((rnd()*80)|0);
    if(i>0&&i<N-1)y=Math.max(172,Math.min(BASE_GROUND_Y,y+[-24,-24,0,24,24][(rnd()*5)|0]));else y=BASE_GROUND_Y;
    segs.push({x,y,w:sw,h:BASE_H-y});
    for(let k=0;k<3;k++)coins.push({x:x+30+k*18,y:y-20,got:0});
    if(i%2===1){plats.push({x:x+70,y:y-58,w:60,h:10});for(let k=0;k<3;k++)coins.push({x:x+86+k*14,y:y-71,got:0})}
    if(i%4===3){plats.push({x:x+140,y:y-104,w:50,h:10});coins.push({x:x+165,y:y-117,got:0})}
    if(i===N>>1||i===N-3)cps.push({x:x+28,y,active:0});
    if(i%2===1&&(i>>1)<n){
      boards.push({x:x+sw-50,y,used:0,i:i>>1});
      ents.push({t:ET[(i+w)%4],x:x+80,y,oy:y,ox:x+80,vy:0,on:1,dir:1,dead:0,hitT:0,r:36,minX:x+18,maxX:x+sw-70,ph:i,state:'walk',wait:0,hopT:60+i*25});
    }else if(i%4===2&&n>=3){
      ents.push({t:ET[(i+w+1)%4],x:x+sw/2|0,y,oy:y,ox:x+sw/2|0,vy:0,on:1,dir:-1,dead:0,hitT:0,r:36,minX:x+18,maxX:x+sw-18,ph:i,state:'walk',wait:0,hopT:90+i*20});
    }
    for(let k=0;k<3;k++)decor.push({x:x+16+((rnd()*(sw-90))|0),y,t:kinds[(rnd()*kinds.length)|0]});
    if(i===2||i===N-3)decor.push({x:x+sw/2|0,y,t:LMK[w%5]});
    x+=sw+(i<N-1?(34+((rnd()*14)|0)):0);
  }
  return{len:x,segs,plats,ents,boards,coins,decor,cps,cp:cps[0]||null,goal:{x:x-34,y:BASE_GROUND_Y}};
}
function drawDecor(d,wi,t){
  const x=d.x,y=d.y,P=WORLD_PAL[wi%5],o='#131033',sw=((t>>4)+(x>>3))%6===0?1:0;
  switch(d.t){
  case'tree':R(g,o,x-3,y-30,8,30);R(g,'#7a4a22',x-2,y-30,6,30);R(g,'#4a2c12',x+1,y-26,2,20);R(g,o,x-15,y-54,32,28);R(g,P.prop,x-14,y-53+sw,30,26);R(g,'#5fd16a',x-10,y-51+sw,10,6);break;
  case'pine':R(g,'#6e3b17',x-2,y-14,5,14);for(let k=0;k<3;k++){R(g,o,x-12+k*3,y-22-k*14,26-k*6,14);R(g,P.prop,x-11+k*3,y-21-k*14,24-k*6,12)}R(g,'#8be28f',x-6,y-48,4,3);break;
  case'bush':R(g,o,x-10,y-12,22,12);R(g,P.prop,x-9,y-11,20,10);R(g,'#8be28f',x-6,y-10+sw,6,3);R(g,'#ff5d8f',x+4,y-7,2,2);break;
  case'flower':R(g,'#2d8a2d',x,y-9,2,9);R(g,['#e63946','#ffd23f','#3a9dff','#fff'][(x>>2)&3],x-2,y-13+sw,6,5);R(g,'#ffd23f',x,y-11+sw,2,2);break;
  case'rock':R(g,o,x-8,y-9,18,9);R(g,'#8a8fa3',x-7,y-8,16,8);R(g,'#b8bccb',x-5,y-8,7,3);R(g,'#6a6f82',x+3,y-4,6,4);break;
  case'mush':R(g,'#fff8e7',x-1,y-6,4,6);R(g,o,x-6,y-12,14,7);R(g,'#e63946',x-5,y-11,12,5);R(g,'#fff',x-3,y-10,2,2);R(g,'#fff',x+3,y-9,2,2);break;
  case'sign':R(g,'#6e3b17',x-1,y-14,3,14);R(g,o,x-9,y-24,20,11);R(g,'#c98c2b',x-8,y-23,18,9);R(g,'#fff8e7',x-5,y-21,12,2);R(g,'#fff8e7',x-5,y-18,8,2);break;
  case'fence':for(let k=0;k<4;k++){R(g,o,x+k*7-1,y-14,5,14);R(g,'#c98c2b',x+k*7,y-13,3,12)}R(g,o,x-1,y-10,26,3);R(g,'#d9a441',x,y-9,24,1);break;
  case'crystal':{const c=['#56cfe1','#c77dff','#ff70a6'][(x>>3)%3],gl=((t>>3)+(x>>4))%8===0?'#fff':c;R(g,o,x-4,y-26,9,26);R(g,c,x-3,y-25,7,25);R(g,gl,x-1,y-23,2,8);R(g,o,x+6,y-16,7,16);R(g,c,x+7,y-15,5,15)}break;
  case'torch':R(g,'#6e6e8a',x-1,y-18,3,18);R(g,((t>>3)&1)?'#ffd23f':'#ff8a2b',x-2,y-24,6,6);break;
  case'house':R(g,o,x-22,y-34,46,34);R(g,'#f2d6a2',x-21,y-33,44,32);R(g,o,x-26,y-46,54,14);R(g,'#c0392b',x-25,y-45,52,12);R(g,'#7a4a22',x-5,y-20,10,20);R(g,'#bde0fe',x-17,y-27,9,9);R(g,'#bde0fe',x+8,y-27,9,9);break;
  case'candy':R(g,'#fff',x-2,y-40,5,40);R(g,o,x-14,y-62,30,26);R(g,'#ff5d8f',x-13,y-61,28,24);R(g,'#fff',x-9,y-57,6,6);R(g,'#ffd23f',x+3,y-50,6,6);break;
  case'tower':R(g,o,x-14,y-64,30,64);R(g,'#9aa3b8',x-13,y-63,28,63);R(g,'#6e7690',x-13,y-40,28,3);R(g,o,x-17,y-72,36,10);R(g,'#c0392b',x-16,y-71,34,8);R(g,'#2b2b44',x-3,y-24,8,14);break;
  case'bigcrystal':{const gl=((t>>3)&7)===0?'#fff':'#c77dff';R(g,o,x-10,y-48,21,48);R(g,'#8e44ad',x-9,y-47,19,47);R(g,gl,x-5,y-42,4,16);R(g,o,x+12,y-30,13,30);R(g,'#56cfe1',x+13,y-29,11,29);R(g,o,x-24,y-24,13,24);R(g,'#ff70a6',x-23,y-23,11,23)}break;
  case'castle':R(g,o,x-30,y-50,62,50);R(g,'#8f8fb0',x-29,y-49,60,49);for(let k=0;k<4;k++){R(g,o,x-30+k*17,y-58,11,10);R(g,'#8f8fb0',x-29+k*17,y-57,9,9)}R(g,'#2b2b44',x-6,y-24,14,24);R(g,'#ffd23f',x-18,y-38,6,8);R(g,'#ffd23f',x+14,y-38,6,8);R(g,'#bbb',x+1,y-76,2,18);R(g,'#e63946',x+3,y-76,10+sw*2,6);break;
  }
}

/* ================= STATE & NAVIGATION ================= */
let st='load',wi=0,li=0,L=null,p=null,T=0,safePos={x:30,y:BASE_GROUND_Y},cpActive=null,cpSnap=null,stageTime=0,lives=3,coins=0;
let quizCool=0,quiz=null,boardQuizCache={},P=[],cam=0,jp=false,run=null,B=null,keys={},tL=0,tR=0,tJ=0,nearBoard=null,prevScreen='menu';
const SZ={bloby:[16,12],spiky:[16,15],crawbit:[16,9],rocky:[20,19]};
const ov=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;

function show(id,mode='pop'){
  document.querySelectorAll('.ov').forEach(e=>e.classList.toggle('on',e.id===id));
  if(id)animPageIn(id,mode);
}
function clearIn(){keys={};tL=tR=tJ=0;jp=false}
function off(){bgm(null);$('hud').classList.remove('on');$('tc').classList.remove('on')}
function toast(m){const t=$('toast');t.textContent=m;t.style.display='block';clearTimeout(toast._t);toast._t=setTimeout(()=>t.style.display='none',2200)}

function menu(){st='menu';off();show('menu','zoom')}
function subjects(){
  st='map';off();
  $('sl').innerHTML=SUBJ.map((n,i)=>`<button class="card" data-i="${i}"><canvas width="112" height="70" id="sc_${i}"></canvas><div class="card-title">${n}</div><div class="card-desc">${DESC[i]}</div><div class="card-prog">${sv.done[i]}/10 STAGE</div><div class="bar"><i style="width:${sv.done[i]*10}%"></i></div></button>`).join('');
  SUBJ.forEach((_,i)=>drawStageIllust($('sc_'+i),i,1));
  $('sl').querySelectorAll('[data-i]').forEach(b=>{
    bindTap(b,e=>{ac();S.click();animPress(b);burst(e.clientX||innerWidth/2,e.clientY||innerHeight/2,'#ffd23f',8);stageScr(+b.dataset.i)});
    b.onmouseenter=S.hover;
  });
  show('subj','slide');
}
function stageScr(s){
  st='map';off();wi=s;$('lt').textContent=`${SUBJ[s]} — KLS 1`;
  $('ll').innerHTML=LV.map((n,i)=>{
    const unlocked=i<=sv.done[s],done=i<sv.done[s],sc=sv.score[s][i],isBoss=i===9;
    return`<button class="st-card ${done?'done':''} ${isBoss?'boss':''}" data-i="${i}" ${unlocked?'':'disabled'}><canvas width="120" height="75" id="stcv_${i}"></canvas><div class="st-title">STAGE ${String(i+1).padStart(2,'0')} - ${n.toUpperCase()}</div><div class="st-desc">${QTY[i]} soal</div><div class="st-status">${done?svgCheck()+' '+sc+'%':unlocked?'TERBUKA':svgLock()+' TERKUNCI'}</div></button>`;
  }).join('');
  LV.forEach((_,i)=>drawStageIllust($('stcv_'+i),s,i+1));
  $('ll').querySelectorAll('[data-i]').forEach(b=>{
    bindTap(b,e=>{if(b.disabled)return;ac();S.click();animPress(b);burst(e.clientX||innerWidth/2,e.clientY||innerHeight/2,iBoss(+b.dataset.i)?'#ff5c6c':'#ffd23f',8);intro(+b.dataset.i)});
    b.onmouseenter=()=>{if(!b.disabled)S.hover()};
  });
  show('map','slide');
}
const iBoss=i=>i===9;
function intro(i){
  st='map';li=i;
  $('it').textContent=`STAGE ${String(i+1).padStart(2,'0')} - ${LV[i].toUpperCase()}`;
  drawStageIllust($('introCv'),wi,i+1);
  $('ii').textContent=`Kelas 1 SD/MI • Jumlah soal: ${QTY[i]} pertanyaan. Nilai lulus: ${PASS}%. Hadiah: ${10+i*5} koin.`;
  show('intro','zoom');
}
function hud(){
  let h='';for(let i=0;i<3;i++)h+=svgHeart(i<lives);
  $('hl').innerHTML=`<span class="hud-hide-sm">PIKO</span>${h}`;
  const tm=Math.floor(stageTime);
  $('hw').textContent=`${SUBJ[wi]} S${li+1} (${L?L.boards.filter(b=>b.used).length+'/'+L.boards.length:''}) ${tm}s`;
  $('hc').innerHTML=`${svgCoin()}<span>${coins}</span>`;
}
function start(){
  const q=stageQs(wi,li+1);
  run={q,right:0,n:0,weak:{}};boardQuizCache={};clearIn();P=[];coins=0;lives=3;stageTime=0;cpActive=null;cpSnap=null;nearBoard=null;S.start();
  if(li===9){st='boss';off();L=null;B={php:4,hp:q.length,max:q.length,t:0,act:'enter',at:60,end:0};S.bossIn();bgm(4);show(null);setTimeout(bossNext,900);return}
  L=gen(wi,li,q.length);cam=0;safePos={x:30,y:BASE_GROUND_Y};respawn();st='play';show(null);
  $('hud').classList.add('on');$('tc').classList.add('on');hud();bgm(wi%5);
}
function respawn(){
  const base=cpActive?{x:cpActive.x,y:cpActive.y}:safePos;
  p={x:base.x,y:base.y-35,w:12,h:33,vx:0,vy:0,on:0,f:1,coy:0,jb:0,land:0,hurt:0,inv:110,cel:0,t:0,hold:0};
}
function triggerGameOver(){
  st='gameover';clearIn();bgm(null);S.defeat();
  const doneB=L?L.boards.filter(b=>b.used).length:0,totB=L?L.boards.length:run.q.length;
  $('goInfo').textContent=`${SUBJ[wi]} Stage ${li+1} berhenti (papan terjawab: ${doneB}/${totB}). Stage & pelajaran lain tetap aman.`;
  show('gameover','zoom');
}
function takeDamage(fromX){
  if(p.inv>0||st!=='play')return;
  lives=Math.max(0,lives-1);
  p.hurt=28;p.inv=110;
  p.vx=(p.x+p.w/2<fromX?-1:1)*2.8;p.vy=-3.8;p.on=0;
  S.hurt();shake(4,8);
  for(let k=0;k<8;k++)P.push({x:p.x+7,y:p.y+20,vx:(Math.random()-.5)*3,vy:-Math.random()*3,l:20,c:'#ff5c6c'});
  hud();
  if(lives<=0){setTimeout(triggerGameOver,280);return}
  floatText(innerWidth/2,innerHeight*0.32,'-1 NYAWA','#ff8a96');
}
function pitFall(){
  if(st!=='play')return;
  lives=Math.max(0,lives-1);
  S.defeat();shake(4,10);hud();
  if(lives<=0){triggerGameOver();return}
  respawn();
  toast(cpActive?'Kembali ke checkpoint!':'Kembali ke posisi aman!');
}

/* ================= QUESTION BOARD ================= */
function openQ(b){
  S.click();st='quiz';clearIn();
  const key=b.i;
  if(!boardQuizCache[key])boardQuizCache[key]={q:run.q[key],status:'unanswered',selectedIdx:null};
  ask(boardQuizCache[key],()=>{b.used=1;coins+=3;p.cel=45;st='play';hud()});
}
function ask(rec,done){
  quiz={rec,done};
  const q=rec.q;
  $('qBadge').textContent=`KLS 1 • STAGE ${li+1} - ${q.topic.toUpperCase()}`;
  $('qCount').textContent=`SOAL ${run.n+1}/${run.q.length}`;
  $('qStatus').textContent=rec.status==='answered'?'TERKUNCI':'BELUM DIJAWAB';
  $('qq').textContent=q.question;
  drawVis($('qp'),q.visual);
  $('quiz').classList.toggle('side',li===9);

  const grid=$('qo');
  grid.className=q.options.length>=4?'cols-4':'';
  grid.innerHTML=q.options.map((opt,i)=>{
    const hasVis=!!opt.vis;
    return`<button class="opt-card ${hasVis?'':'text-only'}" data-oi="${i}">
      ${hasVis?`<canvas width="96" height="60" id="optcv_${i}"></canvas>`:''}
      <div class="opt-label">${opt.label}</div>
      <div class="opt-tag" id="opttag_${i}">PILIH</div>
    </button>`;
  }).join('');
  q.options.forEach((opt,i)=>{if(opt.vis)drawVis($('optcv_'+i),opt.vis)});

  const refreshUI=()=>{
    const locked=rec.status==='answered';
    $('qWarn').style.display=locked?'none':'inline-block';
    $('btnConfirm').style.display=locked?'none':'inline-flex';
    $('btnConfirm').disabled=locked||rec.selectedIdx===null;
    grid.querySelectorAll('.opt-card').forEach((el,j)=>{
      el.disabled=locked;
      el.classList.remove('selected','ok','no');
      if(locked){
        if(q.options[j].label===q.correctAnswer){el.classList.add('ok');$('opttag_'+j).textContent='BENAR'}
        else if(j===rec.selectedIdx){el.classList.add('no');$('opttag_'+j).textContent='PILIHANMU'}
        else $('opttag_'+j).textContent='TERKUNCI';
      }else{
        const sel=j===rec.selectedIdx;
        el.classList.toggle('selected',sel);
        $('opttag_'+j).textContent=sel?'DIPILIH':'PILIH';
      }
    });
    if(locked){
      const isOk=q.options[rec.selectedIdx].label===q.correctAnswer;
      drawResIcon($('qResCv'),isOk);
      $('qResTitle').textContent=isOk?'BENAR!':'BELUM TEPAT';
      $('qResTitle').className='q-res-title '+(isOk?'ok':'no');
      $('qResExp').textContent=isOk?q.explanation:`Petunjuk: ${q.hint} ${q.explanation}`;
      $('qResultBox').classList.add('on');
    }else{$('qResultBox').classList.remove('on')}
  };
  grid.querySelectorAll('.opt-card').forEach(btn=>{
    btn.onmouseenter=()=>{if(rec.status==='unanswered')S.hover()};
    btn.onclick=e=>{
      if(rec.status!=='unanswered')return;
      rec.selectedIdx=+btn.dataset.oi;
      S.select();animPress(btn);burst(e.clientX||innerWidth/2,e.clientY||innerHeight/2,'#ff8a2b',6);
      refreshUI();
    };
  });
  refreshUI();
  show('quiz','zoom');
}
function confirmAnswer(e){
  if(!quiz||quiz.rec.status!=='unanswered'||quiz.rec.selectedIdx===null)return;
  const rec=quiz.rec,q=rec.q;
  rec.status='answered';
  const isOk=q.options[rec.selectedIdx].label===q.correctAnswer;
  S.confirm();animPress($('btnConfirm'));
  run.n++;
  if(isOk){
    run.right++;S.correct();
    burst(e?e.clientX:innerWidth/2,e?e.clientY:innerHeight/2,['#ffd23f','#38d36f','#fff'],16);
    floatText(innerWidth/2,innerHeight*0.3,'+BENAR!','#5ef28e');
  }else{
    run.weak[q.topic]=1;S.incorrect();animShake($('quiz').querySelector('.box'));shake(3,6);
  }
  $('qStatus').textContent='TERKUNCI';
  $('qWarn').style.display='none';$('btnConfirm').style.display='none';
  $('qo').querySelectorAll('.opt-card').forEach((el,j)=>{
    el.disabled=true;el.classList.remove('selected');
    if(q.options[j].label===q.correctAnswer){el.classList.add('ok');$('opttag_'+j).textContent='BENAR'}
    else if(j===rec.selectedIdx){el.classList.add('no');$('opttag_'+j).textContent='PILIHANMU'}
    else $('opttag_'+j).textContent='TERKUNCI';
  });
  drawResIcon($('qResCv'),isOk);
  $('qResTitle').textContent=isOk?'BENAR!':'BELUM TEPAT';
  $('qResTitle').className='q-res-title '+(isOk?'ok':'no');
  $('qResExp').textContent=isOk?q.explanation:`Petunjuk: ${q.hint} ${q.explanation}`;
  $('qResultBox').classList.add('on');
}
function proceedAfterAnswer(){
  if(!quiz||quiz.rec.status!=='answered')return;
  S.click();const d=quiz.done,ok=quiz.rec.q.options[quiz.rec.selectedIdx].label===quiz.rec.q.correctAnswer;
  quiz=null;show(null);d(ok);
}

/* ================= BOSS BATTLE (ADAPTIVE LAYOUT) ================= */
function bossNext(){
  if(st!=='boss'||B.end)return;
  if(document.hidden){setTimeout(bossNext,500);return}
  if(run.n>=run.q.length)return bossEnd();
  ask({q:run.q[run.n],status:'unanswered',selectedIdx:null},good=>{
    B.act=good?'hit':'attack';B.at=45;
    if(good){B.hp=Math.max(0,B.hp-1);S.monsterHit();shake(4,8)}else{B.php=Math.max(0,B.php-1);S.defeat();shake(3,6)}
    setTimeout(bossNext,600);
  });
}
function bossEnd(){B.end=1;const pass=score()>=PASS;B.act=pass?'defeat':'idle';B.at=120;if(pass){S.victory();$('quiz').classList.remove('side')}setTimeout(finish,pass?1400:450)}
const score=()=>run.q.length?Math.round(run.right/run.q.length*100):0;
function drawBoss(){
  B.t++;if(B.at>0)B.at--;const dead=B.act==='defeat';
  const gy=Math.min(VH-40,BASE_GROUND_Y+groundShift);
  R(g,'#1c0f33',0,0,VW,VH);
  R(g,'#3b2a55',0,gy,VW,VH-gy);
  const doorX=Math.round(VW*0.32),isPort=VH>VW;
  if(isPort){
    R(g,'#665',VW/2-26,76,52,70);R(g,dead?'#fe9':'#321',VW/2-16,dead?84:146,32,dead?62:0);
    drawBossCanvas(g,VW/2+38,118,1.5,B.act,B.t);
    piko(g,B.end&&dead?'celebrate':B.act==='hit'?'celebrate':B.act==='attack'&&B.at?'hurt':quiz?'talk':'idle',B.t,VW/2-82,102,1.1);
  }else{
    R(g,'#665',Math.max(180,doorX+40),gy-100,50,100);
    R(g,dead?'#fe9':'#321',Math.max(190,doorX+50),dead?gy-90:gy,30,dead?90:0);
    drawBossCanvas(g,Math.max(130,doorX-10),gy-65,1.8,B.act,B.t);
    piko(g,B.end&&dead?'celebrate':B.act==='hit'?'celebrate':B.act==='attack'&&B.at?'hurt':quiz?'talk':'idle',B.t,Math.max(16,doorX-128),gy-50,1);
  }
  const barW=Math.min(200,VW-24);
  g.fillStyle='#fff';g.font='7px "Press Start 2P","Courier New",monospace';
  g.fillText(`GUARDIAN (${B.hp}/${B.max})`,10,16);
  R(g,'#000',10,22,barW,8);R(g,'#e63946',10,22,barW*B.hp/B.max,8);
  g.fillText(`HP PIKO (${B.php}/4)`,10,44);
  R(g,'#000',10,48,Math.min(120,VW-24),8);R(g,'#38d36f',10,48,Math.min(120,VW-24)*B.php/4,8);
}

/* ================= RESULT, CERT & PROFILE ================= */
function finish(){
  const s=score(),exam_=li===9,pass=!exam_||s>=PASS,first=pass&&sv.done[wi]===li,gain=first?10+li*5:0;
  if(pass){sv.done[wi]=Math.max(sv.done[wi],li+1);sv.score[wi][li]=Math.max(sv.score[wi][li]||0,s);if(first){sv.coins+=gain+coins;sv.stars++;S.unlock();if(li===4)sv.badges.push(SUBJ[wi]+': 5 Stage');if(li===9)sv.badges.push(SUBJ[wi]+': Boss Lulus')}}
  sv.weak[wi]=Object.keys(run.weak);if(exam_){sv.hist.push({s:wi,n:s});sv.hist=sv.hist.slice(-20)}
  save();st='map';off();
  $('rt').textContent=s>=90?'HEBAT SEKALI!':s>=80?'BAGUS SEKALI!':s>=70?'KEREN!':'AYO COBA LAGI!';
  drawResIcon($('resCv'),pass);
  $('ri').innerHTML=`Nilai: <b>${s}%</b> | Benar: <b>${run.right}</b> / ${run.q.length} soal | Hadiah: <b>${gain} koin</b><br>Perlu latihan: ${sv.weak[wi].join(', ')||'Tidak ada'}`;
  $('btnCert').style.display=exam_&&pass?'inline-flex':'none';
  $('nx').style.display=pass&&li<9?'inline-flex':'none';
  if(pass)S.stageComplete();else S.defeat();
  show('result','zoom');
}
function openCert(){
  const s=sv.score[wi][9]||score();
  $('certBody').innerHTML=`<h3>SERTIFIKAT PIXEL ACADEMY</h3><p><b>KELAS 1 SD/MI (GRADES 1)</b></p><p>Diberikan kepada <b>PIKO</b></p><p>Telah menyelesaikan seluruh 10 Stage materi:</p><p style="font-size:18px;color:#5c2d91"><b>${SUBJ[wi]}</b></p><p>Nilai Akhir: <b>${s}%</b> &bull; ${new Date().toLocaleDateString('id-ID')}</p>`;
  show('certOv','zoom');
}
function profile(){
  const ctx=$('profCv').getContext('2d');
  ctx.clearRect(0,0,80,104);
  piko(ctx,'idle',0,12,18,1.4,0);
  $('pi').innerHTML=`<b>KELAS 1 SD/MI</b><br>Koin: <b>${sv.coins}</b> | Bintang: <b>${sv.stars}</b><br>Badge: ${sv.badges.join(', ')||'belum ada'}<br><br>`+SUBJ.map((n,i)=>`${n}: <b>${sv.done[i]}/10</b>`).join('<br>');
  show('prof','slide');
}

/* ================= PLATFORMER PHYSICS & RENDER ================= */
function update(){
  if(st==='play')stageTime+=1/60;
  if(Math.floor((stageTime-1/60))!==Math.floor(stageTime)&&st==='play')hud();
  p.t++;
  const l=keys.ArrowLeft||keys.KeyA||tL,r=keys.ArrowRight||keys.KeyD||tR,jh=keys.Space||keys.ArrowUp||keys.KeyW||tJ,ax=(r?1:0)-(l?1:0);
  if(ax){p.vx+=ax*.45;p.f=ax}else p.vx*=.72;
  p.hold=ax?p.hold+1:0;const mx=p.hold>35?2.6:1.45;
  p.vx=Math.max(-mx,Math.min(mx,p.vx));if(Math.abs(p.vx)<.05)p.vx=0;
  p.coy=p.on?6:p.coy-1;p.jb=jp?6:p.jb-1;jp=false;
  if(p.jb>0&&p.coy>0){p.vy=-7.3;p.coy=0;p.jb=0;p.on=0;S.jump()}
  if(!jh&&p.vy<-2.5)p.vy=-2.5;p.vy=Math.min(9,p.vy+.4);
  const so=L.segs.concat(L.plats);p.x+=p.vx;
  so.forEach(s=>{if(ov(p,s)){if(p.vx>0)p.x=s.x-p.w;else if(p.vx<0)p.x=s.x+s.w;p.vx=0}});
  const vy=p.vy,was=p.on;p.y+=p.vy;p.on=0;
  so.forEach(s=>{
    if(ov(p,s)){
      if(vy>=0){
        p.y=s.y-p.h;p.on=1;
        if(p.x>s.x+6&&p.x+p.w<s.x+s.w-6)safePos={x:p.x,y:s.y};
      }else p.y=s.y+s.h;
      p.vy=0;
    }
  });
  if(!was&&p.on&&vy>3){p.land=8;S.land()}
  if(p.land>0)p.land--;if(p.hurt>0)p.hurt--;if(p.inv>0)p.inv--;if(p.cel>0)p.cel--;
  p.x=Math.max(0,Math.min(L.len-p.w,p.x));
  if(p.y>BASE_H+30){pitFall();return}
  L.coins.forEach(c=>{if(!c.got&&Math.abs(p.x+7-c.x)<12&&c.y>p.y-4&&c.y<p.y+p.h+4){c.got=1;coins++;S.collect();P.push({x:c.x,y:c.y,vx:0,vy:-2,l:18,c:'#ffd23f'});hud()}});
  let hitThisFrame=false;
  L.ents.forEach(e=>{
    if(e.dead){if(e.deadT>0)e.deadT--;return}
    if(e.hitT>0)e.hitT--;
    const z=SZ[e.t];
    if(e.wait>0){
      e.wait--;e.state='idle';
    }else{
      e.state='walk';
      const spd=e.t==='rocky'?0.26:e.t==='crawbit'?0.62:e.t==='bloby'?0.48:0.54;
      e.x+=e.dir*spd;if(Math.abs(e.x-p.x)<110)S.monsterMove();
      if(e.x<e.minX||e.x>e.maxX||Math.abs(e.x-e.ox)>e.r){
        e.dir*=-1;e.x=Math.max(e.minX,Math.min(e.maxX,e.x));
        if(e.t==='crawbit')e.wait=28;
      }
      if((e.t==='bloby'||e.t==='spiky'||e.t==='rocky')&&e.on){
        e.hopT--;
        if(e.hopT<=0){
          e.vy=e.t==='bloby'?-3.1:e.t==='spiky'?-2.7:-2.1;
          e.on=0;e.hopT=e.t==='bloby'?70:e.t==='spiky'?120:170;
        }
      }
    }
    e.vy=Math.min(7,e.vy+0.32);e.y+=e.vy;e.on=0;
    const eb={x:e.x-z[0]/2,y:e.y-z[1],w:z[0],h:z[1]};
    so.forEach(s=>{
      if(eb.x+eb.w>s.x&&eb.x<s.x+s.w&&e.y>=s.y&&e.y-e.vy<=s.y+8){
        e.y=s.y;e.vy=0;e.on=1;
      }
    });
    if(e.y>260){e.y=e.oy;e.vy=0;e.on=1;e.x=e.ox}
    const b={x:e.x-z[0]/2,y:e.y-z[1],w:z[0],h:z[1]};
    if(!hitThisFrame&&ov(p,b)&&p.inv===0){
      if(e.t!=='spiky'&&p.vy>1&&p.y+p.h-b.y<11){
        e.dead=1;e.deadT=18;e.hitT=12;p.vy=-5;S.monsterHit();shake(3,6);
        for(let k=0;k<8;k++)P.push({x:e.x,y:e.y-6,vx:(Math.random()-.5)*3,vy:-Math.random()*3,l:22,c:'#ffd23f'});
      }else{
        hitThisFrame=true;e.hitT=14;takeDamage(e.x);
      }
    }
  });
  (L.cps||[]).forEach(cp=>{
    if(!cp.active&&Math.abs(p.x+7-cp.x)<16&&Math.abs(p.y+p.h-cp.y)<24){
      cp.active=1;cpActive=cp;
      cpSnap={coins,boards:L.boards.map(b=>b.used)};
      S.checkpoint();
      for(let k=0;k<10;k++)P.push({x:cp.x,y:cp.y-20,vx:(Math.random()-.5)*3,vy:-Math.random()*3.2,l:26,c:'#38d36f'});
      floatText(innerWidth/2,innerHeight*0.28,'CHECKPOINT!','#5ef28e');
    }
  });
  nearBoard=null;if(quizCool>0)quizCool--;
  L.boards.forEach(b=>{
    if(!b.used&&Math.abs(p.x+7-b.x)<32&&Math.abs(p.y+p.h-b.y)<30)nearBoard=b;
    if(!b.used&&quizCool<=0&&st==='play'&&ov(p,{x:b.x-10,y:b.y-30,w:20,h:30}))openQ(b);
  });
  const bi=$('bi');if(bi)bi.classList.toggle('ready',!!nearBoard);
  if(st==='play'&&Math.abs(p.x+7-L.goal.x)<12&&p.y>130){
    if(L.boards.every(b=>b.used)){st='win';p.cel=999;S.stageComplete();setTimeout(finish,750)}
    else if(T%90===0)toast('Jawab semua papan dulu!');
  }
  P.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=.12;q.l--});P=P.filter(q=>q.l>0).slice(-60);
  const maxCam=Math.max(0,L.len-VW);
  const lead=Math.round(VW*0.36);
  cam+=(Math.max(0,Math.min(maxCam,p.x-lead))-cam)*.14;
}
function draw(){
  const wp=WORLD_PAL[wi%5],cx=cam|0;
  g.save();
  if(shakeT>0){shakeT--;g.translate((Math.random()-.5)*shakeMag,(Math.random()-.5)*shakeMag)}
  drawWorldBG(wi,cx,T);
  g.save();g.translate(-cx,groundShift);
  const bottomY=VH-groundShift+12;
  L.segs.forEach(s=>{
    if(s.x+s.w<cx-4||s.x>cx+VW+4)return;
    R(g,wp.d2,s.x,s.y+26,s.w,Math.max(0,bottomY-(s.y+26)));
    R(g,wp.d1,s.x,s.y+6,s.w,20);
    R(g,wp.g2,s.x,s.y+4,s.w,4);R(g,wp.g1,s.x,s.y,s.w,5);
    for(let sx=s.x+8;sx<s.x+s.w-8;sx+=18)R(g,'rgba(0,0,0,.18)',sx,s.y+12+(sx%3)*4,6,3);
  });
  L.decor.forEach(d=>{if(d.x<cx-48||d.x>cx+VW+48)return;drawDecor(d,wi,T)});
  L.plats.forEach(s=>{R(g,'#131033',s.x-1,s.y-1,s.w+2,s.h+2);R(g,wp.d1,s.x,s.y+4,s.w,s.h-4);R(g,wp.g1,s.x,s.y,s.w,4)});
  L.coins.forEach(k=>{if(!k.got){const b=Math.sin(T*.1+k.x)*2;R(g,'#b8860b',k.x-4,k.y-8+b,8,8);R(g,'#ffd23f',k.x-3,k.y-7+b,6,6)}});
  L.boards.forEach(b=>{R(g,'#6e3b17',b.x-2,b.y-14,4,14);R(g,b.used?'#7a6b63':'#c98c2b',b.x-10,b.y-30,20,16);R(g,b.used?'#ccc':'#ffeaa7',b.x-8,b.y-28,16,12);R(g,'#2f80ed',b.x-5,b.y-26,10,8);R(g,'#fff',b.x-3,b.y-25,4,6)});
  (L.cps||[]).forEach(cp=>{const fl=(T>>4)&1;R(g,'#bbb',cp.x-1,cp.y-32,2,32);R(g,'#131033',cp.x+1,cp.y-32,14+(cp.active&&fl?2:0),10);R(g,cp.active?'#38d36f':'#e63946',cp.x+2,cp.y-31,12+(cp.active&&fl?2:0),8);R(g,'#888',cp.x-4,cp.y-3,8,3)});
  R(g,'#fff',L.goal.x-1,L.goal.y-50,2,50);R(g,'#ffd23f',L.goal.x+1,L.goal.y-50,16,12);R(g,'#888',L.goal.x-5,L.goal.y-3,10,3);
  L.ents.forEach(e=>drawMonster(g,e,T));
  const sp=Math.abs(p.vx),a=p.hurt>0?'hurt':p.cel>0&&p.on?'celebrate':!p.on?(p.vy<0?'jump':'fall'):p.land>0?'land':sp>1.8?'run':sp>.2?'walk':st==='quiz'?'talk':'idle';
  if(p.inv===0||((p.inv>>2)&1))piko(g,a,p.t,p.x+p.w/2-20*.82,p.y+p.h+2-52*.82,.82,p.f<0?1:0);
  P.forEach(q=>R(g,q.c,q.x,q.y,3,3));
  g.restore();g.restore();
}

/* ================= FULLSCREEN ADAPTIVE LOOP & INPUT ================= */
let last=0,acc=0;
function fit(){
  const w=Math.max(1,window.innerWidth);
  const h=Math.max(1,window.innerHeight);
  const aspect=w/h;

  if(aspect>=1.15){
    // Landscape: desktop, tablet landscape, phone landscape
    VH=BASE_H;
    VW=Math.max(320,Math.min(720,Math.round(BASE_H*aspect)));
    groundShift=0;
  }else{
    // Portrait / square: phone portrait, tablet portrait, narrow side panel
    VW=Math.max(256,Math.min(340,Math.round(280+(aspect-0.45)*60)));
    VH=Math.round(VW/aspect);
    const bottomReserve=Math.round(VH*0.22);
    groundShift=Math.max(0,VH-BASE_GROUND_Y-bottomReserve);
  }
  cv.width=VW;cv.height=VH;
  g.imageSmoothingEnabled=false;
  resizeFx();
}
function loop(ts){
  requestAnimationFrame(loop);const dt=Math.min(100,ts-last);last=ts;
  if(document.hidden){acc=0;return}
  T++;tickFx();
  if(L&&(st==='play'||st==='win')){acc+=dt;while(acc>16.7){acc-=16.7;update();if(st!=='play'&&st!=='win')break}}else acc=0;
  if(st==='boss'||(st==='quiz'&&li===9))drawBoss();
  else if(L&&st!=='menu'&&st!=='map')draw();
  else{
    drawWorldBG(0,T*.4,T);
    const gy=BASE_GROUND_Y+groundShift;
    R(g,WORLD_PAL[0].g1,0,gy,VW,8);
    R(g,WORLD_PAL[0].d1,0,gy+8,VW,Math.max(0,VH-(gy+8)));
    const pScale=VH>VW?1.65:2;
    const pX=VH>VW?Math.round(VW/2-20*pScale):Math.max(20,Math.round(VW*0.07));
    const pY=VH>VW?Math.max(30,gy-Math.round(52*pScale)-14):gy-Math.round(48*pScale);
    piko(g,'idle',T,pX,pY,pScale);
  }
}
function pause(){if(st==='play'){st='pause';clearIn();S.click();$('pauseInfo').textContent=`${SUBJ[wi]} Stage ${li+1} - Nyawa: ${lives}/3 - Waktu: ${Math.floor(stageTime)}s`;show('pause','zoom')}else if(st==='pause'){st='play';show(null)}}
function full(){
  S.click();const d=document,e=d.documentElement;
  try{
    const req=d.fullscreenElement?d.exitFullscreen():(e.requestFullscreen?e.requestFullscreen():null);
    if(req&&req.catch)req.catch(()=>toast('Fullscreen tidak diizinkan browser'));
    else if(!req)toast('Fullscreen otomatis aktif di layar ini');
  }catch(_){toast('Fullscreen otomatis aktif di layar ini')}
}
function sync(){
  $('masv').value=sv.mas;$('mv').value=sv.mv;$('sv').value=sv.sv;
  $('mt').textContent='SOUND: '+(sv.mute?'OFF':'ON');
  $('mm').textContent='MUSIC: '+(sv.mus?'ON':'OFF');
  $('rm').textContent='REDUCE MOTION: '+(sv.calm?'ON':'OFF');
  $('fst').textContent='FULLSCREEN: '+(document.fullscreenElement?'ON':'OFF');
  $('tcTgl').textContent='TOUCH: '+(sv.touchMode===1?'ON':sv.touchMode===2?'OFF':'AUTO');
  applyTouchClass();
}

function handleBack(target){
  S.back();
  if(target==='menu')menu();
  else if(target==='subj')subjects();
  else if(target==='stages')stageScr(wi);
}
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{ac();animPress(b);handleBack(b.dataset.back)});
$('hudBack').onclick=()=>{ac();S.back();clearIn();if(st==='play'){st='pause';show('exitConf','zoom')}else stageScr(wi)};
$('qBackBtn').onclick=()=>{ac();S.back();if(li===9){st='pause';show('exitConf','zoom');return}quiz=null;quizCool=150;show(null);st='play'};
$('exStay').onclick=()=>{S.click();if(li===9){st='boss';if(quiz)show('quiz','zoom');else show(null)}else{show(null);st='play'}};
$('exLeave').onclick=()=>{S.back();save();stageScr(wi)};
$('certBack').onclick=()=>{S.back();show('result','zoom')};

addEventListener('keydown',e=>{
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(!e.repeat){
    if(e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW')jp=true;
    if(e.code==='KeyP')pause();
    if(e.code==='KeyE'&&nearBoard&&st==='play')openQ(nearBoard);
    if(e.code==='Escape'){if(st==='play')$('hudBack').click();else if(st==='quiz')$('qBackBtn').click();else if(st==='pause')pause()}
  }
  keys[e.code]=1;ac();
});
addEventListener('keyup',e=>{keys[e.code]=0});
addEventListener('blur',()=>{clearIn();if(st==='play')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearIn();if(st==='play')pause()}});
function bindTap(el,fn){
  let sx=0,sy=0,moved=false;
  el.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;moved=false},{passive:true});
  el.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-sx,e.clientY-sy)>10)moved=true},{passive:true});
  el.addEventListener('click',e=>{if(moved){e.preventDefault();moved=false;return}fn(e)});
}
function hold(id,on,offFn){
  const b=$(id);if(!b)return;
  const down=e=>{e.preventDefault();e.stopPropagation();b.classList.add('active');animPress(b);try{b.setPointerCapture(e.pointerId)}catch(_){}on()};
  const up=()=>{b.classList.remove('active');offFn()};
  b.addEventListener('pointerdown',down,{passive:false});
  ['pointerup','pointercancel','lostpointercapture'].forEach(n=>b.addEventListener(n,up));
}
hold('bl',()=>tL=1,()=>tL=0);
hold('br',()=>tR=1,()=>tR=0);
hold('bj',()=>{tJ=1;jp=true;ac()},()=>tJ=0);
const biBtn=$('bi');if(biBtn)biBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();ac();if(nearBoard&&st==='play'){S.click();openQ(nearBoard)}});

const ck=(id,f)=>{const el=$(id);if(!el)return;el.onmouseenter=S.hover;el.onclick=e=>{ac();S.click();animPress(el);burst(e.clientX||innerWidth/2,e.clientY||innerHeight/2,'#ffd23f',6);f(e)}};
ck('play',subjects);ck('map1',subjects);ck('pf',profile);
ck('set',()=>{prevScreen=st==='menu'?'menu':'subj';sync();show('sett','slide')});
ck('sb',()=>prevScreen==='subj'?subjects():menu());
ck('go',start);ck('r1',pause);ck('r2',start);ck('r3',()=>show('exitConf','zoom'));ck('goRetry',start);ck('goMap',()=>stageScr(wi));
ck('nx',()=>intro(li+1));ck('ag',start);ck('btnCert',openCert);
ck('fsb',full);ck('fst',full);ck('menuFs',full);ck('bp',pause);
ck('rst',()=>show('conf','zoom'));ck('cn',()=>show('sett'));
ck('cy',()=>{sv=fresh();save();vol();sync();toast('Progres Kelas 1 direset');show('sett')});
ck('mt',()=>{sv.mute^=1;vol();sync();save();if(sv.mute)bgm(null)});
ck('mm',()=>{sv.mus^=1;vol();sync();save();if(!sv.mus)bgm(null)});
ck('tcTgl',()=>{sv.touchMode=(sv.touchMode+1)%3;sync();save()});
ck('rm',()=>{sv.calm^=1;sync();save()});
$('btnConfirm').onclick=confirmAnswer;
$('btnNextQ').onclick=proceedAfterAnswer;
$('masv').oninput=e=>{sv.mas=+e.target.value;vol();save()};
$('mv').oninput=e=>{sv.mv=+e.target.value;vol();save()};
$('sv').oninput=e=>{sv.sv=+e.target.value;vol();save();S.collect()};
document.addEventListener('fullscreenchange',()=>{sv.fs=document.fullscreenElement?1:0;save();sync();fit();toast(sv.fs?'Fullscreen ON':'Fullscreen OFF')});
addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,120));

sync();fit();requestAnimationFrame(loop);

/* REAL LOADING 0-100% */
const loadImg=(im,src)=>new Promise(r=>{im.onload=im.onerror=r;im.src=src});
(async()=>{
  const S0='data:image/png;base64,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';
  const S1='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAPAAAAHUCAYAAAAEH6UGAAAf9UlEQVR4nO2dsW5UO9eG5w5oKH6lIYoimkiHJkI0QIFEcwp6mlMgUQCiouJGkCJqboIr+AqkiC63QEGF+Mr88nzHkWNsb29vb/v1nueRlsKZmWTe4+V3Ldt7J7PbAQAAAAAAAAAAbJXT/7t/PSd664V5kN8NYxJ29fDJrGidZPUJqKxvhPxCIXZChZL46/WbYNgEt0qy+gRU1jdCfqGQkonXeiKqT0BlfSPkFwqJTTyXWFLdybjmRFSfgMr6RsgvFGIS8vnkfB+2I7gJdr9OJXitiag+AZX1jZBfWICbYBNzJ+DanUR9Ao6kTzG/sJCcCZgThzoBR9KnmF9YyNQEnDPxDnECjqRPMb+wkLnXLN1Q6HC9J+AI+pTzCwtZcnrqT14bhzQBR9CnnF9YiHqC0bdtfbCQWJJyItZZautTnoAj6FPOL1SgdAn48vzkj1jDwMoTUF3fTjy/UAGTlP/+52Ifbx+f3Fz6sI/Fngsl2MQa+pQn4Aj6lPMLC3ETfHZ0dx+hBPvPtTSw8gR09c2JHvoU8wsLKU1wbCKq6MPAf+pTzC8sxO9wtpOFOlzouZZLQMUJGNJnIqbPf671CkYtv7AQfwK6ybu6eLcPfyLGukqLPZzaBCztwL0KoFp+YSH+BAx1ilRnaWlgxQk4kj7F/MJClnaQQ5+Ao+lTyy8sJJVge81SycBqE3BkfQr5hQrYa5NLJt5ayVWfgOr6duL5hUL8GwsefLgsuiFh7TuJdhUnoLq+NTSNkF+YiU2oG+ax98/uX7/68vPmMUPo3ybMa8333HtxcStqJXmtCaiur5Y29fzCAnITnIo1E6w+Abeir1d+YSFzEnz9/ek+FA2sXmBG0Ncjv7AQm2B/H1aaYHu908QhTMAR9IWW9yr5hQr4hy4lHcROuLUMrF5gFPWZ7//94/JWWL0q+YUKhA5Q5k5Am+C1DmJUC4yyvrkG7pVfWEAsySZpfiKnOsi3r59uxVqnvIoFRlHflIFV8gsLmGPgVAdZK8HqBUZZX+xnxgzcI7+wkNQEdMNOPhP+c70Mgr48faHVgYo+WEgsMSoJHsEgyvpCejHwxghV6RpRS1to4pTEWgZW1hfSq5RfqEysQtsqPPX8WpqmloC5+taYgOr6fK1q+YWKqCcYfdvWBwtRTzD6tq0PKnAa+HU4N3lTz6+tTXkCquvbiecXKqCeYPRtWx8UknPq2PNkEn3b1gcLMMm5+OevZOS+Bn3og8a4yXNvSoglOPUa9KEPGqNeodG3bX2wEJOYR8d3kpH7GvShDzqgfsiBvm3rAwAAAAAAAAAAAIA5TJ3ocsI7NvL5VReorM+839XDJ7Oih0bV8VPXJ59fdYHK+uyECmn49fpNMKy+lhpVx09dn3x+1QUq6yuZeK0novL4qeuTz6+6QGV9qYlnwiU1MdeciMrjp65PPr/qApX1mZ/3+eR8H7YjhPS5X2P61pqIyuOnrk8+v+oCR9JnYu4EXLuTjDR+6voU8ysvcCR9UxMwFYc6AUfSp5hfeYGK+lKXNEr1HeoEVNQnn191gcr6pg5bFA5jlMdPXZ98ftUFbkGfuyQsiUMfP3V9PfMrL3AEfVM/u7c+9fFT16ecX3mB6vp2E0vAGrFUm/L4qevbied3CIHq+kJ67R9Cf3l+chP+H0kPvcaNWtrUx09dX0ivUn6HEziSvrePT24ueSjqUx8/dX2K+ZUXOJK+s6O7+0jpi+lk/PT1KeZXXuDW9F1dvEtOxN761MdPXV/r/MoLVNbnv7fpILaLzJ2Ahzh+6vrk86suUF2fmWx2QuVGyyWg+vip61PPr7xAdX1Wox9z9Lqa19CmPH7q+nbi+R1CoLq+08Dn6pbEoU5AdX3q+ZUXOIo+eyOBqj718VPXp5pfeYHq+qzG0om41g0Irjbl8VPXtxPP7xAC1fX5OpXuJNoNMH7q+nydavkdRqCanpC+Bx8u9/Hqy8/9V/cxG+axey/+N/lafhYv+V2uTzm/8gJL9LWegFsbP3V95HcggSPou/7+dB+q+tTHT12fcn7lBY6sz9+3qelTHz91fQr5nRzA0OEBA3hbn99BrEYVfaHxc7UpGkRJn3J+kwJDIhnAP/X5E9AdPzesvo/Pj/evN19N9FiihsZOxSBq+pTzGxUYE9ljAs4dwF4JdrX9/nF5K/wEu9Fy/PwxCxmkd35juSW/mQKnhPaagDnaenY4xQS74xfT9ffZ0R8G7pXf1Nj1XsEo5jcoUM3Ac7T1nIAm3j+7H9Vmn+s1fjFd5rmeBs41R+8Co5jfoEAbKgYO6VM38Levn26Fm2A/1tLm60tNPHdce47flMbe+tTyO2ngkNBeE9A3cExb0wo4826iNXXEtLnmiE08d1x75ndKI/n1hMWSFguzXzLRUuwcfT0H1TeDb4xWOlw9Nle50UMv+V1JkGtYP5QGrpeuuTp76EnlT0VvKIcKukI6pXRh4LoaVTqFqwkD19MopwsD19PnX5tsejdOQhcGrqPP3W/3/PXGoLjUL0qbf5u/YeSG0v6oly5fozWqe3ra28C7jPxN5b+Fvlj01OVrxMCF2nI6m5KBlTrwTtzAp4ET5SmjtNAV0im3RcoV1VNsbmfruc+0Oh8d30lGa22j5Nca1r+WL2ESR6dUgc4VFKuOLa69lerstUdSMcVuorPZMVKYkKHcKegK6ZTaIuUKciujiR4GzulsCgZOGaa1rlBnc/OnMiH9/KroCumUKiyjdOBdRnfraRRXo9ISepQOvAvkV0WXr1Epv9mCZATP1N1a1y6j0LTWsiS35DesTSW/WYLkBGfq7qVLDfILAAAAAAAAAAC3GOWACMogvxvGJOzq4ZNZQZLHYYj8qlcYVX32/UJJ/PX6TTBsgnvoVBs/dX1D5Fe9wqjqK9E1ik7yO0h+1SuMqr6ULhMuKd09dZLfMl0y+VWvMKr6zM+0nyxvJ1Qowe7XWILX1qk4fur6hsiveoVR1ucm2MRcfS0movL4qeuTz696hdmSvlQo6FMfP3V9PfIrX2EU9aVOREsTfEjjp65vpPzKVxg1fVN7NbW9nNr4qesbIr/qFUZZX06C3Y5SElseP3V98vlVrzAj6JtKTs8EjzB+6vqU8ytfYdT17SY6SI1Yqk15/NT17cTzK19h1PXFNNu/Vfzy/OQm/L9jHHqNGzV0qY+fur6YZpX83giSrTAD6Avptcl7+/jk5sS0V4LVx09dX0ivUn6TAiUqzMD6zo7u7iOV4JhOxk9fn2J+5SvMSPpyEmw+ziSlc0196uOnrk8xv/IVRlmf/55mAtpJOFdfCwOrjZ+6vhHyK19hlPUZLfb9coMOMo4++fyqVxh1fbt/k+zHnIS7WmtrUx8/dX078fzKVxh1fTuvgyyJQxw/dX078fzuka4wA+gziVmqb80Eq4+fuj71/MpXGHV9u38nof21trkJbnkdU3H81PXtxPMrX2HU9fla58ban7inPn7q+nytavndU6PCVBc1kD6LeZ8HHy738erLz/1X9zEb5rF7Ly6aJVh9/NT1WVTze0vg3FhNzKD6lBM8wvip61POb5HAlgM6gr7r70/3oZjgEcZPXZ9yfuUrzAj6QgkOBeM3pj7l/M6qMDYUBlBJX2gC/v5xeSvcBH98frz//zFfTbQcPztG6gZR0ieXX79y5Axg7Ih8zQHM1RfT1XMCTiXYjbX1ueEeBqkYxI5fSKuSPon8mh/27eunmwhVmNAywZokJHyNAbQ6c/WFdLVOsKtNwcAxHaFibLS5e8zWHS41t3x9vQwskd+Qgf0K48bfZ0fdDZzSp2DgkCZ3jO3/h6KBTX5N9DSw7b6xueXr67WElshvysC+UGtga+LeBo7pi+lqvcc08f7Z/X34K4TY42trS3U1N7++gVvv0WNaQ/p6nSFI5De1hE6FHbxQ5Wm1hI5FTFfPBMdiTS0hbaFxieXXNXDLPXoqhyF9rc8Q5PLrV4i5At1YewmYqy+kq0WCd4HxTMWaOnK05eS3l0FytLbWt1PN7wgG3hVWwB4Gtu+j0Hl35Le6Rn/f3fRab0hQKmmpsHsSd2+8ttYSfS2ropqB/TzNGb/WuufmNzRn19S38wzs7tFlDDyVsJBxWxo4pbWXLl+jsoGnxqWn7imtKuMp3YFHNrDCfsS816PjO/s4Dfyuaw89oxs4pxuvqcvXaPMbCwxcqNU/0Gi1LwrptNHj91Z9LSMbWK7jZSz1W2q5EZQz0RSEx7Qao7p7EhUDKyTYvKf521NuKOfX1ym15xQZpz8ETRk41eFaGiVlYIUOrNoxpgysojtlYIXxVPHBjZjcSuIK79HpprSq7EmUOsbc/PbUXZrbHvnt6YNbQuZUtp6VJ1erwpJGpWPMzVdP3TkrKKX8SnTguRW3ZyXs3R3moNIx5naK3vmV6GoZqOS3qOL2qoQqXS0XhY5R0il65leiq2WikF+dSpLBSFpVGGnMRtIqhUQlyWQkrSqMNGYjaQUAAAAYjKmlFksvAFGMIa8ePpkVmBgOCtUOZ98vZFL7uTp+WANjYjgIVDtciS46MRwUqh0upcuES0o3nRg2i2qHMz/z88n5PmzBCBnY/RozMJ0YNolyh3MNbGKuPpbSsGnUO9wcfamgA8MmUexwqRPvUgPTgWGTqHW4qb246l4doBnKHS7HwO6KoSQwMAyLeoebMigGhoNmhA43904w1TvHAKozYoc7df4K5cvzk5vw/zJl6DVuYF7YBKN1ONfAbx+f3JyIY2CAATqcq+/s6O4+UgaO6cTAsEnUO9xcA5s/Bp7SuYZGgG4odzj/PU2BsUVmrj4MDJtEucMZLfb9coM9MBwMI3Q4W1TcmGNoV2ttbQBdGaHDnQY+zKwk6MCwSdQ7nL02bd/L/TcGhoNnhA7n3mBSogvzwmYZqcMp3FgCIMcoHc68z4MPl/t49eXntb96sM+Zx++9uMDQcFiodzjfwNas9rGQgZU/xRCgKmZyf/v66VbYLhczSGt919+f7gMDA3jEumzKIC07MgYGSKBukNAS2upxw2jDwHBwjGBgX58bf58d7QMDw0Gi3uFcA/vmjRn44/Pj/evNVxMYGDaLeocLrQZC4RvYDQwMm6Wkw/XqwCbeP7ufDAwMB0Vph2u1RC0xsG9iDAybRbnDldxkYlcM3IkFB4GqgUNL9dDS3RrWD4wLm8dMcnfZmdvhWixRXQP//nF5ExgYIHN5mjLH2kvU3A6cijV0AXRnhOWpeY9Hx3eSEVrOc3AFm2eU5elUhzVGdfVjYDgIli5PFfTHOi8Ghs0z+vI0V39PjQCrMvrylAMsgAAsTwEGhuUpwOCwPAUAAAAAAAAAAAAAAAAAGJu5f7amt14A+BdjyKuHT2ZFaxNTYAAC2AkfMumv12+CYQ3c8neC1QsMQHNKjNHaKCMUGIDmpIxhwiVlnLX/JpZ6gQFojpnUn0/O92E7VsjA7teYgdcyyggFBqALroFNzDXI2p1uhAID0I05BknFWgZRLzAAzUldcik1sEIH7lFgAJoydRikcFg0UoEBaEqOgd0la0ksMcgIBQagG1MGHcHAPfUBdGfurYgtb11ULzAAcpgJ/d//XGTHy/OTYNQyhnKBAZDDNfDbxyc3l2R6GTilT6HAAEjhGuTs6O4+UgaOGaWFgRULDEBX5hr46uJd0ii99bUuMADd8Ce96XC2y5UuVWtrVC8wAN0wZrATXnGPOUKBAeiK7WpuzDG0a5Y1tCkXGIDu2CVqqXltrGUQ5QID0J2aBl7DxOr6ALrj3sJYaoyLf/7axxq/0F/LwGvoA5Ch5M4ma9y1DLwTLzAAEpiJ/fvH5a1wL+E8+HB5E+bxey/+NMfaBlEtMADdiRnYhGve3ga2Gl59+XmjJaUPA8NBMIqB3cDAAP9iJva3r59uRa6Br78/vf74/Hgfa94TXVpgWugD6E6ow1lDuGHMYQ1ijdHLwDl79Bb6ALpju5UJu8d04++zo30oGjhWYDAwHAyugX3zKhg4tMR3DRzSh4HhYAjtJ0PhG8SNtfXFIlZgWuoD6IrbgU28f3Y/Ga0NUVJgWuoD6MoIBlbWB9CVuXc5meVqS5OUGBgTw8FgJnvKDHaP6UYrg1htcwtM6yID0I0pA8dCRVuowGBgOBimTOJfMmp5WQYDAySYWo66N1BgYAAhTgM3/Yd+CaBnB7Y6Y7/v23uJD9AN18Bup/UN/Oj4zh/RwiBTBg0VFu6+goMhtwP36G5zVge9l/kAXYh119adNqYtZ3VAB4aDRnUfmduBFYsPwMGTuzpQLD4AILw6AAAAAAAAAAAAAAAAAAAAAAAAgDWY8ze7uIsMQIhT54PIcwMTw0Gh2uHs+4VM+uv1m2BYA2NiqIaqQXbCHa5EF50YqqNqkJ1wh0vpMuGS0k0nhkWoGmQn3OHMz/x8cr4POx4hA7tfY+NKJ4ZiVA2yE+9wroFNzNXHUhoWM4pBFDvcHH2poANDESMZRKXDpQ70Sg1MB4YiFA0S06fQ4aa2GspbEdggagbZiXe4HAO7BbEkMDAkGd0gPTvclEExMKzKCAZR73Bzb3RRvjEGBkPdICN2uFPnA9denp/chP8hbKHXuIF5YZIRDDJah3MN/Pbxyc2BHwaGVRjZIIodztV3dnR3HykDx3RiYChiJIModri5Br66eJfUuYZG2DCngQ/NntM51AzSssP572kKjC0ypeNYWyNsnLkGbr0EVO5wRot9P9UCCBsnZBATCgYZocO5YzY1dlNaa2uDjVPSeVsaZIQOV7qC8YMODLMZwSDqHc4a2F5Gw8DQlFEMotzh7CW0Ul2YF4pRN8hIHU7xOjpsnBEMMkqHM+/z4MPlPl59+bn/6j5mwzx278X/tF3889etwMQwm5EMotzRMDB0ZYsGaanX/Pzr70/3gYGhOSUGUdfX0iApA/urFgwM1aHDLdfnj5/Vg4FhdUYwSEifaw41fVaPH1bfx+fH+9ebryYwMBTjT8CQOXobJLRCCHW33gZ2x+r3j8tb4RvYDQwMxfgGCZlDxSBWnxsKBg6tVjAwNMEaJGQMa46/z46u3z+7v4+eBo4Zw9fXconq6jNhNYR0uvowMFTBGjY04aw51A1stfUwSMzA375+uhWugVseAsIBkDKwH9YULQ9h3Pef0umbt7W+qVhTBxwoMWOEukhvg4Q0TZm4lXH81YC/MmihAQ6MlDFSZmm5RPWN4Idd5tvo1fUwMDTFnXA5yz/fJD0M7JvCN6/VtpaeJVp7aIINMzXhYgbxu1xPjUoGtnp7/FojHCBLDaygEQPDQTLn5LTXiaqqrhKtPTTBRjkNXMsNXdsNnTi3PHku1djaMLlaW2qCDeNOOPfSUcgc7vO9DJzS2ENbqdaWmmDD0IH7aG2pCTaMmUyPju8kY+o1LQxcqrGHgXO0ttQEG0f9AGuJxhba5mrtoQkAAGDbjLBCAIAAxpBXD5/MCkwMB4Vqh7PvFzLpr9dvgmENjInhIFDtcCW66MRwUKh2uJgul5hpXa10Ytgsqh3O/Ez7mVK2YLgGdr9OGbhVJ1bdgsBGUe5wroFNzNXXeimtugWBiihVaPUOl6MvJ1p0YNUtCFRErUKrd7gpfUpL/RItdOKBUKzQ6h2u9PbOlKHWWOarbkGgEqoVWr3DLRk3///NRuslvtohG8xEuUKrd7iRDKy4BYGFqFfo0QwyJ1ocCqpvQWAh6hVa3cC7BauEl+cnf0Try1yl41pTIyxAvUKrdzir0f/LkzkRMrCJ2tqUtyCwkBEqtHKH2wUMfHZ0N2pa97lWBlZfwcACRqjQyh3O12cNGjJx7DkMDMWMkGCVDhdbipcWmJDO2kv+EbYgsIDRDNyrw51GPrExps/G1cW7feQWoNPIh8gtHT/lLQgsYIQKXbvDlWrIMbA1qI3UYy0NrLwFgYUoVehQMajd4UqKTczANpYUmNYGVjpkgwqoVOiUSdbqcLnmiBnL/syYGXJ1tTKw2iEbVEClQucauGaHm9uFQ1031onNWNm71HIKy/484uJd9S2JwhYEVkSlQs81cI0OVzIhfT1W44MPl3+Yb27YLYE1culYxvTW2ILU0AQVUanQseVjzQ5XY3nq6zDGteY1n1P86svPm8cMoX+bsJ9pfO/FxU2sbWC/8KUew8CDoFShQ4at1eFqLk+tHjdCBk5FyMAmamhLFb4lUXNpD5VQq9Brdbia3W2Oga+/P93HHAMv0RXahoRyZS4Fhv6duwXBxCLUrtC1NK3Z4VrqUzBwrBPba/q5nbfm6ThUovYhUS1NigbxNbph33NOgXGXzLWW9jEDL92C1L68BRWpdUhUU4+6gUN65+qzemp9+HfMaEu3IBhYkFAHWVKh1zCxWodLabXv6etoaeBdZNxqbEHWHkOYQW6Hm3sZZOsdLkdfjjl8fR+fH9/ElvfoUAn1Q6KY3tIOV9sgIX3m/fyw2kyEnrdjiIFhFqMlWK3D+dqWGtjVuOVDNqiETah/EFVq4DXuIPL1KnW4kK7SMwP3+1ss8Uu2IGuvYKCA08A9vaUVWt3Aa+2BY7rs+859/VrmUN+CQAGxblBSoddcYlldSzrc2tpqGbimNv99VbcgUMBp5IL/3A532uD6YO6kb22OnOIx93tqa3TfV3EFA4Vg4OWa3EkdCv89S76npt4lBuYAS4yYgUvi0A3sjmGugXO/p6beJbGGJlhAzHip5PUy8C5w4Ba77zr3dTX0bKEDux22x94cFhA67ClN8NrVWtHAj47vJCNk4LnfU1MvBt4wqgmes7RrvQwseb9eS1XV/EIlFBM8Z8nZc3k6ClOrk1arF1gBdQNPHfr0PCAaBQy8UXKWdT2WfnTgOqjmFyqQO/F7mGPOoU/PAyJllPMLFchdeqpevyx97aGgnl9YCBV625DfjZO79GR5Oibk9wDgkGPbkF8AAAAAAAAA2CRTBxoccACIYgx59fDJrMDEAALYjhoyqf2MJD+sgTExQEdKOm+vTswSH8Ah1nldYqZ1u3ELw7DEB3Awk9t+yLNdErsGdr9OGXhtw7DEB/BwDWxibgdu1fFGWuIDNCOnA+fEmh14pCU+QFOmOnDvTjfSEh+gOXNPdN1obWDlJT5AF5bsLX1z2WjdgXsv8QG6MZKBFZf4AF2JmTAnWtw4ob7EB+hOqUFenp/8EWsYWHmFANCdU+cPertm9P/It/8cBgYQ4DTwF/lzopWBlZf4AN1xDXx2dPfWVzf850IGNrGGPtUlPkB3/A4cMm/ouZYGVi4wAF0pNUjMyGvqUywwAF0p3QOHjLLWLzIoFxiAroQMYuPq4t0+cjvg2gZWLDAAXQktUW2kHuthYMUCA9Ac/8Q2taecMq1vkNqXa9QLDEBTfEPUNrDtirXMUltfDU0A3QgZONaJ7V1NuZ3XmhcDA6xEzMAPPlwW/+LAmgbeOUv+pQWmlh6A5sT2vca41rzvn92/fvXl581jhtC/TZjXmu+59+LiJqxxa+yF/Z9To8BgYhgSM3F//7i8FdYUKQOnImRg89/fvn66FSWm8bXVKjBW4zqjDLASSwx8/f3pPhQNPLfAYGAYki0beI4+DAxDEjOWv8ec2+GsIdxYYuDQPr2WgWvuzwGak5q8KQOnDGIN/PH58U2UmiS2SqhZYGqsDgDkcA3iG6HEwKUaSgycow8Dw6ZJGTinw13889dN1DbwlL7cAoOBYbPY/aUf1hwmQs/bfWat674xgy3Vh4Fh0yw1SE0doWKwVJ+7OuAQCzbHCHc3LdWIaWGzxDqcu0Ru0YFH1QfQFXWDqOsD6Iq6QdT1AXTnNPDrev5BUq/fr8XAABMoG3gEfQBdyDm17Xmyq64PoBun3l1Uoch9zSHqA+iKO/ndWxhjBkm95hD1AXRFvcOp6wPoipnYj47vJCP3NYeoD6A76odE6voAAAAAAAAAAAAAAAAOhKlLMr0v0aBv2/pgASZh9hP/cqNlktG3bX2wAFtxQ0n89fpNMGyCWyQZfdvWBwsoqcwtKzX6tq0PFhCrzC6xpLrVeq1Kjb5t64MFmIR8Pjnfh10yuQl2v04leI1Kjb5t64OFuAk2MbdCr73UQt+29cFCcip0TvTsIOgbVx8sZKpCz6nMPToI+sbWBwuZe1HfjVYTEH3b1QcLWXJ5wa/uNmpPQPRtVx8sRD3B6Nu2PlhILEk5EVt6oQ990JDSPdLL85M/Yo0Eo2/b+mAhp85Hkrx9fHJzbdD/mBL/uVCCTaAPfdAQN8FnR3f3EUqw/1yPCYi+7emDhZQm2IbqBETfGPpgIf4Syy6lQkus0HMt9nDo264+WIhfod3kXV2824dfqf3k21h7AqJve/pgIafe5+rapZSbyNBjPSYg+ranDxbiJ3hJtJiA6KunL8e0GFicVILtRX3FCeh2jdxJ2FKfO265Y4iBoQh78X5J51gzuSF9ZuLZXzbPWfq11jenAPbSZ2+b7K0PCvDvvHnw4bLojh0/0Ic+WBmbUDfMY++f3b9+9eXnzWOG0L9NmNea77n34uJW1Egy+ratDxaSm+BUKExA9I2pDxYyJ8HX35/uQ3UCttQXWpYq6VMfP6iETbB/UFGaYHtDgImaE1BJn/m+3z8ub4VrlN761McPKnPqnUqWLLFsRV4jwWr6YgZ2uzHjB80InTDOrdA2wWucVKrpKzUw4wfViU1GkzQ/kVNLrG9fP92KWktANX2pn+UamPGD1ZmT4NQSS2ECttQX60QpAzN+UJ1Ugt2w1dmE/1yvCaigL6Q39P6MH6xCLDEqCVbXF9KrZuCRxg8KCB1O1IhD0beWVkVNa48fLCTWQWwVnnoefeiDjqgnGH3b1gcLUU8w+ratDypwGvh90VPvUknPX/BG37b1wULUE4y+beuDQnJOHXueTKJv2/pgASY5F//8lYzc16APfdAYN3nuXTuxBKdegz70QWPUKzT6tq0PFmIS8+j4TjJyX4M+9EEH1A850LdtfQAAm+P/AWxnKXL1tiCjAAAAAElFTkSuQmCC';
  const steps=[
    ['Menyiapkan Game Kelas 1...',async()=>sync()],
    ['Memuat Karakter PIKO...',()=>loadImg(SHEET[0],S0)],
    ['Memuat Mirror PIKO...',()=>loadImg(SHEET[1],S1)],
    ['Memuat Font Pixel...',async()=>{if(document.fonts&&document.fonts.load)await Promise.race([document.fonts.load('10px "Press Start 2P"'),new Promise(r=>setTimeout(r,1200))])}],
    ['Menyesuaikan Layar Penuh...',async()=>fit()],
    ['Memvalidasi Bank Soal Kelas 1...',async()=>{
      for(let s=0;s<6;s++)for(let t=1;t<=10;t++){
        const qs=stageQs(s,t);
        if(qs.length<1||qs.length>4)throw new Error('Bad count');
      }
    }],
    ['Menyiapkan Audio...',async()=>vol()]
  ];
  for(let i=0;i<steps.length;i++){
    $('ls').textContent=steps[i][0];
    try{await steps[i][1]()}catch(e){}
    const v=Math.round((i+1)/steps.length*100);
    $('lp').value=v;$('ln').textContent=v+'%';
    await new Promise(r=>setTimeout(r,80));
  }
  $('ls').textContent='SIAP!';setTimeout(menu,250);
})();
})();
