
const canvas=document.getElementById('canvas');
const ctx=canvas.getContext('2d',{alpha:false});
let DPR=Math.max(1,Math.min(2,devicePixelRatio||1));
let w=0,h=0,cx=0,cy=0;
function resize(){w=canvas.clientWidth;h=canvas.clientHeight;
canvas.width=Math.floor(w*DPR);canvas.height=Math.floor(h*DPR);
ctx.setTransform(DPR,0,0,DPR,0,0);cx=w/2;cy=h/2;}
addEventListener('resize',resize,{passive:true});resize();

const snackbar=document.getElementById('snackbar');
function toast(msg,ms=1500){snackbar.textContent=msg;snackbar.style.opacity='1';
clearTimeout(toast._t);toast._t=setTimeout(()=>snackbar.style.opacity='0',ms);}

let mode=0;const TOTAL_MODES=6;
function rippleAt(x,y){const r=document.createElement('div');r.className='ripple';
r.style.left=x+'px';r.style.top=y+'px';const m=Math.max(w,h);r.style.width=r.style.height=m+'px';
document.body.appendChild(r);r.addEventListener('animationend',()=>r.remove());}
addEventListener('click',e=>{if(e.target.closest('.fab'))return;
rippleAt(e.clientX,e.clientY);mode=(mode+1)%TOTAL_MODES;toast('Mode '+(mode+1));});

let audioCtx,analyser,dataFreq,micStream;
const micBtn=document.getElementById('micBtn');
micBtn.addEventListener('click',async()=>{try{
if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();
if(audioCtx.state==='suspended')await audioCtx.resume();
if(!micStream){micStream=await navigator.mediaDevices.getUserMedia({audio:true});
const src=audioCtx.createMediaStreamSource(micStream);analyser=audioCtx.createAnalyser();
analyser.fftSize=1024;src.connect(analyser);dataFreq=new Uint8Array(analyser.frequencyBinCount);
micBtn.classList.add('on');toast('Mic on');}
else{micStream.getTracks().forEach(t=>t.stop());micStream=null;micBtn.classList.remove('on');toast('Mic off');}}
catch(e){toast('Mic error');}});

const permBtn=document.getElementById('permBtn');let motionEnabled=false;
permBtn.addEventListener('click',async()=>{motionEnabled=true;permBtn.classList.add('on');toast('Motion enabled');});
let gravity={x:0,y:0},velocity={x:0,y:0},offset={x:0,y:0};
addEventListener('devicemotion',e=>{if(!motionEnabled)return;
gravity.x=gravity.x*0.9+(e.accelerationIncludingGravity?.x||0)*0.1;
gravity.y=gravity.y*0.9+(e.accelerationIncludingGravity?.y||0)*0.1;});

function stepPhysics(){const stiff=0.02,damp=0.9;
const ax=gravity.x*0.05-offset.x*stiff,ay=-gravity.y*0.05-offset.y*stiff;
velocity.x=(velocity.x+ax)*damp;velocity.y=(velocity.y+ay)*damp;
offset.x+=velocity.x;offset.y+=velocity.y;}

function hsv(h,s,v){let f=(n,k=(n+h/60)%6)=>v-v*s*Math.max(Math.min(k,4-k,1),0);
return `rgb(${f(5)*255|0},${f(3)*255|0},${f(1)*255|0})`;}

function sample(){if(analyser){analyser.getByteFrequencyData(dataFreq);
let avg=dataFreq.reduce((a,b)=>a+b)/dataFreq.length/255;return avg;}return 0.3+0.2*Math.sin(Date.now()/500);}

const visuals=[];
visuals.push((t,a)=>{ctx.fillStyle=hsv(t*60%360,1,1);ctx.beginPath();
ctx.arc(cx+offset.x,cy+offset.y,100+200*a,0,Math.PI*2);ctx.fill();});
visuals.push((t,a)=>{for(let i=0;i<100;i++){ctx.fillStyle=hsv((i*3+t*100)%360,1,1);
ctx.fillRect(Math.random()*w,Math.random()*h,3,3);}});
visuals.push((t,a)=>{for(let i=0;i<50;i++){ctx.strokeStyle=hsv((i*7+t*50)%360,1,1);
ctx.beginPath();ctx.moveTo(Math.random()*w,0);ctx.lineTo(Math.random()*w,h);ctx.stroke();}});
visuals.push((t,a)=>{ctx.fillStyle=hsv(t*80%360,1,1);ctx.fillRect(0,0,w,h*a);});
visuals.push((t,a)=>{for(let i=0;i<40;i++){ctx.strokeStyle=hsv((i*9+t*40)%360,1,1);
ctx.strokeRect(cx+Math.sin(t+i)*200,cy+Math.cos(t+i)*200,50*a,50*a);}});
visuals.push((t,a)=>{ctx.fillStyle=hsv(t*100%360,1,1);ctx.fillRect(0,0,w,h);});

function frame(now){ctx.fillStyle='rgba(0,0,0,0.2)';ctx.fillRect(0,0,w,h);
stepPhysics();const a=sample();visuals[mode](now/1000,a);requestAnimationFrame(frame);}
requestAnimationFrame(frame);
