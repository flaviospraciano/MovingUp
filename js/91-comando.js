"use strict";
/* ======================================================================
   v79 · CENTRO DE COMANDO (computador, ≥ 1100px)
   O Início no computador vira um painel em grade fixa (sem colunas que
   espremem e vazam):
     linha 1  Sequência · Gasto do mês · Revisões IBGE · Próximo compromisso
     linha 2  Gastos do mês (gráfico acumulado × ritmo)    | Jarvis
     linha 3  Hábitos 6 meses | Treinos da semana          | Estudo da semana
     linha 4  Editais (por status)                         | Tarefas de hoje
     abaixo   o resto do Início em 2 colunas
   Campo de perguntar, Jarvis e Tarefas são os componentes reais do app,
   só mudados de lugar. Os números vêm dos seus dados.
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
const L7="DSTQQSS";

function limiteMes(ym){try{if(typeof glim==="function"){const L=glim().m||{};if(ym in L)return +L[ym]||0;}}catch(e){}return +(cfg().orc||0)||0;}
function dados(){
  const ym=ymNow(),t=TODAY();
  const exp=all("exp").filter(e=>(e.d||"").startsWith(ym));
  const porDia=Array(dIM()).fill(0);exp.forEach(e=>{const d=+e.d.slice(8,10);if(d>=1&&d<=porDia.length)porDia[d-1]+=+e.v||0;});
  const gasto=sum(porDia),lim=limiteMes(ym);
  /* mês passado, para comparar quando não há limite */
  const pm=(()=>{const n=new Date();n.setDate(1);n.setMonth(n.getMonth()-1);return iso(n).slice(0,7);})();
  const gastoPM=sum(all("exp").filter(e=>(e.d||"").startsWith(pm)).map(e=>+e.v||0));
  const H=all("hab");let seq=0,seqN="";H.forEach(h=>{const s=streakH(h);if(s>seq){seq=s;seqN=h.nome||"";}});
  let ib=null;try{if(typeof ibDue==="function"&&typeof ibEst==="function")ib=ibDue(ibEst()).length;}catch(e){}
  const atras=typeof todoAtrasadas==="function"?todoAtrasadas().length:0;
  const agora=new Date(),hh=pad(agora.getHours())+":"+pad(agora.getMinutes());
  const evs=all("ev").filter(e=>e.d>t||(e.d===t&&(!e.h||e.h>=hh))).sort((a,b)=>(a.d+(a.h||"99")).localeCompare(b.d+(b.h||"99")));
  const prox=evs[0]||null;
  /* semana corrente (domingo a sábado) */
  const w0=addDays(t,-new Date().getDay());const sem=[...Array(7)].map((_,i)=>addDays(w0,i));
  const trk=all("trk");
  const treinos=sem.map(d=>trk.filter(x=>x.d===d&&TREINO.includes(x.k)).length);
  const est=sem.map(d=>sum(trk.filter(x=>x.d===d&&x.k==="conc").map(x=>+x.min||0)));
  /* mapa de hábitos: 26 semanas, nível 0..4 pela fração de hábitos feitos */
  const nH=H.length||1,ini=addDays(w0,-25*7);const heat=[];
  for(let i=0;i<26*7;i++){const d=addDays(ini,i);if(d>t){heat.push(-1);continue;}const f=H.filter(h=>(h.dias||{})[d]).length/nH;heat.push(f===0?0:f<.34?1:f<.6?2:f<.9?3:4);}
  const diasAtivos=heat.filter(v=>v>0).length,diasTot=heat.filter(v=>v>=0).length||1;
  /* editais do ano: pessoas/projetos por status */
  const ano=t.slice(0,4);const eds=all("ed").filter(e=>edAno(e)===ano||edAno(e)===String(+ano+1));
  const col={a:[],c:[],n:[]};eds.forEach(e=>(e.pess||[]).forEach((p,i)=>{(col[p.st]||col.a).push({e,p,i});}));
  return{ym,gasto,lim,gastoPM,porDia,seq,seqN,ib,atras,prox,sem,treinos,est,heat,diasAtivos,diasTot,eds,col};
}

