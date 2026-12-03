/* Document boundary and bounded draft/revision utilities. */
(function(root){"use strict";
const VERSION=2,KEY="polli-draft-v2";
const clone=o=>JSON.parse(JSON.stringify(o));
function envelope(game){return {format:"polli-project",version:VERSION,game:root.PolliEngine.validate(game)};}
function unpack(value){if(value?.format==="polli-project"){if(value.version!==VERSION)throw Error("Unsupported project version");return root.PolliEngine.validate(value.game);}return root.PolliEngine.validate(value);}
function parse(raw){if(typeof raw!=="string"||raw.length>root.PolliEngine.LIMIT.bytes+256)throw Error("Project too large");return unpack(JSON.parse(raw));}
function draft(storage,game,id){storage.setItem(KEY,JSON.stringify({id:id||null,saved:Date.now(),project:envelope(game)}));}
function recover(storage){const raw=storage.getItem(KEY);if(!raw)return null;const d=JSON.parse(raw);return {game:unpack(d.project),saved:d.saved};}
function replaceHistory(history,future){history.length=0;future.length=0;}
root.PolliProject={envelope,unpack,parse,draft,recover,replaceHistory,VERSION};if(typeof module!=="undefined")module.exports=root.PolliProject;
})(globalThis);
