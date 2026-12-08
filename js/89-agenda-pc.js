/* Moving Up · Calendário no computador (v94): painel "Próximos compromissos" ao lado do mês.
   Tudo editável: clicar abre o formulário completo, adiar 1 dia, apagar (com confirmação), adicionar rápido, escolher 7/14/30 dias.
   No celular nada muda. */
const calPC=()=>window.matchMedia&&matchMedia("(min-width:1100px)").matches;
const CALV=x=>x&&typeof x==="object"&&x.dataset?(x.dataset.v??x.dataset.id??x.dataset.d):x;
function calProximos(dias){const t=TODAY(),fim=addDays(t,dias-1);const L=[];
  all("ev").forEach(e=>{if(!e.d)return;const ate=e.ate&&e.ate>e.d?e.ate:e.d;if(ate<t||e.d>fim)return;
    const ini=e.d<t?t:e.d;L.push({e,d:ini,cont:e.d<t});});
  return L.sort((a,b)=>(a.d+(a.e.h||"99")).localeCompare(b.d+(b.e.h||"99")));}
function calPainel(){const dias=[7,14,30].includes(VIEW.calR)?VIEW.calR:14;const L=calProximos(dias);const t=TODAY();
  const grupos={};L.forEach(x=>(grupos[x.d]=grupos[x.d]||[]).push(x));
  const quando=d=>{const n=Math.round((pd(d)-pd(t))/864e5);return n===0?"Hoje":n===1?"Amanhã":flong(d).replace(/^\w/,c=>c.toUpperCase());};
  return `<aside class="calpc-r"><div class="calpc-h"><b>${ic("list-checks")} Próximos compromissos</b>
     <div class="calpc-rg" role="group" aria-label="Período">${[7,14,30].map(n=>`<button data-a="calRange" data-v="${n}" aria-pressed="${n===dias}">${n} dias</button>`).join("")}</div></div>
    <div class="calpc-add"><input id="calQT" placeholder="Novo compromisso…" aria-label="Nome do compromisso" data-enter="calQAdd">
      <div class="calpc-addr"><input id="calQD" type="date" value="${VIEW.sel||t}" aria-label="Dia"><input id="calQH" type="time" aria-label="Hora"><button class="btn sm" data-a="calQAdd">${ic("plus")} Adicionar</button></div></div>
    <div class="calpc-l">${L.length?Object.keys(grupos).map(d=>`<div class="calpc-d"><button class="calpc-dh ${d===(VIEW.sel||t)?"on":""}" data-a="calSel" data-d="${d}">${esc(quando(d))}<small>${fdate(d).slice(0,5)}</small></button>
      ${grupos[d].map(({e,cont})=>{const del=VIEW.calDel===e.id;return `<div class="calpc-it" style="--ec:${evCol(e.cat)}">
        <button class="calpc-ib" data-a="evEdit" data-id="${esc(e.id)}" title="Editar"><span class="calpc-hr">${e.h?esc(e.h):"dia todo"}</span><span class="calpc-tx"><b>${esc(e.t||"Compromisso")}</b>${e.local||cont||evDias(e)>1||e.nota?`<small>${[cont?"continua":"",evDias(e)>1?evSpan(e,d):"",e.local?esc(e.local):"",e.nota?esc(String(e.nota).slice(0,60)):""].filter(Boolean).join(" · ")}</small>`:""}</span></button>
        <span class="calpc-ac"><button class="ib sm" data-a="calAdia" data-v="${esc(e.id)}" title="Adiar 1 dia" aria-label="Adiar 1 dia">${ic("arrow-right")}</button>
        <button class="ib sm ${del?"danger":""}" data-a="calApaga" data-v="${esc(e.id)}" title="${del?"Clique de novo para apagar":"Apagar"}" aria-label="Apagar">${del?ic("check"):ic("trash-2")}</button></span></div>`;}).join("")}</div>`).join("")
      :`<div class="cmd-s" style="padding:10px 2px">Nada nos próximos ${dias} dias. Use o campo acima para marcar algo.</div>`}</div></aside>`;}
ACT.calRange=el=>{VIEW.calR=+CALV(el);if(typeof MUF!=="undefined")MUF.key="";rr();};
ACT.calQAdd=()=>{const tt=($("calQT")||{}).value||"";if(!tt.trim()){const i=$("calQT");if(i)i.focus();return;}
  const d=($("calQD")||{}).value||VIEW.sel||TODAY(),h=($("calQH")||{}).value||"";
  save({id:"ev_"+nid(),c:"ev",t:tt.trim(),d,h,cat:VIEW.flt||"acad",fired:0});VIEW.sel=d;if(typeof MUF!=="undefined")MUF.key="";rr();toast("calendar-days","Compromisso marcado",tt.trim()+" · "+fdate(d).slice(0,5)+(h?" · "+h:""));};
ACT.calAdia=el=>{const e=getD(CALV(el));if(!e)return;const dur=e.ate&&e.ate>e.d?Math.round((pd(e.ate)-pd(e.d))/864e5):0;e.d=addDays(e.d,1);if(dur)e.ate=addDays(e.d,dur);e.fired=0;save(e);if(typeof MUF!=="undefined")MUF.key="";rr();
  toast("arrow-right","Adiado para "+fdate(e.d).slice(0,5),e.t||"");};
