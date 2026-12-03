const CACHE="polli-shell-v6-10-3",FILES=["/","/index.html","/style.css","/engine.js","/demos.js","/ui.js","/studio.js","/intent.js","/project.js","/free.js","/app.js","/playcheck.worker.js","/runtime.js","/manifest.webmanifest","/icon.svg"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("polli-shell-")&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin||u.search||!FILES.includes(u.pathname))return;e.respondWith(caches.open(CACHE).then(c=>c.match(e.request).then(r=>r||fetch(e.request))));});
