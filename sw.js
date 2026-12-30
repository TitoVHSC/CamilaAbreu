/* Guarda os arquivos do sistema no aparelho para abrir na hora. Os dados da clínica NÃO passam por aqui.
   A versão é gerada a cada atualização (mkdeploy.py); quando muda, o aparelho baixa tudo de novo em segundo plano. */
var V="ecc7463b6fa4",C="abreu-"+V,X="abreu-libs",ARQ=["/", "/adapter.js", "/equipe.js", "/ui.js", "/crm.js", "/orto.js", "/vender.js", "/festa.js", "/tutorial.js", "/ui.css", "/instalar.js", "/config.js", "/app.webmanifest", "/logo-pdf.js", "/vendor/supabase.js", "/vendor/jspdf.js", "/img/camila.webp", "/img/fav.png", "/img/icone-180.png", "/img/icone-192.png", "/img/icone-512.png", "/img/icone-mask.png", "/img/logo.webp"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(ARQ.map(function(u){return new Request(u,{cache:"reload"})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n.indexOf("abreu-")===0&&n!==C&&n!==X}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){var r=e.request;if(r.method!=="GET")return;var u=new URL(r.url);
  if(u.hostname==="cdnjs.cloudflare.com"){e.respondWith(caches.open(X).then(function(c){return c.match(r).then(function(m){return m||fetch(r).then(function(o){if(o.ok||o.type==="opaque")c.put(r,o.clone());return o})})}));return}
  if(u.origin!==location.origin)return;
  var k=r.mode==="navigate"&&(u.pathname==="/"||u.pathname==="/index.html"||u.pathname==="/index")?"/":ARQ.indexOf(u.pathname)>=0?u.pathname:null;if(!k)return;
  e.respondWith(caches.open(C).then(function(c){return c.match(k)}).then(function(m){return m||fetch(r)}))});