/* ---------- peças ---------- */
function kpi(icn,lab,val,sub,p,cor){return `<div class="cmd-c cmd-kpi"><div class="cmd-lab"><i>${ic(icn)}</i>${lab}</div><div class="cmd-v">${val}</div><div class="cmd-s">${sub}</div><div class="cmd-bar"><b style="width:${p}%;${cor?`background:${cor}`:""}"></b></div></div>`;}
function grafico(D){
  const W=640,Hh=150,n=D.porDia.length,hoje=nDia();let acc=0;const P=[];for(let i=0;i<hoje;i++){acc+=D.porDia[i];P.push(acc);}
  const ref=D.lim||D.gastoPM||Math.max(acc*1.3,100);const max=Math.max(ref,acc)*1.08||1;
  const x=i=>i/(n-1)*W,y=v=>Hh-v/max*Hh;
  const d=P.map((v,i)=>(i?"L":"M")+x(i).toFixed(1)+" "+y(v).toFixed(1)).join(" ");
  const last=P.length?[x(P.length-1),y(P[P.length-1])]:[0,Hh];
  return `<svg class="cmd-chart" viewBox="0 -8 ${W} ${Hh+16}" preserveAspectRatio="none" role="img" aria-label="Gasto acumulado do mês">
   ${[0,.25,.5,.75,1].map(k=>`<line x1="0" x2="${W}" y1="${Hh*k}" y2="${Hh*k}" class="g"/>`).join("")}
   <path d="M0 ${Hh} L${W} ${y(ref)}" class="ideal"/>
   ${P.length?`<path d="${d} L${last[0]} ${Hh} L0 ${Hh}Z" class="area"/><path d="${d}" class="ln"/><circle cx="${last[0]}" cy="${last[1]}" r="5" class="pt"/>`:""}</svg>`;}
function heatmap(D){return `<div class="cmd-heat">${D.heat.map(v=>`<i class="h${v<0?"x":v}"></i>`).join("")}</div>`;}
function barrasV(vals,lab,hoje){const m=Math.max(...vals,1);return `<div class="cmd-vb">${vals.map((v,i)=>`<div><span style="height:${Math.max(4,v/m*100)}%" class="${i===hoje?"on":""}${v?"":" z"}"></span><small>${lab[i]}</small></div>`).join("")}</div>`;}

function editais(D){
  const cols=[["a","No aguardo"],["c","Contemplado"],["n","Não contemplado"]];
  const total=D.col.a.length+D.col.c.length+D.col.n.length;
  if(!total)return `<div class="cmd-empty">Nenhum edital deste ano ainda.<button class="btn sm" data-a="go" data-v='${gv({v:"editais"})}'>Abrir editais</button></div>`;
  return `<div class="cmd-pipe">${cols.map(([k,n])=>`<div class="cmd-pc"><div class="cmd-ph"><span>${n}</span><span>${D.col[k].length}</span></div>${D.col[k].slice(0,4).map(({e,p,i})=>`<button class="cmd-k" data-a="ppOpen" data-id="${e.id}" data-i="${i}"><b>${esc(p.n)}</b><small>${esc(e.nome)}</small></button>`).join("")}${D.col[k].length>4?`<button class="lk tiny" data-a="go" data-v='${gv({v:"editais"})}'>+${D.col[k].length-4}</button>`:""}</div>`).join("")}</div>`;}

