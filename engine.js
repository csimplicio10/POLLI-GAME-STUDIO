/* SPDX-License-Identifier: MIT */
(function(root){
"use strict";
const LIMIT={entities:160,levels:8,rules:80,actions:8,bytes:180000};
const names=["static","topdown","platform","patrol","vehicle","racer","chase","shooter"];
const sprites=["auto","robot","knight","ship","slime","gem","star","key","portal","wall","orb","crate","car","turret","potion","muncher","ghost","pellet","coin"];
const events=["contact","start","tick","key","clear"];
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
 obj(g,["version","title","description","width","height","background","gravity","levels","rules","art","audio","race","combat","presentation","maze","economy"],"game");
 if(g.version!==1)fail("Unsupported version");
 str(g.title,80,"title");str(g.description,1000,"description");num(g.width,320,1280,"width");num(g.height,240,960,"height");num(g.gravity,0,2000,"gravity");if(typeof g.background!=="string"||!colors.test(g.background))fail("background");
 if(g.art!==undefined&&(typeof g.art!=="string"||g.art.length>100000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(g.art)))fail("Invalid background art");
 if(g.audio!==undefined&&(typeof g.audio!=="string"||g.audio.length>90000||!/^data:audio\/mpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(g.audio)))fail("Invalid narration");
 if(g.presentation!==undefined){obj(g.presentation,["theme","seed","recoverOnStage"],"presentation");if(g.presentation.recoverOnStage!==undefined&&typeof g.presentation.recoverOnStage!=="boolean")fail("Invalid checkpoint recovery");if(!["neon","forest","space","desert","ice","dungeon"].includes(g.presentation.theme))fail("Invalid theme");num(g.presentation.seed,0,999999,"seed");if(!Number.isInteger(g.presentation.seed))fail("Invalid seed");}
 if(g.race!==undefined){obj(g.race,["laps","radius","checkpoints","handling"],"race");if(g.race.handling!==undefined&&!["classic","arcade"].includes(g.race.handling))fail("Invalid handling");num(g.race.laps,1,10,"laps");if(!Number.isInteger(g.race.laps))fail("laps must be integer");num(g.race.radius,12,80,"radius");arr(g.race.checkpoints,3,16,"checkpoints");for(const p of g.race.checkpoints){obj(p,["x","y"],"checkpoint");num(p.x,16,g.width-16,"checkpoint x");num(p.y,16,g.height-16,"checkpoint y");}for(let i=0;i<g.race.checkpoints.length;i++)for(let j=i+1;j<g.race.checkpoints.length;j++)if(Math.hypot(g.race.checkpoints[i].x-g.race.checkpoints[j].x,g.race.checkpoints[i].y-g.race.checkpoints[j].y)<=g.race.radius*2)fail("Checkpoints overlap");}
 if(g.economy!==undefined){obj(g.economy,["price","gain"],"economy");num(g.economy.price,1,99,"price");num(g.economy.gain,1,10,"gain");if(!Number.isInteger(g.economy.price)||!Number.isInteger(g.economy.gain))fail("Invalid economy");}
 if(g.maze!==undefined){obj(g.maze,["powerFrames"],"maze");num(g.maze.powerFrames,60,1200,"powerFrames");if(!Number.isInteger(g.maze.powerFrames)||g.race||g.combat)fail("Invalid maze configuration");}
 if(g.combat!==undefined){obj(g.combat,["damage","cooldown","speed","enemyDamage","assist"],"combat");if(g.combat.assist!==undefined&&typeof g.combat.assist!=="boolean")fail("Invalid aim assist");num(g.combat.damage,1,20,"damage");num(g.combat.cooldown,6,180,"cooldown");num(g.combat.speed,60,600,"projectile speed");num(g.combat.enemyDamage,1,10,"enemy damage");}
 arr(g.levels,1,LIMIT.levels,"levels");arr(g.rules,0,LIMIT.rules,"rules");
 const levelIds=new Set();
 for(const l of g.levels){
  obj(l,["id","name","entities"],"level");ident(l.id,"level ID");if(levelIds.has(l.id))fail("Duplicate level");levelIds.add(l.id);str(l.name,80,"level name");arr(l.entities,1,LIMIT.entities,"entities");
  const ids=new Set();let players=0;
  for(const e of l.entities){
   obj(e,["id","tag","x","y","w","h","color","motion","speed","solid","sprite","hp","item"],"entity");ident(e.id,"entity ID");ident(e.tag,"tag");if(ids.has(e.id))fail("Duplicate entity");ids.add(e.id);
   num(e.w,4,g.width,"w");num(e.h,4,g.height,"h");num(e.x,0,g.width-e.w,"x");num(e.y,0,g.height-e.h,"y");num(e.speed,0,600,"speed");
   if(typeof e.color!=="string"||!colors.test(e.color)||!names.includes(e.motion)||typeof e.solid!=="boolean")fail("Invalid entity properties");
   if(e.sprite!==undefined&&!sprites.includes(e.sprite))fail("Invalid sprite");
   if(e.hp!==undefined)num(e.hp,1,50,"hp");if(e.item!==undefined){obj(e.item,["kind","amount"],"item");if(!["heal","boost","shield"].includes(e.item.kind)||!Number.isInteger(e.item.amount))fail("Invalid item");num(e.item.amount,1,9,"item amount");if(e.motion!=="static"||e.solid)fail("Items must be non-solid and static");}
   if(["vehicle","racer"].includes(e.motion)&&!g.race)fail("Vehicle requires race configuration");if(["chase","shooter"].includes(e.motion)&&!g.combat&&!(g.maze&&e.motion==="chase"))fail("Enemy AI requires combat configuration");
   if(["topdown","platform","vehicle"].includes(e.motion))players++;
  }
  if(g.maze&&(!l.entities.some(e=>e.tag==="pellet"&&e.motion==="static"&&!e.solid)||!l.entities.some(e=>e.motion==="topdown")))fail("Maze requires pellets and a topdown player");if(players!==1)fail("Each level must have exactly one controllable entity");if(g.race&&!l.entities.some(e=>e.motion==="vehicle"))fail("Race requires a player vehicle in every scene");
 }
 for(const r of g.rules){
  obj(r,["event","a","b","key","every","when","actions"],"rule");if(!events.includes(r.event))fail("Invalid event");
  if(r.event==="contact"){ident(r.a,"a");ident(r.b,"b");}else if(r.event==="key"){if(!["left","right","up","down","action","use"].includes(r.key))fail("Invalid key");}else if(r.event==="tick"){num(r.every,1,3600,"every");if(!Number.isInteger(r.every))fail("every must be an integer");}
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
const plans=new WeakMap();
function plan(g){let p=plans.get(g);if(!p){p={contact:g.rules.map((r,i)=>[i,r]).filter(([,r])=>r.event==="contact"),timed:g.rules.filter(r=>["start","tick","key"].includes(r.event)),clear:g.rules.filter(r=>r.event==="clear"),extras:!!(g.race||g.combat||g.maze||g.economy||g.levels.some(l=>l.entities.some(e=>e.item)))};plans.set(g,p);}return p;}
function playerOf(s){return s.entities.find(e=>["topdown","platform","vehicle"].includes(e.motion)&&!e.dead);}
function load(g,level=0,score=0,health=3,inventory={heal:0,boost:0,shield:0},wallet={coins:0,upgrades:0}){return {g,level,score,health,flags:Object.create(null),frame:0,status:"playing",entities:g.levels[level].entities.map(e=>({...e,vx:0,vy:0,ground:false,dead:false,dir:1,life:e.hp??2,angle:0,checkpoint:0,laps:0,fireAt:0})),contacts:new Set(),keys:{},inventory:{...inventory},wallet:{...wallet},boostUntil:0,shieldUntil:0,damageAt:0,shots:[],fireAt:0,aimX:1,aimY:0};}
const center=e=>({x:e.x+e.w/2,y:e.y+e.h/2});
function vector(x,y){const l=Math.hypot(x,y);return l>0?{x:x/l,y:y/l}:{x:0,y:0};}
function near(e,p,r){const c=center(e);return Math.hypot(c.x-p.x,c.y-p.y)<=r;}
function raceRank(s){const cars=s.entities.filter(e=>!e.dead&&["vehicle","racer"].includes(e.motion));const progress=e=>{const pts=s.g.race.checkpoints,q=pts[e.checkpoint],prev=pts[(e.checkpoint+pts.length-1)%pts.length],a=center(e),dx=q.x-prev.x,dy=q.y-prev.y;return e.laps*pts.length+e.checkpoint+clamp(((a.x-prev.x)*dx+(a.y-prev.y)*dy)/(dx*dx+dy*dy),0,.999);};return cars.sort((a,b)=>progress(b)-progress(a)).findIndex(e=>e.motion==="vehicle")+1;}
function bumpCars(s){const cars=s.entities.filter(e=>!e.dead&&["vehicle","racer"].includes(e.motion));for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j],ac=center(a),bc=center(b),dx=bc.x-ac.x,dy=bc.y-ac.y,dist=Math.hypot(dx,dy),r=(Math.min(a.w,a.h)+Math.min(b.w,b.h))*.43;if(dist>=r)continue;const nx=dist?dx/dist:1,ny=dist?dy/dist:0,push=(r-dist)/2;a.x=clamp(a.x-nx*push,0,s.g.width-a.w);a.y=clamp(a.y-ny*push,0,s.g.height-a.h);b.x=clamp(b.x+nx*push,0,s.g.width-b.w);b.y=clamp(b.y+ny*push,0,s.g.height-b.h);const rel=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(rel>0){a.vx-=nx*rel*.65;a.vy-=ny*rel*.65;b.vx+=nx*rel*.65;b.vy+=ny*rel*.65;}s.bumpFrame=s.frame;}}
function routeVector(s,e,p,solids){const a=center(e),b=center(p),direct=vector(b.x-a.x,b.y-a.y);if((!s.g.presentation&&!s.g.maze)||!solids.length)return direct;
 const size=32,cols=Math.ceil(s.g.width/size),rows=Math.ceil(s.g.height/size),cell=(x,y)=>clamp(Math.floor(y/size),0,rows-1)*cols+clamp(Math.floor(x/size),0,cols-1),start=cell(a.x,a.y),goal=cell(b.x,b.y);
 if(!e.route||s.frame-e.routeAt>=18||e.routeGoal!==goal){e.routeAt=s.frame;e.routeGoal=goal;const blocked=new Uint8Array(cols*rows),margin=Math.max(e.w,e.h)/2;for(let i=0;i<blocked.length;i++){const x=(i%cols+.5)*size,y=(Math.floor(i/cols)+.5)*size;blocked[i]=solids.some(w=>w!==e&&x>w.x-margin&&x<w.x+w.w+margin&&y>w.y-margin&&y<w.y+w.h+margin)?1:0;}const parent=new Int32Array(blocked.length).fill(-1),queue=[start];parent[start]=start;for(let k=0;k<queue.length&&parent[goal]===-1;k++){const n=queue[k],x=n%cols,y=Math.floor(n/cols);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=x+dx,v=y+dy,m=v*cols+u;if(u<0||u>=cols||v<0||v>=rows||blocked[m]||parent[m]!==-1)continue;parent[m]=n;queue.push(m);}}e.route=[];if(parent[goal]!==-1){for(let n=goal;n!==start;n=parent[n])e.route.unshift(n);}}
 while(e.route.length){const n=e.route[0],x=(n%cols+.5)*size,y=(Math.floor(n/cols)+.5)*size;if(Math.hypot(x-a.x,y-a.y)<10){e.route.shift();continue;}return vector(x-a.x,y-a.y);}return direct;}
