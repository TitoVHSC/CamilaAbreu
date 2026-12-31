/* Tutorial: explica a aba aberta destacando, na própria tela, cada parte dela. Não altera nenhum dado; ao terminar, a tela volta como estava.
   Passo: [seletor, título, explicação, preparo?]. Passo cujo alvo não aparece para a pessoa (permissão ou lista vazia) é pulado; sem seletor, abre no centro. */
(function(){
"use strict";
var $=function(s){return document.querySelector(s)},pode=function(p){return !window.ACESSO||ACESSO.pode(p)},gere=function(){return !window.ACESSO||ACESSO.m.papel!=="equipe"},cel=function(){return innerWidth<=900};
var visto=function(e){return !!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=="hidden"},acha=function(s){return [].find.call(document.querySelectorAll(s),visto)||null};
var P1=function(n){return function(){vendePasso(n,true)}},O1=function(n){return function(){ortoPasso(n,true)}};
/* abre um paciente de exemplo na lista e volta depois */
var det=function(lista,volta){return function(on){var v=acha(volta);if(on&&!v){var l=acha(lista);if(l)l.click()}else if(!on&&v)v.click()}},dPend=det("#ptab .prow","#pback"),dCus=function(on){var c=acha("#ctab .pcard");if(c&&c.classList.contains("pcol")===on)c.querySelector(".phd").click()};
var FIL=["#relc","Escolha o período","Um toque para ver este mês, o mês passado, os últimos 3 meses ou o ano. Se quiser outro intervalo, use os campos <b>De</b> e <b>Até</b>."];

var T={
home:function(){return gere()?["Home",[
  [null,"Bem-vindo à Home","Aqui você vê o resumo da clínica e o que precisa de atenção hoje. Vamos passar por cada parte."],
  ["#hsell","Nova venda","O caminho mais rápido para começar uma venda ou um orçamento."],
  ["#hk .hkm","Faturamento do mês","Tudo o que foi vendido no mês até agora. <b>Toque no cartão</b> para abrir o histórico de vendas."],
  ["#hk .hkc:not(.hkb):not(.hkt)","Ticket médio","Valor médio de cada venda fechada no mês."],
  ["#hk .hkt","Mais populares","Os 3 procedimentos mais vendidos, por quantidade."],
  ['#hk [data-kg="pend"]',"Planejamentos em aberto","Quanto há em orçamentos esperando resposta. <b>Toque</b> para abrir a lista e retomar os contatos."],
  ["#hdia","Meta de venda por dia","É a meta do mês dividida pelos dias úteis (segunda a sexta), arredondada para a centena acima. A barra enche conforme as vendas de hoje."],
  ["#hat .kp","Avisos","O que pede ação: planejamentos parados, lembretes, leads esfriando, vendas sem CPF. Toque no aviso para ir direto à aba."],
  ["#hchart","Últimos 6 meses","Compare o faturamento mês a mês."],
  ["#hpie","Principais vendedores","A fatia de cada vendedor no valor vendido no mês."],
  ["#hmeta","Meta do mês","Quanto já foi vendido e quanto falta, além do lucro real. Em <b>Alterar meta do mês</b> você vê a retrospectiva do mês anterior e define um novo valor."],
  ["#hcov","Custos cobertos","Quanto do custo fixo e variável do mês as vendas já cobriram."],
  ["#afe","Afazeres da equipe","A lista diária de cada pessoa e o que já foi feito. Toque no nome para marcar, editar ou incluir tarefas. As setas mostram os dias anteriores."],
  ["#hpend","Planejamentos em aberto","Os planejamentos que ainda não fecharam, do mais recente ao mais antigo. Toque em um deles para abrir na venda."],
  ["#chB","Chat","Converse com a equipe. O número mostra as mensagens não lidas. Em <b>Da equipe</b> você acompanha as conversas entre colaboradores."],
  ["#hfe","Comemoração","Quando a meta do dia ou do mês é batida, toda a equipe vê uma festa na tela. Aqui você assiste a uma demonstração."]]]
 :["Home",[[null,"Bem-vindo","Esta é a sua página inicial. Quando a equipe bate a meta do dia, a comemoração aparece aqui."],["#afz","Afazeres de hoje","A sua lista do dia. Marque cada tarefa assim que terminar. Amanhã ela começa de novo."],["#hsell","Nova venda","Toque aqui para começar uma venda ou um orçamento."],["#hk .hkt","Mais populares","Os 3 procedimentos mais vendidos, por quantidade."],["#hdia","Meta do dia","Quanto a clínica já vendeu hoje e quanto falta para a meta."],["#hpie","Principais vendedores","A fatia de cada vendedor no valor vendido no mês."],["#hmeta","Meta do mês","Quanto já foi vendido no mês e quanto falta."],["#hpend","Planejamentos em aberto","Orçamentos esperando resposta. Toque em um deles para abrir."],["#chB","Chat","Converse com outra pessoa da equipe. O número mostra as mensagens que você ainda não leu."],[cel()?"#tabs":"#topnav","Suas abas",cel()?"Use esta barra para trocar de aba. Em <b>Menu</b> estão todas as que o seu acesso permite.":"Aqui ficam todas as abas que o seu acesso permite."]]]},
calc:function(){return document.body.classList.contains("vorto")?["Venda de ortodontia",[
  [null,"Venda só de ortodontia","O contrato tem a instalação do aparelho e os boletos mensais de manutenção. São 4 passos, e você pode voltar a qualquer um tocando no título.",O1(1)],
  ["#ovS","Tipo de venda","<b>Procedimentos</b> para os tratamentos em geral, <b>Ortodontia</b> para só o aparelho e <b>Venda mista</b> para os dois juntos, em um pagamento único."],
  ["#ofn","1. Paciente","Comece a digitar o nome: se o paciente já existir, CPF e telefone são preenchidos. Responda também se o lead veio pela clínica; é obrigatório.",O1(1)],
  [".og .ot2 .chips","2. Pagamento da instalação","Escolha a forma de pagamento. No cartão, cada botão já mostra o valor da parcela. Em <b>Entrada programada</b> o paciente paga antes e instala depois de quitar.",O1(2)],
  [".og .ot3","3. Agenda","Marque o dia e a hora da instalação. Se ainda não souber, deixe sem data e agende depois na aba Ortodontia.",O1(3)],
  [".og>.vgr","O contrato","Aqui você confere tudo o que o paciente vai pagar: instalação, boletos mensais, vencimentos e total. Muda conforme as suas escolhas.",O1(4)],
  [".og .ofb","4. Fechamento","<b>Fechar contrato</b> registra a venda e cria os boletos. <b>Salvar como proposta</b> guarda para o paciente decidir. Se faltar algo, o sistema mostra o que é.",O1(4)]]]
 :["Vender",[
  [null,"Como fazer uma venda","São 4 passos: paciente, procedimentos, pagamento e fechamento. Cada passo pronto vira uma linha de resumo, e basta tocar nela para voltar.",P1(1)],
  ["#ovS","Tipo de venda","<b>Procedimentos</b> para os tratamentos em geral, <b>Ortodontia</b> para só o aparelho e <b>Venda mista</b> para os dois juntos, em um pagamento único."],
  ["#dupV","Duplicar venda","Salva esta venda como pendente, no nome do paciente, e abre outra igual para você alterar."],
  ["#clopen","Importar do Clinicorp","Tem o orçamento em PDF do Clinicorp? Envie aqui e o sistema preenche a venda. Confira os dados antes de fechar."],
  ["#pac","1. Paciente","Comece a digitar o nome: se o paciente já existir, CPF e telefone são preenchidos. O botão <b>Hoje</b> coloca a data de hoje.",P1(1)],
  ["#leadCard","A pergunta do lead","É obrigatória em todo orçamento. Responda <b>Sim</b> só se o contato foi trazido por essa pessoa e o paciente compareceu à clínica.",P1(1)],
  ["#ven","Vendedor",gere()?"Escolha quem fechou a venda. Só a Dra. Camila e o administrador podem trocar o vendedor.":"Já vem com o seu nome, pelo login. É ele que recebe a comissão da venda.",P1(1)],
  [".bpr","2. Procedimentos","Digite parte do nome para buscar, ou use os botões abaixo com os mais vendidos. Um toque já adiciona.",P1(2)],
  [".emg","Atendimento emergencial","Ligue quando for consulta ou atendimento de urgência e responda se já foi paga. O valor entra no total do serviço e só é cobrado no orçamento final se ainda não tiver sido pago.",P1(2)],
  ["#vgr","Lista de procedimentos","Informe quantidade, dente (em implantes e extrações, ex.: 34A) e o valor cobrado. <b>Usar</b> aplica o valor sugerido, e o <b>✕</b> remove. <b>Ocultar valores</b> deixa só o que vai ser feito e o total, útil com o paciente ao lado.",P1(2),"Ao adicionar o primeiro procedimento, a lista dele abre "+(cel()?"logo abaixo":"à direita")+". Nela você informa quantidade, dente (em implantes e extrações, ex.: 34A) e o valor cobrado.",".st2"],
  ["#payCard .chips","3. Pagamento","Escolha a forma de pagamento. No crédito e no boleto parcelado, os botões mostram o valor de cada parcela. Em <b>Entrada + restante</b>, parte é paga à vista.",P1(3)],
  ["#mop","Taxa e imposto","Toque para abrir. No cartão, escolha se o <b>paciente paga</b> a taxa da maquininha ou se a <b>clínica absorve</b>. Marque <b>Sem imposto</b> quando o valor for recebido no CPF. Essa venda não entra na lista de emissão de NF.",P1(3)],
  ["#out","4. Conferir","Veja quanto o paciente paga e quanto passar na maquininha.",P1(4)],
  ["#stSw","Pago ou pendente","<b>Pago</b> registra a venda no histórico. <b>Pendente</b> guarda como planejamento, para o paciente decidir depois.",P1(4)],
  ["#saveSale","Fechar","Toque para salvar. Se faltar alguma informação, o sistema mostra a lista e leva direto ao campo. Em <b>PDF</b> você gera o orçamento do paciente.",P1(4)]]]},
pend:function(){return["Planejamentos",[
  [null,"Orçamentos esperando resposta","Tudo o que foi salvo como <b>Pendente</b> na venda fica aqui, agrupado por paciente.",function(){dPend(false)}],
  ["#pkp .kp","Resumo","Total em aberto, orçamentos parados há mais de 30 dias e valor médio.",function(){dPend(false)}],
  ["#pq","Buscar","Encontre o paciente pelo nome.",function(){dPend(false)}],
  ["#pkp .fch2","Ordenar","Comece por <b>Mais antigos</b> para retomar quem está esperando há mais tempo, ou por <b>Maior valor</b>.",function(){dPend(false)}],
  ["#ptab .prow","Abrir o paciente","Toque no nome para ver os orçamentos dele. Vamos abrir este como exemplo.",function(){dPend(false)}],
  ["#ptab [data-pay]","Mover para pago","O paciente aceitou? Toque aqui: a venda abre preenchida para você conferir e fechar.",function(){dPend(true)}],
  ["#ptab [data-open]","Abrir na calculadora","Use para mudar procedimentos, valores ou forma de pagamento.",function(){dPend(true)}],
  ["#ptab .ocard .rj","Reprovar","O paciente desistiu? Escolha o motivo e o orçamento vai para a aba <b>Reprovados</b> e pode ser reaberto depois.",function(){dPend(true)}],
  ["#ppdf","PDF dos orçamentos","Marque um ou mais orçamentos e gere um PDF, completo ou na versão do paciente.",function(){dPend(true)}]],function(){var a=!!acha("#pback");return function(){dPend(a)}}]},
hist:function(){return["Histórico de vendas",[
  [null,"Todas as vendas fechadas","Aqui ficam as vendas pagas. As manutenções de ortodontia ainda não recebidas aparecem como <b>Pendente</b> e não contam no faturado."],
  ["#hsq","Buscar","Digite o nome do paciente. A busca olha todos os meses."],
  ["#hkp .fch2","Período","Veja o mês atual, o anterior, os últimos 90 dias ou tudo."],
  ["#hkp .kp","Resumo do período","Total faturado e ticket médio"+(pode("lucro")?", além do lucro líquido":"")+"."],
  ["#htab .hr:not(.hpd)","Abrir e corrigir","Toque em uma venda para abrir e alterar. Ao salvar, ela é atualizada, sem duplicar."],
  ["#htab .hr .x","Excluir","O <b>✕</b> apaga a venda do histórico. O sistema pede confirmação antes, e não dá para desfazer."]]]},
"rel-com":function(){var td=pode("rel-com-all");return["Comissões",[
  [null,td?"Comissões da equipe":"Suas comissões",td?"Mostra quanto cada pessoa tem a receber, calculado a partir das vendas fechadas.":"Mostra quanto você tem a receber, calculado a partir das vendas fechadas."],
  FIL,["#rinds","Pessoas","Escolha uma ou mais pessoas para filtrar, ou deixe em <b>Todos</b>."],
  ["#rbody>div:first-child","Total","A soma das comissões do período."+(td?" Logo abaixo, a comparação por pessoa.":"")],
  ["#rbody table","Venda por venda","Cada linha mostra o paciente, a parcela, o percentual e a comissão. Em boleto parcelado, a comissão acompanha as parcelas."],
  ["#rpdf","Gerar PDF","Baixe o relatório para enviar ou imprimir."],
  ["#rarqBtn","Arquivar mês","Guarda uma cópia do mês como está hoje, útil depois de pagar as comissões. Escolha o mesmo mês em De e Até."]]]},
"rel-ven":function(){return["Relatório de vendas",[
  [null,"O que mais vende e quem mais vende","Use esta aba para analisar as vendas de um período."],
  FIL,["#rinds","Indicação","Filtre pelas vendas que vieram de uma pessoa, ou pelas que não tiveram indicação."],
  ["#vOpts","Custos e lucro","Marque para incluir custos e lucro no relatório e no PDF."],
  ["#rbody .kp","Totais","Total vendido, ticket médio e, se marcado, o lucro."],
  ["#rbody .two","Comparações","À esquerda, os procedimentos que mais venderam em valor. À direita, as vendas por vendedor."],
  ["#rpdf","Gerar PDF","Baixe o relatório do período escolhido."]]]},
reprov:function(){return["Reprovados",[
  [null,"Orçamentos que não fecharam","Os planejamentos reprovados ficam guardados aqui. Vale revisitar de tempos em tempos."],
  ["#rpkp .kp","Resumo","Valor total reprovado e o que foi reprovado nos últimos 30 dias."],
  ["#rq","Buscar","Encontre o paciente pelo nome."],
  ["#rptab .prow","Ver e reabrir","Toque no paciente para ver os orçamentos e o motivo de cada um. Se ele voltar atrás, use <b>Reabrir</b>: o orçamento volta para Planejamentos."]]]},
"rel-nf":function(){return["Vendas a emitir NF",[
  [null,"Lista para a contabilidade","Reúne as vendas que precisam de nota fiscal, por paciente. Vendas marcadas como <b>Sem imposto</b> (recebidas no CPF) não entram."],
  ["#nfp","Período","Escolha o mês ou um intervalo de datas."],
  ["#nkp .kp","Resumo","Total a emitir e quantos pacientes estão sem CPF válido."],
  ["#nftab .nfr","Paciente","Marque quem vai para o relatório. Se faltar o CPF, dá para preencher aqui mesmo."],
  ["#nfall","Selecionar todos","Marca ou desmarca a lista inteira de uma vez."],
  ["#nfpdf","Gerar PDF","Cria o relatório dos selecionados, com CPF, procedimentos, pagamento e vencimentos dos boletos."]]]},
"cus-plan":function(){return["Planejamento mensal",[
  [null,"Previsto e gasto real","Acompanhe, mês a mês, se os gastos da clínica estão dentro do orçamento."],
  ["#cv-plan .mnav","Escolha o mês","Use as setas para ver meses anteriores ou planejar os próximos."],
  ["#psum","Resumo","Quanto era esperado, quanto já foi gasto e o que ainda resta."],
  ["#cv-plan .ptab","Lançar o gasto","Digite o valor pago em <b>Gasto real</b>. O status avisa quando o custo passa do previsto."],
  ["#pen","Gastos esporádicos","Conserto, curso, equipamento: lance aqui o que não se repete todo mês, com nome e valor."],
  ["#svC","Salvar","Toque ao terminar para guardar na nuvem."]]]},
"cus-orc":function(){return["Orçamento da clínica",[
  [null,"Os custos que se repetem","Cadastre aqui o que a clínica gasta todo mês. Esses valores alimentam o Planejamento mensal e a Home."],
  ["#cv-orc .sw, #cv-orc .btn.two","Fixos e variáveis","<b>Fixos</b> são os que não mudam, como aluguel. <b>Variáveis</b> dependem do movimento, como insumos."],
  ["#cv-orc .otab","Valores","Preencha o valor mensal de cada item. O <b>✕</b> remove a linha."],
  ["#oan","Adicionar","Escreva o nome e o valor do novo custo e toque em <b>Adicionar</b>."],
  ["#ott","Total","A soma de tudo, atualizada na hora."],
  ["#svC","Salvar","Toque ao terminar para guardar na nuvem."]]]},
"cus-proc":function(){var a=function(){dCus(true)};return["Custo por procedimento",[
  [null,"Preço, custo e lucro de cada procedimento","É daqui que saem o valor de tabela, o valor sugerido e o lucro mostrados na venda.",function(){dCus(false)}],
  ["#ctab .srch","Buscar","Digite o nome para achar o procedimento.",function(){dCus(false)}],
  ["#ctab .pcard .phd","Abrir o cartão","Toque no nome para abrir ou fechar. Em <b>Editar</b> você muda nome, cadeira, preço e custo. Vamos abrir este como exemplo.",function(){dCus(false)}],
  ["#ctab .pcard .ppr","Preço de venda","O valor de tabela, que já entra preenchido na venda.",a],
  ["#ctab .pcard table","Custos","Lance os insumos, o custo de material ou laboratório e as <b>horas de cadeira</b> usadas.",a],
  ["#nn","Novo procedimento","Falta algum? Preencha nome, preço e cadeira e toque em adicionar.",function(){dCus(false)}],
  ["#em","Atendimento emergencial","Valor cobrado a mais quando o paciente vem de emergência. Entra no faturamento, não é custo."],
  ["#hcalc","Cálculo por hora","Defina quanto custa a hora de cada cadeira, pela meta ou pelos custos da clínica."],
  ["#svC","Salvar","Toque ao terminar para guardar na nuvem."]],function(){var c=acha("#ctab .pcard"),f=c&&c.classList.contains("pcol");return function(){dCus(!f)}}]},
"cus-tax":function(){return["Taxas da maquininha",[
  [null,"Taxas, imposto e boleto","Estes percentuais são usados em todas as vendas para calcular parcelas e lucro."],
  ["#ttab","Taxas por bandeira","Confira com a sua operadora e preencha a taxa de cada modalidade, por bandeira."],
  ["#aliq","Imposto","Alíquota aplicada às vendas marcadas como <b>Com imposto</b>."],
  ["#bolac","Boleto parcelado","Custo cobrado por mês de boleto e quando vence o primeiro."],
  ["#svT","Salvar taxas","Vale para as próximas vendas. As já fechadas não mudam."]]]},
fluxo:function(){return["Fluxo do mês",[
  [null,"O dinheiro que entra e sai","Registre dia a dia o que a clínica recebeu e pagou."],
  ["#fmi","Escolha o mês","Use as setas ou o campo. À direita, veja até 3 meses lado a lado."],
  ["#fnew","Novo lançamento","Escolha se é entrada ou saída, a data, o valor e se já foi <b>Realizado</b> ou é <b>Previsto</b>."],
  ["#fluxo .fday .fadd","Lançar em um dia","O <b>+</b> ao lado do dia já abre o lançamento com a data certa."],
  ["#fluxo .fcons","Fechamento","Total recebido, despesas e saldo do mês. Compare com o saldo real da conta para conferir."],
  ["#fimp","Importar planilha","Traga os lançamentos da planilha de controle de vendas."],
  ["#fcsv","Baixar Excel","Exporta o que está na tela para uma planilha."]]]},
indic:function(){return["Indicações",[
  [null,"Quem recebe e quanto","Cadastre as pessoas que indicam ou vendem e as regras de comissão."],
  ["#inn","Nova pessoa","Escreva o nome e toque em <b>Adicionar</b>. Ele passa a aparecer nas vendas."],
  ["#cmbox","Regras de comissão","Percentual de quem indica, de quem vende e as faixas por volume no mês."],
  ["#bonbox","Bônus automáticos","Valores fixos pagos por lead que compareceu e por canal realizado."],
  ["#itab","Pessoas cadastradas","Veja o total de comissões de cada uma. O <b>✕</b> remove da lista."],
  ["#svI","Salvar","Toque ao terminar para guardar na nuvem."]]]},
leads:function(){return["CRM",[
  [null,"Do primeiro contato ao tratamento","Cada cartão é um interessado. O objetivo é levá-lo até <b>Tratamento fechado</b>, sem deixar ninguém sem retorno."],
  ["#crmN","Novo lead","Cadastre nome, telefone, procedimento e valor. Preencha a data da avaliação, se já houver."],
  ["#crmC .cbo","Etapas","Cada coluna é uma etapa. "+(cel()?"Deslize para o lado para ver todas.":"Arraste o cartão para a próxima coluna, ou use <b>Mover</b>.")],
  ["#crmC .lc","O cartão","Toque no nome para ver e editar. O ponto vermelho avisa que o lead está sem contato há 7 dias ou mais."],
  ["#crmC .lbar","Ações rápidas","<b>Falei</b> registra o contato de hoje, <b>Lembrete</b> marca quando retornar, <b>WhatsApp</b> abre a conversa pronta e <b>Mover</b> troca a etapa."],
  [".cfi","Filtros","Comece o dia por <b>Lembrete atrasado</b>, <b>Enviar lembrete</b> e <b>Esfriando</b>."],
  ["#crmQ","Buscar","Encontre por nome, procedimento ou telefone."],
  ["#crmM","Mensagem","Escolha o texto do lembrete de avaliação enviado pelo WhatsApp."]]]},
orto:function(){return document.body.classList.contains("soorto")||!pode("orto")?["Ortodontia",[
  [null,"Sua agenda de ortodontia","Aqui estão as suas consultas, os seus pacientes e a sua comissão."],
  ["#orto .kp","Resumo","Pacientes em tratamento, consultas de hoje e do mês e a sua comissão até agora."],
  ['#orto [data-or="ag"]',"Agenda","As consultas do mês. Quando atender, <b>segure</b> o botão <b>Executar</b> por um instante e registre a evolução."],
  ['#orto [data-or="pac"]',"Pacientes","Abra a ficha para ver consultas, evolução clínica, imagens e documentos."],
  ['#orto [data-or="com"]',"Minhas comissões","A instalação conta quando é realizada. A manutenção conta quando o boleto do paciente é pago."],
  ["#orto [data-mm]","Trocar o mês","Use as setas para ver outros meses."]]]
 :["Ortodontia",[
  [null,"Gestão dos aparelhos","Acompanhe os boletos, a agenda e a ficha de cada paciente."],
  ["#oN","Nova venda","Abre a venda de ortodontia."],
  ["#orto .kp","Resumo","Pacientes em tratamento, valor recebido, a receber e atrasado."],
  ['#orto [data-ov="bol"]',"Boletos","As cobranças do mês. Toque em <b>Marcar pago</b> quando o paciente pagar: só então o valor entra no faturamento."],
  ['#orto [data-ov="ent"]',"Entradas","Entradas programadas. A instalação é liberada quando todos os boletos da entrada forem pagos."],
  ['#orto [data-ov="ag"]',"Agenda","Consultas do mês. O sistema não deixa marcar dois pacientes no mesmo horário."],
  ['#orto [data-ov="pac"]',"Pacientes","Abra a ficha para ver pagamentos, consultas, evolução clínica e documentos."],
  ['#orto [data-ov="prop"]',"Propostas","Contratos salvos que o paciente ainda não fechou."],
  ['#orto [data-ov="resp"]',"Comissão da dentista","Quanto pagar à responsável pela ortodontia no mês."],
  ["#oR","Valores e regras","Preços, quantidade de boletos, vencimento e horários. Mudanças valem só para novos contratos."]]]},
acessos:function(){return["Acessos",[
  [null,"Quem usa o sistema","Controle o que cada pessoa vê e acompanhe o que foi feito."],
  ["#acN","Criar novo acesso","Informe nome e e-mail e marque as abas liberadas. Depois envie o link para a pessoa criar a senha."],
  ["#acP .ps","Pessoa","Toque no nome para ver a atividade, editar as abas, gerar um novo link ou bloquear o acesso."],
  ["#acP [data-co]","Entrar como","Veja o sistema como essa pessoa vê. O que você alterar fica registrado no seu nome."],
  ["#acR .kpA","Resumo da equipe","Vendas, planejamentos e simulações no período."],
  ["#acR .cD","Atividade","Escolha o período para ver tudo o que foi feito, por quem e quando."]]]}};

/* ---- motor ---- */
var A=null;
function aba(){var b=$('#topnav [data-go][aria-current="page"]');return b&&b.dataset.go}
function alvo(p){if(!p[0])return null;return acha(p[0])}
window.tutorial=function(){if(A)return;var v=aba(),d=T[v]&&T[v]();if(!d)return;if(window.sbSet&&cel())sbSet(false);
  var volta=d[2]?d[2]():null;if(v==="calc"){if(document.body.classList.contains("vorto")){var o0=ortoEstado();volta=function(){ortoEstado(o0)}}else{var e0=vendeEstado(),c0={at:e0.at,viu:Object.assign({},e0.viu)};volta=function(){vendeEstado(c0)}}}
  var y=scrollY,foco=document.activeElement,el=document.createElement("div");el.id="tut";el.innerHTML='<div class="ttf"></div><div class="ttb" role="dialog" aria-modal="true" aria-labelledby="ttT" aria-describedby="ttX"><div class="tth"><small></small><button type="button" class="ttc" aria-label="Fechar tutorial">✕</button></div><h3 id="ttT"></h3><p id="ttX"></p><div class="ttp" aria-hidden="true"><i></i></div><div class="tta"><button type="button" class="btn ttv">Voltar</button><button type="button" class="btn p ttn">Próximo</button></div></div>';document.body.appendChild(el);
  A={el:el,L:d[1].filter(function(p){return !p[0]||p[3]||p[4]||acha(p[0])}),nome:d[0],i:-1,volta:volta,y:y,foco:foco};
  el.querySelector(".ttc").onclick=fim;el.querySelector(".ttv").onclick=function(){anda(-1)};el.querySelector(".ttn").onclick=function(){anda(1)};
  addEventListener("keydown",tecla,true);addEventListener("resize",poe);addEventListener("scroll",poe,{passive:true,capture:true});anda(1);el.querySelector(".ttn").focus({preventScroll:true})};
function tecla(e){if(!A)return;if(e.key==="Escape"){e.preventDefault();e.stopPropagation();fim()}else if(e.key==="ArrowRight"){e.preventDefault();anda(1)}else if(e.key==="ArrowLeft"){e.preventDefault();anda(-1)}else if(e.key==="Tab"){var f=[].filter.call(A.el.querySelectorAll("button"),visto),i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}}
function fim(){if(!A)return;var a=A;A=null;removeEventListener("keydown",tecla,true);removeEventListener("resize",poe);removeEventListener("scroll",poe,true);a.el.remove();try{if(a.volta)a.volta()}catch(e){}scrollTo(0,a.y);var b=$("#tutB");if(b)b.focus({preventScroll:true})}
/* avança até o próximo passo que existe na tela; os que não existem saem da conta */
function anda(s){var i=A.i+s;if(i<0)return;while(i<A.L.length){var p=A.L[i];if(p[3])try{p[3](true)}catch(e){}var a=alvo(p);if(!p[0]||a||p[4]){A.i=i;A.a=a||(p[5]?acha(p[5]):null);A.t=a||!p[4]?p[2]:p[4];return mostra(p)}A.L.splice(i,1);if(s<0){i--;if(i<0)return}}fim()}
function mostra(p){var q=function(s){return A.el.querySelector(s)};q("small").textContent=A.nome+" · "+(A.i+1)+" de "+A.L.length;q("#ttT").textContent=p[1];q("#ttX").innerHTML=A.t;q(".ttp i").style.width=(A.i+1)/A.L.length*100+"%";q(".ttv").style.visibility=A.i?"visible":"hidden";q(".ttn").textContent=A.i===A.L.length-1?"Concluir":A.i?"Próximo":"Começar";
  if(A.a){var r=A.a.getBoundingClientRect(),topo=cel()?84:24,livre=innerHeight-(cel()?A.el.querySelector(".ttb").offsetHeight+90:0);if(r.top<topo||r.bottom>livre)scrollTo(0,Math.max(0,scrollY+r.top-(r.height<livre-topo-20?Math.max(topo,(livre-r.height)/2):topo)))}
  poe();requestAnimationFrame(poe);setTimeout(poe,360)}
function poe(){if(!A)return;var f=A.el.querySelector(".ttf"),b=A.el.querySelector(".ttb"),W=innerWidth,H=innerHeight,w=b.offsetWidth,h=b.offsetHeight,g=8;
  if(!A.a||!visto(A.a)){f.className="ttf cheio";f.style.cssText="";b.style.left=(W-w)/2+"px";b.style.top=Math.max(12,(H-h)/2)+"px";return}
  f.className="ttf";var r=A.a.getBoundingClientRect(),x0=Math.max(4,r.left-g),y0=Math.max(4,r.top-g),x1=Math.min(W-4,r.right+g),y1=Math.min(H-4,r.bottom+g);if(y1<y0+10)y1=y0+10;f.style.left=x0+"px";f.style.top=y0+"px";f.style.width=x1-x0+"px";f.style.height=y1-y0+"px";
  var x,y;if(cel()){x=(W-w)/2;y=y1+12+h<H-10?y1+12:y0-h-12>8?y0-h-12:H-h-10}
  else{x=Math.min(Math.max(12,x0),W-w-12);if(y1+h+14<H)y=y1+14;else if(y0-h-14>0)y=y0-h-14;else{y=Math.min(Math.max(12,y0),H-h-12);if(x1+w+14<W)x=x1+14;else if(x0-w-14>0)x=x0-w-14;else{x=W-w-24;y=H-h-24}}}
  b.style.left=x+"px";b.style.top=y+"px"}

/* ---- botão no topo ---- */
var hb=$(".top .hbtns");if(hb){var bt=document.createElement("button");bt.type="button";bt.id="tutB";bt.className="btn";bt.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.8M12 16.6v.1"/></svg><span>Tutorial</span>';bt.title="Como usar esta aba";bt.onclick=function(){tutorial()};hb.prepend(bt)}
})();
