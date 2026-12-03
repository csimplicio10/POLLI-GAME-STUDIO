/* Reproducible simulation CPU benchmark; not browser FPS. */
const {execFileSync}=require("node:child_process"),Module=require("node:module"),{performance}=require("node:perf_hooks"),E=require("./engine.js"),D=require("./demos.js");
const old=new Module("baseline",module);old._compile(execFileSync("git",["show","f8097a91e48283c5d25acc0f3009e49e0236a2a9:engine.js"],{encoding:"utf8"}),"baseline.js");const B=old.exports;
const simple=E.clone(D.vault);simple.rules=[];const dense=E.clone(simple);dense.width=1000;dense.height=800;dense.levels[0].entities=[dense.levels[0].entities[0]];
for(let i=0;i<140;i++)dense.levels[0].entities.push({id:"e"+i,tag:"t"+i%14,x:50+(i%14)*64,y:50+Math.floor(i/14)*64,w:24,h:24,color:"#334455",motion:"static",speed:0,solid:false});
for(let i=0;i<70;i++)dense.rules.push({event:"contact",a:"t"+i%14,b:"t"+(i+1)%14,actions:[{op:"score",value:1}]});
function run(engine,g,n){const s=engine.create(g);let cur=s;const t=performance.now();for(let i=0;i<n;i++)cur=engine.step(cur,{right:i%120<60,left:i%120>=60});return {ms:performance.now()-t,state:cur};}
for(const [name,g,n] of [["simple",simple,6000],["dense",dense,600]]){for(let i=0;i<3;i++){run(B,g,n);run(E,g,n);}const a=[],b=[];for(let i=0;i<7;i++){const order=i%2?[[E,b],[B,a]]:[[B,a],[E,b]];for(const [engine,arr] of order){const r=run(engine,g,n);arr.push(r.ms);if(r.state.frame!==n||r.state.score!==0)throw Error("Unexpected state");}}
 const median=v=>v.sort((x,y)=>x-y)[3];console.log(JSON.stringify({name,frames:n,entities:g.levels[0].entities.length,rules:g.rules.length,v2_ms:median(a),v3_ms:median(b),v2_samples:a,v3_samples:b}));}
