/* Chat interno: conversas entre duas pessoas, em tempo real, com aviso no sistema e no aparelho.
   Quem pode ler cada conversa é decidido pelo banco (chat.sql). Em "Entrar como" mostra o chat da pessoa, só para leitura: não escreve por ela nem marca mensagens como lidas. */
(function(){
"use strict";
var $=function(s){return document.querySelector(s)},E=esc,A,ME,ADM,VER=false,PS={},RS=[],EQ=[],MS={},at=null,modo="meu",aberta=false,vivo=false,ult=0,n0=0,foco=null,lidoPend=false;
var svg=function(d,t){return'<svg viewBox="0 0 24 24" width="'+(t||21)+'" height="'+(t||21)+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+"</svg>"};
var BAL='<path d="M20 11.5a7.5 7.5 0 0 1-11 6.6L4 19.5l1.4-4.6A7.5 7.5 0 1 1 20 11.5z"/>',VOL='<path d="M15 5l-7 7 7 7"/>',X='<path d="M6 6l12 12M18 6L6 18"/>',ENV='<path d="M4 12l16-8-6 16-3-7z"/>',SINO='<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 21h4"/>',MSG2='<path d="M3 13l4 4L15 8M11 16l1 1 8-9"/>',MSG1='<path d="M5 13l4 4L19 7"/>',CLI='<path d="M20 11.5 12 19.4a5 5 0 0 1-7-7l8.4-8.3a3.3 3.3 0 0 1 4.7 4.7l-8.4 8.3a1.7 1.7 0 0 1-2.4-2.4l7.6-7.5"/>',PDF='<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',BAIX='<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>';
var mob=function(){return matchMedia("(max-width:760px)").matches},par=function(a,b){return a<b?a+b:b+a},dia=function(t){return new Date(t).toLocaleDateString("sv")},hora=function(t){return new Date(t).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})};
var rot=function(t){var d=dia(t),h=dia(Date.now()),o=dia(Date.now()-864e5);return d===h?"Hoje":d===o?"Ontem":new Date(t).toLocaleDateString("pt-BR",d.slice(0,4)===h.slice(0,4)?{day:"2-digit",month:"long"}:{day:"2-digit",month:"2-digit",year:"numeric"})},quando=function(t){var r=rot(t);return r==="Hoje"?hora(t):r==="Ontem"?r:new Date(t).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"})};
var P=function(id){return PS[id]||{id:id,nome:"Pessoa"}},av=function(id,t){var p=P(id),f=/^data:image\/jpeg;base64,/.test(p.foto||"")?p.foto:p.nome==="Dra. Camila"?"img/camila.webp":"";return f?'<img class="cav" alt="" src="'+E(f)+'" style="--t:'+t+'px">':'<span class="cav" aria-hidden="true" style="--t:'+t+'px">'+E(p.nome.replace(/^Dra?\.?\s+/i,"").split(/\s+/).map(function(x){return x[0]}).slice(0,2).join("").toUpperCase())+"</span>"};
async function rpc(n,p){var o=await A.sb.rpc(n,p||{});if(o.error)throw o.error;return o.data}
var naoLidas=function(){return RS.reduce(function(a,r){return a+(+r.nl||0)},0)},outro=function(r){return r.de===ME?r.para:r.de};

/* ---- botão no topo ---- */
var bt=document.createElement("button");bt.type="button";bt.id="chB";bt.className="btn ib";bt.innerHTML=svg(BAL,22)+"<em></em>";bt.setAttribute("aria-haspopup","dialog");$(".top .hbtns").appendChild(bt);
bt.onclick=function(){aberta?fecha():abre()};
var titulo=document.title;
function conta(){var n=naoLidas(),e=bt.querySelector("em");e.textContent=n?n>99?"99+":n:"";bt.setAttribute("aria-label",n?"Chat, "+n+(n===1?" mensagem não lida":" mensagens não lidas"):"Chat");bt.title="Chat";if(n>n0){bt.classList.remove("pul");void bt.offsetWidth;bt.classList.add("pul")}n0=n;document.title=(n?"("+n+") ":"")+titulo;
  if(!VER)try{if(navigator.setAppBadge)(n?navigator.setAppBadge(n):navigator.clearAppBadge()).catch(function(){})}catch(e2){}}

/* ---- painel ---- */
var pn=null;
function abre(id,quieto){if(!A)return;if(!aberta){aberta=true;foco=document.activeElement;pn=document.createElement("section");pn.id="chP";pn.setAttribute("role","dialog");pn.setAttribute("aria-label","Chat");document.body.appendChild(pn);document.documentElement.classList.add("chon");bt.setAttribute("aria-expanded","true");mede();pn.addEventListener("click",clica);
  /* colar (Ctrl+V) e arrastar arquivos para a conversa. Texto copiado continua sendo colado como texto */
  pn.addEventListener("paste",function(e){var d=e.clipboardData;if(!d||!at||at.so||VER)return;var f=[].slice.call(d.files||[]);if(!f.length||[].indexOf.call(d.types,"text/plain")>=0)return;e.preventDefault();anexa(f)});
  ["dragover","drop","dragleave"].forEach(function(n){pn.addEventListener(n,function(e){if(!at||at.so||VER||!e.dataTransfer||[].indexOf.call(e.dataTransfer.types,"Files")<0)return;e.preventDefault();pn.classList.toggle("sol",n==="dragover");if(n==="drop")anexa(e.dataTransfer.files)})});somePop()}
  if(id)conversa(id,null,quieto);else{at=null;lista(quieto?0:1)}atualiza()}
function fecha(){if(!aberta)return;aberta=false;at=null;guarda();bt.setAttribute("aria-expanded","false");document.documentElement.classList.remove("chon");var p=pn;pn=null;p.classList.add("sai");setTimeout(function(){p.remove()},matchMedia("(prefers-reduced-motion:reduce)").matches?0:200);if(foco&&foco.isConnected)foco.focus({preventScroll:true})}
/* no celular ocupa a tela toda e acompanha o teclado */
function mede(){if(!pn)return;var v=window.visualViewport;if(mob()&&v){pn.style.setProperty("--vh",v.height+"px");pn.style.setProperty("--vt",v.offsetTop+"px")}else{pn.style.removeProperty("--vh");pn.style.removeProperty("--vt")}}
if(window.visualViewport){visualViewport.addEventListener("resize",function(){mede();if(at)fim()});visualViewport.addEventListener("scroll",mede)}addEventListener("resize",mede);
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&aberta&&!document.querySelector(".mdl:not([hidden]),#tut")&&(document.activeElement===document.body||pn.contains(document.activeElement))){e.stopPropagation();at?volta():fecha()}});
/* fica aberto ao clicar fora e ao trocar de aba: só fecha no X, no botão do topo ou com Esc. Se a página recarregar, volta como estava */
var CK="abreu_chat",guarda=function(){if(VER)return;try{aberta&&!mob()?sessionStorage.setItem(CK,JSON.stringify(at?{a:at.a,b:at.b,so:!!at.so}:{})):sessionStorage.removeItem(CK)}catch(e){}};
var RA={},AX={},UR={},rasc=function(){var t=pn&&pn.querySelector("#chT");return !!(t&&t.value.trim())||Object.keys(AX).some(function(k){return AX[k].length})||Object.keys(MS).some(function(k){return MS[k].l.some(function(m){return m.t0&&!m.er})})};
function topo(h){return'<header class="cht">'+h+'<button type="button" class="chi" data-c="x" aria-label="Fechar chat">'+svg(X)+"</button></header>"}
function volta(){at=null;lista(-1);atualiza()}

