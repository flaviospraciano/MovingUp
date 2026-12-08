/* Moving Up · Open Finance (v93): ligar em Ajustes, resumo no celular e cópia de segurança dos lançamentos manuais.
   As transações chegam pelo robô automacao/openfinance.mjs (GitHub Actions + Pluggy). O app não cria nem apaga nada do banco. */
/* os botões recebem o elemento clicado: o valor vem de data-v */
const FINV=x=>x&&typeof x==="object"&&x.dataset?x.dataset.v:x;
const ofCfg=()=>getD("pluggy")||{id:"pluggy",c:"pluggy",on:false};

/* celular: resumo do mês e últimas movimentações (no computador o painel completo fica em Dinheiro) */
function secBanco(){const C=ofCfg();if(!C.on||typeof finDados!=="function")return"";const F=finDados();
  const ult=F.L.filter(b=>!finInterno(b)&&b.d<=F.t).slice(0,5);
  return `<div class="card of76" style="margin-top:10px"><div class="row" style="gap:10px"><span class="mb" style="background:#0EA5E9;width:34px;height:34px;border-radius:10px">${ic("landmark")}</span>
    <b class="grow">Dinheiro do mês</b><span class="small muted">${C.sync?new Date(C.sync).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):""}</span></div>
    <div class="of-k"><div><small>Gastei</small><b class="neg">${money(F.gasto)}</b></div><div><small>Entrou</small><b class="pos">${money(F.ent)}</b></div><div><small>Faturas do mês</small><b>${money(F.aCair)}</b></div></div>
    ${typeof finEdPrompt==="function"?finEdPrompt():""}
    ${typeof finProximos==="function"?(()=>{const P=finProximos().filter(p=>!p.pago).slice(0,3);return P.length?`<div class="of-px"><small>Próximos pagamentos</small>${P.map(p=>`<div><span>${p.banco?finBadge(p.banco)+" ":""}${esc(p.n)}</span><b>${finDM(p.d)}${p.v?" · "+money(p.v):""}</b></div>`).join("")}</div>`:"";})():""}
    ${typeof finLimite==="function"&&finLimite(F.ym)?(()=>{const l=finLimite(F.ym),p=F.gasto/l;return `<div class="of-lim ${p>=1?"over":p>=.8?"alto":""}"><span>Limite ${money(l)}</span><i><b style="width:${Math.min(100,p*100).toFixed(0)}%"></b></i><span>${Math.round(p*100)}%</span></div>`;})():""}
    ${typeof finGrafMes==="function"?`<div class="of-graf">${finGrafMes(F)}</div>`:""}
    ${ult.length?`<div class="of-l">${ult.map(b=>`<div class="of-it"><span class="grow" style="min-width:0"><b class="of-d">${esc(typeof finNome==="function"?finNome(b):b.desc)}</b><span class="small muted">${fdate(b.d).slice(0,5)} · ${esc(finConta(b.conta))}</span></span><b class="of-v ${b.tipo==="saida"?"neg":"pos"}">${b.tipo==="saida"?"−":"+"}${money(b.v)}</b></div>`).join("")}</div>`:`<p class="small muted" style="margin:6px 0 0">Nada do banco este mês ainda.</p>`}
  </div>`;}
if(typeof secMente==="function"){const _smOf=secMente;secMente=function(){return _smOf.apply(this,arguments)+secBanco();};}

/* cópia de segurança dos gastos que você lançou à mão em 2026 (o robô guardou no doc backup_gastos_2026) */
function ofBackupCSV(){const B=getD("backup_gastos_2026");if(!B||!B.meses)return null;
  const L=[["Mês","Data","Valor","Descrição","Categoria","Forma"]];
  Object.keys(B.meses).sort().forEach(m=>B.meses[m].forEach(e=>L.push([m,e.d,String(e.v).replace(".",","),e.desc,e.cat,e.pag])));
  return "﻿"+L.map(r=>r.map(x=>`"${String(x??"").replace(/"/g,'""')}"`).join(";")).join("\n");}
ACT.ofBackup=()=>{const s=ofBackupCSV();if(!s){toast("triangle-alert","Cópia não encontrada","");return;}
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([s],{type:"text/csv"}));a.download="gastos-manuais-2026.csv";a.click();};

function ofAjustesHTML(){const C=ofCfg();const B=getD("backup_gastos_2026");
  const nB=B&&B.meses?Object.values(B.meses).reduce((a,l)=>a+l.length,0):0;
  return `<div class="sec"><h2>${ic("landmark")} Open Finance</h2></div><div class="card">
  <p class="small muted" style="margin-top:0">Gastos e entradas vêm só dos seus bancos (Pluggy, pelo robô do GitHub). Movimentos entre as suas contas, caixinhas, reservas e pagamento de fatura não contam.</p>
  <label class="row" style="gap:10px;margin:6px 0"><input type="checkbox" data-a="ofOn" ${C.on?"checked":""}> <span class="grow">Usar os dados do banco</span></label>
  <p class="small muted" style="margin:6px 0 0">${C.on?(C.sync?`Última busca: ${new Date(C.sync).toLocaleString("pt-BR")} · ${(C.contas||[]).map(esc).join(", ")||"nenhuma conta"}`:"Esperando a primeira busca do robô.")+(C.erro?`<br><span style="color:#EF4444">${esc(C.erro)}</span>`:""):"Desligado."}</p>
  ${nB?`<button class="btn sm" style="margin-top:10px" data-a="ofBackup">${ic("download")} Baixar cópia dos ${nB} gastos manuais de 2026 (planilha)</button>`:""}</div>`;}
ACT.ofOn=()=>{const C=ofCfg();C.on=!C.on;save(C);rr();};
if(typeof VIEWS!=="undefined"&&VIEWS.ajustes){const _ajOf=VIEWS.ajustes;VIEWS.ajustes=function(){const h=_ajOf.apply(this,arguments);const i=h.indexOf('<div class="sec"><h2>Seus dados</h2>');return i<0?h+ofAjustesHTML():h.slice(0,i)+ofAjustesHTML()+h.slice(i);};}
