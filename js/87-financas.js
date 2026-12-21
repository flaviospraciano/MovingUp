/* Moving Up · Finanças (v93) — o banco é a única fonte.
   · Gastos e entradas vêm só das transações do Open Finance (docs c:"bk"). Não há lançamento manual.
   · Movimentos internos (entre suas contas, caixinhas, reservas, fatura, investimento) não contam.
   · O app só LÊ. Quem cria, junta e espelha é o robô (automacao/openfinance.mjs), com ids fixos: nada duplica.
   · Você pode trocar a categoria ou dizer "isso é movimento interno / não é" — o robô respeita a sua escolha. */
const finAbrev=["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
const FIN_COR={"Alimentação":"#F59E0B","Mercado":"#84CC16","Transporte":"#38BDF8","Contas":"#A78BFA","Moradia":"#F472B6","Saúde":"#34D399","Educação":"#60A5FA","Assinaturas":"#E879F9","Lazer":"#FB923C","Vestuário":"#F87171","Esportes":"#22D3EE","Cuidados pessoais":"#FDA4AF","Doações":"#FCD34D","Compras":"#C084FC","Pix para pessoas":"#2DD4BF","Transferências":"#94A3B8","Outros":"#94A3B8"};
const FIN_CATS=Object.keys(FIN_COR).filter(c=>c!=="Transferências");
const finCor=c=>FIN_COR[c]||"#94A3B8";
const finYM=(ym,k)=>{const d=new Date(+ym.slice(0,4),+ym.slice(5,7)-1+k,1);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");};
const finConta=s=>String(s||"").replace(/ - Institui.*?(?=( ·|$))/,"").replace(/Nu Pagamentos S\.A\./,"Nubank").replace(/^platinum/i,"Nubank").replace(/\(Conta Pr[ée]-paga\)/i,"conta").trim()||"Banco";
/* movimento válido = não interno (a escolha do usuário vale mais que a regra) */
const finInterno=b=>b&&b.c==="exp"?finExpInt(b):b.userInt!==undefined?!!b.userInt:!!b.interno;
const finBk=()=>all("bk").filter(b=>b.d&&!finInterno(b));
/* LISTA ÚNICA DE GASTOS: os mesmos "exp" do banco que a planilha usa (cartão parcelado = valor cheio na data da compra) */
const finExpInt=e=>(e.bks||[e.bk]).filter(Boolean).some(id=>{const b=getD(id);return b&&finInterno(b);});
const finGastos=()=>all("exp").filter(e=>(e.bk||String(e.id).startsWith("exp_bk"))&&e.d&&!finExpInt(e)).map(e=>Object.assign(e,{tipo:"saida"}));
const finSai=(ym,ate)=>finGastos().filter(e=>e.d.startsWith(ym)&&(!ate||e.d<=ate));
const finEnt=(ym,ate)=>finBk().filter(b=>b.tipo==="entrada"&&b.d.startsWith(ym)&&(!ate||b.d<=ate));
const somaV=L=>L.reduce((a,b)=>a+(+b.v||0),0);

/* ---------- sem lançamento manual de gasto ---------- */
if(typeof save==="function"){const _saveFin=save;save=function(doc){
  if(doc&&doc.c==="exp"&&!doc.bk&&!String(doc.id||"").startsWith("exp_bk")&&ofLigado()){
    if(typeof toast==="function")toast("landmark","Gastos agora vêm só do banco","Pague no cartão, Pix ou débito: chega sozinho em até um dia.");return doc;}
  return _saveFin.apply(this,arguments);};}
function ofLigado(){const c=getD("pluggy");return !!(c&&c.on);}

/* ---------- dados ---------- */
function finDados(){const t=TODAY(),ym=t.slice(0,7),y=ym.slice(0,4),dia=+t.slice(8,10),ult=new Date(+y,+ym.slice(5,7),0).getDate();
  const S=finSai(ym,t),E=finEnt(ym,t),gasto=somaV(S),ent=somaV(E);
  /* faturas que vencem este mês (mesmo número do "A pagar") */
  const futMes=[];let aCair=0;try{if(typeof finCartoes==="function")aCair=finCartoes().reduce((a,c)=>a+(c.proxVence&&c.proxVence.slice(0,7)===ym?c.falta:0),0);}catch(e){}
  const pm=finYM(ym,-1),pmG=somaV(finSai(pm)),pmAte=somaV(finSai(pm).filter(b=>+b.d.slice(8,10)<=dia));
  const cats={};S.forEach(b=>{const c=b.catUser||b.cat||"Outros";cats[c]=(cats[c]||0)+(+b.v||0);});
  const fonte={};S.forEach(b=>{const k=finConta(b.conta)+(/cart/i.test(b.conta||"")&&!/cart/i.test(finConta(b.conta))?" · cartão":"");fonte[k]=(fonte[k]||0)+(+b.v||0);});
  const meses=[...Array(12)].map((_,i)=>{const k=y+"-"+String(i+1).padStart(2,"0");return{k,g:somaV(finSai(k,k<ym?null:t)),e:somaV(finEnt(k,k<ym?null:t)),fut:k>ym,pr:0};});
  const catAno={};finBk().filter(b=>b.tipo==="saida"&&b.d.startsWith(y)&&b.d<=t).forEach(b=>{const c=b.catUser||b.cat||"Outros";catAno[c]=(catAno[c]||0)+(+b.v||0);});
  /* compromissos: parcelas do cartão que já estão marcadas para os próximos meses */
  const parcelas=[...Array(6)].map((_,i)=>{const k=finYM(ym,i+1);return{k,v:somaV(finSai(k))};});
  const abertas=all("conta").filter(c=>c.status!=="paga"&&!c.bk&&!c.fin);
  const pagar=abertas.filter(c=>c.tipo==="pagar").sort((a,b)=>(a.venc||"9").localeCompare(b.venc||"9"));
  const receber=abertas.filter(c=>c.tipo==="receber").sort((a,b)=>(a.venc||"9").localeCompare(b.venc||"9"));
  const lim=typeof finLimite==="function"?finLimite(ym):typeof limiteMes==="function"?limiteMes(ym):+(cfg().orc||0);
  const ritmo=dia>=3?gasto/dia*ult:null;
  const of=getD("pluggy")||{};const L=all("bk").filter(b=>b.d&&b.d.startsWith(ym)).sort((a,b)=>b.d.localeCompare(a.d)||(b.v-a.v));
  return{t,ym,y,dia,ult,S,E,gasto,ent,aCair,futMes,pmG,pmAte,cats,fonte,meses,catAno,parcelas,pagar,receber,lim,ritmo,of,L};}

/* ---------- gráficos ---------- */
/* gasto acumulado dia a dia: eixo com valores em R$, dias marcados, pontos nos dias com gasto e linha do mês passado */
function finGrafMes(F){const W=640,H=170,L=56,B=22,n=F.ult,hoje=F.dia;const por=Array(n).fill(0);F.S.forEach(b=>{const d=+b.d.slice(8,10);if(d>=1&&d<=n)por[d-1]+=+b.v||0;});
  let acc=0;const P=por.slice(0,hoje).map(v=>acc+=v);const ref=F.lim||F.pmG||0;const max=Math.max(acc,ref,1)*1.1;
  const x=d=>L+(d-1)/(n-1)*(W-L-8),y=v=>H-B-v/max*(H-B-10);
  const passo=max>4000?1000:max>1500?500:max>600?200:100;const linhas=[];for(let v=0;v<=max;v+=passo)linhas.push(v);
  const path=P.map((v,i)=>(i?"L":"M")+x(i+1).toFixed(1)+" "+y(v).toFixed(1)).join(" ");
  const ticks=[1,8,15,22,n];
  return `<svg class="fin-svg fin-gm" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gasto acumulado: ${money(acc)} até o dia ${hoje}">
    ${linhas.map(v=>`<line x1="${L}" x2="${W-8}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="g"/><text x="${L-8}" y="${(y(v)+4).toFixed(1)}" class="ax">${v>=1000?(v/1000).toLocaleString("pt-BR")+" mil":v}</text>`).join("")}
    ${ticks.map(d=>`<text x="${x(d).toFixed(1)}" y="${H-4}" class="lb">${d}</text>`).join("")}
    ${ref?`<line x1="${x(1)}" y1="${y(ref).toFixed(1)}" x2="${x(n)}" y2="${y(ref).toFixed(1)}" class="ref"/><text x="${W-10}" y="${(y(ref)-6).toFixed(1)}" class="rt">${F.lim?"limite":"mês passado"} ${money(ref)}</text>`:""}
    ${P.length?`<path d="${path} L${x(P.length).toFixed(1)} ${H-B} L${x(1)} ${H-B}Z" class="area"/><path d="${path}" class="ln"/>`:""}
    ${P.map((v,i)=>por[i]?`<circle cx="${x(i+1).toFixed(1)}" cy="${y(v).toFixed(1)}" r="3.5" class="pt"><title>dia ${i+1}: ${money(por[i])} · acumulado ${money(v)}</title></circle>`:"").join("")}
    ${P.length?`<text x="${Math.min(x(P.length)+8,W-90).toFixed(1)}" y="${(y(acc)-10).toFixed(1)}" class="now">${money(acc)}</text>`:""}
  </svg><div class="cmd-s">Passe o mouse nos pontos para ver o gasto de cada dia.</div>`;}
function finBarrasAno(M,ym){const W=640,H=150,n=12,bw=W/n,max=Math.max(1,...M.map(m=>Math.max(m.g+m.pr,m.e)));const y=v=>H-v/max*H;
  return `<svg class="fin-svg" viewBox="0 -18 ${W} ${H+40}" role="img" aria-label="Gastos e entradas por mês">
   ${(()=>{const st=max>16000?5000:max>8000?2000:max>4000?1000:500;const o=[];for(let v=st;v<=max;v+=st)o.push(v);return o.map(v=>`<line x1="0" x2="${W}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="g"/><text x="2" y="${(y(v)-3).toFixed(1)}" class="ax">${(v/1000).toLocaleString("pt-BR")} mil</text>`).join("");})()}
   ${M.map((m,i)=>{const x=i*bw,cur=m.k===ym,tot=m.g+m.pr;return `<g class="${cur?"cur":""}${m.fut?" fut":""}">
     ${m.e?`<rect x="${(x+bw*.52).toFixed(1)}" y="${y(m.e).toFixed(1)}" width="${(bw*.3).toFixed(1)}" height="${(H-y(m.e)).toFixed(1)}" rx="3" class="be"><title>${finAbrev[i]}: entrou ${money(m.e)}</title></rect>`:""}
     ${m.pr?`<rect x="${(x+bw*.18).toFixed(1)}" y="${y(tot).toFixed(1)}" width="${(bw*.34).toFixed(1)}" height="${(y(m.g)-y(tot)).toFixed(1)}" rx="3" class="bp"><title>${finAbrev[i]}: ${money(m.pr)} já marcados (parcelas)</title></rect>`:""}
     ${m.g?`<rect x="${(x+bw*.18).toFixed(1)}" y="${y(m.g).toFixed(1)}" width="${(bw*.34).toFixed(1)}" height="${(H-y(m.g)).toFixed(1)}" rx="3" class="bg"><title>${finAbrev[i]}: gastou ${money(m.g)}</title></rect>`:""}
     ${tot?`<text x="${(x+bw*.35).toFixed(1)}" y="${(y(tot)-5).toFixed(1)}" class="vl">${tot>=1000?(tot/1000).toFixed(1).replace(".",",")+"k":Math.round(tot)}</text>`:""}
     <text x="${(x+bw/2).toFixed(1)}" y="${H+16}" class="lb">${finAbrev[i]}</text></g>`;}).join("")}
  </svg>`;}
function finDonut(obj,tot){const L=Object.entries(obj).sort((a,b)=>b[1]-a[1]).slice(0,6);if(!tot)return"";const R=46,C=2*Math.PI*R;let off=0;
  const cores=["#7CFFB2","#38BDF8","#A78BFA","#F59E0B","#F472B6","#94A3B8"];
  return `<div class="fin-donut"><svg viewBox="0 0 120 120" role="img" aria-label="De onde saiu o dinheiro">${L.map(([k,v],i)=>{const l=v/tot*C;const s=`<circle cx="60" cy="60" r="${R}" fill="none" stroke="${cores[i]}" stroke-width="16" stroke-dasharray="${l.toFixed(2)} ${(C-l).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 60 60)"><title>${esc(k)}: ${money(v)}</title></circle>`;off+=l;return s;}).join("")}</svg>
   <div class="fin-leg">${L.map(([k,v],i)=>`<div><i style="background:${cores[i]}"></i><span>${esc(k)}</span><b>${money(v)}</b></div>`).join("")}</div></div>`;}
function finKpi(lab,val,sub,cls,ver){if(ver){const on=VIEW.finVer===ver;return `<button class="fin-k fin-kc${on?" on":""}" data-a="finVer" data-v="${ver}" aria-expanded="${on}"><div class="fin-kl">${lab}<span class="fin-ver">${on?"fechar":"ver lista"} ${ic(on?"chevron-up":"chevron-down")}</span></div><div class="fin-kv ${cls||""}">${val}</div><div class="cmd-s">${sub}</div></button>`;}
  return `<div class="fin-k"><div class="fin-kl">${lab}</div><div class="fin-kv ${cls||""}">${val}</div><div class="cmd-s">${sub}</div></div>`;}
const finLista=(L,tipo)=>L.length?L.slice(0,6).map(c=>{const venc=c.venc||"";const atras=venc&&venc<TODAY();
  return `<button class="cmd-cta" data-a="go" data-v='${gv({v:"contas"}).replace(/'/g,"&#39;")}'><span class="grow">${esc(c.desc||c.quem||"Conta")}<small class="${atras&&tipo==="pagar"?"dn":""}">${!venc?"sem data":atras?(tipo==="pagar"?"vencida":"atrasado")+" · "+fdate(venc).slice(0,5):venc===TODAY()?"hoje":fdate(venc).slice(0,5)}</small></span><b class="cmd-n ${tipo==="receber"?"up":""}">${money(+c.valor||0)}</b></button>`;}).join("")+(L.length>6?`<div class="cmd-s">+ ${L.length-6} mais</div>`:""):`<div class="cmd-s">Nada em aberto.</div>`;
/* uma linha de transação: categoria editável e "interno / não é interno" */
function finLinha(b){const int=finInterno(b);const fut=b.d>TODAY();const cat=b.c==="exp"?(b.cat||"Outros"):(b.catUser||b.cat||"Outros");
  return `<div class="fin-tx${int?" int":""}${fut?" fut":""}"><span class="fin-td">${fdate(b.d).slice(0,5)}</span>
   <span class="fin-tn"><b>${esc(finNome(b))}</b><small>${b.nomeUser||b.nome?esc(finBanco(b).slice(0,34))+" · ":""}${esc(finConta(b.conta))}${fut?" · ainda vai cair":""}${int?" · movimento interno":""}</small></span>
   ${b.tipo==="saida"&&!int?`<select class="fin-sel" data-fincat="${esc(b.id)}" aria-label="Categoria">${FIN_CATS.map(c=>`<option${c===cat?" selected":""}>${c}</option>`).join("")}</select>`:`<span class="fin-tag">${int?"interno":"entrada"}</span>`}
   <b class="cmd-n ${int?"":b.tipo==="saida"?"":"up"}">${b.tipo==="saida"?"−":"+"}${money(b.v)}</b>
   <button class="lk small" data-a="finRen" data-v="${esc(b.id)}" title="Renomear" aria-label="Renomear">${ic("pencil")}</button>
   <button class="lk small" data-a="finInt" data-v="${esc(b.id)}" title="${int?"Contar de novo como gasto/entrada":"Não é gasto nem entrada: é dinheiro meu indo de um lugar para outro"}">${int?"contar":"é interno"}</button></div>`;}

/* nome que você deu (vale em todo o app); o nome do banco fica embaixo, pequeno */
function finBkDe(b){if(b.c==="exp")return (b.bks||[b.bk]).filter(Boolean).map(getD).filter(Boolean);
  if(b.cartao&&(b.parcTot||0)>1){const k=x=>(x.conta||"")+"|"+(x.compraTs||x.compra||"")+"|"+x.parcTot;const L=all("bk").filter(x=>x.parcTot===b.parcTot&&k(x)===k(b));if(L.length)return L;}
  return [b];}
/* ================= Financeiro v112 · clareza máxima =================
   Cores com significado fixo:  verde = dinheiro entrando ou meta batida · vermelho = dívida, atraso, juros ·
   amarelo = atenção · azul e roxo = identidade do banco (Mercado Pago, Nubank) · o resto é neutro.
   Textos secundários com contraste AA; números maiores e mais fortes que os rótulos. */
const FX2_CSS=`
.cmd-fin,.fxsheet{--fx-t1:var(--ink);--fx-t2:var(--soft);--fx-t3:#A3AABF;--fx-pos:var(--ok);--fx-neg:var(--no);--fx-att:var(--wait);--fx-neu:#C9CEDB;--fx-track:rgba(255,255,255,.09);--fx-card2:rgba(255,255,255,.025)}
.cmd-fin .fin .cmd-mh{font-size:1rem;font-weight:700;letter-spacing:-.005em;text-transform:none;color:var(--fx-t1);gap:8px}
.cmd-fin .fin .cmd-mh svg{width:18px;height:18px;color:var(--fx-t2)}
.cmd-fin .fin .cmd-s{color:var(--fx-t2);font-size:.86rem;font-weight:500;white-space:normal}
.cmd-fin .fin .fin-kl{text-transform:none;letter-spacing:0;font-size:.88rem;font-weight:600;opacity:1;color:var(--fx-t2)}
.cmd-fin .fin .fin-kv{font-weight:800;font-size:1.75rem;color:var(--fx-t1)}
.cmd-fin .fin .fin-kv.up{color:var(--fx-pos)}.cmd-fin .fin .fin-kv.dn{color:var(--fx-t1)}
.cmd-fin .fin .lk{color:var(--fx-t1);text-decoration:underline;text-decoration-color:rgba(232,234,242,.4);text-underline-offset:3px;font-weight:650}
.cmd-fin .fin .lk:hover{text-decoration-color:currentColor}
.cmd-fin .fin .fin-tx .lk{text-decoration:none;color:var(--fx-t2)}
.cmd-fin .fin .fin-td{opacity:1;color:var(--fx-t2)}
.cmd-fin .fin .fin-tn b{font-size:.92rem}.cmd-fin .fin .fin-tn small{opacity:1;color:var(--fx-t2);font-size:.82rem}
.cmd-fin .fin .fin-tx .cmd-n{font-size:.95rem;font-weight:800}.cmd-fin .fin .fin-tx .cmd-n.dn{color:var(--fx-t1)!important}
.cmd-fin .fin .up{color:var(--fx-pos)}
.cmd-fin .fin .dn{color:var(--fx-t1)!important}.cmd-fin .fin .fin-kv.dn{color:var(--waittx,#FFD58A)!important}
.cmd-fin .fin .fin-tabs button{font-size:.92rem;color:var(--fx-t2)}.cmd-fin .fin .fin-tabs button.on{color:var(--fx-t1)}
.cmd-fin .fin .fin-sync{color:var(--fx-t2);font-size:.84rem}
.cmd-fin .fin .fin-box{gap:10px;padding:16px 18px}
.cmd-fin .fin-svg .bg{fill:var(--fx-neu);opacity:.8}.cmd-fin .fin-svg .cur .bg{fill:var(--fx-t1);opacity:1}.cmd-fin .fin-svg .bp{fill:var(--fx-neu);opacity:.3}
.cmd-fin .fin-svg .lb{opacity:1;fill:var(--fx-t2);font-size:12px}.cmd-fin .fin-svg .cur .lb{fill:var(--fx-t1)}.cmd-fin .fin-svg .vl{opacity:1;fill:var(--fx-t1);font-size:11px}
.cmd-fin .fin-lg{opacity:1;color:var(--fx-t2);font-size:.84rem}.cmd-fin .fin-lg i.bg{background:var(--fx-neu)}.cmd-fin .fin-lg i.bp{background:var(--fx-neu);opacity:.35}
.cmd-fin .fin-cats{gap:12px;margin-top:6px}
.cmd-fin .fin-cat{grid-template-columns:minmax(96px,150px) minmax(0,1fr) auto;font-size:.95rem;gap:12px}
.cmd-fin .fin-cn{color:var(--fx-t1);font-weight:600}
.cmd-fin .fin-cb{height:12px;background:var(--fx-track)}.cmd-fin .fin-cb b{background:var(--fx-neu)}
.cmd-fin .fin-cat:first-child .fin-cb b{background:var(--fx-t1)}
.cmd-fin .fin-cv{font-weight:800;color:var(--fx-t1);font-size:.98rem}.cmd-fin .fin-cv small{opacity:1;color:var(--fx-t2);font-weight:600;font-size:.84rem;display:inline-block;min-width:34px;text-align:right}
.cmd-fin .fin-cats+.cmd-s{margin-top:4px}

/* topo */
.fh{display:flex;flex-direction:column;gap:18px;padding:22px 24px;border-radius:18px;background:var(--sf2);border:1px solid var(--line)}
.fh-top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}
.fh-pill{display:inline-flex;align-items:center;gap:8px;font-size:.88rem;font-weight:700;padding:6px 12px;border-radius:99px;background:var(--fx-track);color:var(--fx-t1)}
.fh-pill i{width:9px;height:9px;border-radius:50%;background:var(--fx-t2)}
.fh-pill.ok i{background:var(--fx-pos)}
.fh-pill.att{background:rgba(245,178,61,.16);color:var(--waittx,#FFD58A)}.fh-pill.att i{background:var(--fx-att)}
.fh-f{font-size:1.5rem;line-height:1.35;font-weight:500;color:var(--fx-t1);margin:12px 0 0;max-width:40ch;letter-spacing:-.01em}
.fh-f b{font-weight:800}
.fh-ed{border:1px solid var(--line);background:transparent;color:var(--fx-t1);font:650 .88rem/1 inherit;padding:9px 13px;border-radius:10px;cursor:pointer}
.fh-ed:hover{background:var(--fx-track)}
.fh-bar{display:flex;flex-direction:column;gap:10px}
.fh-tr{position:relative;height:18px;border-radius:99px;background:var(--fx-track)}
.fh-tr i{position:absolute;top:0;bottom:0}
.fh-tr i.g{left:0;background:var(--fx-t1);border-radius:99px}
.fh-tr i.p{background:repeating-linear-gradient(-45deg,rgba(232,234,242,.42) 0 6px,transparent 6px 12px);border-radius:0 99px 99px 0}
.fh-tr i.p.att{background:repeating-linear-gradient(-45deg,rgba(245,178,61,.75) 0 6px,transparent 6px 12px)}
.fh-tr s{position:absolute;top:-7px;bottom:-7px;width:4px;margin-left:-2px;background:var(--fx-att);border-radius:2px}
.fh-lg{display:flex;flex-wrap:wrap;gap:8px 26px;font-size:.94rem;color:var(--fx-t2)}
.fh-lg b{color:var(--fx-t1);font-weight:800}
.fh-lg i{display:inline-block;width:13px;height:13px;border-radius:4px;margin-right:8px;vertical-align:-2px}
.fh-lg i.g{background:var(--fx-t1)}
.fh-lg i.p{background:repeating-linear-gradient(-45deg,rgba(232,234,242,.6) 0 3px,transparent 3px 6px);box-shadow:inset 0 0 0 1px rgba(232,234,242,.5)}
.fh-lg i.p.att{background:repeating-linear-gradient(-45deg,var(--fx-att) 0 3px,transparent 3px 6px);box-shadow:inset 0 0 0 1px var(--fx-att)}
.fh-lg i.l{width:4px;height:15px;background:var(--fx-att);border-radius:2px}
.fh-k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.fh-c{display:flex;flex-direction:column;align-items:flex-start;gap:5px;padding:16px 18px;border-radius:14px;border:1px solid var(--line);background:var(--fx-card2);color:inherit;font:inherit;text-align:left;cursor:pointer;min-width:0;transition:border-color .15s,background .15s}
.fh-c:hover,.fh-c:focus-visible{border-color:rgba(232,234,242,.45);background:rgba(255,255,255,.05)}
.fh-c[aria-expanded="true"]{border-color:var(--fx-t1)}
.fh-l{font-size:.92rem;font-weight:650;color:var(--fx-t2)}
.fh-n{font-size:2rem;font-weight:800;letter-spacing:-.025em;line-height:1.08;color:var(--fx-t1);font-variant-numeric:tabular-nums;white-space:nowrap}
.fh-s{font-size:.86rem;color:var(--fx-t2);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fh-s.att{color:var(--waittx,#FFD58A);font-weight:700}
.fh-x{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;font-size:.92rem;color:var(--fx-t2)}
.fh-x b{color:var(--fx-pos);font-weight:800}
.fh-x .lk{font-size:.92rem}
@media(max-width:820px){.fh-k{grid-template-columns:1fr}.fh-f{font-size:1.2rem}.fh-n{font-size:1.7rem}}

/* gráfico do mês */
.fxg{width:100%;height:auto;display:block;overflow:visible;cursor:crosshair}
.fxg .fx-gl{stroke:var(--line);stroke-width:1}
.fxg .fx-ax{font-size:13px;fill:var(--fx-t2);text-anchor:end;font-weight:500}
.fxg .fx-xl{font-size:13px;fill:var(--fx-t2);text-anchor:middle;font-weight:500}
.fxg .fx-ar{fill:var(--fx-t1);opacity:.09}
.fxg .fx-ln{fill:none;stroke:var(--fx-t1);stroke-width:3;stroke-linejoin:round;stroke-linecap:round}
.fxg .fx-pt{fill:var(--sf2);stroke:var(--fx-t1);stroke-width:2.5}
.fxg .fx-lim{stroke:var(--fx-att);stroke-width:2;stroke-dasharray:8 6}
.fxg .fx-limt{font-size:13px;font-weight:800;fill:var(--fx-att);text-anchor:start}
.fxg .fx-ide{stroke:var(--fx-t3);stroke-width:1.5;stroke-dasharray:2 6;stroke-linecap:round}
.fxg .fx-prj{stroke:var(--fx-t2);stroke-width:3;stroke-dasharray:1 7;stroke-linecap:round}
.fxg .fx-prj.att{stroke:var(--fx-att)}
.fxg .fx-prjt{font-size:13px;font-weight:800;fill:var(--fx-t2);text-anchor:end}.fxg .fx-prjt.att{fill:var(--fx-att)}
.fxg .fx-now{stroke:var(--fx-t3);stroke-width:1;stroke-dasharray:3 4}
.fxg .fx-nowt{font-size:12px;font-weight:700;fill:var(--fx-t2);text-anchor:middle}
.fxg .fx-cv{font-size:17px;font-weight:800;fill:var(--fx-t1)}
.fxleg{display:flex;flex-wrap:wrap;gap:6px 20px;font-size:.86rem;color:var(--fx-t2)}
.fxleg i{display:inline-block;width:20px;height:0;border-top:3px solid var(--fx-t1);vertical-align:middle;margin-right:8px}
.fxleg i.p{border-top:3px dotted var(--fx-t2)}.fxleg i.p.att{border-top-color:var(--fx-att)}.fxleg i.l{border-top:2px dashed var(--fx-att)}.fxleg i.i{border-top:2px dotted var(--fx-t3)}

/* abas de baixo */
.cmd-fin .fin .fx-tabsbox{padding:4px 22px 22px}
.fx-subt{display:flex;gap:6px;border-bottom:1px solid var(--line);margin:0 0 20px;flex-wrap:wrap}
.fx-subt button{display:inline-flex;align-items:center;gap:9px;border:0;background:transparent;color:var(--fx-t2);font:700 1rem/1 inherit;padding:16px 14px 13px;cursor:pointer;border-bottom:3px solid transparent;margin-bottom:-1px}
.fx-subt button svg{width:19px;height:19px}.fx-subt button.on{color:var(--fx-t1);border-bottom-color:var(--fx-t1)}.fx-subt button:hover{color:var(--fx-t1)}
.fxsec{display:flex;flex-direction:column;gap:14px}
.fxsec+.fxsec{margin-top:26px;padding-top:22px;border-top:1px solid var(--line)}
.fxh{display:flex;align-items:center;justify-content:space-between;gap:10px 16px;flex-wrap:wrap}
.fxh h3{margin:0;font-size:1.12rem;font-weight:750;color:var(--fx-t1);letter-spacing:-.01em}
.fxh .fxh-s{font-size:.9rem;color:var(--fx-t2)}
.fx-empty{font-size:.95rem;color:var(--fx-t2);padding:6px 0}

/* cartões */
.fxcs{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}
.fxc{display:flex;flex-direction:column;gap:14px;padding:18px 20px;border-radius:16px;border:1px solid var(--line);background:var(--fx-card2);box-shadow:inset 0 3px 0 var(--bc)}
.fxc-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.fxc-h .fin-bank{font-size:.82rem;padding:4px 11px}
.fxc-cn{font-size:.9rem;color:var(--fx-t2);font-weight:600}
.fxc-st{margin-left:auto;font-size:.84rem;font-weight:700;padding:5px 11px;border-radius:99px;background:var(--fx-track);color:var(--fx-t1);white-space:nowrap}
.fxc-st.ok{background:rgba(124,255,178,.14);color:var(--oktx,#A8FFCC)}
.fxc-st.att{background:rgba(245,178,61,.16);color:var(--waittx,#FFD58A)}
.fxc-st.neg{background:rgba(255,107,122,.16);color:var(--notx,#FFB3BC)}
.fxc-m{display:flex;align-items:flex-end;justify-content:space-between;gap:14px}
.fxc-v{font-size:2.3rem;font-weight:800;letter-spacing:-.03em;line-height:1.02;color:var(--fx-t1);font-variant-numeric:tabular-nums;white-space:nowrap}
.fxc-v.ok{color:var(--fx-pos)}.fxc-v s{color:var(--fx-t2);text-decoration-thickness:2px}
.fxc-d{font-size:.95rem;color:var(--fx-t2);margin-top:8px}.fxc-d b{color:var(--fx-t1)}
.fxc-pay{flex:none;border:0;border-radius:11px;padding:12px 22px;font:750 1rem/1 inherit;cursor:pointer;background:var(--fx-t1);color:var(--bg)}
.fxc-pay:hover{filter:brightness(.9)}
.fxc-pay.sec{background:transparent;color:var(--fx-t1);border:1px solid var(--line)}
.fxc-pr{height:9px;border-radius:99px;background:var(--fx-track);overflow:hidden}.fxc-pr i{display:block;height:100%;background:var(--fx-t1);border-radius:99px}.fxc-pr i.ok{background:var(--fx-pos)}
.fxc-pt{font-size:.9rem;color:var(--fx-t2);margin-top:-6px}.fxc-pt b{color:var(--fx-t1)}
.fxc-al{display:flex;align-items:center;gap:9px;font-size:.9rem;font-weight:650;padding:10px 13px;border-radius:11px;background:rgba(255,107,122,.12);color:var(--notx,#FFB3BC)}
.fxc-al svg{width:17px;height:17px;flex:none}
.fxtot{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:4px 4px 0;font-size:.98rem;color:var(--fx-t2)}.fxtot b{font-size:1.35rem;color:var(--fx-t1);font-weight:800}
.fxbars{width:100%;height:auto;display:block}
.fxbars .fx-bl{font-size:14px;font-weight:800;fill:var(--fx-t1);text-anchor:middle}
.fxbars .fx-bl.z{fill:var(--fx-pos)}
.fxbars .fx-bm{font-size:13px;font-weight:600;fill:var(--fx-t2);text-anchor:middle}
.fxbars .fx-bm.on{fill:var(--fx-t1);font-weight:800}
.fxbars .fx-col{cursor:pointer;outline:none}
.fxbars .fx-hit{fill:transparent;rx:10}
.fxbars .fx-col.on .fx-hit{fill:rgba(255,255,255,.06)}
.fxbars .fx-col:hover .fx-hit{fill:rgba(255,255,255,.04)}
.fxbars .fx-col:focus-visible .fx-hit{stroke:var(--fx-t1);stroke-width:1.5}
.fxbars .fx-col:not(.on) .fx-sg{opacity:.5}
.fxst{font-size:.98rem;line-height:1.55;color:var(--fx-t2);margin:0}.fxst b{color:var(--fx-t1)}
.fxlg2{display:flex;gap:8px 20px;flex-wrap:wrap;font-size:.88rem;color:var(--fx-t2)}.fxlg2 i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:7px;vertical-align:-1px}
.fx-seg{display:inline-flex;gap:2px;padding:3px;border-radius:11px;background:var(--fx-track);flex-wrap:wrap}
.fx-seg button{display:inline-flex;align-items:center;gap:8px;border:0;background:transparent;color:var(--fx-t2);font:650 .9rem/1 inherit;padding:9px 13px;border-radius:9px;cursor:pointer}
.fx-seg button i{width:10px;height:10px;border-radius:50%}
.fx-seg button.on{background:var(--sf);color:var(--fx-t1);box-shadow:0 1px 0 var(--line)}
.fx-seg button:hover{color:var(--fx-t1)}
.fxl0{display:flex;flex-direction:column}
.fxr{display:grid;grid-template-columns:58px minmax(0,1fr) auto 38px;align-items:center;gap:12px;padding:12px 0;border-top:1px solid var(--line)}
.fxl0 .fxr:first-child{border-top:0}
.fxr-a{font-size:.88rem;color:var(--fx-t2);font-variant-numeric:tabular-nums;font-weight:650}
.fxr-a svg{width:19px;height:19px}
.fxr-n{min-width:0}.fxr-n b{display:block;font-size:.98rem;font-weight:650;color:var(--fx-t1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fxr-n small{display:block;font-size:.85rem;color:var(--fx-t2);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fxr-v{font-size:1.05rem;font-weight:800;color:var(--fx-t1);font-variant-numeric:tabular-nums;white-space:nowrap}
.fxr-v.pos{color:var(--fx-pos)}.fxr-v.neg{color:var(--notx,#FFB3BC)}
.fxr.cob .fxr-a{color:var(--notx,#FFB3BC)}.fxr.cob .fxr-n small{color:var(--notx,#FFB3BC)}
.fxr-ed{width:36px;height:36px;border-radius:10px;border:1px solid transparent;background:transparent;color:var(--fx-t2);display:grid;place-items:center;cursor:pointer}
.fxr-ed:hover,.fxr-ed:focus-visible{border-color:var(--line);color:var(--fx-t1);background:var(--fx-track)}.fxr-ed svg{width:17px;height:17px}
.fxmore{align-self:center;margin-top:6px;border:1px solid var(--line);background:transparent;color:var(--fx-t1);font:650 .92rem/1 inherit;padding:11px 18px;border-radius:11px;cursor:pointer;display:inline-flex;gap:7px;align-items:center}
.fxmore:hover{background:var(--fx-track)}.fxmore svg{width:17px;height:17px}
.fxlims{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}
.fxlm{display:flex;flex-direction:column;gap:10px;padding:16px 18px;border-radius:14px;border:1px solid var(--line)}
.fxlm-h{display:flex;align-items:center;justify-content:space-between;gap:10px}
.fxlm-v{font-size:1.4rem;font-weight:800;color:var(--fx-t1);font-variant-numeric:tabular-nums}.fxlm-v small{font-size:.9rem;font-weight:600;color:var(--fx-t2);margin-left:6px}
.fxlm-bar{height:10px;border-radius:99px;background:var(--fx-track);overflow:hidden}.fxlm-bar i{display:block;height:100%;background:var(--fx-neu);border-radius:99px}.fxlm-bar i.att{background:var(--fx-att)}
.fxlm-p{font-size:.9rem;font-weight:750;color:var(--fx-t2);white-space:nowrap}.fxlm-p.att{color:var(--waittx,#FFD58A)}
.fxlm-d{font-size:.92rem;line-height:1.5;color:var(--fx-t2)}.fxlm-d b{color:var(--fx-t1)}

/* contas */
.cts{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}
.ctk{padding:16px 18px;border-radius:14px;border:1px solid var(--line);background:var(--fx-card2);display:flex;flex-direction:column;gap:5px}
.ctk-l{font-size:.92rem;font-weight:650;color:var(--fx-t2)}.ctk-n{font-size:1.9rem;font-weight:800;letter-spacing:-.025em;color:var(--fx-t1);font-variant-numeric:tabular-nums;line-height:1.1}
.ctk-n.pos{color:var(--fx-pos)}.ctk-n.mut{color:var(--fx-t2)}.ctk-s{font-size:.86rem;color:var(--fx-t2)}
.ctw-h,.ctw{display:grid;grid-template-columns:160px minmax(0,1fr) minmax(0,1fr);align-items:center;gap:14px}
.ctw-h{font-size:.86rem;font-weight:700;color:var(--fx-t2);padding-bottom:4px}.ctw-h span:nth-child(2){text-align:right}
.ctw{padding:10px 0;border-top:1px solid var(--line)}
.ctw-l{font-size:.95rem;font-weight:750;color:var(--fx-t1)}.ctw-l small{display:block;font-size:.82rem;font-weight:500;color:var(--fx-t2);margin-top:2px}
.ctw-s,.ctw-e{display:flex;align-items:center;gap:9px;min-width:0}
.ctw-s{flex-direction:row-reverse}
.ctw-s i,.ctw-e i{display:block;height:16px;border-radius:5px;flex:none}
.ctw-s i{background:var(--fx-neu)}.ctw-e i{background:var(--fx-pos)}
.ctw-s em,.ctw-e em{font-style:normal;font-size:.95rem;font-weight:800;white-space:nowrap;color:var(--fx-t1)}.ctw-e em{color:var(--fx-pos)}
.ctw-s em.z,.ctw-e em.z{color:var(--fx-t3);font-weight:600}
.ctd{display:grid;grid-template-columns:100px minmax(0,1fr);gap:16px;padding:14px 0;border-top:1px solid var(--line)}
.ctl .ctd:first-child{border-top:0}
.ctd-dt b{display:block;font-size:1.1rem;font-weight:800;color:var(--fx-t1)}.ctd-dt small{font-size:.86rem;color:var(--fx-t2)}.ctd-dt small.att{color:var(--waittx,#FFD58A);font-weight:700}
.ctd-it{display:flex;flex-direction:column;gap:4px;min-width:0}
.ctr{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:center;gap:12px;padding:5px 0}
.ctr-n{min-width:0}.ctr-n b{display:block;font-size:.98rem;font-weight:650;color:var(--fx-t1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ctr-n small{display:block;font-size:.86rem;color:var(--fx-t2);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ctr-n small .att{color:var(--waittx,#FFD58A);font-weight:700}.ctr-n small .neg{color:var(--notx,#FFB3BC);font-weight:700}
.ctr-v{font-size:1.08rem;font-weight:800;color:var(--fx-t1);white-space:nowrap;font-variant-numeric:tabular-nums}.ctr-v.pos{color:var(--fx-pos)}.ctr-v.att{color:var(--waittx,#FFD58A)}.ctr-v.neg{color:var(--notx,#FFB3BC)}
.ctr-ac{border:1px solid var(--line);background:transparent;color:var(--fx-t1);font:700 .88rem/1 inherit;padding:9px 13px;border-radius:10px;cursor:pointer;white-space:nowrap}
.ctr-ac:hover{background:var(--fx-track)}
.ctr-ac.sp{visibility:hidden}
.ct-dot{width:11px;height:11px;border-radius:50%;background:var(--fx-t3);margin:0 4px}.ct-dot.i{background:var(--fx-pos)}.ct-dot.o{background:var(--fx-neu)}
.ct-inc{border:1px solid var(--line);border-radius:14px;padding:0 18px}
.ct-inc+.ct-inc{margin-top:12px}
.ct-inc summary{cursor:pointer;list-style:none;display:grid;grid-template-columns:1fr auto;align-items:center;gap:3px 12px;padding:15px 0}
.ct-inc summary::-webkit-details-marker{display:none}
.ct-inc summary span{font-weight:750;font-size:1rem;color:var(--fx-t1)}
.ct-inc summary span::before{content:"";display:inline-block;width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(-45deg);margin-right:12px;transition:transform .15s;vertical-align:2px}
.ct-inc[open] summary span::before{transform:rotate(45deg)}
.ct-inc summary b{font-size:1.1rem;color:var(--fx-t2);font-weight:800}
.ct-inc summary small{grid-column:1/-1;font-size:.88rem;color:var(--fx-t2)}
.ct-inc[open]{padding-bottom:12px}
.ct-inc .fin-pg{padding:10px 0}

/* investimentos */
.ivh{display:flex;align-items:flex-end;justify-content:space-between;gap:10px 20px;flex-wrap:wrap}
.ivh-l{font-size:.94rem;font-weight:650;color:var(--fx-t2)}.ivh-n{font-size:2.5rem;font-weight:800;letter-spacing:-.03em;color:var(--fx-t1);line-height:1.05;font-variant-numeric:tabular-nums;margin-top:4px}
.ivh-g{font-size:1rem;font-weight:800;color:var(--fx-pos)}.ivh-g small{display:block;font-size:.84rem;font-weight:600;color:var(--fx-t2);text-align:right}
.ivc-bar{display:flex;height:16px;border-radius:99px;overflow:hidden;gap:3px;background:var(--fx-track)}.ivc-bar i{display:block;height:100%}
.ivc-bar i.a{background:var(--fx-t1)}.ivc-bar i.b{background:var(--fx-neu);opacity:.5}
.ivc-lg{display:flex;flex-wrap:wrap;gap:6px 22px;font-size:.94rem;color:var(--fx-t2)}.ivc-lg b{color:var(--fx-t1);font-weight:800}.ivc-lg i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:8px;vertical-align:-1px}
.ivc-lg i.a{background:var(--fx-t1)}.ivc-lg i.b{background:var(--fx-neu);opacity:.5}
.ivst{font-size:1.02rem;line-height:1.55;color:var(--fx-t2);margin:0}.ivst b{color:var(--fx-t1)}.ivst .pos{color:var(--fx-pos);font-weight:800}
.ivg{width:100%;height:auto;display:block;overflow:visible}
.ivg .fx-gl{stroke:var(--line);stroke-width:1}
.ivg .fx-pl{fill:none;stroke:var(--fx-t1);stroke-width:3;stroke-linejoin:round;stroke-linecap:round}
.ivg .fx-jp{fill:none;stroke:var(--fx-pos);stroke-width:4;stroke-linecap:round}
.ivg .fx-pp{fill:var(--sf2);stroke:var(--fx-t1);stroke-width:2.5}.ivg .fx-pp.on{fill:var(--fx-t1)}
.ivg .fx-pv{font-size:13px;font-weight:800;fill:var(--fx-t1);text-anchor:middle}
.ivg .fx-pm{font-size:13px;fill:var(--fx-t2);text-anchor:middle;font-weight:600}.ivg .fx-pm.on{fill:var(--fx-t1);font-weight:800}
.ivr{display:grid;grid-template-columns:42px minmax(0,1fr) auto;gap:14px;align-items:center;padding:13px 0;border-top:1px solid var(--line)}
.ivl .ivr:first-child{border-top:0}
.ivr-ic{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:var(--fx-track);color:var(--fx-t1)}.ivr-ic svg{width:21px;height:21px}
.ivr-n{min-width:0}.ivr-n b{display:block;font-size:1rem;font-weight:700;color:var(--fx-t1)}.ivr-n small{display:block;font-size:.86rem;color:var(--fx-t2);margin-top:3px}
.ivr-n .lk{font-size:inherit}
.ivr-v{text-align:right}.ivr-v b{display:block;font-size:1.15rem;font-weight:800;color:var(--fx-t1);font-variant-numeric:tabular-nums}.ivr-v small{font-size:.86rem;font-weight:700;color:var(--fx-pos)}
.ivr.mut .ivr-v b{color:var(--fx-t2)}
.ivm{display:block;height:8px;border-radius:99px;background:var(--fx-track);overflow:hidden;margin:8px 0 5px;max-width:340px}.ivm i{display:block;height:100%;background:var(--fx-neu)}.ivm i.ok{background:var(--fx-pos)}
.ivnote{font-size:.86rem;color:var(--fx-t2)}

/* folha de pagar fatura */
.fxp{display:flex;flex-direction:column;gap:7px;margin:6px 0 18px}
.fxp-l{font-size:.92rem;font-weight:650;color:var(--soft)}
.fxp-v{font-size:2.6rem;font-weight:800;letter-spacing:-.03em;color:var(--ink);font-variant-numeric:tabular-nums;line-height:1.05}
.fxp-d{font-size:.98rem;color:var(--soft);line-height:1.45}.fxp-d b{color:var(--ink)}
.fxp-n{font-size:.88rem;color:var(--soft);margin:14px 0 0;line-height:1.45}
.fxsheet .btn:not(.ghost){background:var(--ink);color:var(--bg);border-color:transparent;box-shadow:none}.fxsheet .btn .i{width:17px;height:17px}
@media(max-width:700px){.ctw-h,.ctw{grid-template-columns:110px minmax(0,1fr) minmax(0,1fr)}.ctd{grid-template-columns:72px minmax(0,1fr)}.fxr{grid-template-columns:48px minmax(0,1fr) auto 36px}}
`;
(function(){try{if(document.getElementById("fx2css"))return;const st=document.createElement("style");st.id="fx2css";st.textContent=FX2_CSS;document.head.appendChild(st);}catch(e){}})();
/* ícones que faltavam no app (desenho Lucide) */
(function(){const X={"credit-card":'<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
  "piggy-bank":'<path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z"/><path d="M2 9v1c0 1.1.9 2 2 2h1"/><path d="M16 11h.01"/>',
  "trending-up":'<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  "copy":'<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  "external-link":'<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  "chart-line":'<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="m19 9-5 5-4-4-3 3"/>',
  "calendar-x":'<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m14 14-4 4"/><path d="m10 14 4 4"/>',
  "bar-chart-3":'<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  "pie-chart":'<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
  "banknote":'<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>'};
  try{for(const k in X)if(!ICONS[k])ICONS[k]=X[k];}catch(e){}})();

/* pequenos ajudantes */
const fxR=v=>money(v).replace(/,00$/,"");
const fxK=v=>{const a=Math.abs(v);return a>=10000?"R$ "+(v/1000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mil":fxR(Math.round(v));};
const fxDias=d=>{const n=Math.round((pd(d)-pd(TODAY()))/864e5);return n<0?`há ${-n} ${n===-1?"dia":"dias"}`:n===0?"hoje":n===1?"amanhã":`em ${n} dias`;};
const fxMesAno=iso=>finAbrev[+iso.slice(5,7)-1]+(iso.slice(0,4)!==TODAY().slice(0,4)?"/"+iso.slice(2,4):"");
const fxRe=()=>{if(typeof MUF!=="undefined")MUF.key="";rr();};
/* largura real do gráfico (para os textos ficarem sempre no mesmo tamanho na tela) */
function fxLarg(meia){let pw=0;try{const p=document.querySelector(".cmd-fin .fin");pw=p&&p.clientWidth||0;}catch(e){}if(!pw)pw=Math.max(700,(window.innerWidth||1300)-440);
  const dois=meia&&(window.innerWidth||0)>=1400;const w=dois?(pw-14)*1.25/2.25-36:pw-(meia?36:52);return Math.round(Math.min(1100,Math.max(460,w)));}

/* ---------- topo: status, frase, barra do mês e 3 números ---------- */
function finPrevisao(F){const fixo=b=>/moradia|contas|educa/i.test(b.cat||"")||+b.v>=250||/sefaz|boleto|pagamento ef|aluguel/i.test((b.descBanco||"")+" "+(b.desc||""));
  const um=F.S.filter(fixo).reduce((a,b)=>a+(+b.v||0),0),dia=F.gasto-um;return F.dia>=3?um+dia/F.dia*F.ult:F.gasto;}
function finAPagar(){let P=[];try{P=finProximos();}catch(e){}const fim=TODAY().slice(0,8)+"31";return P.filter(p=>!p.pago&&p.v>0.009&&(!p.d||p.d<=fim));}
/* investido = só o Nubank (Tesouro), mais o que ainda está processando; caixinhas do Mercado Pago ficam de fora */
function finGuardado(){return finInvNu().reduce((a,x)=>a+(+x.saldo||0),0)+finInvPend();}
function finHero(F){const lim=typeof finLimite==="function"?finLimite(F.ym):0;const mesN=finMesN[+F.ym.slice(5)-1];const diasR=F.ult-F.dia+1;
  const prev=finPrevisao(F),resta=lim?lim-F.gasto:0,porDia=lim?Math.max(0,resta)/diasR:0;
  const st=!lim?"sem":resta<0?"over":(F.gasto/lim>=.8||prev>lim)?"att":"ok";
  const pill={sem:["","Sem limite definido"],ok:["ok","Dentro do limite"],att:["att","Perto do limite"],over:["att","Passou do limite"]}[st];
  const frase=!lim?`Defina quanto quer gastar em ${mesN} e eu te digo quanto ainda dá para gastar por dia.`
    :resta<0?`Você passou <b>${money(-resta)}</b> do limite de ${mesN}. Segure os gastos até o dia ${F.ult}.`
    :`Você ainda pode gastar <b>${money(resta)}</b> até o dia ${F.ult}: <b>${money(porDia)} por dia</b>.`;
  let bar="";if(lim){const e=Math.max(lim,prev,F.gasto)*1.03||1;const pg=Math.min(100,F.gasto/e*100),pp=Math.max(0,Math.min(100-pg,(prev-F.gasto)/e*100)),pl=lim/e*100;const pa=prev>lim?"att":"";
    bar=`<div class="fh-bar"><div class="fh-tr" role="img" aria-label="Gasto até hoje ${money(F.gasto)}; previsão para o mês ${money(prev)}; limite ${money(lim)}"><i class="g" style="width:${pg.toFixed(1)}%"></i><i class="p ${pa}" style="left:${pg.toFixed(1)}%;width:${pp.toFixed(1)}%"></i><s style="left:${pl.toFixed(1)}%"></s></div>
     <div class="fh-lg"><span><i class="g"></i>Gasto até hoje <b>${money(F.gasto)}</b> (${Math.round(F.gasto/lim*100)}% do limite)</span><span><i class="p ${pa}"></i>Previsão para o mês <b>${money(prev)}</b></span><span><i class="l"></i>Limite <b>${money(lim)}</b></span></div></div>`;}
  const AP=finAPagar(),ap=AP.reduce((a,p)=>a+p.v,0),nf=AP.filter(p=>p.tipo==="fatura").length,nc=AP.length-nf;
  const prox=AP.slice().sort((a,b)=>(a.d||"9").localeCompare(b.d||"9"))[0];const proxN=prox&&prox.d?Math.round((pd(prox.d)-pd(TODAY()))/864e5):99;
  const apS=!AP.length?"nada até o fim do mês":[nf?`${nf} ${nf===1?"fatura":"faturas"}`:"",nc?`${nc} ${nc===1?"conta":"contas"}`:""].filter(Boolean).join(" e ")+(prox&&prox.d?` · a próxima vence ${proxN<=1?fxDias(prox.d):finDM(prox.d)}`:"");
  const g=finGuardado(),on=VIEW.finVer==="gastos";
  return `<section class="fh" aria-label="Resumo de ${mesN}">
   <div class="fh-top"><div><span class="fh-pill ${pill[0]}"><i></i>${pill[1]}</span><p class="fh-f">${frase}</p></div><button class="fh-ed" data-a="finLimEd">${lim?"Mudar limite":"Definir limite"}</button></div>
   ${bar}
   <div class="fh-k">
    <button class="fh-c" data-a="finVer" data-v="gastos" aria-expanded="${on}"><span class="fh-l">Gastei em ${mesN}</span><span class="fh-n">${money(F.gasto)}</span><span class="fh-s">${F.S.length} ${F.S.length===1?"gasto":"gastos"} · ${on?"fechar a lista":"ver a lista"}</span></button>
    <button class="fh-c" data-a="finSub" data-v="contas"><span class="fh-l">Ainda vou pagar</span><span class="fh-n">${money(ap)}</span><span class="fh-s ${proxN<=3?"att":""}">${apS}</span></button>
    <button class="fh-c" data-a="finSub" data-v="invest"><span class="fh-l">Investido</span><span class="fh-n">${money(g)}</span><span class="fh-s">${finInvPend()>0?"inclui "+money(finInvPend())+" processando":"Tesouro Selic"}</span></button>
   </div>
   <div class="fh-x">Entrou <b>${money(F.ent)}</b> em ${mesN} <button class="lk small" data-a="finVer" data-v="entradas">${VIEW.finVer==="entradas"?"fechar":"ver entradas"}</button></div></section>`;}
ACT.finSub=_x=>{VIEW.finSub=FINV(_x);fxRe();setTimeout(()=>{const e=document.querySelector(".fx-tabsbox");e&&e.scrollIntoView({behavior:"smooth",block:"start"});},80);};
ACT.finLimEd=()=>{const ym=TODAY().slice(0,7);const at=typeof finLimite==="function"?finLimite(ym):0;
  sheet(`<h2>Limite de ${finMesN[+ym.slice(5)-1]}</h2><label class="fld"><span>Quanto você quer gastar no mês, no máximo?</span><input id="finLimI2" inputmode="decimal" value="${at?String(at).replace(".",","):""}" placeholder="Ex.: 2.000"></label>
   <div class="btns">${[1500,2000,2500,3000].map(v=>`<button class="btn ghost" data-a="finLimOk" data-v="${v}">${fxR(v)}</button>`).join("")}<button class="btn full" data-a="finLimOk" data-v="campo">Salvar</button></div>`);
  setTimeout(()=>{const i=$("finLimI2");if(i){i.focus();i.select();i.onkeydown=e=>{if(e.key==="Enter")ACT.finLimOk("campo");};}},60);};
ACT.finLimOk=_x=>{const v0=typeof _x==="string"?_x:FINV(_x);const v=v0==="campo"?+String(($("finLimI2")||{}).value||"").replace(/\./g,"").replace(",","."):+v0;if(!(v>0))return;
  const ym=TODAY().slice(0,7);const D=getD("finlim")||{id:"finlim",c:"finlim",m:{}};D.m={...(D.m||{}),[ym]:v};save(D);closeSheet();fxRe();toast("check","Limite salvo",money(v));};

/* ---------- gráfico do mês: linha do gasto, limite, previsão e hoje, com rótulos diretos ---------- */
function finGrafMesPro(F){const W=fxLarg(true),H=250,L=52,B=32,n=F.ult,hoje=F.dia,ym=F.ym;const lim=typeof finLimite==="function"?finLimite(ym):0;const prev=finPrevisao(F);
  const por=Array(n).fill(0);F.S.forEach(b=>{const d=+b.d.slice(8,10);if(d>=1&&d<=n)por[d-1]+=+b.v||0;});
  let acc=0;const P=por.slice(0,hoje).map(v=>acc+=v);
  const max=Math.max(acc,lim||0,prev,1)*1.16;const x=d=>L+(d-1)/(n-1)*(W-L-10),y=v=>H-B-v/max*(H-B-14);
  const passo=[100,200,250,500,1000,2000,2500,5000,10000].find(s=>s>=max/4.5)||20000;const grade=[];for(let v=0;v<=max;v+=passo)grade.push(v);
  const path=P.map((v,i)=>(i?"L":"M")+x(i+1).toFixed(1)+" "+y(v).toFixed(1)).join(" ");
  const pa=lim&&prev>lim?"att":"";const yl=lim?y(lim):0,yp=y(prev);const perto=lim&&Math.abs(yl-yp)<22;
  const dados=JSON.stringify({n,hoje,L,W,H,B,max,lim,por,P,mes:finMesN[+ym.slice(5)-1]}).replace(/"/g,"&quot;");
  const cx=x(Math.max(1,hoje)),cy=y(acc);let cvAnc="end",cvX=cx-12,cvY=cy-14;if(cx-12<L+90){cvAnc="start";cvX=cx+12;cvY=cy+24;}
  return `<div class="fin-gwrap"><svg class="fxg fin-gm" viewBox="0 0 ${W} ${H}" data-g="${dados}" role="img" aria-label="Gasto acumulado de ${finMesN[+ym.slice(5)-1]}: ${money(acc)} até o dia ${hoje}${lim?"; limite "+money(lim):""}; previsão ${money(prev)}">
    ${grade.map(v=>`<line x1="${L}" x2="${W-10}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="fx-gl"/><text x="${L-9}" y="${(y(v)+4.5).toFixed(1)}" class="fx-ax">${v>=1000?(v/1000).toLocaleString("pt-BR")+" mil":v}</text>`).join("")}
    ${[1,5,10,15,20,25,n].map(d=>`<text x="${x(d).toFixed(1)}" y="${H-8}" class="fx-xl">${d}</text>`).join("")}
    ${lim?`<line x1="${x(1)}" y1="${y(0)}" x2="${x(n)}" y2="${yl.toFixed(1)}" class="fx-ide"/><line x1="${L}" x2="${W-10}" y1="${yl.toFixed(1)}" y2="${yl.toFixed(1)}" class="fx-lim"/><text x="${L+8}" y="${(yl-9).toFixed(1)}" class="fx-limt">limite ${fxR(lim)}</text>`:""}
    ${hoje<n?`<line x1="${cx.toFixed(1)}" x2="${cx.toFixed(1)}" y1="14" y2="${H-B}" class="fx-now"/><line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${x(n).toFixed(1)}" y2="${yp.toFixed(1)}" class="fx-prj ${pa}"/><text x="${(W-10).toFixed(1)}" y="${(perto&&yp>=yl?yp+18:yp-10).toFixed(1)}" class="fx-prjt ${pa}">previsão ${fxR(Math.round(prev))}</text>`:""}
    ${P.length?`<path d="${path} L${cx.toFixed(1)} ${H-B} L${x(1)} ${H-B}Z" class="fx-ar"/><path d="${path}" class="fx-ln"/>`:""}
    ${P.map((v,i)=>por[i]?`<circle cx="${x(i+1).toFixed(1)}" cy="${y(v).toFixed(1)}" r="4" class="fx-pt"/>`:"").join("")}
    ${P.length?`<text x="${cvX.toFixed(1)}" y="${cvY.toFixed(1)}" text-anchor="${cvAnc}" class="fx-cv">${fxR(Math.round(acc))}</text>`:""}
    <line class="cur" x1="0" x2="0" y1="14" y2="${H-B}" style="display:none"/></svg><div class="fin-tip" style="display:none"></div></div>
   <div class="fxleg"><span><i></i>Seu gasto até hoje (dia ${hoje})</span><span><i class="p ${pa}"></i>Previsão no seu ritmo</span>${lim?`<span><i class="l"></i>Limite</span><span><i class="i"></i>Ritmo ideal até o limite</span>`:""}</div>
   <div class="cmd-s">A previsão separa aluguel e contas grandes do gasto do dia a dia. Passe o mouse no gráfico para ver cada dia.</div>`;}

/* ---------- categorias: barras neutras, a maior em destaque ---------- */
function finCatBars(obj,tot,max=7){const L=Object.entries(obj).filter(x=>x[1]>0.009).sort((a,b)=>b[1]-a[1]);const top=L.slice(0,max),resto=L.slice(max).reduce((a,x)=>a+x[1],0);if(resto)top.push([`Demais (${L.length-max})`,resto]);
  if(!top.length)return `<div class="cmd-s">Nenhum gasto do banco ainda.</div>`;const m=top[0][1]||1;
  return `<div class="fin-cats">${top.map(([c,v])=>`<div class="fin-cat"><span class="fin-cn">${esc(c)}</span><span class="fin-cb"><b style="width:${(v/m*100).toFixed(1)}%"></b></span><span class="fin-cv">${money(v)}<small>${tot?Math.round(v/tot*100):0}%</small></span></div>`).join("")}</div>`;}

/* ---------- CARTÕES ---------- */
const FX_COB=/saldo em atraso|cr[eé]dito de atraso|encerramento de d[ií]vida|juros|multa|iof|encargo|tarifa|anuidade/i;
function finBandeira(c){return c.bandeira?c.bandeira[0]+c.bandeira.slice(1).toLowerCase():"Cartão";}
function finFxCard(c){const t=TODAY();const tot=Math.max(0,c.aberta);const pago=c.pagoAnt||0;const pct=tot>0?Math.min(1,pago/tot):0;
  const quit=c.falta<=0.009&&!c.pagoManual;const nd=Math.round((pd(c.proxVence)-pd(t))/864e5);
  const atras=c.ult&&!c.ultPaga&&c.ult.vence&&String(c.ult.vence).slice(0,10)<t;
  let st,sc;
  if(c.pagoManual){st="marcada como paga";sc="";}
  else if(quit){st=tot>0.009?"✓ paga":"nada a pagar";sc="ok";}
  else if(atras){st="fatura anterior em atraso";sc="neg";}
  else if(nd<=3){st=nd<=0?"vence hoje":"vence "+fxDias(c.proxVence);sc="att";}
  else if(pct>=.8){st="✓ quase quitada";sc="";}
  else if(pago>0.009){st="pagamento parcial";sc="";}
  else{st=c.fechou?"fechada":"aberta";sc="";}
  const v=c.pagoManual?c.faltaBanco:c.falta;
  const val=quit?`<div class="fxc-v ok">Paga ✓</div>`:c.pagoManual?`<div class="fxc-v"><s>${money(v)}</s></div>`:`<div class="fxc-v">${money(v)}</div>`;
  const det=c.pagoManual?`você marcou como paga em <b>${finDM(c.pagoManual)}</b> · o banco ainda vai confirmar`
    :`vence <b>${finDM(c.proxVence)}</b> · ${fxDias(c.proxVence)}${c.fechou?"":` · fecha ${finDM(c.proxFecha)}`}`;
  const prog=c.pagoManual?"":!(pago>0.009||quit)&&tot>0.009?`<div class="fxc-pr" role="img" aria-label="Nada pago ainda"><i style="width:0%"></i></div><div class="fxc-pt">Você ainda não pagou nada desta fatura${c.fechou?"":" · ela ainda pode crescer até fechar"}</div>`:(pago>0.009||quit)&&tot>0.009?`<div class="fxc-pr" role="img" aria-label="${Math.round(pct*100)}% da fatura já pago"><i class="${quit?"ok":""}" style="width:${(pct*100).toFixed(1)}%"></i></div>
    <div class="fxc-pt">Você já pagou <b>${money(pago)}</b> de <b>${money(tot)}</b> (${Math.round(pct*100)}%)${c.sobra>0.009?` · sobrou ${money(c.sobra)} de crédito`:""}</div>`:"";
  const al=c.cobr>0.009?`<div class="fxc-al">${ic("triangle-alert")}<span>${money(c.cobr)} de multa, juros e IOF por atraso nesta fatura</span></div>`:"";
  const btn=quit?"":`<button class="fxc-pay${c.pagoManual?" sec":""}" data-a="finPagar" data-v="${esc(String(c.final))}">${c.pagoManual?"Ver":"Pagar"}</button>`;
  return `<article class="fxc" style="--bc:${finBancoCor(c.banco)}" aria-label="Fatura ${esc(c.banco)}">
   <div class="fxc-h">${finBadge(c.banco)}<span class="fxc-cn">${esc(finBandeira(c))} · final ${esc(String(c.final||""))}</span><span class="fxc-st ${sc}">${st}</span></div>
   <div class="fxc-m"><div>${val}<div class="fxc-d">${det}</div></div>${btn}</div>${prog}${al}</article>`;}
function finFxLinha(b,k){const p=String(b.desc||"").match(/(\d{1,2})\s*\/\s*(\d{1,2})\s*$/);const n=finNome(b).replace(/\s*\d{1,2}\s*\/\s*\d{1,2}\s*$/,"");const neg=b.v<0;
  return `<div class="fxr"><span class="fxr-a">${fdate(b.d).slice(0,5)}</span><span class="fxr-n"><b title="${esc(finBanco(b))}">${esc(n)}</b><small>${esc(b._banco||"")}${p?` · parcela ${p[1]} de ${p[2]}`:""}${neg?" · crédito do banco":""}</small></span><b class="fxr-v${neg?" pos":""}">${neg?"−"+money(-b.v):money(b.v)}</b><button class="fxr-ed" data-a="finRen" data-v="${esc(b.id)}" title="Renomear" aria-label="Renomear ${esc(n)}">${ic("pencil")}</button></div>`;}
function finFatBox(){let C=[];try{C=finCartoes().filter(c=>c.proxVence&&(c.futuras||[]).length);}catch(e){}
  if(!C.length)return `<div class="fx-empty">Nenhum cartão encontrado no banco ainda.</div>`;
  const mes0=C[0].proxVence.slice(0,7),mesmo=C.every(c=>c.proxVence.slice(0,7)===mes0);const mesN=finMesN[+mes0.slice(5)-1];
  const tot=C.reduce((a,c)=>a+c.falta,0);
  const s1=`<section class="fxsec"><div class="fxh"><h3>${mesmo?"Faturas de "+mesN:"Faturas que vencem agora"}</h3><span class="fxh-s">${C.every(c=>c.conf)?"valores conferidos com o banco":""}</span></div>
    <div class="fxcs">${C.map(finFxCard).join("")}</div>
    ${C.length>1?`<div class="fxtot"><span>Total ${mesmo?"de "+mesN:"a pagar"} nos ${C.length} cartões</span><b>${money(tot)}</b></div>`:""}</section>`;
  /* próximas faturas: barras empilhadas por banco, clique para ver os itens */
  const N=6,k=Math.min(Math.max(+VIEW.finFatM||0,0),N-1);const val=(c,i)=>i===0?c.falta:((c.futuras[i]||{}).total||0);
  const tots=[...Array(13)].map((_,i)=>C.reduce((a,c)=>a+val(c,i),0));const mx=Math.max(1,...tots.slice(0,N));
  const W=fxLarg(false),H=230,T=30,Bb=46,cw=(W-16)/N,bw=Math.min(64,cw*.42);const yh=v=>v/mx*(H-T-Bb);
  const bars=[...Array(N)].map((_,i)=>{const w=C[0].futuras[i];if(!w)return"";const cx=8+cw*i+cw/2;let y0=H-Bb;
    const segs=C.map(c=>{const v=val(c,i);if(v<=0.009)return"";const h=Math.max(2,yh(v));y0-=h;return `<rect class="fx-sg" x="${(cx-bw/2).toFixed(1)}" y="${y0.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${finBancoCor(c.banco)}"><title>${esc(c.banco)}: ${money(v)}</title></rect>`;}).join("");
    const lbl=tots[i]<=0.009?(i===0?"paga ✓":"R$ 0"):fxK(tots[i]);
    return `<g class="fx-col${i===k?" on":""}" data-a="finFatM" data-v="${i}" role="button" tabindex="0" aria-label="Fatura de ${finMesN[+w.vence.slice(5,7)-1]}: ${money(tots[i])}" aria-pressed="${i===k}">
      <rect class="fx-hit" x="${(8+cw*i+3).toFixed(1)}" y="4" width="${(cw-6).toFixed(1)}" height="${H-8}" rx="10"/>${segs}
      <text x="${cx.toFixed(1)}" y="${(y0-9).toFixed(1)}" class="fx-bl${tots[i]<=0.009&&i===0?" z":""}">${lbl}</text>
      <text x="${cx.toFixed(1)}" y="${H-24}" class="fx-bm${i===k?" on":""}">${fxMesAno(w.vence)}</text>${i===0?`<text x="${cx.toFixed(1)}" y="${H-6}" class="fx-bm${i===k?" on":""}">falta pagar</text>`:""}</g>`;}).join("");
  let fimK=-1;for(let i=1;i<13;i++)if(tots[i]>0.009)fimK=i;
  const w1=C[0].futuras[1];const hist=w1?`Em <b>${finMesN[+w1.vence.slice(5,7)-1]}</b> você paga <b>${money(tots[1])}</b>${tots[2]<tots[1]-1?`, e depois cai para <b>${money(tots[2])}</b>`:tots[2]>tots[1]+1?`, e depois sobe para <b>${money(tots[2])}</b>`:""}. ${fimK>=12?"Algumas parcelas de hoje continuam por mais de um ano.":fimK>0?`As parcelas que você tem hoje terminam em <b>${finMesN[+C[0].futuras[fimK].vence.slice(5,7)-1]} de ${C[0].futuras[fimK].vence.slice(0,4)}</b>.`:"Depois disso, nenhuma parcela marcada."}`:"";
  const s2=`<section class="fxsec"><div class="fxh"><h3>Próximas faturas</h3><div class="fxlg2">${C.map(c=>`<span><i style="background:${finBancoCor(c.banco)}"></i>${esc(c.banco)}</span>`).join("")}</div></div>
    <p class="fxst">${hist}</p>
    <svg class="fxbars" viewBox="0 0 ${W} ${H}" role="group" aria-label="Valor das próximas faturas por mês">${bars}</svg>
    <div class="cmd-s">Toque num mês para ver o que vem nele. Os meses seguintes já contam as parcelas que faltam de cada compra.</div></section>`;
  /* itens da fatura escolhida */
  const sel=C.some(c=>c.banco===VIEW.finFat)?VIEW.finFat:"";const CC=C.filter(c=>!sel||c.banco===sel);const wk=C[0].futuras[k];const mesK=finMesN[+wk.vence.slice(5,7)-1];
  let rows=[],cob=0,nItens=0;
  if(k===0){const its=CC.flatMap(c=>c.itens.map(b=>Object.assign({},b,{_banco:c.banco})));const cb=its.filter(b=>FX_COB.test(b.desc||""));cob=Math.round(cb.reduce((a,b)=>a+(+b.v||0),0)*100)/100;
    const ok=its.filter(b=>!FX_COB.test(b.desc||"")).sort((a,b)=>b.v-a.v);nItens=ok.length;rows=ok.map(b=>finFxLinha(b,0));
    if(cb.length&&Math.abs(cob)>0.009)rows.unshift(`<div class="fxr cob"><span class="fxr-a">${ic("triangle-alert")}</span><span class="fxr-n"><b>Cobranças do banco por atraso</b><small>${cb.length} lançamentos: multa, juros, IOF e os créditos que o banco devolveu</small></span><b class="fxr-v ${cob>0?"neg":"pos"}">${cob<0?"−"+money(-cob):money(cob)}</b><span></span></div>`);}
  else{const its=CC.flatMap(c=>((c.futuras[k]||{}).L||[]).map(x=>({...x,banco:c.banco}))).sort((a,b)=>b.v-a.v);nItens=its.length;
    rows=its.map(x=>{const b=getD(x.id);const nome=(b&&b.nomeUser)||x.n;return `<div class="fxr"><span class="fxr-a">${x.p}/${x.t}</span><span class="fxr-n"><b>${esc(nome)}</b><small>${esc(x.banco)} · parcela ${x.p} de ${x.t}${x.p===x.t?" · a última":""}</small></span><b class="fxr-v">${money(x.v)}</b><button class="fxr-ed" data-a="finRen" data-v="${esc(x.id)}" title="Renomear" aria-label="Renomear ${esc(nome)}">${ic("pencil")}</button></div>`;});}
  const totK=CC.reduce((a,c)=>a+(k===0?c.aberta:(c.futuras[k]||{}).total||0),0);
  const ver=VIEW.finFatVer,lim=ver?rows.length:Math.min(6,rows.length);
  const seg=`<div class="fx-seg" role="radiogroup" aria-label="Filtrar por cartão">${[{banco:""}].concat(C).map(c=>`<button role="radio" aria-checked="${sel===c.banco}" class="${sel===c.banco?"on":""}" data-a="finFat" data-v="${esc(c.banco)}">${c.banco?`<i style="background:${finBancoCor(c.banco)}"></i>`:""}${c.banco?esc(c.banco):"Todos"}</button>`).join("")}</div>`;
  const s3=`<section class="fxsec"><div class="fxh"><h3>O que tem na fatura de ${mesK}</h3>${seg}</div>
    <div class="fxh-s">${nItens} ${nItens===1?"item":"itens"} · ${k===0?"fatura":"previsão"} ${money(totK)}${k===0&&CC.some(c=>c.pagoAnt>0.009)?` · você já pagou ${money(CC.reduce((a,c)=>a+c.pagoAnt,0))}`:""}</div>
    <div class="fxl0">${rows.slice(0,lim).join("")||`<div class="fx-empty">Nada nesta fatura.</div>`}</div>
    ${rows.length>6?`<button class="fxmore" data-a="finFatVer">${ver?"Mostrar menos":`Ver todos os ${nItens} itens`} ${ic(ver?"chevron-up":"chevron-down")}</button>`:""}</section>`;
  /* limite e melhor dia */
  const s4=`<section class="fxsec"><div class="fxh"><h3>Limite e melhor dia para comprar</h3></div><div class="fxlims">${C.map(c=>{const pl=Math.min(1,c.pctLim||0);const a=pl>=.8?"att":"";
    return `<div class="fxlm"><div class="fxlm-h">${finBadge(c.banco)}<span class="fxlm-p ${a}">${Math.round(pl*100)}% usado</span></div>
     <div class="fxlm-v">${money(Math.max(0,c.disp||0))}<small>livres de ${money(c.limEf)}</small></div>
     <div class="fxlm-bar" role="img" aria-label="${Math.round(pl*100)}% do limite usado"><i class="${a}" style="width:${(pl*100).toFixed(1)}%"></i></div>
     <div class="fxlm-d">${c.melhorDia?`Comprando a partir de <b>${finDM(c.melhorDia)}</b>, você só paga em <b>${finDM(c.pagaEm)}</b>.`:""}${c.limEf<(+c.limite||0)-1?` O limite foi ajustado por você no app (o banco libera até ${money(c.limite)}).`:""}</div></div>`;}).join("")}</div></section>`;
  return s1+s2+s3+s4;}
ACT.finFatM=_x=>{VIEW.finFatM=+FINV(_x)||0;VIEW.finFatVer=false;fxRe();};
ACT.finFat=_x=>{const v=FINV(_x);VIEW.finFat=VIEW.finFat===v?"":v;fxRe();};
ACT.finFatVer=()=>{VIEW.finFatVer=!VIEW.finFatVer;fxRe();};
/* teclado nas barras (Enter/Espaço) */
document.addEventListener("keydown",e=>{const g=e.target&&e.target.closest&&e.target.closest(".fxbars .fx-col");if(!g||(e.key!=="Enter"&&e.key!==" "))return;e.preventDefault();ACT.finFatM(g);});

/* pagar fatura: valor, copiar, abrir o app do banco, marcar como paga */
function finAppBanco(b){const A={"Nubank":["com.nu.production","https://app.nubank.com.br/"],"Mercado Pago":["com.mercadopago.wallet","https://www.mercadopago.com.br/home"]}[b];if(!A)return "";
  return /Android/i.test(navigator.userAgent)?`intent://#Intent;package=${A[0]};S.browser_fallback_url=${encodeURIComponent(A[1])};end`:A[1];}
ACT.finPagar=_x=>{const f=String(FINV(_x));const c=finCartoes().find(x=>String(x.final)===f);if(!c)return;const v=c.pagoManual?c.faltaBanco:c.falta;const key=c.final+"_"+c.proxVence.slice(0,7);const app=finAppBanco(c.banco);
  sheet(`<div class="fxsheet"><h2>Fatura ${esc(c.banco)}</h2>
   <div class="fxp"><span class="fxp-l">Valor para pagar</span><span class="fxp-v">${money(v)}</span>
    <span class="fxp-d">Vence <b>${finDM(c.proxVence)}</b> (${fxDias(c.proxVence)}) · ${esc(finBandeira(c))} final ${esc(String(c.final))}</span>
    ${c.pagoAnt>0.009?`<span class="fxp-d">Você já pagou <b>${money(c.pagoAnt)}</b> desta fatura, que no total deu ${money(c.aberta)}.</span>`:""}
    ${c.pagoManual?`<span class="fxp-d">Você marcou como paga em <b>${finDM(c.pagoManual)}</b>. O banco ainda vai confirmar.</span>`:""}</div>
   <div class="btns"><button class="btn full" data-a="finPagCopiar" data-v="${v.toFixed(2).replace(".",",")}">${ic("copy")} Copiar o valor</button>
    ${app?`<a class="btn ghost full" href="${app}" target="_blank" rel="noopener">${ic("external-link")} Abrir o ${esc(c.banco)}</a>`:""}
    ${c.pagoManual?`<button class="btn ghost full" data-a="finPagDesf" data-v="${esc(key)}">Ainda não paguei (desfazer)</button>`:`<button class="btn ghost full" data-a="finPagMarcar" data-v="${esc(key)}">${ic("check")} Já paguei</button>`}</div>
   <p class="fxp-n">Quando o banco mostrar o pagamento, o app confirma sozinho (ele olha o banco a cada 3 horas).</p></div>`);};
ACT.finPagCopiar=_x=>{const v=String(FINV(_x));const ok=()=>toast("copy","Valor copiado","R$ "+v);try{navigator.clipboard.writeText(v).then(ok,()=>toast("copy","Valor","R$ "+v));}catch(e){toast("copy","Valor","R$ "+v);}};
ACT.finPagMarcar=_x=>{const k=String(FINV(_x));const D=getD("finpagos")||{id:"finpagos",c:"finpagos",m:{}};D.m={...(D.m||{}),[k]:TODAY()};save(D);closeSheet();fxRe();toast("check","Fatura marcada como paga","O banco confirma em algumas horas.");};
ACT.finPagDesf=_x=>{const k=String(FINV(_x));const D=getD("finpagos");if(D&&D.m){D.m={...D.m};delete D.m[k];save(D);}closeSheet();fxRe();};

/* ---------- CONTAS: próximos 30 dias ---------- */
function finCtInfo(c){const quem=String(c.quem||"").trim(),desc=String(c.desc||"").trim();
  if(c.ed&&quem&&desc.startsWith(quem)){const resto=desc.slice(quem.length).replace(/^\s*·\s*/,"");return{t:quem,s:resto};}
  if(quem&&!finNorm(desc).includes(finNorm(quem)))return{t:desc||quem,s:quem};
  return{t:desc||quem||"A receber",s:""};}
function finContasBox(F){const t=TODAY(),ate=addDays(t,30);let P=[];try{P=finProximos();}catch(e){}
  const sai=P.filter(p=>!p.pago&&p.v>0.009&&p.d&&p.d<=ate).map(p=>({d:p.d,tp:p.tipo,t:p.n,s:p.tipo==="fatura"?(p.sub||"")+" · fatura do cartão":p.tipo==="fixa"?"conta fixa todo mês":"conta a pagar",v:-p.v,banco:p.banco,final:p.final,atras:p.atras||p.d<t}));
  const ent=F.receber.filter(c=>c.venc&&!c.semData&&c.venc<=ate).map(c=>{const I=finCtInfo(c);const atr=c.venc<t;
    const status=atr?`<span class="att">ainda não caiu · era para ${finDM(c.venc)}</span>`:c.dataUser?"data que você informou":c.ed?"data prevista no edital":"a receber";
    return{d:atr?t:c.venc,tp:"rec",t:I.t,s:[I.s?esc(I.s):"",status].filter(Boolean).join(" · "),v:+c.valor||0,id:c.id,atras:atr};});
  const semD=F.receber.filter(c=>c.semData||!c.venc||c.venc>ate);const nSem=semD.filter(c=>c.semData||!c.venc).length,nDep=semD.length-nSem;
  const L=sai.concat(ent).sort((a,b)=>a.d.localeCompare(b.d)||(a.v-b.v));const tE=ent.reduce((a,x)=>a+x.v,0),tS=sai.reduce((a,x)=>a-x.v,0);
  /* semanas: quanto sai e quanto entra */
  const sem=[...Array(5)].map((_,i)=>{const ini=addDays(t,7*i),fim=addDays(t,7*i+6);const xs=L.filter(x=>x.d>=ini&&x.d<=fim);
    return{ini,fim,l:i===0?"Esta semana":i===1?"Próxima semana":`Semana ${i+1}`,s:xs.filter(x=>x.v<0).reduce((a,x)=>a-x.v,0),e:xs.filter(x=>x.v>0).reduce((a,x)=>a+x.v,0)};});
  const mx=Math.max(1,...sem.map(s=>Math.max(s.s,s.e)));const pw=v=>v>0?Math.max(2,v/mx*70):0;
  const semanas=`<div><div class="ctw-h"><span></span><span>Sai</span><span>Entra</span></div>${sem.map(s=>`<div class="ctw"><span class="ctw-l">${s.l}<small>${finDM(s.ini)} a ${finDM(s.fim)}</small></span>
     <span class="ctw-s"><i style="width:${pw(s.s).toFixed(1)}%"></i><em class="${s.s?"":"z"}">${s.s?"−"+fxR(Math.round(s.s)):"nada"}</em></span>
     <span class="ctw-e"><i style="width:${pw(s.e).toFixed(1)}%"></i><em class="${s.e?"":"z"}">${s.e?"+"+fxR(Math.round(s.e)):"nada"}</em></span></div>`).join("")}</div>`;
  const dias={};L.forEach(x=>(dias[x.d]=dias[x.d]||[]).push(x));
  const linha=x=>{const out=x.v<0;const nd=Math.round((pd(x.d)-pd(t))/864e5);const vc=out?(x.atras?"neg":nd<=3?"att":""):"pos";
    const ac=x.tp==="rec"?`<button class="ctr-ac" data-a="ctPay" data-id="${esc(x.id)}" aria-label="Marcar ${esc(x.t)} como recebido">Recebi</button>`:x.tp==="fatura"?`<button class="ctr-ac" data-a="finPagar" data-v="${esc(String(x.final||""))}">Pagar</button>`:`<span class="ctr-ac sp">Pagar</span>`;
    return `<div class="ctr">${x.banco?`<span class="ct-dot" style="background:${finBancoCor(x.banco)}"></span>`:`<span class="ct-dot ${out?"o":"i"}"></span>`}<span class="ctr-n"><b>${esc(x.t)}</b>${x.s?`<small>${x.tp==="rec"?x.s:esc(x.s)}</small>`:""}</span><b class="ctr-v ${vc}">${out?"−":"+"}${money(Math.abs(x.v))}</b>${ac}</div>`;};
  const timeline=Object.keys(dias).length?`<div class="ctl">${Object.entries(dias).map(([d,xs])=>{const nd=Math.round((pd(d)-pd(t))/864e5);return `<div class="ctd"><div class="ctd-dt"><b>${finDM(d)}</b><small class="${nd<=3&&xs.some(x=>x.v<0)?"att":""}">${fxDias(d)}</small></div><div class="ctd-it">${xs.map(linha).join("")}</div></div>`;}).join("")}</div>`:`<div class="fx-empty">Nada com data nos próximos 30 dias.</div>`;
  const semDt=semD.length?`<details class="ct-inc"><summary><span>Mais para frente e sem data</span><b>${money(semD.reduce((a,c)=>a+(+c.valor||0),0))}</b><small>${[nDep?`${nDep} ${nDep===1?"valor":"valores"} depois de 30 dias`:"",nSem?`${nSem} sem data ainda (não conte com esse dinheiro até ter data)`:""].filter(Boolean).join(" · ")}.</small></summary>
     <div class="ctd-it">${semD.map(c=>{const I=finCtInfo(c);return `<div class="ctr"><span class="ct-dot"></span><span class="ctr-n"><b>${esc(I.t)}</b><small>${[I.s?esc(I.s):"",c.venc&&!c.semData?"previsto para "+fdate(c.venc):"sem data"].filter(Boolean).join(" · ")}</small></span><b class="ctr-v" style="color:var(--fx-t2)">${money(+c.valor||0)}</b><button class="ctr-ac" data-a="ctEdit" data-id="${esc(c.id)}">Pôr data</button></div>`;}).join("")}</div></details>`:"";
  const fixas=typeof finPagarBox==="function"?finPagarBox().replace('<div class="fin-box">','<div>').replace(/<div class="cmd-mh">[\s\S]*?<\/div>/,"").replace(/class="r dn"/g,'class="r"'):"";
  return `<section class="fxsec"><div class="cts">
     <div class="ctk"><span class="ctk-l">Vai sair nos próximos 30 dias</span><span class="ctk-n">${money(tS)}</span><span class="ctk-s">${sai.length} ${sai.length===1?"pagamento":"pagamentos"}: faturas e contas</span></div>
     <div class="ctk"><span class="ctk-l">Deve entrar nos próximos 30 dias</span><span class="ctk-n pos">${money(tE)}</span><span class="ctk-s">${ent.length} ${ent.length===1?"valor":"valores"} com data${ent.some(x=>x.atras)?" · alguns atrasados":""}</span></div>
     ${semD.length?`<div class="ctk"><span class="ctk-l">Mais para frente ou sem data</span><span class="ctk-n mut">${money(semD.reduce((a,c)=>a+(+c.valor||0),0))}</span><span class="ctk-s">${[nDep?`${nDep} depois de 30 dias`:"",nSem?`${nSem} sem data`:""].filter(Boolean).join(" · ")}</span></div>`:""}</div></section>
   <section class="fxsec"><div class="fxh"><h3>Semana a semana</h3><span class="fxh-s">o que sai e o que entra</span></div>${semanas}</section>
   <section class="fxsec"><div class="fxh"><h3>Dia a dia</h3><span class="fxh-s">toque em Recebi quando o dinheiro cair</span></div>${timeline}</section>
   <section class="fxsec">${semDt}<details class="ct-inc"><summary><span>Contas fixas e avisos</span><small>Aluguel e o que se repete todo mês. Você recebe aviso no celular 3 dias antes e no dia.</small></summary>${fixas}</details></section>`;}

/* ---------- INVESTIMENTOS ---------- */
function finMeta(n){const D=getD("finmetas");return D&&D.m?+D.m[n]||0:0;}
ACT.finMetaEd=_x=>{const n=FINV(_x);const at=finMeta(n);sheet(`<h2>Meta: ${esc(n)}</h2><label class="fld"><span>Quanto você quer juntar nessa caixinha?</span><input id="finMetaI" inputmode="decimal" value="${at?String(at).replace(".",","):""}" placeholder="Ex.: 4.000"></label><div class="btns"><button class="btn full" data-a="finMetaOk" data-v="${esc(n)}">Salvar</button>${at?`<button class="btn ghost full" data-a="finMetaOk" data-v="${esc(n)}|x">Tirar a meta</button>`:""}</div>`);};
ACT.finMetaOk=_x=>{const [n,x]=String(FINV(_x)).split("|");const v=x?0:+String(($("finMetaI")||{}).value||"").replace(/\./g,"").replace(",",".");const D=getD("finmetas")||{id:"finmetas",c:"finmetas",m:{}};D.m={...(D.m||{})};if(v>0)D.m[n]=v;else delete D.m[n];save(D);closeSheet();fxRe();};
/* INVESTIMENTO = só o que está investido no Nubank (hoje: Tesouro Selic). As caixinhas do Mercado Pago são dinheiro de caixa e ficam de fora. */
const finEhNu=s=>/nubank|nu pagamentos|platinum/i.test(String(s||""));
function finInvNu(){const S=(typeof finSaldo==="function"?finSaldo():{})||{};return (S.invest||[]).filter(x=>finEhNu(x.banco)&&(+x.saldo||0)>0);}
/* aplicações e resgates no Nubank pelo extrato */
function finInvAplic(){const out=[];all("bk").forEach(b=>{if(!finEhNu(b.conta)||/cart/i.test(b.conta||""))return;const n=finNorm(b.desc).replace(/\s+/g," ").trim();
  if(b.tipo==="saida"&&/(^| )aplicacao|compra de titulo/.test(n)&&!/caixinha|reservad|reserva por/.test(n))out.push({d:b.d,v:+b.v,id:b.id});
  else if(b.tipo==="entrada"&&/resgate|valor recebido de investimentos|venda de titulo/.test(n))out.push({d:b.d,v:-b.v,id:b.id,res:1});});
  return out.sort((a,b)=>a.d.localeCompare(b.d)||b.v-a.v);}
/* aplicação que já saiu da conta mas o banco ainda não mostra no investimento (processando) */
function finInvPend(){const orig=finInvNu().reduce((a,x)=>a+(+x.orig||0),0);if(!(orig>0))return 0;
  const A=finInvAplic();const net=A.reduce((a,x)=>a+x.v,0);const p=Math.round((net-orig)*100)/100;const ult=A.filter(x=>x.v>0).slice(-1)[0];
  return p>1&&ult&&ult.d>=addDays(TODAY(),-20)&&p<=ult.v+1?p:0;}
function finInvestBox(){const I=finInvNu(),A=finInvAplic(),pend=finInvPend();
  if(!I.length&&!A.length)return `<div class="fx-empty">Nenhum investimento ainda.</div>`;
  const G={};I.forEach(x=>{const k=x.nome;const g=(G[k]=G[k]||{banco:x.banco,nome:x.nome,saldo:0,orig:0,n:0,vence:x.vence||"",taxa:x.taxa||""});g.saldo+=+x.saldo||0;g.orig+=+x.orig||0;g.n++;});
  const L=Object.values(G);const noBanco=L.reduce((a,g)=>a+g.saldo,0),tot=noBanco+pend;
  const ganho=Math.round(L.reduce((a,g)=>a+(g.orig?g.saldo-g.orig:0),0)*100)/100;
  const aplicado=Math.round(A.reduce((a,x)=>a+x.v,0)*100)/100;const ini=A.find(x=>x.v>0);
  const proc=new Set();if(pend>0){let r=pend;for(const x of A.filter(x=>x.v>0).slice().reverse()){if(r<=0.5)break;proc.add(x.id);r-=x.v;}}
  const dias={};A.forEach(x=>{dias[x.d]=(dias[x.d]||0)+x.v;});finInvRend().forEach(r=>{dias[r.d]=(dias[r.d]||0)+r.v;});const D=Object.entries(dias).filter(([,v])=>Math.abs(v)>0.009).sort((a,b)=>a[0].localeCompare(b[0]));
  const ym=TODAY().slice(0,7);const apMes=A.filter(x=>x.d.startsWith(ym)).reduce((a,x)=>a+x.v,0);
  let graf="";
  if(D.length){const t=TODAY();const d0=addDays(D[0][0],-2);const span=Math.max(3,Math.round((pd(t)-pd(d0))/864e5));
    const W=fxLarg(false),H=230,Lp=34,Rp=34,T=46,B=40;const xd=d=>Lp+Math.round((pd(d)-pd(d0))/864e5)/span*(W-Lp-Rp);
    const pts=[];let acc=0;D.forEach(([d,v])=>{acc+=v;pts.push({d,v,acc});});const mx=Math.max(1,...pts.map(p=>p.acc))*1.15;const y=v=>H-B-v/mx*(H-T-B);
    let path=`M${xd(d0).toFixed(1)} ${y(0).toFixed(1)}`,prev=0;pts.forEach(p=>{path+=` L${xd(p.d).toFixed(1)} ${y(prev).toFixed(1)} L${xd(p.d).toFixed(1)} ${y(p.acc).toFixed(1)}`;prev=p.acc;});path+=` L${xd(t).toFixed(1)} ${y(prev).toFixed(1)}`;
    /* datas do eixo: "hoje" e as aplicações primeiro; só some a que encostaria em outra */
    const marcas=[];[t,...pts.map(p=>p.d),d0].forEach(d=>{const x=xd(d);if(!marcas.some(m=>Math.abs(m.x-x)<44))marcas.push({d,x});});marcas.sort((a,b)=>a.x-b.x);
    /* rótulos das aplicações (as maiores primeiro): acima do ponto, à esquerda ou à direita — nunca em cima de uma linha, de outro rótulo ou do total do fim */
    const fimX=xd(t),tw=s=>s.length*7.6+4,fimTxt=`${money(prev)} hoje`;
    const caixas=[{x0:fimX-tw(fimTxt)*1.15,x1:fimX+2,y0:y(prev)-30,y1:y(prev)-9}];
    const vert=pts.map((p,j)=>({x:xd(p.d),a:Math.min(y(p.acc),y(j?pts[j-1].acc:0)),b:Math.max(y(p.acc),y(j?pts[j-1].acc:0))}));
    const hor=[{x0:xd(d0),x1:pts.length?xd(pts[0].d):fimX,y:y(0)},...pts.map((p,j)=>({x0:xd(p.d),x1:j<pts.length-1?xd(pts[j+1].d):fimX,y:y(p.acc)}))];
    const rot=pts.slice().sort((a,b)=>Math.abs(b.v)-Math.abs(a.v)).map(p=>{const x=xd(p.d),yb=y(p.acc)-12,curto=`${p.v>=0?"+":"−"}${fxR(Math.round(Math.abs(p.v)))}`;
      for(const txt of [curto+" em "+finDM(p.d),curto]){const w=tw(txt);
      for(const c of [{an:"middle",x0:x-w/2,tx:x},{an:"end",x0:x-9-w,tx:x-9},{an:"start",x0:x+9,tx:x+9}]){const bx={x0:c.x0,x1:c.x0+w,y0:yb-13,y1:yb+4};
        if(bx.x0<2||bx.x1>W-2)continue;
        if(caixas.some(k=>bx.x0<k.x1&&bx.x1>k.x0&&bx.y0<k.y1&&bx.y1>k.y0))continue;
        if(vert.some(v=>v.x>bx.x0-4&&v.x<bx.x1+4&&v.a<bx.y1&&v.b>bx.y0))continue;
        if(hor.some(h=>h.y>bx.y0-3&&h.y<bx.y1+3&&h.x0<bx.x1&&h.x1>bx.x0))continue;
        caixas.push(bx);return `<text x="${c.tx.toFixed(1)}" y="${yb.toFixed(1)}" class="fx-pv" style="text-anchor:${c.an}">${txt}</text>`;}}
      return "";}).join("");
    graf=`<svg class="ivg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Valor investido desde ${fdate(ini?ini.d:D[0][0])}: ${money(aplicado)}">
      <defs><linearGradient id="ivgr" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#E8EAF2" stop-opacity=".16"/><stop offset="1" stop-color="#E8EAF2" stop-opacity="0"/></linearGradient></defs>
      <line x1="${Lp}" x2="${W-Rp}" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}" class="fx-gl"/>
      <path d="${path} L${fimX.toFixed(1)} ${y(0).toFixed(1)} Z" fill="url(#ivgr)"/><path d="${path}" class="fx-pl"/>
      ${pts.map(p=>`<circle cx="${xd(p.d).toFixed(1)}" cy="${y(p.acc).toFixed(1)}" r="5" class="fx-pp"><title>${fdate(p.d)}: ${p.v>=0?"+":"−"}${money(Math.abs(p.v))} · total ${money(p.acc)}</title></circle>`).join("")}
      <circle cx="${fimX.toFixed(1)}" cy="${y(prev).toFixed(1)}" r="6" class="fx-pp on"/>${rot}
      <text x="${fimX.toFixed(1)}" y="${(y(prev)-14).toFixed(1)}" class="fx-pv" style="text-anchor:end;font-size:15px">${money(prev)} hoje</text>
      ${marcas.map(m=>`<text x="${m.x.toFixed(1)}" y="${H-14}" class="fx-pm${m.d===t?" on":""}" style="text-anchor:${m.x<Lp+20?"start":"middle"}">${m.d===t?"hoje":finDM(m.d)}</text>`).join("")}</svg>`;}
  const titulos=L.map(g=>`<div class="ivr"><span class="ivr-ic">${ic("landmark")}</span><span class="ivr-n"><b>${esc(g.nome)}</b><small>${g.taxa?esc(g.taxa):"Tesouro"}${g.vence?" · vence em "+fdate(g.vence).slice(3):""}</small></span><span class="ivr-v"><b>${money(g.saldo)}</b>${g.orig&&g.saldo-g.orig>0.009?`<small>+${money(g.saldo-g.orig)} de rendimento</small>`:""}</span></div>`).join("");
  /* movimentações: aplicações do dia somadas (o troco que volta da compra do título já vem descontado) + rendimento de cada dia */
  const porDia={};A.forEach(x=>{const g=(porDia[x.d]=porDia[x.d]||{d:x.d,v:0,n:0,troco:0,proc:false});g.v+=x.v;if(x.res)g.troco+=-x.v;else g.n++;if(proc.has(x.id))g.proc=true;});
  const RE=finInvRend();const lim=addDays(TODAY(),-7),REm={};const REl=[];RE.forEach(r=>{if(r.d>lim||r.ini){REl.push(r);return;}const k=r.d.slice(0,7);const g=(REm[k]=REm[k]||{d:r.d,v:0,n:0,mes:k});g.v+=r.v;g.n++;if(r.d>g.d)g.d=r.d;});
  Object.values(REm).forEach(g=>REl.push({d:g.d,v:Math.round(g.v*100)/100,mes:g.mes,n:g.n}));
  const movs=[...Object.values(porDia).filter(g=>Math.abs(g.v)>0.009).map(g=>({...g,t:"ap"})),...REl.map(r=>({...r,t:"re"}))].sort((a,b)=>b.d.localeCompare(a.d)||(a.t==="re"?-1:1));
  const lista=movs.length?`<div class="ivl">${movs.map(x=>x.t==="re"?`<div class="ivr"><span class="ivr-ic" style="color:var(--fx-pos)">${ic("trending-up")}</span><span class="ivr-n"><b>${x.mes?"Rendimento de "+finMesN[+x.mes.slice(5)-1]:"Rendimento"}</b><small>${x.mes?`${x.n} ${x.n===1?"dia":"dias"} somados · até ${fdate(x.d)}`:x.ini?`acumulado de ${fdate(x.ini)} até ${fdate(x.d)}`:fdate(x.d)}</small></span><span class="ivr-v"><b style="color:${x.v>=0?"var(--fx-pos)":"var(--no,#FF6B7A)"}">${x.v>=0?"+":"−"}${money(Math.abs(x.v))}</b></span></div>`
    :`<div class="ivr"><span class="ivr-ic">${ic(x.v>=0?"arrow-up-right":"arrow-down-left")}</span><span class="ivr-n"><b>${x.v>=0?"Aplicação":"Resgate"}</b><small>${fdate(x.d)}${x.n>1?` · ${x.n} compras de título`:""}${x.troco>0.009?` · ${money(x.troco)} de troco voltou para a conta`:""}${x.proc?' · <span style="color:var(--waittx,#FFD58A);font-weight:700">o banco ainda está processando</span>':""}</small></span><span class="ivr-v"><b>${x.v>=0?"+":"−"}${money(Math.abs(x.v))}</b></span></div>`).join("")}</div>`:"";
  const grafR=finInvRendGraf(RE);
  return `<section class="fxsec"><div class="ivh"><div><div class="ivh-l">Investido</div><div class="ivh-n">${money(tot)}</div></div>${ganho>0.009?`<div class="ivh-g">+${money(ganho)}<small>de rendimento até agora</small></div>`:""}</div>
    <p class="ivst">${ini?`Você começou a investir em <b>${fdate(ini.d)}</b> e já aplicou <b>${money(aplicado)}</b>.`:""}${pend>0?` Destes, <b>${money(pend)}</b> (aplicados em ${finDM([...A].reverse().find(x=>proc.has(x.id))?.d||"")}) o banco ainda está processando, por isso o saldo no banco ainda está em ${money(noBanco)} por enquanto.`:""}${apMes>0.009?` Em ${finMesN[+ym.slice(5)-1]} você aplicou <b>${money(apMes)}</b>.`:""}</p></section>
   ${D.length?`<section class="fxsec"><div class="fxh"><h3>Seu investimento dia a dia</h3><span class="fxh-s">aplicações + rendimentos</span></div>${graf}</section>`:""}
   <section class="fxsec"><div class="fxh"><h3>Seus títulos</h3><span class="fxh-s">valor líquido, igual ao app do banco</span></div><div class="ivl">${titulos}</div></section>
   ${RE.length?`<section class="fxsec"><div class="fxh"><h3>Rendimento dia a dia</h3><span class="fxh-s">quanto o investimento cresceu sozinho</span></div>${grafR}</section>`:""}
   ${movs.length?`<section class="fxsec"><div class="fxh"><h3>Movimentações</h3><span class="fxh-s">aplicações e rendimentos</span></div>${lista}</section>`:""}`;}
/* histórico diário (doc invhist, gravado pelo robô) + o dado de hoje; rendimento = saldo − valor aplicado */
function finInvHist(){const H=Object.assign({},(getD("invhist")||{}).m||{});const I=finInvNu();
  if(I.length){const S=finSaldo();let dia=TODAY();try{if(S.u)dia=new Date(new Date(S.u).getTime()-3*3600e3).toISOString().slice(0,10);}catch(e){}
    if(!H[dia])H[dia]={s:I.reduce((a,x)=>a+(+x.saldo||0),0),o:I.reduce((a,x)=>a+(+x.orig||0),0)};}
  return Object.entries(H).filter(([d,x])=>x&&+x.o>0&&d<=TODAY()).sort((a,b)=>a[0].localeCompare(b[0])).map(([d,x])=>({d,r:Math.round((x.s-x.o)*100)/100}));}
/* quanto rendeu em cada dia em que o banco atualizou (o primeiro registro é o acumulado desde a primeira aplicação) */
function finInvRend(){const H=finInvHist();const A=finInvAplic();const ini=(A.find(x=>x.v>0)||{}).d;const out=[];let ant=0;
  H.forEach((h,i)=>{const v=Math.round((h.r-ant)*100)/100;ant=h.r;if(Math.abs(v)<0.005)return;out.push(i===0&&ini&&ini<h.d?{d:h.d,v,ini}:{d:h.d,v});});return out;}
/* barras do rendimento: por dia; com muitos dias junta por semana e depois por mês, para o gráfico se ajustar sozinho com o tempo */
function finInvRendGraf(RE){if(!RE.length)return "";if(RE.length<2)return `<p class="ivst">Até ${fdate(RE[0].d)} o investimento já rendeu <b>+${money(RE[0].v)}</b>. A partir de agora, cada dia em que o banco atualizar vira uma barra aqui, com a data e quanto rendeu.</p>`;let G=RE.map(r=>({k:r.d,lab:r.ini?`até ${finDM(r.d)}`:finDM(r.d),v:r.v,tip:r.ini?`De ${fdate(r.ini)} a ${fdate(r.d)}`:fdate(r.d)}));
  if(G.length>21){const span=Math.round((pd(RE[RE.length-1].d)-pd(RE[0].d))/864e5);const M={};
    RE.forEach(r=>{let k,lab;if(span>150){k=r.d.slice(0,7);lab=finAbrev[+k.slice(5)-1];}else{const dt=pd(r.d);const seg=addDays(r.d,-((dt.getDay()+6)%7));k=seg;lab=finDM(seg);}
      const g=(M[k]=M[k]||{k,lab,v:0,tip:lab});g.v+=r.v;});G=Object.values(M).sort((a,b)=>a.k.localeCompare(b.k));}
  const W=fxLarg(false),H=200,T=34,B=36,Lp=8,Rp=8,n=G.length,slot=(W-Lp-Rp)/n,bw=Math.min(46,slot*.62),mx=Math.max(...G.map(g=>Math.abs(g.v)),0.01);
  const y0=H-B,hh=v=>Math.max(3,Math.abs(v)/mx*(H-T-B));const cada=Math.max(1,Math.ceil(70/slot));
  return `<svg class="ivg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Rendimento do investimento por período">
   <line x1="${Lp}" x2="${W-Rp}" y1="${y0}" y2="${y0}" class="fx-gl"/>
   ${G.map((g,i)=>{const cx=Lp+slot*i+slot/2,h=hh(g.v),mostra=i%cada===0||i===n-1;return `<g><title>${g.tip}: ${g.v>=0?"+":"−"}${money(Math.abs(g.v))}</title>
     <rect x="${(cx-bw/2).toFixed(1)}" y="${(y0-h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="4" style="fill:${g.v>=0?"var(--fx-pos)":"var(--no,#FF6B7A)"}"/>
     ${mostra&&slot*cada>=66?`<text x="${cx.toFixed(1)}" y="${(y0-h-8).toFixed(1)}" class="fx-pv">${g.v>=0?"+":"−"}${money(Math.abs(g.v))}</text>`:""}
     ${mostra?`<text x="${cx.toFixed(1)}" y="${H-12}" class="fx-pm">${g.lab}</text>`:""}</g>`;}).join("")}</svg>`;}

function finBanco(b){if(b.c!=="exp")return b.desc||"";return b.descBanco||String(b.desc||"").replace(/\s*\(\d+x de [^)]*\)\s*$/,"");}
function finNome(b){if(b.c==="exp"){const k=finBkDe(b).find(x=>x.nomeUser);if(!k)return b.desc;const m=String(b.desc).match(/\((\d+x de [^)]*)\)\s*$/);return k.nomeUser+(m?` (${m[1]})`:"");}return b.nomeUser||b.desc;}
ACT.finRen=_x=>{const id=FINV(_x);const b=getD(id);if(!b)return;const at=(finBkDe(b).find(x=>x.nomeUser)||{}).nomeUser||b.nomeUser||"";
  sheet(`<h2>Renomear</h2><p class="small muted" style="margin:0 0 10px">No banco aparece como: <b>${esc(finBanco(b))}</b></p>
   <label class="fld"><span>Nome que você quer ver</span><input id="finRenI" maxlength="60" placeholder="Ex.: Fone Bluetooth, Presente da Rafa…" value="${esc(at)}"></label>
   <div class="btns"><button class="btn full" data-a="finRenOk" data-v="${esc(id)}">Salvar</button>${at?`<button class="btn ghost full" data-a="finRenOk" data-v="${esc(id)}|x">Voltar ao nome do banco</button>`:""}</div>`);
  setTimeout(()=>{const i=$("finRenI");if(i){i.focus();i.select();i.onkeydown=e=>{if(e.key==="Enter")ACT.finRenOk(id);};}},60);};
ACT.finRenOk=_x=>{const v0=FINV(_x);const [id,lim]=String(v0).split("|");const b=getD(id);if(!b)return;
  const n=lim==="x"?"":(($("finRenI")||{}).value||"").replace(/\s+/g," ").trim().slice(0,60);
  finBkDe(b).forEach(k=>{if(n)k.nomeUser=n;else delete k.nomeUser;save(k);});
  const ks=new Set(finBkDe(b).map(k=>k.id));const exps=b.c==="exp"?[b]:all("exp").filter(e=>(e.bks||[e.bk]).some(x=>ks.has(x)));
  exps.forEach(e=>{if(!e.descBanco)e.descBanco=finBanco(e);const m=String(e.desc).match(/\((\d+x de [^)]*)\)\s*$/);e.desc=(n||e.descBanco)+(m?` (${m[1]})`:"");save(e);});
  closeSheet();if(typeof MUF!=="undefined")MUF.key="";rr();toast("pencil",n?"Renomeado":"Nome do banco de volta",n||finBanco(b));};

/* ---------- painel ---------- */
function finPainel(grafMes){const F=finDados();const aba=["mes","ano","mov"].includes(VIEW.finT)?VIEW.finT:"mes";const saldo=F.ent-F.gasto;
  const pTot=F.pagar.reduce((a,c)=>a+(+c.valor||0),0),rTot=F.receber.reduce((a,c)=>a+(+c.valor||0),0);
  const tabs=`<div class="fin-top"><div class="fin-tabs" role="tablist">${[["mes","Mês"],["ano","Ano"],["mov","Movimentações"]].map(([k,l])=>`<button role="tab" aria-selected="${aba===k}" class="${aba===k?"on":""}" data-a="finT" data-v="${k}">${l}</button>`).join("")}</div>
    <span class="cmd-s fin-sync">${ic("landmark")} ${F.of.on?(F.of.sync?"banco atualizado "+new Date(F.of.sync).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):"esperando a primeira busca"):"Open Finance desligado (Ajustes)"}</span>${F.of.on?finAtuBtn():""}</div>${finIR(F)}`;
  let corpo="";
  if(aba==="mes"){const sub=["cartoes","contas","invest"].includes(VIEW.finSub)?VIEW.finSub:"cartoes";
    corpo=`${typeof finEdPrompt==="function"?finEdPrompt():""}${finHero(F)}
     ${VIEW.finVer==="gastos"?`<div class="fin-box fin-open"><div class="cmd-mh">${ic("arrow-up-right")} Gastos de ${finMesN[+F.ym.slice(5)-1]} até hoje<b class="r">${money(F.gasto)}</b></div>${F.S.length?F.S.slice().sort((a,b)=>b.d.localeCompare(a.d)||b.v-a.v).map(finLinha).join(""):`<div class="cmd-s">Nenhum gasto no banco este mês.</div>`}</div>`:""}
     ${VIEW.finVer==="entradas"?`<div class="fin-box fin-open"><div class="cmd-mh">${ic("arrow-down-left")} Entradas de ${finMesN[+F.ym.slice(5)-1]}<b class="r up">${money(F.ent)}</b></div>${F.E.length?F.E.slice().sort((a,b)=>b.d.localeCompare(a.d)).map(finLinha).join(""):`<div class="cmd-s">Nenhuma entrada no banco este mês.</div>`}</div>`:""}
     <div class="fin-g2">
      <div class="fin-box"><div class="cmd-mh">${ic("chart-line")} Gasto acumulado em ${finMesN[+F.ym.slice(5)-1]}</div>${finGrafMesPro(F)}</div>
      <div class="fin-box"><div class="cmd-mh">${ic("pie-chart")} Para onde foi o dinheiro</div>${finCatBars(F.cats,F.gasto,6)}<div class="cmd-s">Toque em “Gastei” no topo para ver e mudar a categoria de cada gasto.</div></div>
     </div>
     <div class="fin-box fx-tabsbox"><div class="fx-subt" role="tablist">${[["cartoes","credit-card","Cartões"],["contas","calendar-clock","Contas a pagar e receber"],["invest","trending-up","Investimentos"]].map(([k,i,l])=>`<button role="tab" aria-selected="${sub===k}" class="${sub===k?"on":""}" data-a="finSub" data-v="${k}">${ic(i)} ${l}</button>`).join("")}</div>
      ${sub==="cartoes"?finFatBox():sub==="contas"?finContasBox(F):finInvestBox()}</div>`;}
  else if(aba==="ano"){const pass=F.meses.filter(m=>!m.fut&&m.g>0);const totG=F.meses.reduce((a,m)=>a+m.g,0),totE=F.meses.reduce((a,m)=>a+m.e,0);
    const med=pass.length?totG/pass.length:0;const maior=pass.slice().sort((a,b)=>b.g-a.g)[0];const maxP=Math.max(1,...F.parcelas.map(p=>p.v));const totP=F.parcelas.reduce((a,p)=>a+p.v,0);
    corpo=`<div class="fin-kr">
      ${finKpi("Gasto em "+F.y,money(totG),pass.length?pass.length+(pass.length===1?" mês com dados do banco":" meses com dados do banco"):"sem dados ainda","")}
      ${finKpi("Entrou em "+F.y,money(totE),"entradas no banco","up")}
      ${finKpi("Média por mês",money(med),maior?`maior: ${finAbrev[+maior.k.slice(5)-1]} (${money(maior.g)})`:"","")}
      ${finKpi("Saldo do ano",(totE-totG<0?"−":"")+money(Math.abs(totE-totG)),"entradas − gastos",totE-totG<0?"dn":"up")}
     </div>
     <div class="fin-box"><div class="cmd-mh">${ic("bar-chart-3")} Mês a mês<span class="r fin-lg"><i class="bg"></i>gastos <i class="bp"></i>parcelas marcadas <i class="be"></i>entradas</span></div>${finBarrasAno(F.meses,F.ym)}
      <div class="cmd-s fin-note">Tudo vem do banco (Nubank e Mercado Pago), sem transferências entre as suas contas. Passe o mouse nas barras para ver os valores.</div></div>
     <div class="fin-g2">${typeof finSaudeBox==="function"?finSaudeBox():""}${typeof finRelBox==="function"?finRelBox():""}</div>
     <div class="fin-g2">
      <div class="fin-box"><div class="cmd-mh">${ic("pie-chart")} Categorias do ano</div>${finCatBars(F.catAno,totG,8)}${rTot?`<div class="cmd-s" style="margin-top:6px">A receber em aberto (editais e outros): <b class="up">${money(rTot)}</b></div>`:""}</div>
      ${typeof finParcelasBox==="function"&&finParcelasBox()?finParcelasBox():`<div class="fin-box"><div class="cmd-mh">${ic("calendar-clock")} Parcelas já marcadas no cartão<b class="r dn">${money(totP)}</b></div><div class="fin-prev">${F.parcelas.map(p=>`<div class="fin-pv"><span>${finAbrev[+p.k.slice(5)-1]}</span><span class="fin-cb"><b style="width:${(p.v/maxP*100).toFixed(1)}%;background:#FF8A7A"></b></span><b class="cmd-n">${p.v?money(p.v):"—"}</b></div>`).join("")}</div></div>`}
     </div>`;}
  else{F.L=F.L.filter(b=>b.d<=F.t);const int=F.L.filter(finInterno).length;
    corpo=`<div class="cmd-s fin-note">Tudo o que o banco trouxe em ${finMesN[+F.ym.slice(5)-1]} até hoje (as parcelas que ainda vão cair estão na aba Cartões). Movimentos internos (entre suas contas, caixinhas, reservas, fatura, investimento) ficam apagados e não entram nas contas. Se o app errou, toque em <b>é interno</b> ou <b>contar</b>.</div>
     <div class="fin-box">${F.L.length?F.L.map(finLinha).join(""):`<div class="cmd-s">Nada do banco este mês ainda.</div>`}
      <div class="cmd-s" style="margin-top:6px">${F.L.length} movimentações · ${int} internas · ${F.L.length-int} contam</div></div>`;}
  return tabs+corpo;}

ACT.finVer=_x=>{const v=FINV(_x);VIEW.finVer=VIEW.finVer===v?null:v;if(typeof MUF!=="undefined")MUF.key="";rr();};
ACT.finT=_x=>{const v=FINV(_x);VIEW.finVer=null;VIEW.finT=v;if(typeof MUF!=="undefined")MUF.key="";rr();};
ACT.finInt=_x=>{const id=FINV(_x);const b0=getD(id);if(!b0)return;
  if(b0.c==="exp"){const novo=!finExpInt(b0);(b0.bks||[b0.bk]).filter(Boolean).forEach(x=>{const k=getD(x);if(k){k.userInt=novo;save(k);}});if(typeof MUF!=="undefined")MUF.key="";rr();toast("landmark",novo?"Não conta mais como gasto":"Volta a contar",b0.desc||"");return;}
  const b=b0;b.userInt=!finInterno(b);save(b);if(typeof MUF!=="undefined")MUF.key="";rr();
  toast("landmark",b.userInt?"Marcado como movimento interno":"Volta a contar",b.desc);};
document.addEventListener("change",e=>{const s=e.target.closest&&e.target.closest("[data-fincat]");if(!s)return;const b=getD(s.dataset.fincat);if(!b)return;
  if(b.c==="exp"){b.cat=s.value;save(b);}else{b.catUser=s.value;save(b);}
  if(typeof MUF!=="undefined")MUF.key="";rr();});

/* com o banco ligado, o card de "gasto rápido" sai (no celular entra o resumo "Dinheiro do mês") */
if(typeof secGasto==="function"){const _sgFin=secGasto;secGasto=function(){return ofLigado()?"":_sgFin.apply(this,arguments);};}

/* quando chega versão nova do app, recarrega sozinho uma vez (evita ficar preso na versão antiga) */
try{if("serviceWorker" in navigator&&navigator.serviceWorker.controller){let _muRec=false;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(_muRec)return;_muRec=true;location.reload();});navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).catch(()=>{});}}catch(e){}

/* limite anual (IR): soma só o que parece rendimento tributável (pagamento por trabalho/serviço).
   Fica de fora: família, namorada, reembolsos/estornos, vendas de coisas usadas (Enjoei). Cada pagador pode ser marcado à mão. */
function finIRLim(){return +((getD("finir")||{}).lim)||60000;}
function finIRPag(b){return finNorm(b.nomeUser||b.desc).replace(/transferencia (pix )?recebida\|?|pix recebido|transferencia recebida|\d[\d.\-\/]*/g," ").replace(/\s+/g," ").trim()||"sem nome";}
function finIRAuto(k,b){const n=finNorm(b.desc||"");
  if(/reembolso|estorno|devolu|credito em conta|cashback/.test(n))return [false,"reembolso ou estorno"];
  if(/praciano/.test(k))return [false,"família"];
  if(/rafaelly/.test(k))return [false,"namorada"];
  if(/enjoei/.test(k))return [false,"venda de coisa usada"];
  if(k==="sem nome")return [false,"sem nome do pagador"];
  return [true,"pagamento recebido"];}
function finIRDados(y){const o=((getD("finir")||{}).p)||{};const P={};
  for(let i=1;i<=12;i++){const m=y+"-"+String(i).padStart(2,"0");(typeof finEnt==="function"?finEnt(m):[]).forEach(b=>{const k=finIRPag(b);const g=(P[k]=P[k]||{k,v:0,n:0,auto:finIRAuto(k,b)});g.v+=+b.v||0;g.n++;});}
  const L=Object.values(P).map(g=>({...g,conta:k=>0,c:o[g.k]!==undefined?!!o[g.k]:g.auto[0],man:o[g.k]!==undefined})).sort((a,b)=>b.v-a.v);
  return {L,trib:L.filter(g=>g.c).reduce((a,g)=>a+g.v,0),tot:L.reduce((a,g)=>a+g.v,0)};}
function finIR(F){const D=finIRDados(F.y),tot=Math.round(D.trib*100)/100,lim=finIRLim(),falta=lim-tot,pct=Math.min(100,tot/lim*100);
  const cor=falta<0?"var(--no,#FF6B7A)":pct>=85?"var(--wait,#F5B23D)":"var(--ink,#E8EAF2)";
  return `<button class="firb" data-a="finIRVer" title="Ver e ajustar o que conta">
    <span class="firt">${falta>=0?`Faltam <b style="color:${cor}">${money(falta)}</b> de rendimentos tributáveis para chegar a ${money(lim).replace(/,00$/,"")} em ${F.y}`:`Você passou <b style="color:${cor}">${money(-falta)}</b> do limite de ${money(lim).replace(/,00$/,"")} em ${F.y}`}</span>
    <span class="firp" aria-hidden="true"><i style="width:${pct.toFixed(1)}%;background:${cor}"></i></span><span class="firs">${money(tot)} tributáveis · de ${money(D.tot)} que entraram · ajustar</span></button>`;}
ACT.finIRVer=()=>{const y=(finDados().y)||TODAY().slice(0,4);const D=finIRDados(y);
  sheet(`<div class="fxsheet"><h2>Rendimentos tributáveis de ${y}</h2>
   <p class="firh">Conta como rendimento o que você recebeu por trabalho ou serviço (cachê, freela, bolsa com contrapartida…). Fica de fora dinheiro de família, presentes, reembolsos e venda de coisas usadas. Toque em um pagador para mudar.</p>
   <div class="firsum"><span>Contando <b>${money(D.trib)}</b> de ${money(D.tot)}</span><button class="btn ghost sm" data-a="finIREd">Limite: ${money(finIRLim()).replace(/,00$/,"")}</button></div>
   <div class="firl">${D.L.map(g=>`<button class="firi ${g.c?"on":""}" data-a="finIRTog" data-v="${esc(g.k)}" aria-pressed="${g.c}"><span class="firc">${g.c?"✓":""}</span><span class="firn"><b>${esc(g.k.replace(/\b\w/g,c=>c.toUpperCase()))}</b><small>${g.n} ${g.n===1?"entrada":"entradas"} · ${g.man?"marcado por você":g.auto[1]}</small></span><span class="firv">${money(g.v)}</span></button>`).join("")}</div>
   <button class="btn" style="width:100%;margin-top:12px" data-a="finIRFecha">Pronto</button></div>`);};
ACT.finIRTog=_x=>{const k=FINV(_x);const y=(finDados().y);const g=finIRDados(y).L.find(x=>x.k===k);if(!g)return;const d=getD("finir")||{id:"finir",c:"finir"};const p={...(d.p||{})};
  const novo=!g.c;if(novo===g.auto[0])delete p[k];else p[k]=novo;save({...d,id:"finir",c:"finir",p});ACT.finIRVer();if(typeof MUF!=="undefined")MUF.key="";};
ACT.finIRFecha=()=>{closeSheet();if(typeof MUF!=="undefined")MUF.key="";rr();};
ACT.finIREd=()=>{const v=prompt("Limite de rendimentos tributáveis no ano (R$):",String(finIRLim()));if(v==null)return;const n=+String(v).replace(/[^\d,]/g,"").replace(",",".");if(!(n>0))return;
  save({...(getD("finir")||{}),id:"finir",c:"finir",lim:n});ACT.finIRVer();};
(function(){if(document.getElementById("fircss"))return;const st=document.createElement("style");st.id="fircss";st.textContent=`
.firb{display:grid;grid-template-columns:1fr auto;gap:6px 14px;align-items:center;width:100%;margin:10px 0 2px;padding:10px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.07);background:rgba(255,255,255,.025);color:var(--soft,#B4BACB);font:500 .88rem/1.3 var(--body);text-align:left;cursor:pointer}
.firb:hover,.firb:focus-visible{border-color:rgba(255,255,255,.18);outline:none}.firt b{font-weight:800}
.firp{grid-column:1/-1;height:6px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden;order:3}.firp i{display:block;height:100%;border-radius:99px}
.firs{font-size:.8rem;color:var(--faint,#8189A3);white-space:nowrap}
.firh{color:var(--soft,#B4BACB);font-size:.9rem;line-height:1.45;margin:4px 0 12px}.firsum{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;color:var(--soft,#B4BACB)}.firsum b{color:var(--ink,#E8EAF2)}
.firl{display:flex;flex-direction:column;gap:6px;max-height:55vh;overflow:auto}
.firi{display:grid;grid-template-columns:24px 1fr auto;gap:10px;align-items:center;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.07);background:transparent;color:var(--ink,#E8EAF2);text-align:left;cursor:pointer;font:500 .92rem/1.3 var(--body)}
.firi small{display:block;color:var(--faint,#8189A3);font-size:.8rem}.firi:not(.on){opacity:.6}.firi:hover{border-color:rgba(255,255,255,.2)}
.firc{width:22px;height:22px;border-radius:6px;border:2px solid #A3AABF;display:grid;place-items:center;color:#0B0D12;font-weight:800}.firi.on .firc{background:#7CFFB2;border-color:#7CFFB2}.firv{font-weight:800}`;document.head.appendChild(st);})();

/* "Buscar agora": o robô (que roda a cada 5 min) vê o pedido e traz na hora o que a Pluggy já recebeu do banco.
   A Pluggy (MeuPluggy) lê o banco 1 vez por dia; mostramos quando foi a última e quando será a próxima. */
function finSincTxt(){const S=(((getD("pluggy")||{}).sincs)||[]).filter(x=>x&&x.last);if(!S.length)return "";const f=t=>new Date(t).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
  const last=Math.min(...S.map(x=>x.last)),nx=S.map(x=>x.next).filter(Boolean);return `banco lido pela Pluggy em ${f(last)}${nx.length?` · próxima leitura ${f(Math.min(...nx))}`:""}`;}
function finAtuBtn(){const p=getD("ofpedido")||{};const pend=p.em>(p.feito||0)&&Date.now()-p.em<20*60e3;const t=finSincTxt();
  return (pend?`<span class="fatu on" role="status">${ic("refresh-cw")} buscando… (até ~10 min)</span>`:`<button class="fatu" data-a="finAtualizar" title="Traz agora o que a Pluggy já recebeu do banco">${ic("refresh-cw")} Buscar agora</button>`)+(t?`<span class="fsinc">${t}</span>`:"");}
ACT.finAtualizar=()=>{const p=getD("ofpedido")||{};save({...p,id:"ofpedido",c:"ofpedido",em:Date.now()});if(typeof toast==="function")toast("Pedido enviado. Chega em até ~10 minutos.");if(typeof MUF!=="undefined")MUF.key="";rr();};
(function(){if(document.getElementById("fatucss"))return;const st=document.createElement("style");st.id="fatucss";st.textContent=`
.fatu{display:inline-flex;align-items:center;gap:6px;margin-left:10px;padding:5px 11px;border-radius:99px;border:1px solid rgba(255,255,255,.14);background:transparent;color:var(--ink,#E8EAF2);font:600 .8rem/1 var(--body);cursor:pointer}
.fatu:hover,.fatu:focus-visible{border-color:var(--acc,#7CFFB2);outline:none}.fatu svg{width:14px;height:14px}
.fatu.on{cursor:default;color:var(--wait,#F5B23D);border-color:rgba(245,178,61,.35)}.fatu.on svg{animation:fatugi 1.2s linear infinite}
@keyframes fatugi{to{transform:rotate(360deg)}}
.fsinc{flex-basis:100%;text-align:right;font-size:.75rem;color:var(--faint,#8189A3);margin-top:4px}`;document.head.appendChild(st);})();