function lista(dir){if(!pn)return;guarda();var eq=modo==="eq"&&ADM,l="",ps=Object.values(PS).filter(function(p){return p.id!==ME&&p.ativo}),v=new Set();
  if(eq)l=EQ.map(function(r){return'<button type="button" class="chl" data-e="'+r.de+"|"+r.para+'"><span class="cav2">'+av(r.de,34)+av(r.para,34)+'</span><span class="chx"><b>'+E(P(r.de).nome)+" e "+E(P(r.para).nome)+"</b><small>"+E(P(r.de).nome.replace(/^Dra?\.?\s+/i,"").split(" ")[0]+": "+prev(r))+'</small></span><span class="chq">'+quando(r.em)+"</span></button>"}).join("")||'<p class="chv">Nenhuma conversa entre a equipe ainda.</p>';
  else{l=RS.map(function(r){var o=outro(r);v.add(o);return linha(o,(r.de===ME?"Você: ":"")+prev(r),quando(r.em),+r.nl)}).join("")+ps.filter(function(p){return !v.has(p.id)}).map(function(p){return linha(p.id,p.on?"Iniciar conversa":"Ainda não entrou no sistema","",0)}).join("")}
  var h=topo("<h2>Chat</h2>")+(ADM?'<div class="sgm chs" role="group" aria-label="Conversas"><button type="button" data-m="meu" aria-pressed="'+!eq+'">Minhas conversas</button><button type="button" data-m="eq" aria-pressed="'+eq+'">Da equipe</button></div>':"")+'<div class="chc">'+aviso()+l+"</div>";
  pinta(h,dir,"lis")}
