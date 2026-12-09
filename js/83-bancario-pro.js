"use strict";
/* Moving Up · Bancário PRO
   - Plano até a prova: data da prova → questões do dia por matéria, no peso do edital e onde você mais erra
   - Nota estimada no peso do edital (Raio-x e início)
   - Busca de questões: palavra, matéria, banca (Cesgranrio), ano, situação (novas, erradas, marcadas)
   - Cronômetro por questão + ritmo de prova
   - Depois de responder: estudar a aula do tema, histórico da questão, marcar para revisar */

const BBP_K="mu_bb_pro";
const bbpCfg=()=>{try{return Object.assign({prova:"",dias:6},JSON.parse(localStorage.getItem(BBP_K)||"{}"));}catch(e){return{prova:"",dias:6};}};
const bbpSet=o=>{try{localStorage.setItem(BBP_K,JSON.stringify(Object.assign(bbpCfg(),o)));}catch(e){}};
const bbpBanca=q=>{const s=(q.src||"").toUpperCase();if(/CESGRANRIO/.test(s))return"Cesgranrio";if(/CEBRASPE|CESPE/.test(s))return"Cebraspe";if(/FCC/.test(s))return"FCC";if(/FGV/.test(s))return"FGV";if(/VUNESP/.test(s))return"Vunesp";if(/^SIMULADO|RODADA|ESTRAT/.test(s))return"Simulados";return s?"Outras":"Sem banca";};
const BBP_CURTO={cb:"Bancários",ven:"Vendas",inf:"Informática",matfin:"Mat. Financeira",por:"Português",mat:"Raciocínio",atu:"Atualidades",ing:"Inglês"};
const bbpAno=q=>{const m=(q.src||"").match(/(19|20)\d\d/);return m?+m[0]:0;};

/* ---------- nota estimada (70 questões, pesos do edital) ---------- */
function bbpNota(s){let pts=0,max=0,base=0;const por=[];
  BB_DISC.forEach(d=>{const st=bbStats(s,q=>q.ar===d[0]),tot=st.ok+st.err;const acc=tot>=5?st.ok/tot:null;
    max+=d[4]*d[5];if(acc!=null){pts+=d[4]*d[5]*acc;base+=d[4]*d[5];}por.push({d,acc,tot,perda:acc==null?d[4]*d[5]*.5:d[4]*d[5]*(1-acc)});});
  return{nota:base?Math.round(pts/base*max*10)/10:null,max,cobre:Math.round(base/max*100),por:por.sort((a,b)=>b.perda-a.perda)};}

/* ---------- plano do dia ---------- */
function bbpPlano(s){const c=bbpCfg(),N=bbpNota(s),meta=s.meta||30;
  const dias=c.prova?Math.max(1,Math.ceil((new Date(c.prova+"T12:00")-new Date())/864e5)):null;
  /* fatia de cada matéria = peso do edital × (o que você ainda perde) */
  const w=N.por.map(x=>({k:x.d[0],nome:x.d[1],cor:x.d[3],w:x.d[4]*x.d[5]*(x.acc==null?1:.35+(1-x.acc))}));
  const W=w.reduce((a,x)=>a+x.w,0);let resto=meta;
  const L=w.map(x=>({...x,n:Math.max(1,Math.round(meta*x.w/W))}));
  let soma=L.reduce((a,x)=>a+x.n,0);while(soma>meta){const m=L.reduce((a,b)=>b.n>a.n?b:a);m.n--;soma--;}
  return{dias,L:L.filter(x=>x.n>0).sort((a,b)=>b.n-a.n),N,meta};}
function bbpMonta(L){const s=bbEst(),now=Date.now(),out=[];
  L.forEach(x=>{const Q=BBD.L.filter(q=>q.ar===x.k);
    const devidas=Q.filter(q=>s.er[q.id]),novas=bbEmbaralha(Q.filter(q=>!s.r[q.id])),velhas=Q.filter(q=>s.r[q.id]&&!s.er[q.id]).sort((a,b)=>bbR(s,a.id)[2]-bbR(s,b.id)[2]);
    const pega=[...bbEmbaralha(devidas).slice(0,Math.ceil(x.n/3)),...novas,...velhas];
    const vis=new Set();pega.forEach(q=>{if(out.length<9999&&!vis.has(q.id)&&vis.size<x.n){vis.add(q.id);out.push(q.id);}});});
  return bbEmbaralha(out);}
