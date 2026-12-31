/* Convite para instalar o sistema como app (só celular e tablet), no mesmo modelo do Light Up.
   Android: usa o pop-up do próprio navegador (beforeinstallprompt); sem ele, mostra o caminho pelo menu.
   iPhone/iPad: a Apple não deixa o site abrir a instalação, então mostra o passo a passo.
   Também registra o sw.js, que guarda os arquivos do sistema no aparelho, e atualiza a página sozinho quando há versão nova. */
(function(){
"use strict";
var OK="clinica_inst",NAO="clinica_inst_nao",ev=null,el=null,passos=false,quer=false,fechou=false,ua=navigator.userAgent;
var ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),android=/Android/.test(ua),dentro=/Instagram|FBAN|FBAV|FB_IAB|WhatsApp|; wv\)/.test(ua);
var chrome=/CriOS/.test(ua),outro=/FxiOS|EdgiOS|OPiOS|OPT\/|GSA\//.test(ua),ipad=ios&&!/iPhone|iPod/.test(ua),v26=ios&&+(/Version\/(\d+)/.exec(ua)||[])[1]>=26;
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}function set(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}}
function app(){return navigator.standalone===true||["standalone","fullscreen","minimal-ui"].some(function(m){return matchMedia("(display-mode: "+m+")").matches})}
function pode(){return (ios||android)&&!app()}
function svg(d){return'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+"</svg>"}
var COMP=svg('<path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/>'),MAIS=svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>'),PTS=svg('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.4"/>'),VERT=svg('<path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="3.4"/>');
function guia(){
  if(dentro)return{t:"Abra primeiro no "+(ios?"Safari":"Chrome"),s:[["Toque nos <b>três pontinhos</b> no canto da tela.",ios?PTS:VERT],["Escolha <b>Abrir no navegador</b>"+(ios?" ou <b>Abrir no Safari</b>":"")+"."],["Na página que abrir, toque em <b>Instalar</b>."]]};
  if(!ios)return{t:"Instalar pelo menu do navegador",s:[["Toque nos <b>três pontinhos</b> do navegador.",VERT],["Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.",MAIS],["Confirme em <b>Instalar</b>."]]};
  var fim=[["Role a lista e toque em <b>Adicionar à Tela de Início</b>.",MAIS],[(v26?"Deixe <b>Abrir como app web</b> ligado e toque":"Toque")+" em <b>Adicionar</b>, no alto à direita."],["Abra o app novo na tela de início e entre com o seu e-mail e senha."]];
  if(chrome)return{t:"Instalar no iPhone pelo Chrome",s:[["Toque em <b>Compartilhar</b>, na barra do endereço.",COMP]].concat(fim)};
  if(outro)return{t:"Instalar no iPhone",s:[["Abra o menu do navegador e toque em <b>Compartilhar</b>.",COMP]].concat(fim),n:"Não encontrou? Abra este site no Safari."};
  if(ipad)return{t:"Instalar no iPad",s:[["Toque em <b>Compartilhar</b>, no alto da tela, à direita.",COMP]].concat(fim)};
  if(v26)return{t:"Instalar no iPhone",s:[["Toque nos <b>três pontinhos</b>, no canto de baixo, à direita.",PTS],["Toque em <b>Compartilhar</b>.",COMP]].concat(fim),n:"Se o botão Compartilhar já aparecer na barra do Safari, comece por ele."};
  return{t:"Instalar no iPhone",s:[["Toque em <b>Compartilhar</b>, no meio da barra de baixo.",COMP]].concat(fim)}}
var st=document.createElement("style");st.textContent=
".inst{position:fixed;z-index:100000;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));max-width:460px;margin:0 auto;max-height:calc(100dvh - 24px);overflow:auto;background:#fffdf9;color:#2a2320;border:1px solid #e3d9c6;border-radius:18px;padding:18px;box-shadow:0 14px 50px rgba(60,40,20,.28);font-family:system-ui,-apple-system,'Segoe UI',sans-serif;animation:instE .24s cubic-bezier(.2,.8,.2,1)}@keyframes instE{from{transform:translateY(24px);opacity:0}}@media(prefers-reduced-motion:reduce){.inst{animation:none}}"+
".inst .it{display:flex;gap:12px;align-items:center}.inst .it img{border-radius:13px;border:1px solid #e3d9c6}.inst h2{font:600 18px/1.25 Georgia,serif;margin:0;color:inherit;text-transform:none;letter-spacing:0}.inst p{margin:3px 0 0;font-size:14px;color:#6d5f51}"+
".inst ol{list-style:none;counter-reset:n;margin:14px 0 0;padding:0}.inst li{counter-increment:n;display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid #eee4d2;font-size:15px;line-height:1.35}.inst li::before{content:counter(n);flex:none;width:26px;height:26px;border-radius:50%;background:#2a2320;color:#fff;font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center}.inst li span{flex:1}.inst li svg{flex:none;color:#7a5a1e}"+
".inst .ia{display:flex;gap:10px;margin-top:14px}.inst .ia button{flex:1;min-height:48px;border-radius:11px;border:1px solid #cdbf a5;font:600 15px system-ui,sans-serif;background:#fff;color:#2a2320;cursor:pointer}.inst .ia .p{background:#2a2320;color:#fff;border-color:#2a2320}.inst button:focus-visible{outline:2px solid #b08d57;outline-offset:2px}".replace("#cdbf a5","#cdbfa5");
st.textContent+="html:not(.lock) .inst{z-index:44}";document.head.appendChild(st);
function desenha(){var g=passos?guia():null;el.innerHTML='<div class="it"><img src="img/icone-192.png" alt="" width="54" height="54"><div><h2>'+(g?g.t:"Instale o app Abreu Odonto")+"</h2>"+(g?"":"<p>Abra o sistema direto da tela inicial, mais rápido e em tela cheia.</p>")+"</div></div>"+(g?"<ol>"+g.s.map(function(x){return"<li><span>"+x[0]+"</span>"+(x[1]||"")+"</li>"}).join("")+"</ol>"+(g.n?"<p>"+g.n+"</p>":""):"")+'<div class="ia">'+(g?'<button type="button" class="p" data-i="nao">Entendi</button>':'<button type="button" data-i="nao">Agora não</button><button type="button" class="p" data-i="sim">Instalar</button>')+"</div>"}
function poe(){if(!el){el=document.createElement("section");el.className="inst";el.setAttribute("aria-label","Instalar o app");el.addEventListener("click",function(e){var b=e.target.closest("[data-i]");if(!b)return;if(b.dataset.i==="sim")abrir();else{fechou=true;set(NAO,String(Date.now()));fecha()}});document.body.appendChild(el)}desenha()}
function fecha(){quer=false;passos=false;if(el){el.remove();el=null}}
/* naTelaDeLogin: convida em toda visita; dentro do sistema, "Agora não" vale por 7 dias */
function mostrar(naTelaDeLogin){quer=true;if(el||fechou||!pode()||(get(OK)&&android))return;if(!naTelaDeLogin&&Date.now()-(+get(NAO)||0)<6048e5)return;passos=ios||dentro;poe()}
function abrir(){if(!ev){passos=true;poe();return}var e=ev;ev=null;e.prompt();e.userChoice.then(function(r){if(!r||r.outcome!=="accepted"){fechou=true;set(NAO,String(Date.now()))}fecha()})}
window.addEventListener("beforeinstallprompt",function(e){if(!android)return;e.preventDefault();ev=e;set(OK,null);if(el){passos=false;desenha()}});
window.addEventListener("appinstalled",function(){set(OK,"1");ev=null;fecha();var b=document.getElementById("sbIns");if(b)b.hidden=true});
if(app()&&android)set(OK,"1");
window.INST={mostrar:mostrar,abrir:abrir,fecha:fecha,pode:pode};

/* arquivos guardados no aparelho + aviso de versão nova */
/* ---- atualização automática: confere a cada minuto; com versão nova, recarrega sozinho na primeira pausa ----
   Venda em andamento é guardada e volta igual. Com janela aberta ou formulário sem salvar, espera terminar. */
var RK="abreu_retoma",nova=false,uso=Date.now(),idx=false,reg=null,ver=null;
["pointerdown","keydown","input","touchmove","wheel"].forEach(function(n){addEventListener(n,function(){uso=Date.now()},{passive:true,capture:true})});
function vis(e){return !!e&&e.getClientRects().length>0}
function venda(){var g=function(i){return document.getElementById(i)},c={};if(typeof lines==="undefined"||!g("calc"))return null;
  var o=window.ortoRascunho&&ortoRascunho();if(o)return{orto:o};
  if(!lines.length&&!["pac","cpf","tel","obs"].some(function(i){return g(i).value.trim()}))return null;
  c={lines:lines,pac:g("pac").value,dv:g("dtv").value,emerg:g("emerg").checked,emp:emP,emv:emVl,ind:g("ind").value,ven:g("ven").value,cpf:g("cpf").value,tel:g("tel").value,pm:g("pay").dataset.pm||"PIX",parc:g("parc").value,brand:brand,rep:rep,sp:sp,ev:g("entv").value,imp:imp,pdv:pdVal,pdt:pdTxt,lead:leadV,obs:g("obs").value};
  return{v:c,f:{editPend:editPend,editHist:editHist,stPend:stPend,entAuto:entAuto},p:window.vendeEstado&&vendeEstado()}}
function ocupado(){if(document.documentElement.classList.contains("lock"))return !["lgE","lgP"].every(function(i){var e=document.getElementById(i);return !e||!e.value});
  if([].some.call(document.querySelectorAll(".mdl,#mtm,#fst,#tut,.ortj,.flt"),function(e){return !e.hidden&&vis(e)}))return true;
  if(typeof pdrOpen!=="undefined"&&pdrOpen&&vis(document.getElementById("pdv")))return true;
  if(vis(document.getElementById("ef")))return true;if(window.CHAT&&CHAT.ocupado())return true;
  if([].some.call(document.querySelectorAll("#leads,#fluxo,#nf,#orto"),function(s){return [].some.call(s.querySelectorAll("textarea,input:not([type]),input[type=text],input[type=number],input[type=tel],input[type=email]"),function(i){return vis(i)&&i.value!==i.defaultValue})}))return true;
  return typeof S!=="undefined"&&Date.now()-(S.savedAt||0)<4000}
function tenta(){if(!nova||idx||ocupado()||navigator.onLine===false)return;var r=null;try{r=venda()}catch(e){return}
  if(Date.now()-uso<(document.hidden?1500:r?15000:6000))return;var a=document.querySelector('#topnav [data-go][aria-current="page"]'),x={t:Date.now(),go:a&&a.dataset.go,y:Math.round(scrollY),r:r};
  try{sessionStorage.setItem(RK,JSON.stringify(x))}catch(e){if(r)return}
  idx=true;if(!document.hidden&&window.toast)try{toast("Atualizando o sistema…")}catch(e){}if(window.anotaEnvia)try{anotaEnvia()}catch(e){}setTimeout(function(){location.reload()},document.hidden?200:900)}
/* chamado depois do login: volta para a mesma tela, com a venda que estava aberta */
window.retoma=function(){var x=null;try{x=JSON.parse(sessionStorage.getItem(RK)||"null");sessionStorage.removeItem(RK)}catch(e){}if(!x||Date.now()-x.t>6e5)return;
  try{if(x.r&&x.r.orto)ortoRetoma(x.r.orto);else if(x.r&&x.r.v){applyQuiet(x.r.v);var f=x.r.f;editPend=f.editPend;editHist=f.editHist;stPend=f.stPend;entAuto=f.entAuto;syncSt();if(window.cpfUpd)cpfUpd();if(window.vendeEstado)vendeEstado(x.r.p)}
    if(x.go)go(x.go);setTimeout(function(){scrollTo(0,x.y||0)},150)}catch(e){console.error(e)}
  setTimeout(function(){toast("Sistema atualizado ✓")},500)};
setInterval(tenta,2000);document.addEventListener("visibilitychange",function(){setTimeout(tenta,1600)});
function busca(){if(navigator.onLine===false)return;if(reg)reg.update().catch(function(){});
  else fetch("/sw.js",{cache:"no-store"}).then(function(r){return r.ok?r.text():null}).then(function(t){var m=t&&/V="([^"]+)"/.exec(t);if(!m)return;if(ver&&ver!==m[1])nova=true;ver=ver||m[1]}).catch(function(){})}
if("serviceWorker" in navigator){var tinha=!!navigator.serviceWorker.controller;
  addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").then(function(r){reg=r||null}).catch(function(){})});
  navigator.serviceWorker.addEventListener("controllerchange",function(){if(!tinha){tinha=true;return}nova=true;tenta()})}
setTimeout(busca,8000);setInterval(busca,60000);document.addEventListener("visibilitychange",function(){if(!document.hidden)busca()});addEventListener("online",busca)
})();