function linha(id,t,q,n){return'<button type="button" class="chl'+(n?" nl":"")+'" data-p="'+id+'">'+av(id,44)+'<span class="chx"><b>'+E(P(id).nome)+"</b><small>"+E(t)+'</small></span><span class="chq">'+q+(n?"<em>"+n+"</em>":"")+"</span></button>"}
function pinta(h,dir,k){var c=pn.querySelector(".chc"),y=c&&pn.dataset.k===k&&!dir?c.scrollTop:0;pn.innerHTML='<div class="chw'+(dir>0?" vai":dir<0?" vem":"")+'">'+h+"</div>";pn.dataset.k=k;if(y)pn.querySelector(".chc").scrollTop=y;if(dir&&!mob()&&k==="lis"){var b=pn.querySelector(".chl");if(b)b.focus({preventScroll:true})}}

/* ---- anexos: imagem e PDF. O arquivo fica em espaço privado e abre por link temporário ---- */
var IMG=/^image\/(jpeg|png|webp|gif)$/,EXT={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif","application/pdf":"pdf"},LIM=10485760,ehImg=function(a){return IMG.test(a.tipo||"")};
var prev=function(m){return m.anexo?(ehImg(m.anexo)?"Foto":"PDF")+(m.txt?": "+m.txt:ehImg(m.anexo)?"":": "+m.anexo.nome):m.txt},peso=function(n){n=+n||0;return n<1048576?Math.max(1,Math.round(n/1024))+" KB":(n/1048576).toLocaleString("pt-BR",{maximumFractionDigits:1})+" MB"};
var uuid=function(){return crypto.randomUUID?crypto.randomUUID():"10000000-1000-4000-8000-100000000000".replace(/[018]/g,function(c){return(+c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>+c/4).toString(16)})};
/* fotos grandes são reduzidas antes de enviar */
async function prepara(f){var pdf=f.type==="application/pdf"||(!f.type&&/\.pdf$/i.test(f.name||""));if(pdf){if(f.size>LIM)throw new Error("O PDF passa de 10 MB.");if(!f.size)throw new Error("O arquivo está vazio.");return{b:f,tipo:"application/pdf",nome:f.name||"documento.pdf",tam:f.size}}
  if(!/^image\//.test(f.type)||f.type==="image/svg+xml")throw new Error("Envie apenas imagem ou PDF.");var i;try{i=await createImageBitmap(f,{imageOrientation:"from-image"})}catch(e){throw new Error("Não foi possível abrir esta imagem. Use JPG ou PNG.")}
  var w=i.width,h=i.height,b=f,t=f.type,q=Math.min(1,2000/Math.max(w,h));if(!IMG.test(t)||(t!=="image/gif"&&(q<1||f.size>1500000))){var c=document.createElement("canvas"),x=c.getContext("2d");w=c.width=Math.max(1,Math.round(w*q));h=c.height=Math.max(1,Math.round(h*q));x.fillStyle="#fff";x.fillRect(0,0,w,h);x.drawImage(i,0,0,w,h);b=await new Promise(function(r){c.toBlob(r,"image/jpeg",.86)});t="image/jpeg";if(!b)throw new Error("Não foi possível preparar esta imagem.")}
  if(i.close)i.close();if(b.size>LIM)throw new Error("A imagem passa de 10 MB.");return{b:b,tipo:t,nome:f.name||"imagem.jpg",tam:b.size,w:w,h:h}}
async function anexa(fs){var c=at;if(!c||c.so||VER)return;fs=[].slice.call(fs||[]);if(!fs.length)return;var l=AX[c.k]=AX[c.k]||[],er="";
  for(var i=0;i<fs.length;i++){if(l.length>=5){er="Envie até 5 arquivos por vez.";break}try{var a=await prepara(fs[i]);if(l.length>=5){er="Envie até 5 arquivos por vez.";break}a.u=URL.createObjectURL(a.b);l.push(a);if(at===c)fila()}catch(e){er=e.message}}
  if(er)toast(er);var t=$("#chT");if(at===c&&t&&!mob())t.focus({preventScroll:true})}
function fila(){var e=pn&&pn.querySelector(".chax"),l=at&&AX[at.k]||[];if(!e)return;e.hidden=!l.length;e.innerHTML=l.map(function(a,i){return'<span class="chap'+(ehImg(a)?"":" pd")+'">'+(ehImg(a)?'<img alt="'+E(a.nome)+'" src="'+a.u+'">':svg(PDF,22)+"<small>"+E(a.nome)+"</small>")+'<button type="button" data-rx="'+i+'" aria-label="Remover '+E(a.nome)+'">'+svg(X,14)+"</button></span>"}).join("");cresce($("#chT"))}
/* links temporários: pedidos de uma vez e reaproveitados */
var pedindo={};async function links(){if(!at||!MS[at.k])return;var c=at,f=MS[c.k].l.map(function(m){return m.anexo&&m.anexo.p}).filter(function(p){return p&&!pedindo[p]&&!(UR[p]&&UR[p].t>Date.now())});if(!f.length)return;f.forEach(function(p){pedindo[p]=1});
  try{var o=await A.sb.storage.from("chat").createSignedUrls(f,21600);if(o.error)throw o.error;o.data.forEach(function(d){UR[d.path]=d.signedUrl?{u:d.signedUrl,t:Date.now()+198e5}:{er:1,t:Date.now()+6e4}})}catch(e){f.forEach(function(p){UR[p]={er:1,t:Date.now()+15e3}})}
  f.forEach(function(p){delete pedindo[p]});if(at&&at.k===c.k&&pn){var e=pn.querySelector(".chm");bolhas(e&&perto(e))}}
function anx(m){var a=m.anexo,r=a.u?{u:a.u}:UR[a.p]||{},n=E(a.nome||"arquivo");if(ehImg(a)){var w=+a.w||4,h=+a.h||3,k=Math.min(1,250/w,300/h),st="width:"+Math.max(90,Math.round(w>4?w*k:220))+"px;aspect-ratio:"+w+"/"+h;return'<button type="button" class="chim" data-ax="'+E(a.p||"")+'" aria-label="Ampliar imagem '+n+'" style="'+st+'"'+(r.u?"":" disabled")+">"+(r.u?'<img alt="'+n+'" src="'+E(r.u)+'">':"<span>"+(r.er?"Imagem indisponível":"Carregando…")+"</span>")+"</button>"}
  return"<a class=\"chpd\""+(r.u?' href="'+E(r.u)+'" target="_blank" rel="noopener noreferrer"':"")+">"+svg(PDF,26)+"<span><b>"+n+"</b><small>PDF · "+peso(a.tam)+(r.er?" · indisponível":"")+"</small></span></a>"}
function amplia(p,b){var i=b.querySelector("img");if(!i)return;var m=(MS[at.k]||{l:[]}).l.find(function(x){return x.anexo&&x.anexo.p===p}),nome=m?m.anexo.nome:"imagem",d=document.createElement("div"),u=i.src;d.className="mdl";d.id="chZ";d.innerHTML='<div class="chz" role="dialog" aria-modal="true" aria-label="Imagem"><header><b>'+E(nome)+'</b><button type="button" class="chi" data-z="b" aria-label="Baixar imagem">'+svg(BAIX)+'</button><button type="button" class="chi" data-z="x" aria-label="Fechar imagem">'+svg(X)+'</button></header><img alt="'+E(nome)+'" src="'+E(u)+'"></div>';document.body.appendChild(d);
  var k=function(e){if(e.key==="Escape"){e.stopPropagation();x()}},x=function(){document.removeEventListener("keydown",k,true);d.remove();if(b.isConnected)b.focus({preventScroll:true})};document.addEventListener("keydown",k,true);d.onclick=async function(e){var z=e.target.closest("[data-z]");if(z&&z.dataset.z==="b"){z.disabled=true;try{var o=await(await fetch(u)).blob(),l=document.createElement("a"),h=URL.createObjectURL(o);l.href=h;l.download=nome;l.click();setTimeout(function(){URL.revokeObjectURL(h)},4e3)}catch(er){toast("Não foi possível baixar. Tente de novo.")}z.disabled=false}else if(z||e.target===d||e.target.classList.contains("chz"))x()};d.querySelector('[data-z="x"]').focus()}

/* ---- conversa ---- */
function conversa(id,o2,quieto){at=o2?{a:id,b:o2,k:par(id,o2),so:true}:{a:ME,b:id,k:par(ME,id)};guarda();var p=P(at.b);
  pinta('<header class="cht"><button type="button" class="chi" data-c="v" aria-label="Voltar">'+svg(VOL)+"</button>"+(o2?'<span class="cav2">'+av(id,30)+av(o2,30)+"</span><h2>"+E(P(id).nome)+" e "+E(p.nome)+"</h2>":av(at.b,38)+"<h2>"+E(p.nome)+"</h2>")+'<button type="button" class="chi" data-c="x" aria-label="Fechar chat">'+svg(X)+'</button></header><div class="chc chm" role="log" aria-live="polite" tabindex="0" aria-label="Mensagens"></div>'+(o2?'<p class="chro">Você está vendo como administração. Só as duas pessoas podem escrever aqui.</p>':VER?'<p class="chro">Você está vendo o chat de '+E(P(ME).nome)+'. Para escrever, volte ao seu acesso.</p>':'<form class="chf"><div class="chax" hidden></div><button type="button" class="chcl" data-c="a" aria-label="Anexar imagem ou PDF" title="Anexar imagem ou PDF">'+svg(CLI,22)+'</button><input type="file" id="chF" accept="image/*,application/pdf" multiple hidden><textarea id="chT" rows="1" maxlength="2000" placeholder="Mensagem" aria-label="Mensagem para '+E(p.nome)+'" enterkeyhint="'+(mob()?"enter":"send")+'"></textarea><button type="submit" aria-label="Enviar mensagem" disabled>'+svg(ENV,20)+"</button></form>"),1,"c"+at.k);
  var t=$("#chT");if(t){t.value=RA[at.k]||"";cresce(t);t.oninput=function(){RA[at.k]=t.value;cresce(t)};t.onkeydown=function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&!mob()){e.preventDefault();envia()}};pn.querySelector(".chf").onsubmit=function(e){e.preventDefault();envia()};if(!mob()&&!quieto)t.focus({preventScroll:true});fila();$("#chF").onchange=function(){anexa([].slice.call(this.files));this.value=""}}
  bolhas(true);busca()}
