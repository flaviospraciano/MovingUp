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

function limiteMes(ym){if(typeof finLimite==="function")return finLimite(ym);try{if(typeof glim==="function"){const L=glim().m||{};if(ym in L)return +L[ym]||0;}}catch(e){}return +(cfg().orc||0)||0;}
function idadeTarefa(x){const D=typeof todoDias==="function"?todoDias(x):[x.d];return diasEntre(D[0]||x.d,TODAY());}

function dados(){
  const ym=ymNow(),t=TODAY();
  const BANCO=typeof finSai==="function"&&typeof ofLigado==="function"&&ofLigado();const EXm=BANCO?finSai(ym,t):all("exp");
  const porDia=Array(dIM()).fill(0);EXm.forEach(e=>{if(!(e.d||"").startsWith(ym))return;const d=+e.d.slice(8,10);if(d>=1&&d<=porDia.length)porDia[d-1]+=+e.v||0;});
  const gasto=sum(porDia),lim=limiteMes(ym);
  const pm=(()=>{const n=new Date();n.setDate(1);n.setMonth(n.getMonth()-1);return iso(n).slice(0,7);})();
  const gastoPM=sum((BANCO?finSai(pm):all("exp").filter(e=>(e.d||"").startsWith(pm))).map(e=>+e.v||0));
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
function habitos(D,N=14){
  const t=TODAY(),dias=[...Array(N)].map((_,i)=>addDays(t,i-N+1));
  if(!D.H.length)return `<div class="cmd-empty">Nenhum hábito criado.<button class="btn sm" data-a="tab" data-v='${gvA({v:"habitos"})}'>Criar hábitos</button></div>`;
  const cab=`<div class="cmd-hr0"><span></span>${dias.map(d=>`<small class="${d===t?"hj":""}">${DS[pd(d).getDay()]}<b>${+d.slice(8,10)}</b></small>`).join("")}<span class="cmd-hp">${N}d</span></div>`;
  return `<div class="cmd-habm" style="--hn:${N}">${cab}${D.H.slice(0,8).map(h=>{const Dd=h.dias||{};const feitos=dias.filter(d=>Dd[d]).length;const base=dias.filter(d=>d<t||Dd[d]).length||1;const p=Math.round(feitos/base*100);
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

/* bloco de notas: agora na nuvem (doc "notaspc"), igual em todo aparelho; as notas antigas do aparelho entram juntas */
const NOTAS_K="mu_notas_pc";
function notasLocais(){try{return JSON.parse(localStorage.getItem(NOTAS_K)||"[]");}catch(e){return[];}}
function notasLe(){const d=typeof getD==="function"&&getD("notaspc");let L=(d&&d.L)||[];const loc=notasLocais();
  if(loc.length&&typeof save==="function"&&DB.docs.size>20){const ids=new Set(L.map(n=>n.id));const novas=loc.filter(n=>!ids.has(n.id));
    if(novas.length){L=novas.concat(L);try{save({...(d||{}),id:"notaspc",c:"notaspc",L});}catch(e){}}
    try{localStorage.setItem(NOTAS_K+"_backup",JSON.stringify(loc));localStorage.removeItem(NOTAS_K);}catch(e){}}
  return L.slice();}
function notasGrava(L){const d=(typeof getD==="function"&&getD("notaspc"))||{};try{save({...d,id:"notaspc",c:"notaspc",L});}catch(e){}}
function notas(){const L=notasLe();
  return `<div class="cmd-nt"><div class="cmd-nin"><textarea id="cmdNotaI" class="ntin" rows="4" placeholder="Anote aqui…" title="Ctrl+N (ou Ctrl+B) negrito · Ctrl+I itálico · Ctrl+S sublinhado · Ctrl+Shift+X tachado · comece a linha com - para lista ou [ ] para tarefa" aria-label="Nova nota"></textarea>
     <div class="nrow"><span class="nhint">Ctrl+Enter guarda · Ctrl+N negrito · Ctrl+I itálico · Ctrl+S sublinhado · Ctrl+Shift+X tachado</span><button class="btn" data-a="cmdNotaAdd">${ic("plus")} Guardar</button></div></div>
   <div class="cmd-nl">${L.length?L.map(n=>`<div class="cmd-nota" data-nid="${n.id}" draggable="true" title="Dois cliques ou botão direito para editar · arraste para mudar de lugar"><span class="cmd-ngrip" aria-hidden="true">⋮⋮</span><div class="ntx">${notaHtml(n.t,n.id)}</div><div class="cmd-nf"><small>${esc(n.q||"")}${n.e?" · editada":""}</small>
      <button class="ib" data-a="cmdNotaEditar" data-id="${n.id}" title="Editar" aria-label="Editar nota">${ic("pencil")}</button>
      <button class="ib" data-a="cmdNotaFixar" data-id="${n.id}" title="Virar lembrete fixo" aria-label="Virar lembrete fixo">${ic("pin")}</button>
      <button class="ib" data-a="cmdNotaTirar" data-id="${n.id}" title="Tirar nota" aria-label="Tirar nota">${ic("x")}</button></div></div>`).join("")
     :`<div class="cmd-empty">Nenhuma nota. O que você escrever aqui fica até você tirar.</div>`}</div></div>`;}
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
    <div class="cmd-hello"><span class="g">${greet()}${nome?",":""}</span>${nome?` <b>${esc(nome)}</b>`:""}</div>
    <div class="cmd-sub">${(()=>{const t=TODAY(),st=typeof todoStats==="function"?todoStats(t):{fe:0,tot:0},td={length:st.tot},ok=st.fe,nn=notasLe().length,pn=all("pin").filter(x=>!x.ok).length;
      return [`<span>${ic("list-checks")} ${ok} de ${td.length} tarefas</span>`,nn?`<span>${ic("notebook-pen")} ${nn} ${nn===1?"nota":"notas"}</span>`:"",pn?`<span>${ic("pin")} ${pn} ${pn===1?"lembrete fixo":"lembretes fixos"}</span>`:""].filter(Boolean).join("");})()}</div></div><div class="cmd-hr"></div>`;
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
   `<div class="cmd-r2n">
     <div class="cmd-c cmd-notas"><div class="cmd-h">${ic("notebook-pen")} Bloco de notas<span class="r">em todos os aparelhos</span></div>${notas()}</div>
     <div class="cmd-slot cmd-td"></div>
    </div>
    <div class="cmd-c cmd-din cmd-fin"><div class="cmd-h">${ic("wallet")} Dinheiro · ${MESES[new Date().getMonth()].toLowerCase()}<button class="lk small r" data-a="go" data-v='${gvA({v:"gastos"})}'>Planilha ${ic("chevron-right")}</button></div>
      <div class="cmd-qg"></div>
      <div class="fin">${finPainel(grafico(D))}</div></div>
    <div class="cmd-r2a">
     <div class="cmd-c"><div class="cmd-h">${ic("calendar-days")} Agenda · hoje e amanhã<button class="lk small r" data-a="cmdAgenda">Abrir ${ic("chevron-right")}</button></div>${agenda(D)}</div>
     <div class="cmd-slot cmd-gr">
     </div>
    </div>
    <div class="cmd-c cmd-hab"><div class="cmd-h">${ic("list-checks")} Hábitos · últimos 21 dias<button class="lk small r" data-a="tab" data-v='${gvA({v:"habitos"})}'>Abrir ${ic("chevron-right")}</button></div>${habitos(D,21)}</div>
    <div class="cmd-c"><div class="cmd-h">${ic("file-text")} Editais em andamento<span class="r">${D.aguardo.length} no aguardo · ${D.contemp.length} a receber</span></div>${editais(D)}</div>`;
  const st=grid.querySelector(".cmd-td");
  if(todoCard){const w=document.createElement("div");w.className="cmd-c cmd-todo";if(todoSec)w.appendChild(todoSec);w.appendChild(todoCard);st.appendChild(w);}else st.remove();
  const sq=grid.querySelector(".cmd-qg");
  if(qg){const prev=qg.previousElementSibling;if(prev&&prev.classList.contains("sec")&&/gasto/i.test(prev.textContent))prev.remove();sq.appendChild(qg);}else sq.remove();
  if(jvp)jvp.remove();
  /* gratidão vai para o lado da agenda */
  const gr=app.querySelector(".grat76"),sg=grid.querySelector(".cmd-gr");
  if(gr){gr.classList.add("cmd-c");gr.style.marginTop="0";sg.appendChild(gr);}
  if(!gr&&sg){const r=sg.parentElement;sg.remove();if(r)r.style.gridTemplateColumns="1fr";}
  const of=app.querySelector(".of76");if(of)of.remove(); /* a fila do banco fica na aba Conferência */
  /* sai do computador: parabéns de pontos, alta performance, 12 semanas */
  app.querySelectorAll(".cresc").forEach(x=>{let k=x;while(k.parentElement&&k.parentElement!==app)k=k.parentElement;if(k.parentElement===app)k.remove();});
  [...app.children].forEach(k=>{if(!k.classList.contains("sec")&&/^\s*Vence hoje:/.test(k.textContent)&&k.textContent.length<120)k.remove();});
  [...app.children].forEach(k=>{if(!k.classList.contains("sec"))return;const tx=k.textContent;if(/Alta performance|12 semanas|Agenda de hoje/i.test(tx)){const nx=k.nextElementSibling;if(nx&&!nx.classList.contains("sec"))nx.remove();k.remove();}});
  /* hábitos de hoje (secHab) já estão no quadro de hábitos: sai do "mais do seu dia" */
  app.querySelectorAll(":scope > .hgrid2").forEach(x=>{const p=x.previousElementSibling;if(p&&p.classList.contains("sec"))p.remove();x.remove();});
  app.prepend(grid);app.prepend(hd);
  return [...app.children].filter(k=>k!==hd&&k!==grid&&!k.classList.contains("foot"));
}
return{montar,dados,idadeTarefa,notasLe,notasGrava};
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

/* ---------- notas ---------- */
const cmdNotaTira=id=>{const L=CMD.notasLe().filter(n=>n.id!==id);CMD.notasGrava(L);};
const cmdNotaAcha=id=>CMD.notasLe().find(n=>n.id===id);
ACT.cmdNotaAdd=()=>{const i=$("cmdNotaI");const v=i?i.value.trim():"";if(!v){if(i)i.focus();return;}
  const d=new Date();const L=CMD.notasLe();L.unshift({id:"n"+Date.now(),t:v,q:fdate(TODAY()).slice(0,5)+" "+pad(d.getHours())+":"+pad(d.getMinutes())});CMD.notasGrava(L);
  if(typeof MUF!=="undefined")MUF.key="";rr();setTimeout(()=>{const n=$("cmdNotaI");if(n)n.focus();},60);};
ACT.cmdNotaTirar=el=>{cmdNotaTira(el.dataset.id);if(typeof MUF!=="undefined")MUF.key="";rr();};
ACT.cmdNotaTarefa=el=>{const n=cmdNotaAcha(el.dataset.id);if(!n)return;const t=TODAY();const o=Math.max(0,...all("todo").filter(x=>x.d===t).map(x=>x.o||0))+1;
  save({id:"todo_"+nid(),c:"todo",t:n.t.split("\n")[0].slice(0,140),d:t,o});cmdNotaTira(n.id);toast("list-checks","Virou tarefa de hoje",n.t.slice(0,60));if(typeof MUF!=="undefined")MUF.key="";rr();};
ACT.cmdNotaFixar=el=>{const n=cmdNotaAcha(el.dataset.id);if(!n)return;save({id:"pin_"+nid(),c:"pin",t:n.t.slice(0,200),d:TODAY(),o:Date.now()});cmdNotaTira(n.id);toast("pin","Virou lembrete fixo",n.t.slice(0,60));if(typeof MUF!=="undefined")MUF.key="";rr();};
document.addEventListener("keydown",e=>{if(e.target&&e.target.id==="cmdNotaI"&&e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();ACT.cmdNotaAdd();}});
/* no computador, as tarefas já feitas aparecem abertas */
try{if(matchMedia("(min-width:1100px)").matches&&typeof TODO_VER!=="undefined")TODO_VER=true;}catch(e){}
if(typeof ICONS!=="undefined"&&!ICONS["notebook-pen"])ICONS["notebook-pen"]='<path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"/><path d="M2 6h4M2 10h4M2 14h4M2 18h4"/><path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/>';

/* ---------- editar e reordenar notas (v87) ---------- */
function cmdNotaEdita(card){if(!card||card.classList.contains("ed"))return;const id=card.dataset.nid,n=cmdNotaAcha(id);if(!n)return;
  card.classList.add("ed");card.draggable=false;
  card.innerHTML=`<textarea class="cmd-ned ntin" aria-label="Editar nota">${esc(n.t)}</textarea><div class="cmd-nf"><small>Ctrl+Enter salva · Esc cancela</small>
    <button class="btn ghost sm" data-a="cmdNotaCancela">Cancelar</button><button class="btn sm" data-a="cmdNotaSalva" data-id="${id}">${ic("check")} Salvar</button></div>`;
  const ta=card.querySelector("textarea");ta.style.height=Math.max(110,ta.scrollHeight+4)+"px";ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length);
  ta.addEventListener("input",()=>{ta.style.height="auto";ta.style.height=Math.max(110,ta.scrollHeight+4)+"px";});
  ta.addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();ACT.cmdNotaSalva({dataset:{id}});}if(e.key==="Escape"){e.preventDefault();ACT.cmdNotaCancela();}});}
