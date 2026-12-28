"use strict";
/* 8.41 · Explicação + questões inéditas (estilo FGV). Em "a", a 1ª alternativa é a certa; a tela embaralha. */
const BANCO=[{id:"ct",g:"rfb",disc:"Direito Tributário e Previdenciário",n:"Crédito tributário: suspensão, extinção, exclusão, decadência e prescrição",
teoria:`<p><b>Base: CTN com a LC 236/2026.</b> A FGV narra um caso e pergunta o efeito jurídico. Primeiro classifique: <b>suspende</b>, <b>extingue</b> ou <b>exclui</b>?</p>
<h3>Suspensão (art. 151): trava a cobrança</h3><p>Moratória; depósito integral; impugnações, recursos e manifestação de inconformidade; liminar em MS; liminar ou tutela provisória em outra ação; parcelamento. <b>Novos:</b> instituição de arbitragem; proposta de transação aceita; acordo de mediação; seguro garantia ou fiança aceitos pelo credor em execução fiscal.</p>
<p><b>Pegadinhas:</b> não dispensa obrigação acessória. Depósito só suspende se integral e em dinheiro (Súm. 112/STJ). Não se exige depósito ou caução para impugnar ou recorrer. Parcelamento não exclui juros e multa, salvo lei.</p>
<h3>Extinção (art. 156): acaba o crédito</h3><p>Pagamento; compensação; transação; remissão; prescrição e decadência; conversão de depósito em renda; pagamento antecipado + homologação; consignação julgada procedente; decisão administrativa irreformável; decisão judicial transitada; dação em <b>imóveis</b>. <b>Novos:</b> sentença arbitral favorável ao sujeito passivo transitada; cumprimento do acordo de mediação.</p>
<h3>Exclusão (art. 175): só isenção e anistia</h3><p>Isenção alcança tributo e depende de lei. Anistia alcança <b>infrações anteriores</b> à lei; não vale para crime, contravenção, dolo, fraude, simulação e, salvo disposição contrária, conluio. Remissão (perdão do crédito) é <b>extinção</b>.</p>
<p>Suspensão, exclusão, isenção e dispensa de acessória: interpretação <b>literal</b> (art. 111).</p>
<h3>Decadência: 5 anos para lançar</h3><p>Regra (173, I): 1º dia do exercício seguinte. Vício formal (173, II): da decisão definitiva que anulou. Homologação <b>com pagamento, mesmo parcial</b>: do fato gerador (150, §§ 4º e 6º). Sem declaração nem pagamento: 173, I (Súm. 555/STJ). Dolo, fraude ou simulação: 173, I (150, § 5º).</p>
<h3>Prescrição: 5 anos para cobrar (art. 174)</h3><p>Conta da constituição definitiva. Declaração do contribuinte já constitui o crédito (Súm. 436/STJ). <b>Interrompe</b> (volta a contar do zero): despacho que ordena a citação; protesto judicial ou extrajudicial da CDA; ato judicial que constitua em mora; reconhecimento do débito; instauração de mediação; instituição de arbitragem; e outras hipóteses novas do § 1º (falência, execução extrajudicial).</p>
<h3>Certidão</h3><p>Exigibilidade suspensa, crédito não vencido ou execução com penhora: <b>positiva com efeito de negativa</b> (art. 206).</p>`,
q:[
["A sociedade Alfa impugnou tempestivamente um auto de infração e pede certidão para licitar. Não há outros débitos. Ela obterá certidão:",["positiva com efeitos de negativa","negativa","positiva, sem efeitos de negativa","negativa com efeitos de positiva","de exclusão do crédito"],"A impugnação suspende a exigibilidade (151, III) e o art. 206 dá à certidão positiva os mesmos efeitos da negativa. O crédito existe, por isso ela não é negativa."],
["Contribuinte deposita em dinheiro 80% do valor cobrado para suspender a exigibilidade. O depósito:",["não suspende, pois precisa ser integral","suspende proporcionalmente a 80% por força de lei","suspende se houver liminar posterior sobre os 20%, apenas pelo depósito","extingue 80% do crédito","suspende, desde que o contribuinte declare a intenção de complementar"],"Art. 151, II, e Súmula 112/STJ: somente o depósito integral e em dinheiro suspende."],
["Assinale a alternativa que apresenta apenas causas de exclusão do crédito tributário.",["Isenção e anistia","Remissão e anistia","Isenção e remissão","Moratória e isenção","Anistia e transação"],"Art. 175. Remissão e transação extinguem; moratória suspende."],
["Lei concede perdão total de crédito de diminuta importância já constituído. Trata-se de:",["remissão, causa de extinção","anistia, causa de exclusão","isenção, causa de exclusão","moratória, causa de suspensão","transação, causa de suspensão"],"Perdão do crédito por diminuta importância é remissão (172, III) e extingue (156, IV). Anistia perdoa infração."],
["Lei publicada em junho concede anistia. Ela alcança:",["infrações cometidas antes de sua vigência, excluídas as praticadas com fraude","infrações cometidas antes e depois de sua vigência","apenas infrações futuras","qualquer infração anterior, inclusive crimes tributários","o tributo devido, dispensando seu pagamento"],"Art. 180: só infrações anteriores e não abrange crimes, contravenções, dolo, fraude ou simulação."],
["Concedida isenção de um imposto, a empresa beneficiada deixa de entregar a declaração exigida. Essa conduta é:",["irregular, pois a exclusão não dispensa obrigações acessórias","regular, pois o acessório segue o principal","regular, pois não há crédito","irregular apenas se houver tributo a pagar","regular enquanto durar a isenção"],"Art. 175, parágrafo único."],
["A norma que trata de suspensão do crédito tributário deve ser interpretada:",["literalmente","por analogia","por equidade","de forma sempre mais favorável ao infrator","extensivamente"],"Art. 111, I."],
["Tributo sujeito a homologação, com fato gerador em 10/03/2022. O contribuinte declarou e pagou a menor, sem dolo. O prazo decadencial para lançar a diferença começa em:",["10/03/2022","01/01/2023","01/01/2024","10/03/2023","na data do pagamento parcial, se posterior"],"Art. 150, §§ 4º e 6º: havendo pagamento, ainda que parcial, conta-se do fato gerador."],
["Tributo sujeito a homologação, fato gerador em 2022, lançamento possível no próprio ano. O contribuinte não declarou nem pagou. O prazo decadencial começa em:",["01/01/2023","na data do fato gerador","01/01/2022","no vencimento","na data em que o Fisco descobrir a omissão"],"Súmula 555/STJ e art. 173, I: primeiro dia do exercício seguinte."],
["Houve pagamento antecipado, mas ficou comprovada simulação. A decadência conta-se:",["do primeiro dia do exercício seguinte àquele em que o lançamento poderia ser efetuado","do fato gerador","da descoberta da simulação","da data do pagamento","não há prazo decadencial"],"Art. 150, § 5º, incluído pela LC 236/2026, remete ao art. 173, I."],
["Um lançamento foi anulado por vício formal em decisão que se tornou definitiva em 20/05/2025. O Fisco pode lançar novamente até cinco anos contados de:",["20/05/2025","01/01/2026","data do fato gerador","data do lançamento anulado","01/01/2025"],"Art. 173, II."],
["O contribuinte entrega declaração reconhecendo débito e não paga. Para cobrar, o Fisco:",["não precisa lançar, pois o crédito já está constituído","precisa lavrar auto de infração em cinco anos","precisa notificar lançamento de ofício","só pode cobrar após homologação expressa","deve aguardar cinco anos para a homologação tácita"],"Súmula 436/STJ."],
["A prescrição da ação de cobrança do crédito tributário tem prazo de cinco anos contados:",["da constituição definitiva do crédito","do fato gerador","do primeiro dia do exercício seguinte","da inscrição em dívida ativa","do ajuizamento da execução"],"Art. 174, caput."],
["Em execução fiscal, a prescrição é interrompida:",["pelo despacho do juiz que ordenar a citação","somente pela citação válida","pela inscrição em dívida ativa","pela penhora","pela expedição da CDA"],"Art. 174, § 1º, I. A regra antiga (citação pessoal) mudou com a LC 118/2005."],
["O Fisco leva a CDA a protesto extrajudicial. Quanto à prescrição, o protesto:",["interrompe o prazo","suspende a exigibilidade do crédito","não produz efeito","extingue o crédito","inicia o prazo decadencial"],"Art. 174, § 1º, II."],
["O devedor envia carta, fora de qualquer processo, reconhecendo inequivocamente o débito antes de consumada a prescrição. Isso:",["interrompe a prescrição","suspende a prescrição pelo mesmo tempo já decorrido","não tem efeito, por ser extrajudicial","constitui novo lançamento","suspende a exigibilidade"],"Art. 174, § 1º, IV: ato inequívoco, ainda que extrajudicial."],
["Sobre o parcelamento, salvo disposição de lei em contrário:",["não exclui a incidência de juros e multas","extingue o crédito na primeira parcela","exclui a multa","dispensa as obrigações acessórias","independe de lei específica"],"Art. 155-A, caput e § 1º."],
["Contribuinte questiona em juízo um tributo pago e quer compensar o valor antes do trânsito em julgado. A compensação é:",["vedada","permitida com caução","permitida se houver sentença de 1º grau","permitida se houver liminar","permitida por sua conta e risco"],"Art. 170-A."],
["Pagamento indevido de tributo ocorrido em 05/04/2023. O prazo de cinco anos para pedir restituição conta-se:",["da extinção do crédito, no caso o pagamento","de 01/01/2024","da homologação tácita","da descoberta do erro","da inscrição em dívida ativa"],"Art. 168, I, com o art. 3º da LC 118/2005: na homologação, a extinção se dá no pagamento antecipado."],
["Assinale a hipótese que NÃO suspende a exigibilidade do crédito.",["Consulta informal feita no balcão de atendimento","Liminar em mandado de segurança","Recurso administrativo","Moratória","Tutela provisória em ação anulatória"],"Art. 151. Consulta informal não está no rol."],
["Para admitir recurso administrativo, o ente exige depósito de 30% do valor discutido. A exigência é:",["vedada","válida se prevista em lei","válida apenas em 2ª instância","válida para grandes contribuintes","válida se convertida em renda ao final"],"Art. 151, § 2º (LC 236/2026)."],
["A administração aceita proposta de transação nos termos da lei. A aceitação:",["suspende a exigibilidade","extingue o crédito de imediato","exclui o crédito","interrompe a decadência","não produz efeito até o pagamento total"],"Art. 151, VIII. A transação cumprida é que figura na extinção (156, III)."],
["Instituída a arbitragem especial tributária, quanto ao crédito e à prescrição, há:",["suspensão da exigibilidade e interrupção da prescrição","extinção do crédito e interrupção da prescrição","apenas suspensão da decadência","exclusão do crédito","nenhum efeito até a sentença"],"Arts. 151, VII, e 174, § 1º, VI."],
["A sentença arbitral transitada em julgado extingue o crédito quando:",["for favorável ao sujeito passivo","for favorável à Fazenda","for proferida, qualquer que seja o resultado","for homologada pelo CARF","houver depósito integral"],"Art. 156, XII."],
["Na mediação tributária, o cumprimento do acordo é causa de:",["extinção do crédito","exclusão do crédito","suspensão da exigibilidade","interrupção da decadência","anistia"],"Art. 156, XIII. O acordo suspende (151, IX); o cumprimento extingue."],
["Em execução fiscal, o credor aceita seguro garantia regular, sem sinistro. O efeito é:",["suspensão da exigibilidade","extinção do crédito","exclusão do crédito","conversão em renda","interrupção da decadência"],"Art. 151, X (LC 236/2026). Não confunda com o depósito, que exige dinheiro e integralidade (Súm. 112)."],
["A dação em pagamento prevista no CTN como causa de extinção refere-se a:",["bens imóveis, na forma da lei","qualquer bem móvel","títulos da dívida de outro ente","serviços prestados ao Estado","precatórios de terceiros"],"Art. 156, XI."],
["O contribuinte depositou o valor integral, perdeu a ação e a decisão transitou. O crédito se extingue pela:",["conversão do depósito em renda","prescrição","remissão","compensação","anistia"],"Art. 156, VI."],
["Lei ordinária federal fixa em dez anos o prazo decadencial de contribuições previdenciárias. Essa regra é:",["inconstitucional","válida por ser especial","válida para contribuinte individual","válida se houver dolo","válida para créditos declarados"],"Súmula Vinculante 8: prescrição e decadência tributárias exigem lei complementar."],
["Auditor notifica o sujeito passivo de medida preparatória indispensável ao lançamento em março do mesmo ano do fato gerador. Quanto à decadência, o prazo:",["passa a contar da notificação","continua contando de 1º de janeiro do ano seguinte","fica suspenso","é interrompido após já iniciado em janeiro seguinte","passa a ser de dez anos"],"Art. 173, parágrafo único: a notificação antecipa o início da contagem."]
]}];
MODS.quest={n:"Questões",ic:"graduation-cap",c1:"#1D4ED8",c2:"#1D4ED8",g:1,v:{v:"quest"}};
(()=>{const s=document.createElement("style");s.textContent=`.qz h3{margin:16px 0 4px}.qz p{line-height:1.6;margin:6px 0}
.qz .al{display:block;width:100%;text-align:left;background:#8881;border:2px solid transparent;color:inherit;border-radius:12px;padding:11px 14px;margin-top:8px;cursor:pointer;line-height:1.45}
.qz .al.ok{border-color:#22c55e;background:#22c55e22}.qz .al.no{border-color:#ef4444;background:#ef444422}`;document.head.appendChild(s);})();
(()=>{
const reg=()=>single("quest27",{r:{}});
/* ordem fixa por questão, sem deixar a certa sempre na mesma letra */
const ordem=(i)=>{const o=[0,1,2,3,4];let h=(i+1)*2654435761>>>0;for(let k=4;k>0;k--){h=(h*1103515245+12345)>>>0;const j=(h>>>16)%(k+1);[o[k],o[j]]=[o[j],o[k]];}return o;};
VIEWS.quest=()=>{const T=BANCO.find(x=>x.id===VIEW.t)||BANCO[0],aba=VIEW.aba||"teoria",r=reg().r||{};
  const ids=T.q.map((_,i)=>i),feitas=ids.filter(i=>r[T.id+i]!=null),certas=feitas.filter(i=>r[T.id+i]==="0"||r[T.id+i]===0);
  let h=`<div class="app qz">${topbar("Questões","quest")}<div class="card"><b>${esc(T.n)}</b><div class="small">${feitas.length} de ${T.q.length} respondidas · ${certas.length} certas${feitas.length?" ("+Math.round(certas.length/feitas.length*100)+"%)":""}</div></div>
  <div class="btns">${[["teoria","Explicação"],["q","Questões"],["err","Meus erros ("+(feitas.length-certas.length)+")"]].map(([v,l])=>`<button class="btn ${aba===v?"":"ghost"}" data-a="qzAba" data-v="${v}">${l}</button>`).join("")}</div>`;
  if(aba==="teoria")h+=`<div class="card">${T.teoria}</div>`;
  else{if(aba==="err"&&!VIEW.fila)VIEW.fila=ids.filter(i=>r[T.id+i]!=null&&r[T.id+i]!==0);
    const fila=aba==="err"?VIEW.fila:ids;
    if(VIEW.n==null){const p=fila.findIndex(i=>r[T.id+i]==null);VIEW.n=aba==="q"&&p>0?p:0;}
    if(!fila.length)h+=`<div class="card">Nenhum erro para revisar.</div>`;
    else{const pos=Math.min(VIEW.n,fila.length-1),i=fila[pos],Q=T.q[i],e=Q[0],a=Array.isArray(Q[1][0])||Q.length>3?Q.slice(1):Q[1],why=Q.length>3?"":Q[2],resp=aba==="err"?VIEW.resp:r[T.id+i];
      h+=`<div class="card"><div class="small">Questão ${pos+1} de ${fila.length} · inédita, estilo FGV</div><p><b>${esc(e)}</b></p>${ordem(i).map((o,k)=>`<button class="al ${resp==null?"":o===0?"ok":o===resp?"no":""}" data-a="qzResp" data-i="${i}" data-o="${o}">${"ABCDE"[k]}) ${esc([].concat(a[o])[0])}${resp!=null&&Array.isArray(a[o])?`<div class="small">${o===0?"✔":"✘"} ${esc(a[o][1])}</div>`:""}</button>`).join("")}
      ${resp==null?"":`<p>${resp===0?"✅ Certo.":"❌ Errado."} ${esc(why)}</p>`}
      <div class="btns"><button class="btn ghost" data-a="qzIr" data-n="${Math.max(0,pos-1)}">‹ Anterior</button><button class="btn" data-a="qzIr" data-n="${(pos+1)%fila.length}">Próxima ›</button></div></div>`;}
    h+=aba==="q"&&feitas.length?`<button class="lk" data-a="qzZerar">Refazer todas</button>`:"";}
  return h+"</div>";};
ACT.qzAba=el=>{VIEW.aba=el.dataset.v;VIEW.n=VIEW.fila=VIEW.resp=null;rr();};
ACT.qzIr=el=>{VIEW.n=+el.dataset.n;VIEW.resp=null;rr();};
ACT.qzResp=el=>{const T=BANCO.find(x=>x.id===VIEW.t)||BANCO[0],d=reg(),k=T.id+el.dataset.i,o=+el.dataset.o;d.r=d.r||{};
  if(VIEW.aba==="err"){if(VIEW.resp!=null)return;VIEW.resp=o;}else if(d.r[k]!=null)return;
  VIEW.n=VIEW.n||0;d.r[k]=o;save(d);rr();};
ACT.qzZerar=()=>confirmSheet("Refazer todas?","O placar deste tema volta a zero.","Refazer",()=>{const T=BANCO.find(x=>x.id===VIEW.t)||BANCO[0],d=reg();T.q.forEach((_,i)=>delete d.r[T.id+i]);save(d);VIEW.n=0;rr();});
ACT.qzAbrir=el=>go({v:"quest",t:el.dataset.t});
/* na grade, a disciplina com material ganha o botão */
const _g=VIEWS.grade;VIEWS.grade=function(){return _g.apply(this,arguments).replace(/<button class="btn full" data-a="tmrEstudar"/,m=>{
  const k=GRADE[VIEW.g]?VIEW.g:"rfb",c=GRADE[k].c[Math.min(VIEW.ci||0,GRADE[k].c.length-1)],d=c.d[Math.min(VIEW.di||0,c.d.length-1)];
  return BANCO.filter(b=>b.g===k&&b.disc===d.n).map(b=>`<button class="btn full" data-a="qzAbrir" data-t="${b.id}" style="margin-top:12px">📘 ${esc(b.n)}: explicação e ${b.q.length} questões</button>`).join("")+m;});};
})();

