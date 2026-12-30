/* Rotina do dia: saudação no primeiro acesso, afazeres com check e o painel da administração com a lista de cada pessoa. */
(function(){
"use strict";
var $=function(s){return document.querySelector(s)},E=esc,A,L=[],G=[],D=null,ab={},ed=false,ok=false;
var hj=function(){return new Date().toLocaleDateString("sv")},adm=function(){return A.m.papel!=="equipe"},vendo=function(){return A.m.id};
async function rpc(n,p){var o=await A.sb.rpc(n,p||{});if(o.error)throw o.error;return o.data}
var oi=function(){var h=new Date().getHours();return h<12?"Bom dia":h<18?"Boa tarde":"Boa noite"},nome=function(){return A.m.tratamento||A.m.nome},pl=function(n,s,p){return n+" "+(n===1?s:p)};
async function carrega(){try{L=await rpc("tarefas_lista",{p_dia:D});ok=true}catch(e){ok=false;return}pinta()}
var min=function(m){return L.filter(function(t){return t.m===m})},feitas=function(l){return l.filter(function(t){return t.ok}).length};
function item(t,e){return'<li class="afi'+(t.ok?" ok":"")+'"><label><input type="checkbox" data-t="'+t.id+'"'+(t.ok?" checked":"")+(D?" disabled":"")+"><span>"+E(t.txt)+"</span></label>"+(t.ok?"<small>"+new Date(t.ok).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})+"</small>":"")+(e?'<button type="button" class="lnk" data-ed="'+t.id+'">Editar</button><button type="button" class="lnk" data-rm="'+t.id+'" aria-label="Remover '+E(t.txt)+'">Remover</button>':"")+"</li>"}
var barra=function(l){var f=feitas(l),p=l.length?f/l.length*100:0;return'<div class="pbar afb" role="progressbar" aria-valuemin="0" aria-valuemax="'+l.length+'" aria-valuenow="'+f+'" aria-label="Tarefas feitas"><i style="width:'+p+"%;background:"+(p>=100?"#3e8a55":"var(--gold)")+'"></i></div>'};
function pinta(){var h=$("#home"),m=min(vendo()),e=$("#afz");if(!h)return;
  if(!e){e=document.createElement("div");e.id="afz";e.className="card";$("#home .hhero").after(e);e.addEventListener("change",marca)}
  e.hidden=!m.length||!!D;if(m.length&&!D)e.innerHTML='<div class="afh"><h2>Afazeres de hoje</h2><span>'+(feitas(m)===m.length?"Tudo feito ✓":feitas(m)+" de "+m.length)+"</span></div>"+barra(m)+'<ul class="afl">'+m.map(function(t){return item(t)}).join("")+"</ul>";
  if(adm()&&!document.body.classList.contains("eqp"))time();janela()}
