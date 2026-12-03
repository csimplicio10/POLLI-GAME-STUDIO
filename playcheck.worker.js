importScripts("engine.js","intent.js","free.js");self.onmessage=e=>{try{self.postMessage(PolliFree.playcheck(PolliEngine.validate(e.data)));}catch{self.postMessage({status:"not-tested",frames:0});}};
