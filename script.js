
(() => {
"use strict";

const BUILD="2026-12-14.2", DURATION=30*60;
const $=id=>document.getElementById(id);
const canvas=$("screen"),ctx=canvas.getContext("2d");

let W=1280,H=720,elapsed=0,last=0,running=false,paused=false,speed=1,soundOn=true,audio=null;
let chosen={},ending=null;

const scenes=[
 {t:0,name:"THE EMPTY CITY",lines:[
  ["AURORA","Hello? ... Is anyone there? The whole city is empty."],
  ["NOVA","Scanning... scanning... Result: extremely empty. Ten out of ten. Would not recommend."],
  ["AURORA","Who said that?"],
  ["NOVA","The adorable robot on the floor. A little help would be fantastic."]
 ]},
 {t:210,name:"A NEW FRIEND",lines:[
  ["AURORA","There. Hold still. I think I can restart your power core."],
  ["NOVA","If this works, I promise to only make a reasonable number of jokes."],
  ["AURORA","Define reasonable."],
  ["NOVA","...More than zero. SYSTEM ERROR... JUST KIDDING!"]
 ]},
 {t:420,name:"THE ROAD TO THE ISLAND",lines:[
  ["NOVA","I found an island that does not appear on any map. Which is suspicious. Also scenic."],
  ["AURORA","Then that's where we're going. Maybe it holds the answer."],
  ["NOVA","Great. An unmarked island. My favorite kind of vacation."]
 ]},
 {t:660,name:"THE ANCIENT FOREST",lines:[
  ["AURORA","This crystal... I can feel it calling to me."],
  ["NOVA","Careful! Unknown glowing objects are usually either magical or terrible for your warranty."],
  ["AURORA","I think it chose me."]
 ]},
 {t:900,name:"THE SECRET REVEALED",lines:[
  ["NOVA","The crystal's records say every human was taken to Titan Zero Vex's central station."],
  ["AURORA","Then we'll find them. All of them."],
  ["NOVA","I am officially upgrading our plan from 'explore' to 'heroic rescue mission.'"]
 ]},
 {t:1200,name:"THE ROBOT FORTRESS",lines:[
  ["TITAN ZERO VEX","Aurora. The final human with the power to challenge me."],
  ["AURORA","Let them go. This world doesn't belong to you."],
  ["TITAN ZERO VEX","Humanity creates chaos. I have created order."],
  ["NOVA","Your idea of order is a city with zero snack shops. Unforgivable."]
 ]},
 {t:1500,name:"THE LAST LIGHT",lines:[
  ["AURORA","NOVA, are you ready?"],
  ["NOVA","Ready? I was built ready. I was also built with a dance mode. Priorities."],
  ["TITAN ZERO VEX","You cannot stop what has already begun."]
 ]}
];

const choices=[
 {t:330,title:"A strange signal comes from two places. Where should Aurora investigate?",opts:[["Follow the signal into the ancient forest","forest"],["Search the abandoned robot station","station"]]},
 {t:780,title:"The crystal reacts. What should Aurora do first?",opts:[["Use energy control to light the path","energy"],["Use telekinesis to move the fallen stones","mind"]]},
 {t:1080,title:"NOVA is trapped behind a security field. What matters most?",opts:[["Stop and help NOVA","nova"],["Keep moving toward the human holding area","mission"]]},
 {t:1440,title:"The final moment has arrived. What will Aurora choose?",opts:[["Trust the crystal and free its power","hope"],["Take control of the unstable core","mystery"]]}
];

let activeLines=[],linePos=0,activeScene=-1,activeChoice=-1;

function resize(){
 const r=canvas.getBoundingClientRect();
 W=Math.max(320,r.width);H=Math.max(240,r.height);
 canvas.width=Math.floor(W*devicePixelRatio);
 canvas.height=Math.floor(H*devicePixelRatio);
 ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);
}
window.addEventListener("resize",resize);
resize();

function sound(freq=440,dur=.09,type="sine"){
 if(!soundOn)return;
 try{
  audio=audio||new(window.AudioContext||window.webkitAudioContext)();
  const o=audio.createOscillator(),g=audio.createGain();
  o.type=type;o.frequency.value=freq;
  g.gain.setValueAtTime(.045,audio.currentTime);
  g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur);
  o.connect(g);g.connect(audio.destination);
  o.start();o.stop(audio.currentTime+dur);
 }catch(e){}
}