const cmdRe=()=>{if(typeof MUF!=="undefined")MUF.key="";rr();};
ACT.cmdNotaEditar=el=>cmdNotaEdita(el.closest(".cmd-nota"));
ACT.cmdNotaCancela=()=>cmdRe();
ACT.cmdNotaSalva=el=>{const card=document.querySelector(`.cmd-nota[data-nid="${el.dataset.id}"]`);const ta=card&&card.querySelector("textarea");const v=ta?ta.value.trim():"";
  const L=CMD.notasLe();const n=L.find(x=>x.id===el.dataset.id);if(!n)return cmdRe();
  if(!v){if(!confirm("A nota ficou vazia. Tirar ela?"))return;CMD.notasGrava(L.filter(x=>x!==n));return cmdRe();}
  n.t=v;n.e=1;CMD.notasGrava(L);cmdRe();};
document.addEventListener("dblclick",e=>{const c=e.target.closest&&e.target.closest(".cmd-nota");if(c&&!e.target.closest("button")){e.preventDefault();cmdNotaEdita(c);}});
document.addEventListener("contextmenu",e=>{const c=e.target.closest&&e.target.closest(".cmd-nota");if(c&&!c.classList.contains("ed")){e.preventDefault();cmdNotaEdita(c);}});
/* arrastar para trocar de lugar */
let CMD_DRAG=null;
document.addEventListener("dragstart",e=>{const c=e.target.closest&&e.target.closest(".cmd-nota");if(!c||c.classList.contains("ed"))return;CMD_DRAG=c.dataset.nid;c.classList.add("drag");try{e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",CMD_DRAG);}catch(x){}});
document.addEventListener("dragover",e=>{if(!CMD_DRAG)return;const c=e.target.closest&&e.target.closest(".cmd-nota");if(!c)return;e.preventDefault();
  document.querySelectorAll(".cmd-nota.alvo").forEach(x=>x!==c&&x.classList.remove("alvo"));if(c.dataset.nid!==CMD_DRAG)c.classList.add("alvo");});
document.addEventListener("drop",e=>{if(!CMD_DRAG)return;const c=e.target.closest&&e.target.closest(".cmd-nota");e.preventDefault();
  if(c&&c.dataset.nid!==CMD_DRAG){const L=CMD.notasLe();const a=L.findIndex(x=>x.id===CMD_DRAG),b=L.findIndex(x=>x.id===c.dataset.nid);
    if(a>=0&&b>=0){const [m]=L.splice(a,1);L.splice(b,0,m);CMD.notasGrava(L);}}
  CMD_DRAG=null;cmdRe();});
document.addEventListener("dragend",()=>{if(!CMD_DRAG)return;CMD_DRAG=null;document.querySelectorAll(".cmd-nota.drag,.cmd-nota.alvo").forEach(x=>x.classList.remove("drag","alvo"));});
if(typeof ICONS!=="undefined"&&!ICONS.pencil)ICONS.pencil='<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>';

/* ---------- notas com formatação (v116): negrito, itálico, sublinhado, tachado, listas e lista de tarefas ---------- */
function notaInline(t){const imp=(s,m)=>(s.split(m).length-1)%2===1;if(imp(t,"**"))t=t.replace(/\*\*/g,"");if(imp(t,"~~"))t=t.replace(/~~/g,"");if(imp(t,"__"))t=t.replace(/__/g,"");return t.replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/~~(.+?)~~/g,"<s>$1</s>").replace(/__(.+?)__/g,"<u>$1</u>").replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g,"$1<i>$2</i>");}
function notaHtml(txt,id){const L=String(txt||"").split("\n").map(l=>/^\s*\*\*\s*[-•]\s/.test(l)&&(l.split("**").length-1)%2===1?l.replace(/\*\*/,""):l);let h="",lista="";const fecha=()=>{if(lista){h+=lista==="ol"?"</ol>":"</ul>";lista="";}};
  L.forEach((l,i)=>{let m;
    if(m=l.match(/^\s*\[( |x|X)\]\s?(.*)$/)){if(lista!=="ck"){fecha();h+='<ul class="nck">';lista="ck";}const ok=m[1]!==" ";
      h+=`<li class="${ok?"ok":""}"><button class="nbx" data-a="notaCheck" data-id="${id}" data-l="${i}" aria-label="${ok?"Desmarcar":"Marcar"}">${ok?"✓":""}</button><span>${notaInline(esc(m[2]))}</span></li>`;return;}
    if(m=l.match(/^\s*[-*•]\s+(?:[-–]\s+)?(.*)$/)){if(lista!=="ul"){fecha();h+="<ul>";lista="ul";}h+=`<li>${notaInline(esc(m[1]))}</li>`;return;}
    if(m=l.match(/^\s*\d+[.)]\s+(.*)$/)){if(lista!=="ol"){fecha();h+="<ol>";lista="ol";}h+=`<li>${notaInline(esc(m[1]))}</li>`;return;}
    fecha();h+=l.trim()?`<p>${notaInline(esc(l))}</p>`:'<p class="nvz"></p>';});
  fecha();return h;}
