"use strict";
/* ======================================================================
   v81 · CENTRO DE COMANDO (computador, ≥ 1100px)
   linha 1  Sequência · Contas a vencer · Revisões IBGE · Tarefas paradas
   linha 2  Hábitos 14 dias (verde = fez · vermelho = falhou)   | Tarefas de hoje
   linha 3  Dinheiro (lançar + gráfico + contas + a receber)     | Lembretes fixos
   linha 4  Treinos · 8 semanas (frequência)                     | Agenda hoje e amanhã
   linha 5  Editais: no aguardo · contemplados a receber (os mais recentes)
   abaixo   Mais do seu dia: rotina numa coluna, mentalidade e gratidão na outra
   Campo do Jarvis, Gasto rápido e Tarefas são os componentes reais do app.
   No celular nada disto roda.
   ====================================================================== */
const CMD=(()=>{
const ymNow=()=>TODAY().slice(0,7);
const dIM=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth()+1,0).getDate();};
const nDia=()=>+TODAY().slice(8,10);
const brl=v=>money(v);
const mono=s=>`<span class="cmd-n">${s}</span>`;
const pct=(a,b)=>b>0?Math.max(0,Math.min(100,Math.round(a/b*100))):0;
const TREINO=["gym","run","swim","cap","kegel","hiit","mara"];
const DS="DSTQQSS";
const diasEntre=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const gvA=o=>gv(o).replace(/'/g,"&#39;");

function limiteMes(ym){try{if(typeof glim==="function"){const L=glim().m||{};if(ym in L)return +L[ym]||0;}}catch(e){}return +(cfg().orc||0)||0;}
function idadeTarefa(x){const D=typeof todoDias==="function"?todoDias(x):[x.d];return diasEntre(D[0]||x.d,TODAY());}

function dados(){
  const ym=ymNow(),t=TODAY();
  const porDia=Array(dIM()).fill(0);all("exp").forEach(e=>{if(!(e.d||"").startsWith(ym))return;const d=+e.d.slice(8,10);if(d>=1&&d<=porDia.length)porDia[d-1]+=+e.v||0;});
  const gasto=sum(porDia),lim=limiteMes(ym);
  const pm=(()=>{const n=new Date();n.setDate(1);n.setMonth(n.getMonth()-1);return iso(n).slice(0,7);})();
  const gastoPM=sum(all("exp").filter(e=>(e.d||"").startsWith(pm)).map(e=>+e.v||0));
  const H=all("hab").sort((a,b)=>(a.o||0)-(b.o||0));let seq=0,seqN="";H.forEach(h=>{const s=streakH(h);if(s>seq){seq=s;seqN=h.nome||"";}});
  let ib=null;try{if(typeof ibDue==="function"&&typeof ibEst==="function")ib=ibDue(ibEst()).length;}catch(e){}
  const pend=all("todo").filter(x=>!x.ok);const paradas=pend.filter(x=>idadeTarefa(x)>=7);
  const abertas=all("conta").filter(c=>c.status!=="paga");
  const pagar=abertas.filter(c=>c.tipo==="pagar"&&c.venc).sort((a,b)=>a.venc.localeCompare(b.venc));
  const pagar7=pagar.filter(c=>diasEntre(t,c.venc)<=7);
  const receber=abertas.filter(c=>c.tipo==="receber");
  const evs=all("ev").filter(e=>e.d===t||e.d===addDays(t,1)||(e.ate&&e.d<t&&e.ate>=t)).sort((a,b)=>(a.d+(a.h||"99")).localeCompare(b.d+(b.h||"99")));
  /* treinos: 8 semanas, domingo a sábado */
  const w0=addDays(t,-new Date().getDay());const trk=all("trk");
  const semanas=[...Array(8)].map((_,k)=>{const ini=addDays(w0,-(7-k)*7);return [...Array(7)].map((_,i)=>{const d=addDays(ini,i);return{d,fut:d>t,on:trk.some(x=>x.d===d&&TREINO.includes(x.k))};});});
  /* editais: aguardo e contemplados ainda a receber, os mais recentes primeiro */
  const eds=all("ed").slice().sort((a,b)=>(b.u||0)-(a.u||0)||String(b.ano||"").localeCompare(String(a.ano||"")));
  const aguardo=[],contemp=[];
  eds.forEach(e=>(e.pess||[]).slice().reverse().forEach(p=>{const i=(e.pess||[]).indexOf(p);
    if(p.st==="a")aguardo.push({e,p,i});
    else if(p.st==="c"){const g=ganhoP(p),r=recP(p);const falta=g>0?Math.max(0,g-r):0;const resolvido=(g>0&&falta<=0)||p.fim||p.ok;if(!resolvido)contemp.push({e,p,i,falta});}}));
  return{ym,gasto,lim,gastoPM,porDia,H,seq,seqN,ib,pend,paradas,pagar,pagar7,receber,evs,semanas,aguardo,contemp};
}

/* ---------- peças ---------- */
function kpi(icn,lab,val,sub,p,cor,acao){const tag=acao?"button":"div";return `<${tag} class="cmd-c cmd-kpi${acao?" cmd-cl":""}" ${acao||""}><div class="cmd-lab"><i>${ic(icn)}</i>${lab}${acao?ic("chevron-right"):""}</div><div class="cmd-v">${val}</div><div class="cmd-s">${sub}</div><div class="cmd-bar"><b style="width:${p}%;${cor?`background:${cor}`:""}"></b></div></${tag}>`;}

function grafico(D){
  const W=640,Hh=130,n=D.porDia.length,hoje=nDia();let acc=0;const P=[];for(let i=0;i<hoje;i++){acc+=D.porDia[i];P.push(acc);}
  const ref=D.lim||D.gastoPM||Math.max(acc*1.3,100);const max=Math.max(ref,acc)*1.08||1;
  const x=i=>i/(n-1)*W,y=v=>Hh-v/max*Hh;
  const d=P.map((v,i)=>(i?"L":"M")+x(i).toFixed(1)+" "+y(v).toFixed(1)).join(" ");
  const last=P.length?[x(P.length-1),y(P[P.length-1])]:[0,Hh];
  return `<svg class="cmd-chart" viewBox="0 -8 ${W} ${Hh+16}" preserveAspectRatio="none" role="img" aria-label="Gasto acumulado do mês">
   ${[0,.5,1].map(k=>`<line x1="0" x2="${W}" y1="${Hh*k}" y2="${Hh*k}" class="g"/>`).join("")}
   <path d="M0 ${Hh} L${W} ${y(ref)}" class="ideal"/>
   ${P.length?`<path d="${d} L${last[0]} ${Hh} L0 ${Hh}Z" class="area"/><path d="${d}" class="ln"/><circle cx="${last[0]}" cy="${last[1]}" r="5" class="pt"/>`:""}</svg>`;}

/* hábitos: linhas = hábitos, colunas = últimos 14 dias */
function habitos(D){
  const t=TODAY(),N=14,dias=[...Array(N)].map((_,i)=>addDays(t,i-N+1));
  if(!D.H.length)return `<div class="cmd-empty">Nenhum hábito criado.<button class="btn sm" data-a="tab" data-v='${gvA({v:"habitos"})}'>Criar hábitos</button></div>`;
  const cab=`<div class="cmd-hr0"><span></span>${dias.map(d=>`<small class="${d===t?"hj":""}">${DS[pd(d).getDay()]}<b>${+d.slice(8,10)}</b></small>`).join("")}<span class="cmd-hp">14d</span></div>`;
  return `<div class="cmd-habm">${cab}${D.H.slice(0,8).map(h=>{const Dd=h.dias||{};const feitos=dias.filter(d=>Dd[d]).length;const base=dias.filter(d=>d<t||Dd[d]).length||1;const p=Math.round(feitos/base*100);
    return `<div class="cmd-hrow"><span class="cmd-hn" title="${esc(h.nome)}">${esc(h.nome)}</span>${dias.map(d=>{const on=!!Dd[d],hj=d===t;
      const cls=on?"ok":hj?"hoje":"no";const lab=`${h.nome} · ${fdate(d).slice(0,5)}: ${on?"feito":hj?"ainda não":"não fez"}`;
      return `<button class="cmd-hc ${cls}" data-a="habT" data-id="${h.id}" data-d="${d}" aria-pressed="${on}" aria-label="${esc(lab)}" title="${esc(lab)}">${on?ic("check"):hj?"":ic("x")}</button>`;}).join("")}
      <span class="cmd-hp ${p>=70?"up":p<40?"dn":""}">${p}%</span></div>`;}).join("")}</div>
   <div class="cmd-leg"><span><i class="ok"></i>fez</span><span><i class="no"></i>não fez</span><span><i class="hoje"></i>hoje, toque para marcar</span></div>`;}

/* treinos: 8 semanas */
function treinos(D){
  const tot=D.semanas.map(w=>w.filter(x=>x.on).length);const passadas=tot.slice(0,7);const media=(sum(passadas)/7).toFixed(1).replace(".",",");
  const cab=`<div class="cmd-tr0"><span></span>${DS.split("").map(l=>`<small>${l}</small>`).join("")}<small>total</small></div>`;
  return `<div class="cmd-trm">${cab}${D.semanas.map((w,k)=>`<div class="cmd-trow"><span class="cmd-tl">${k===7?"esta":fdate(w[0].d).slice(0,5)}</span>${w.map(x=>`<i class="${x.fut?"fut":x.on?"ok":"no"}" title="${fdate(x.d)}: ${x.fut?"—":x.on?"treinou":"não treinou"}"></i>`).join("")}<b class="${tot[k]>=4?"up":tot[k]<=1&&k<7?"dn":""}">${tot[k]}</b></div>`).join("")}</div>
   <div class="cmd-leg"><span><i class="ok"></i>treinou</span><span><i class="no"></i>não treinou</span><span class="r">média ${media} por semana</span></div>`;}

function agenda(D){
  const t=TODAY();if(!D.evs.length)return `<div class="cmd-empty">Nada marcado para hoje e amanhã.<button class="btn sm" data-a="cmdAgenda">${ic("plus")} Abrir agenda</button></div>`;
  let h="",dia="";D.evs.slice(0,7).forEach(e=>{const d=e.d<t?t:e.d;if(d!==dia){dia=d;h+=`<div class="cmd-ad">${d===t?"Hoje":"Amanhã"} · ${fdate(d).slice(0,5)}</div>`;}
    h+=`<button class="cmd-ae" data-a="cmdAgenda"><span class="cmd-n">${esc(e.h||"dia")}</span><span class="grow"><b>${esc(e.t||"Compromisso")}</b>${e.local?`<small>${esc(e.local)}</small>`:""}</span></button>`;});
  return `<div class="cmd-ag">${h}</div>`;}

function lembretes(){
  const P=all("pin").filter(x=>!x.ok).sort((a,b)=>(a.o||a.u||0)-(b.o||b.u||0));
  return `<div class="todo-in cmd-pin-in"><input id="cmdPinI" placeholder="Algo para não esquecer enquanto não resolve…" data-enter="cmdPinAdd" aria-label="Novo lembrete fixo" enterkeyhint="done"><button class="btn" data-a="cmdPinAdd" aria-label="Fixar lembrete">${ic("plus")}</button></div>
   ${P.length?`<div class="cmd-pins">${P.map(x=>`<div class="cmd-pin"><span class="cmd-pd">${ic("pin")}</span><span class="grow"><b>${esc(x.t)}</b><small>fixado ${(()=>{const n=diasEntre((x.d||TODAY()),TODAY());return n<=0?"hoje":n===1?"ontem":"há "+n+" dias";})()}</small></span><button class="ib" data-a="cmdPinOk" data-id="${x.id}" aria-label="Resolvido: ${esc(x.t)}" title="Resolvido">${ic("check")}</button></div>`).join("")}</div>`
     :`<div class="cmd-empty" style="margin-top:12px">Escreva acima e aperte Enter. O lembrete fica aqui até você marcar como resolvido.</div>`}`;}

function editais(D){
  const card=({e,p,i,falta})=>`<button class="cmd-k" data-a="ppOpen" data-id="${e.id}" data-i="${i}"><b>${esc(p.n)}</b><small>${esc(e.nome)}</small>${falta?`<span class="cmd-kv">a receber ${brl(falta)}</span>`:""}</button>`;
  const col=(t,L,cor,vazio)=>`<div class="cmd-pc"><div class="cmd-ph"><span style="color:${cor}">${t}</span><span>${L.length}</span></div>${L.length?L.slice(0,6).map(card).join(""):`<div class="cmd-s" style="white-space:normal">${vazio}</div>`}${L.length>6?`<button class="lk tiny" data-a="go" data-v='${gvA({v:"editais"})}'>ver mais ${L.length-6}</button>`:""}</div>`;
  return `<div class="cmd-pipe2">${col("No aguardo do resultado",D.aguardo,"var(--sun)","Nenhum edital aguardando resultado.")}${col("Contemplados · a receber",D.contemp,"var(--acc)","Nada pendente. Tudo recebido.")}</div>`;}

/* ---------- montagem ---------- */
function montar(app){
  if([...app.children].some(c=>c.classList.contains("cmd")))return;
  const D=dados(),kids=[...app.children];
  const pega=sel=>kids.find(k=>k.matches(sel));
  const hhead=pega(".hhead"),perh=pega(".perh"),copi=pega(".copi"),jvp=app.querySelector(".jvp"),qg=app.querySelector(".card.qg");
  let todoSec=null,todoCard=app.querySelector(".card.todo");if(todoCard){const p=todoCard.previousElementSibling;if(p&&p.classList.contains("sec"))todoSec=p;}
  const nome=(cfg().nome||"").split(" ")[0];
  const g=D.gasto,lim=D.lim,ref=lim||D.gastoPM;
  const hd=document.createElement("div");hd.className="cmd-hd";
  hd.innerHTML=`<div class="cmd-hl"><div class="cmd-kick">${esc(flong(TODAY()))}${D.paradas.length?` · <span class="dn">${D.paradas.length} ${D.paradas.length===1?"tarefa parada":"tarefas paradas"} há mais de 7 dias</span>`:D.pend.length?` · ${D.pend.length} ${D.pend.length===1?"tarefa":"tarefas"} para hoje`:" · tudo em dia"}</div>
    <div class="cmd-hello">${greet()}${nome?`, <em>${esc(nome)}</em>`:""}</div></div><div class="cmd-hr"></div>`;
  const hr=hd.querySelector(".cmd-hr");if(copi)hr.appendChild(copi);
  if(hhead){const bt=document.createElement("div");bt.className="cmd-ibs";hhead.querySelectorAll(".ib").forEach(b=>bt.appendChild(b));hr.appendChild(bt);hhead.remove();}
  if(perh){const seg=perh.querySelector(".perseg");if(seg){seg.classList.add("cmd-per");hr.appendChild(seg);}perh.remove();}

  const c7=D.pagar7,prox=D.pagar[0];
  const kConta=c7.length?kpi("receipt","Contas a vencer · 7 dias",mono(brl(sum(c7.map(c=>+c.valor||0)))),`${c7.length} ${c7.length===1?"conta":"contas"} · próxima ${diasEntre(TODAY(),c7[0].venc)<0?`<span class="dn">vencida</span>`:diasEntre(TODAY(),c7[0].venc)===0?"<span class='dn'>hoje</span>":fdate(c7[0].venc).slice(0,5)}`,100,c7.some(c=>c.venc<=TODAY())?"var(--no)":"var(--sun)",`data-a="go" data-v='${gvA({v:"contas"})}'`)
    :kpi("receipt","Contas a vencer · 7 dias",mono("nenhuma"),prox?`próxima: ${esc(prox.desc||"conta")} · ${fdate(prox.venc).slice(0,5)}`:"nenhuma conta em aberto",0,"",`data-a="go" data-v='${gvA({v:"contas"})}'`);
  const kIb=D.ib!==null?kpi("brain-circuit","Revisões do IBGE",mono(D.ib),D.ib?`<span class="${D.ib>20?"dn":""}">vencidas</span> · toque para revisar`:"nada vencido",Math.min(100,D.ib/50*100),D.ib>20?"var(--no)":"",`data-a="go" data-v='${gvA({v:"ibge"})}'`):"";
  const velha=D.paradas.slice().sort((a,b)=>idadeTarefa(b)-idadeTarefa(a))[0];
  const kPar=kpi("hourglass","Tarefas paradas",mono(D.paradas.length),velha?`mais antiga: ${idadeTarefa(velha)} dias`:"nenhuma há mais de 7 dias",Math.min(100,D.paradas.length*25),D.paradas.length?"var(--no)":"",`data-a="cmdTarefas"`);

  const receberTot=sum(D.receber.map(c=>+c.valor||0));
  const grid=document.createElement("div");grid.className="cmd";
  grid.innerHTML=
   `<div class="cmd-r4">
     ${kpi("flame","Sequência",mono(D.seq+(D.seq===1?" dia":" dias")),D.seqN?esc(D.seqN):"marque um hábito hoje",pct(D.seq,30),"",`data-a="tab" data-v='${gvA({v:"habitos"})}'`)}
     ${kConta}${kIb}${kPar}
    </div>
    <div class="cmd-r2">
     <div class="cmd-c cmd-hab"><div class="cmd-h">${ic("list-checks")} Hábitos · últimos 14 dias<button class="lk small r" data-a="tab" data-v='${gvA({v:"habitos"})}'>Abrir ${ic("chevron-right")}</button></div>${habitos(D)}</div>
     <div class="cmd-slot cmd-td"></div>
    </div>
    <div class="cmd-r2">
     <div class="cmd-c cmd-din"><div class="cmd-h">${ic("wallet")} Dinheiro · ${MESES[new Date().getMonth()].toLowerCase()}<button class="lk small r" data-a="go" data-v='${gvA({v:"gastos"})}'>Planilha ${ic("chevron-right")}</button></div>
      <div class="cmd-qg"></div>
      <div class="cmd-dg">
       <div class="cmd-dgl"><div class="cmd-gl"><div><div class="cmd-big">${mono(brl(g))}</div><div class="cmd-s">gasto até hoje · dia ${nDia()}</div></div>
        ${lim?`<div><div class="cmd-free ${g>lim?"dn":"up"}">${g>lim?brl(g-lim)+" acima":brl(lim-g)+" livres"}</div><div class="cmd-s">${g>lim?"do limite de "+brl(lim):"dá "+brl((lim-g)/Math.max(1,dIM()-nDia()+1))+"/dia"}</div></div>`
          :D.gastoPM?`<div><div class="cmd-free ${g>D.gastoPM?"dn":"up"}">${pct(g,D.gastoPM)}%</div><div class="cmd-s">do mês passado (${brl(D.gastoPM)})</div></div>`:""}</div>
        ${grafico(D)}<div class="cmd-s" style="margin-top:4px">linha tracejada: ${lim?"limite do mês":"total do mês passado"}</div></div>
       <div class="cmd-dgr">
        <div class="cmd-mini"><div class="cmd-mh">${ic("receipt")} A pagar · 7 dias</div>${c7.length?c7.slice(0,4).map(c=>`<button class="cmd-cta" data-a="go" data-v='${gvA({v:"contas"})}'><span class="grow">${esc(c.desc||"Conta")}<small class="${c.venc<=TODAY()?"dn":""}">${c.venc<TODAY()?"vencida":c.venc===TODAY()?"vence hoje":fdate(c.venc).slice(0,5)}</small></span><b class="cmd-n">${brl(+c.valor||0)}</b></button>`).join(""):`<div class="cmd-s">Nada vencendo.</div>`}</div>
        <div class="cmd-mini"><div class="cmd-mh">${ic("hand-coins")} A receber</div><div class="cmd-big2 up">${mono(brl(receberTot))}</div><div class="cmd-s">${D.receber.length} ${D.receber.length===1?"conta":"contas"} em aberto${D.contemp.length?" · editais incluídos":""}</div></div>
       </div>
      </div></div>
     <div class="cmd-c cmd-pinc"><div class="cmd-h">${ic("pin")} Lembretes fixos<span class="r">ficam até você resolver</span></div>${lembretes()}</div>
    </div>
    <div class="cmd-r2e">
     <div class="cmd-c"><div class="cmd-h">${ic("dumbbell")} Treinos · últimas 8 semanas<span class="tag">${D.semanas[7].filter(x=>x.on).length} nesta semana</span></div>${treinos(D)}</div>
     <div class="cmd-c"><div class="cmd-h">${ic("calendar-days")} Agenda · hoje e amanhã<button class="lk small r" data-a="cmdAgenda">Abrir ${ic("chevron-right")}</button></div>${agenda(D)}</div>
    </div>
    <div class="cmd-c"><div class="cmd-h">${ic("file-text")} Editais em andamento<span class="r">${D.aguardo.length} no aguardo · ${D.contemp.length} a receber</span></div>${editais(D)}</div>`;
  const st=grid.querySelector(".cmd-td");
  if(todoCard){const w=document.createElement("div");w.className="cmd-c cmd-todo";if(todoSec)w.appendChild(todoSec);w.appendChild(todoCard);st.appendChild(w);}else st.remove();
  const sq=grid.querySelector(".cmd-qg");
  if(qg){const prev=qg.previousElementSibling;if(prev&&prev.classList.contains("sec")&&/gasto/i.test(prev.textContent))prev.remove();sq.appendChild(qg);}else sq.remove();
  if(jvp)jvp.remove();
  /* hábitos de hoje (secHab) já estão no quadro de hábitos: sai do "mais do seu dia" */
  app.querySelectorAll(":scope > .hgrid2").forEach(x=>{const p=x.previousElementSibling;if(p&&p.classList.contains("sec"))p.remove();x.remove();});
  app.prepend(grid);app.prepend(hd);
  return [...app.children].filter(k=>k!==hd&&k!==grid&&!k.classList.contains("foot"));
}
return{montar,dados,idadeTarefa};
})();

