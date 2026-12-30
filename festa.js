/* Meta de venda por dia (meta do mês ÷ dias úteis, segunda a sexta) e a comemoração quando a meta do dia ou do mês é batida. */
(function(){
"use strict";
var $=function(s){return document.querySelector(s)},hj=function(){return new Date().toLocaleDateString("sv")};
function uteis(m){var a=+m.slice(0,4),b=+m.slice(5,7),n=new Date(a,b,0).getDate(),q=0;for(var i=1;i<=n;i++){var d=new Date(a,b-1,i).getDay();if(d>0&&d<6)q++}return q}
/* meta do dia: sempre arredondada para a centena acima */
function porDia(v,u){return Math.ceil(Math.round(v/u*100)/1e4)*100}
window.metaDia=function(){var d=hj(),m=d.slice(0,7),H=S.hist||[],mes=metaMes(m),u=uteis(m),so=function(l,f){return l.reduce(function(t,h){return t+f(h)},0)};
  return{mes:mes,u:u,dia:porDia(mes,u),vd:so(H.filter(function(h){return h.dv===d}),function(h){return num(h.rec)}),vm:so(H.filter(function(h){return monthOf(h)===m}),function(h){return num(h.rec)})}};
var _h=window.renderHome;window.renderHome=function(){_h.apply(this,arguments);var e=$("#hdia"),M=metaDia(),p=M.dia?M.vd/M.dia*100:0;e.hidden=!M.mes;
  if(M.mes)e.innerHTML='<div class="hd1"><small>Meta de venda por dia</small><b>'+R(M.dia)+"</b><span>"+R(M.mes)+" no mês ÷ "+M.u+' dias úteis, arredondado para cima</span></div><div class="hd2"><div class="ln"><span>Vendido hoje</span><b>'+R(M.vd)+'</b></div><div class="pbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.min(100,Math.round(p))+'" aria-label="Meta de hoje"><i style="width:'+Math.min(100,p)+"%;background:"+(p>=100?"#3e8a55":"var(--gold)")+'"></i></div><span>'+(p>=100?"Meta do dia batida ✓":"Faltam "+R(M.dia-M.vd)+" para a meta de hoje")+"</span></div>";
  $("#hfe").hidden=!(window.ACESSO&&ACESSO.m.papel==="dona")};

/* ---- fogos e confetes ---- */
var CO=["#f7c948","#ff5a5f","#2ec4b6","#4d7cff","#ff8fd8","#7ddf64","#ff9f1c","#ffffff"],ativo=null,sorte=function(a,b){return a+Math.random()*(b-a)};
/* piada do dia: a mesma para toda a equipe, muda a cada dia */
var PI={dia:["Hoje o chopp é na conta da Dra.!!","Se continuar desse jeito, vamos tomar um chopp na praia!!","Meta extraída com sucesso, e sem anestesia!","Hoje até o siso saiu sorrindo!","Essa meta não teve nem raiz para segurar!","Pode avisar o garçom: a mesa hoje é grande!","Meta mais batida que massa de moldagem!","Sorriso de orelha a orelha, e nem precisou de lente!","Quem falou que segunda a sexta não tem festa?","O motorzinho hoje foi o time de vendas!"],
  mes:["Dra., pode reservar a praia: o chopp é por sua conta!!","Meta do mês no bolso! Quem leva a caixa térmica?","Fechamos o mês com chave de ouro, ou melhor, com coroa de ouro!","Se a meta fosse dente, já estava na mão da fada!","Esse mês merece churrasco, chopp e foto com todo mundo sorrindo!"]};
var piada=function(t,k){var l=PI[t],d=new Date();return l[(k===undefined?(t==="mes"?d.getMonth():Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)):k)%l.length]};
window.festa=function(tipo,sub,k){if(ativo)ativo();var calmo=matchMedia("(prefers-reduced-motion:reduce)").matches,d=document.createElement("div");d.id="fst";d.className=tipo;d.innerHTML='<canvas aria-hidden="true"></canvas><div class="fsc" role="status"><svg viewBox="0 0 64 64" width="84" height="84" aria-hidden="true"><path d="M18 8h28v14a14 14 0 0 1-28 0z" fill="#f7c948"/><path d="M18 12H8c0 11 4 16 12 17M46 12h10c0 11-4 16-12 17" fill="none" stroke="#f7c948" stroke-width="4" stroke-linecap="round"/><path d="M28 35h8v9h-8z" fill="#d79c1e"/><path d="M20 44h24v7H20z" rx="2" fill="#f7c948"/><path d="m32 12 2.6 5.3 5.9.8-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z" fill="#fff"/></svg><b>'+(tipo==="mes"?"Meta do mês batida!":"Meta do dia batida!")+"</b><strong>"+esc(piada(tipo,k))+"</strong>"+(sub?"<span>"+esc(sub)+"</span>":"")+'<button type="button">Fechar</button></div>';document.body.appendChild(d);
  var vivo=true,fim=function(){if(!vivo)return;vivo=false;ativo=null;removeEventListener("resize",tam);d.classList.add("sai");setTimeout(function(){d.remove()},350)};ativo=fim;d.querySelector("button").onclick=fim;var T=tipo==="mes"?13e3:10e3;setTimeout(fim,T+(calmo?0:1500));
  var c=d.querySelector("canvas"),x=c.getContext("2d"),W,Hh,k;function tam(){k=Math.min(2,devicePixelRatio||1);W=innerWidth;Hh=innerHeight;c.width=W*k;c.height=Hh*k;x.setTransform(k,0,0,k,0,0)}tam();addEventListener("resize",tam);if(calmo)return;
  var P=[],F=[],t0=performance.now(),pf=0,pc=0,ult=t0,MX=W<700?620:1300;
  var conf=function(px,py,vx,vy){P.push({c:1,x:px,y:py,vx:vx,vy:vy,w:sorte(6,12),h:sorte(8,16),r:sorte(0,6.3),vr:sorte(-.25,.25),f:sorte(0,6.3),cor:CO[Math.random()*CO.length|0],v:1})};
  var canhao=function(){for(var i=0,n=W<700?45:80;i<n;i++){conf(-10,Hh*.85,sorte(3,W/75+5),-sorte(9,Hh/42+4));conf(W+10,Hh*.85,-sorte(3,W/75+5),-sorte(9,Hh/42+4))}};
  var estoura=function(f){var n=W<700?55:85,e=sorte(3.4,6.4),anel=Math.random()<.35;for(var i=0;i<n;i++){var a=i/n*6.283,s=anel?e:e*Math.sqrt(Math.random());P.push({x:f.x,y:f.y,px:f.x,py:f.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,cor:Math.random()<.75?f.cor:"#fff",v:1,q:sorte(.011,.02)})}};
  canhao();
  (function quadro(t){if(!vivo)return;var dt=Math.min(2.5,(t-ult)/16.7);if(dt<0)dt=0;ult=t;var el=t-t0;x.clearRect(0,0,W,Hh);
    if(el<T-1500){if(t>pf&&P.length<MX){pf=t+(tipo==="mes"?sorte(170,380):sorte(260,520));F.push({x:sorte(W*.1,W*.9),y:Hh,ty:sorte(Hh*.1,Hh*.48),cor:CO[Math.random()*7|0]})}
      if(t>pc){pc=t+1900;if(el>800)canhao()}if(P.length<MX)for(var z=0;z<2;z++)conf(sorte(0,W),-20,sorte(-1.4,1.4),sorte(1.5,3.5))}
    F=F.filter(function(f){var y0=f.y;f.y-=(Hh/62)*dt*Math.max(.35,(f.y-f.ty)/(Hh-f.ty)+.25);x.strokeStyle=f.cor;x.lineWidth=3;x.globalAlpha=.9;x.beginPath();x.moveTo(f.x,y0+16);x.lineTo(f.x,f.y);x.stroke();if(f.y<=f.ty+6){estoura(f);return false}return true});
    P=P.filter(function(p){if(p.c){p.vy+=.16*dt;p.vx*=Math.pow(.985,dt);if(p.vy>4.2)p.vy=4.2;p.x+=(p.vx+Math.sin(p.f+=.06*dt)*.9)*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;if(p.y>Hh+30)return false;x.globalAlpha=1;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.scale(1,Math.cos(p.f*2));x.fillStyle=p.cor;x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore();return true}
      p.v-=p.q*dt;if(p.v<=0)return false;p.px=p.x;p.py=p.y;p.vx*=Math.pow(.972,dt);p.vy=p.vy*Math.pow(.972,dt)+.055*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;x.globalAlpha=p.v;x.strokeStyle=p.cor;x.lineWidth=2.6;x.beginPath();x.moveTo(p.px-p.vx*1.8,p.py-p.vy*1.8);x.lineTo(p.x,p.y);x.stroke();return true});x.globalAlpha=1;requestAnimationFrame(quadro)})(performance.now())};
var vez=0;$("#hfe").onclick=function(){festa(vez%2?"mes":"dia","Demonstração: só você está vendo.",vez>>1);vez++};

/* ---- virada do mês: no dia 1 (ou no primeiro acesso depois dele) a proprietária e o administrador definem a meta, vendo como foi o mês anterior ---- */
var DESDE="2027-01",MIN=75e3,MAX=2e5,PS=1e3,pl=function(q,a,b){return q+" "+(q===1?a:b)},nm=function(m){return ymLbl(m).split(" de ")[0].toLowerCase()},pc=function(a,b){return b?(a-b)/b*100:null};
var manda=function(){return !!window.ACESSO&&ACESSO.m.papel!=="equipe"};
function resumo(m){var H=(S.hist||[]).filter(function(h){return monthOf(h)===m}),so=function(l,f){return l.reduce(function(t,x){return t+f(x)},0)},rec=function(h){return num(h.rec)},v=so(H,rec),D={},V={},u=uteis(m),meta=metaMes(m),md=porDia(meta,u);
  H.forEach(function(h){D[hDv(h)]=(D[hDv(h)]||0)+rec(h);if(h.ven)V[h.ven]=(V[h.ven]||0)+rec(h)});var ord=function(o){return Object.entries(o).sort(function(a,b){return b[1]-a[1]})},ds=ord(D);
  var du=ds.filter(function(d){var k=new Date(d[0]+"T12:00").getDay();return k>0&&k<6&&d[1]>0}).length;
  return{m:m,n:H.length,v:v,tk:H.length?v/H.length:0,lu:so(H,lscOf),meta:meta,u:u,batidos:md?ds.filter(function(d){return d[1]>=md}).length:0,melhor:ds[0],sem:u-du,ven:ord(V)[0],top:topProc(3,m),ab:(S.pend||[]).filter(function(x){return dvPend(x).slice(0,7)===m}),rp:(S.rep||[]).filter(function(x){return new Date(x.rts||x.ts||0).toLocaleDateString("sv").slice(0,7)===m}),tx:so(H.filter(function(h){return h.rep===false}),function(h){return num(h.fee)}),cpf:H.filter(function(h){return comNF(h)&&!cpfOk(h.cpf)}).length,sv:H.filter(function(h){return !h.ven}).length}}
/* pontos tirados só do que está registrado no sistema */
function analisa(A,B){var bom=[],me=[],s=function(l){return l.reduce(function(t,x){return t+num(x.rec)},0)},p=A.n&&B.n?pc(A.v,B.v):null,t=A.n&&B.n?pc(A.tk,B.tk):null;
  if(!A.n)me.push("Nenhuma venda foi registrada em "+nm(A.m)+". Com todas as vendas no sistema, a próxima retrospectiva mostra os números reais.");
  if(A.n&&A.meta&&A.v>=A.meta)bom.push("Meta batida, com "+R(A.v-A.meta)+" acima do combinado.");
  if(p!==null&&p>=1)bom.push("As vendas cresceram "+p.toFixed(0)+"% em relação a "+nm(B.m)+".");
  if(A.batidos)bom.push("A meta do dia foi batida em "+pl(A.batidos,"dia","dias")+".");
  if(A.melhor)bom.push("Melhor dia: "+A.melhor[0].split("-").reverse().slice(0,2).join("/")+", com "+R(A.melhor[1])+".");
  if(A.n&&A.top.l.length)bom.push("Procedimento mais vendido: "+A.top.l[0].p+" ("+A.top.l[0].q+"×).");
  if(A.ven)bom.push("Quem mais vendeu: "+A.ven[0]+", com "+R(A.ven[1])+".");
  if(A.n&&A.meta&&A.v<A.meta){var f=A.meta-A.v;me.push("Faltaram "+R(f)+" para a meta. Com o ticket médio do mês, seriam mais "+pl(Math.ceil(f/A.tk),"venda","vendas")+".")}
  if(A.ab.length)me.push(pl(A.ab.length,"orçamento","orçamentos")+" de "+nm(A.m)+(A.ab.length===1?" continua":" continuam")+" em aberto, somando "+R(s(A.ab))+". Retome o contato no começo do mês.");
  if(A.rp.length)me.push(pl(A.rp.length,"orçamento reprovado","orçamentos reprovados")+", somando "+R(s(A.rp))+". Vale entender o motivo e oferecer outra forma de pagamento.");
  if(A.n&&A.sem>=3)me.push(A.sem+" dos "+A.u+" dias úteis ficaram sem venda registrada. Distribua melhor as avaliações na semana.");
  if(t!==null&&t<=-5)me.push("O ticket médio caiu "+Math.abs(t).toFixed(0)+"%, de "+R(B.tk)+" para "+R(A.tk)+". Apresente o plano completo de tratamento.");
  if(p!==null&&p<=-1)me.push("As vendas caíram "+Math.abs(p).toFixed(0)+"% em relação a "+nm(B.m)+".");
  if(A.tx>0)me.push("A clínica absorveu "+R(A.tx)+" em taxas de maquininha. Repassar a taxa ou priorizar o PIX aumenta o lucro.");
  if(A.cpf)me.push(pl(A.cpf,"venda ficou","vendas ficaram")+" sem CPF válido, o que trava a emissão da nota.");
  if(A.sv)me.push(pl(A.sv,"venda ficou","vendas ficaram")+" sem vendedor informado.");
  if(!me.length)me.push("Nenhum ponto crítico nos registros do mês.");return{bom:bom.slice(0,4),me:me.slice(0,5)}}
window.pedeMeta=function(obr){if($("#mtm")||!manda())return;var m=hj().slice(0,7),A=resumo(ymAdd(m,-1)),B=resumo(ymAdd(m,-2)),z=analisa(A,B),v=Math.max(MIN,Math.min(MAX,Math.round((metaMes(m)||1e5)/PS)*PS)),u=uteis(m),d=document.createElement("div"),foco=document.activeElement,li=function(l){return"<ul>"+l.map(function(t){return"<li>"+esc(t)+"</li>"}).join("")+"</ul>"};
  var kp=function(l,b,s){return"<div><small>"+l+"</small><b>"+b+"</b>"+(s?"<span>"+s+"</span>":"")+"</div>"},p=B.n&&A.n?pc(A.v,B.v):null;
  d.id="mtm";d.dataset.m=m;if(obr)d.dataset.o=1;d.innerHTML='<div class="mtb" role="dialog" aria-modal="true" aria-labelledby="mtT"><div class="mtr" tabindex="0" aria-label="Retrospectiva"><p class="mu">Retrospectiva de '+nm(A.m)+"</p><h2>"+(A.n?"Vendemos "+R(A.v)+" em "+nm(A.m)+".":"Sem vendas registradas em "+nm(A.m)+".")+"</h2>"+(A.n?'<div class="kp">'+kp("Meta de "+nm(A.m),A.meta?R(A.meta):"Sem meta",A.meta?(A.v/A.meta*100).toFixed(0)+"% atingido":"")+kp("Vendas fechadas",A.n,p===null?"":(p>=0?"+":"−")+Math.abs(p).toFixed(0)+"% em valor sobre "+nm(B.m))+kp("Ticket médio",R(A.tk))+kp("Lucro real",R(A.lu),"margem de "+(A.v?A.lu/A.v*100:0).toFixed(0)+"%")+"</div>":"")+'<div class="mtc">'+(z.bom.length?"<section><h3>O que foi bem</h3>"+li(z.bom)+"</section>":"")+'<section class="me"><h3>Pontos de melhoria</h3>'+li(z.me)+'</section></div></div><div class="mtf"><h2 id="mtT">Qual a nossa meta de '+nm(m)+'?</h2><output id="mtV" for="mtR"></output><p class="mu" id="mtD"></p><div class="mts"><button type="button" data-ps="-1" aria-label="Diminuir mil reais">−</button><div class="mtw"><input type="range" id="mtR" min="'+MIN+'" max="'+MAX+'" step="'+PS+'" aria-labelledby="mtT"><div class="mtl"><span>R$ 75 mil</span><span>R$ 200 mil</span></div></div><button type="button" data-ps="1" aria-label="Aumentar mil reais">+</button></div><div class="mta">'+(obr?"":'<button type="button" class="btn" id="mtN">Cancelar</button>')+'<button type="button" class="btn p" id="mtS">Definir meta</button></div></div></div>';
  document.body.appendChild(d);document.documentElement.style.overflow="hidden";var r=$("#mtR"),an=0;
  var pinta=function(x){var y=Math.round(x/PS)*PS;r.value=y;r.style.setProperty("--p",(x-MIN)/(MAX-MIN)*100+"%");r.setAttribute("aria-valuetext",R(y));$("#mtV").textContent=R(y);$("#mtD").textContent=R(porDia(y,u))+" de venda por dia, em "+u+" dias úteis"},para=function(){if(an)cancelAnimationFrame(an);an=0;d.classList.remove("cor")},poe=function(x){para();v=Math.max(MIN,Math.min(MAX,x));pinta(v)};
  /* a barra corre de 75 a 200 mil e volta para o ponto de partida; qualquer toque assume o controle */
  if(matchMedia("(prefers-reduced-motion:reduce)").matches)pinta(v);else{d.classList.add("cor");var t0=performance.now(),ea=function(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};(function q(t){var e=Math.max(0,t-t0-350);if(e>=2400){an=0;d.classList.remove("cor");pinta(v);return}pinta(e<1500?MIN+(MAX-MIN)*ea(e/1500):MAX+(v-MAX)*ea((e-1500)/900));an=requestAnimationFrame(q)})(t0)}
  r.addEventListener("pointerdown",para);r.addEventListener("keydown",function(e){if(/^(Arrow|Page|Home|End)/.test(e.key))para()});r.oninput=function(){poe(+r.value)};d.querySelectorAll("[data-ps]").forEach(function(b){b.onclick=function(){poe(v+b.dataset.ps*PS)}});
  var fecha=function(){para();removeEventListener("keydown",tc,true);d.remove();document.documentElement.style.overflow="";if(foco&&foco.focus)foco.focus({preventScroll:true})};d._f=fecha;
  function tc(e){if(e.key==="Escape"){e.stopPropagation();e.preventDefault();if(!obr)fecha()}else if(e.key==="Tab"){var f=[].slice.call(d.querySelectorAll(".mtr,button,input")),i=f.indexOf(document.activeElement);if(i<0||(e.shiftKey?i===0:i===f.length-1)){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}}}
  addEventListener("keydown",tc,true);if($("#mtN"))$("#mtN").onclick=fecha;$("#mtS").onclick=function(){para();S.metas=Object.assign({},S.metas);S.metas[m]=v;save();fecha();toast("Meta de "+nm(m)+" definida: "+R(v)+" ✓");if(!$("#home").classList.contains("hide"))renderHome()};r.focus({preventScroll:true})};
/* só pergunta depois que a configuração e as vendas chegaram da nuvem; se a outra pessoa responder antes, fecha sozinha */
var pr=0;function perguntaDia1(){var m=hj().slice(0,7),e=$("#mtm"),tem=num((S.metas||{})[m])>0;if(e&&e.dataset.o&&tem){e._f();toast("A meta do mês já foi definida: "+R(metaMes(m)));return}
  if(e||tem||m<DESDE||!manda()||!window.DB||window.cfirst!==false||!window.hdone||ativo||document.hidden||document.documentElement.classList.contains("lock")||document.querySelector(".mdl:not([hidden]),#tut")){pr=0;return}if(++pr>1)pedeMeta(true)}

/* ---- quando mostrar: uma vez por dia e uma vez por mês, por pessoa e aparelho ---- */
var RP={t:0,r:{}};
async function confere(){perguntaDia1();if($("#mtm")||$("#tut")||!window.ACESSO||ativo||document.hidden||document.documentElement.classList.contains("lock"))return;
  var A=ACESSO,d=hj(),m=d.slice(0,7),k="clinica_festa_"+A.eu.id,v={};try{v=JSON.parse(localStorage.getItem(k)||"{}")}catch(e){}if(v.d===d&&v.m===m)return;
  var b,num0=A.m.papel!=="equipe",M;
  if(document.body.classList.contains("soorto")){if(!A.sb||Date.now()-RP.t<6e4)return;RP.t=Date.now();try{var o=await A.sb.rpc("meta_batida");if(o.error)return;b=o.data||{}}catch(e){return}}
  else{if(A.sb&&(!window.hdone||window.cfirst!==false&&A.m.papel!=="equipe"))return;M=metaDia();b=M.mes?{dia:M.vd>=M.dia,mes:M.vm>=M.mes}:{}}
  var mes=b.mes&&v.m!==m,dia=b.dia&&v.d!==d;if(!mes&&!dia)return;if(mes)v.m=m;if(b.dia)v.d=d;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}
  festa(mes?"mes":"dia",num0&&M?(mes?R(M.vm)+" vendidos no mês, para uma meta de "+R(M.mes)+".":R(M.vd)+" vendidos hoje, para uma meta de "+R(M.dia)+"."):"")}
setInterval(confere,3000);document.addEventListener("visibilitychange",function(){setTimeout(confere,600)});
if(!$("#home").classList.contains("hide"))renderHome();
})();