function notaBarra(){const b=(f,i,t)=>`<button type="button" class="nfb" data-a="notaFmt" data-f="${f}" title="${t}" aria-label="${t}">${i}</button>`;
  return `<div class="nbar" role="toolbar" aria-label="Formatação">${b("b","<b>B</b>","Negrito (Ctrl+B)")}${b("i","<i>I</i>","Itálico (Ctrl+I)")}${b("u","<u>S</u>","Sublinhado (Ctrl+U)")}${b("s","<s>T</s>","Tachado (Ctrl+Shift+X)")}<span class="nsep"></span>${b("ul","• Lista","Lista com marcadores")}${b("ol","1. Lista","Lista numerada")}${b("ck","☐ Tarefas","Lista de tarefas (marcar como feito)")}</div>`;}
function notaTa(el){const box=el.closest(".cmd-nin,.cmd-nota");return box&&box.querySelector("textarea");}
function notaAplica(ta,f){const a=ta.selectionStart,z=ta.selectionEnd,v=ta.value;
  if(["b","i","u","s"].includes(f)){const k={b:"**",i:"*",u:"__",s:"~~"}[f];
    if(a===z){const ins=k+"texto"+k;ta.value=v.slice(0,a)+ins+v.slice(z);ta.setSelectionRange(a+k.length,a+k.length+5);}
    else{/* aplica linha por linha, depois do marcador de lista, e tira se já estiver aplicado */
      const pre=/^(\s*(?:[-*•]\s+|\d+[.)]\s+|\[(?: |x|X)\]\s?)?)(.*)$/;const ki=k.replace(/[*~]/g,"\\$&");const ja=new RegExp("^"+ki+"(.+)"+ki+"$");
      const tem=t=>f==="i"?(/^\*\*\*.+\*\*\*$/.test(t)||/^\*(?!\*).*[^*]\*$/.test(t)||/^\*[^*]\*$/.test(t)):ja.test(t);
      const tira=t=>f==="i"?(/^\*\*\*.+\*\*\*$/.test(t)?t.slice(1,-1):t.slice(1,-1)):t.replace(ja,"$1");
      const sel=v.slice(a,z).split("\n");const tudo=sel.filter(l=>l.trim()).every(l=>tem(l.match(pre)[2].trim()));
      const novo=sel.map(l=>{if(!l.trim())return l;const m=l.match(pre);const t=m[2].trim();return m[1]+(tudo?tira(t):k+t+k);}).join("\n");
      ta.value=v.slice(0,a)+novo+v.slice(z);ta.setSelectionRange(a,a+novo.length);}}
  else{const ini=v.lastIndexOf("\n",a-1)+1;let fim=v.indexOf("\n",z);if(fim<0)fim=v.length;const pre={ul:"- ",ol:"",ck:"[ ] "}[f];
    const linhas=v.slice(ini,fim).split("\n");const tem=linhas.every(l=>f==="ul"?/^\s*[-*•]\s/.test(l):f==="ol"?/^\s*\d+[.)]\s/.test(l):/^\s*\[( |x|X)\]/.test(l));
    const limpa=l=>l.replace(/^\s*([-*•]\s+|\d+[.)]\s+|\[( |x|X)\]\s?)/,"");
    const novo=linhas.map((l,i)=>tem?limpa(l):(f==="ol"?(i+1)+". ":pre)+limpa(l)).join("\n");ta.value=v.slice(0,ini)+novo+v.slice(fim);ta.setSelectionRange(ini+novo.length,ini+novo.length);}
  ta.focus();ta.dispatchEvent(new Event("input"));}
