/* Versioned, bounded multilingual creation intent. */
(function(root){"use strict";
const NUM={zero:0,um:1,uma:1,one:1,uno:1,una:1,dois:2,duas:2,two:2,dos:2,tres:3,three:3,quatro:4,four:4,cuatro:4,cinco:5,five:5,seis:6,six:6,sete:7,seven:7,siete:7,oito:8,eight:8,ocho:8,nove:9,nine:9,nueve:9,dez:10,ten:10,diez:10};
const normalize=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function analyze(prompt){let s=normalize(prompt).replace(/\b(?:nao quero|no quiero|i do not want|i don't want|not a)\b[^,;.]*[,;.]\s*/g,"");s=s.replace(/\b(?:sem|without|sin)\s+(?:corridas?|racing|race|carreras?|tiros?|combate|shooting|combat|labirinto|maze|laberinto)\b/g,"");
s=s.replace(new RegExp("\\b("+Object.keys(NUM).join("|")+")\\b(?=\\s+(?:fases?|niveis|nivel|niveles|stages?|levels?|voltas?|vueltas?|laps?|rivais?|rivales?|rivals?|inimigos?|enemies|fantasmas?|ghosts?|segundos?|seconds?))","g"),m=>String(NUM[m]));
const patterns={maze:/\bpac[\s-]*man\b|\blabirintos?\b|\blaberintos?\b|\bmazes?\b/,race:/\bkart\b|\bcorridas?\b|\bracing\b|\brace\b|\bcarreras?\b/,platform:/\bplataformas?\b|\bplatform(?:er|s)?\b|\bpular\b|\bjump\b|\bmario\b(?!\s*kart)/,combat:/\btiros?\b|\bcombate?\b|\bshoot(?:er|ing)?\b|\bbatalha\b|\bbatalla\b/,survival:/\bsobrevivencia\b|\bsurvival\b|\bsurvive\b|\bsobrevivir\b/,adventure:/\baventura\b|\badventure\b/};
let kinds=Object.keys(patterns).filter(k=>patterns[k].test(s));if(kinds.length>1)kinds=kinds.filter(k=>k!=="adventure");
const unsupported=/\b(futebol|football|soccer|xadrez|chess|ajedrez|basquete|basketball|poker|3d|tridimensional)\b/.test(s);
const features=[];if(/\b(moedas?|coins?|monedas?|economia|economy|loja|shop|tienda)\b/.test(s))features.push("economy");if(kinds.length===2&&kinds.includes("race")&&kinds.includes("combat")){kinds=["race"];features.push("raceWeapons");}
if(kinds.includes("maze")&&/\b(chave|key|llave)\b.*\b(portal|exit|saida|salida)\b/.test(s)&&!/\bpac[\s-]*man\b/.test(s)){kinds=["adventure"];features.push("mazeAdventure");}
const r={kind:kinds.length===1?kinds[0]:null,ambiguous:kinds.length>1,unsupported,features,version:1};
const count=(re,key)=>{const m=s.match(re);if(m)r[key]=Number(m[1]);};count(/(\d+)\s*(?:fases?|nive(?:l|is|les)|stages?|levels?)\b/,"stages");count(/(\d+)\s*(?:voltas?|vueltas?|laps?)\b/,"laps");count(/(\d+)\s*(?:rivais?|rivales?|rivals?|inimigos?|enemies|fantasmas?|ghosts?)\b/,"enemies");count(/(\d+)\s*(?:segundos?|seconds?)\b/,"seconds");if(r.stages===undefined&&r.kind==="maze"&&/\b(fases|stages|levels|niveis|niveles)\b/.test(s))r.stages=3;
return r;}
root.PolliIntent={analyze,normalize};if(typeof module!=="undefined")module.exports=root.PolliIntent;
})(globalThis);
