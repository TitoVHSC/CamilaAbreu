/* Adaptador Supabase: dá ao app a mesma interface de banco usada no Claude (doc / collection / onSnapshot)
   e exige login (e-mail + senha) antes de abrir. */
(function(){
"use strict";
var C=window.APP_CONFIG||{},url=C.SUPABASE_URL||"",key=C.SUPABASE_ANON_KEY||"";
var ok=!!(url&&key&&!/COLE_AQUI/.test(url+key)&&window.supabase&&window.supabase.createClient);
window.APP_CLOUD=ok;if(!ok)return;
document.documentElement.classList.add("lock");
/* "Entrar como": quem administra vê o sistema com o perfil de outra pessoa, sem trocar de login */
var COMO=null;try{COMO=sessionStorage.getItem("clinica_como")}catch(e){}if(COMO&&!/^[0-9a-f-]{36}$/.test(COMO))COMO=null;
function setComo(id){try{if(id)sessionStorage.setItem("clinica_como",id);else sessionStorage.removeItem("clinica_como")}catch(e){}}
var sb=window.supabase.createClient(url,key,{global:{headers:COMO?{"X-Client-Info":"abreu-odonto;como="+COMO}:{}},auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});

var st=document.createElement("style");st.textContent="html.lock body>*:not(#lg):not(.inst),html.lock body>*:not(#lg):not(.inst) *{visibility:hidden!important}"+
"#lg{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;background:#fbf8f2;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#2a2320}"+
"#lg form{width:100%;max-width:380px;background:#fff;border:1px solid #e3d9c6;border-radius:18px;padding:28px 24px;box-shadow:0 10px 40px rgba(60,40,20,.08)}"+
"#lg h1{font-size:20px;margin:0 0 4px;font-family:Georgia,serif}#lg p{margin:0 0 18px;color:#7a6c5d;font-size:14px}"+
"#lg label{display:block;font-size:12px;font-weight:600;letter-spacing:.04em;color:#7a6c5d;margin:12px 0 6px}"+
"#lg input{width:100%;box-sizing:border-box;min-height:46px;padding:0 12px;font-size:16px;border:1px solid #d8ccb6;border-radius:10px;background:#fffdf9;color:inherit}"+
"#lg input:focus-visible,#lg button:focus-visible{outline:2px solid #b08d57;outline-offset:2px}"+
"#lg button{width:100%;min-height:48px;margin-top:20px;font-size:16px;font-weight:600;border:0;border-radius:10px;background:#2a2320;color:#fff;cursor:pointer}"+
"#lg button[disabled]{opacity:.6;cursor:wait}#lg .pw{position:relative}#lg .pw input{padding-right:52px}#lg button.ol{position:absolute;right:1px;top:1px;width:46px;min-height:44px;margin:0;padding:0;background:none;color:#7a6c5d;display:flex;align-items:center;justify-content:center}#lg button.ol.v .rk{display:none}#lg button.alt{margin:0 0 6px;background:#fff;color:#2a2320;border:1px solid #b08d57}#lg input[readonly]{opacity:.7}#lg p.aj{margin:14px 0 0;font-size:12.5px}#lg .er{min-height:20px;margin-top:12px;font-size:13.5px;color:#b3261e}";
document.head.appendChild(st);

function unlock(){if(window.INST)INST.fecha();document.documentElement.classList.remove("lock");var e=document.getElementById("lg");if(e)e.remove()}
function msg(e){var m=String(e&&e.message||e||"");if(/Invalid login/i.test(m))return"E-mail ou senha incorretos.";if(/Email not confirmed/i.test(m))return"E-mail ainda não confirmado.";if(/fetch|network/i.test(m))return"Sem conexão com o servidor. Tente de novo.";return"Não foi possível entrar. "+m}
var H=function(x){return String(x==null?"":x).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
async function fn(acao,body){var se=(await sb.auth.getSession()).data.session,h={"Content-Type":"application/json",apikey:key};if(se)h.Authorization="Bearer "+se.access_token;
  var r;try{r=await fetch(url+"/functions/v1/acessos",{method:"POST",headers:h,body:JSON.stringify(Object.assign({acao:acao},body||{}))})}catch(e){throw new Error("Sem conexão com o servidor. Tente de novo.")}
  var d=await r.json().catch(function(){return{}});if(!r.ok)throw new Error(d.erro||"Não foi possível concluir. Tente de novo.");return d}

/* biometria (passkey do aparelho): só celular e tablet */
var ua=navigator.userAgent||"",MOB=/iPhone|iPad|iPod|Android/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
var toB=function(s){return Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),function(c){return c.charCodeAt(0)})},toS=function(b){return btoa(String.fromCharCode.apply(null,new Uint8Array(b))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
var bioNome=/Android/i.test(ua)?"biometria":"Face ID / Touch ID";
async function bioOk(){try{return !!(MOB&&window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())}catch(e){return false}}
var bioErr=function(e){return e&&/NotAllowed|Abort/.test(e.name||"")?"Biometria cancelada.":e&&e.name==="InvalidStateError"?"Este aparelho já está cadastrado.":String(e&&e.message||"Não foi possível usar a biometria.")};
async function bioCadastrar(){var x=await fn("bio_cadastro"),o=x.o;o.challenge=toB(o.challenge);o.user.id=toB(o.user.id);(o.excludeCredentials||[]).forEach(function(c){c.id=toB(c.id)});
  var c;try{c=await navigator.credentials.create({publicKey:o})}catch(e){if(e&&e.name==="InvalidStateError"){lsSet("clinica_bio","1");return}throw e}
  await fn("bio_salvar",{id:x.id,r:{id:c.id,rawId:toS(c.rawId),type:c.type,clientExtensionResults:c.getClientExtensionResults(),authenticatorAttachment:c.authenticatorAttachment||undefined,response:{clientDataJSON:toS(c.response.clientDataJSON),attestationObject:toS(c.response.attestationObject),transports:c.response.getTransports?c.response.getTransports():[]}}});lsSet("clinica_bio","1")}
async function bioEntrar(){var x=await fn("bio_entrar"),o=x.o;o.challenge=toB(o.challenge);delete o.allowCredentials;
  var c=await navigator.credentials.get({publicKey:o}),p=c.response;
  var t=await fn("bio_confirmar",{id:x.id,r:{id:c.id,rawId:toS(c.rawId),type:c.type,clientExtensionResults:c.getClientExtensionResults(),authenticatorAttachment:c.authenticatorAttachment||undefined,response:{clientDataJSON:toS(p.clientDataJSON),authenticatorData:toS(p.authenticatorData),signature:toS(p.signature),userHandle:p.userHandle?toS(p.userHandle):undefined}}});
  var v=await sb.auth.verifyOtp({token_hash:t.token_hash,type:"magiclink"});if(v.error)throw v.error;lsSet("clinica_bio","1");return v.data.session}
/* sessões de um banco anterior não servem mais */
try{var atual="sb-"+new URL(url).hostname.split(".")[0]+"-";Object.keys(localStorage).forEach(function(k){if(/^sb-[a-z0-9]+-auth-token/.test(k)&&k.indexOf(atual)!==0)localStorage.removeItem(k)})}catch(e){}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}

var OLHO='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="rk" d="M4 4l16 16"/></svg>';
function olhinhos(d){d.querySelectorAll('input[type="password"]').forEach(function(i){var w=document.createElement("div");w.className="pw";i.replaceWith(w);w.appendChild(i);var b=document.createElement("button");b.type="button";b.className="ol";b.innerHTML=OLHO;
  var p=function(v){i.type=v?"text":"password";b.setAttribute("aria-label",v?"Ocultar senha":"Mostrar senha");b.title=v?"Ocultar senha":"Mostrar senha";b.classList.toggle("v",v)};p(false);b.onclick=function(){p(i.type==="password");i.focus()};i.form.addEventListener("submit",function(){p(false)});w.appendChild(b)})}
function tela(html){var o=document.getElementById("lg");if(o)o.remove();var d=document.createElement("div");d.id="lg";d.innerHTML=html;document.body.appendChild(d);olhinhos(d);return d}
var corpo=function(){return new Promise(function(r){if(document.body)r();else document.addEventListener("DOMContentLoaded",r)})};
async function askLogin(aviso){await corpo();var bio=await bioOk();return new Promise(function(res){
   var d=tela('<form id="lgf" novalidate><h1>Abreu Odonto</h1><p>Entre com o seu e-mail e a sua senha.</p>'+(bio?'<button type="button" id="lgF" class="alt">Entrar com '+bioNome+'</button>':"")+'<label for="lgE">E-mail</label><input id="lgE" type="email" autocomplete="username" inputmode="email" autocapitalize="none" required><label for="lgP">Senha</label><input id="lgP" type="password" autocomplete="current-password" required><button type="submit" id="lgB">Entrar</button><div class="er" id="lgR" role="alert" aria-live="polite">'+H(aviso)+'</div><p class="aj">Primeiro acesso ou esqueceu a senha? Peça um link ao administrador do sistema.</p></form>');
   var f=d.querySelector("#lgf"),b=d.querySelector("#lgB"),r=d.querySelector("#lgR"),bf=d.querySelector("#lgF");if(!MOB)d.querySelector("#lgE").focus();if(window.INST)INST.mostrar(true);
   if(bf)bf.onclick=async function(){bf.disabled=true;r.textContent="";try{res(await bioEntrar())}catch(e){r.textContent=bioErr(e);bf.disabled=false}};
   f.addEventListener("submit",function(ev){ev.preventDefault();var e=d.querySelector("#lgE").value.trim(),p=d.querySelector("#lgP").value;if(!e||!p){r.textContent="Informe e-mail e senha.";return}
    b.disabled=true;b.textContent="Entrando…";r.textContent="";
    sb.auth.signInWithPassword({email:e,password:p}).then(function(o){if(o.error)throw o.error;res(o.data.session)}).catch(function(x){r.textContent=msg(x);b.disabled=false;b.textContent="Entrar"})})})}
async function telaConvite(token){await corpo();tela('<form><h1>Abreu Odonto</h1><p>Abrindo o seu link…</p></form>');var i;
  try{i=await fn("convite_info",{token:token})}catch(e){return askLogin(e.message)}
  return new Promise(function(res){
   var d=tela('<form id="lgf" novalidate><h1>Olá, '+H(i.nome)+'</h1><p>Crie a sua senha para acessar o sistema.</p><label for="lgE">E-mail</label><input id="lgE" type="email" autocomplete="username" value="'+H(i.email)+'" readonly><label for="lgP">Nova senha (mínimo 8 caracteres)</label><input id="lgP" type="password" autocomplete="new-password" minlength="8" maxlength="72"><label for="lgQ">Repita a senha</label><input id="lgQ" type="password" autocomplete="new-password" maxlength="72"><button type="submit" id="lgB">Salvar senha e entrar</button><div class="er" id="lgR" role="alert" aria-live="polite"></div></form>');
   var b=d.querySelector("#lgB"),r=d.querySelector("#lgR");
   d.querySelector("#lgf").addEventListener("submit",async function(ev){ev.preventDefault();var p=d.querySelector("#lgP").value;r.textContent="";
    if(p.length<8){r.textContent="A senha precisa ter pelo menos 8 caracteres.";return}if(p!==d.querySelector("#lgQ").value){r.textContent="As senhas não são iguais.";return}
    b.disabled=true;b.textContent="Salvando…";
    try{var a=await fn("convite_aceitar",{token:token,senha:p})}catch(e){r.textContent=e.message;b.disabled=false;b.textContent="Salvar senha e entrar";return}
    var o=await sb.auth.signInWithPassword({email:a.email,password:p});if(o.error)res(askLogin("Senha criada. Entre com o seu e-mail e a nova senha."));else res(o.data.session)})})}

/* ---- junção de configurações, planejamentos, reprovados e leads ----
   O app enxerga um documento só (app/config); no banco cada orçamento e lead é um registro próprio,
   para duas pessoas trabalharem ao mesmo tempo sem uma apagar o que a outra fez. */
var PARTES=[["pend","pend","ts"],["rep","rep","rts"],["leads","lead","ts"]];
function can(v){if(Array.isArray(v))return v.map(can);if(v&&typeof v==="object"){var o={};Object.keys(v).sort().forEach(function(k){if(v[k]!==undefined)o[k]=can(v[k])});return o}return v}
var J=function(v){return JSON.stringify(can(v===undefined?null:v))},cp=function(v){return JSON.parse(JSON.stringify(v))};
var resto=function(c){var o={};Object.keys(c||{}).forEach(function(k){if(["pend","rep","leads","hist","savedAt"].indexOf(k)<0&&c[k]!==undefined)o[k]=c[k]});return o};
var mapa=function(l){var m=new Map();(Array.isArray(l)?l:[]).forEach(function(x){if(x&&x.id)m.set(String(x.id),x)});return m};
function junta(base,loc,rem,cfg){ /* alterações locais ainda não enviadas + o que veio do banco */
  var out=cp(rem),br=resto(base),lr=resto(loc);if(cfg)Object.keys(lr).forEach(function(k){if(J(lr[k])!==J(br[k]))out[k]=cp(lr[k])});
  PARTES.forEach(function(p){var b=mapa(base[p[0]]),l=mapa(loc[p[0]]),r=mapa(rem[p[0]]);
    l.forEach(function(x,id){if(!b.has(id)||J(b.get(id))!==J(x))r.set(id,cp(x))});b.forEach(function(x,id){if(!l.has(id))r.delete(id)});
    out[p[0]]=Array.from(r.values()).sort(function(a,c){return(c[p[2]]||0)-(a[p[2]]||0)})});return out}

function makeDB(){
  var L={},timers={};
  var split=function(p){var i=p.indexOf("/");return[p.slice(0,i),p.slice(i+1)]};
  async function fetchCol(col){var d=await lote(col);
    if(col==="atend"){if(!known)known=new Set(JSON.parse(lsGet("clinica_hids")||"[]"));lsSet("clinica_hids",JSON.stringify(d.map(function(x){return x.id})))}return d}
  /* tudo o que for pedido no mesmo instante vai em uma consulta só; páginas de 1000 */
  var lt=null;function lote(col){if(!lt){var q=lt={cols:[]};q.p=new Promise(function(ok,no){setTimeout(function(){lt=null;baixa(q.cols).then(ok,no)},8)})}if(lt.cols.indexOf(col)<0)lt.cols.push(col);return lt.p.then(function(m){return m[col]||[]})}
  async function baixa(cols){var m={},i=0,o;do{o=await sb.from("docs").select("col,id,data").in("col",cols).order("col").order("id").range(i,i+999);if(o.error)throw o.error;o.data.forEach(function(r){(m[r.col]=m[r.col]||[]).push(r)});i+=1000}while(o.data.length===1000);return m}
  var known=null;window.sbKnown=function(id){return !!known&&known.has(id)};

  /* documento virtual app/config */
  var base=null,cl=null,fila=Promise.resolve(),podeCfg=window.ACESSO.pode("cus")||window.ACESSO.pode("indic");
  try{base=JSON.parse(lsGet("clinica_base")||"null")}catch(e){}
  var guarda=function(){lsSet("clinica_base",JSON.stringify(base))};
  async function lerCfg(){var a=await Promise.all([fetchCol("app"),fetchCol("pend"),fetchCol("rep"),fetchCol("lead")]),c=a[0].find(function(x){return x.id==="config"});
    if(c&&(c.data.pend||c.data.rep||c.data.leads)){var o=await sb.rpc("separar_config");if(o.error)throw o.error;return lerCfg()}
    if(!c)return null;var out=cp(c.data);PARTES.forEach(function(p,i){out[p[0]]=a[i+1].map(function(x){return x.data}).sort(function(m,n){return(n[p[2]]||0)-(m[p[2]]||0)})});return out}
  var primeira=true;
  function digitando(){var e=document.activeElement;return !!(e&&/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)&&e.closest("section"))}
  function ligaCfg(){fila=fila.then(_ligaCfg).catch(function(e){if(cl&&cl.err)cl.err(e)});return fila}
  async function _ligaCfg(){if(!cl)return;var rem=await lerCfg();
    if(!rem){if(primeira){primeira=false;base={};cl.cb({metadata:{fromCache:false},exists:false,data:function(){}})}return}
    if(!primeira&&J(resto(rem))===J(resto(base))&&PARTES.every(function(p){return J(rem[p[0]])===J(base[p[0]].slice().sort(function(a,c){return(c[p[2]]||0)-(a[p[2]]||0)}))}))return;
    var soListas=!primeira&&J(resto(rem))===J(resto(base));
    if(!primeira&&!soListas&&digitando()){setTimeout(ligaCfg,2500);return}
    var m=base?junta(base,cp(S),rem,podeCfg):cp(rem);base=cp(rem);guarda();
    if(soListas){S.pend=m.pend;S.rep=m.rep;S.leads=m.leads;localSave();updPend();
      var ve=function(i){return !document.getElementById(i).classList.contains("hide")};if(ve("reprov"))renderRep();if(ve("leads")&&!LS.form)renderLeads();if(ve("home"))renderHome()}
    else{m.savedAt=Math.max(Date.now(),(S.savedAt||0)+1);if(primeira&&S.savedAt>Date.now())S.savedAt=0;cl.cb({metadata:{fromCache:false},exists:true,data:function(){return m}})}
    primeira=false;
    if(PARTES.some(function(p){return J(m[p[0]])!==J(rem[p[0]])})||(podeCfg&&J(resto(m))!==J(resto(rem))))setTimeout(function(){window.cloudSave&&window.cloudSave()},50)}
  async function _gravaCfg(c){if(!base)throw new Error("ainda carregando");
    var ups=[],del=[],nb={};
    PARTES.forEach(function(p){var b=mapa(base[p[0]]),l=mapa(c[p[0]]);nb[p[0]]=l;
      l.forEach(function(x,id){if(!b.has(id)||J(b.get(id))!==J(x))ups.push({col:p[1],id:id,data:x,updated_at:new Date().toISOString()})});
      b.forEach(function(x,id){if(!l.has(id))del.push([p[1],id])})});
    var rs=resto(c);if(podeCfg&&J(rs)!==J(resto(base)))ups.push({col:"app",id:"config",data:Object.assign({savedAt:c.savedAt||Date.now()},rs),updated_at:new Date().toISOString()});
    var o;if(ups.length){o=await sb.from("docs").upsert(ups,{onConflict:"col,id"});if(o.error)throw o.error}
    for(var i=0;i<PARTES.length;i++){var c1=PARTES[i][1],ids=del.filter(function(x){return x[0]===c1}).map(function(x){return x[1]});if(ids.length){o=await sb.from("docs").delete().eq("col",c1).in("id",ids);if(o.error)throw o.error}}
    base=Object.assign(podeCfg?cp(rs):resto(base),{pend:cp(c.pend||[]),rep:cp(c.rep||[]),leads:cp(c.leads||[])});guarda()}
  var cfgDoc={id:"config",set:function(c){c=cp(c);var p=fila.then(function(){return _gravaCfg(c)});fila=p.catch(function(){});return p},
    onSnapshot:function(cb,err){cl={cb:cb,err:err};L.app=L.app||[];ligaCfg();return function(){cl=null}}};
  function emit(col,rows,force){(L[col]||[]).slice().forEach(function(l){var s=l.make(rows),sig=l.sig(rows);if(!force&&sig===l.last)return;l.last=sig;try{l.cb(s)}catch(e){console.error(e)}})}
  async function refresh(col,force){if(!L[col]||!L[col].length)return;var rows;try{rows=await fetchCol(col)}catch(e){(L[col]||[]).forEach(function(l){if(l.err)l.err(e)});return}emit(col,rows,force)}
  function sub(col,l){(L[col]=L[col]||[]).push(l);refresh(col,true);return function(){L[col]=L[col].filter(function(x){return x!==l})}}
  var snapCol=function(rows){return{metadata:{fromCache:false},docs:rows.map(function(r){return{id:r.id,data:function(){return r.data}}})}};
  function docRef(path){var a=split(path),col=a[0],id=a[1];return{
    id:id,
    set:async function(d){var o=await sb.from("docs").upsert({col:col,id:id,data:d,updated_at:new Date().toISOString()},{onConflict:"col,id"});if(o.error)throw o.error;deb(col)},
    delete:async function(){var o=await sb.from("docs").delete().eq("col",col).eq("id",id);if(o.error)throw o.error;deb(col)},
    get:async function(){var rows=await fetchCol(col),r=rows.find(function(x){return x.id===id});return{exists:!!r,id:id,data:function(){return r?r.data:undefined}}},
    onSnapshot:function(cb,err){return sub(col,{cb:cb,err:err,
      make:function(rows){var r=rows.find(function(x){return x.id===id});return{metadata:{fromCache:false},exists:!!r,id:id,data:function(){return r?r.data:undefined}}},
      sig:function(rows){var r=rows.find(function(x){return x.id===id});return r?JSON.stringify(r.data):"∅"}})}}}
  function colRef(col,field,dir){var order=function(rows){if(!field)return rows;var m=dir==="desc"?-1:1;return rows.slice().sort(function(a,b){var x=a.data&&a.data[field],y=b.data&&b.data[field];return(x>y?1:x<y?-1:0)*m})};
    return{
      orderBy:function(f,d){return colRef(col,f,d)},
      onSnapshot:function(cb,err){return sub(col,{cb:cb,err:err,make:function(rows){return snapCol(order(rows))},sig:function(rows){return JSON.stringify(order(rows).map(function(r){return[r.id,r.data]}))}})}}}
  function deb(col){if(/^(app|pend|rep|lead)$/.test(col)){clearTimeout(timers.cfg);timers.cfg=setTimeout(ligaCfg,300);return}clearTimeout(timers[col]);timers[col]=setTimeout(function(){refresh(col)},250)}
  function tudo(){ligaCfg();Object.keys(L).forEach(function(c){refresh(c)})}
  sb.channel("docs-sync").on("postgres_changes",{event:"*",schema:"public",table:"docs"},function(p){var col=(p.new&&p.new.col)||(p.old&&p.old.col);if(col)deb(col)}).subscribe(function(s){vivo=s==="SUBSCRIBED";if(vivo){if(caiu){caiu=false;tudo()}}else caiu=true});
  var vivo=false,caiu=false,ult=Date.now();
  setInterval(function(){if(document.hidden||Date.now()-ult<(vivo?180000:30000))return;ult=Date.now();tudo()},10000);
  document.addEventListener("visibilitychange",function(){if(!document.hidden&&(!vivo||Date.now()-ult>15000)){ult=Date.now();tudo()}});
  return{doc:function(p){return p==="app/config"?cfgDoc:docRef(p)},collection:function(c){return colRef(c)}}}

function uidGuardado(){try{var v=JSON.parse(localStorage.getItem("sb-"+new URL(url).hostname.split(".")[0]+"-auth-token")||"null");return v&&v.refresh_token&&v.user?v.user.id:null}catch(e){return null}}
async function meuAcesso(s){var o=await sb.from("membros").select("*").eq("uid",s.user.id).maybeSingle();if(o.error)throw o.error;return o.data}
function limpaLocal(){try{["clinica","clinica_rel","clinica_fluxo","clinica_base","clinica_hids","clinica_uid","clinica_eu","clinica_log","clinica_fotoq","clinica_orto"].forEach(function(k){localStorage.removeItem(k)})}catch(e){}}
var saindo=false;
async function sair(){saindo=true;setComo(null);try{if(window.cloudSave)await window.cloudSave()}catch(e){}
  /* encerra só neste aparelho */
  await sb.auth.signOut({scope:"local"});limpaLocal();location.reload()}
window.sbConnect=async function(){
  var t=(/[#&]convite=([A-Za-z0-9_-]{30,100})/.exec(location.hash)||[])[1],s=null,m=null,aviso="";
  if(t){history.replaceState(null,"",location.pathname);await sb.auth.signOut({scope:"local"});s=await telaConvite(t)}
  /* já entrou neste aparelho: abre na hora com o último perfil e confere em segundo plano */
  var rapido=null;if(!t&&!COMO)try{var c0=JSON.parse(lsGet("clinica_eu")||"null");if(c0&&c0.ativo&&uidGuardado()===c0.uid&&lsGet("clinica_uid")===c0.uid&&lsGet("clinica_base"))rapido=c0}catch(e){}
  if(rapido){s={user:{id:rapido.uid}};m=rapido}else if(!t)s=(await sb.auth.getSession()).data.session;
  for(;;){if(rapido)break;if(!s)s=await askLogin(aviso);
    try{m=await meuAcesso(s)}catch(e){if(/JWT|401/.test(String(e.message||e.code))){await sb.auth.signOut({scope:"local"});s=null;aviso="Entre novamente.";continue}
      await corpo();tela('<form><h1>Sem conexão</h1><p>Não foi possível carregar o seu acesso. Verifique a internet.</p><button type="button" onclick="location.reload()">Tentar de novo</button></form>');return null}
    if(m&&m.ativo)break;
    await sb.auth.signOut({scope:"local"});limpaLocal();s=null;m=null;aviso="Este login não tem acesso liberado. Fale com o administrador."}
  /* aparelho usado por outra pessoa: descarta os dados locais dela */
  var ant=lsGet("clinica_uid");
  if(ant!==s.user.id&&(ant||(m.papel==="equipe"&&lsGet("clinica")))){limpaLocal();lsSet("clinica_uid",s.user.id);location.reload();return new Promise(function(){})}
  lsSet("clinica_uid",s.user.id);lsSet("clinica_eu",JSON.stringify(m));
  var eu=m;
  if(COMO){var al=null;if(eu.papel!=="equipe"&&COMO!==eu.id){var q=await sb.from("membros").select("*").eq("id",COMO).maybeSingle();al=q.data}
    if(al&&al.ativo&&(eu.papel==="admin"||al.papel==="equipe"))m=al;else{setComo(null);location.reload();return new Promise(function(){})}}
  window.ACESSO={m:m,eu:eu,
    como:async function(id){var o=await sb.rpc("entrar_como",{alvo:id});if(o.error)throw new Error("Não foi possível entrar como esta pessoa.");if(window.cloudSave)await window.cloudSave();setComo(id);location.reload()},
    voltar:async function(){try{if(window.cloudSave)await window.cloudSave()}catch(e){}setComo(null);location.reload()},sb:sb,fn:fn,sair:sair,bioOk:bioOk,bioCadastrar:bioCadastrar,bioErr:bioErr,bioNome:bioNome,bioFeita:function(){return lsGet("clinica_bio")==="1"},
    pode:function(p){return m.papel==="admin"||(m.papel==="dona"?p!=="acessos":(m.perms||[]).indexOf(p)>=0)}};
  var db=makeDB();window.aplicaAcesso();unlock();
  sb.auth.onAuthStateChange(function(ev){if(ev==="SIGNED_OUT"&&!saindo)location.reload()});
  /* permissões mudaram ou acesso bloqueado */
  var ass=function(x){return JSON.stringify([x.ativo,x.papel,x.perms,x.com_nome])},a0=ass(eu);
  var confere=async function(){if(document.hidden)return;try{if(!(await sb.auth.getSession()).data.session){if(!uidGuardado())location.reload();return}var n=await meuAcesso(s);if(n)lsSet("clinica_eu",JSON.stringify(n));if(!n||!n.ativo){saindo=true;setComo(null);await sb.auth.signOut({scope:"local"});limpaLocal();location.reload()}else if(ass(n)!==a0){try{await window.cloudSave()}catch(e){}location.reload()}}catch(e){}};if(rapido)confere();setInterval(confere,60000);
  return db};
})();