function cresce(t){t.style.height="auto";t.style.height=Math.min(t.scrollHeight,130)+"px";t.form.querySelector("[type=submit]").disabled=!t.value.trim()&&!(at&&(AX[at.k]||[]).length)}
async function busca(antes){if(!at)return;var c=at,l;try{l=await rpc("chat_msgs",{p_a:c.a,p_b:c.b,p_antes:antes||null})}catch(e){if(at===c&&!MS[c.k]){var x=pn.querySelector(".chm");if(x)x.innerHTML='<p class="chv">Não foi possível carregar as mensagens. <button type="button" class="lnk" data-c="r">Tentar de novo</button></p>'}return}
  var v=MS[c.k]=MS[c.k]||{l:[],mais:true};var m=new Map(v.l.map(function(x){return[x.id,x]}));l.forEach(function(x){m.set(x.id,x)});var pend=v.l.filter(function(x){return x.t0});v.l=Array.from(m.values()).filter(function(x){return !x.t0}).sort(function(a,b){return a.id-b.id}).concat(pend);if(antes||v.mais===true)v.mais=l.length>=50;
  if(at!==c||!pn)return;var e=pn.querySelector(".chm"),h=e.scrollHeight,emb=perto(e);bolhas(!antes&&emb);if(antes)e.scrollTop=e.scrollHeight-h;le()}
