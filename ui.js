/* Resumos e listas inteligentes de cada aba. Só apresenta: cálculos e gravação continuam no sistema. */
(function(){
"use strict";
var $=function(s){return document.querySelector(s)},n=num,E=esc,DIA=864e5;
var pode=function(p){return !window.ACESSO||ACESSO.pode(p)},soma=function(l,f){return l.reduce(function(a,x){return a+n(f(x))},0)};
var ha=function(t){var a=new Date(),b=new Date(t);a.setHours(0,0,0,0);b.setHours(0,0,0,0);return Math.max(0,Math.round((a-b)/DIA))},hd=function(k){return k===0?"hoje":k===1?"ontem":"há "+k+" dias"};
var pl=function(q,s,p){return q+" "+(q===1?s:p||s+"s")};
function kp(l){return'<div class="kp">'+l.filter(Boolean).map(function(x){var t=x.go?"button":"div";return"<"+t+(x.go?' type="button" data-kg="'+x.go+'"':"")+' class="'+(x.c||"")+'"><small>'+x.l+"</small><b"+(x.k?' class="'+x.k+'"':"")+">"+x.v+"</b>"+(x.s?"<span>"+x.s+"</span>":"")+"</"+t+">"}).join("")+"</div>"}
function antes(ref,id,html){var e=document.getElementById(id);if(!e){e=document.createElement("div");e.id=id;ref.before(e)}e.innerHTML=html;return e}
function chips(l,at,cb,e){var d=document.createElement("div");d.className="fch2";d.setAttribute("role","group");l.forEach(function(x){var b=document.createElement("button");b.type="button";b.className="btn"+(x[0]===at?" on":"");b.setAttribute("aria-pressed",String(x[0]===at));b.textContent=x[1];b.onclick=function(){cb(x[0])};d.appendChild(b)});e.appendChild(d)}
function barras(l,fmt){var m=Math.max.apply(null,l.map(function(x){return x[1]}).concat(1));return'<div class="br">'+l.map(function(x){return"<div><span>"+E(x[0])+'</span><div><i style="width:'+(x[1]/m*100).toFixed(1)+'%"></i></div><b>'+(fmt||R)(x[1])+"</b></div>"}).join("")+"</div>"}
document.addEventListener("click",function(e){var b=e.target.closest("[data-kg]");if(b){if(b.dataset.kg==="hist"){F.h="mes";F.t="";F.hn=60;$("#hsq").value=""}go(b.dataset.kg);scrollTo({top:0})}});

/* ---- Home: participação de cada vendedor nas vendas do mês ---- */
var CP=["#b08d57","#2f6f73","#c2603f","#5b6fb0","#7d8f45","#8a8178"];
function pizza(){var e=$("#hpie"),m=ymNow(),V={},eq=document.body.classList.contains("eqp"),eu=window.vendNome?vendNome():"",t=0,q=0;if(!e)return;
  S.hist.forEach(function(h){if(monthOf(h)!==m)return;var k=h.ven||"Sem vendedor",o=V[k]=V[k]||{n:k,v:0,q:0};o.v+=n(h.rec);o.q++;t+=n(h.rec);q++});
  var l=Object.values(V).filter(function(o){return o.v>0}).sort(function(a,b){return b.v-a.v});if(l.length>6){var r=l.splice(5);l.push({n:"Outros",v:soma(r,function(o){return o.v}),q:soma(r,function(o){return o.q})})}
  if(!l.length){e.innerHTML='<h2>Principais vendedores do mês</h2><p class="mu" style="margin:0">O gráfico aparece com a primeira venda do mês.</p>';return}
  var a=0,pt=function(x){var g=x*2*Math.PI-Math.PI/2;return(50+48*Math.cos(g)).toFixed(3)+" "+(50+48*Math.sin(g)).toFixed(3)},pc=function(o){return(o.v/t*100).toLocaleString("pt-BR",{maximumFractionDigits:1})+"%"};
  var fs=l.map(function(o,i){var f=o.v/t,s=f>.9999?'<circle data-i="'+i+'" cx="50" cy="50" r="48" fill="'+CP[i]+'"/>':'<path data-i="'+i+'" fill="'+CP[i]+'" d="M50 50L'+pt(a)+"A48 48 0 "+(f>.5?1:0)+" 1 "+pt(a+f)+'Z"/>';a+=f;return s}).join("");
  e.innerHTML='<h2>Principais vendedores do mês</h2><div class="pz"><svg viewBox="0 0 100 100" role="img" aria-label="'+E(l.map(function(o){return o.n+" "+pc(o)}).join(", "))+'">'+fs+'</svg><ul>'+l.map(function(o,i){return'<li data-i="'+i+'"><i style="background:'+CP[i]+'"></i><span><b>'+E(o.n)+(eu&&o.n===eu?' <em>você</em>':"")+"</b><small>"+pl(o.q,"venda")+(eq?"":" · "+R(o.v))+"</small></span><strong>"+pc(o)+"</strong></li>"}).join("")+"</ul></div>";
  var z=e.querySelector(".pz"),foca=function(x){var i=x&&x.dataset?x.dataset.i:null;z.classList.toggle("fo",i!=null);z.querySelectorAll("[data-i]").forEach(function(y){y.classList.toggle("at",y.dataset.i===i)})};
  z.onpointerover=function(ev){foca(ev.target.closest("[data-i]"))};z.onpointerleave=function(){foca(null)}}
/* ---- Home da equipe: só o que o acesso da pessoa permite ---- */
function equipe(){var ve=["calc","hist","rel-com","rel-com-all","rel-ven","rel-nf","orto"].some(pode),vp=pode("calc")||pode("pend"),k=$("#hk"),P=S.pend||[];
  k.querySelectorAll(".hkc").forEach(function(c){if(!(ve&&c.classList.contains("hkt"))&&!(vp&&c.dataset.kg==="pend"))c.remove()});
  k.hidden=!ve&&!vp;["#hpie","#hmeta"].forEach(function(s){$(s).hidden=!ve});if(!ve)$("#hdia").classList.add("sv");$("#hpend").hidden=!vp;$("#hplan").hidden=!pode("pend");
  var c=k.querySelector('[data-kg="pend"]');if(c&&!pode("pend")){var d=document.createElement("div");d.className="hkc";d.innerHTML=c.innerHTML;d.querySelector("i").remove();c.replaceWith(d);var b=$("#hpend>[data-kg]");if(b)b.remove()}
  if(!pode("calc"))document.querySelectorAll("#hpend [data-hp]").forEach(function(x){x.onclick=function(){go("pend");scrollTo({top:0})};x.onkeydown=function(ev){if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();x.onclick()}}})}

/* ---- Home: o que precisa de atenção ---- */
var _home=window.renderHome;window.renderHome=function(){_home();if(!$("#hat")){var d=document.createElement("div");d.id="hat";$("#hdia").after(d)}
  pizza();if(document.body.classList.contains("eqp")){$("#hat").innerHTML="";equipe();return}
  var v=(S.pend||[]).filter(function(x){return ha(cdt(x))>30}),c=window.crmResumo?crmResumo():{lem:0,esf:0},m=new Date().toISOString().slice(0,7),sc=S.hist.filter(function(h){return monthOf(h)===m&&comNF(h)&&!cpfOk(h.cpf)});
  $("#hat").innerHTML=kp([v.length&&{l:"Planejamentos parados",v:pl(v.length,"orçamento"),s:R(soma(v,function(x){return x.rec}))+" sem retorno há mais de 30 dias",c:"al",go:"pend"},c.env&&{l:"Lembretes de avaliação",v:pl(c.env,"paciente"),s:"avise pelo WhatsApp com um toque",c:"al",go:"leads"},c.lem&&{l:"Lembretes do CRM",v:pl(c.lem,"lembrete"),s:"para hoje ou atrasados",c:"al",go:"leads"},c.esf&&{l:"Leads esfriando",v:pl(c.esf,"lead"),s:"sem contato há 7 dias ou mais",c:"al",go:"leads"},sc.length&&{l:"Vendas do mês sem CPF",v:pl(sc.length,"venda"),s:"necessário para emitir a NF",c:"al",go:"rel-nf"}])};

/* os dados chegam depois da tela: atualiza o Home quando ele estiver aberto */
["updPend","renderInds"].forEach(function(f){var o=window[f],t;window[f]=function(){var r=o.apply(this,arguments);clearTimeout(t);t=setTimeout(function(){if(!$("#home").classList.contains("hide"))window.renderHome()},30);return r}});

/* ---- Planejamentos ---- */
var F={p:"rec",h:"mes",hn:60};
function linhas(sel,lista,extra){document.querySelectorAll(sel+" .prow").forEach(function(b){var k=b.dataset.pk||b.dataset.rk,L=lista.filter(function(x){return okey(x)===k});if(!L.length)return;var nm=b.querySelector("b").textContent,o=extra(L);b._o=o;
  b.innerHTML='<span class="pn"><b>'+E(nm)+"</b><span>"+pl(L.length,"orçamento")+" · "+E([...new Set(L.map(function(x){return x.procs}).filter(Boolean))].join(" / ")||"sem procedimentos")+'</span></span><span class="pv2">'+R(o.v)+'<span class="'+o.c+'">'+o.t+"</span></span>"})}
var _pend=window.renderPend;window.renderPend=function(){_pend();var all=S.pend||[],lst=!PV.id&&all.length,box=antes($("#ptab"),"pkp","");if(!lst)return;
  var g=grpBy(all),v=all.filter(function(x){return ha(cdt(x))>30});
  box.innerHTML=kp([{l:"Em aberto",v:R(soma(all,function(x){return x.rec})),s:pl(all.length,"orçamento")+" de "+pl(g.size,"paciente"),c:"m"},{l:"Parados há mais de 30 dias",v:pl(v.length,"orçamento"),s:v.length?R(soma(v,function(x){return x.rec})):"tudo em dia",c:v.length?"al":""},{l:"Valor médio",v:R(soma(all,function(x){return x.rec})/all.length),s:"por orçamento"}]);
  chips([["rec","Mais recentes"],["vel","Mais antigos"],["val","Maior valor"]],F.p,function(k){F.p=k;renderPend()},box);
  linhas("#ptab",all,function(L){var t=Math.max.apply(null,L.map(cdt)),d=ha(t);return{v:soma(L,function(x){return x.rec}),d:t,t:hd(d),c:d>30?"f":d>15?"q":"n"}});
  var rs=[].slice.call(document.querySelectorAll("#ptab .prow")),p=$("#ptab");rs.sort(function(a,b){return F.p==="val"?b._o.v-a._o.v:F.p==="vel"?a._o.d-b._o.d:b._o.d-a._o.d}).forEach(function(r){p.appendChild(r)})};
$("#pq").oninput=function(){renderPend()};
var _rep=window.renderRep;window.renderRep=function(){_rep();var all=S.rep||[],box=antes($("#rptab"),"rpkp","");if(RV.id||!all.length)return;var m=Date.now()-30*DIA,u=all.filter(function(x){return(x.rts||0)>m});
  box.innerHTML=kp([{l:"Valor reprovado",v:R(soma(all,function(x){return x.rec})),s:pl(all.length,"orçamento"),c:"m"},{l:"Últimos 30 dias",v:R(soma(u,function(x){return x.rec})),s:pl(u.length,"orçamento")}]);
  linhas("#rptab",all,function(L){return{v:soma(L,function(x){return x.rec}),t:"reprovado "+hd(ha(Math.max.apply(null,L.map(function(x){return x.rts||0})))),c:""}})};
$("#rq").oninput=function(){renderRep()};

/* ---- Histórico ---- */
var hq2=window.renderHist;window.renderHist=function(){var CT=window.ortoHist?ortoHist():[],ORT=function(h){return !!(h.orto||h.ctr)};if(!S.hist.length&&!CT.length){hq2();antes($("#htab"),"hkp","");return}
  var q=hq(),luc=pode("lucro"),h0=new Date(),ym=function(k){var d=new Date(h0.getFullYear(),h0.getMonth()+k,1);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")},lim=Date.now()-90*DIA;
  var L=S.hist.map(function(h,i){return{h:h,i:i,d:hDv(h)}}).concat(CT.map(function(h){return{h:h,i:-1,d:h.dv}})).filter(function(o){if(F.t==="orto"?!ORT(o.h)&&!temOL(o.h):F.t==="proc"&&ORT(o.h))return false;if(q)return nmK(o.h.pac).includes(q);var m=o.d.slice(0,7);return F.h==="mes"?m===ym(0):F.h==="ant"?m===ym(-1):F.h==="90"?new Date(o.d+"T12:00").getTime()>=lim:true}).sort(function(a,b){return b.d.localeCompare(a.d)||(b.h.ts||0)-(a.h.ts||0)});
  var LR=L.filter(function(o){return !o.h.ctr}),t=soma(LR,function(o){return o.h.rec}),lu=soma(LR,function(o){return o.h.lucro}),box=antes($("#htab"),"hkp",L.length?kp([{l:q?"Encontrado":"Faturado",v:R(t),s:pl(LR.length,"lançamento"),c:"m"},L.length>LR.length?{l:"Pendente de ortodontia",v:R(soma(L,function(o){return o.h.ctr?o.h.rec:0})),s:"não conta no faturado"}:{l:"Ticket médio",v:R(LR.length?t/LR.length:0)},luc&&{l:"Lucro líquido",v:R(lu),k:lu>=0?"pos":"neg",s:t?"margem de "+(lu/t*100).toFixed(0)+"%":""}]):"");
  if(!q)chips([["mes","Este mês"],["ant","Mês passado"],["90","Últimos 90 dias"],["tudo","Tudo"]],F.h,function(k){F.h=k;F.hn=60;renderHist()},box);if(CT.length||S.hist.some(function(h){return h.orto||temOL(h)}))chips([["","Todas as vendas"],["proc","Procedimentos"],["orto","Ortodontia"]],F.t||"",function(k){F.t=k;F.hn=60;renderHist()},box);
  var M={};L.forEach(function(o){var k=o.d.slice(0,7);(M[k]=M[k]||[]).push(o)});var ult="";
  $("#htab").innerHTML=L.length?L.slice(0,F.hn).map(function(o){var h=o.h,k=o.d.slice(0,7),c="";if(k!==ult){ult=k;c='<div class="hm">'+ymLbl(k)+"<span>"+pl(M[k].filter(function(z){return !z.h.ctr}).length,"lançamento")+" · "+R(soma(M[k].filter(function(z){return !z.h.ctr}),function(z){return z.h.rec}))+"</span></div>"}
    return c+'<div class="hr'+(h.ctr?" hpd":"")+'" role="button" tabindex="0" data-ho="'+(h.ctr?"c:"+h.ctr:o.i)+'" aria-label="Abrir venda de '+E(h.pac||"-")+'"><div class="d">'+o.d.slice(8)+"<small>"+MESES[+o.d.slice(5,7)-1]+'</small></div><div class="p"><b>'+E(h.pac||"-")+"</b><span>"+E(payTxt(h))+(h.imp?"":" · sem imposto")+'</span></div><div class="o">'+(ORT(h)?'<i class="hto">Ortodontia</i>':"")+(window.ortoMix&&ortoMix(h)?'<i class="hto mx">Venda mista</i>':"")+E(h.procs||"")+(h.ven?"<span>Vendido por "+E(h.ven)+"</span>":"")+'</div><div class="v">'+R(n(h.rec))+(h.ctr?'<span class="pend">Pendente</span><span>'+h.pd+"</span>":luc?'<span class="'+(n(h.lucro)>=0?"pos":"neg")+'">lucro '+R(n(h.lucro))+"</span>":"")+'</div>'+(h.ctr?"<span></span>":'<button class="btn x" type="button" data-h="'+o.i+'" aria-label="Excluir venda de '+E(h.pac||"-")+'">✕</button>')+"</div>"}).join("")+(L.length>F.hn?'<button class="btn" type="button" id="hmais" style="width:100%;margin-top:14px">Mostrar mais '+Math.min(60,L.length-F.hn)+"</button>":""):'<p class="mu" style="margin:0">'+(q?"Nenhum paciente encontrado.":"Nenhuma venda neste período.")+"</p>";
  var e=$("#htab");if($("#hmais"))$("#hmais").onclick=function(){F.hn+=60;renderHist()};
  e.querySelectorAll("[data-ho]").forEach(function(r){var ab=function(){var k=r.dataset.ho;if(k.indexOf("c:")===0)ortoAbre(k.slice(2));else openHist(k)};r.onclick=ab;r.onkeydown=function(v){if(v.key==="Enter"&&v.target===r)ab()}});
  e.querySelectorAll("[data-h]").forEach(function(b){b.onclick=async function(v){v.stopPropagation();var x=S.hist[b.dataset.h],tr=x&&window.ortoTrava?ortoTrava(x):"";if(tr){toast(tr);return}if(!x||!await askConfirm("Excluir esta venda?","Excluir esta venda do histórico?\n\n"+(x.pac||"-")+" — "+(x.d||"")+" — "+R(n(x.rec))+(window.ortoLigado&&ortoLigado(x)?"\n\nO contrato de ortodontia desta venda também sai da gestão.":"")+"\n\nEssa ação não pode ser desfeita."))return;S.hist=S.hist.filter(function(y){return y.id!==x.id});localSave();cloudDel(x);renderHist()}})};
$("#hsq").oninput=function(){F.hn=60;renderHist()};

/* ---- Comissões e Vendas ---- */
function mes(k){return ymAdd(ymNow(),k)}
var _rel=window.renderRel;window.renderRel=function(){_rel();var b=$("#rbody"),de=$("#rdeM").value,ate=$("#raM").value,c=$("#rbody>.card");
  var at=de===mes(0)&&ate===mes(0)?"0":de===mes(-1)&&ate===mes(-1)?"1":de===mes(-2)&&ate===mes(0)?"3":de===mes(0).slice(0,4)+"-01"&&ate===mes(0)?"a":"",x=antes($("#rel .g2"),"relc","");
  chips([["0","Este mês"],["1","Mês passado"],["3","Últimos 3 meses"],["a","Este ano"]],at,function(k){$("#rdeM").value=k==="a"?mes(0).slice(0,4)+"-01":k==="1"?mes(-1):k==="3"?mes(-2):mes(0);$("#raM").value=k==="1"?mes(-1):mes(0);arqView=null;window.renderRel()},x);
  if(!c||(de&&ate&&de>ate))return;var d=document.createElement("div");
  if(rmode==="com"){var ds=getCom().ds;if(!ds.length)return;var t=soma(ds,function(g){return g.totCom}),pr=arqView?0:soma(projData(ate),function(g){return g.totCom});
    d.innerHTML=kp([{l:"Total de comissões",v:R(t),s:ds.length>1?pl(ds.length,"pessoa"):E(ds[0].name),c:"m"},pr>0&&{l:"Previsto para os próximos meses",v:R(pr),s:"parcelas de boleto a vencer"}])+(ds.length>1?'<div class="card"><h2>Comissão por pessoa</h2>'+barras(ds.map(function(g){return[g.name,g.totCom]}).sort(function(a,z){return z[1]-a[1]}))+"</div>":"");
    [].forEach.call(b.children,function(k){var s=k.querySelector&&k.querySelector(".ln.tot span");if(s&&s.textContent==="Total de comissões")k.remove()})}
  else{var vs=venData(de,ate),H=[].concat.apply([],vs.map(function(v){return v.rows}));if(!H.length)return;var tt=soma(H,function(h){return h.rec}),lu=soma(H,function(h){return h.lucro}),P={},V={};
    H.forEach(function(h){(h.lines&&h.lines.length?h.lines:[{p:h.procs||"-",v:h.rec}]).forEach(function(l){var q=nomeP(l.p);P[q]=(P[q]||0)+n(l.v)});var k=h.ven||"Sem vendedor";V[k]=(V[k]||0)+n(h.rec)});var top=function(o){return Object.entries(o).filter(function(z){return z[1]>0}).sort(function(a,z){return z[1]-a[1]}).slice(0,6)};
    d.innerHTML=kp([{l:"Total vendido",v:R(tt),s:pl(H.length,"venda"),c:"m"},{l:"Ticket médio",v:R(tt/H.length)},$("#rlucro").checked&&{l:"Lucro líquido",v:R(lu),k:lu>=0?"pos":"neg",s:"margem de "+(lu/tt*100).toFixed(0)+"%"}])+'<div class="two"><div class="card"><h2>Procedimentos que mais venderam</h2>'+barras(top(P))+'</div><div class="card"><h2>Vendas por vendedor</h2>'+barras(top(V))+"</div></div>";c.remove()}
  b.prepend(d)};
$("#rlucro").onchange=function(){window.renderRel()};

/* ---- Vendas a emitir NF ---- */
var _nf=window.renderNF;window.renderNF=function(){_nf();var g=nfGroups(),sc=g.filter(function(o){return !cpfOk(o.cpf)});antes($("#nftab"),"nkp",g.length?kp([{l:"Total a emitir",v:R(soma(g,function(o){return o.tot})),s:pl(g.length,"paciente"),c:"m"},{l:"Sem CPF válido",v:pl(sc.length,"paciente"),s:sc.length?"complete antes de enviar ao contador":"tudo certo",c:sc.length?"al":""}]):"")};
$("#nfq").oninput=function(){renderNF()};

/* ---- Custo por procedimento ---- */
function mini(p,k){var h=$("#pc"+k+" .phd");if(!h)return;var K=pkpi(p),m=h.querySelector(".pmini");if(!m){m=document.createElement("span");m.className="pmini";h.querySelector(".ptt").after(m)}m.innerHTML=K.pr?"<b>"+R(K.pr)+'</b><span class="'+(K.lu>=0?"pos":"neg")+'">margem '+K.mg.toFixed(0)+"%</span>":"<b>—</b>sem preço"}
var _cus=window.renderCustos,cq="";window.renderCustos=function(){_cus();ALL.forEach(mini);document.querySelectorAll("#ctab [data-ed]").forEach(function(b){b.onclick=function(e){e.stopPropagation();editaProc(b.dataset.ed)}});var g=$("#ctab .pgrid");if(!g)return;var d=document.createElement("div");d.className="srch";d.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" placeholder="Buscar procedimento" aria-label="Buscar procedimento" autocomplete="off">';g.before(d);
  var i=d.querySelector("input"),f=function(){cq=i.value;ALL.forEach(function(p,k){var c=$("#pc"+k);if(c)c.style.display=nmK(p).includes(nmK(cq))?"":"none"})};i.value=cq;i.oninput=f;f()};
/* editar procedimento: ao mudar o nome, tudo o que é dele acompanha e o nome antigo continua reconhecido */
function troca(a,b){var m=isM(a),d=pDente(a);["custos","horas","cad","h1","h2","hp","marg","mult","preco","spec","grp"].forEach(function(k){var o=S[k];if(o&&typeof o==="object"&&a in o){o[b]=o[a];delete o[a]}});
  (S.extra||[]).forEach(function(x){if(x.n===a)x.n=b});var r=S.ren=Object.assign({},S.ren);Object.keys(r).forEach(function(k){if(r[k]===a)r[k]=b});r[a]=b;delete r[b];
  if(!S.spec[b])S.spec[b]={n:b,pt:"fixo",pv:0,ins:[]};S.spec[b].n=b;S.spec[b].dente=d;S.mult=S.mult||{};S.mult[b]=m;lines.forEach(function(l){if(l.p===a)l.p=b});if(window.pcOpen&&pcOpen.delete(a))pcOpen.add(b)}
window.editaProc=function(p){var g0=(Object.entries(PROCS).find(function(x){return x[1].includes(p)})||[""])[0],gs=Object.keys(PROCS),sp=SP(p),foco=document.activeElement,d=document.createElement("div"),vz=function(v){return n(v)?String(n(v)):""};d.className="mdl";d.id="epm";
  d.innerHTML='<form class="mbox" role="dialog" aria-modal="true" aria-labelledby="epT" novalidate><h3 id="epT">Editar procedimento</h3><label for="epN">Nome</label><input id="epN" maxlength="80" autocomplete="off" value="'+E(p)+'"><p class="neg" id="epE" role="alert"></p><label for="epG">Cadeira</label><select id="epG">'+gs.map(function(g){return"<option"+(g===g0?" selected":"")+">"+E(g)+"</option>"}).join("")+'</select><div class="g2"><div><label for="epP">Preço de venda</label><div class="mn"><input id="epP" type="number" step="any" min="0" inputmode="decimal" placeholder="0,00" value="'+vz(sp.pv)+'"></div></div><div><label for="epC">Custo base (material, laboratório)</label><div class="mn"><input id="epC" type="number" step="any" min="0" inputmode="decimal" placeholder="0,00" value="'+vz(S.custos[p])+'"></div></div></div><label class="rgc"><input type="checkbox" id="epQ"'+(isM(p)?" checked":"")+'> Permite quantidade na venda</label><label class="rgc"><input type="checkbox" id="epD"'+(pDente(p)?" checked":"")+'> Pede o número do dente</label><p class="mu">Insumos e horas de cadeira continuam no cartão do procedimento. Vendas já feitas não mudam de valor.</p><div class="mact"><button type="button" class="btn" id="epX">Cancelar</button><button type="submit" class="btn p">Salvar</button></div></form>';
  document.body.appendChild(d);var fim=function(){removeEventListener("keydown",tc,true);d.remove();if(foco&&foco.isConnected)foco.focus({preventScroll:true})},tc=function(e){if(e.key==="Escape"){e.stopPropagation();fim()}else if(e.key==="Tab"){var f=[].slice.call(d.querySelectorAll("input,select,button")),i=f.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===f.length-1){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}}};
  addEventListener("keydown",tc,true);$("#epX").onclick=fim;d.onclick=function(e){if(e.target===d)fim()};$("#epN").select();
  d.querySelector("form").onsubmit=function(e){e.preventDefault();var b=$("#epN").value.replace(/["<>|]/g,"").replace(/\s+/g," ").trim(),er="";
    if(!b)er="Informe o nome.";else if(b!==p&&(ALL.some(function(x){return x!==p&&nmK(x)===nmK(b)})||b===ORTL))er="Já existe um procedimento com esse nome.";else if(b!==p&&(S.ren||{})[b]&&nomeP(b)!==p)er="Esse nome já foi usado por “"+nomeP(b)+"”. Escolha outro.";
    if(er){$("#epE").textContent=er;$("#epN").focus();return}
    var gr=$("#epG").value,q=$("#epQ").checked,dn=$("#epD").checked,pv=n($("#epP").value),cb=n($("#epC").value);if(b!==p)troca(p,b);
    if(!S.spec[b])S.spec[b]={n:b,pt:"fixo",pv:0,ins:[]};var s=S.spec[b];s.pv=pv;if(cb||S.custos[b])S.custos[b]=cb;if(dn!==pDente(b))s.dente=dn;S.mult=S.mult||{};if(q!==isM(b))S.mult[b]=q;
    if(gr!==g0){var ex=(S.extra||[]).find(function(x){return x.n===b});if(ex)ex.g=gr;else{S.grp=Object.assign({},S.grp);S.grp[b]=gr}s.cat=gr}
    save();build();if(cq&&!nmK(b).includes(nmK(cq)))cq="";renderCustos();renderLines();if(window.atalhosVenda)atalhosVenda();fim();toast("Procedimento atualizado ✓");var c=$("#pc"+ALL.indexOf(b));if(c)c.scrollIntoView({block:"center"})}};
var _uc=window.updCard;window.updCard=function(p){_uc(p);mini(p,ALL.indexOf(p))};
if($("#ctab .pcard"))renderCustos();

/* ---- Vender: total sempre à vista ---- */
{var bar=$("#calc .actbar"),lv=document.createElement("div");lv.className="liv";lv.setAttribute("aria-live","off");bar.prepend(lv);
 var ao=function(){var o={};try{o=JSON.parse($("#out").dataset.s||"{}")}catch(e){}if(!(n(o.rec)>0)){lv.innerHTML="";return}var p=$("#pay").value,q=n(o.np)||1;lv.innerHTML="<b>"+R(n(o.ev)+n(o.maq))+"</b><span>"+(n(o.ev)>0?"entrada de "+R(n(o.ev))+" + ":"")+(q>1?q+"x de "+R(n(o.maq)/q):n(o.ev)>0?R(n(o.maq)):"à vista")+" · "+E(p)+"</span>"};
 var cb=document.createElement("button");cb.type="button";cb.id="cbar";cb.hidden=true;$("#calc").appendChild(cb);var perto=false,at=function(){cb.hidden=perto||!lv.firstChild;if(lv.firstChild)cb.innerHTML="<span><b>"+lv.querySelector("b").textContent+"</b>"+E(lv.querySelector("span").textContent)+"</span><i>Fechar venda ↓</i>"};
 cb.onclick=function(){if(window.vendePasso)vendePasso(4);bar.scrollIntoView({block:"end",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})};if(window.IntersectionObserver)new IntersectionObserver(function(e){perto=e[0].isIntersecting;at()}).observe(bar);new MutationObserver(at).observe(lv,{childList:true});
 new MutationObserver(ao).observe($("#out"),{attributes:true,attributeFilter:["data-s"]});ao()}

/* ---- Celular: tabelas dos relatórios em fichas ---- */
var _r2=window.renderRel;window.renderRel=function(){_r2();document.querySelectorAll("#rbody table").forEach(function(t){var th=[].map.call(t.querySelectorAll("th"),function(x){return x.textContent});if(th.indexOf("Paciente")<0)return;t.classList.add("fic");t.querySelectorAll("tr").forEach(function(r){[].forEach.call(r.querySelectorAll("td"),function(c,k){var h=th[k];if(h==="Paciente")c.classList.add("fp");else if(h==="Venda"||h==="Comissão")c.classList.add("fv");else c.dataset.l=h})})})};

/* ---- Celular: barra de navegação embaixo ---- */
var ic={home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',calc:'<path d="M12 5v14M5 12h14"/>',pend:'<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',hist:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',leads:'<path d="M3 5h18l-7 8v6l-4-2v-4z"/>',fluxo:'<path d="M4 8h14l-3-3M20 16H6l3 3"/>',mais:'<path d="M4 6h16M4 12h16M4 18h16"/>'},sv=function(k){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ic[k]+"</svg>"};
window.montaTabs=function(pode){var t=$("#tabs");if(!t){t=document.createElement("div");t.id="tabs";t.setAttribute("role","navigation");t.setAttribute("aria-label","Navegação rápida");document.body.appendChild(t)}
  var l=[["home","Home"],["pend","Planejamentos"],["calc","Vendas"],["leads","CRM"],["fluxo","Fluxo"]].filter(function(x){return pode(x[0])||x[0]==="calc"&&pode("hist")});if(pode("calc"))l=l.filter(function(x){return x[0]!=="fluxo"});l=l.slice(0,4);
  t.innerHTML=l.map(function(x){return'<button type="button" data-t="'+x[0]+'"'+(x[0]==="calc"?' class="vd"':"")+">"+(x[0]==="calc"?"<i>"+sv("calc")+"</i>":sv(x[0]))+"<span>"+x[1]+"</span>"+(x[0]==="pend"?"<em></em>":"")+"</button>"}).join("")+'<button type="button" data-t="mais">'+sv("mais")+"<span>Menu</span></button>";
  t.querySelectorAll("button").forEach(function(b){b.onclick=function(){if(b.dataset.t==="mais"){sbSet(true);return}go(b.dataset.t);scrollTo({top:0})}});marca();conta()};
function marca(){var a=$('#topnav [data-go][aria-current="page"]'),v=a&&a.dataset.go,ach=false;document.querySelectorAll("#tabs button").forEach(function(b){var o=b.dataset.t===v;ach=ach||o;b.classList.toggle("on",o)});var m=$('#tabs [data-t="mais"]');if(m)m.classList.toggle("on",!ach)}
function conta(){var e=$("#tabs em");if(e)e.textContent=$("#pcnt").textContent>0?$("#pcnt").textContent:""}
new MutationObserver(marca).observe($("#topnav"),{attributes:true,subtree:true,attributeFilter:["aria-current"]});new MutationObserver(conta).observe($("#pcnt"),{childList:true});
/* com o teclado aberto, a barra sai da frente */
var cmp=function(e){return e.target.matches&&e.target.matches("input:not([type=checkbox]):not([type=radio]):not([type=date]):not([type=month]):not([type=file]),textarea")};
document.addEventListener("focusin",function(e){if(cmp(e))document.body.classList.add("digit")});document.addEventListener("focusout",function(){setTimeout(function(){var a=document.activeElement;if(!a||!cmp({target:a}))document.body.classList.remove("digit")},120)});
})();