ACT.bbpHoje=()=>{bbCarregar().then(()=>{const P=bbpPlano(bbEst());bbIniciar({nome:"Plano de hoje",L:bbpMonta(P.L)});});};
ACT.bbpProva=()=>{const c=bbpCfg();sheet(`<h2>${ic("calendar-days")} Data da prova</h2><p class="small muted">Com a data, o plano mostra quantos dias faltam e dosa as matérias pelo peso do edital e pelos seus erros.</p>
  <label class="fld"><span>Dia da prova</span><input id="bbpD" type="date" value="${esc(c.prova)}"></label>
  <div class="btns h"><button class="btn ghost full" data-a="bbpProvaX">Sem data</button><button class="btn full" data-a="bbpProvaOk">Salvar</button></div>`);};
ACT.bbpProvaOk=()=>{bbpSet({prova:($("bbpD").value||"")});closeSheet();rr();};
ACT.bbpProvaX=()=>{bbpSet({prova:""});closeSheet();rr();};

/* ---------- início: cartão do plano + nota ---------- */
const _vbbP=VIEWS.bb;
VIEWS.bb=function(){const h=_vbbP.apply(this,arguments);if(!BBD)return h;const s=bbEst(),P=bbpPlano(s),N=P.N;
  const card=`<div class="card bbp"><div class="bbp-h"><div class="grow"><b>${ic("route")} Plano de hoje</b><span class="tiny muted">${P.dias?`${P.dias} ${P.dias===1?"dia":"dias"} para a prova`:"Defina a data da prova"} · ${P.meta} questões</span></div>
    <button class="btn sm ghost" data-a="bbpProva">${ic("calendar-days")}</button></div>
    <div class="bbp-bar">${P.L.map(x=>`<i style="flex:${x.n};background:${x.cor}" title="${esc(x.nome)}: ${x.n}"></i>`).join("")}</div>
    <div class="bbp-leg">${P.L.map(x=>`<span><i style="background:${x.cor}"></i>${esc(BBP_CURTO[x.k]||x.nome)} <b>${x.n}</b></span>`).join("")}</div>
    <div class="bbp-n"><div><span class="tiny muted">Nota estimada (peso do edital)</span><b>${N.nota==null?"—":N.nota.toLocaleString("pt-BR")}<small> / ${N.max}</small></b><span class="tiny muted">${N.nota==null?"responda 5+ questões por matéria":`com base em ${N.cobre}% do edital`}</span></div>
    <button class="btn" data-a="bbpHoje">${ic("play")} Começar</button></div></div>`;
  let r=h.replace(/(<button class="bbcont"|<div class="bbmodos">)/,card+"$1");
  r=r.replace('<div class="bbmodos">',`<div class="bbmodos"><button class="bbmodo" data-a="go" data-v="${gv({v:"bbBusca"})}"><span>${ic("search")}</span><b>Buscar questões</b><small>tema, banca, ano, erradas</small></button>`);
  return r;};

/* ---------- Raio-x: onde você perde pontos ---------- */
const _vbbRaio=VIEWS.bbRaio;
VIEWS.bbRaio=function(){const h=_vbbRaio.apply(this,arguments);if(!BBD)return h;const N=bbpNota(bbEst());
  const c=`<div class="card"><b>${ic("target")} Onde estão os pontos</b><p class="small muted" style="margin:4px 0 8px">Pontos que você ainda deixa na prova, por matéria (questões × peso × erro).</p>
   ${N.por.map(x=>`<div class="bbp-perda"><span class="grow">${esc(x.d[1])}<span class="tiny muted"> · ${x.acc==null?"sem dados":Math.round(x.acc*100)+"% de acerto"}</span></span><b>−${x.perda.toFixed(1)}</b><button class="ib" data-a="bbTreinoDisc" data-v="${x.d[0]}" aria-label="Treinar">${ic("play")}</button></div>`).join("")}</div>`;
  const i=h.indexOf('<div class="card');return i<0?h.replace("</div>",c+"</div>"):h.slice(0,i)+c+h.slice(i);};

