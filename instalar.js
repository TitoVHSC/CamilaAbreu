/* Convite para instalar o sistema como app (só celular e tablet), no mesmo modelo do Light Up.
   Android: usa o pop-up do próprio navegador (beforeinstallprompt); sem ele, mostra o caminho pelo menu.
   iPhone/iPad: a Apple não deixa o site abrir a instalação, então mostra o passo a passo.
   Também registra o sw.js, que guarda os arquivos do sistema no aparelho, e avisa quando há versão nova. */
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
if("serviceWorker" in navigator){var tinha=!!navigator.serviceWorker.controller,t0=Date.now(),mexeu=false;["pointerdown","keydown"].forEach(function(n){addEventListener(n,function(){mexeu=true},{once:true,passive:true})});
  addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").then(function(r){if(!r)return;document.addEventListener("visibilitychange",function(){if(!document.hidden)r.update().catch(function(){})})}).catch(function(){})});
  navigator.serviceWorker.addEventListener("controllerchange",function(){if(!tinha){tinha=true;return}
    if(!mexeu&&Date.now()-t0<20000){location.reload();return}
    if(document.getElementById("nvv"))return;var d=document.createElement("div");d.id="nvv";d.className="inst";d.setAttribute("role","status");d.innerHTML='<div class="it"><div style="flex:1"><h2>Nova versão disponível</h2><p>Termine o que está fazendo e atualize.</p></div></div><div class="ia"><button type="button">Depois</button><button type="button" class="p">Atualizar</button></div>';var b=d.querySelectorAll("button");b[0].onclick=function(){d.remove()};b[1].onclick=async function(){b[1].disabled=true;try{if(window.cloudSave)await window.cloudSave()}catch(e){}location.reload()};document.body.appendChild(d)})}
})();