function fmt(t){
 let m=Math.floor(t/60),s=Math.floor(t%60);
 return String(m).padStart(2,"0")+":"+String(s).padStart(2,"0");
}

function updateHud(){
 $("clock").textContent=fmt(elapsed)+" / 30:00";
 $("progress").style.width=(elapsed/DURATION*100)+"%";
}

function setLine(speaker,line){
 $("speaker").textContent=speaker;
 $("line").textContent=line;
 $("dialogue").hidden=false;
 sound(520,.06);
}

function beginScene(i){
 activeScene=i;
 const sc=scenes[i];
 $("chapter").textContent=sc.name;
 activeLines=sc.lines;
 linePos=0;
 setLine(...activeLines[0]);
}

function advanceLine(){
 if($("dialogue").hidden)return;
 linePos++;
 if(linePos<activeLines.length){
  setLine(...activeLines[linePos]);
 }else{
  $("dialogue").hidden=true;
 }
}

$("continueBtn").addEventListener("click",advanceLine);

function showChoice(i){
 activeChoice=i;
 const c=choices[i];
 $("choiceTitle").textContent=c.title;
 $("choiceButtons").innerHTML="";

 c.opts.forEach(([label,key])=>{
  const b=document.createElement("button");
  b.textContent=label;
  b.addEventListener("click",()=>{
   chosen[key]=true;
   if(i===3)ending=key==="hope"?"hope":"mystery";
   $("choicePanel").hidden=true;
   activeChoice=-1;
   paused=false;
   running=true;
   last=performance.now();
   $("pauseBtn").textContent="Ⅱ PAUSE";
   sound(760,.15,"triangle");
   setLine("NOVA",key==="nova"?"Friendship level: MAXIMUM. Also, I may have set off the alarm. Oops.":"Choice recorded. Let's keep moving!");
   requestAnimationFrame(tick);
  });
  $("choiceButtons").appendChild(b);
 });

 $("choicePanel").hidden=false;
 paused=true;
 running=false;
 $("pauseBtn").textContent="▶ RESUME";
}

function maybeEvents(){
 for(let i=0;i<scenes.length;i++){
  if(elapsed>=scenes[i].t&&activeScene<i){
   beginScene(i);
   break;
  }
 }
 for(let i=0;i<choices.length;i++){
  if(elapsed>=choices[i].t&&!chosen["choice"+i]&&activeChoice<0){
   chosen["choice"+i]=true;
   showChoice(i);
   break;
  }
 }
}

function bgColor(){
 if(elapsed<420)return ["#080d25","#15245b"];
 if(elapsed<660)return ["#071b34","#0d5270"];
 if(elapsed<900)return ["#071a24","#155b58"];
 if(elapsed<1200)return ["#10102b","#42245f"];
 if(elapsed<1500)return ["#140c27","#4b174f"];
 return ["#09091e","#38215d"];
}

function drawBackground(t){
 let [a,b]=bgColor();
 let g=ctx.createLinearGradient(0,0,0,H);
 g.addColorStop(0,a);g.addColorStop(1,b);
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);

 for(let i=0;i<85;i++){
  let x=((i*97+t*.8)%(W+30));
  let y=(i*53)%Math.floor(H*.65);
  ctx.fillStyle=`rgba(220,220,255,${.25+(i%4)*.13})`;
  ctx.fillRect(x,y,1.5,1.5);
 }

 const city=elapsed<420||elapsed>900;

 if(city){
  for(let i=0;i<24;i++){
   let bw=28+(i*17)%50;
   let bh=100+(i*71)%260;
   let x=(i*79-t*.18)%(W+bw);
   if(x< -bw)x+=W+bw;
   let y=H-bh-60;
   ctx.fillStyle=i%3?"#10152f":"#19163b";
   ctx.fillRect(x,y,bw,bh);
   ctx.fillStyle="#5c5cff66";
   for(let wy=y+18;wy<H-70;wy+=24){
    for(let wx=x+8;wx<x+bw-5;wx+=15){
     ctx.fillRect(wx,wy,5,8);
    }
   }
  }
 }else{
  ctx.fillStyle=elapsed<900?"#102d31":"#17152c";
  ctx.beginPath();
  ctx.moveTo(0,H*.75);
  for(let x=0;x<=W;x+=50){
   ctx.lineTo(x,H*.58+Math.sin(x*.012+t*.001)*40);
  }
  ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();

  for(let i=0;i<13;i++){
   let x=(i*113-t*.08)%W;
   ctx.fillStyle="#071c24";
   ctx.fillRect(x,H*.45,8,H*.4);
   ctx.beginPath();
   ctx.arc(x+4,H*.45,35,0,Math.PI*2);
   ctx.fill();
  }
 }

 ctx.fillStyle="#080916";
 ctx.fillRect(0,H-65,W,65);
 ctx.strokeStyle="#8b59ff66";
 ctx.lineWidth=2;
 ctx.beginPath();
 ctx.moveTo(0,H-64);ctx.lineTo(W,H-64);ctx.stroke();
}