BANCO.push({id:"ob",g:"rfb",disc:"Direito Tributário e Previdenciário",n:"Obrigação tributária, sujeito passivo e responsabilidade",
teoria:`<p><b>Base: CTN com a LC 236/2026.</b> A FGV conta uma história (venda de empresa, morte, sócio, imóvel) e pergunta <b>quem paga, quanto e em que ordem</b>.</p>
<h3>Obrigação (art. 113)</h3><p><b>Principal:</b> pagar tributo <b>ou multa</b>; surge com o fato gerador. <b>Acessória:</b> fazer ou não fazer; decorre da <b>legislação</b>; descumprida, gera multa, que é obrigação principal.</p>
<p><b>Novo (113-A):</b> multa razoável e proporcional, com teto de 75%; 100% com fraude, sonegação ou conluio dolosos; 150% na reincidência. O teto não alcança multa isolada desvinculada de tributo ou crédito.</p>
<h3>Fato gerador (116 e 118)</h3><p>Situação de fato: quando ocorrem as circunstâncias materiais. Situação jurídica: quando definitivamente constituída. A validade do ato e seus efeitos são irrelevantes. A autoridade pode desconsiderar ato dissimulado (116, parágrafo único).</p>
<h3>Sujeito passivo (121 a 127-A)</h3><p>Contribuinte: relação pessoal e direta. Responsável: por lei. Contrato particular <b>não</b> se opõe ao Fisco (123). Solidariedade <b>sem benefício de ordem</b> (124). Capacidade tributária independe da civil e de PJ regular (126). Domicílio eleito pode ser recusado (127, § 2º). Intimação pode ser por domicílio eletrônico (127-A).</p>
<h3>Sucessão (129 a 133)</h3><p>Vale para fatos geradores até o ato, mesmo com lançamento posterior. Imóvel: adquirente responde, salvo quitação no título; em hasta pública, sub-roga no preço. Espólio: até a abertura da sucessão. Herdeiro e meeiro: até a partilha, no limite do quinhão ou meação. Estabelecimento: <b>integral</b> se o alienante para; <b>subsidiária</b> se continua ou volta em 6 meses. Súm. 554/STJ: sucessora paga também as multas.</p>
<h3>Terceiros (134 e 135)</h3><p>134: impossível cobrar do contribuinte + ato ou omissão; só multa <b>moratória</b>. 135: excesso de poderes ou infração de lei, contrato ou estatuto; responsabilidade <b>pessoal</b>. Súm. 430: mero inadimplemento não basta. Súm. 435: sumir do domicílio fiscal presume dissolução irregular.</p>
<h3>Infrações (136 a 138)</h3><p>Regra: independe de intenção. Denúncia espontânea, antes de qualquer fiscalização, com tributo e juros: exclui a responsabilidade, inclusive a multa de mora (LC 236). Súm. 360: não vale para tributo declarado e pago em atraso.</p>`,
q:[
["Empresa isenta deixa de entregar declaração exigida e é multada. A multa é:",
["obrigação principal","O descumprimento converte a acessória em principal quanto à penalidade (113, § 3º)."],
["obrigação acessória","Acessória é o dever de declarar; o pagamento da multa é principal."],
["inexigível, pela isenção","Isenção não dispensa obrigação acessória."],
["sanção sem natureza de obrigação tributária","O art. 113, § 1º, inclui a penalidade pecuniária no objeto da principal."],
["obrigação civil","É tributária, por disposição do CTN."]],
["Sobre a obrigação acessória, é correto afirmar que:",
["decorre da legislação tributária","Art. 113, § 2º; legislação inclui decretos e normas complementares."],
["exige sempre lei em sentido estrito","O CTN fala em legislação, conceito mais amplo."],
["só existe se houver obrigação principal","É autônoma: imunes e isentos também cumprem."],
["tem por objeto o pagamento de multa","Isso é obrigação principal."],
["consiste apenas em prestações positivas","Também há deveres negativos, como não rasurar livros."]],
["Auto de infração sem fraude nem reincidência aplica multa de 120% sobre o tributo lançado, vinculada a ele. A multa:",
["excede o teto de 75%","Art. 113-A, § 1º, I."],
["é válida até o teto de 150%","150% é o teto na reincidência."],
["é válida até o teto de 100%","100% exige fraude, sonegação ou conluio dolosos."],
["não tem limite no CTN","A LC 236/2026 incluiu o art. 113-A."],
["excede o teto de 20%","O art. 113-A não fixa esse percentual."]],
["Pessoa sem licença exerce atividade ilícita e aufere renda. Quanto ao imposto sobre essa renda:",
["é devido, pois o fato gerador abstrai a validade do ato","Art. 118, I."],
["não é devido, pois o ato é nulo","A nulidade é irrelevante para o fato gerador."],
["só é devido após condenação penal","Não há essa condição."],
["é convertido em multa","Tributo não é sanção de ato ilícito (art. 3º)."],
["depende de licença posterior","A regularidade não integra o fato gerador."]],
["Em fato gerador definido como situação jurídica, salvo lei em contrário, ele ocorre quando a situação:",
["está definitivamente constituída pelo direito aplicável","Art. 116, II."],
["reúne as circunstâncias materiais","Critério da situação de fato (116, I)."],
["é comunicada ao Fisco","A comunicação não integra o fato gerador."],
["é lançada","O lançamento é posterior e declara a obrigação."],
["produz efeitos econômicos","O art. 118, II, abstrai os efeitos."]],
["Contrato de locação prevê que o locatário paga o IPTU. Não pago, o Município pode cobrar:",
["do proprietário, pois o contrato não se opõe ao Fisco","Art. 123."],
["somente do locatário","O contrato não muda o sujeito passivo legal."],
["do proprietário só após executar o locatário","Não há ordem criada por contrato."],
["de ninguém, até decisão judicial sobre o contrato","A cobrança independe da disputa privada."],
["do locatário, como responsável por contrato","Responsabilidade tributária exige lei (121, parágrafo único, II)."]],
["Três pessoas são solidárias por terem interesse comum no fato gerador. O Fisco:",
["pode exigir a dívida inteira de qualquer delas","Art. 124, parágrafo único: sem benefício de ordem."],
["deve dividir a cobrança em três partes","Solidariedade permite cobrar o todo."],
["deve cobrar primeiro de quem teve maior proveito","Não há ordem de preferência."],
["pode cobrar só das três em conjunto","Cada uma responde pelo total."],
["deve esgotar os bens de uma antes da outra","Isso seria benefício de ordem, vedado."]],
["Remissão é concedida pessoalmente a um de três devedores solidários. Os outros:",
["continuam solidários pelo saldo","Art. 125, II."],
["ficam totalmente exonerados","Só ocorre se o benefício não for pessoal."],
["continuam devendo o valor integral","Abate-se a parte do beneficiado."],
["passam a responder cada um por um terço","A solidariedade subsiste quanto ao saldo."],
["passam a ter benefício de ordem","A lei não o concede."]],
["Adolescente de 15 anos aufere rendimentos tributáveis. Sua capacidade tributária passiva:",
["existe, independentemente da capacidade civil","Art. 126, I."],
["só existe após a emancipação","A capacidade civil é irrelevante."],
["é transferida por inteiro aos pais","Os pais só respondem na hipótese do art. 134, I."],
["começa aos 16 anos","O CTN não fixa idade."],
["depende de autorização judicial","Não há essa exigência."]],
["A autoridade recusa o domicílio eleito pelo contribuinte. A recusa é válida quando ele:",
["impossibilita ou dificulta a fiscalização ou a arrecadação","Art. 127, § 2º."],
["é diferente da residência","A eleição é permitida justamente para isso."],
["fica em município de menor alíquota","Só a alíquota não está no § 2º."],
["não é a sede da empresa","A sede é regra supletiva, na falta de eleição."],
["for conveniente à administração","Exige-se o motivo legal."]],
["Comprador adquire imóvel por escritura que não prova a quitação do IPTU atrasado. Ele:",
["responde pelos débitos anteriores","Art. 130, caput: sub-rogação."],
["só responde pelo IPTU posterior","Ignora a sub-rogação."],
["responde apenas se o contrato previr","A responsabilidade é legal."],
["não responde, se o vendedor assumiu por contrato","Art. 123: convenção não se opõe ao Fisco."],
["responde somente por taxas","Alcança impostos sobre o imóvel, taxas de serviço e contribuição de melhoria."]],
["Imóvel com IPTU em atraso é arrematado em hasta pública. O débito:",
["sub-roga-se sobre o preço","Art. 130, parágrafo único."],
["passa ao arrematante integralmente","A sub-rogação recai no preço."],
["é extinto pela arrematação","Não há extinção; há sub-rogação."],
["é dividido entre arrematante e executado","Sem previsão no CTN."],
["fica suspenso","Arrematação não está no art. 151."]],
["Quanto aos tributos devidos pelo falecido até a abertura da sucessão, é pessoalmente responsável:",
["o espólio","Art. 131, III."],
["o inventariante, sempre","Ele só responde nas condições do art. 134."],
["cada herdeiro pela dívida toda","Herdeiro responde no limite do quinhão."],
["o cartório","Sem relação com o art. 131."],
["ninguém, pois a morte extingue o crédito","A morte não é causa de extinção."]],
["Após a partilha, o Fisco cobra de um herdeiro tributo do falecido. A responsabilidade:",
["limita-se ao quinhão recebido","Art. 131, II."],
["alcança todo o patrimônio do herdeiro","O limite é o quinhão."],
["não existe após a partilha","O herdeiro sucede nos tributos anteriores."],
["é subsidiária à do inventariante","O CTN diz pessoalmente responsável."],
["abrange o dobro do quinhão","Sem previsão."]],
["Alfa incorpora Beta, que tem tributos e multa moratória de fatos anteriores. Alfa responde por:",
["tributos e multas","Art. 132 e Súmula 554/STJ."],
["tributos apenas","A Súmula 554 inclui as multas."],
["multas apenas","Os tributos são o núcleo do art. 132."],
["nada lançado depois da incorporação","Art. 129: vale o fato gerador anterior."],
["metade do passivo","A responsabilidade é integral."]],
["Padaria é vendida; o comprador segue no ramo e o vendedor encerra qualquer atividade. O comprador responde:",
["integralmente","Art. 133, I."],
["subsidiariamente","Seria se o vendedor continuasse ou voltasse em 6 meses."],
["apenas pelas multas","Responde pelos tributos do estabelecimento."],
["solidariamente, por metade","O CTN não divide."],
["não responde","Adquiriu e continuou a exploração."]],
["No mesmo caso, o vendedor abre outra atividade quatro meses depois. A responsabilidade do comprador é:",
["subsidiária","Art. 133, II: dentro de seis meses."],
["integral","Só se o alienante cessar."],
["inexistente","Ela apenas muda de grau."],
["solidária sem ordem","A lei diz subsidiariamente."],
["suspensa por seis meses","Não há suspensão."]],
["Filial é vendida em leilão judicial de recuperação judicial a terceiro sem vínculo. O adquirente:",
["não sucede nos tributos","Art. 133, § 1º, II."],
["responde integralmente","A exceção legal afasta o caput."],
["responde subsidiariamente","A exceção afasta a sucessão."],
["não sucede apenas se for parente do sócio","Parente até o 4º grau perde o benefício (§ 2º, II)."],
["responde só pelas multas","Sem previsão."]],
["Pais respondem por tributo do filho menor, nos termos do art. 134, quando:",
["é impossível cobrar do filho e houve ato ou omissão deles","Art. 134, caput e I."],
["o Fisco preferir cobrar deles","Há requisitos legais."],
["sempre, sem requisitos","Exige impossibilidade e intervenção ou omissão."],
["apenas se houver crime","Crime não é requisito."],
["somente após a maioridade","Sem previsão."]],
["Na responsabilidade do art. 134, o terceiro responde, em matéria de penalidades:",
["só pelas moratórias","Art. 134, parágrafo único."],
["por todas","O parágrafo único limita."],
["só pelas punitivas","É o contrário."],
["por nenhuma","As moratórias entram."],
["pelo dobro","Sem previsão."]],
["Sociedade apenas deixa de pagar tributo, sem outra irregularidade. O sócio-gerente:",
["não responde só pelo inadimplemento","Súmula 430/STJ."],
["responde solidariamente","O mero não pagamento não basta."],
["responde pessoalmente pelo art. 135","Falta excesso de poderes ou infração de lei."],
["responde subsidiariamente de imediato","Não há responsabilidade automática."],
["responde apenas pela multa","O inadimplemento não gera nenhuma responsabilidade pessoal."]],
["Empresa some do domicílio fiscal sem avisar os órgãos. Isso:",
["presume dissolução irregular e permite redirecionar ao sócio-gerente","Súmula 435/STJ."],
["extingue o crédito","Sumiço não está no art. 156."],
["permite cobrar de qualquer ex-empregado","Não há essa responsabilidade."],
["exige condenação criminal para redirecionar","A súmula não exige."],
["suspende a prescrição por lei","Não é o efeito da súmula."]],
["Gerente pratica infração que também é crime, cumprindo ordem expressa de quem podia dá-la. Quanto ao art. 137, I:",
["a regra de responsabilidade pessoal não se aplica","Ressalva do próprio inciso I."],
["responde pessoalmente de qualquer modo","Há ressalva para ordem expressa."],
["o crédito é excluído","Exclusão é só isenção e anistia."],
["a infração deixa de existir","Muda quem responde, não a infração."],
["responde o contador","Sem previsão."]],
["Salvo lei em contrário, a responsabilidade por infração tributária:",
["independe da intenção do agente","Art. 136."],
["exige dolo","A regra é objetiva."],
["exige dano efetivo ao erário","A efetividade do resultado é irrelevante."],
["exige culpa grave","Não há exigência de culpa grave."],
["depende da extensão dos efeitos","O art. 136 a afasta."]],
["Antes de qualquer fiscalização, a empresa confessa infração nunca declarada e paga tributo e juros. Ela:",
["afasta a responsabilidade, inclusive a multa de mora","Art. 138, redação da LC 236/2026."],
["paga a multa de mora","O texto atual a exclui expressamente."],
["paga multa de 75%","A denúncia espontânea exclui a penalidade."],
["fica dispensada dos juros","Juros de mora são exigidos."],
["não se beneficia sem autorização prévia","O CTN não exige autorização."]],
["Tributo sujeito a homologação é declarado corretamente e pago com atraso, antes de fiscalização. A denúncia espontânea:",
["não se aplica","Súmula 360/STJ."],
["aplica-se e exclui a multa","A declaração já tinha revelado o débito."],
["aplica-se e exclui os juros","Juros nunca são excluídos pelo art. 138."],
["suspende o crédito","Não é causa do art. 151."],
["depende de depósito","O pagamento atrasado não atrai o instituto."]]
]});