/* administração: a lista de cada colaborador */
function time(){var e=$("#afe");if(!e){e=document.createElement("div");e.id="afe";e.className="card";$("#hpend").before(e);e.addEventListener("change",marca);e.addEventListener("click",clica);e.addEventListener("submit",nova);e.addEventListener("toggle",function(x){if(x.target.dataset.m)ab[x.target.dataset.m]=x.target.open},true)}
  if(e.contains(document.activeElement)&&/^(text|)$/.test(document.activeElement.type||"-")&&document.activeElement.value)return;
  var d=D||hj(),dt=new Date(d+"T12:00");
  e.innerHTML='<div class="afh"><h2>Afazeres da equipe</h2><div class="afn"><button type="button" class="btn" data-d="-1" aria-label="Dia anterior">‹</button><b>'+(D?dt.toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"}):"Hoje")+'</b><button type="button" class="btn" data-d="1" aria-label="Próximo dia"'+(D?"":" disabled")+">›</button>"+'</div></div>'+G.map(function(p){var l=min(p.id),f=feitas(l);return'<details class="afp" data-m="'+p.id+'"'+(ab[p.id]?" open":"")+"><summary><b>"+E(p.nome)+"</b><span>"+(l.length?f===l.length?"Tudo feito ✓":f+" de "+l.length:"Sem tarefas")+"</span>"+(l.length?barra(l):"")+"</summary>"+(l.length?'<ul class="afl">'+l.map(function(t){return item(t,!D)}).join("")+"</ul>":"")+(D?"":'<form class="afq" data-m="'+p.id+'"><input maxlength="200" placeholder="Nova tarefa diária" aria-label="Nova tarefa para '+E(p.nome)+'"><button class="btn" type="submit">Adicionar</button></form>')+"</details>"}).join("")}
async function marca(ev){var c=ev.target,i=+c.dataset.t,t=L.find(function(x){return x.id===i});if(!t)return;var a=t.ok;t.ok=c.checked?new Date().toISOString():null;pinta();var f=document.activeElement===document.body&&document.querySelector('[data-t="'+i+'"]');if(f)f.focus({preventScroll:true});
  try{await rpc("tarefa_marca",{p_id:i,p_ok:!!t.ok})}catch(e){t.ok=a;pinta();toast("Não foi possível salvar. Tente de novo.")}}
async function clica(ev){var b=ev.target.closest("[data-d],[data-rm],[data-ed]");if(!b)return;
  if(b.dataset.d){var d=new Date((D||hj())+"T12:00");d.setDate(d.getDate()+ +b.dataset.d);var n=d.toLocaleDateString("sv");D=n>=hj()?null:n;await carrega();return}
  var t=L.find(function(x){return x.id===+(b.dataset.rm||b.dataset.ed)});if(!t)return;
  if(b.dataset.ed){var li=b.closest("li");li.innerHTML='<form class="afq" data-id="'+t.id+'" data-m="'+t.m+'"><input maxlength="200" aria-label="Tarefa" value="'+E(t.txt)+'"><button class="btn" type="submit">Salvar</button></form>';li.querySelector("input").select();return}
  if(!await askConfirm("Remover tarefa?",'"'+t.txt+'" sai da lista a partir de hoje.'))return;try{await rpc("tarefa_apagar",{p_id:t.id})}catch(e){toast("Não foi possível remover.")}carrega()}
async function nova(ev){ev.preventDefault();var f=ev.target,i=f.querySelector("input"),v=i.value.trim();if(!v){i.focus();return}f.querySelector("button").disabled=true;try{await rpc("tarefa_salvar",{p_membro:f.dataset.m,p_txt:v,p_id:f.dataset.id?+f.dataset.id:null})}catch(e){toast(e.message||"Não foi possível salvar.");f.querySelector("button").disabled=false;return}
  i.value="";var m=f.dataset.m,ad=!f.dataset.id;await carrega();if(ad){var x=$('#afe .afq[data-m="'+m+'"]:not([data-id]) input');if(x)x.focus({preventScroll:true})}}

/* ---- saudação do dia ---- */
var jn=null,fimJ=null;
function fatos(){var r=[],p=A.pode,P=S.pend||[];if(document.body.classList.contains("soorto"))return r;
  if((p("pend")||p("calc"))&&P.length)r.push(["pend",pl(P.length,"planejamento em aberto","planejamentos em aberto")]);
  if(p("leads")&&window.crmResumo){var c=crmResumo();if(c.env)r.push(["leads",pl(c.env,"lembrete de avaliação para enviar","lembretes de avaliação para enviar")]);if(c.lem)r.push(["leads",pl(c.lem,"lembrete do CRM para hoje","lembretes do CRM para hoje")]);if(c.esf)r.push(["leads",pl(c.esf,"lead sem contato há 7 dias ou mais","leads sem contato há 7 dias ou mais")])}
  var n=window.CHAT?CHAT.naoLidas():0;if(n)r.push(["chat",pl(n,"mensagem não lida no chat","mensagens não lidas no chat")]);return r}
function janela(){if(!jn)return;var m=min(vendo()),f=fatos(),eq=adm()&&!document.body.classList.contains("eqp")?G.filter(function(p){return min(p.id).length}):[];
  jn.querySelector(".bdc").innerHTML=(m.length?'<h4>Seus afazeres de hoje</h4><ul class="afl">'+m.map(function(t){return item(t)}).join("")+"</ul>":"")+(f.length?"<h4>"+(m.length?"Para acompanhar":"Para acompanhar hoje")+'</h4><div class="bdf">'+f.map(function(x){return'<button type="button" class="btn" data-ir="'+x[0]+'">'+E(x[1])+"</button>"}).join("")+"</div>":"")+(eq.length?'<h4>Afazeres da equipe</h4><ul class="bde">'+eq.map(function(p){var l=min(p.id);return"<li><span>"+E(p.nome)+"</span><b>"+feitas(l)+" de "+l.length+"</b></li>"}).join("")+"</ul>":"")||'<p class="mu">Tenha um ótimo dia de trabalho!</p>'}
function sauda(){return new Promise(function(r){fimJ=r;var foco=document.activeElement;jn=document.createElement("div");jn.className="mdl";jn.id="bdj";jn.innerHTML='<div class="mbox" role="dialog" aria-modal="true" aria-labelledby="bdT"><p class="bdd">'+E(new Date().toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"}))+'</p><h3 id="bdT">'+oi()+", "+E(nome())+'!</h3><div class="bdc"></div><button type="button" class="btn p" id="bdO">Começar o dia</button></div>';document.body.appendChild(jn);
  var x=function(ir){document.removeEventListener("keydown",k,true);var j=jn;jn=null;j.remove();if(foco&&foco.isConnected)foco.focus({preventScroll:true});r();if(ir==="chat")CHAT.abre();else if(ir){go(ir);scrollTo({top:0})}},k=function(e){if(e.key==="Escape"){e.stopPropagation();x()}};document.addEventListener("keydown",k,true);
  jn.addEventListener("change",marca);jn.addEventListener("click",function(e){var b=e.target.closest("[data-ir]");if(b)x(b.dataset.ir);else if(e.target.id==="bdO"||e.target===jn)x()});janela();$("#bdO").focus({preventScroll:true})})}
window.ROTINA={carrega:function(){if(ok||A)carrega()},rever:function(){return sauda()},
 /* devolve quando a saudação (se houver) foi fechada */
 inicia:async function(visivel){A=window.ACESSO;var pr=false;if(adm())try{G=(await rpc("chat_pessoas")).filter(function(p){return p.ativo&&p.id!==A.m.id})}catch(e){}
  if(visivel()&&!document.querySelector(".mdl:not([hidden]),#tut"))try{pr=await rpc("primeiro_acesso",A.eu.id===A.m.id?{}:{p_como:A.m.id})===true}catch(e){}
  await carrega();if(!pr)return;for(var i=0;i<20&&window.cfirst!==false&&!document.body.classList.contains("soorto");i++)await new Promise(function(r){setTimeout(r,200)});await sauda()}};
document.addEventListener("visibilitychange",function(){if(!document.hidden&&A&&!D)carrega()});
})();
