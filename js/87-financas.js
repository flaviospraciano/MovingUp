/* Moving Up · Finanças completas (v92)
   1) Conciliação: cruza o que veio do banco (docs c:"bk") com o que você lançou à mão.
      · gasto do banco com mesmo valor e data até 3 dias de um gasto manual → é o mesmo: fica só o manual (marcado "conferido no banco");
      · entrada do banco com o mesmo valor de uma conta a receber em aberto (de 15 dias antes a 40 depois do vencimento) → a conta vira paga.
      Tudo fica registrado em FIN.log e pode ser desfeito.
   2) Painel de Dinheiro do computador: Mês | Ano, com categorias, de onde saiu, entradas, previsão e a pagar/receber. */
const FIN={log:[]};
const finV=e=>+e.v||0;
const finMes=ym=>all("exp").filter(e=>(e.d||"").startsWith(ym));
const finEnt=ym=>all("conta").filter(c=>c.tipo==="receber"&&c.status==="paga"&&String(c.pagoEm||c.venc||"").startsWith(ym));
const finYM=(ym,k)=>{const d=new Date(+ym.slice(0,4),+ym.slice(5,7)-1+k,1);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");};
const finAbrev=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
const FIN_COR={"Alimentação":"#F59E0B","Mercado":"#84CC16","Transporte":"#38BDF8","Contas":"#A78BFA","Moradia":"#F472B6","Saúde":"#34D399","Educação":"#60A5FA","Assinaturas":"#E879F9","Lazer":"#FB923C","Vestuário":"#F87171","Esportes":"#22D3EE","Cuidados pessoais":"#FDA4AF","Doações":"#FCD34D","Outros":"#94A3B8"};
const finCor=c=>FIN_COR[c]||"#94A3B8";

/* ---------- conciliação ---------- */
function finConciliar(){let n=0;const bks=all("bk");if(!bks.length)return 0;
  const manuais=all("exp").filter(e=>!e.bk);const usados=new Set(all("exp").filter(e=>e.bkConf).map(e=>e.id));
  const acha=(v,d)=>manuais.find(m=>!usados.has(m.id)&&Math.abs(finV(m)-v)<0.01&&Math.abs(diasF(m.d,d))<=3);
  for(const b of bks){if(b.naoConc||b.tipo!=="saida"||b.st==="conc"||b.st==="ignorado"||b.interno)continue;
    const m=acha(+b.v,b.d);if(!m)continue;
    if(b.lanc){const auto=getD(b.lanc);if(auto&&auto.bk===b.id){removeDoc(auto.id);}}
    usados.add(m.id);m.bkConf=b.id;if(!m.pag&&b.pag)m.pag=b.pag;m.conta=b.conta;save(m);
    FIN.log.push({t:"gasto",b:b.id,m:m.id,auto:b.lanc||null,txt:`${b.desc} · ${money(b.v)} = "${m.desc}" (${fdate(m.d).slice(0,5)})`});
    b.st="conc";b.lanc=m.id;save(b);n++;}
  /* entradas do banco que quitam uma conta a receber */
  const abertas=all("conta").filter(c=>c.tipo==="receber"&&c.status!=="paga"&&+c.valor>0);
  for(const b of bks){if(b.naoConc||b.tipo!=="entrada"||b.st==="conc"||b.st==="ignorado"||b.interno)continue;
    const c=abertas.find(c=>Math.abs(+c.valor-b.v)<0.01&&c.venc&&diasF(c.venc,b.d)>=-15&&diasF(c.venc,b.d)<=40);if(!c)continue;
    if(b.lanc){const auto=getD(b.lanc);if(auto&&auto.bk===b.id)removeDoc(auto.id);}
    c.status="paga";c.pagoEm=b.d;c.bkConf=b.id;save(c);abertas.splice(abertas.indexOf(c),1);
    FIN.log.push({t:"entrada",b:b.id,m:c.id,txt:`${b.desc} · ${money(b.v)} → "${c.desc}" marcada como recebida`});
    b.st="conc";b.lanc=c.id;save(b);n++;}
  return n;}
const diasF=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
ACT.finDesfaz=i=>{const L=FIN.log[+i];if(!L)return;const b=getD(L.b),m=getD(L.m);
  if(m){delete m.bkConf;if(L.t==="entrada"){m.status="aberta";delete m.pagoEm;}save(m);}
  if(b){b.st="novo";delete b.lanc;b.naoConc=1;save(b);}FIN.log.splice(+i,1);rr();};
/* roda depois que os dados carregam e sempre que chega coisa nova do banco */
let _finN=-1;function finTalvez(){try{const k=all("bk").length+":"+all("exp").length+":"+all("conta").length;if(k===_finN)return;_finN=k;
  const n=finConciliar();if(n&&typeof toast==="function")toast("landmark",n+" lançamento(s) conferido(s) com o banco","Duplicados removidos · veja em Dinheiro → Conferência");}catch(e){console.warn(e);}}
if(typeof rr==="function"){const _rrF=rr;rr=function(){finTalvez();return _rrF.apply(this,arguments);};}
setTimeout(()=>{finTalvez();if(FIN.log.length)rr();},2500);setInterval(finTalvez,20000);

/* ---------- dados do painel ---------- */
function finDados(){const t=TODAY(),ym=t.slice(0,7),y=ym.slice(0,4),dia=+t.slice(8,10),ult=new Date(+y,+ym.slice(5,7),0).getDate();
  const G=finMes(ym),gasto=G.reduce((a,e)=>a+finV(e),0),ent=finEnt(ym).reduce((a,c)=>a+(+c.valor||0),0);
  const pmG=finMes(finYM(ym,-1)).reduce((a,e)=>a+finV(e),0);
  const cats={};G.forEach(e=>{const c=e.cat||"Outros";cats[c]=(cats[c]||0)+finV(e);});
  const fonte={};G.forEach(e=>{const b=e.bk?getD(e.bk):e.bkConf?getD(e.bkConf):null;const k=b&&b.conta?b.conta.replace(/ - Institui.*?(?=( ·|$))/,"").replace(/Nu Pagamentos S\.A\./,"Nubank").replace(/platinum/i,"Nubank platinum"):(e.pag||"Sem forma");fonte[k]=(fonte[k]||0)+finV(e);});
  const meses=[...Array(12)].map((_,i)=>{const k=y+"-"+String(i+1).padStart(2,"0");return{k,g:finMes(k).reduce((a,e)=>a+finV(e),0),e:finEnt(k).reduce((a,c)=>a+(+c.valor||0),0),fut:k>ym};});
  const catAno={};all("exp").filter(e=>(e.d||"").startsWith(y)).forEach(e=>{const c=e.cat||"Outros";catAno[c]=(catAno[c]||0)+finV(e);});
  const abertas=all("conta").filter(c=>c.status!=="paga");
  const pagar=abertas.filter(c=>c.tipo==="pagar").sort((a,b)=>(a.venc||"9").localeCompare(b.venc||"9"));
  const receber=abertas.filter(c=>c.tipo==="receber").sort((a,b)=>(a.venc||"9").localeCompare(b.venc||"9"));
  const prevEnt=[...Array(6)].map((_,i)=>{const k=finYM(ym,i);return{k,v:receber.filter(c=>(c.venc&&c.venc.slice(0,7)===k)||(i===0&&(!c.venc||c.venc<ym))).reduce((a,c)=>a+(+c.valor||0),0)};});
  const bk=all("bk"),rev=bk.filter(b=>b.st==="novo").length,conf=G.filter(e=>e.bk||e.bkConf).length;
  const proj=dia>=3?gasto/dia*ult:null;const lim=typeof limiteMes==="function"?limiteMes(ym):+(cfg().orc||0);
  const ag=getD("finag")||{};const of=getD("pluggy")||{};
  return{ym,y,t,dia,ult,G,gasto,ent,pmG,cats,fonte,meses,catAno,pagar,receber,prevEnt,rev,conf,proj,lim,ag,of,bkN:bk.length};}

/* ---------- gráficos ---------- */
function finBarrasAno(M,ym){const W=640,H=150,n=12,bw=W/n,max=Math.max(1,...M.map(m=>Math.max(m.g,m.e)));const y=v=>H-v/max*H;
  return `<svg class="fin-svg" viewBox="0 -18 ${W} ${H+40}" role="img" aria-label="Gastos e entradas por mês">
   ${[.25,.5,.75,1].map(k=>`<line x1="0" x2="${W}" y1="${H-H*k}" y2="${H-H*k}" class="g"/>`).join("")}
   ${M.map((m,i)=>{const x=i*bw;const cur=m.k===ym;return `<g class="${cur?"cur":""}${m.fut?" fut":""}">
     ${m.e?`<rect x="${(x+bw*.52).toFixed(1)}" y="${y(m.e).toFixed(1)}" width="${(bw*.3).toFixed(1)}" height="${(H-y(m.e)).toFixed(1)}" rx="3" class="be"><title>${finAbrev[i]}: entrou ${money(m.e)}</title></rect>`:""}
     ${m.g?`<rect x="${(x+bw*.18).toFixed(1)}" y="${y(m.g).toFixed(1)}" width="${(bw*.34).toFixed(1)}" height="${(H-y(m.g)).toFixed(1)}" rx="3" class="bg"><title>${finAbrev[i]}: gastou ${money(m.g)}</title></rect>`:""}
     ${m.g?`<text x="${(x+bw*.35).toFixed(1)}" y="${(y(m.g)-5).toFixed(1)}" class="vl">${m.g>=1000?(m.g/1000).toFixed(1).replace(".",",")+"k":Math.round(m.g)}</text>`:""}
     <text x="${(x+bw/2).toFixed(1)}" y="${H+16}" class="lb">${finAbrev[i]}</text></g>`;}).join("")}
  </svg>`;}
function finCatBars(obj,tot,max=7){const L=Object.entries(obj).sort((a,b)=>b[1]-a[1]);const top=L.slice(0,max),resto=L.slice(max).reduce((a,x)=>a+x[1],0);if(resto)top.push(["Outras",resto]);
  if(!top.length)return `<div class="cmd-s">Sem gastos ainda.</div>`;const m=top[0][1]||1;
  return `<div class="fin-cats">${top.map(([c,v])=>`<div class="fin-cat"><span class="fin-cn"><i style="background:${finCor(c)}"></i>${esc(c)}</span><span class="fin-cb"><b style="width:${(v/m*100).toFixed(1)}%;background:${finCor(c)}"></b></span><span class="fin-cv">${money(v)}<small>${tot?Math.round(v/tot*100):0}%</small></span></div>`).join("")}</div>`;}
function finDonut(obj,tot){const L=Object.entries(obj).sort((a,b)=>b[1]-a[1]).slice(0,6);if(!tot)return"";const R=46,C=2*Math.PI*R;let off=0;
  const cores=["#7CFFB2","#38BDF8","#A78BFA","#F59E0B","#F472B6","#94A3B8"];
  return `<div class="fin-donut"><svg viewBox="0 0 120 120" role="img" aria-label="De onde saiu o dinheiro">${L.map(([k,v],i)=>{const l=v/tot*C;const s=`<circle cx="60" cy="60" r="${R}" fill="none" stroke="${cores[i]}" stroke-width="16" stroke-dasharray="${l.toFixed(2)} ${(C-l).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 60 60)"><title>${esc(k)}: ${money(v)}</title></circle>`;off+=l;return s;}).join("")}</svg>
   <div class="fin-leg">${L.map(([k,v],i)=>`<div><i style="background:${cores[i]}"></i><span>${esc(k)}</span><b>${money(v)}</b></div>`).join("")}</div></div>`;}
function finKpi(lab,val,sub,cls){return `<div class="fin-k"><div class="fin-kl">${lab}</div><div class="fin-kv ${cls||""}">${val}</div><div class="cmd-s">${sub}</div></div>`;}
const finLista=(L,tipo)=>L.length?L.slice(0,6).map(c=>{const venc=c.venc||"";const atras=venc&&venc<TODAY();
  return `<button class="cmd-cta" data-a="go" data-v='${gv({v:"contas"}).replace(/'/g,"&#39;")}'><span class="grow">${esc(c.desc||c.quem||"Conta")}<small class="${atras&&tipo==="pagar"?"dn":""}">${!venc?"sem data":atras?(tipo==="pagar"?"vencida":"atrasado")+" · "+fdate(venc).slice(0,5):venc===TODAY()?"hoje":fdate(venc).slice(0,5)}</small></span><b class="cmd-n ${tipo==="receber"?"up":""}">${money(+c.valor||0)}</b></button>`;}).join("")+(L.length>6?`<div class="cmd-s">+ ${L.length-6} mais</div>`:""):`<div class="cmd-s">Nada em aberto.</div>`;

/* ---------- painel ---------- */
function finPainel(grafMes){const F=finDados();const aba=VIEW.finT||"mes";const saldo=F.ent-F.gasto;
  const pTot=F.pagar.reduce((a,c)=>a+(+c.valor||0),0),rTot=F.receber.reduce((a,c)=>a+(+c.valor||0),0);
  const tabs=`<div class="fin-tabs" role="tablist">${[["mes","Mês"],["ano","Ano"],["conf","Conferência"+(F.rev?` · ${F.rev}`:"")]].map(([k,l])=>`<button role="tab" aria-selected="${aba===k}" class="${aba===k?"on":""}" data-a="finT" data-v="${k}">${l}</button>`).join("")}</div>`;
  let corpo="";
  if(aba==="mes"){const diff=F.pmG?Math.round((F.gasto/F.pmG-1)*100):null;
    corpo=`<div class="fin-kr">
      ${finKpi("Gasto no mês",money(F.gasto),diff==null?"dia "+F.dia+" de "+F.ult:`${diff>0?"+":""}${diff}% vs. ${finAbrev[+finYM(F.ym,-1).slice(5)-1]} (${money(F.pmG)})`,"")}
      ${finKpi("Entrou no mês",money(F.ent),"recebimentos confirmados","up")}
      ${finKpi("Saldo do mês",(saldo<0?"−":"")+money(Math.abs(saldo)),saldo<0?"gastou mais do que entrou":"sobrou até agora",saldo<0?"dn":"up")}
      ${finKpi("Previsão do mês",F.proj?money(F.proj):"—",F.lim?(F.proj>F.lim?`passa ${money(F.proj-F.lim)} do limite`:`dentro do limite de ${money(F.lim)}`):"no ritmo atual",F.lim&&F.proj>F.lim?"dn":"")}
     </div>
     <div class="fin-g2">
      <div class="fin-box"><div class="cmd-mh">${ic("trending-up")} Gasto acumulado</div>${grafMes||""}<div class="cmd-s">linha tracejada: ${F.lim?"limite do mês":"total do mês passado"}</div></div>
      <div class="fin-box"><div class="cmd-mh">${ic("pie-chart")} Por categoria</div>${finCatBars(F.cats,F.gasto,6)}</div>
     </div>
     <div class="fin-g2">
      <div class="fin-box"><div class="cmd-mh">${ic("credit-card")} De onde saiu</div>${finDonut(F.fonte,F.gasto)||`<div class="cmd-s">Sem gastos ainda.</div>`}</div>
      <div class="fin-box fin-pr"><div><div class="cmd-mh">${ic("receipt")} A pagar <b class="r dn">${money(pTot)}</b></div>${finLista(F.pagar,"pagar")}</div>
       <div><div class="cmd-mh">${ic("hand-coins")} A receber <b class="r up">${money(rTot)}</b></div>${finLista(F.receber,"receber")}</div></div>
     </div>`;}
  else if(aba==="ano"){const pass=F.meses.filter(m=>!m.fut&&m.g>0);const totG=F.meses.reduce((a,m)=>a+m.g,0),totE=F.meses.reduce((a,m)=>a+m.e,0);
    const med=pass.length?totG/pass.length:0;const maior=pass.slice().sort((a,b)=>b.g-a.g)[0];const maxP=Math.max(1,...F.prevEnt.map(p=>p.v));
    corpo=`<div class="fin-kr">
      ${finKpi("Gasto em "+F.y,money(totG),pass.length+" meses com gasto","")}
      ${finKpi("Entrou em "+F.y,money(totE),"recebimentos confirmados","up")}
      ${finKpi("Média por mês",money(med),maior?`maior: ${finAbrev[+maior.k.slice(5)-1]} (${money(maior.g)})`:"","")}
      ${finKpi("Saldo do ano",(totE-totG<0?"−":"")+money(Math.abs(totE-totG)),"entradas − gastos",totE-totG<0?"dn":"up")}
     </div>
     <div class="fin-box"><div class="cmd-mh">${ic("bar-chart-3")} Mês a mês<span class="r fin-lg"><i class="bg"></i>gastos <i class="be"></i>entradas</span></div>${finBarrasAno(F.meses,F.ym)}</div>
     <div class="fin-g2">
      <div class="fin-box"><div class="cmd-mh">${ic("pie-chart")} Categorias do ano</div>${finCatBars(F.catAno,totG,8)}</div>
      <div class="fin-box"><div class="cmd-mh">${ic("calendar-clock")} Previsão de entradas<b class="r up">${money(rTot)}</b></div>
       <div class="fin-prev">${F.prevEnt.map((p,i)=>`<div class="fin-pv"><span>${i===0?"este mês":finAbrev[+p.k.slice(5)-1]}</span><span class="fin-cb"><b style="width:${(p.v/maxP*100).toFixed(1)}%"></b></span><b class="cmd-n ${p.v?"up":""}">${p.v?money(p.v):"—"}</b></div>`).join("")}</div>
       <div class="cmd-s" style="margin-top:6px">Contas a receber em aberto, pelo vencimento. Sem data ou atrasadas contam neste mês.</div></div>
     </div>`;}
  else{const L=all("bk").filter(b=>b.st==="novo").sort((a,b)=>b.d.localeCompare(a.d));
    corpo=`<div class="fin-kr">
      ${finKpi("Do banco",String(F.bkN),"transações importadas","")}
      ${finKpi("Conferidos no mês",String(F.conf),`de ${F.G.length} gastos de ${finAbrev[+F.ym.slice(5)-1]}`,"up")}
      ${finKpi("Para revisar",String(F.rev),F.rev?"confirme abaixo":"tudo em dia",F.rev?"dn":"up")}
      ${finKpi("Só manuais",String(F.G.length-F.conf),"dinheiro vivo ou ainda não chegou do banco","")}
     </div>
     ${FIN.log.length?`<div class="fin-box"><div class="cmd-mh">${ic("git-merge")} Juntados agora (eram o mesmo lançamento)</div>${FIN.log.slice(-12).map((l,i)=>`<div class="fin-log"><span>${esc(l.txt)}</span><button class="lk small" data-a="finDesfaz" data-v="${FIN.log.length>12?FIN.log.length-12+i:i}">não é o mesmo</button></div>`).join("")}</div>`:""}
     <div class="fin-box"><div class="cmd-mh">${ic("inbox")} Do banco · revisar</div>${L.length?L.slice(0,30).map(b=>`<div class="fin-log"><span>${fdate(b.d).slice(0,5)} · ${esc(b.desc)} <small class="cmd-s">${esc(b.conta||"")}</small></span><b class="cmd-n ${b.tipo==="saida"?"dn":"up"}">${b.tipo==="saida"?"−":"+"}${money(b.v)}</b>
        <button class="btn sm" data-a="ofOk" data-v="${b.id}" aria-label="Confirmar">${ic("check")}</button><button class="btn sm ghost" data-a="ofIgn" data-v="${b.id}" aria-label="Ignorar">${ic("x")}</button></div>`).join(""):`<div class="cmd-s">Nada para revisar.${F.of.sync?" Última busca: "+new Date(F.of.sync).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})+".":""}</div>`}
      ${L.length?`<button class="btn sm" style="margin-top:8px;align-self:flex-start" data-a="ofTodos">${ic("check-check")} Confirmar todos</button>`:""}</div>`;}
  return tabs+corpo;}
ACT.finT=v=>{VIEW.finT=v;if(typeof MUF!=="undefined")MUF.key="";rr();};