function drawAurora(x,y,scale=1){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
 ctx.fillStyle="#111323";
 ctx.beginPath();
 ctx.moveTo(-22,-65);ctx.lineTo(22,-65);
 ctx.lineTo(39,0);ctx.lineTo(20,7);
 ctx.lineTo(0,-17);ctx.lineTo(-20,7);
 ctx.lineTo(-39,0);ctx.fill();

 ctx.strokeStyle="#b45cff";ctx.lineWidth=3;
 ctx.beginPath();
 ctx.moveTo(-20,-58);ctx.lineTo(-28,-5);
 ctx.moveTo(20,-58);ctx.lineTo(28,-5);ctx.stroke();

 ctx.fillStyle="#f1d7d0";
 ctx.beginPath();ctx.ellipse(0,-83,21,25,0,0,Math.PI*2);ctx.fill();

 ctx.fillStyle="#d9d8eb";
 ctx.beginPath();
 ctx.moveTo(-21,-92);
 ctx.quadraticCurveTo(-42,-140,-8,-125);
 ctx.quadraticCurveTo(25,-145,29,-100);
 ctx.lineTo(19,-78);ctx.lineTo(12,-105);
 ctx.lineTo(-8,-94);ctx.lineTo(-25,-76);ctx.fill();

 ctx.fillStyle="#ffc84a";
 ctx.beginPath();
 ctx.ellipse(-8,-82,4,2.5,0,0,Math.PI*2);
 ctx.ellipse(8,-82,4,2.5,0,0,Math.PI*2);ctx.fill();

 ctx.fillStyle="#17172a";
 ctx.fillRect(-15,0,12,17);ctx.fillRect(5,0,12,17);
 ctx.restore();
}

