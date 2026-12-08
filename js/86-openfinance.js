/* Moving Up · Open Finance: fila "Do banco · revisar", painel dos agentes e ligar/desligar em Ajustes.
   As transações chegam pelo robô automacao/openfinance.mjs (GitHub Actions + Pluggy) como docs c:"bk". */
const OF_CATS=["Alimentação","Mercado","Transporte","Contas","Moradia","Saúde","Educação","Assinaturas","Lazer","Vestuário","Esportes","Cuidados pessoais","Doações","Outros"];
const ofCfg=()=>getD("pluggy")||{id:"pluggy",c:"pluggy",on:false,auto:false};
const ofFila=()=>all("bk").filter(x=>x.st==="novo").sort((a,b)=>b.d<a.d?-1:1);
const ofAg=()=>getD("finag")||{};

function ofConfirma(b,cat){cat=cat||b.cat;
  if(b.tipo==="saida"){const g={id:"exp_bk"+String(b.tid||b.id).slice(-14),c:"exp",v:+b.v,desc:b.desc,cat,pag:b.pag||"",d:b.d,bk:b.id};save(g);b.lanc=g.id;}
  else{const r={id:"conta_bk"+String(b.tid||b.id).slice(-14),c:"conta",tipo:"receber",auto:true,desc:b.desc,quem:b.conta||"",valor:+b.v,venc:b.d,status:"paga",pagoEm:b.d,bk:b.id};save(r);b.lanc=r.id;}
  b.st="ok";b.cat=cat;save(b);}

function secBanco(){const C=ofCfg();if(!C.on)return"";const F=ofFila(),A=ofAg();
  const al=(A.alertas||[]).filter(a=>a.em>=addDays(TODAY(),-3)&&!(A.lidos||[]).includes(a.t)).slice(0,3);
  const p=A.proj;const sync=C.sync?new Date(C.sync).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):"ainda não";
  const linha=b=>`<div class="of-it"><div class="grow" style="min-width:0"><b class="of-d">${esc(b.desc)}</b>
      <span class="small muted">${fdate?fdate(b.d):b.d} · ${esc(b.conta||"")}</span></div>
    <b class="of-v ${b.tipo==="saida"?"neg":"pos"}">${b.tipo==="saida"?"−":"+"}${money(b.v)}</b>
    ${b.tipo==="saida"?`<select class="of-cat" data-ofcat="${b.id}" aria-label="Categoria">${OF_CATS.map(c=>`<option${c===b.cat?" selected":""}>${c}</option>`).join("")}</select>`:`<span class="chip">Entrada</span>`}
    <button class="btn sm" data-a="ofOk" data-v="${b.id}" aria-label="Confirmar">${ic("check")}</button>
    <button class="btn sm ghost" data-a="ofIgn" data-v="${b.id}" aria-label="Ignorar">${ic("x")}</button></div>`;
  return `<div class="card of76" style="margin-top:10px"><div class="row" style="gap:10px"><span class="mb" style="background:#0EA5E9;width:34px;height:34px;border-radius:10px">${ic("landmark")}</span>
    <b class="grow">Do banco · revisar</b>${F.length?`<span class="chip">${F.length}</span>`:""}</div>
    ${C.erro?`<p class="small" style="color:#EF4444;margin:6px 0 0">${esc(C.erro)}</p>`:""}
    ${al.map(a=>`<div class="of-al"><b>${esc(a.t)}</b><span class="small">${esc(a.b)}</span><button class="btn sm ghost" data-a="ofLido" data-v="${esc(a.t)}" aria-label="Dispensar">${ic("x")}</button></div>`).join("")}
    ${F.length?`<div class="of-l">${F.slice(0,8).map(linha).join("")}</div>${F.length>8?`<p class="small muted">+ ${F.length-8} mais</p>`:""}
      <div class="row" style="gap:8px;margin-top:8px"><button class="btn sm" data-a="ofTodos">${ic("check-check")} Confirmar todos</button></div>`
      :`<p class="small muted" style="margin:6px 0 0">Tudo revisado. Última busca: ${sync}.</p>`}
    ${p&&p.proj?`<p class="small" style="margin:8px 0 0">Previsão do mês: <b>${money(p.proj)}</b>${p.lim?` de ${money(p.lim)}`:""}${p.folgaDia!=null&&p.lim?` · pode gastar ${money(p.folgaDia)}/dia`:""}</p>`:""}
    ${(A.assin||[]).length?`<details style="margin-top:6px"><summary class="small">Cobranças que se repetem (${A.assin.length})</summary>${A.assin.map(a=>`<div class="small">${esc(a.n)} · ${money(a.v)} · ${a.meses} meses</div>`).join("")}</details>`:""}
  </div>`;}
