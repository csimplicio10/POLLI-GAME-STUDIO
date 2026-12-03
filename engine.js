/* SPDX-License-Identifier: MIT */
(function(root){
"use strict";
const LIMIT={entities:160,levels:8,rules:80,actions:8,bytes:180000};
const names=["static","topdown","platform","patrol"];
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
   obj(e,["id","tag","x","y","w","h","color","motion","speed","solid"],"entity");ident(e.id,"entity ID");ident(e.tag,"tag");if(ids.has(e.id))fail("Duplicate entity");ids.add(e.id);
   num(e.w,4,g.width,"w");num(e.h,4,g.height,"h");num(e.x,0,g.width-e.w,"x");num(e.y,0,g.height-e.h,"y");num(e.speed,0,600,"speed");
   if(typeof e.color!=="string"||!colors.test(e.color)||!names.includes(e.motion)||typeof e.solid!=="boolean")fail("Invalid entity properties");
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
function render(ctx,s,selected=null){const g=s.g;ctx.fillStyle=g.background;ctx.fillRect(0,0,g.width,g.height);if(g.art&&typeof Image!=="undefined"){if(artSrc!==g.art){artSrc=g.art;artImage=new Image();artImage.src=g.art;}if(artImage.complete&&artImage.naturalWidth){ctx.save();ctx.globalAlpha=.55;ctx.drawImage(artImage,0,0,g.width,g.height);ctx.restore();}}
 for(const e of s.entities){if(e.dead)continue;ctx.fillStyle=e.color;ctx.fillRect(e.x,e.y,e.w,e.h);if(e.id===selected){ctx.strokeStyle="#ffffff";ctx.lineWidth=2;ctx.strokeRect(e.x-2,e.y-2,e.w+4,e.h+4);}ctx.fillStyle="#ffffff";ctx.font="11px sans-serif";ctx.fillText(e.tag,e.x,Math.max(12,e.y-4));}
}
function simulate(g,frames,input){let s=create(g);for(let i=0;i<frames&&["playing","next"].includes(s.status);i++)s=step(s,input(i));return s;}
function encode(g){const bytes=new TextEncoder().encode(JSON.stringify(validate(g)));let b="";for(const x of bytes)b+=String.fromCharCode(x);return btoa(b).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
function decode(v){if(typeof v!=="string"||v.length>LIMIT.bytes*2||!/^[A-Za-z0-9_-]+$/.test(v))fail("Invalid share");const b=atob(v.replace(/-/g,"+").replace(/_/g,"/"));return parse(new TextDecoder("utf-8",{fatal:true}).decode(Uint8Array.from(b,c=>c.charCodeAt(0))));}
root.PolliEngine={validate,parse,create,step,render,simulate,encode,decode,clone,LIMIT};
if(typeof module!=="undefined")module.exports=root.PolliEngine;
})(globalThis);
