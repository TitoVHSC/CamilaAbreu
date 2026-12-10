/* Adaptador Supabase: dá ao app a mesma interface de banco usada no Claude (doc / collection / onSnapshot)
   e exige login (e-mail + senha) antes de abrir. */
(function(){
"use strict";
var C=window.APP_CONFIG||{},url=C.SUPABASE_URL||"",key=C.SUPABASE_ANON_KEY||"";
var ok=!!(url&&key&&!/COLE_AQUI/.test(url+key)&&window.supabase&&window.supabase.createClient);
window.APP_CLOUD=ok;if(!ok)return;
document.documentElement.classList.add("lock");
var sb=window.supabase.createClient(url,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});

var st=document.createElement("style");st.textContent="html.lock body>*:not(#lg),html.lock body>*:not(#lg) *{visibility:hidden!important}"+
"#lg{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;background:#fbf8f2;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#2a2320}"+
"#lg form{width:100%;max-width:380px;background:#fff;border:1px solid #e3d9c6;border-radius:18px;padding:28px 24px;box-shadow:0 10px 40px rgba(60,40,20,.08)}"+
"#lg h1{font-size:20px;margin:0 0 4px;font-family:Georgia,serif}#lg p{margin:0 0 18px;color:#7a6c5d;font-size:14px}"+
"#lg label{display:block;font-size:12px;font-weight:600;letter-spacing:.04em;color:#7a6c5d;margin:12px 0 6px}"+
"#lg input{width:100%;box-sizing:border-box;min-height:46px;padding:0 12px;font-size:16px;border:1px solid #d8ccb6;border-radius:10px;background:#fffdf9;color:inherit}"+
"#lg input:focus-visible,#lg button:focus-visible{outline:2px solid #b08d57;outline-offset:2px}"+
"#lg button{width:100%;min-height:48px;margin-top:20px;font-size:16px;font-weight:600;border:0;border-radius:10px;background:#2a2320;color:#fff;cursor:pointer}"+
"#lg button[disabled]{opacity:.6;cursor:wait}#lg .er{min-height:20px;margin-top:12px;font-size:13.5px;color:#b3261e}";
document.head.appendChild(st);

function unlock(){document.documentElement.classList.remove("lock");var e=document.getElementById("lg");if(e)e.remove()}
function msg(e){var m=String(e&&e.message||e||"");if(/Invalid login/i.test(m))return"E-mail ou senha incorretos.";if(/Email not confirmed/i.test(m))return"E-mail ainda não confirmado.";if(/fetch|network/i.test(m))return"Sem conexão com o servidor. Tente de novo.";return"Não foi possível entrar. "+m}
function askLogin(){return new Promise(function(res){
  function mount(){var d=document.createElement("div");d.id="lg";
   d.innerHTML='<form id="lgf" novalidate><h1>Calculadora da clínica</h1><p>Entre com o e-mail e a senha da equipe.</p><label for="lgE">E-mail</label><input id="lgE" type="email" autocomplete="username" inputmode="email" required><label for="lgP">Senha</label><input id="lgP" type="password" autocomplete="current-password" required><button type="submit" id="lgB">Entrar</button><div class="er" id="lgR" role="alert" aria-live="polite"></div></form>';
   document.body.appendChild(d);var f=d.querySelector("#lgf"),b=d.querySelector("#lgB"),r=d.querySelector("#lgR");d.querySelector("#lgE").focus();
   f.addEventListener("submit",function(ev){ev.preventDefault();var e=d.querySelector("#lgE").value.trim(),p=d.querySelector("#lgP").value;if(!e||!p){r.textContent="Informe e-mail e senha.";return}
    b.disabled=true;b.textContent="Entrando…";r.textContent="";
    sb.auth.signInWithPassword({email:e,password:p}).then(function(o){if(o.error)throw o.error;res(o.data.session)}).catch(function(x){r.textContent=msg(x);b.disabled=false;b.textContent="Entrar"})})}
  if(document.body)mount();else document.addEventListener("DOMContentLoaded",mount)})}

function makeDB(){
  var L={},timers={};
  var split=function(p){var i=p.indexOf("/");return[p.slice(0,i),p.slice(i+1)]};
  async function fetchCol(col){var o=await sb.from("docs").select("id,data").eq("col",col).limit(10000);if(o.error)throw o.error;return o.data||[]}
  function emit(col,rows,force){(L[col]||[]).slice().forEach(function(l){var s=l.make(rows),sig=l.sig(rows);if(!force&&sig===l.last)return;l.last=sig;try{l.cb(s)}catch(e){console.error(e)}})}
  async function refresh(col,force){if(!L[col]||!L[col].length)return;var rows;try{rows=await fetchCol(col)}catch(e){(L[col]||[]).forEach(function(l){if(l.err)l.err(e)});return}emit(col,rows,force)}
  function sub(col,l){(L[col]=L[col]||[]).push(l);refresh(col,true);return function(){L[col]=L[col].filter(function(x){return x!==l})}}
  var snapCol=function(rows){return{metadata:{fromCache:false},docs:rows.map(function(r){return{id:r.id,data:function(){return r.data}}})}};
  function docRef(path){var a=split(path),col=a[0],id=a[1];return{
    id:id,
    set:async function(d){var o=await sb.from("docs").upsert({col:col,id:id,data:d,updated_at:new Date().toISOString()},{onConflict:"col,id"});if(o.error)throw o.error;refresh(col)},
    delete:async function(){var o=await sb.from("docs").delete().eq("col",col).eq("id",id);if(o.error)throw o.error;refresh(col)},
    get:async function(){var rows=await fetchCol(col),r=rows.find(function(x){return x.id===id});return{exists:!!r,id:id,data:function(){return r?r.data:undefined}}},
    onSnapshot:function(cb,err){return sub(col,{cb:cb,err:err,
      make:function(rows){var r=rows.find(function(x){return x.id===id});return{metadata:{fromCache:false},exists:!!r,id:id,data:function(){return r?r.data:undefined}}},
      sig:function(rows){var r=rows.find(function(x){return x.id===id});return r?JSON.stringify(r.data):"∅"}})}}}
  function colRef(col,field,dir){var order=function(rows){if(!field)return rows;var m=dir==="desc"?-1:1;return rows.slice().sort(function(a,b){var x=a.data&&a.data[field],y=b.data&&b.data[field];return(x>y?1:x<y?-1:0)*m})};
    return{
      orderBy:function(f,d){return colRef(col,f,d)},
      onSnapshot:function(cb,err){return sub(col,{cb:cb,err:err,make:function(rows){return snapCol(order(rows))},sig:function(rows){return JSON.stringify(order(rows).map(function(r){return[r.id,r.data]}))}})}}}
  function deb(col){clearTimeout(timers[col]);timers[col]=setTimeout(function(){refresh(col)},250)}
  sb.channel("docs-sync").on("postgres_changes",{event:"*",schema:"public",table:"docs"},function(p){var col=(p.new&&p.new.col)||(p.old&&p.old.col);if(col)deb(col)}).subscribe();
  setInterval(function(){Object.keys(L).forEach(function(c){refresh(c)})},30000);
  document.addEventListener("visibilitychange",function(){if(!document.hidden)Object.keys(L).forEach(function(c){refresh(c)})});
  return{doc:docRef,collection:function(c){return colRef(c)}}}

window.sbConnect=async function(){
  var s=(await sb.auth.getSession()).data.session;if(!s)s=await askLogin();
  unlock();
  var out=document.getElementById("lgOut");
  if(out){out.hidden=false;out.onclick=async function(){out.disabled=true;try{if(window.cloudSave)await window.cloudSave();await new Promise(function(r){setTimeout(r,1200)})}catch(e){}
    try{["clinica","clinica_rel","clinica_fluxo"].forEach(function(k){localStorage.removeItem(k)})}catch(e){}
    await sb.auth.signOut();location.reload()}}
  sb.auth.onAuthStateChange(function(ev){if(ev==="SIGNED_OUT")location.reload()});
  return makeDB()};
})();