/* ---------- montagem: recebe o .app (num template) e reorganiza ---------- */
function montar(app){
  if([...app.children].some(c=>c.classList.contains("cmd")))return;
  const D=dados(),kids=[...app.children];
  const pega=sel=>kids.find(k=>k.matches(sel));
  const hhead=pega(".hhead"),perh=pega(".perh"),copi=pega(".copi"),jvp=app.querySelector(".jvp");
  /* tarefas: o título .sec "Tarefas de hoje" + o cartão .todo logo depois */
  let todoSec=null,todoCard=app.querySelector(".card.todo");if(todoCard){const p=todoCard.previousElementSibling;if(p&&p.classList.contains("sec"))todoSec=p;}
  const nome=(cfg().nome||"").split(" ")[0];
  const hoje=new Date().getDay();
  const g=D.gasto,lim=D.lim;
  const sGasto=lim?`de ${brl(lim)} · <span class="${g>lim?"dn":"up"}">${pct(g,lim)}% do limite</span>`:D.gastoPM?`mês passado: ${brl(D.gastoPM)}`:`média de ${brl(g/Math.max(1,nDia()))} por dia`;
  const livres=lim?Math.max(0,lim-g):0,porDiaLivre=lim?livres/Math.max(1,dIM()-nDia()+1):0;
  const hd=document.createElement("div");hd.className="cmd-hd";
  hd.innerHTML=`<div class="cmd-hl"><div class="cmd-kick">${esc(flong(TODAY()))}${D.atras?` · <span class="dn">${D.atras} ${D.atras===1?"tarefa atrasada":"tarefas atrasadas"}</span>`:" · tudo em dia"}</div>
    <div class="cmd-hello">${greet()}${nome?`, <em>${esc(nome)}</em>`:""}</div></div><div class="cmd-hr"></div>`;
  const hr=hd.querySelector(".cmd-hr");if(copi)hr.appendChild(copi);
  if(hhead){const bt=document.createElement("div");bt.className="cmd-ibs";hhead.querySelectorAll(".ib").forEach(b=>bt.appendChild(b));hr.appendChild(bt);hhead.remove();}
  if(perh){const seg=perh.querySelector(".perseg");if(seg){seg.classList.add("cmd-per");hr.appendChild(seg);}perh.remove();}

  const grid=document.createElement("div");grid.className="cmd";
  const proxTxt=D.prox?(D.prox.d===TODAY()?(D.prox.h||"hoje"):fdate(D.prox.d).slice(0,5)):"—";
  const proxSub=D.prox?esc(D.prox.t||"Compromisso"):"agenda livre";
  const proxP=D.prox?Math.max(8,100-Math.min(100,Math.round((pd(D.prox.d)-pd(TODAY()))/864e5*10))):0;
  grid.innerHTML=
   `<div class="cmd-r4">
     ${kpi("flame","Sequência",mono(D.seq+(D.seq===1?" dia":" dias")),D.seqN?esc(D.seqN):"marque um hábito hoje",pct(D.seq,30))}
     ${kpi("wallet","Gasto em "+MESES[new Date().getMonth()].toLowerCase(),mono(brl(g)),sGasto,lim?pct(g,lim):pct(g,D.gastoPM||g||1),lim&&g>lim?"var(--no)":"")}
     ${D.ib!==null?kpi("brain-circuit","Revisões do IBGE",mono(D.ib),D.ib?`<span class="${D.ib>20?"dn":""}">vencidas</span> · faça 20 hoje`:"nada vencido",Math.min(100,D.ib/50*100),D.ib>20?"var(--no)":"")
       :kpi("list-checks","Tarefas atrasadas",mono(D.atras),D.atras?"resolva a mais antiga primeiro":"nenhuma",Math.min(100,D.atras*20),D.atras?"var(--no)":"")}
     ${kpi("calendar-days","Próximo compromisso",mono(proxTxt),proxSub,proxP,"var(--sun)")}
    </div>
    <div class="cmd-r2">
     <div class="cmd-c cmd-gasto"><div class="cmd-h">${ic("wallet")} Gastos de ${MESES[new Date().getMonth()].toLowerCase()}<span class="r">acumulado × ${lim?"limite":D.gastoPM?"mês passado":"ritmo"}</span></div>
      <div class="cmd-gl"><div><div class="cmd-big">${mono(brl(g))}</div><div class="cmd-s">até hoje · dia ${nDia()}</div></div>${lim?`<div><div class="cmd-free ${g>lim?"dn":"up"}">${g>lim?brl(g-lim)+" acima":brl(livres)+" livres"}</div><div class="cmd-s">${g>lim?"segure os próximos dias":"dá "+brl(porDiaLivre)+"/dia até o fim do mês"}</div></div>`:""}<button class="lk small" data-a="go" data-v='${gv({v:"gastos"})}' style="margin-left:auto">Planilha ${ic("chevron-right")}</button></div>
      ${grafico(D)}</div>
     <div class="cmd-slot cmd-jv"></div>
    </div>
    <div class="cmd-r3">
     <div class="cmd-c"><div class="cmd-h">${ic("list-checks")} Hábitos · 6 meses<span class="r">${pct(D.diasAtivos,D.diasTot)}% dos dias</span></div>${heatmap(D)}</div>
     <div class="cmd-c"><div class="cmd-h">${ic("dumbbell")} Treinos da semana<span class="tag">${D.treinos.filter(Boolean).length} dias</span></div>${barrasV(D.treinos,L7,hoje)}</div>
     <div class="cmd-c"><div class="cmd-h">${ic("graduation-cap")} Estudo da semana<span class="r">${typeof hmin==="function"?hmin(sum(D.est)):Math.round(sum(D.est))+" min"}</span></div>${barrasV(D.est,L7,hoje)}</div>
    </div>
    <div class="cmd-r2b">
     <div class="cmd-c"><div class="cmd-h">${ic("file-text")} Editais ${new Date().getFullYear()}<span class="r">${D.col.a.length+D.col.c.length+D.col.n.length} inscrições · ${D.col.c.length} contempladas</span></div>${editais(D)}</div>
     <div class="cmd-slot cmd-td"></div>
    </div>`;
  /* v79b: no computador as Tarefas de hoje ficam ao lado do gráfico; o Jarvis não aparece no painel */
  const sj=grid.querySelector(".cmd-jv");
  if(todoCard){const w=document.createElement("div");w.className="cmd-c cmd-todo";if(todoSec)w.appendChild(todoSec);w.appendChild(todoCard);sj.appendChild(w);}else sj.remove();
  grid.querySelector(".cmd-td").remove();
  if(jvp)jvp.remove();
  app.prepend(grid);app.prepend(hd);
  /* o que sobrou do Início vai abaixo, em 2 colunas equilibradas */
  const resto=[...app.children].filter(k=>k!==hd&&k!==grid&&!k.classList.contains("foot"));
  return resto;
}
return{montar,dados};
})();
if(typeof ACT.jvPlano!=="function")ACT.jvPlano=()=>{const b=document.querySelector('[data-a="jvpPlano"],[data-a="planDia"]');if(b)b.click();else if(typeof jarPerguntar==="function")jarPerguntar("monte meu plano do dia");};

ACT.cmdPerg=el=>{const q=el.dataset.q;if(typeof copiRun==="function")copiRun(q);else if(typeof jarPerguntar==="function")jarPerguntar(q);};
