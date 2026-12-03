/* Shared deterministic 2D player helpers for the studio and exported game. */
(function(root){"use strict";
const keymap=Object.freeze({ArrowLeft:"left",a:"left",ArrowRight:"right",d:"right",ArrowUp:"up",w:"up",ArrowDown:"down",s:"down"," ":"action",e:"use",q:"shop"});
const countdown=g=>g.presentation&&g.race?180:0;
function summary(s,t=x=>x){const g=s.g,parts=[t("Stage")+" "+(s.level+1),t("Score")+" "+s.score,t("Health")+" "+s.health,t(s.status)];const p=s.entities.find(e=>!e.dead&&e.motion==="vehicle");if(g.race&&p){parts.push(t("Lap")+" "+Math.min(g.race.laps,p.laps+1)+"/"+g.race.laps,t("Checkpoint")+" "+(p.checkpoint+1)+"/"+g.race.checkpoints.length,t("Position")+" "+root.PolliEngine.raceRank(s)+"/"+s.entities.filter(e=>!e.dead&&["vehicle","racer"].includes(e.motion)).length,Math.round(Math.hypot(p.vx,p.vy))+" u/s");}if(g.maze)parts.push(t("Dots left")+" "+s.entities.filter(e=>!e.dead&&e.tag==="pellet").length);if(g.economy)parts.push(t("Coins")+" "+s.wallet.coins,t("Upgrades")+" "+s.wallet.upgrades);return parts.join(" \u00b7 ");}
root.PolliRuntime={keymap,countdown,summary};if(typeof module!=="undefined")module.exports=root.PolliRuntime;
})(globalThis);