function clearShot(a,b,solids){const dx=b.x-a.x,dy=b.y-a.y;for(const w of solids){let lo=0,hi=1;for(const [v,d,min,max] of [[a.x,dx,w.x,w.x+w.w],[a.y,dy,w.y,w.y+w.h]]){if(Math.abs(d)<1e-9){if(v<min||v>max){lo=2;break;}}else{const t=(min-v)/d,u=(max-v)/d;lo=Math.max(lo,Math.min(t,u));hi=Math.min(hi,Math.max(t,u));}}if(lo<=hi&&hi>=0&&lo<=1)return false;}return true;}
function damage(s,n){if(s.frame<s.shieldUntil||s.frame<s.damageAt)return;s.health=Math.max(0,s.health-n);s.damageAt=s.frame+45;if(!s.health)s.status="lost";}
function shoot(s,from,dx,dy,enemy){if(s.shots.length>=64)return;const v=vector(dx,dy);if(!v.x&&!v.y)return;const p=center(from),speed=s.g.combat.speed;s.shots.push({x:p.x,y:p.y,vx:v.x*speed,vy:v.y*speed,life:120,enemy,owner:from.id});}
function extras(s,keys,solids){
 const p=playerOf(s);if(!p){s.status="lost";return;}
 if(s.g.economy){for(const e of s.entities){if(e.dead||e.tag!=="coin"||e.solid||!overlap(p,e))continue;e.dead=true;s.wallet.coins=Math.min(9999,s.wallet.coins+s.g.economy.gain);s.score=clamp(s.score+1,-1e6,1e6);}if(keys.shop&&!s.keys.shop&&s.wallet.coins>=s.g.economy.price&&s.wallet.upgrades<5){s.wallet.coins-=s.g.economy.price;s.wallet.upgrades++;}}
 for(const e of s.entities){if(e.dead||!e.item||!overlap(p,e))continue;s.inventory[e.item.kind]=Math.min(99,s.inventory[e.item.kind]+e.item.amount);e.dead=true;}
 if(keys.use&&!s.keys.use){const type=["heal","shield","boost"].includes(keys.itemKind)&&s.inventory[keys.itemKind]>0?keys.itemKind:["heal","shield","boost"].find(k=>s.inventory[k]>0);if(type){s.inventory[type]--;if(type==="heal")s.health=Math.min(100,s.health+1);if(type==="shield")s.shieldUntil=s.frame+300;if(type==="boost")s.boostUntil=s.frame+180;}}
 if(s.g.race){if(s.g.race.handling==="arcade")bumpCars(s);for(const e of s.entities){if(e.dead||!["vehicle","racer"].includes(e.motion))continue;const points=s.g.race.checkpoints;if(near(e,points[e.checkpoint],s.g.race.radius)){e.checkpoint++;if(e.checkpoint===points.length){e.checkpoint=0;e.laps++;if(e.laps>=s.g.race.laps){s.status=e.motion==="vehicle"?"won":"lost";return;}}}}}
 if(s.g.maze){
 for(const e of s.entities){if(e.dead||!overlap(p,e))continue;if(e.tag==="pellet"||e.tag==="power"){e.dead=true;s.score+=e.tag==="power"?50:10;if(e.tag==="power")s.powerUntil=s.frame+s.g.maze.powerFrames;}}
 for(const e of s.entities){if(e.dead||e.motion!=="chase"||!overlap(p,e))continue;if(s.frame<(s.powerUntil||0)){e.dead=true;s.score+=100;}else if(s.frame>=s.damageAt){damage(s,1);s.damageAt=s.frame+180;const spawn=s.g.levels[s.level].entities.find(x=>x.id===e.id);Object.assign(e,{x:spawn.x,y:spawn.y,route:null});}}
 if(s.status==="playing"&&!s.entities.some(e=>!e.dead&&e.tag==="pellet"))s.status=s.level===s.g.levels.length-1?"won":"next";
 return;
 }
 if(!s.g.combat)return;const cfg=s.g.combat;
 const enemies=s.entities.filter(e=>!e.dead&&(["chase","shooter"].includes(e.motion)||s.g.race&&e.motion==="racer"));
 if(keys.action&&s.frame>=s.fireAt){let dx=s.aimX,dy=s.aimY;if(cfg.assist===true&&!s.g.race){const a=center(p),target=enemies.filter(e=>clearShot(a,center(e),solids)).sort((u,v)=>Math.hypot(u.x-p.x,u.y-p.y)-Math.hypot(v.x-p.x,v.y-p.y))[0];if(target){const b=center(target);dx=b.x-a.x;dy=b.y-a.y;}}shoot(s,p,dx,dy,false);s.fireAt=s.frame+cfg.cooldown;}
 for(const e of enemies){if(e.motion!=="racer"&&overlap(p,e))damage(s,cfg.enemyDamage);if(e.motion==="shooter"&&s.frame>=e.fireAt){const a=center(e),b=center(p);if(Math.hypot(b.x-a.x,b.y-a.y)<320&&clearShot(a,b,solids)){shoot(s,e,b.x-a.x,b.y-a.y,true);e.fireAt=s.frame+Math.max(60,cfg.cooldown*3);}}}
 for(const shot of s.shots){shot.x+=shot.vx/60;shot.y+=shot.vy/60;shot.life--;if(shot.x<0||shot.y<0||shot.x>s.g.width||shot.y>s.g.height){shot.life=0;continue;}const hit=e=>shot.x>=e.x-3&&shot.x<=e.x+e.w+3&&shot.y>=e.y-3&&shot.y<=e.y+e.h+3;
 if(solids.some(e=>!e.dead&&e.id!==shot.owner&&hit(e))){shot.life=0;continue;}if(shot.enemy){if(hit(p)){damage(s,cfg.enemyDamage);shot.life=0;}}else{const target=enemies.find(e=>!e.dead&&hit(e));if(target){if(target.motion==="racer"){target.slowUntil=s.frame+120;s.score=clamp(s.score+5,-1e6,1e6);}else{target.life-=cfg.damage;if(target.life<=0){target.dead=true;s.score=clamp(s.score+10,-1e6,1e6);}}shot.life=0;}}}
 s.shots=s.shots.filter(x=>x.life>0);
}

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
 if(s.status==="next")return load(s.g,s.level+1,s.score,s.g.presentation?.recoverOnStage?Math.max(3,s.health):s.health,s.inventory,s.wallet);
 if(s.status!=="playing")return s;
 s.frame++;const p=plan(s.g);
 for(const r of p.timed){if(r.event==="start"&&s.frame===1||r.event==="tick"&&s.frame%r.every===0||r.event==="key"&&keys[r.key]&&!s.keys[r.key])apply(s,r);}
 if(s.status!=="playing")return s;
 const dt=1/60, solids=s.entities.filter(e=>e.solid&&!e.dead),player=p.extras?playerOf(s):null;
 for(const e of s.entities){
  if(e.dead||e.motion==="static")continue;
  if(e.motion==="vehicle"||e.motion==="racer"){
   let v;if(e.motion==="vehicle")v=vector(Number(!!keys.right)-Number(!!keys.left),Number(!!keys.down)-Number(!!keys.up));else{const target=s.g.race.checkpoints[e.checkpoint],c=center(e);v=vector(target.x-c.x,target.y-c.y);if(s.g.race.handling==="arcade"){const player=playerOf(s);if(player&&Math.hypot(player.x-e.x,player.y-e.y)<65){const away=vector(e.x-player.x,e.y-player.y);v=vector(v.x+away.x*.22,v.y+away.y*.22);}}}
   const pts=s.g.race.checkpoints,c=center(e);let road=Infinity;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],dx=b.x-a.x,dy=b.y-a.y,u=clamp(((c.x-a.x)*dx+(c.y-a.y)*dy)/(dx*dx+dy*dy),0,1);road=Math.min(road,Math.hypot(c.x-a.x-u*dx,c.y-a.y-u*dy));}const speed=e.speed*(e===player?1+.08*s.wallet.upgrades:1)*(e.slowUntil>s.frame?.55:1)*(e===player&&s.frame<s.boostUntil?1.5:1)*(road>s.g.race.radius?.48:1),blend=s.g.race.handling==="arcade"?(e===player&&keys.action?.035:.085):.11;e.drifting=s.g.race.handling==="arcade"&&e===player&&!!keys.action;e.vx+=(v.x*speed-e.vx)*blend;e.vy+=(v.y*speed-e.vy)*blend;if(Math.hypot(e.vx,e.vy)>1)e.angle=Math.atan2(e.vy,e.vx)+Math.PI/2;if(e===player&&(v.x||v.y)){s.aimX=v.x;s.aimY=v.y;}
  }else if(e.motion==="chase"||e.motion==="shooter"){if(!player)continue;const a=center(e),b=center(player),v=s.g.maze&&s.frame<(s.powerUntil||0)?vector(a.x-b.x,a.y-b.y):routeVector(s,e,player,solids),stop=e.motion==="shooter"&&Math.hypot(b.x-a.x,b.y-a.y)<180&&clearShot(a,b,solids);e.vx=stop?0:v.x*e.speed;e.vy=stop?0:v.y*e.speed;}
  else if(e.motion==="topdown"||e.motion==="platform"){
   e.vx=(Number(!!keys.right)-Number(!!keys.left))*e.speed*(1+.08*s.wallet.upgrades)*(e.motion==="platform"&&s.frame<s.boostUntil?1.5:1);
   if(p.extras&&e.motion==="platform"&&e.vx!==0){s.aimX=Math.sign(e.vx);s.aimY=0;}if(e.motion==="topdown"){e.vy=(Number(!!keys.down)-Number(!!keys.up))*e.speed*(1+.08*s.wallet.upgrades);if(p.extras){const v=vector(e.vx,e.vy);if(v.x||v.y){s.aimX=v.x;s.aimY=v.y;}}if(s.frame<s.boostUntil){e.vx*=1.5;e.vy*=1.5;}}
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
 const contacts=new Set();if(p.contact.length){const byTag=new Map();for(const e of s.entities){if(e.dead)continue;if(!byTag.has(e.tag))byTag.set(e.tag,[]);byTag.get(e.tag).push(e);}
 for(const [ri,r] of p.contact){
  const aa=byTag.get(r.a)||[],bb=byTag.get(r.b)||[];
  for(const a of aa)for(const b of bb){if(a===b||a.dead||b.dead||!overlap(a,b))continue;const k=ri+":"+a.id+":"+b.id;contacts.add(k);if(!s.contacts.has(k))apply(s,r,a,b);}
 }
 }s.contacts=contacts;if(s.status==="playing"&&p.extras)extras(s,keys,solids);if(s.status==="playing"&&s.g.combat&&!s.clearFired&&s.entities.some(e=>["chase","shooter"].includes(e.motion))&&!s.entities.some(e=>!e.dead&&["chase","shooter"].includes(e.motion))){s.clearFired=true;for(const r of p.clear)apply(s,r);}s.keys={...keys};return s;
}
let artSrc="",artImage=null,bgCache=null,bgKey="";
function spriteType(e){if(e.sprite&&e.sprite!=="auto")return e.sprite;const t=e.tag.toLowerCase();if(["vehicle","racer"].includes(e.motion))return "car";if(e.item)return "potion";if(e.motion==="shooter")return "turret";if(e.motion==="platform")return "knight";if(e.motion==="topdown")return "robot";if(e.solid)return "wall";if(/portal|exit|door|gate/.test(t))return "portal";if(/key/.test(t))return "key";if(/star/.test(t))return "star";if(/coin|gem|collect|item|treasure/.test(t))return "gem";if(/enemy|guard|hazard|drone|monster/.test(t)||e.motion==="patrol")return "slime";return "crate";}
function round(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(r,w/2,h/2));ctx.fill();}
function poly(ctx,pts){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
function ellipse(ctx,x,y,rx,ry){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
function drawSpriteRaw(ctx,e,frame){
 const type=spriteType(e),walk=Math.abs(e.vx||0)+Math.abs(e.vy||0)>0,phase=frame/7;
 ctx.save();ctx.translate(e.x,e.y);ctx.scale(e.w/40,e.h/40);
 ctx.fillStyle="#0005";ellipse(ctx,20,37,16,3);ctx.fillStyle=e.color;
 if(type==="wall"){const grad=ctx.createLinearGradient(0,0,0,40);grad.addColorStop(0,e.color);grad.addColorStop(1,"#253148");ctx.fillStyle=grad;round(ctx,0,0,40,40,2);ctx.fillStyle="#ffffff30";ctx.fillRect(0,0,40,5);ctx.fillStyle="#0004";ctx.fillRect(0,33,40,7);ctx.strokeStyle="#0003";ctx.lineWidth=1;for(let y=12;y<40;y+=12){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(40,y);ctx.stroke();}for(const x of [10,30]){ctx.beginPath();ctx.moveTo(x,12);ctx.lineTo(x,24);ctx.stroke();}}
 else if(type==="robot"||type==="knight"){const bob=walk?Math.sin(phase)*1.5:0;ctx.translate(0,bob);const swing=walk?Math.sin(phase)*2:0;ctx.fillStyle="#23334c";round(ctx,9,29+swing,9,10,2);round(ctx,22,29-swing,9,10,2);ctx.fillStyle=e.color;round(ctx,7,14,26,18,5);ctx.fillStyle="#ffffff65";round(ctx,10,16,20,3,1);ctx.fillStyle=e.color;round(ctx,4,0,32,19,5);ctx.fillStyle="#172231";round(ctx,8,6,24,10,3);ctx.fillStyle="#d9ffed";round(ctx,12,8,5,5,1);round(ctx,23,8,5,5,1);if(type==="knight"){ctx.fillStyle="#ecedf7";poly(ctx,[[4,7],[20,0],[36,7],[32,4],[8,4]]);ctx.fillStyle="#ffffffb0";round(ctx,31,18,5,18,1);}}
 else if(type==="muncher"){ctx.translate(20,20);ctx.rotate(Math.atan2(e.vy||0,e.vx||.001));const mouth=.14+.48*Math.abs(Math.sin(frame/4));ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,19,mouth,Math.PI*2-mouth);ctx.closePath();ctx.fill();ctx.fillStyle="#152132";ellipse(ctx,1,-10,2.8,2.8);}
 else if(type==="ghost"){round(ctx,2,2,36,34,15);ctx.fillRect(2,20,36,13);for(let j=0;j<3;j++)ellipse(ctx,8+j*12,34,6,5);ctx.fillStyle="#fff";ellipse(ctx,13,15,6,7);ellipse(ctx,27,15,6,7);ctx.fillStyle="#26334f";ellipse(ctx,15,16,3,4);ellipse(ctx,29,16,3,4);}
 else if(type==="coin"){ctx.fillStyle="#9f6c23";ellipse(ctx,20,21,15,17);ctx.fillStyle="#f6c85b";ellipse(ctx,20,18,13,15);ctx.strokeStyle="#fff0a6";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(20,18,9,11,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle="#9f6c23";ctx.fillRect(18,10,4,16);}
 else if(type==="pellet"){ellipse(ctx,20,20,15,15);ctx.fillStyle="#ffffff66";ellipse(ctx,15,15,5,5);}
 else if(type==="car"){ctx.translate(20,20);ctx.rotate(e.angle||0);ctx.fillStyle="#10141d";for(const x of [-19,11])for(const y of [-14,7])round(ctx,x,y,8,13,2);ctx.fillStyle=e.color;round(ctx,-12,-19,24,38,5);ctx.fillStyle="#253954";round(ctx,-8,-10,16,10,3);ctx.fillStyle="#d6faff";round(ctx,-10,-18,6,4,1);round(ctx,4,-18,6,4,1);ctx.fillStyle="#ed7e62";round(ctx,-10,13,6,4,1);round(ctx,4,13,6,4,1);}
 else if(type==="turret"){ctx.fillStyle=e.color;round(ctx,2,2,36,36,8);ctx.fillStyle="#172536";ellipse(ctx,20,20,11,11);ctx.fillStyle="#bfcfe3";round(ctx,18,0,5,20,2);}
 else if(type==="potion"){ctx.fillStyle="#dce8fa";round(ctx,13,2,14,9,2);ctx.fillStyle=e.color;round(ctx,7,10,26,27,7);ctx.fillStyle="#fff8";round(ctx,10,14,5,10,2);ctx.fillStyle="#fff";ctx.fillRect(18,17,4,13);ctx.fillRect(13,22,14,4);}
 else if(type==="ship"){ctx.fillStyle="#ffbd76";poly(ctx,[[15,27],[25,27],[20,39+Math.sin(phase)*2]]);ctx.fillStyle=e.color;poly(ctx,[[20,0],[38,33],[20,28],[2,33]]);ctx.fillStyle="#182b4d";ellipse(ctx,20,17,5,9);ctx.fillStyle="#d8f8ff";ellipse(ctx,19,14,2,4);}
 else if(type==="slime"){ctx.translate(0,Math.sin(phase)*1.2);ctx.fillStyle=e.color;round(ctx,1,6,38,30,12);ctx.fillStyle="#ffffff50";round(ctx,7,8,26,4,2);ctx.fillStyle="#20263c";ellipse(ctx,12,20,4,5);ellipse(ctx,28,20,4,5);ctx.fillStyle="#fff";ellipse(ctx,13,18,1.5,2);ellipse(ctx,29,18,1.5,2);ctx.fillStyle="#20263c";round(ctx,15,28,10,3,1);}
 else if(type==="portal"){ctx.strokeStyle=e.color;ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(20,20,15,18,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle="#a58aff35";ellipse(ctx,20,20,12,15);ctx.strokeStyle="#ffffff80";ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(20,20,9+2*Math.sin(phase),14,0,0,Math.PI*2);ctx.stroke();}
 else if(type==="key"){ctx.translate(0,Math.sin(phase)*2);ctx.strokeStyle=e.color;ctx.lineWidth=7;ctx.beginPath();ctx.arc(13,13,8,0,Math.PI*2);ctx.stroke();ctx.fillStyle=e.color;ctx.save();ctx.translate(18,18);ctx.rotate(-Math.PI/4);round(ctx,-2,-1,7,23,2);ctx.fillRect(4,12,7,5);ctx.fillRect(4,19,5,4);ctx.restore();}
 else if(type==="star"){ctx.translate(20,20+Math.sin(phase)*2);ctx.fillStyle=e.color;const pts=[];for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?9:19;pts.push([Math.cos(a)*r,Math.sin(a)*r]);}poly(ctx,pts);ctx.fillStyle="#ffffff9a";ellipse(ctx,-4,-4,3,3);}
 else if(type==="gem"||type==="orb"){ctx.translate(0,Math.sin(phase)*2);if(type==="orb"){ellipse(ctx,20,20,17,17);ctx.fillStyle="#ffffff70";ellipse(ctx,14,13,6,4);}else{poly(ctx,[[20,1],[38,15],[20,38],[2,15]]);ctx.fillStyle="#ffffff60";poly(ctx,[[20,1],[20,15],[2,15]]);ctx.fillStyle="#0004";poly(ctx,[[20,15],[38,15],[20,38]]);}}
 else{round(ctx,1,1,38,38,4);ctx.fillStyle="#0003";ctx.fillRect(5,5,30,30);ctx.strokeStyle="#ffffff40";ctx.lineWidth=3;ctx.strokeRect(6,6,28,28);ctx.beginPath();ctx.moveTo(6,6);ctx.lineTo(34,34);ctx.moveTo(34,6);ctx.lineTo(6,34);ctx.stroke();}
 ctx.restore();
}
const spriteCache=new Map();
function drawSprite(ctx,e,frame){const type=spriteType(e);if(!["wall","crate","pellet","coin","potion","ghost","turret"].includes(type)){drawSpriteRaw(ctx,e,frame);return;}const w=Math.min(128,Math.ceil(e.w)),h=Math.min(128,Math.ceil(e.h)),key=type+":"+e.color+":"+w+":"+h;let c=spriteCache.get(key);if(!c){c=cachedCanvas(ctx,w,h);drawSpriteRaw(c.getContext("2d"),{...e,x:0,y:0,w,h},0);if(spriteCache.size>=128)spriteCache.delete(spriteCache.keys().next().value);spriteCache.set(key,c);}ctx.drawImage(c,e.x,e.y,e.w,e.h);}
let sceneryCache=null,sceneryKey="",trackCache=null,trackKey="";
function cachedCanvas(ctx,w,h){const c=typeof OffscreenCanvas!=="undefined"?new OffscreenCanvas(Math.ceil(w),Math.ceil(h)):ctx.canvas.ownerDocument.createElement("canvas");c.width=Math.ceil(w);c.height=Math.ceil(h);return c;}
function scenery(ctx,g){const p=g.presentation;if(!p)return;const key=JSON.stringify([p,g.width,g.height,g.background]);if(key!==sceneryKey||!sceneryCache){const c=cachedCanvas(ctx,g.width,g.height),x=c.getContext("2d");let seed=p.seed;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};for(let i=0;i<150;i++){const a=rnd()*g.width,b=rnd()*g.height,r=4+rnd()*13;x.fillStyle="#ffffff12";ellipse(x,a,b,r,r*.65);if(i%3===0){if(p.theme==="forest"){x.fillStyle="#091e1960";ellipse(x,a+5,b+7,r,r*.7);x.fillStyle="#386d50";ellipse(x,a,b,r,r);x.fillStyle="#81ac6350";ellipse(x,a-r*.25,b-r*.3,r*.6,r*.5);}else if(p.theme==="space"){x.fillStyle="#cde9ff80";ellipse(x,a,b,1+r*.09,1+r*.09);}else if(p.theme==="desert"){x.fillStyle="#f6bc7135";ellipse(x,a,b,r*1.5,r*.3);}else if(p.theme==="ice"){x.fillStyle="#d5f5ff55";poly(x,[[a,b-r],[a+r*.6,b],[a,b+r],[a-r*.5,b]]);}else{x.strokeStyle="#ffffff17";x.strokeRect(a,b,r*1.3,r*.7);}}}sceneryCache=c;sceneryKey=key;}ctx.drawImage(sceneryCache,0,0,g.width,g.height);}
function roadLayer(ctx,g){const key=JSON.stringify([g.width,g.height,g.race]);if(key===trackKey&&trackCache)return trackCache;const c=cachedCanvas(ctx,g.width,g.height),x=c.getContext("2d"),pts=g.race.checkpoints;const path=()=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y));x.closePath();};x.lineJoin="round";x.lineCap="round";path();x.strokeStyle="#0a141c66";x.lineWidth=g.race.radius*2+24;x.stroke();path();x.strokeStyle="#e0d8c1";x.lineWidth=g.race.radius*2+10;x.stroke();path();x.strokeStyle="#46515e";x.lineWidth=g.race.radius*2;x.stroke();path();x.strokeStyle="#303b49";x.lineWidth=g.race.radius*2-9;x.stroke();path();x.setLineDash([10,14]);x.lineWidth=2;x.strokeStyle="#e4e9f280";x.stroke();x.setLineDash([]);const a=pts[0],b=pts[1],angle=Math.atan2(b.y-a.y,b.x-a.x);x.save();x.translate(a.x,a.y);x.rotate(angle);for(let i=0;i<2;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?"#222c36":"#f1f3f0";x.fillRect(i*6-6,-g.race.radius+j*g.race.radius/4,6,g.race.radius/4);}x.restore();trackCache=c;trackKey=key;return c;}
function render(ctx,s,selected=null){const g=s.g,frame=s.frame||0,player=playerOf(s),zoom=frame&&s.cameraZoom&&player?1.35:1;ctx.save();if(zoom>1){const c=center(player);ctx.scale(zoom,zoom);ctx.translate(-clamp(c.x-g.width/zoom/2,0,g.width-g.width/zoom),-clamp(c.y-g.height/zoom/2,0,g.height-g.height/zoom));}ctx.fillStyle=g.background;ctx.fillRect(0,0,g.width,g.height);
 if(g.art&&typeof Image!=="undefined"){if(artSrc!==g.art){artSrc=g.art;artImage=new Image();artImage.src=g.art;}if(artImage.complete&&artImage.naturalWidth){ctx.save();ctx.globalAlpha=.6;ctx.drawImage(artImage,0,0,g.width,g.height);ctx.restore();}}
 else{const key=[g.width,g.height,g.background,g.gravity].join(":");if(bgKey!==key||!bgCache){const cache=typeof OffscreenCanvas!=="undefined"?new OffscreenCanvas(Math.ceil(g.width),Math.ceil(g.height)):ctx.canvas.ownerDocument.createElement("canvas");cache.width=Math.ceil(g.width);cache.height=Math.ceil(g.height);const target=cache.getContext("2d");target.fillStyle=g.background;target.fillRect(0,0,g.width,g.height);const grad=target.createLinearGradient(0,0,0,g.height);grad.addColorStop(0,"#ffffff10");grad.addColorStop(1,"#0006");target.fillStyle=grad;target.fillRect(0,0,g.width,g.height);
  if(g.gravity>0){target.fillStyle="#ffffff12";for(let i=0;i<5;i++){const x=i*g.width/4;poly(target,[[x-150,g.height],[x+20,g.height*.37],[x+180,g.height]]);}target.fillStyle="#f4e6bf36";ellipse(target,g.width*.8,g.height*.2,25,25);target.fillStyle="#b5dece20";for(let i=0;i<8;i++){const x=(i*127+30)%g.width;poly(target,[[x-24,g.height],[x,g.height-64-(i%3)*20],[x+24,g.height]]);}}
  else{target.strokeStyle="#ffffff0c";target.lineWidth=1;for(let x=0;x<g.width;x+=32){target.beginPath();target.moveTo(x,0);target.lineTo(x,g.height);target.stroke();}for(let y=0;y<g.height;y+=32){target.beginPath();target.moveTo(0,y);target.lineTo(g.width,y);target.stroke();}target.fillStyle="#ffffff22";for(let i=0;i<22;i++)ellipse(target,(i*137+41)%g.width,(i*97+31)%g.height,1.3,1.3);}bgCache=cache;bgKey=key;}ctx.drawImage(bgCache,0,0,g.width,g.height);}
 if(!g.art)scenery(ctx,g);
 if(g.race){ctx.drawImage(roadLayer(ctx,g),0,0,g.width,g.height);const pts=g.race.checkpoints,active=player?.checkpoint??0;ctx.save();pts.forEach((p,i)=>{ctx.fillStyle=i===active?"#c7fa8755":"#e5e9f316";ellipse(ctx,p.x,p.y,g.race.radius*.7,g.race.radius*.7);ctx.fillStyle=i===active?"#e9ffb5":"#cad2da";ctx.font="bold 13px sans-serif";ctx.textAlign="center";ctx.fillText(String(i+1),p.x,p.y+4);});ctx.restore();}
 if(frame&&g.presentation){for(const e of s.entities){if(e.dead||!["vehicle","racer"].includes(e.motion)||Math.hypot(e.vx,e.vy)<15)continue;const a=center(e);for(let i=1;i<=5;i++){ctx.fillStyle=e.drifting?"#e7d5c855":s.boostUntil>frame&&e===player?"#a5f9ff88":"#202a3444";ellipse(ctx,a.x-e.vx*i*.022,a.y-e.vy*i*.022,6-i*.6,4-i*.4);}}}
 for(const shot of s.shots||[]){ctx.fillStyle=shot.enemy?"#ff8192":"#d0fa87";ellipse(ctx,shot.x,shot.y,3,3);}
 for(const e of s.entities){if(e.dead)continue;if(g.presentation&&!e.solid&&e.w>=16){ctx.fillStyle="#00000035";ellipse(ctx,e.x+e.w/2+3,e.y+e.h*.85+4,e.w*.48,e.h*.18);}drawSprite(ctx,s.g.maze&&e.motion==="chase"&&s.powerUntil>frame?{...e,color:"#607dff"}:e,frame);if(s.g.combat&&["chase","shooter"].includes(e.motion)&&e.life!==undefined){ctx.fillStyle="#111721";ctx.fillRect(e.x,e.y-6,e.w,3);ctx.fillStyle="#f68c8e";ctx.fillRect(e.x,e.y-6,e.w*Math.max(0,e.life/(e.hp??2)),3);}if(s.shieldUntil>s.frame&&["topdown","platform","vehicle"].includes(e.motion)){ctx.strokeStyle="#8bc9ff";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(e.x+e.w/2,e.y+e.h/2,e.w*.7,e.h*.7,0,0,Math.PI*2);ctx.stroke();}if(e.id===selected){ctx.strokeStyle="#d0fa87";ctx.lineWidth=2;ctx.setLineDash([5,3]);ctx.strokeRect(e.x-3,e.y-3,e.w+6,e.h+6);ctx.setLineDash([]);ctx.font="11px sans-serif";ctx.fillStyle="#fff";ctx.fillText(e.tag,e.x,Math.max(12,e.y-5));}}
 if(g.presentation&&frame&&player&&s.score>0){const n=Math.min(10,s.score),c=center(player);for(let j=0;j<n;j++){const angle=j*2.399963+frame*.025,r=18+(frame+j*13)%28;ctx.fillStyle="#d8ff9d28";ellipse(ctx,c.x+Math.cos(angle)*r,c.y+Math.sin(angle)*r,2,2);}}
 ctx.restore();
 if(frame&&zoom>1&&g.race){const w=112,h=72,x=g.width-w-12,y=12;ctx.fillStyle="#111721dd";ctx.fillRect(x,y,w,h);ctx.save();ctx.translate(x,y);ctx.scale(w/g.width,h/g.height);ctx.beginPath();g.race.checkpoints.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.strokeStyle="#aab8ca";ctx.lineWidth=20;ctx.stroke();for(const e of s.entities){if(e.dead||!["vehicle","racer"].includes(e.motion))continue;ctx.fillStyle=e.color;ellipse(ctx,e.x+e.w/2,e.y+e.h/2,16,16);}ctx.restore();}
}
function simulate(g,frames,input){let s=create(g);for(let i=0;i<frames&&["playing","next"].includes(s.status);i++)s=step(s,input(i));return s;}
function encode(g){const bytes=new TextEncoder().encode(JSON.stringify(validate(g)));let b="";for(const x of bytes)b+=String.fromCharCode(x);return btoa(b).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
function decode(v){if(typeof v!=="string"||v.length>LIMIT.bytes*2||!/^[A-Za-z0-9_-]+$/.test(v))fail("Invalid share");const b=atob(v.replace(/-/g,"+").replace(/_/g,"/"));return parse(new TextDecoder("utf-8",{fatal:true}).decode(Uint8Array.from(b,c=>c.charCodeAt(0))));}
root.PolliEngine={validate,parse,create,step,render,simulate,encode,decode,clone,LIMIT,sprites,raceRank,clearShot,routeVector};
if(typeof module!=="undefined")module.exports=root.PolliEngine;
})(globalThis);