ACT.ofOk=v=>{const b=getD(v);if(!b)return;const s=document.querySelector(`[data-ofcat="${v}"]`);ofConfirma(b,s?s.value:b.cat);toast("wallet",b.tipo==="saida"?"Gasto lançado":"Entrada lançada",money(b.v)+" · "+b.desc);rr();};
ACT.ofIgn=v=>{const b=getD(v);if(!b)return;b.st="ignorado";save(b);rr();};
ACT.ofTodos=()=>{const F=ofFila();F.forEach(b=>{const s=document.querySelector(`[data-ofcat="${b.id}"]`);ofConfirma(b,s?s.value:b.cat);});toast("wallet",F.length+" lançamentos confirmados","");rr();};
ACT.ofLido=v=>{const A=Object.assign({id:"finag",c:"finag"},ofAg());A.lidos=[...(A.lidos||[]),v].slice(-40);save(A);rr();};
document.addEventListener("change",e=>{const s=e.target.closest&&e.target.closest("[data-ofcat]");if(!s)return;const b=getD(s.dataset.ofcat);if(b){b.cat=s.value;save(b);}});

/* No início: logo depois da Gratidão (celular) — no computador cai em "Mais do seu dia" */
if(typeof secMente==="function"){const _smOf=secMente;secMente=function(){return _smOf.apply(this,arguments)+secBanco();};}

/* Ajustes */
function ofAjustesHTML(){const C=ofCfg();
  return `<div class="sec"><h2>${ic("landmark")} Open Finance</h2></div><div class="card">
  <p class="small muted" style="margin-top:0">Gastos e entradas dos seus bancos chegam sozinhos, pelo robô do GitHub (Pluggy). Passo a passo no LEIA-ME.</p>
  <label class="row" style="gap:10px;margin:6px 0"><input type="checkbox" data-a="ofOn" ${C.on?"checked":""}> <span class="grow">Buscar transações dos bancos</span></label>
  <label class="row" style="gap:10px;margin:6px 0"><input type="checkbox" data-a="ofAuto" ${C.auto?"checked":""} ${C.on?"":"disabled"}> <span class="grow">Lançar sozinho quando a categoria for reconhecida (o resto vai para revisão)</span></label>
  <p class="small muted" style="margin:6px 0 0">${C.on?(C.sync?`Última busca: ${new Date(C.sync).toLocaleString("pt-BR")} · ${(C.contas||[]).map(esc).join(", ")||"nenhuma conta"}`:"Esperando a primeira busca do robô (até 3 horas, ou rode no GitHub → Actions → Open Finance → Run workflow).")+(C.erro?`<br><span style="color:#EF4444">${esc(C.erro)}</span>`:""):"Desligado."}</p></div>`;}
ACT.ofOn=()=>{const C=ofCfg();C.on=!C.on;save(C);rr();};
ACT.ofAuto=()=>{const C=ofCfg();C.auto=!C.auto;save(C);rr();};
if(typeof VIEWS!=="undefined"&&VIEWS.ajustes){const _ajOf=VIEWS.ajustes;VIEWS.ajustes=function(){const h=_ajOf.apply(this,arguments);const i=h.indexOf('<div class="sec"><h2>Seus dados</h2>');return i<0?h+ofAjustesHTML():h.slice(0,i)+ofAjustesHTML()+h.slice(i);};}