ACT.calApaga=el=>{const id=CALV(el);if(VIEW.calDel!==id){VIEW.calDel=id;if(typeof MUF!=="undefined")MUF.key="";rr();setTimeout(()=>{if(VIEW.calDel===id){VIEW.calDel=null;if(typeof MUF!=="undefined")MUF.key="";rr();}},4000);return;}
  const e=getD(id);VIEW.calDel=null;if(e){removeDoc(id);toast("trash-2","Compromisso apagado",e.t||"");}if(typeof MUF!=="undefined")MUF.key="";rr();};
/* encaixa o painel na tela do calendário (só no computador) */
{const _calPC=VIEWS.cal;VIEWS.cal=function(){const h=_calPC.apply(this,arguments);if(!calPC())return h;
  const i=h.indexOf('<div class="app">');if(i<0)return h;const fb=h.lastIndexOf('<button class="fab"');const fim=fb>0?h.lastIndexOf("</div>",fb):h.lastIndexOf("</div>");
  return h.slice(0,i)+'<div class="app calpc">'+h.slice(i+17,fim)+calPainel()+h.slice(fim);};}
/* grade do mês "quadriculada": cada dia mostra os nomes dos compromissos (computador) */
function calChips(d){const flt=VIEW.flt||"";let I;try{I=dayItems(d);}catch(e){I={ev:all("ev").filter(e=>evNoDia(e,d)),rm:[],ct:[]};}
  const L=[...(I.ev||[]).filter(e=>!flt||e.cat===flt).map(e=>({c:evCol(e.cat),h:e.h,t:e.t||"Compromisso"})),
    ...(flt?[]:(I.rm||[]).map(r=>({c:"#C2410C",t:"⏰ "+(r.t||r.n||r.txt||"Lembrete")}))),
    ...(flt?[]:(I.ct||[]).map(c=>({c:c.tipo==="receber"?"#15803D":"#B91C1C",t:(c.tipo==="receber"?"↓ ":"↑ ")+(c.desc||"Conta")})))];
  if(!L.length)return"";const max=3;
  return `<span class="calq-ev">${L.slice(0,max).map(x=>`<i style="--ec:${x.c}">${x.h?`<em>${esc(x.h)}</em>`:""}${esc(x.t)}</i>`).join("")}${L.length>max?`<i class="mais">+${L.length-max} mais</i>`:""}</span>`;}
{const _calQ=VIEWS.cal;VIEWS.cal=function(){let h=_calQ.apply(this,arguments);if(!calPC())return h;
  return h.replace(/(<button class="day cd[^"]*"[^>]*data-a="calSel" data-d="(\d{4}-\d\d-\d\d)"[^>]*>)/g,(m,ab,d)=>ab+calChips(d)).replace('<div class="app calpc">','<div class="app calpc calq">');};}
/* cartão do dia ao passar o mouse (computador) */
(()=>{let card=null,diaAtual="";
  const fecha=()=>{if(card){card.remove();card=null;diaAtual="";}};
  const itens=d=>{let I;try{I=dayItems(d);}catch(e){I={ev:all("ev").filter(e=>evNoDia(e,d)),rm:[],ct:[]};}const flt=VIEW.flt||"";
    return [...(I.ev||[]).filter(e=>!flt||e.cat===flt).sort((a,b)=>(a.h||"99").localeCompare(b.h||"99")).map(e=>({c:evCol(e.cat),h:e.h||"dia todo",t:e.t||"Compromisso",s:e.local||""})),
      ...(flt?[]:(I.rm||[]).map(r=>({c:"#C2410C",h:"lembrete",t:r.t||r.n||r.txt||"Lembrete"}))),
      ...(flt?[]:(I.ct||[]).map(c=>({c:c.tipo==="receber"?"#16A34A":"#DC2626",h:c.tipo==="receber"?"a receber":"a pagar",t:c.desc||"Conta",s:money(+c.valor||0)})))];};
  document.addEventListener("mouseover",e=>{if(!calPC())return;const b=e.target.closest&&e.target.closest(".calq .day.cd");if(!b){if(!(e.target.closest&&e.target.closest(".calq-card")))fecha();return;}
    const d=b.dataset.d;if(d===diaAtual)return;fecha();const L=itens(d);if(!L.length)return;diaAtual=d;
    card=document.createElement("div");card.className="calq-card";
    card.innerHTML=`<b>${esc(flong(d).replace(/^\w/,c=>c.toUpperCase()))}</b>${L.map(x=>`<div class="calq-ci"><i style="background:${x.c}"></i><span><strong>${esc(x.h)}</strong> · ${esc(x.t)}${x.s?`<small>${esc(x.s)}</small>`:""}</span></div>`).join("")}<em>clique para ver e editar</em>`;
    document.body.appendChild(card);const r=b.getBoundingClientRect(),w=card.offsetWidth,h=card.offsetHeight;
    let x=r.left+r.width/2-w/2,y=r.bottom+8;if(y+h>innerHeight-10)y=r.top-h-8;x=Math.max(10,Math.min(x,innerWidth-w-10));card.style.left=x+"px";card.style.top=y+"px";});
  addEventListener("scroll",fecha,true);document.addEventListener("click",fecha);})();