/* ---------- busca ---------- */
let BBB={t:"",ar:"",bn:"",an:"",st:""};
VIEWS.bbBusca=()=>{if(!BBD){bbCarregar().then(()=>{if(VIEW.v==="bbBusca")rr();});return `<div class="app">${topbar("Buscar questões","bb")}<div class="card small muted">Carregando…</div></div>`;}
  const s=bbEst(),R=bbpFiltra(s);
  const bancas=[...new Set(BBD.L.map(bbpBanca))].sort(),anos=[...new Set(BBD.L.map(bbpAno).filter(Boolean))].sort((a,b)=>b-a);
  const sel=(id,v,ops)=>`<select data-in="bbpF" data-k="${id}">${ops.map(([k,n])=>`<option value="${k}"${String(k)===String(v)?" selected":""}>${esc(n)}</option>`).join("")}</select>`;
  let h=topbar("Buscar questões","bb");
  h+=`<div class="card bbbusca"><input id="bbbT" type="search" placeholder="Palavra ou assunto: juros compostos, Pix, crase, Excel…" value="${esc(BBB.t)}" data-in="bbpT" autocomplete="off">
   <div class="bbbf">${sel("ar",BBB.ar,[["","Todas as matérias"]].concat(BB_DISC.map(d=>[d[0],d[1]])))}${sel("bn",BBB.bn,[["","Todas as bancas"]].concat(bancas.map(b=>[b,b])))}${sel("an",BBB.an,[["","Todos os anos"]].concat(anos.map(a=>[a,a])))}
   ${sel("st",BBB.st,[["","Todas"],["nova","Nunca respondi"],["err","Errei / revisar"],["ok","Já acertei"],["fav","Marcadas"]])}</div>
   <div class="row" style="margin-top:10px;gap:8px"><b class="grow" id="bbbN">${R.length.toLocaleString("pt-BR")} questões</b><button class="btn" data-a="bbpBuscaIr"${R.length?"":" disabled"}>${ic("play")} Treinar ${Math.min(R.length,30)}</button></div></div>`;
  h+=`<div id="bbbL">${bbpLista(R)}</div>`;
  return `<div class="app">${h}</div>`;};
function bbpFiltra(s){const t=normTxt(BBB.t||"").trim(),ws=t?t.split(/\s+/):[];
  return BBD.L.filter(q=>{if(BBB.ar&&q.ar!==BBB.ar)return false;if(BBB.bn&&bbpBanca(q)!==BBB.bn)return false;if(BBB.an&&bbpAno(q)!==+BBB.an)return false;
    const r=s.r[q.id];if(BBB.st==="nova"&&r)return false;if(BBB.st==="err"&&!s.er[q.id])return false;if(BBB.st==="ok"&&!(r&&r[0]))return false;if(BBB.st==="fav"&&!s.fav[q.id])return false;
    if(ws.length){if(!q._n)q._n=normTxt(q.e+" "+(q.a||[]).join(" ")+" "+(q.src||""));return ws.every(w=>q._n.includes(w));}return true;});}
function bbpLista(R){return R.slice(0,40).map(q=>{const d=bbD(q.ar);return `<button class="bbbi" data-a="bbpAbre" data-id="${q.id}"><span class="bbbd" style="background:${d[3]}"></span><span class="grow"><span class="tiny muted">${esc(d[1])}${q.src?" · "+esc(q.src):""}</span><span class="bbbe">${esc(q.e.slice(0,170))}${q.e.length>170?"…":""}</span></span></button>`;}).join("")+(R.length>40?`<p class="tiny muted" style="text-align:center">e mais ${(R.length-40).toLocaleString("pt-BR")}… refine a busca ou treine todas.</p>`:"");}
let _bbpT=0;
CH.bbpT=el=>{BBB.t=el.value;clearTimeout(_bbpT);_bbpT=setTimeout(()=>{const R=bbpFiltra(bbEst()),n=$("bbbN"),l=$("bbbL");if(n)n.textContent=R.length.toLocaleString("pt-BR")+" questões";if(l)l.innerHTML=bbpLista(R);
  const b=document.querySelector('[data-a="bbpBuscaIr"]');if(b){b.disabled=!R.length;b.innerHTML=`${ic("play")} Treinar ${Math.min(R.length,30)}`;}},180);};