var perto=function(e){return e.scrollHeight-e.scrollTop-e.clientHeight<90},fim=function(){var e=pn&&pn.querySelector(".chm");if(e)e.scrollTop=e.scrollHeight};
function bolhas(desce,nova){if(!at||!pn)return;var e=pn.querySelector(".chm"),v=MS[at.k],d="",u=null;if(!e)return;if(!v){e.innerHTML='<p class="chv">Carregando…</p>';return}
  var priv='<p class="chpv">'+(at.so?"":"Conversa entre vocês dois. A administração da clínica também tem acesso.")+"</p>";
  var ul=v.l.filter(function(m){return m.de===at.a&&m.lida}).pop();
  e.innerHTML='<div class="chg">'+(v.mais?'<button type="button" class="btn chmais" data-c="m">Mensagens anteriores</button>':priv)+(v.l.length?"":'<p class="chv">Escreva a primeira mensagem.</p>')+v.l.map(function(m){var s="",k=dia(m.em),meu=m.de===at.a,cg=u&&u.de===m.de&&new Date(m.em)-new Date(u.em)<3e5&&d===k;if(k!==d){s='<p class="chd"><span>'+rot(m.em)+"</span></p>";d=k}u=m;
    return s+'<div class="chb '+(meu?"meu":"del")+(cg?" cg":"")+(m.t0&&nova===m.t0||nova===m.id?" nova":"")+(m.er?" er":"")+(m.anexo?" cax":"")+'"'+(m.er?' data-re="'+m.t0+'" role="button" tabindex="0"':"")+">"+(at.so&&!cg?"<b>"+E(P(m.de).nome)+"</b>":"")+(m.anexo?anx(m):"")+(m.txt?"<p>"+E(m.txt)+"</p>":"")+"<small>"+(m.er?"Não enviada. Toque para tentar de novo":m.t0?"Enviando…":hora(m.em)+(meu&&!at.so?'<span class="'+(m.lida?"li":"")+'" title="'+(m.lida?"Lida":"Enviada")+'">'+svg(m.lida?MSG2:MSG1,14)+'<i class="sro">'+(m.lida?"Lida":"Enviada")+"</i></span>":""))+"</small></div>"}).join("")+"</div>";
  if(desce)fim();links()}
