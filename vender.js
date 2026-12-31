/* Tela Vender: coluna dos procedimentos, atalhos, vendedor pelo login e lista do que falta. Só apresenta: cálculos e gravação continuam no sistema. */
(function(){
"use strict";
var $=function(s){return document.querySelector(s)},E=esc,vg=$("#vg"),vr=$("#vgr"),calmo=matchMedia("(prefers-reduced-motion:reduce)");

/* ---- vendedor: quem está logado. Só a proprietária e o administrador escolhem outra pessoa ---- */
var eu=function(){return window.ACESSO?ACESSO.m:null};
window.vendTrava=function(){var m=eu();return !!m&&m.papel==="equipe"};
window.vendNome=function(){var m=eu();return m&&m.com_nome||""};
function poeVen(n){var s=$("#ven");if(n&&![].some.call(s.options,function(o){return o.value===n}))s.add(new Option(n,n));s.value=n||""}
function vend(novo){var t=vendTrava(),n=vendNome(),s=$("#ven");if(novo)poeVen(n);s.disabled=t;var e=$("#venN");e.hidden=!t;if(t)e.textContent=s.value===n&&n?"Preenchido pelo seu login.":s.value?"Vendedor já registrado neste orçamento.":"Seu login não tem nome nas comissões."}
window.vendInicia=function(){if(!editHist&&!editPend&&!$("#ven").value)vend(true);else vend()};
var _ri=window.renderIndSel;window.renderIndSel=function(){var v=$("#ven").value;_ri.apply(this,arguments);if(v)poeVen(v);vendInicia()};
var _rs=window.resetSale;window.resetSale=function(){var r=_rs.apply(this,arguments);vend(true);VIU={};TX=false;$("#mop").open=false;if(window.vendePasso)vendePasso(1,true);$("#pacA").hidden=true;atalhos();sinc();return r};
["openPend","openHist"].forEach(function(f){var o=window[f];window[f]=function(id,obj){var r=o.apply(this,arguments),v=obj?obj.ven:editPend?((S.pend||[]).find(function(x){return x.id===editPend})||{}).ven:editHist?((S.hist||[]).find(function(x){return x.id===editHist})||{}).ven:"";
  if(v&&$("#ven").value!==v){poeVen(v);calc()}/* orçamento sem vendedor: assume quem está fechando; venda já fechada não muda de dono */
  if(editPend&&!v&&vendTrava()){poeVen(vendNome());calc()}vend();VIU={1:1,2:1,3:1};vendePasso(4,true);sinc();return r}});
$("#clyes").addEventListener("click",function(){if(vendTrava()&&!editHist&&!editPend){vend(true);calc()}});

/* ---- procedimentos: a coluna da direita abre ao adicionar ---- */
var qtd=0,VIU={},AT=1,OC=false;try{OC=sessionStorage.getItem("abreu_ocv")==="1"}catch(e){}
/* ocultar valores: some o bloco inteiro de valor de cada procedimento e fica só o que vai ser feito. Nada muda no cálculo */
function embrulha(){document.querySelectorAll("#lines .pair,#lines #ofN").forEach(function(e){if(e.parentNode.parentNode.classList.contains("pvl"))return;var a=document.createElement("div"),b=document.createElement("div");a.className="pvl";e.before(a);a.append(b);b.append(e)});
  document.querySelectorAll("#lines [data-xc]").forEach(function(e){var d=e.closest(".pdf>div");if(d)d.classList.add("pvc")})}
function oculta(){vr.classList.toggle("ocv",OC);document.querySelectorAll("#lines .pvl").forEach(function(e){e.inert=OC});document.querySelectorAll("#lines [data-xo] option").forEach(function(o){if(!o.dataset.f)o.dataset.f=o.textContent;o.textContent=OC?o.dataset.f.replace(/ · R\$[^·]*$/,""):o.dataset.f});
  var b=$("#vgO");b.setAttribute("aria-pressed",String(OC));b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'+(OC?"":'<path d="M4 4l16 16"/>')+"</svg><span>"+(OC?"Mostrar valores":"Ocultar valores")+"</span>"}
function semV(){var n=lines.filter(function(l){return !(num(l.v)>0)}).length;return n?" · "+n+" sem valor":""}
/* taxas da maquininha: sempre começam fechadas */
var TX=false;
function taxas(){var pg=$("#pay").value,cd=/^(Déb|Créd)/.test(pg),b=$("#txO");b.setAttribute("aria-pressed",String(TX));b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'+(TX?'<path d="M4 4l16 16"/>':"")+"</svg><span>"+(TX?"Ocultar taxas":"Ver taxas")+"</span>";
  document.querySelectorAll("#brandSw [data-b]").forEach(function(e){var s=e.querySelector("small");if(!TX||!cd){if(s)s.remove();return}if(!s){s=document.createElement("small");e.appendChild(s)}s.textContent="taxa "+num(S.tb&&S.tb[e.dataset.b]&&S.tb[e.dataset.b][pg]).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})+"%"});
  $("#mopT").textContent=cd?"Taxa e imposto":"Imposto";$("#mopR").textContent=""}
$("#txO").onclick=function(){TX=!TX;taxas()};$("#brandSw").addEventListener("click",taxas);
window.mostraValores=function(v){if(OC===!v)return;OC=!v;try{sessionStorage.setItem("abreu_ocv",OC?"1":"")}catch(e){}oculta();sinc()};
$("#vgO").onclick=function(){mostraValores(OC)};
function abre(){var o=lines.length>0;if(vg.classList.contains("on")!==o){vg.classList.toggle("on",o);vr.inert=!o}}
var _rl=window.renderLines;window.renderLines=function(){var r=_rl.apply(this,arguments);abre();embrulha();oculta();
  if(lines.length===qtd+1&&qtd>0&&!calmo.matches){var u=$("#lines>.row:last-of-type");if(u)u.classList.add("nw")}qtd=lines.length;
  document.querySelectorAll("#lines [data-us]").forEach(function(b){b.onclick=function(){var l=lines[b.dataset.us],v=Math.round(sug(lineCost(l),$("#pay").value,l.p)*100)/100;if(!(v>0))return;l.v=v;l.manual=true;renderLines();var n=$('#lines [data-us="'+b.dataset.us+'"]');if(n)n.focus({preventScroll:true})}});return r};
var largo=function(){return matchMedia("(min-width:1101px)").matches};
function foca(){var l=$("#lines>.row:last-of-type");if(!l)return;if(largo())vr.scrollTo({top:vr.scrollHeight,behavior:calmo.matches?"auto":"smooth"});else l.scrollIntoView({block:"center",behavior:calmo.matches?"auto":"smooth"});var i=lines[lines.length-1],c=l.querySelector("[data-dt]")||l.querySelector('input[data-k="v"]');if(c&&(c.dataset.dt?!i.dt:!OC&&!(num(i.v)>0)))c.focus({preventScroll:true})}
function poe(p){lines.push({p:p,v:0});renderLines();foca()}
$("#add2").onclick=function(){$("#add").click();foca()};

/* atalhos: os mais vendidos; ao digitar, viram o resultado da busca */
function achados(){var q=nmK($("#bpr").value);if(q)return ALL.filter(function(p){return nmK(p).includes(q)}).slice(0,8);
  return topProc(20).l.map(function(x){return x.p}).concat(ALL).filter(function(p,i,a){return ALL.indexOf(p)>=0&&a.indexOf(p)===i}).slice(0,5)}
function atalhos(){var l=achados();$("#qkp").innerHTML=l.length?l.map(function(p){return'<button type="button" class="btn" data-qp="'+E(p)+'">+ '+E(p)+"</button>"}).join(""):'<span class="mu">Nenhum procedimento com esse nome.</span>'}
window.atalhosVenda=atalhos;$("#bpr").oninput=atalhos;$("#bpr").onkeydown=function(e){if(e.key!=="Enter")return;e.preventDefault();var l=achados();if(this.value.trim()&&l.length){this.value="";poe(l[0]);atalhos()}};
$("#qkp").onclick=function(e){var b=e.target.closest("[data-qp]");if(!b)return;$("#bpr").value="";poe(b.dataset.qp);atalhos()};

/* ---- parcelas com o valor de cada uma ---- */
function valorParc(k,bol,bs){var c=num(((S.tb||{}).Visa||{})["Crédito "+k+"x"])/100;if(bol)return((c<1?bs/(1-c):bs)+num(S.bolFolha===undefined?12:S.bolFolha)*k)/k;var t=feeRate("Crédito "+k+"x")/100;return(rep&&t<1?bs/(1-t):bs)/k}
function parcelas(o){var pm=$("#pay").dataset.pm,bol=pm==="Boleto parcelado",s=$("#parc"),q=$("#pqk"),bs=num(o.rec)-num(o.ev)-num(o.ant),ok=bs>0&&(bol||pm==="Crédito");
  [].forEach.call(s.options,function(x){var k=+x.value;x.textContent=k+"x"+(ok&&(k>1||!bol)?" de "+R(valorParc(k,bol,bs)):"")});
  q.innerHTML=(bol?[2,3,6,10,12]:[1,3,6,10,12]).map(function(k){return'<button type="button" class="btn'+(+s.value===k?" on":"")+'" data-pk="'+k+'" aria-pressed="'+(+s.value===k)+'"><b>'+k+"x</b>"+(ok?"<small>"+R(valorParc(k,bol,bs))+"</small>":"")+"</button>"}).join("")}
$("#pqk").onclick=function(e){var b=e.target.closest("[data-pk]");if(!b)return;var k=b.dataset.pk;$("#parc").value=k;setPay();sinc();var n=$('#pqk [data-pk="'+k+'"]');if(n)n.focus({preventScroll:true})};
$("#dhj").onclick=function(){var d=$("#dtv");d.value=new Date().toLocaleDateString("sv");d.dispatchEvent(new Event("change",{bubbles:true}))};

/* ---- o que falta para fechar ---- */
var NM={"#pac":"Nome","#cpf":"CPF","#tel":"Telefone","#dtv":"Data","#add":"Procedimento","#leadCard":"Lead","#emgE":"Pagamento da consulta"},curto=function(x){return NM[x[1]]||(/data-dt/.test(x[1])?"Dente":/^#lines/.test(x[1])?"Valor cobrado":/^#of/.test(x[1])?"Instalação":x[0])};
function pend(){var b=$("#flc"),ini=lines.length||$("#pac").value.trim();if(!ini||!window.vendaFalta){b.hidden=true;b.innerHTML="";return}var L=vendaFalta(),h=L.length?"<span>Falta preencher</span>"+L.map(function(x){return'<button type="button" data-fv="'+E(x[1]||"")+'">'+E(curto(x))+"</button>"}).join(""):'<span class="ok">✓ Tudo preenchido, pronto para '+(editHist&&!stPend?"salvar":stPend?"salvar como pendente":"fechar")+"</span>";b.hidden=false;if(b.innerHTML!==h)b.innerHTML=h}
$("#flc").onclick=function(e){var b=e.target.closest("[data-fv]"),x=b&&b.dataset.fv&&$(b.dataset.fv);if(!x)return;vendePara(x);x.scrollIntoView({block:"center",behavior:calmo.matches?"auto":"smooth"});var c=x.matches("input,select,button")?x:x.querySelector("button,input");if(c)c.focus({preventScroll:true})};

function sinc(){var o={};try{o=JSON.parse($("#out").dataset.s||"{}")}catch(e){}$("#vgT").textContent=lines.length?lines.length+(lines.length===1?" item":" itens")+" · Total "+R(lines.reduce(function(a,l){return a+num(l.v)},emT()))+(OC?semV():""):"";
  var ec=$("#emerg").checked,eb=$("#emgE");$("#emgV").textContent=!ec?"Soma "+R(num(S.emerg))+" ao total do serviço":!emP?"Falta informar se já foi paga":emP==="nao"?R(emVl)+" cobrados no orçamento final":R(emVl)+" já pagos em "+emF(emP);eb.hidden=!ec;eb.textContent=emP?"Alterar resposta":"Informar se já foi paga";eb.classList.toggle("fz",!emP);$("#emgV").className=ec&&emA()>0?"pg":"";taxas();parcelas(o);pend();passos(o)}
/* ---- passo a passo: um passo aberto por vez; os prontos viram uma linha de resumo ---- */
window.vendePasso=function(n,quieto){n=+n;VIU[AT]=1;AT=n;vg.dataset.s=n;document.querySelectorAll("#vg .stp").forEach(function(s){var o=+s.dataset.st===n;s.classList.toggle("ab",o);s.querySelector(".sth").setAttribute("aria-expanded",String(o))});if(quieto)return;sinc();
  var s=$("#vg .st"+n),t=s.getBoundingClientRect().top;if(t<70||t>innerHeight*.5)scrollTo({top:Math.max(0,scrollY+t-80),behavior:calmo.matches?"auto":"smooth"})};
window.vendeEstado=function(x){if(!x)return{at:AT,viu:VIU};VIU=x.viu||{};var g=Object.assign({},VIU);vendePasso(x.at||1,true);VIU=g;vend();atalhos();sinc()};
window.vendePara=function(e){if(e.closest(".pvl,.pvc"))mostraValores(true);var s=e.closest(".stp");if(s&&s.dataset.ot)ortoPasso(s.dataset.ot,true);else if(s)vendePasso(s.dataset.st,true);else if(e.closest("#vgr")&&!largo())vendePasso(2,true)};
document.querySelectorAll("#vg .sth").forEach(function(b){b.onclick=function(){vendePasso(b.closest(".stp").dataset.st)}});
document.querySelectorAll("#calc .stn[data-px]").forEach(function(b){b.onclick=function(){vendePasso(b.dataset.px);$("#sth"+b.dataset.px).focus({preventScroll:true})}});
function passos(o){var L=window.vendaFalta?vendaFalta():[],F={1:[],2:[],3:[],4:[]};L.forEach(function(x){F[/^#(pac|cpf|tel|dtv|leadCard)$/.test(x[1])?1:2].push(curto(x))});var ln=lines.length,rec=num(o.rec),pm=$("#pay").value,np=num(o.np)||1,d=$("#dtv").value,
  T={1:[$("#pac").value.trim(),$("#tel").value.trim(),d&&d.split("-").reverse().slice(0,2).join("/"),$("#ven").value&&"vendedor "+$("#ven").value].filter(Boolean).join(" · "),
  2:ln?lines.map(function(l){return lnLbl(l)}).join(", ")+($("#emerg").checked?" · emergencial"+(emA()>0?" (já paga)":""):""):"",3:(num(o.ev)>0?"Entrada "+R(num(o.ev))+" + ":"")+(np>1?pm.replace(/ \d+x$/,"")+" "+np+"x"+(rec>0?" de "+R(num(o.maq)/np):""):pm)+(/^(Déb|Créd)/.test(pm)?" · "+brand:"")+(imp?"":" · sem imposto"),4:rec>0?"Total "+R(num(o.ev)+num(o.maq)):""};
  if(OC){T[3]=T[3].replace(/ de R\$\s?[\d.,]+/g,"").replace(/Entrada R\$\s?[\d.,]+/,"Entrada")}
  [1,2,3,4].forEach(function(n){var s=$("#vg .st"+n),f=n===4?[]:F[n],v=VIU[n]&&n!==AT,ok=n<3?!f.length:n===3&&!!VIU[3]&&rec>0;s.classList.toggle("ok",ok);s.classList.toggle("pfl",!!v&&f.length>0);$("#sts"+n).textContent=v&&f.length?"Falta: "+f.join(", ").toLowerCase().replace("cpf","CPF"):T[n]||{1:"Quem é, contato e quem vendeu",2:"O que vai ser feito",3:"",4:"Conferir e fechar"}[n]})}

/* ---- paciente já conhecido: completa CPF e telefone e avisa de orçamento em aberto ---- */
function conhecidos(){var M={};(S.hist||[]).concat(S.pend||[],window.ORTO||[]).forEach(function(x){var k=nmK(x.pac);if(!k)return;var o=M[k]=M[k]||{n:String(x.pac).trim(),cpf:"",tel:"",t:0},t=x.ts||0;if(x.cpf&&(!o.cpf||t>=o.t))o.cpf=x.cpf;if(x.tel&&(!o.tel||t>=o.t))o.tel=x.tel;o.t=Math.max(o.t,t)});return M}
window.autoPac=function(PA,pl0,usa){var AC=[],sel=-1;
function fechaL(){pl0.hidden=true;PA.setAttribute("aria-expanded","false");PA.removeAttribute("aria-activedescendant");sel=-1}
function lista(){var q=nmK(PA.value);AC=q.length<2?[]:Object.values(conhecidos()).filter(function(o){return nmK(o.n).includes(q)&&nmK(o.n)!==q}).sort(function(a,b){return b.t-a.t}).slice(0,5);if(!AC.length)return fechaL();
  pl0.innerHTML=AC.map(function(o,i){return'<div role="option" id="'+pl0.id+i+'" data-i="'+i+'" aria-selected="'+(i===sel)+'"><b>'+E(o.n)+"</b><span>"+E(o.tel||"sem telefone")+(o.cpf?" · CPF cadastrado":"")+"</span></div>"}).join("");pl0.hidden=false;PA.setAttribute("aria-expanded","true")}
function pega(o){fechaL();usa(o);document.querySelectorAll(".fal").forEach(function(x){if(x.value)x.classList.remove("fal")})}
PA.addEventListener("input",function(){sel=-1;lista()});PA.addEventListener("blur",function(){setTimeout(fechaL,150)});
PA.addEventListener("keydown",function(e){if(pl0.hidden)return;if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();sel=(sel+(e.key==="ArrowDown"?1:-1)+AC.length)%AC.length;lista();PA.setAttribute("aria-activedescendant",pl0.id+sel)}else if(e.key==="Enter"&&sel>=0){e.preventDefault();pega(AC[sel])}else if(e.key==="Escape")fechaL()});
pl0.addEventListener("pointerdown",function(e){var d=e.target.closest("[data-i]");if(d){e.preventDefault();pega(AC[d.dataset.i])}})};
var PA=$("#pac");
function aberto(){var b=$("#pacA"),k=nmK(PA.value),l=k&&!editPend&&!editHist?(S.pend||[]).filter(function(x){return nmK(x.pac)===k}):[];b.hidden=!l.length;if(l.length){var x=l.slice().sort(function(a,c){return(c.ts||0)-(a.ts||0)})[0];b.innerHTML="<span>Este paciente já tem "+(l.length===1?"um planejamento em aberto":l.length+" planejamentos em aberto")+": <b>"+E(x.procs||"sem procedimentos")+"</b>, "+R(num(x.rec))+'.</span><button type="button" class="btn">Abrir</button>';b.querySelector("button").onclick=function(){openPend(x.id)}}}
autoPac(PA,$("#pacL"),function(o){PA.value=o.n;if(o.cpf)$("#cpf").value=o.cpf;if(o.tel)$("#tel").value=telF(o.tel);if(window.cpfUpd)cpfUpd();aberto();sinc()});PA.addEventListener("input",aberto);PA.addEventListener("blur",aberto);

/* a confirmação de venda salva aparece mesmo com o passo 4 recolhido */
new MutationObserver(function(){var t=$("#autoSt").textContent;if(/✓$/.test(t)&&AT!==4)toast(t)}).observe($("#autoSt"),{childList:true,characterData:true,subtree:true});
var tm;function logo(){clearTimeout(tm);tm=setTimeout(sinc,60)}
new MutationObserver(logo).observe($("#out"),{attributes:true,attributeFilter:["data-s"]});["input","change","click"].forEach(function(v){$("#calc").addEventListener(v,logo)});
/* Duplicar venda: guarda esta como pendente no nome do paciente e abre outra igual. Venda já fechada do histórico não é mexida: só abre a cópia */
$("#dupV").onclick=function(){if(!lines.length){toast("Adicione um procedimento antes de duplicar.");vendePasso(2);return}var nome=$("#pac").value.trim(),h=editHist&&(S.hist||[]).find(function(x){return x.id===editHist});
  if(h){var l=lines.find(ehL);if(l){toast("Venda com ortodontia já fechada não pode ser duplicada.");return}var c=window.vendaCopia();openPend(h.id,c);editHist=null;editPend=null;stPend=true;syncSt();calc();pronta("Cópia de "+nome+" aberta. A venda original continua no Histórico.");return}
  var era=stPend,antes=JSON.stringify((S.pend||[]).map(function(x){return[x.id,x.ts]}));stPend=true;syncSt();saveSale();
  if(JSON.stringify((S.pend||[]).map(function(x){return[x.id,x.ts]}))===antes||$("#sbm").hidden){stPend=era;syncSt();return}
  $("#sbm_n").click();pronta("Venda de "+nome+" salva como pendente. Esta é a cópia.")};
function pronta(t){vendePasso(2,true);sinc();var a=$("#autoSt");a.className="mu";a.textContent=t;toast(t);scrollTo({top:0,behavior:calmo.matches?"auto":"smooth"})}
/* tudo o que está na tela, para abrir de novo como cópia; o bônus do lead fica só na primeira */
window.vendaCopia=function(){return Object.assign({lines:JSON.parse(JSON.stringify(lines)),pac:$("#pac").value,dv:$("#dtv").value,ind:$("#ind").value,ven:$("#ven").value,cpf:$("#cpf").value,tel:$("#tel").value,pm:$("#pay").dataset.pm||"PIX",parc:$("#parc").value,brand:brand,rep:rep,sp:sp,ev:$("#entv").value,imp:imp,marg:$("#marg").value,pdv:pdVal,pdt:pdTxt,lead:leadV===null?null:false,obs:$("#obs").value},emDa())};
/* ao tocar em Vendas com uma venda começada: continuar ou fazer uma nova. Só vale para o toque da pessoa; abrir um planejamento ou uma venda do histórico não pergunta */
function andamento(){var o=window.ortoRascunho&&ortoRascunho();if(o)return{n:o.f.pac,d:"Ortodontia",ed:!!o.f.id};if(window.ortoModo&&ortoModo()===1)return null;
  if(!lines.length&&!editPend&&!editHist&&!$("#emerg").checked&&!["#pac","#cpf","#tel","#obs"].some(function(i){return $(i).value.trim()}))return null;
  var t=lines.reduce(function(a,l){return a+num(l.v)},emT());return{n:$("#pac").value.trim(),d:[lines.map(function(l){return lnLbl(l)}).join(", "),t>0&&!OC?R(t):""].filter(Boolean).join(" · "),ed:!!(editPend||editHist)}}
document.addEventListener("click",function(ev){if(!ev.isTrusted||!ev.target.closest||!ev.target.closest('#topnav [data-go="calc"],#tabs [data-t="calc"],#hsell'))return;var a=andamento(),m=$("#vam");if(!a)return;ev.preventDefault();ev.stopPropagation();
  var f=document.activeElement,k=function(e){if(e.key==="Escape")x()},x=function(){m.hidden=true;document.removeEventListener("keydown",k);if(f&&f.isConnected)f.focus({preventScroll:true})},abreV=function(nova){x();if(nova){if(window.ortoLimpa)ortoLimpa();resetSale();$("#autoSt").className="mu";$("#autoSt").textContent=""}go("calc");if(isMob())sbSet(false);scrollTo({top:0})};
  $("#vamD").innerHTML="<b>"+E(a.n||"Paciente sem nome")+"</b>"+(a.d?"<span>"+E(a.d)+"</span>":"");$("#vamS").textContent=a.ed?"Descarta as alterações não salvas. O registro original continua guardado":"Apaga os dados e começa do zero";
  $("#vamC").onclick=function(){abreV(false)};$("#vamN").onclick=function(){abreV(true)};$("#vamX").onclick=x;m.onclick=function(e){if(e.target===m)x()};document.addEventListener("keydown",k);m.hidden=false;$("#vamC").focus({preventScroll:true})},true);
/* Vender abre em tela cheia: o menu lateral recolhe e volta ao sair, se foi a tela que recolheu */
var REC=false,sbA=function(){return document.body.classList.contains("sbo")};$("#sbT").addEventListener("click",function(){REC=false});
var _go=window.go;window.go=function(v){var r=_go.apply(this,arguments),d=!isMob(),na=!$("#calc").classList.contains("hide");
  if(d&&v==="calc"&&na&&sbA()){var f=$("#sidebar").contains(document.activeElement);sbSet(false);REC=true;if(f)$("#sbT").focus({preventScroll:true})}
  else if(REC&&!na){REC=false;if(d&&!sbA())sbSet(true)}
  if(v==="calc"){atalhos();sinc()}return r};
vendePasso(1,true);VIU={};abre();atalhos();sinc();
})();