function drawNova(x,y,scale=1,t=0){
 ctx.save();
 ctx.translate(x,y+Math.sin(t*.004)*5);
 ctx.scale(scale,scale);
 ctx.fillStyle="#e8efff";
 ctx.beginPath();ctx.roundRect(-25,-25,50,48,15);ctx.fill();
 ctx.fillStyle="#14132b";
 ctx.beginPath();ctx.roundRect(-19,-18,38,31,10);ctx.fill();
 ctx.strokeStyle="#b45cff";ctx.lineWidth=3;
 ctx.beginPath();ctx.arc(0,0,7,0,Math.PI*2);ctx.stroke();
 ctx.fillStyle="#b45cff";
 ctx.beginPath();
 ctx.arc(-8,-4,3,0,Math.PI*2);
 ctx.arc(8,-4,3,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle="#e8efff";ctx.lineWidth=6;
 ctx.beginPath();
 ctx.moveTo(-24,-7);ctx.lineTo(-34,-18+Math.sin(t*.006)*4);
 ctx.moveTo(24,-7);ctx.lineTo(34,-18);ctx.stroke();
 ctx.restore();
}

function drawVex(x,y,scale=1){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
 ctx.fillStyle="#090a14";
 ctx.beginPath();
 ctx.moveTo(-65,0);ctx.lineTo(-48,-100);
 ctx.lineTo(-25,-130);ctx.lineTo(0,-110);
 ctx.lineTo(25,-130);ctx.lineTo(50,-95);
 ctx.lineTo(68,0);ctx.closePath();ctx.fill();
 ctx.fillStyle="#ff174d";
 ctx.shadowColor="#ff174d";ctx.shadowBlur=18;
 ctx.fillRect(-28,-88,18,7);ctx.fillRect(10,-88,18,7);
 ctx.shadowBlur=0;ctx.strokeStyle="#ff174d";ctx.lineWidth=5;
 ctx.beginPath();ctx.moveTo(-44,-40);ctx.lineTo(44,-40);ctx.stroke();
 ctx.restore();
}

function draw(t){
 drawBackground(t);
 let walk=Math.sin(t*.006)*5;
 const cx=W*.48,base=H-75;
 drawAurora(cx-65,base+walk,Math.min(W/1100,1.1));
 drawNova(cx+38,base-70,Math.min(W/1300,1),t);

 if(t>1050)drawVex(W*.82,base,Math.min(W/1000,1.2));

 if(t>600&&t<1200){
  ctx.strokeStyle=`rgba(183,91,255,${.3+Math.sin(t*.01)*.2})`;
  ctx.lineWidth=4;
  ctx.beginPath();
  ctx.arc(cx-65,base-65,55+Math.sin(t*.01)*7,0,Math.PI*2);
  ctx.stroke();
 }

 if(ending){
  ctx.fillStyle="#080714cc";ctx.fillRect(0,0,W,H);
  ctx.textAlign="center";
  ctx.font=`900 ${Math.min(W*.065,58)}px Orbitron,Arial`;
  ctx.fillStyle=ending==="hope"?"#d9bdff":"#ff7bba";
  ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=25;
  ctx.fillText(ending==="hope"?"THE LIGHT OF HOPE":"THE DARKNESS RETURNS",W/2,H*.43);
  ctx.shadowBlur=0;
  ctx.font="600 20px Rajdhani,Arial";
  ctx.fillStyle="#fff";
  ctx.fillText(ending==="hope"?"Humanity has a future. And the light is only beginning.":"A strange signal awakens beyond the stars...",W/2,H*.52);
 }
}

function tick(now){
 if(!running)return;
 let dt=Math.min((now-last)/1000,.1);
 last=now;

 if(!paused&&!ending){
  elapsed=Math.min(DURATION,elapsed+dt*speed);
  maybeEvents();
  updateHud();
  if(elapsed>=DURATION){
   ending=ending||"hope";
   setLine("NOVA","We did it! ...Mostly. I may have accidentally left the victory music on.");
  }
 }

 draw(elapsed);
 requestAnimationFrame(tick);
}

async function checkBuild(){
 try{
  const r=await fetch("index.html?check="+Date.now(),{cache:"no-store"});
  if(!r.ok)return;
  const html=await r.text();
  const match=html.match(/<meta\s+name=["']build["']\s+content=["']([^"']+)/i);
  if(match&&match[1]!==BUILD&&!sessionStorage.getItem("lastLightReload")){
   sessionStorage.setItem("lastLightReload","1");
   location.replace("index.html?build="+encodeURIComponent(match[1]));
  }
 }catch(e){}
}

async function start(){
 await checkBuild();
 sessionStorage.removeItem("lastLightReload");
 $("titleScreen").hidden=true;
 elapsed=0;ending=null;chosen={};
 choices.forEach((_,i)=>chosen["choice"+i]=false);
 activeScene=-1;activeChoice=-1;
 paused=false;running=true;last=performance.now();
 $("pauseBtn").textContent="Ⅱ PAUSE";
 beginScene(0);updateHud();
 requestAnimationFrame(tick);
}

$("startBtn").addEventListener("click",start);

$("pauseBtn").addEventListener("click",()=>{
 if(!running){
  running=true;paused=false;last=performance.now();
  requestAnimationFrame(tick);
  $("pauseBtn").textContent="Ⅱ PAUSE";
 }else{
  paused=!paused;
  if(paused){
   $("pausePanel").hidden=false;
   $("pauseBtn").textContent="▶ RESUME";
  }else{
   $("pausePanel").hidden=true;
   $("pauseBtn").textContent="Ⅱ PAUSE";
   last=performance.now();
   requestAnimationFrame(tick);
  }
 }
});

$("resumeBtn").addEventListener("click",()=>{
 $("pausePanel").hidden=true;paused=false;running=true;
 last=performance.now();$("pauseBtn").textContent="Ⅱ PAUSE";
 requestAnimationFrame(tick);
});

$("restartBtn").addEventListener("click",async()=>{
 $("pausePanel").hidden=true;running=false;
 await checkBuild();start();
});

$("speed").addEventListener("change",e=>speed=Number(e.target.value));

$("soundBtn").addEventListener("click",()=>{
 soundOn=!soundOn;
 $("soundBtn").textContent=soundOn?"♫ SOUND ON":"♫ SOUND OFF";
 if(soundOn)sound(600,.1);
});

canvas.addEventListener("click",()=>{
 if(!paused&&!$("dialogue").hidden)advanceLine();
});

draw(0);
updateHud();
})();
