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
function finCatBars(obj,tot,max=7){const L=Object.entries(obj).sort((a,b)=>b[1]-a[1]);const top=L.slice(0,max),resto=L.slice(max).reduce((a,x)=>a+x[1],0);if(resto)top.push([`Demais (${L.length-max})`,resto]);
  if(!top.length)return `<div class="cmd-s">Nenhum gasto do banco ainda.</div>`;const m=top[0][1]||1;
  return `<div class="fin-cats">${top.map(([c,v])=>`<div class="fin-cat"><span class="fin-cn"><i style="background:${finCor(c)}"></i>${esc(c)}</span><span class="fin-cb"><b style="width:${(v/m*100).toFixed(1)}%;background:${finCor(c)}"></b></span><span class="fin-cv">${money(v)}<small>${tot?Math.round(v/tot*100):0}%</small></span></div>`).join("")}</div>`;}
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
   <b class="cmd-n ${int?"":b.tipo==="saida"?"dn":"up"}">${b.tipo==="saida"?"−":"+"}${money(b.v)}</b>
   <button class="lk small" data-a="finRen" data-v="${esc(b.id)}" title="Renomear" aria-label="Renomear">${ic("pencil")}</button>
   <button class="lk small" data-a="finInt" data-v="${esc(b.id)}" title="${int?"Contar de novo como gasto/entrada":"Não é gasto nem entrada: é dinheiro meu indo de um lugar para outro"}">${int?"contar":"é interno"}</button></div>`;}

/* nome que você deu (vale em todo o app); o nome do banco fica embaixo, pequeno */
function finBkDe(b){if(b.c==="exp")return (b.bks||[b.bk]).filter(Boolean).map(getD).filter(Boolean);
  if(b.cartao&&(b.parcTot||0)>1){const k=x=>(x.conta||"")+"|"+(x.compraTs||x.compra||"")+"|"+x.parcTot;const L=all("bk").filter(x=>x.parcTot===b.parcTot&&k(x)===k(b));if(L.length)return L;}
  return [b];}
/* estilos do quadro de faturas embutidos (não dependem do cache do CSS) */
(function(){try{if(document.getElementById("fxcss"))return;const st=document.createElement("style");st.id="fxcss";st.textContent="\n.fh{padding:18px 20px;border-radius:16px;border:1px solid var(--line,#2a2f3a);background:linear-gradient(135deg,rgba(124,255,178,.08),rgba(56,189,248,.04));margin-bottom:14px}\n.fh-alto{background:linear-gradient(135deg,rgba(245,158,11,.12),rgba(245,158,11,.03))}.fh-over{background:linear-gradient(135deg,rgba(248,113,113,.14),rgba(248,113,113,.03))}\n.fh-f{font-size:1.25rem;line-height:1.4;margin:0 0 6px;font-weight:500}.fh-f b{font-weight:800}\n.fh-s{font-size:.78rem;opacity:.75;margin-bottom:14px}.fh-s .lk{padding:0;font-size:.78rem}\n.fh-k{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}\n.fh-c{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:12px 14px;border-radius:12px;border:1px solid var(--line,#2a2f3a);background:rgba(0,0,0,.18);color:inherit;font:inherit;text-align:left;cursor:pointer;min-width:0}\n.fh-c:hover{border-color:currentColor}.fh-c small{font-size:.7rem;opacity:.65;text-transform:uppercase;letter-spacing:.05em}.fh-c b{font-size:1.35rem;font-weight:800;font-variant-numeric:tabular-nums}\n.fh-c span{font-size:.72rem;opacity:.6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}\n@media(max-width:640px){.fh-k{grid-template-columns:1fr}.fh-f{font-size:1.05rem}}\n.fx-tabsbox{padding-top:10px}.fx-subt{display:flex;gap:4px;border-bottom:1px solid var(--line,#2a2f3a);margin:0 0 14px}\n.fx-subt button{display:inline-flex;align-items:center;gap:6px;border:0;background:transparent;color:inherit;font:inherit;font-weight:600;font-size:.88rem;padding:10px 14px;cursor:pointer;opacity:.6;border-bottom:2px solid transparent;margin-bottom:-1px}\n.fx-subt button svg{width:16px;height:16px}.fx-subt button.on{opacity:1;border-bottom-color:currentColor}\n.fx-lim{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px 16px;margin:4px 0 10px}\n.fx-lim div{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;align-items:center;font-size:.75rem}.fx-lim i{height:5px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden;display:block}\n.fx-lim i b{display:block;height:100%}.fx-lim small{grid-column:1/-1;opacity:.6}\n.ct-tl{display:flex;flex-direction:column}.ct-d{display:grid;grid-template-columns:70px 1fr;gap:12px;padding:8px 0;border-top:1px solid var(--line,#2a2f3a)}.ct-d:first-child{border-top:0}\n.ct-dt b{display:block;font-size:.9rem}.ct-dt small{font-size:.7rem;opacity:.6}\n.ct-i{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;padding:4px 0;font-size:.85rem}\n.ct-n{min-width:0}.ct-n b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}.ct-n small{display:block;font-size:.72rem;opacity:.55;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.ct-dot{width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.25);margin:0 6px}.ct-dot.o{background:var(--no,#f87171)}.ct-dot.i{background:var(--ok,#4ade80)}\n.ct-i.mut,.iv-row.mut{opacity:.5}\n.ct-inc{margin-top:12px;border-top:1px solid var(--line,#2a2f3a);padding-top:10px}.ct-inc summary{cursor:pointer;display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline;list-style:none}\n.ct-inc summary::-webkit-details-marker{display:none}.ct-inc summary span{font-weight:700}.ct-inc summary span::before{content:\"\u25b8 \";opacity:.5}.ct-inc[open] summary span::before{content:\"\u25be \"}\n.ct-inc summary small{flex-basis:100%;font-size:.72rem;opacity:.6}.ct-inc summary b{opacity:.7}\n.iv-n .lk.small{font-size:inherit;padding:0;opacity:.9}.iv-meta{display:block;height:5px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden;margin:4px 0 3px}.iv-meta i{display:block;height:100%;background:var(--ok,#4ade80)}\n"+"\n.iv-bars{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;align-items:end;height:96px}\n.iv-bars div{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px;height:100%}\n.iv-bars b{width:70%;max-width:34px;border-radius:5px 5px 2px 2px;background:var(--ok,#4ade80);opacity:.85}\n.iv-bars small{font-size:.66rem;opacity:.6;text-transform:uppercase}.iv-bars em{font-style:normal;font-size:.66rem;opacity:.8;font-variant-numeric:tabular-nums}\n.iv-l{margin-top:12px}.iv-row{display:grid;grid-template-columns:30px minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--line,#2a2f3a)}\n.iv-ic{width:30px;height:30px;border-radius:8px;display:grid;place-items:center;background:rgba(255,255,255,.06)}.iv-ic svg{width:16px;height:16px}\n.iv-n{min-width:0}.iv-n b{display:block;font-size:.86rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.iv-n small{display:block;font-size:.72rem;opacity:.6}\n.iv-v{text-align:right}.iv-v b{display:block;font-variant-numeric:tabular-nums}.iv-v small{font-size:.72rem}\n"+"\n.fx-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px}\n.fx-mes{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:12px}\n.fx-mes button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:8px 10px;border-radius:10px;border:1px solid var(--line,#2a2f3a);background:transparent;color:inherit;font:inherit;cursor:pointer;opacity:.75;text-align:left}\n.fx-mes button small{font-size:.68rem;text-transform:uppercase;letter-spacing:.06em;opacity:.7}.fx-mes button b{font-size:.92rem;font-variant-numeric:tabular-nums}\n.fx-mes button.on{opacity:1;border-color:currentColor;background:rgba(255,255,255,.06)}.fx-mes button:hover{opacity:1}\n.fx-lb{font-size:.72rem;opacity:.65;text-transform:uppercase;letter-spacing:.05em}\n.fc2{display:flex;flex-direction:column;gap:10px}.fc2-h{display:flex;align-items:center;gap:8px;font-size:.8rem;opacity:.9}\n.fc2-m small{font-size:.72rem;opacity:.65;text-transform:uppercase;letter-spacing:.05em}.fc2-v{font-size:1.7rem;font-weight:800;letter-spacing:-.02em;line-height:1.15}\n.fc2-m span{display:block;font-size:.75rem;opacity:.7;margin-top:2px}\n.fc2-n{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.fc2-n div{padding:6px 8px;border-radius:8px;background:rgba(255,255,255,.04)}\n.fc2-n small{display:block;font-size:.66rem;opacity:.6;text-transform:uppercase}.fc2-n b{font-size:.82rem;font-variant-numeric:tabular-nums}\n.fc2-l{height:5px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden}.fc2-l i{display:block;height:100%}\n.fc2-lt{font-size:.72rem;opacity:.6;margin-top:-4px}\n"+"/* faturas do m\u00eas v105 */\n.fx-top{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:4px 0 10px}\n.fx-v{font-size:1.6rem;font-weight:800;letter-spacing:-.02em;line-height:1.1}\n.fx-i{font-size:.75rem;opacity:.7;margin-top:4px;line-height:1.5}\n.fx-dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px;vertical-align:0}\n.fx-seg{display:inline-flex;gap:2px;padding:3px;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid var(--line,#2a2f3a)}\n.fx-seg button{display:inline-flex;align-items:center;gap:6px;border:0;background:transparent;color:inherit;font:inherit;font-size:.78rem;font-weight:600;padding:6px 10px;border-radius:7px;cursor:pointer;opacity:.7}\n.fx-seg button i{width:8px;height:8px;border-radius:50%}\n.fx-seg button.on{background:rgba(255,255,255,.1);opacity:1}\n.fx-seg button:hover{opacity:1}\n.fx-bar{display:flex;gap:3px;height:8px;border-radius:99px;overflow:hidden;margin-bottom:6px}\n.fx-bar i{cursor:pointer;transition:opacity .2s}\n.fx-l .fin-tx:first-child{border-top:0}\n.fx-more{margin-top:6px}\n\n.fx-row{display:grid;grid-template-columns:42px minmax(0,1fr) auto 32px;align-items:center;gap:10px;padding:7px 0;border-top:1px solid var(--line,#2a2f3a);font-size:.84rem}\n.fx-row:first-child{border-top:0}.fx-d{opacity:.55;font-variant-numeric:tabular-nums;font-size:.78rem}\n.fx-n{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}\n.fx-n em{font-style:normal;font-weight:700;font-size:.68rem;opacity:.75;margin-left:6px;padding:1px 6px;border-radius:99px;background:rgba(255,255,255,.08)}\n.fx-n small{display:block;font-weight:400;opacity:.5;font-size:.72rem;overflow:hidden;text-overflow:ellipsis}\n.fx-val{font-variant-numeric:tabular-nums;white-space:nowrap}\n.fx-ed{width:30px;height:30px;opacity:.45}.fx-row:hover .fx-ed,.fx-ed:focus-visible{opacity:1}\n";document.head.appendChild(st);}catch(e){}})();
function finFatLinha(b){const p=String(b.desc).match(/(\d{1,2})\s*\/\s*(\d{1,2})\s*$/);const n=finNome(b).replace(/\s*\d{1,2}\s*\/\s*\d{1,2}\s*$/,"");
  return `<div class="fx-row"><span class="fx-d">${fdate(b.d).slice(0,5)}</span><span class="fx-n" title="${esc(finBanco(b))}">${esc(n)}${p?`<em>${p[1]}/${p[2]}</em>`:""}<small>${esc(finConta(b.conta).replace(/ · cartão$/,""))}</small></span><b class="fx-val"${b.v<0?' style="color:var(--ok,#4ade80)"':""}>${b.v<0?"−"+money(-b.v):money(b.v)}</b><button class="ib fx-ed" data-a="finRen" data-v="${esc(b.id)}" title="Renomear" aria-label="Renomear ${esc(n)}">${ic("pencil")}</button></div>`;}
/* ---------- topo: uma frase + 3 números ---------- */
function finPrevisao(F){const fixo=b=>/moradia|contas|educa/i.test(b.cat||"")||+b.v>=250||/sefaz|boleto|pagamento efetuado|aluguel/i.test((b.descBanco||"")+" "+(b.desc||""));
  const um=F.S.filter(fixo).reduce((a,b)=>a+(+b.v||0),0),dia=F.gasto-um;return F.dia>=3?um+dia/F.dia*F.ult:F.gasto;}
function finAPagar(){let P=[];try{P=finProximos();}catch(e){}const fim=TODAY().slice(0,8)+"31";return P.filter(p=>!p.pago&&p.v>0.009&&(!p.d||p.d<=fim));}
function finGuardado(){const S=(typeof finSaldo==="function"?finSaldo():{})||{};return (S.invest||[]).reduce((a,x)=>a+(+x.saldo||0),0)+(S.caixinhas||[]).reduce((a,x)=>a+(+x.saldo||0),0);}
function finHero(F){const lim=typeof finLimite==="function"?finLimite(F.ym):0;const mesN=finMesN[+F.ym.slice(5)-1];const diasR=F.ult-F.dia+1;
  const resta=lim?lim-F.gasto:0,porDia=lim?resta/diasR:0,prev=finPrevisao(F);const cap=mesN[0].toUpperCase()+mesN.slice(1);
  const st=!lim?"":resta<0?"over":F.gasto/lim>=.8||prev>lim?"alto":"ok";
  const frase=!lim?`Defina um limite para ${mesN} e eu digo quanto ainda dá para gastar por dia.`
    :resta<0?`${cap} <b>passou do limite</b> em ${money(-resta)}. Segure os gastos até o dia ${F.ult}.`
    :`${cap} está <b>${st==="ok"?"dentro do limite":"perto do limite"}</b>. Você ainda pode gastar <b>${money(resta)}</b> até o dia ${F.ult} (${money(porDia)} por dia).`;
  const AP=finAPagar(),ap=AP.reduce((a,p)=>a+p.v,0),prox=AP.slice().sort((a,b)=>(a.d||"9").localeCompare(b.d||"9"))[0];const g=finGuardado();
  return `<div class="fh fh-${st||"sem"}"><p class="fh-f">${frase}</p>
   <div class="fh-s">${lim?`Previsão para o mês: <b>${money(prev)}</b> de ${money(lim)} de limite · `:""}<button class="lk small" data-a="finLimEd">${lim?"mudar limite":"definir limite"}</button> · entrou ${money(F.ent)} <button class="lk small" data-a="finVer" data-v="entradas">ver</button></div>
   <div class="fh-k">
    <button class="fh-c" data-a="finVer" data-v="gastos"><small>Gastei</small><b>${money(F.gasto)}</b><span>${F.S.length} gastos · ver lista</span></button>
    <button class="fh-c" data-a="finSub" data-v="contas"><small>Ainda vou pagar</small><b>${money(ap)}</b><span>${prox?`${esc(prox.n)} · ${prox.d?finDM(prox.d):"sem data"}`:"nada até o fim do mês"}</span></button>
    <button class="fh-c" data-a="finSub" data-v="invest"><small>Guardado</small><b class="up">${money(g)}</b><span>investimentos e caixinhas</span></button>
   </div></div>`;}
ACT.finSub=_x=>{VIEW.finSub=FINV(_x);if(typeof MUF!=="undefined")MUF.key="";rr();setTimeout(()=>{const e=document.querySelector(".fx-tabsbox");e&&e.scrollIntoView({behavior:"smooth",block:"start"});},80);};
ACT.finLimEd=()=>{const ym=TODAY().slice(0,7);const at=typeof finLimite==="function"?finLimite(ym):0;
  sheet(`<h2>Limite de ${finMesN[+ym.slice(5)-1]}</h2><label class="fld"><span>Quanto você quer gastar no mês, no máximo?</span><input id="finLimI" inputmode="decimal" value="${at?String(at).replace(".",","):""}" placeholder="Ex.: 2.000"></label>
   <div class="btns">${[1000,1500,2000,2500,3000].map(v=>`<button class="btn ghost" data-a="finLimOk" data-v="${v}">${money(v).replace(",00","")}</button>`).join("")}<button class="btn full" data-a="finLimOk" data-v="campo">Salvar</button></div>`);};
ACT.finLimOk=_x=>{const v0=FINV(_x);const v=v0==="campo"?+String(($("finLimI")||{}).value||"").replace(/\./g,"").replace(",","."):+v0;if(!(v>0))return;
  const ym=TODAY().slice(0,7);const D=getD("finlim")||{id:"finlim",c:"finlim",m:{}};D.m={...(D.m||{}),[ym]:v};D.padrao=v;save(D);closeSheet();if(typeof MUF!=="undefined")MUF.key="";rr();toast("check","Limite salvo",money(v));};

/* ---------- contas: linha do tempo dos próximos 30 dias ---------- */
function finContasBox(F){const t=TODAY(),ate=addDays(t,30);let P=[];try{P=finProximos();}catch(e){}
  const pg=P.filter(p=>!p.pago&&p.v>0.009&&p.d&&p.d<=ate).map(p=>({d:p.d,n:p.n,sub:p.sub||"",v:-p.v,banco:p.banco}));
  const certo=F.receber.filter(c=>c.venc&&!c.semData&&c.venc<=ate).map(c=>({d:c.venc,n:c.desc||c.quem||"A receber",sub:c.quem&&c.desc!==c.quem?c.quem:"",v:+c.valor||0,id:c.id}));
  const incerto=F.receber.filter(c=>c.semData||!c.venc||c.venc>ate);
  const L=pg.concat(certo).sort((a,b)=>a.d.localeCompare(b.d));const ent=certo.reduce((a,x)=>a+x.v,0),sai=pg.reduce((a,x)=>a-x.v,0);
  const dias={};L.forEach(x=>(dias[x.d]=dias[x.d]||[]).push(x));
  const quando=d=>{const n=Math.round((pd(d)-pd(t))/864e5);return n<0?"atrasado":n===0?"hoje":n===1?"amanhã":`em ${n} dias`;};
  const vazio=`<div class="cmd-s">Nada com data nos próximos 30 dias.</div>`;
  return `<div class="fx-top"><div><small class="fx-lb">Próximos 30 dias</small><div class="fx-v"><span class="dn">−${money(sai)}</span> <span style="opacity:.35">·</span> <span class="up">+${money(ent)}</span></div><div class="fx-i">sai: faturas e contas · entra: só o que tem data certa</div></div></div>
   <div class="ct-tl">${Object.keys(dias).length?Object.entries(dias).map(([d,xs])=>`<div class="ct-d"><div class="ct-dt"><b>${finDM(d)}</b><small>${quando(d)}</small></div><div class="ct-its">${xs.map(x=>`<div class="ct-i">${x.banco?finBadge(x.banco):`<span class="ct-dot ${x.v<0?"o":"i"}"></span>`}<span class="ct-n"><b>${esc(x.n)}</b>${x.sub?`<small>${esc(x.sub)}</small>`:""}</span><b class="${x.v<0?"dn":"up"}">${x.v<0?"−":"+"}${money(Math.abs(x.v))}</b></div>`).join("")}</div></div>`).join(""):vazio}</div>
   ${incerto.length?`<details class="ct-inc"><summary><span>Sem data confirmada</span><b>${money(incerto.reduce((a,c)=>a+(+c.valor||0),0))}</b><small>${incerto.length} ${incerto.length===1?"valor":"valores"} de editais contemplados e trabalhos, ainda sem dia para cair. Não conte com isso ainda.</small></summary>
     ${incerto.map(c=>`<div class="ct-i mut"><span class="ct-dot"></span><span class="ct-n"><b>${esc(c.desc||c.quem||"")}</b><small>${c.venc?"previsto "+finDM(c.venc):"sem previsão"}</small></span><b>${money(+c.valor||0)}</b></div>`).join("")}</details>`:""}
   <details class="ct-inc"><summary><span>Contas fixas e avisos</span><small>aluguel e outras contas que se repetem todo mês</small></summary>${typeof finPagarBox==="function"?finPagarBox().replace('<div class="fin-box">','<div>'):""}</details>`;}
/* investimentos: Tesouro (Nubank Invest) + caixinhas; aplicações por mês vêm do extrato do banco */
function finMeta(n){const D=getD("finmetas");return D&&D.m?+D.m[n]||0:0;}
ACT.finMetaEd=_x=>{const n=FINV(_x);const at=finMeta(n);sheet(`<h2>Meta: ${esc(n)}</h2><label class="fld"><span>Quanto você quer juntar nessa caixinha?</span><input id="finMetaI" inputmode="decimal" value="${at?String(at).replace(".",","):""}" placeholder="Ex.: 4.000"></label><div class="btns"><button class="btn full" data-a="finMetaOk" data-v="${esc(n)}">Salvar</button>${at?`<button class="btn ghost full" data-a="finMetaOk" data-v="${esc(n)}|x">Tirar a meta</button>`:""}</div>`);};
ACT.finMetaOk=_x=>{const [n,x]=String(FINV(_x)).split("|");const v=x?0:+String(($("finMetaI")||{}).value||"").replace(/\./g,"").replace(",",".");const D=getD("finmetas")||{id:"finmetas",c:"finmetas",m:{}};D.m={...(D.m||{})};if(v>0)D.m[n]=v;else delete D.m[n];save(D);closeSheet();if(typeof MUF!=="undefined")MUF.key="";rr();};
function finInvestBox(){const S=(typeof finSaldo==="function"?finSaldo():{})||{};const I=(S.invest||[]).filter(x=>(+x.saldo||0)>0),Cx=(S.caixinhas||[]);
  const ap=all("bk").filter(b=>b.tipo==="saida"&&/aplica[cç][aã]o|tesouro direto|compra de t[ií]tulo/i.test(finNorm?finNorm(b.desc):b.desc)&&!/caixinha|reservad/i.test(b.desc));
  const rs=all("bk").filter(b=>b.tipo==="entrada"&&/resgate|valor recebido de investimentos|venda de t[ií]tulo/i.test(b.desc));
  if(!I.length&&!Cx.some(c=>c.saldo>0))return `<div class="cmd-mh">${ic("trending-up")} Investimentos</div><div class="cmd-s">Nenhum investimento encontrado no banco ainda.</div>`;
  const G={};I.forEach(x=>{const k=x.banco+"|"+x.nome;const g=(G[k]=G[k]||{banco:x.banco,nome:x.nome,tipo:x.tipo,saldo:0,bruto:0,orig:0,n:0,vence:x.vence||"",taxa:x.taxa||""});g.saldo+=+x.saldo||0;g.bruto+=+x.bruto||+x.saldo||0;g.orig+=+x.orig||0;g.n++;});
  const L=Object.values(G);const totI=L.reduce((a,g)=>a+g.saldo,0),totC=Cx.reduce((a,c)=>a+(+c.saldo||0),0),tot=totI+totC;
  const ym=TODAY().slice(0,7),mes=ap.filter(b=>b.d.startsWith(ym)).reduce((a,b)=>a+(+b.v||0),0);
  const M=[];for(let i=5;i>=0;i--){const k=finAddMes(ym+"-01",-i).slice(0,7);M.push({k,v:ap.filter(b=>b.d.startsWith(k)).reduce((a,b)=>a+(+b.v||0),0)-rs.filter(b=>b.d.startsWith(k)).reduce((a,b)=>a+(+b.v||0),0)});}
  const mx=Math.max(1,...M.map(m=>Math.abs(m.v)));
  const barras=`<div class="iv-bars" role="img" aria-label="Quanto você aplicou por mês">${M.map(m=>`<div title="${finMesN[+m.k.slice(5)-1]}: ${money(m.v)}"><b style="height:${Math.max(3,Math.abs(m.v)/mx*56).toFixed(0)}px;${m.v<0?"background:var(--no)":""}"></b><small>${finAbrev[+m.k.slice(5)-1]}</small><em>${m.v?money(m.v).replace(/,\d\d$/,""):"–"}</em></div>`).join("")}</div>`;
  const linhas=L.map(g=>{const ganho=g.orig?g.saldo-g.orig:null;return `<div class="iv-row"><span class="iv-ic">${ic("landmark")}</span><span class="iv-n"><b>${esc(g.nome)}</b><small>${esc(g.banco)}${g.taxa?" · "+esc(g.taxa):""}${g.vence?" · vence "+fdate(g.vence).slice(3):""}${g.n>1?` · ${g.n} aplicações`:""}</small></span><span class="iv-v"><b>${money(g.saldo)}</b>${ganho!=null?`<small class="${ganho>=0?"up":"dn"}">${ganho>=0?"+":""}${money(ganho)} rendeu</small>`:""}</span></div>`;}).join("")
   +Cx.slice().sort((a,b)=>(b.saldo||0)-(a.saldo||0)).map(c=>{const meta=finMeta(c.nome);const pc=meta?Math.min(100,(+c.saldo||0)/meta*100):0;return `<div class="iv-row${c.saldo>0||meta?"":" mut"}"><span class="iv-ic">${ic("piggy-bank")}</span><span class="iv-n"><b>${esc(c.nome)}</b>${meta?`<span class="iv-meta"><i style="width:${pc.toFixed(0)}%"></i></span><small>${Math.round(pc)}% de ${money(meta)} · <button class="lk small" data-a="finMetaEd" data-v="${esc(c.nome)}">mudar meta</button></small>`:`<small>caixinha · ${esc(c.banco)} · <button class="lk small" data-a="finMetaEd" data-v="${esc(c.nome)}">definir meta</button></small>`}</span><span class="iv-v"><b>${money(+c.saldo||0)}</b></span></div>`;}).join("");
  const vazias=Cx.filter(c=>!(c.saldo>0)).length;
  return `<div class="iv-top"><div><small class="fx-lb">Você tem guardado</small><div class="fx-v">${money(tot)}</div><div class="fx-i">${money(totI)} investido · ${money(totC)} em caixinhas${mes?` · <b class="up">+${money(mes)} aplicado em ${finMesN[+ym.slice(5)-1]}</b>`:""}</div></div></div>
   <small class="fx-lb" style="display:block;margin:12px 0 6px">Aplicado por mês</small>${barras}
   <div class="iv-l">${linhas}</div>
   <div class="cmd-s" style="margin-top:6px">Valor líquido, igual ao app do banco. Aplicar não conta como gasto.</div>`;}
function finCartResumo(CC,sel){if(typeof finBancoCor!=="function")return "";return `<div class="fx-lim">${CC.map(c=>{const pl=Math.min(100,(c.pctLim||0)*100);return `<div><span>${finBadge(c.banco)} final ${esc(c.final||"")}</span><i><b style="width:${pl.toFixed(0)}%;background:${pl>=85?"var(--no)":pl>=60?"var(--wait)":finBancoCor(c.banco)}"></b></i><small>${money(c.disp)} livre de ${money(c.limite)}</small></div>`;}).join("")}</div>`;}
/* faturas: escolha o cartão e o mês; itens da fatura (as próximas mostram as parcelas que vão entrar) */
function finFatBox(){let C=[];try{C=finCartoes().filter(c=>c.proxVence&&(c.futuras||[]).length);}catch(e){}
  if(!C.length)return `<div class="cmd-mh">${ic("credit-card")} Faturas</div><div class="cmd-s">Nenhum cartão encontrado.</div>`;
  const sel=C.some(c=>c.banco===VIEW.finFat)?VIEW.finFat:"";const cor=c=>finBancoCor(c.banco);const k=Math.min(Math.max(+VIEW.finFatM||0,0),3);
  const CC=C.filter(c=>!sel||c.banco===sel);const w0=C[0].futuras[k];const mesN=finMesN[+w0.vence.slice(5,7)-1];
  const val=CC.reduce((a,c)=>a+(k===0?c.falta:c.futuras[k].total),0),tot=CC.reduce((a,c)=>a+c.futuras[k].total+(k===0?c.aberta-c.futuras[0].total:0),0),pago=k===0?CC.reduce((a,c)=>a+c.pagoAnt,0):0;
  const rxCob=/saldo em atraso|cr[eé]dito de atraso|encerramento de d[ií]vida|juros|multa|iof|encargo|tarifa|anuidade/i;
  const its0=k===0?CC.flatMap(c=>c.itens):[];const cob=its0.filter(b=>rxCob.test(b.desc||""));const cobV=Math.round(cob.reduce((a,b)=>a+(+b.v||0),0)*100)/100;
  const its=k===0?its0.filter(b=>!rxCob.test(b.desc||"")).sort((a,b)=>b.d.localeCompare(a.d)||b.v-a.v):CC.flatMap(c=>c.futuras[k].L.map(x=>({...x,banco:c.banco}))).sort((a,b)=>b.v-a.v);
  const ver=VIEW.finFatVer,N=ver?its.length:Math.min(5,its.length);
  const meses=`<div class="fx-mes" role="tablist" aria-label="Escolher mês da fatura">${C[0].futuras.slice(0,4).map((w,i)=>{const v=CC.reduce((a,c)=>a+(i===0?c.falta:c.futuras[i].total),0);return `<button role="tab" aria-selected="${i===k}" class="${i===k?"on":""}" data-a="finFatM" data-v="${i}"><small>${finAbrev[+w.vence.slice(5,7)-1]}</small><b>${i===0&&v<=0.009?"paga ✓":money(v).replace(",00","")}</b></button>`;}).join("")}</div>`;
  const seg=`<div class="fx-seg" role="radiogroup" aria-label="Escolher cartão">${[{banco:""}].concat(C).map(c=>`<button role="radio" aria-checked="${sel===c.banco}" class="${sel===c.banco?"on":""}" data-a="finFat" data-v="${esc(c.banco)}"><i style="background:${c.banco?cor(c):"var(--ink,#fff)"}"></i>${c.banco?esc(c.banco):"Todos"}</button>`).join("")}</div>`;
  const ok=CC.every(c=>c.conf);const info=(k===0?(pago>0.009?`fatura ${money(tot)} · já pago ${money(pago)} · vence ${finDM(w0.vence)}`:`vence ${finDM(w0.vence)}`):`vence ${finDM(w0.vence)} · parcelas que vão entrar`)+(ok?` · <span style="color:var(--ok,#4ade80)">confere com o banco ✓</span>`:"");
  const linhas=k===0?its.slice(0,N).map(finFatLinha).join(""):its.slice(0,N).map(x=>`<div class="fx-row"><span class="fx-d">${x.p}/${x.t}</span><span class="fx-n">${esc((getD(x.id)&&getD(x.id).nomeUser)||x.n)}<small>${esc(x.banco)}</small></span><b class="fx-val">${money(x.v)}</b><button class="ib fx-ed" data-a="finRen" data-v="${esc(x.id)}" title="Renomear" aria-label="Renomear">${ic("pencil")}</button></div>`).join("");
  return `<div class="fx-head"><small class="fx-lb">Faturas por cartão e mês</small>${seg}</div>
   ${meses}
   <div class="fx-top"><div><small class="fx-lb">${k===0?"Falta pagar em "+mesN:"Fatura de "+mesN}</small><div class="fx-v">${k===0&&val<=0.009?"Paga ✓":money(val)}</div><div class="fx-i">${info}</div></div></div>
   ${finCartResumo(CC,sel)}
   <div class="fx-l">${cob.length&&Math.abs(cobV)>0.009?`<div class="fx-row"><span class="fx-d">${ic("landmark")}</span><span class="fx-n">Cobranças e créditos do banco<small>${cob.length} lançamentos: atraso, juros, multa, IOF, descontos</small></span><b class="fx-val">${cobV<0?"−"+money(-cobV):money(cobV)}</b><span></span></div>`:""}${linhas||`<div class="cmd-s">Nada nesta fatura.</div>`}</div>
   ${its.length>5?`<button class="lk small fx-more" data-a="finFatVer">${ver?"mostrar menos":`ver todos os ${its.length} itens`} ${ic(ver?"chevron-up":"chevron-down")}</button>`:""}`;}
ACT.finFatM=_x=>{VIEW.finFatM=+FINV(_x)||0;VIEW.finFatVer=false;if(typeof MUF!=="undefined")MUF.key="";rr();};
ACT.finFat=_x=>{const v=FINV(_x);VIEW.finFat=VIEW.finFat===v?"":v;if(typeof MUF!=="undefined")MUF.key="";rr();};
ACT.finFatVer=()=>{VIEW.finFatVer=!VIEW.finFatVer;if(typeof MUF!=="undefined")MUF.key="";rr();};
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
    <span class="cmd-s fin-sync">${ic("landmark")} ${F.of.on?(F.of.sync?"banco atualizado "+new Date(F.of.sync).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):"esperando a primeira busca"):"Open Finance desligado (Ajustes)"}</span></div>`;
  let corpo="";
  if(aba==="mes"){const sub=["cartoes","contas","invest"].includes(VIEW.finSub)?VIEW.finSub:"cartoes";
    corpo=`${typeof finEdPrompt==="function"?finEdPrompt():""}${finHero(F)}
     ${VIEW.finVer==="gastos"?`<div class="fin-box fin-open"><div class="cmd-mh">${ic("arrow-up-right")} Gastos de ${finAbrev[+F.ym.slice(5)-1]} até hoje<b class="r dn">${money(F.gasto)}</b></div>${F.S.length?F.S.slice().sort((a,b)=>b.d.localeCompare(a.d)||b.v-a.v).map(finLinha).join(""):`<div class="cmd-s">Nenhum gasto no banco este mês.</div>`}</div>`:""}
     ${VIEW.finVer==="entradas"?`<div class="fin-box fin-open"><div class="cmd-mh">${ic("arrow-down-left")} Entradas de ${finAbrev[+F.ym.slice(5)-1]}<b class="r up">${money(F.ent)}</b></div>${F.E.length?F.E.slice().sort((a,b)=>b.d.localeCompare(a.d)).map(finLinha).join(""):`<div class="cmd-s">Nenhuma entrada no banco este mês.</div>`}</div>`:""}
     <div class="fin-g2">
      <div class="fin-box"><div class="cmd-mh">${ic("trending-up")} Gasto acumulado no mês</div>${finGrafMes(F)}</div>
      <div class="fin-box"><div class="cmd-mh">${ic("pie-chart")} Por categoria</div>${finCatBars(F.cats,F.gasto,6)}</div>
     </div>
     <div class="fin-box fx-tabsbox"><div class="fx-subt" role="tablist">${[["cartoes","credit-card","Cartões"],["contas","calendar-clock","Contas"],["invest","trending-up","Investimentos"]].map(([k,i,l])=>`<button role="tab" aria-selected="${sub===k}" class="${sub===k?"on":""}" data-a="finSub" data-v="${k}">${ic(i)} ${l}</button>`).join("")}</div>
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
  else{const int=F.L.filter(finInterno).length;
    corpo=`<div class="cmd-s fin-note">Tudo o que o banco trouxe em ${finAbrev[+F.ym.slice(5)-1]}. Movimentos internos (entre suas contas, caixinhas, reservas, fatura, investimento) ficam apagados e não entram nas contas. Se o app errou, toque em <b>é interno</b> ou <b>contar</b>.</div>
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