ACT.notaFmt=el=>{const ta=notaTa(el);if(ta)notaAplica(ta,el.dataset.f);};
ACT.notaCheck=el=>{const L=CMD.notasLe();const n=L.find(x=>x.id===el.dataset.id);if(!n)return;const ls=n.t.split("\n");const i=+el.dataset.l;
  ls[i]=ls[i].replace(/^(\s*)\[( |x|X)\]/,(m,sp,c)=>sp+(c===" "?"[x]":"[ ]"));n.t=ls.join("\n");CMD.notasGrava(L);cmdRe();};
/* atalhos e continuar a lista com Enter, igual ao bloco de notas do celular */
document.addEventListener("keydown",e=>{const ta=e.target;if(!ta||!ta.classList||!ta.classList.contains("ntin"))return;
  const k=e.key.toLowerCase();const mapa={b:"b",n:"b",i:"i",u:"u",s:"u"};if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&mapa[k]){e.preventDefault();e.stopPropagation();notaAplica(ta,mapa[k]);return;}
  if((e.ctrlKey||e.metaKey)&&e.shiftKey&&k==="x"){e.preventDefault();notaAplica(ta,"s");return;}
  if((e.ctrlKey||e.metaKey)&&e.shiftKey&&["7","8","9"].includes(e.code.slice(-1))){e.preventDefault();notaAplica(ta,{"7":"ol","8":"ul","9":"ck"}[e.code.slice(-1)]);return;}
  if(e.key==="Enter"&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){const v=ta.value,a=ta.selectionStart;const ini=v.lastIndexOf("\n",a-1)+1;const linha=v.slice(ini,a);
    const m=linha.match(/^(\s*)([-*•]\s+|\d+[.)]\s+|\[( |x|X)\]\s?)(.*)$/);if(!m)return;e.preventDefault();
    if(!m[4].trim()){ta.value=v.slice(0,ini)+v.slice(a);ta.setSelectionRange(ini,ini);ta.dispatchEvent(new Event("input"));return;}
    let pre=m[2];const nm=pre.match(/^(\d+)([.)]\s+)/);if(nm)pre=(+nm[1]+1)+nm[2];if(/^\[/.test(pre))pre="[ ] ";
    const ins="\n"+m[1]+pre;ta.value=v.slice(0,a)+ins+v.slice(ta.selectionEnd);ta.setSelectionRange(a+ins.length,a+ins.length);ta.dispatchEvent(new Event("input"));}});