async function envia(re){var c=at,t=$("#chT"),v,m;if(!c||c.so||VER)return;v=MS[c.k]=MS[c.k]||{l:[],mais:false};
  if(re){m=v.l.find(function(x){return x.t0===re});if(!m)return;m.er=false}else{var x=t.value.trim(),ax=AX[c.k]||[],novas=[];if(!x&&!ax.length)return;AX[c.k]=[];(ax.length?ax:[null]).forEach(function(a,i){m={t0:"t"+Date.now()+Math.random(),de:ME,para:c.b,txt:i?"":x,em:new Date().toISOString()};if(a)m.anexo={b:a.b,u:a.u,tipo:a.tipo,nome:a.nome,tam:a.tam,w:a.w,h:a.h};v.l.push(m);novas.push(m)});t.value="";RA[c.k]="";fila();cresce(t);t.focus({preventScroll:true});bolhas(true,novas[0].t0);for(var j=0;j<novas.length;j++)await manda(c,v,novas[j]);return}
  bolhas(true);await manda(c,v,m)}
async function manda(c,v,m){var a=m.anexo;
  try{if(a&&!a.ok){var p=ME+"/"+c.b+"/"+uuid()+"."+EXT[a.tipo],up=await A.sb.storage.from("chat").upload(p,a.b,{contentType:a.tipo,cacheControl:"31536000"});if(up.error)throw new Error("Não foi possível enviar o arquivo. Tente de novo.");a.p=p;a.ok=1;UR[p]={u:a.u,t:Infinity}}
    var r=await rpc("chat_enviar",a?{p_para:c.b,p_txt:m.txt,p_anexo:{p:a.p,nome:a.nome,w:a.w,h:a.h}}:{p_para:c.b,p_txt:m.txt});var i=v.l.indexOf(m);if(v.l.some(function(y){return y.id===r.id}))v.l.splice(i,1);else v.l[i]=r;v.l.sort(function(a,b){return(a.id||1e15)-(b.id||1e15)});resumeCom(r);avisos({acao:"chat",id:r.id}).catch(function(){})}
  catch(e){m.er=true;if(e&&e.message&&/2\.000|Muitas|disponível|arquivo/.test(e.message))toast(e.message)}
  if(at&&at.k===c.k)bolhas(true)}
function resumeCom(m){var o=m.de===ME?m.para:m.de,i=RS.findIndex(function(r){return outro(r)===o}),a=i>=0?RS.splice(i,1)[0]:{nl:0};if(a.id===m.id||a.id>m.id){RS.splice(Math.max(i,0),0,a);return false}RS.unshift(Object.assign({},m,{nl:m.para===ME&&!m.lida?(+a.nl||0)+1:m.de===ME?a.nl:0}));return true}
/* marca como lida só quando a conversa está na tela */
async function le(){if(!at||at.so||VER||document.hidden||lidoPend)return;var o=at.b,r=RS.find(function(x){return outro(x)===o});if(!r||!+r.nl)return;r.nl=0;conta();lidoPend=true;try{await rpc("chat_ler",{p_de:o})}catch(e){}lidoPend=false}
document.addEventListener("visibilitychange",function(){if(!document.hidden&&A)atualiza()});
function clica(e){var b=e.target.closest("[data-c],[data-p],[data-e],[data-m],[data-re],[data-n],[data-ax],[data-rx]");if(!b)return;var d=b.dataset;
  if(d.c==="x")fecha();else if(d.c==="a")$("#chF").click();else if(d.rx){var q0=AX[at.k].splice(+d.rx,1)[0];URL.revokeObjectURL(q0.u);fila();$("#chT").focus({preventScroll:true})}else if(d.ax!==undefined&&!b.closest("[data-re]"))amplia(d.ax,b);else if(d.c==="v")volta();else if(d.c==="r")busca();else if(d.c==="m"){var v=MS[at.k],p=v.l.find(function(m){return m.id});if(p)busca(p.id)}
  else if(d.p)conversa(d.p);else if(d.e){var q=d.e.split("|");conversa(q[0],q[1])}else if(d.m){modo=d.m;lista();if(modo==="eq")equipe()}else if(d.re||b.closest("[data-re]"))envia(d.re||b.closest("[data-re]").dataset.re);else if(d.n==="sim")ativa(b);else if(d.n==="inst"){fecha();INST.abrir()}}

