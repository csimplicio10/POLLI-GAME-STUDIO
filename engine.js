/* SPDX-License-Identifier: MIT */
(function(root){
"use strict";
const LIMIT={entities:160,levels:8,rules:80,actions:8,bytes:180000};
const names=["static","topdown","platform","patrol"];
const sprites=["auto","robot","knight","ship","slime","gem","star","key","portal","wall","orb","crate"];
const events=["contact","start","tick","key"];
const ops=["remove","score","health","flag","next","win","lose","velocity"];
const id=/^[a-zA-Z][a-zA-Z0-9_-]{0,39}$/;
const colors=/^#[0-9a-fA-F]{6}$/;
const fail=m=>{throw Error(m)};
const obj=(o,keys,path)=>{if(!o||typeof o!=="object"||Array.isArray(o)||Object.keys(o).some(k=>!keys.includes(k)))fail(path+": invalid fields");};
const arr=(x,min,max,p)=>{if(!Array.isArray(x)||x.length<min||x.length>max)fail(p+": invalid array");};
const num=(v,min,max,p)=>{if(typeof v!=="number"||!Number.isFinite(v)||v<min||v>max)fail(p+": invalid number");};
const str=(v,n,p)=>{if(typeof v!=="string"||v.length<1||v.length>n)fail(p+": invalid string");};
const ident=(v,p)=>{if(typeof v!=="string"||!id.test(v)||["__proto__","constructor","prototype"].includes(v))fail(p+": invalid ID");};
const clone=o=>JSON.parse(JSON.stringify(o));
function validate(g){
 obj(g,["version","title","description","width","height","background","gravity","levels","rules","art","audio"],"game");
 if(g.version!==1)fail("Unsupported version");
 str(g.title,80,"title");str(g.description,1000,"description");num(g.width,320,1280,"width");num(g.height,240,960,"height");num(g.gravity,0,2000,"gravity");if(typeof g.background!=="string"||!colors.test(g.background))fail("background");
 if(g.art!==undefined&&(typeof g.art!=="string"||g.art.length>100000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(g.art)))fail("Invalid background art");
 if(g.audio!==undefined&&(typeof g.audio!=="string"||g.audio.length>90000||!/^data:audio\/mpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(g.audio)))fail("Invalid narration");
 arr(g.levels,1,LIMIT.levels,"levels");arr(g.rules,0,LIMIT.rules,"rules");
 const levelIds=new Set();
 for(const l of g.levels){
  obj(l,["id","name","entities"],"level");ident(l.id,"level ID");if(levelIds.has(l.id))fail("Duplicate level");levelIds.add(l.id);str(l.name,80,"level name");arr(l.entities,1,LIMIT.entities,"entities");
  const ids=new Set();let players=0;
  for(const e of l.entities){
   obj(e,["id","tag","x","y","w","h","color","motion","speed","solid","sprite"],"entity");ident(e.id,"entity ID");ident(e.tag,"tag");if(ids.has(e.id))fail("Duplicate entity");ids.add(e.id);
   num(e.w,4,g.width,"w");num(e.h,4,g.height,"h");num(e.x,0,g.width-e.w,"x");num(e.y,0,g.height-e.h,"y");num(e.speed,0,600,"speed");
   if(typeof e.color!=="string"||!colors.test(e.color)||!names.includes(e.motion)||typeof e.solid!=="boolean")fail("Invalid entity properties");
   if(e.sprite!==undefined&&!sprites.includes(e.sprite))fail("Invalid sprite");
   if(e.motion==="topdown"||e.motion==="platform")players++;
  }
  if(players!==1)fail("Each level must have exactly one controllable entity");
 }
 for(const r of g.rules){
  obj(r,["event","a","b","key","every","when","actions"],"rule");if(!events.includes(r.event))fail("Invalid event");
  if(r.event==="contact"){ident(r.a,"a");ident(r.b,"b");}else if(r.event==="key"){if(!["left","right","up","down","action"].includes(r.key))fail("Invalid key");}else if(r.event==="tick"){num(r.every,1,3600,"every");if(!Number.isInteger(r.every))fail("every must be an integer");}
  if(r.when!==undefined){obj(r.when,["flag","equals"],"when");ident(r.when.flag,"flag");if(typeof r.when.equals!=="boolean")fail("condition");}
  arr(r.actions,1,LIMIT.actions,"actions");
  for(const a of r.actions){
   obj(a,["op","target","value","flag","x","y"],"action");if(!ops.includes(a.op))fail("Unknown operation");
   if(a.op==="remove"||a.op==="velocity"){if(r.event!=="contact"||!["a","b"].includes(a.target))fail("Invalid action target");}
   if(a.op==="score"||a.op==="health")num(a.value,-100,100,"value");
   if(a.op==="flag"){ident(a.flag,"flag");if(typeof a.value!=="boolean")fail("flag value");}
   if(a.op==="velocity"){num(a.x,-600,600,"vx");num(a.y,-600,600,"vy");}
  }
 }
 if(JSON.stringify(g).length>LIMIT.bytes)fail("Project too large");
 return clone(g);
}
function parse(s){if(typeof s!=="string"||s.length>LIMIT.bytes)fail("Project too large");return validate(JSON.parse(s));}
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function load(g,level=0,score=0,health=3){return {g,level,score,health,flags:Object.create(null),frame:0,status:"playing",entities:g.levels[level].entities.map(e=>({...e,vx:0,vy:0,ground:false,dead:false,dir:1})),contacts:new Set(),keys:{}};}
function create(g){return load(validate(g));}
function apply(s,r,a,b){if(r.when&&Boolean(s.flags[r.when.flag])!==r.when.equals)return;
 for(const op of r.actions){
  if(s.status!=="playing")break;
  const target=op.target==="a"?a:b;
  switch(op.op){
   case "remove":if(target)target.dead=true;break;
   case "score":s.score=clamp(s.score+op.value,-1e6,1e6);break;
   case "health":s.health=clamp(s.health+op.value,0,100);if(!s.health)s.status="lost";break;
   case "flag":s.flags[op.flag]=op.value;break;
   case "next":if(s.level===s.g.levels.length-1)s.status="won";else s.status="next";break;
   case "win":s.status="won";break;
   case "lose":s.status="lost";break;
   case "velocity":if(target){target.vx=op.x;target.vy=op.y;}break;
  }
 }
}
function step(s,keys={}){
 if(s.status==="next")return load(s.g,s.level+1,s.score,s.health);
 if(s.status!=="playing")return s;
 s.frame++;
 for(const r of s.g.rules){if(r.event==="start"&&s.frame===1||r.event==="tick"&&s.frame%r.every===0||r.event==="key"&&keys[r.key]&&!s.keys[r.key])apply(s,r);}
 if(s.status!=="playing")return s;
 const dt=1/60, solids=s.entities.filter(e=>e.solid&&!e.dead);
 for(const e of s.entities){
  if(e.dead||e.motion==="static")continue;
  if(e.motion==="topdown"||e.motion==="platform"){
   e.vx=(Number(!!keys.right)-Number(!!keys.left))*e.speed;
   if(e.motion==="topdown")e.vy=(Number(!!keys.down)-Number(!!keys.up))*e.speed;
   else{if((keys.up||keys.action)&&e.ground)e.vy=-Math.min(600,e.speed*1.7);e.vy=Math.min(800,e.vy+s.g.gravity*dt);}
  }else if(e.motion==="patrol")e.vx=e.speed*e.dir;
  const oldX=e.x;e.x=clamp(e.x+e.vx*dt,0,s.g.width-e.w);
  let hit=false;for(const b of solids){if(e!==b&&overlap(e,b)){e.x=e.vx>0?b.x-e.w:e.vx<0?b.x+b.w:oldX;hit=true;}}
  e.x=clamp(e.x,0,s.g.width-e.w);
  if(e.motion==="patrol"&&(hit||e.x===0||e.x===s.g.width-e.w))e.dir*=-1;
  const oldY=e.y;e.y=clamp(e.y+e.vy*dt,0,s.g.height-e.h);e.ground=e.y===s.g.height-e.h;
  for(const b of solids){if(e!==b&&overlap(e,b)){if(e.vy>0){e.y=b.y-e.h;e.ground=true;}else if(e.vy<0)e.y=b.y+b.h;else e.y=oldY;e.vy=0;}}
  e.y=clamp(e.y,0,s.g.height-e.h);
 }
 const contacts=new Set();
 for(const r of s.g.rules){if(r.event!=="contact")continue;
  const aa=s.entities.filter(e=>e.tag===r.a&&!e.dead),bb=s.entities.filter(e=>e.tag===r.b&&!e.dead);
  for(const a of aa)for(const b of bb){if(a===b||a.dead||b.dead||!overlap(a,b))continue;const k=s.g.rules.indexOf(r)+":"+a.id+":"+b.id;contacts.add(k);if(!s.contacts.has(k))apply(s,r,a,b);}
 }
 s.contacts=contacts;s.keys={...keys};return s;
}
let artSrc="",artImage=null;
function spriteType(e){if(e.sprite&&e.sprite!=="auto")return e.sprite;const t=e.tag.toLowerCase();if(e.motion==="platform")return "knight";if(e.motion==="topdown")return "robot";if(e.solid)return "wall";if(/portal|exit|door|gate/.test(t))return "portal";if(/key/.test(t))return "key";if(/star/.test(t))return "star";if(/coin|gem|collect|item|treasure/.test(t))return "gem";if(/enemy|guard|hazard|drone|monster/.test(t)||e.motion==="patrol")return "slime";return "crate";}
function round(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(r,w/2,h/2));ctx.fill();}
function poly(ctx,pts){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
function ellipse(ctx,x,y,rx,ry){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
function drawSprite(ctx,e,frame){
 const type=spriteType(e),walk=Math.abs(e.vx||0)+Math.abs(e.vy||0)>0,phase=frame/7;
 ctx.save();ctx.translate(e.x,e.y);ctx.scale(e.w/40,e.h/40);
 ctx.fillStyle="#0005";ellipse(ctx,20,37,16,3);ctx.fillStyle=e.color;
 if(type==="wall"){round(ctx,0,0,40,40,2);ctx.fillStyle="#ffffff30";ctx.fillRect(0,0,40,5);ctx.fillStyle="#0004";ctx.fillRect(0,33,40,7);ctx.strokeStyle="#0003";ctx.lineWidth=1;for(let y=12;y<40;y+=12){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(40,y);ctx.stroke();}for(const x of [10,30]){ctx.beginPath();ctx.moveTo(x,12);ctx.lineTo(x,24);ctx.stroke();}}
 else if(type==="robot"||type==="knight"){const bob=walk?Math.sin(phase)*1.5:0;ctx.translate(0,bob);const swing=walk?Math.sin(phase)*2:0;ctx.fillStyle="#23334c";round(ctx,9,29+swing,9,10,2);round(ctx,22,29-swing,9,10,2);ctx.fillStyle=e.color;round(ctx,7,14,26,18,5);ctx.fillStyle="#ffffff65";round(ctx,10,16,20,3,1);ctx.fillStyle=e.color;round(ctx,4,0,32,19,5);ctx.fillStyle="#172231";round(ctx,8,6,24,10,3);ctx.fillStyle="#d9ffed";round(ctx,12,8,5,5,1);round(ctx,23,8,5,5,1);if(type==="knight"){ctx.fillStyle="#ecedf7";poly(ctx,[[4,7],[20,0],[36,7],[32,4],[8,4]]);ctx.fillStyle="#ffffffb0";round(ctx,31,18,5,18,1);}}
 else if(type==="ship"){ctx.fillStyle="#ffbd76";poly(ctx,[[15,27],[25,27],[20,39+Math.sin(phase)*2]]);ctx.fillStyle=e.color;poly(ctx,[[20,0],[38,33],[20,28],[2,33]]);ctx.fillStyle="#182b4d";ellipse(ctx,20,17,5,9);ctx.fillStyle="#d8f8ff";ellipse(ctx,19,14,2,4);}
 else if(type==="slime"){ctx.translate(0,Math.sin(phase)*1.2);ctx.fillStyle=e.color;round(ctx,1,6,38,30,12);ctx.fillStyle="#ffffff50";round(ctx,7,8,26,4,2);ctx.fillStyle="#20263c";ellipse(ctx,12,20,4,5);ellipse(ctx,28,20,4,5);ctx.fillStyle="#fff";ellipse(ctx,13,18,1.5,2);ellipse(ctx,29,18,1.5,2);ctx.fillStyle="#20263c";round(ctx,15,28,10,3,1);}
 else if(type==="portal"){ctx.strokeStyle=e.color;ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(20,20,15,18,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle="#a58aff35";ellipse(ctx,20,20,12,15);ctx.strokeStyle="#ffffff80";ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(20,20,9+2*Math.sin(phase),14,0,0,Math.PI*2);ctx.stroke();}
 else if(type==="key"){ctx.translate(0,Math.sin(phase)*2);ctx.strokeStyle=e.color;ctx.lineWidth=7;ctx.beginPath();ctx.arc(13,13,8,0,Math.PI*2);ctx.stroke();ctx.fillStyle=e.color;ctx.save();ctx.translate(18,18);ctx.rotate(-Math.PI/4);round(ctx,-2,-1,7,23,2);ctx.fillRect(4,12,7,5);ctx.fillRect(4,19,5,4);ctx.restore();}
 else if(type==="star"){ctx.translate(20,20+Math.sin(phase)*2);ctx.fillStyle=e.color;const pts=[];for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?9:19;pts.push([Math.cos(a)*r,Math.sin(a)*r]);}poly(ctx,pts);ctx.fillStyle="#ffffff9a";ellipse(ctx,-4,-4,3,3);}
 else if(type==="gem"||type==="orb"){ctx.translate(0,Math.sin(phase)*2);if(type==="orb"){ellipse(ctx,20,20,17,17);ctx.fillStyle="#ffffff70";ellipse(ctx,14,13,6,4);}else{poly(ctx,[[20,1],[38,15],[20,38],[2,15]]);ctx.fillStyle="#ffffff60";poly(ctx,[[20,1],[20,15],[2,15]]);ctx.fillStyle="#0004";poly(ctx,[[20,15],[38,15],[20,38]]);}}
 else{round(ctx,1,1,38,38,4);ctx.fillStyle="#0003";ctx.fillRect(5,5,30,30);ctx.strokeStyle="#ffffff40";ctx.lineWidth=3;ctx.strokeRect(6,6,28,28);ctx.beginPath();ctx.moveTo(6,6);ctx.lineTo(34,34);ctx.moveTo(34,6);ctx.lineTo(6,34);ctx.stroke();}
 ctx.restore();
}
function render(ctx,s,selected=null){const g=s.g,frame=s.frame||0;ctx.fillStyle=g.background;ctx.fillRect(0,0,g.width,g.height);
 if(g.art&&typeof Image!=="undefined"){if(artSrc!==g.art){artSrc=g.art;artImage=new Image();artImage.src=g.art;}if(artImage.complete&&artImage.naturalWidth){ctx.save();ctx.globalAlpha=.6;ctx.drawImage(artImage,0,0,g.width,g.height);ctx.restore();}}
 else{const grad=ctx.createLinearGradient(0,0,0,g.height);grad.addColorStop(0,"#ffffff10");grad.addColorStop(1,"#0006");ctx.fillStyle=grad;ctx.fillRect(0,0,g.width,g.height);
  if(g.gravity>0){ctx.fillStyle="#ffffff12";for(let i=0;i<5;i++){const x=i*g.width/4;poly(ctx,[[x-150,g.height],[x+20,g.height*.37],[x+180,g.height]]);}ctx.fillStyle="#f4e6bf36";ellipse(ctx,g.width*.8,g.height*.2,25,25);}
  else{ctx.strokeStyle="#ffffff0c";ctx.lineWidth=1;for(let x=0;x<g.width;x+=32){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,g.height);ctx.stroke();}for(let y=0;y<g.height;y+=32){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(g.width,y);ctx.stroke();}ctx.fillStyle="#ffffff22";for(let i=0;i<22;i++)ellipse(ctx,(i*137+41)%g.width,(i*97+31)%g.height,1.3,1.3);}}
 for(const e of s.entities){if(e.dead)continue;drawSprite(ctx,e,frame);if(e.id===selected){ctx.strokeStyle="#d0fa87";ctx.lineWidth=2;ctx.setLineDash([5,3]);ctx.strokeRect(e.x-3,e.y-3,e.w+6,e.h+6);ctx.setLineDash([]);ctx.font="11px sans-serif";ctx.fillStyle="#fff";ctx.fillText(e.tag,e.x,Math.max(12,e.y-5));}}
}
function simulate(g,frames,input){let s=create(g);for(let i=0;i<frames&&["playing","next"].includes(s.status);i++)s=step(s,input(i));return s;}
function encode(g){const bytes=new TextEncoder().encode(JSON.stringify(validate(g)));let b="";for(const x of bytes)b+=String.fromCharCode(x);return btoa(b).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
function decode(v){if(typeof v!=="string"||v.length>LIMIT.bytes*2||!/^[A-Za-z0-9_-]+$/.test(v))fail("Invalid share");const b=atob(v.replace(/-/g,"+").replace(/_/g,"/"));return parse(new TextDecoder("utf-8",{fatal:true}).decode(Uint8Array.from(b,c=>c.charCodeAt(0))));}
root.PolliEngine={validate,parse,create,step,render,simulate,encode,decode,clone,LIMIT,sprites};
if(typeof module!=="undefined")module.exports=root.PolliEngine;
})(globalThis);
