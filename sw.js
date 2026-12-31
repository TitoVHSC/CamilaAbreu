/* Guarda os arquivos do sistema no aparelho para abrir na hora. Os dados da clínica NÃO passam por aqui.
   A versão é gerada a cada atualização (mkdeploy.py); quando muda, o aparelho baixa tudo de novo em segundo plano. */
var V="89327599c619",C="abreu-"+V,X="abreu-libs",ARQ=["/", "/adapter.js", "/equipe.js", "/ui.js", "/crm.js", "/orto.js", "/vender.js", "/festa.js", "/tutorial.js", "/chat.js", "/rotina.js", "/ui.css", "/instalar.js", "/config.js", "/app.webmanifest", "/logo-pdf.js", "/vendor/supabase.js", "/vendor/jspdf.js", "/img/camila.webp", "/img/fav.png", "/img/icone-180.png", "/img/icone-192.png", "/img/icone-512.png", "/img/icone-mask.png", "/img/logo.webp"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(ARQ.map(function(u){return new Request(u,{cache:"reload"})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n.indexOf("abreu-")===0&&n!==C&&n!==X}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}))});
/* mensagem do chat com o sistema fechado ou em segundo plano: mostra só quem enviou */
self.addEventListener("push",function(e){var d={};try{d=e.data.json()}catch(x){}var id=/^[0-9a-f-]{36}$/.test(d.de||"")?d.de:"";
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(l){var ios=/iPhone|iPad|Macintosh/.test(self.navigator.userAgent)&&!/Chrome|CriOS/.test(self.navigator.userAgent);
    if(self.navigator.setAppBadge&&d.n)self.navigator.setAppBadge(d.n).catch(function(){});
    if(!ios&&l.some(function(c){return c.visibilityState==="visible"&&c.focused}))return;
    return self.registration.showNotification(String(d.t||"Abreu Odonto").slice(0,60),{body:String(d.b||"Nova mensagem no chat").slice(0,120),icon:"/img/icone-192.png",badge:"/img/fav.png",tag:"chat-"+id,renotify:true,data:{chat:id}})}))});
self.addEventListener("notificationclick",function(e){e.notification.close();var id=(e.notification.data||{}).chat||"";
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(l){if(l.length)return l[0].focus().then(function(c){(c||l[0]).postMessage({chat:id})});return self.clients.openWindow("/"+(id?"#chat="+id:""))}))});
self.addEventListener("fetch",function(e){var r=e.request;if(r.method!=="GET")return;var u=new URL(r.url);
  if(u.hostname==="cdnjs.cloudflare.com"){e.respondWith(caches.open(X).then(function(c){return c.match(r).then(function(m){return m||fetch(r).then(function(o){if(o.ok||o.type==="opaque")c.put(r,o.clone());return o})})}));return}
  if(u.origin!==location.origin)return;
  var k=r.mode==="navigate"&&(u.pathname==="/"||u.pathname==="/index.html"||u.pathname==="/index")?"/":ARQ.indexOf(u.pathname)>=0?u.pathname:null;if(!k)return;
  e.respondWith(caches.open(C).then(function(c){return c.match(k)}).then(function(m){return m||fetch(r)}))});