(function(){if(document.getElementById("ntcss"))return;const st=document.createElement("style");st.id="ntcss";st.textContent=`
.nbar{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:0 0 6px}
.nfb{min-width:34px;height:32px;padding:0 9px;border-radius:8px;border:1px solid #3A3F22;background:#14170C;color:#F1F0D8;font:600 .85rem/1 var(--body);cursor:pointer}
.nfb:hover,.nfb:focus-visible{background:#22261A;border-color:#7CFFB2;outline:none}.nsep{width:1px;height:20px;background:#3A3F22;margin:0 4px}
.cmd-nota .ntx{color:#F1F0D8;font:500 .95rem/1.5 var(--body);overflow-wrap:anywhere}.cmd-nota .ntx p{margin:0}.cmd-nota .ntx .nvz{height:.7em}
.cmd-nota .ntx ul,.cmd-nota .ntx ol{margin:2px 0;padding-left:1.3em}.cmd-nota .ntx li{margin:1px 0}
.cmd-nota .ntx ul.nck{list-style:none;padding-left:0}.cmd-nota .ntx ul.nck li{display:flex;gap:8px;align-items:flex-start}
.nbx{flex:none;width:20px;height:20px;margin-top:2px;border-radius:6px;border:2px solid #A3AABF;background:transparent;color:#0B0D12;font:800 .8rem/1 var(--body);cursor:pointer;display:grid;place-items:center}
.nck li.ok .nbx{background:#7CFFB2;border-color:#7CFFB2}.nck li.ok span{text-decoration:line-through;opacity:.65}
.cmd-nota .ntx s{opacity:.75}
.cmd-r2n .cmd-nin,.cmd-nin{flex-direction:column!important;align-items:stretch!important;gap:8px!important}
.cmd-r2n .cmd-nin textarea,.cmd-nin textarea{min-height:84px!important;width:100%!important;flex:none!important}
.cmd-r2n .cmd-nin .btn,.cmd-nin .btn{align-self:flex-end!important;flex-direction:row!important;gap:6px!important;padding:8px 16px!important;font-size:.85rem!important;min-height:0!important;height:auto!important;width:auto!important;white-space:nowrap!important;flex:none!important}
.cmd-r2n .cmd-nl,.cmd-nl{grid-template-columns:1fr!important;gap:8px!important}
.cmd-nota{min-height:0!important;padding:12px 14px 8px!important}
.cmd-nota .ntx{white-space:normal}.cmd-nota .ntx li,.cmd-nota .ntx p{overflow-wrap:normal;word-break:normal}
.nhint{font-size:.75rem;color:var(--faint,#8189A3);margin-right:auto;align-self:center}
.cmd-nin .nrow{display:flex;align-items:center;gap:10px}`;document.head.appendChild(st);})();