/* ---------- ações ---------- */
ACT.cmdPinAdd=()=>{const i=$("cmdPinI");const v=i?i.value.trim():"";if(!v){if(i)i.focus();return;}save({id:"pin_"+nid(),c:"pin",t:v,d:TODAY(),o:Date.now()});rr();setTimeout(()=>{const n=$("cmdPinI");if(n)n.focus();},50);};
ACT.cmdPinOk=el=>{const x=getD(el.dataset.id);if(!x)return;x.ok=1;x.okEm=TODAY();save(x);toast("check","Resolvido",x.t);rr();};
ACT.cmdAgenda=()=>{const b=document.querySelectorAll("#navIn button")[1];if(b)b.click();};
ACT.cmdTarefas=()=>{const el=document.querySelector(".cmd-todo");if(el){el.scrollIntoView({behavior:"smooth",block:"center"});el.classList.add("cmd-flash");setTimeout(()=>el.classList.remove("cmd-flash"),1200);}};
/* lembretes fixos também sabem que são do usuário (para o Jarvis e backups, coleção "pin") */
if(typeof ICONS!=="undefined"){Object.assign(ICONS,{
  pin:ICONS.pin||'<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
  hourglass:ICONS.hourglass||'<path d="M5 22h14M5 2h14M17 22v-4.17a2 2 0 0 0-.59-1.42L12 12l-4.41 4.41A2 2 0 0 0 7 17.83V22M7 2v4.17a2 2 0 0 0 .59 1.42L12 12l4.41-4.41A2 2 0 0 0 17 6.17V2"/>',
  "hand-coins":ICONS["hand-coins"]||'<path d="M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17"/><path d="m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"/><path d="m2 16 6 6"/><circle cx="16" cy="9" r="2.9"/><circle cx="6" cy="5" r="3"/>'});}