/* ---- dados ---- */
var quem=function(o){if(VER)o.p_como=ME;return o};
async function equipe(){try{EQ=await rpc("chat_resumo",quem({p_todas:true}))}catch(e){return}if(aberta&&!at&&modo==="eq")lista()}
async function atualiza(){if(!A)return;ult=Date.now();try{var r=await rpc("chat_resumo",quem({p_todas:false}))}catch(e){return}RS=r;conta();if(aberta){if(at)busca();else{if(modo==="eq")equipe();else lista()}}}
function chegou(m,novo){if(!m||!m.id)return;var k=par(m.de,m.para),v=MS[k];if(v){var i=v.l.findIndex(function(x){return x.id===m.id});if(i>=0)Object.assign(v.l[i],m);else if(novo){if(m.de===ME&&v.l.some(function(x){return x.t0&&!x.er&&x.txt===m.txt&&!x.anexo===!m.anexo}))return;v.l.push(m)}}
  var meu=m.de===ME||m.para===ME,vendo=aberta&&at&&at.k===k&&!document.hidden;
  if(meu&&novo){var n=resumeCom(m);if(n){conta();if(m.para===ME&&!vendo)pop(m)}}
  if(!meu&&aberta&&!at&&modo==="eq")equipe();
  if(aberta){if(at&&at.k===k){var e=pn.querySelector(".chm");bolhas(perto(e)||m.de===at.a,novo?m.id:null);le()}else if(!at&&modo==="meu")lista()}}

/* ---- aviso dentro do sistema ---- */
var pt;function somePop(){var e=$("#chN");if(e){clearTimeout(pt);e.classList.add("sai");setTimeout(function(){e.remove()},200)}}
function pop(m,txt){if(document.documentElement.classList.contains("lock")||document.hidden&&!txt)return;var o=$("#chN");if(o)o.remove();var d=document.createElement("div");d.id="chN";d.setAttribute("role","status");d.innerHTML='<button type="button" class="chna">'+(m?av(m.de,40):'<span class="cav" style="--t:40px">'+svg(BAL,20)+"</span>")+"<span><b>"+E(m?P(m.de).nome:"Mensagens não lidas")+"</b><small>"+E(txt||prev(m))+'</small></span></button><button type="button" class="chi" aria-label="Dispensar aviso">'+svg(X,17)+"</button>";
  d.firstChild.onclick=function(){somePop();abre(m?m.de:null)};d.lastChild.onclick=somePop;document.body.appendChild(d);clearTimeout(pt);pt=setTimeout(somePop,txt?9000:7000)}
function lembra(){var n=naoLidas();if(!n||aberta||document.hidden||document.querySelector(".mdl:not([hidden]),#tut,#fst,#mtm"))return false;var q=RS.filter(function(r){return +r.nl});pop(q.length===1?{de:outro(q[0])}:null,n+(n===1?" mensagem não lida":" mensagens não lidas")+(q.length>1?" de "+q.length+" pessoas":""));return true}

/* ---- aviso no aparelho (mesmo com o sistema fechado) ---- */
var ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1),app=function(){return navigator.standalone===true||matchMedia("(display-mode: standalone)").matches},temPush=function(){return"serviceWorker"in navigator&&"PushManager"in window&&"Notification"in window};
async function avisos(b){var C=window.APP_CONFIG,s=(await A.sb.auth.getSession()).data.session;if(!s)throw new Error("Sessão encerrada");var r=await fetch(C.SUPABASE_URL+"/functions/v1/avisos",{method:"POST",keepalive:true,headers:{"Content-Type":"application/json",apikey:C.SUPABASE_ANON_KEY,Authorization:"Bearer "+s.access_token},body:JSON.stringify(b)});if(!r.ok)throw new Error("avisos");return r.json()}
function aviso(){if(VER||modo==="eq")return"";if(!temPush())return ios&&!app()&&window.INST?'<div class="cha">'+svg(SINO)+'<span>Para receber avisos no iPhone, instale o app na tela de início.</span><button type="button" class="btn" data-n="inst">Instalar</button></div>':"";
  if(Notification.permission==="default")return'<div class="cha">'+svg(SINO)+'<span>Receba um aviso neste aparelho quando chegar mensagem.</span><button type="button" class="btn" data-n="sim">Ativar</button></div>';
  return Notification.permission==="denied"?'<div class="cha">'+svg(SINO)+"<span>Os avisos estão bloqueados neste aparelho. Para receber, libere as notificações deste site nos ajustes.</span></div>":""}