CH.bbpF=el=>{BBB[el.dataset.k]=el.value;rr();};
ACT.bbpBuscaIr=()=>{const R=bbpFiltra(bbEst());bbIniciar({nome:BBB.t?`Busca: ${BBB.t}`:"Questões filtradas",L:bbEmbaralha(R.map(q=>q.id)).slice(0,30)});};
ACT.bbpAbre=el=>{const id=el.dataset.id;const R=bbpFiltra(bbEst()).map(q=>q.id);const i=R.indexOf(id);const L=i<0?[id]:R.slice(i,i+30);bbIniciar({nome:"Busca",L});};

/* ---------- questão: cronômetro, histórico e teoria ---------- */
const _vbbQ=VIEWS.bbQ;
VIEWS.bbQ=function(){const h=_vbbQ.apply(this,arguments);const S=BBS;if(!S||!BBD)return h;const id=S.L[S.k],q=BBD.by[id];if(!q)return h;
  S.t0=S.t0||{};if(!S.t0[id]&&S.resp[id]==null)S.t0[id]=Date.now();
  const s=bbEst(),r=bbR(s,id);let extra="";
  if(S.resp[id]!=null&&S.modo!=="prova"){
    S.tq=S.tq||{};if(S.t0[id]&&!S.tq[id])S.tq[id]=Math.round((Date.now()-S.t0[id])/1000);const seg=S.tq[id]||0;
    const hist=r[0]+r[1]>1?`Você já respondeu ${r[0]+r[1]}× · acertou ${r[0]}`:"Primeira vez que você responde";
    const ritmo=seg?`${Math.floor(seg/60)}min ${seg%60}s${seg>180?" · acima do ritmo de prova (≈3 min)":" · no ritmo"}`:"";
    const aula=q.ar==="cb"&&q.au&&typeof BBAU!=="undefined"&&BBAU.find(a=>a[0]===q.au);let ax=-1;if(!aula&&BBAU2&&BBAU2[q.ar]){ax=BBAU2[q.ar].findIndex(a=>a[0]===q.au);}else if(!BBAU2)bbpAulas();
    extra=`<div class="bbqx"><span>${ic("history")} ${hist}</span>${ritmo?`<span>${ic("timer")} ${ritmo}</span>`:""}
      ${aula?`<button class="btn sm ghost" data-a="go" data-v="${gv({v:"bbAula",n:aula[0]})}">${ic("book-open")} Estudar a aula: ${esc(String(aula[1]).slice(0,40))}</button>`:""}
      ${ax>=0?`<button class="btn sm ghost" data-a="go" data-v="${gv({v:"bbAulaX",d:q.ar,i:ax})}">${ic("book-open")} Teoria: ${esc(BBAU2[q.ar][ax][1].slice(0,40))}</button>`:""}
      <button class="btn sm ghost" data-a="bbpSemelhantes" data-id="${id}">${ic("layers")} Questões parecidas</button></div>`;}
  const relogio=S.modo!=="prova"&&S.resp[id]==null?`<span class="bbqt" id="bbqT" data-t0="${S.t0[id]}">0:00</span>`:"";
  let o=h;if(extra)o=o.replace('<div class="bbexp">',extra+'<div class="bbexp">');
  if(relogio){o=o.replace(/(<div class="bbalts)/,relogio+"$1");after(bbpTick);}
  return o;};
function bbpTick(){clearInterval(bbpTick._i);bbpTick._i=setInterval(()=>{const el=$("bbqT");if(!el){clearInterval(bbpTick._i);return;}const s=Math.round((Date.now()-(+el.dataset.t0))/1000);el.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;if(s>180)el.classList.add("lento");},1000);}
ACT.bbpSemelhantes=el=>{const q=BBD.by[el.dataset.id];if(!q)return;const tk=t=>new Set(normTxt(t).split(/\W+/).filter(w=>w.length>4));const A=tk(q.e);
  const R=BBD.L.filter(x=>x.ar===q.ar&&x.id!==q.id).map(x=>{const B=tk(x.e);let n=0;A.forEach(w=>{if(B.has(w))n++;});return[x.id,n/(A.size+B.size-n||1)];}).filter(x=>x[1]>.12).sort((a,b)=>b[1]-a[1]).slice(0,10).map(x=>x[0]);
  if(!R.length)return toast("search","Nenhuma parecida","Essa questão é única no banco.");bbIniciar({nome:"Questões parecidas",L:R});};

(()=>{const st=document.createElement("style");st.textContent=`
.bbp{padding:14px 16px}.bbp-h{display:flex;align-items:center;gap:10px}.bbp-h b{display:flex;gap:6px;align-items:center}.bbp-h .tiny{display:block}
.bbp-bar{display:flex;gap:3px;height:10px;margin:12px 0 8px;border-radius:99px;overflow:hidden}.bbp-bar i{display:block;min-width:6px}
.bbp-leg{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:.78rem;color:var(--soft)}.bbp-leg span{display:flex;align-items:center;gap:5px}.bbp-leg i{width:8px;height:8px;border-radius:50%;display:inline-block}
.bbp-n{display:flex;align-items:center;gap:10px;margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}.bbp-n>div{flex:1;display:flex;flex-direction:column}.bbp-n b{font-size:1.5rem;font-family:var(--disp)}.bbp-n b small{font-size:.8rem;color:var(--faint)}
.bbp-perda{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--line)}.bbp-perda b{color:var(--notx);font-variant-numeric:tabular-nums}
.bbbusca input[type=search]{width:100%;font-size:1rem}.bbbf{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.bbbf select{width:100%;appearance:none;-webkit-appearance:none;background:var(--sf2) url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%2712%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23888%27 stroke-width=%273%27%3E%3Cpath d=%27m6 9 6 6 6-6%27/%3E%3C/svg%3E") no-repeat right 10px center;border:1px solid var(--line);border-radius:12px;padding:10px 28px 10px 12px;color:var(--ink);font:inherit;font-size:.88rem}
.bbbusca input[type=search]{border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--sf2);color:var(--ink)}
@media (min-width:760px){.bbbf{grid-template-columns:repeat(4,1fr)}}
.bbbi{display:flex;gap:10px;width:100%;text-align:left;background:var(--sf);border:1px solid var(--line);border-radius:14px;padding:10px 12px;margin-top:8px;color:var(--ink)}.bbbi .tiny{display:block}.bbbe{display:block;font-size:.9rem;line-height:1.4;margin-top:2px}.bbbd{width:4px;border-radius:4px;flex:none}
.bbqx{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;margin:10px 0 2px;font-size:.82rem;color:var(--soft)}.bbqx span{display:flex;align-items:center;gap:5px}.bbqx .btn{flex:1 1 200px}
.bbqt{display:inline-block;margin:8px 0 0;font-variant-numeric:tabular-nums;font-size:.8rem;color:var(--soft);background:var(--sf2);padding:3px 10px;border-radius:99px}.bbqt.lento{color:var(--waittx);background:var(--waitbg)}`;document.head.appendChild(st);})();

/* ---------- Teoria de todas as matérias (bb-aulas2.js) ---------- */
let BBAU2=null,BBAU2P=null;
function BB_AULAS2(o){BBAU2=o;}
function bbpAulas(){if(BBAU2)return Promise.resolve(BBAU2);if(!BBAU2P)BBAU2P=loadScript("js/dados/bb-aulas2.js").then(()=>BBAU2).catch(()=>{BBAU2P=null;});return BBAU2P;}
const bbpAk=(ar,i)=>ar+":"+i;
const _vbbDisc=VIEWS.bbDisc;
VIEWS.bbDisc=function(){const h=_vbbDisc.apply(this,arguments);const ar=VIEW.d;if(!BBD||ar==="cb")return h;
  if(!BBAU2){bbpAulas().then(()=>{if(VIEW.v==="bbDisc")rr();});return h;}
  const A=BBAU2[ar]||[];if(!A.length)return h;const s=bbEst();s.au2=s.au2||{};
  let l=`<div class="sec"><h2>Teoria</h2><span class="small muted">resumo da aula + questões do tema</span></div><div class="bbaulas">`;
  A.forEach((a,i)=>{const nq=BBD.L.filter(q=>q.ar===ar&&q.au===a[0]).length,lida=s.au2[bbpAk(ar,i)];
    l+=`<div class="bbaula"><button class="bbal" data-a="go" data-v="${gv({v:"bbAulaX",d:ar,i})}"><span class="bban ${lida?"ok":""}">${lida?ic("check"):String(i+1).padStart(2,"0")}</span><span class="grow"><b>${esc(a[1])}</b><span class="tiny muted">${esc(a[2].slice(0,90))}${a[2].length>90?"…":""}</span></span>${ic("chevron-right")}</button>
      <button class="bbat" data-a="bbpTreinaX" data-d="${ar}" data-i="${i}" aria-label="Treinar">${ic("play")}</button></div>`;});
  l+=`</div>`;
  return h.replace(/<div class="note" style="margin-top:16px">[\s\S]*?<\/div>(?=<\/div>$)/,l);};
VIEWS.bbAulaX=()=>{if(!BBD||!BBAU2){Promise.all([bbCarregar(),bbpAulas()]).then(()=>{if(VIEW.v==="bbAulaX")rr();});return `<div class="app">${topbar("Teoria","bb")}<div class="card small muted">Carregando…</div></div>`;}
  const ar=VIEW.d,A=BBAU2[ar]||[],i=+VIEW.i,a=A[i],d=bbD(ar);if(!a)return `<div class="app">${topbar("Teoria","bb")}</div>`;
  let h=topbar(d[1],"bb");
  h+=`<article class="bbart" style="--dc:${d[3]}"><span class="tiny muted">Aula ${i+1} de ${A.length}</span><h1>${esc(a[1])}</h1><p class="bblead">${esc(a[2])}</p>`;
  a[3].forEach(([t,L])=>{h+=`<h2>${esc(t)}</h2><ul>${L.map(x=>`<li>${bbFmt(x)}</li>`).join("")}</ul>`;});
  if(a[4]&&a[4].length)h+=`<div class="bbpega"><b>${ic("triangle-alert")} Pegadinhas da banca</b><ul>${a[4].map(x=>`<li>${bbFmt(x)}</li>`).join("")}</ul></div>`;
  if(a[5]&&a[5].length)h+=`<div class="bbmem"><b>${ic("brain-circuit")} Para memorizar</b><ul>${a[5].map(x=>`<li>${bbFmt(x)}</li>`).join("")}</ul></div>`;
  h+=`</article><div class="btns h" style="margin-top:14px"><button class="btn" data-a="bbpTreinaX" data-d="${ar}" data-i="${i}" data-lida="1">${ic("play")} Li — treinar questões do tema</button></div>`;
  const p=A[i+1];if(p)h+=`<button class="bbprox" data-a="go" data-v="${gv({v:"bbAulaX",d:ar,i:i+1})}"><span class="tiny muted">Próxima aula</span><b>${esc(p[1])}</b>${ic("chevron-right")}</button>`;
  return `<div class="app">${h}</div>`;};
ACT.bbpTreinaX=el=>{const ar=el.dataset.d,i=+el.dataset.i,a=(BBAU2[ar]||[])[i];if(!a)return;const s=bbEst();
  if(el.dataset.lida){s.au2=s.au2||{};s.au2[bbpAk(ar,i)]=Date.now();save(s);}
  let pool=BBD.L.filter(q=>q.ar===ar&&q.au===a[0]);
  /* aula sem número próprio nas questões: busca pelas palavras do título */
  const ws=normTxt(a[1]).split(/\W+/).filter(w=>w.length>4);
  if(pool.length<5||A2mesmoN(ar,a[0])>1){const P2=BBD.L.filter(q=>q.ar===ar).map(q=>{if(!q._n)q._n=normTxt(q.e+" "+(q.a||[]).join(" "));return[q,ws.filter(w=>q._n.includes(w)).length];}).filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]).map(x=>x[0]);
    if(P2.length>=5)pool=P2.slice(0,60);}
  if(!pool.length)pool=BBD.L.filter(q=>q.ar===ar);
  bbIniciar({nome:a[1],L:bbEscolhe(s,pool,15)});};
function A2mesmoN(ar,n){return (BBAU2[ar]||[]).filter(a=>a[0]===n).length;}

/* ---------- Revisão relâmpago: cartões de "memorize" e "pegadinhas" de todas as aulas ---------- */
let BBF=null;
VIEWS.bbFlash=()=>{if(!BBD||!BBAU2){Promise.all([bbCarregar(),bbpAulas()]).then(()=>{if(VIEW.v==="bbFlash")rr();});return `<div class="app">${topbar("Revisão relâmpago","bb")}<div class="card small muted">Carregando…</div></div>`;}
  if(!BBF){const C=[];const add=(ar,a,tipo,t)=>C.push({ar,tit:a[1],tipo,t});
    (typeof BBAU!=="undefined"?BBAU:[]).forEach(a=>{(a[5]||[]).forEach(t=>add("cb",a,"m",t));(a[4]||[]).forEach(t=>add("cb",a,"p",t));});
    Object.keys(BBAU2).forEach(ar=>BBAU2[ar].forEach(a=>{(a[5]||[]).forEach(t=>add(ar,a,"m",t));(a[4]||[]).forEach(t=>add(ar,a,"p",t));}));
    const f=VIEW.d||"";BBF={L:bbEmbaralha(C.filter(c=>!f||c.ar===f)).slice(0,25),i:0,ok:0};}
  const c=BBF.L[BBF.i];let h=topbar("Revisão relâmpago","bb");
  if(!c){h+=`<div class="card" style="text-align:center"><h2>${ic("trophy")} Fim da rodada</h2><p>${BBF.ok} de ${BBF.L.length} você já sabia.</p><button class="btn full" data-a="bbpFlashDeNovo">${ic("rotate-ccw")} Outra rodada</button></div>`;return `<div class="app">${h}</div>`;}
  const d=bbD(c.ar);
  h+=`<div class="bbfl-top"><span class="chip" style="background:${d[3]}22;color:${d[3]}">${esc(d[1])}</span><span class="tiny muted">${BBF.i+1}/${BBF.L.length}</span></div>
   <div class="bbfl ${c.tipo==="p"?"p":""}"><span class="tiny muted">${c.tipo==="p"?"Pegadinha":"Memorize"} · ${esc(c.tit)}</span><p>${bbFmt(c.t)}</p></div>
   <div class="btns h"><button class="btn ghost full" data-a="bbpFlash" data-v="0">${ic("rotate-ccw")} Rever depois</button><button class="btn full" data-a="bbpFlash" data-v="1">${ic("check")} Já sabia</button></div>`;
  return `<div class="app">${h}</div>`;};
ACT.bbpFlash=el=>{if(el.dataset.v==="1")BBF.ok++;else BBF.L.push(BBF.L[BBF.i]);if(BBF.L.length>60)BBF.L.length=60;BBF.i++;rr();};
ACT.bbpFlashDeNovo=()=>{BBF=null;rr();};
const _vbbF=VIEWS.bb;
VIEWS.bb=function(){const h=_vbbF.apply(this,arguments);if(!BBD)return h;
  return h.replace('<div class="bbmodos">',`<div class="bbmodos"><button class="bbmodo" data-a="bbpFlashIr"><span>${ic("layers")}</span><b>Revisão relâmpago</b><small>cartões de regras e pegadinhas</small></button>`);};
ACT.bbpFlashIr=()=>{BBF=null;go({v:"bbFlash"});};
(()=>{const st=document.createElement("style");st.textContent=`
.bbfl-top{display:flex;justify-content:space-between;align-items:center;margin:4px 0 10px}
.bbfl{background:var(--sf);border:1px solid var(--line);border-left:6px solid var(--ok);border-radius:20px;padding:22px 20px;min-height:200px;display:flex;flex-direction:column;justify-content:center;box-shadow:var(--shadow);margin-bottom:12px}
.bbfl.p{border-left-color:var(--wait)}.bbfl p{font-size:1.12rem;line-height:1.55;margin:10px 0 0;text-align:justify}`;document.head.appendChild(st);})();