var bin=function(s){return Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),function(c){return c.charCodeAt(0)})};
async function inscreve(){var r=await navigator.serviceWorker.ready,s=await r.pushManager.getSubscription();if(!s)s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bin((await avisos({acao:"chave"})).pub)});var j=s.toJSON();await rpc("push_salvar",{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth})}
async function ativa(b){b.disabled=true;b.textContent="Ativando…";var p="default";try{p=await Notification.requestPermission();if(p==="granted"){await inscreve();toast("Avisos ativados neste aparelho ✓")}}catch(e){toast("Não foi possível ativar os avisos. Tente de novo.")}if(aberta&&!at)lista()}
/* convite para ativar os avisos: a cada 7 dias, até a pessoa ativar ou bloquear. O navegador só aceita o pedido a partir de um toque */
function convida(){return new Promise(function(fim){var K="abreu_avisos_"+ME,u=0;try{u=+localStorage.getItem(K)||0}catch(e){}
  if(!A||!Object.keys(PS).length||A.eu.id!==A.m.id||!temPush()||Notification.permission!=="default"||Date.now()-u<6048e5||document.querySelector(".mdl:not([hidden]),#tut"))return fim();
  try{localStorage.setItem(K,String(Date.now()))}catch(e){}
  var f=document.activeElement,d=document.createElement("div");d.className="mdl";d.id="avj";d.innerHTML='<div class="mbox" role="dialog" aria-modal="true" aria-labelledby="avT"><span class="avi">'+svg(SINO,30)+'</span><h3 id="avT">Receber avisos do chat?</h3><p>Quando alguém da equipe mandar mensagem, este aparelho avisa você, mesmo com o sistema fechado.</p><div class="mact"><button type="button" class="btn" id="avN">Agora não</button><button type="button" class="btn p" id="avS">Ativar avisos</button></div></div>';document.body.appendChild(d);
  var x=function(){document.removeEventListener("keydown",k,true);d.remove();if(f&&f.isConnected)f.focus({preventScroll:true});fim()},k=function(e){if(e.key==="Escape"){e.stopPropagation();x()}};document.addEventListener("keydown",k,true);
  $("#avN").onclick=x;$("#avS").onclick=async function(){$("#avN").disabled=true;await ativa(this);x()};$("#avS").focus({preventScroll:true})})}
async function desliga(){try{var r=await navigator.serviceWorker.getRegistration(),s=r&&r.pushManager&&await r.pushManager.getSubscription();if(s){await rpc("push_remover",{p_endpoint:s.endpoint});await s.unsubscribe()}}catch(e){}try{if(navigator.clearAppBadge)await navigator.clearAppBadge()}catch(e){}}
if("serviceWorker"in navigator)navigator.serviceWorker.addEventListener("message",function(e){if(e.data&&/^[0-9a-f-]{36}$/.test(e.data.chat||"")&&A)abre(e.data.chat)});

/* ---- início: chamado depois do login ---- */
window.CHAT={abre:abre,convida:convida,ocupado:function(){return aberta&&rasc()},lembra:lembra,naoLidas:naoLidas,_chegou:chegou,
 inicia:async function(){A=window.ACESSO;ME=A.m.id;ADM=A.m.papel!=="equipe";VER=A.eu.id!==A.m.id;
  var sair=A.sair;A.sair=async function(){await Promise.race([desliga(),new Promise(function(r){setTimeout(r,2500)})]);return sair()};
  var alvo=(/[#&]chat=([0-9a-f-]{36})/.exec(location.hash)||[])[1];if(alvo)history.replaceState(null,"",location.pathname);
  try{(await rpc("chat_pessoas")).forEach(function(p){PS[p.id]=p})}catch(e){bt.hidden=true;return}
  await atualiza();if(alvo&&PS[alvo])abre(alvo);else if(!VER&&!mob()){var g=null;try{g=JSON.parse(sessionStorage.getItem(CK)||"null")}catch(e){}if(g){var n1=g.b&&PS[g.b];abre(n1&&!g.so?g.b:null,true);if(n1&&g.so&&ADM&&PS[g.a]){modo="eq";conversa(g.a,g.b,true)}}}
  A.sb.channel("chat-sync").on("postgres_changes",{event:"INSERT",schema:"public",table:"chat"},function(p){chegou(p.new,true)}).on("postgres_changes",{event:"UPDATE",schema:"public",table:"chat"},function(p){chegou(p.new,false)}).subscribe(function(s){var v=s==="SUBSCRIBED";if(v&&!vivo)atualiza();vivo=v});
  setInterval(function(){if(!document.hidden&&Date.now()-ult>(vivo?120000:15000))atualiza()},5000);
  setInterval(lembra,15*60000);
  if(!VER&&temPush()&&Notification.permission==="granted")inscreve().catch(function(){})}};
})();
