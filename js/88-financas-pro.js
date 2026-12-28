/* Moving Up · Finanças Pro (v94)
   · Saldo real (contas + caixinhas + investimentos − cartões) e faturas de cada banco, vindos da Pluggy (doc finsaldo, gravado pelo robô).
   · A pagar: faturas (vencimento do cartão) + contas fixas com dia (aluguel dia 10…) + contas em aberto. Mostra se já foi pago pelo banco.
   · Limite do mês escolhido por você (doc finlim) com gráfico interativo e alertas.
   · Parcelas: quanto cada compra parcelada pesa e quando acaba.
   · Pix de projeto → "de qual edital?" com 1 toque, dando baixa no A receber.
   · Saúde financeira e relatório do mês.
   · Jarvis responde com os dados do banco (contas exatas, sem inventar). */
const FIN_BANCO_COR={"Nubank":"#8A05BE","Mercado Pago":"#00B1EA","Inter":"#FF7A00","Caixa":"#005CA9","Itaú":"#EC7000","Bradesco":"#CC092F","Santander":"#EC0000","Banco do Brasil":"#F8D117","PicPay":"#21C25E","C6":"#242424"};
const finBancoCor=b=>FIN_BANCO_COR[b]||"#64748B";
const finBadge=b=>`<span class="fin-bank" style="--bc:${finBancoCor(b)}">${esc(b||"Banco")}</span>`;
const finSaldo=()=>getD("finsaldo")||{contas:[],caixinhas:[],cartoes:[],invest:[]};
const finDM=d=>d?d.slice(8,10)+"/"+d.slice(5,7):"—";
const finMesN=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
const finAddMes=(iso,k)=>{const d=new Date(+iso.slice(0,4),+iso.slice(5,7)-1+k,1);const ult=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(Math.min(+iso.slice(8,10),ult)).padStart(2,"0");};
const finNorm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();

/* ---------- limite do mês ---------- */
function finLimite(ym){const L=getD("finlim");if(L&&L.m&&+L.m[ym]>0)return +L.m[ym];try{if(typeof glim==="function"){const G=glim().m||{};if(+G[ym]>0)return +G[ym];}}catch(e){}return +(cfg().orc||0)||0;}
ACT.finLimSalvar=()=>{const i=$("finLimI");const v=+(String(i&&i.value||"").replace(/[^\d,\.]/g,"").replace(/\.(?=\d{3})/g,"").replace(",","."));
  const ym=TODAY().slice(0,7);const L=getD("finlim")||{id:"finlim",c:"finlim",m:{}};L.m=L.m||{};if(v>0)L.m[ym]=v;else delete L.m[ym];save(L);if(typeof MUF!=="undefined")MUF.key="";rr();
  toast("target",v>0?"Limite de "+finMesN[+ym.slice(5)-1]+": "+money(v):"Limite removido","Você recebe aviso no celular em 80% e 100%.");};
ACT.finLimChip=_x=>{const v=FINV(_x);const i=$("finLimI");if(i)i.value=v;ACT.finLimSalvar();};

/* ---------- gráfico interativo do mês ---------- */
finGrafMes=function(F){const W=640,H=200,L=58,B=24,n=F.ult,hoje=F.dia,ym=F.ym;const lim=finLimite(ym);
  const por=Array(n).fill(0);F.S.forEach(b=>{const d=+b.d.slice(8,10);if(d>=1&&d<=n)por[d-1]+=+b.v||0;});
  const fut=Array(n).fill(0);(F.futMes||[]).forEach(b=>{const d=+b.d.slice(8,10);if(d>=1&&d<=n)fut[d-1]+=+b.v||0;});
  let acc=0;const P=por.slice(0,hoje).map(v=>acc+=v);const ritmo=hoje>=3&&typeof finPrevisao==="function"?finPrevisao(F):hoje>=3?acc/hoje*n:acc+fut.reduce((a,b)=>a+b,0);
  const max=lim?Math.max(acc,lim)*1.18:Math.max(acc,F.pmG||0,ritmo,1)*1.12;const x=d=>L+(d-1)/(n-1)*(W-L-10),y=v=>H-B-v/max*(H-B-14);
  const passo=max>8000?2000:max>4000?1000:max>1500?500:max>600?200:100;const grade=[];for(let v=0;v<=max;v+=passo)grade.push(v);
  const path=P.map((v,i)=>(i?"L":"M")+x(i+1).toFixed(1)+" "+y(v).toFixed(1)).join(" ");
  const pct=lim?acc/lim:0;const nivel=!lim?"":pct>=1?"over":pct>=.8?"alto":pct>=.5?"medio":"ok";
  const resta=lim?lim-acc:0,diasR=n-hoje+1;
  const msg=!lim?`Defina um limite para o app te avisar antes de passar.`
    :pct>=1?`Você passou ${money(acc-lim)} do limite de ${money(lim)}.`
    :pct>=.8?`Atenção: ${Math.round(pct*100)}% do limite usado. Restam ${money(resta)}, ou ${money(resta/diasR)} por dia até o fim do mês.`
    :pct>=.5?`Metade do caminho: ${Math.round(pct*100)}% usado. Dá para gastar ${money(resta/diasR)} por dia.`
    :`Tranquilo: ${Math.round(pct*100)}% do limite usado. Dá para gastar ${money(resta/diasR)} por dia.`;
  const proj=lim&&ritmo>lim?` Pelo seu ritmo do dia a dia (sem contar aluguel e contas grandes), o mês fecha perto de ${money(ritmo)}.`:"";
  const dados=JSON.stringify({n,hoje,L,W,H,B,max,lim,por,P,mes:finMesN[+ym.slice(5)-1]}).replace(/"/g,"&quot;");
  return `<div class="fin-lim"><label for="finLimI">Limite de ${finMesN[+ym.slice(5)-1]}</label>
      <input id="finLimI" inputmode="decimal" placeholder="R$ 0" value="${lim?String(lim).replace(".",","):""}" data-enter="finLimSalvar">
      <button class="btn sm" data-a="finLimSalvar">${ic("check")} Salvar</button>
      ${[1000,1500,2000,3000].map(v=>`<button class="chip" data-a="finLimChip" data-v="${v}">${money(v).replace(",00","")}</button>`).join("")}</div>
    ${lim?`<div class="fin-alerta ${nivel}"><div class="fin-am"><b>${money(acc)}</b> de ${money(lim)}<span>${Math.round(pct*100)}%</span></div><div class="fin-ab"><i style="width:${Math.min(100,pct*100).toFixed(1)}%"></i><s style="left:80%"></s></div><div class="fin-at">${msg}${proj}</div></div>`:`<div class="fin-alerta"><div class="fin-at">${msg}</div></div>`}
    <div class="fin-gwrap"><svg class="fin-svg fin-gm" viewBox="0 0 ${W} ${H}" data-g="${dados}" role="img" aria-label="Gasto acumulado: ${money(acc)} até o dia ${hoje}${lim?", limite "+money(lim):""}">
    ${lim?`<rect x="${L}" y="${y(max)}" width="${W-L-10}" height="${Math.max(0,y(lim)-y(max)).toFixed(1)}" class="zona-over"/><rect x="${L}" y="${y(lim)}" width="${W-L-10}" height="${(y(lim*.8)-y(lim)).toFixed(1)}" class="zona-alto"/>`:""}
    ${grade.map(v=>`<line x1="${L}" x2="${W-10}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="g"/><text x="${L-8}" y="${(y(v)+4).toFixed(1)}" class="ax">${v>=1000?(v/1000).toLocaleString("pt-BR")+" mil":v}</text>`).join("")}
    ${[1,5,10,15,20,25,n].map(d=>`<text x="${x(d).toFixed(1)}" y="${H-6}" class="lb">${d}</text>`).join("")}
    ${lim?`<line x1="${x(1)}" y1="${y(0)}" x2="${x(n)}" y2="${y(lim).toFixed(1)}" class="ideal"/><line x1="${L}" x2="${W-10}" y1="${y(lim).toFixed(1)}" y2="${y(lim).toFixed(1)}" class="limln"/><text x="${W-12}" y="${(y(lim)-6).toFixed(1)}" class="lt">limite ${money(lim)}</text>`
      :F.pmG?`<line x1="${L}" x2="${W-10}" y1="${y(F.pmG).toFixed(1)}" y2="${y(F.pmG).toFixed(1)}" class="ref"/><text x="${W-12}" y="${(y(F.pmG)-6).toFixed(1)}" class="rt">mês passado ${money(F.pmG)}</text>`:""}
    ${P.length&&hoje<n?(()=>{let d2=n,v2=ritmo;if(ritmo>max){const taxa=(ritmo-acc)/(n-hoje);d2=hoje+(max-acc)/taxa;v2=max;}return `<line x1="${x(hoje).toFixed(1)}" y1="${y(acc).toFixed(1)}" x2="${x(d2).toFixed(1)}" y2="${y(v2).toFixed(1)}" class="proj"/>${ritmo>(lim||Infinity)?`<text x="${Math.min(x(d2),W-12).toFixed(1)}" y="${(y(v2)+12).toFixed(1)}" class="pt-t">↑ ritmo atual: ${money(ritmo)}</text>`:""}`;})():""}
    ${P.length?`<path d="${path} L${x(P.length).toFixed(1)} ${H-B} L${x(1)} ${H-B}Z" class="area ${nivel}"/><path d="${path}" class="ln ${nivel}"/>`:""}
    ${P.map((v,i)=>por[i]?`<circle cx="${x(i+1).toFixed(1)}" cy="${y(v).toFixed(1)}" r="3.5" class="pt ${nivel}"/>`:"").join("")}
    <line class="cur" x1="0" x2="0" y1="${y(max)}" y2="${H-B}" style="display:none"/></svg>
    <div class="fin-tip" style="display:none"></div></div>
    <div class="fin-leg2"><span><i class="l1"></i>seu gasto</span>${lim?`<span><i class="l2"></i>ritmo ideal até o limite</span><span><i class="l3"></i>limite</span>`:""}<span><i class="l4"></i>projeção no ritmo atual</span></div>`;};
/* passar o mouse/dedo no gráfico: mostra o dia */
(()=>{const mv=e=>{const svg=e.target.closest&&e.target.closest(".fin-gm");if(!svg)return;const G=JSON.parse(svg.dataset.g);const r=svg.getBoundingClientRect();
  const cx=((e.touches?e.touches[0].clientX:e.clientX)-r.left)/r.width*G.W;let d=Math.round((cx-G.L)/(G.W-G.L-10)*(G.n-1))+1;d=Math.max(1,Math.min(G.n,d));
  const X=G.L+(d-1)/(G.n-1)*(G.W-G.L-10);const ln=svg.querySelector(".cur");ln.setAttribute("x1",X);ln.setAttribute("x2",X);ln.style.display="";
  const tip=svg.parentElement.querySelector(".fin-tip");const futuro=d>G.hoje;const ac=futuro?null:G.P[d-1];
  tip.innerHTML=`<b>${d} de ${G.mes}</b>${futuro?"<span>ainda não chegou</span>":`<span>gastou no dia: ${money(G.por[d-1])}</span><span>acumulado: ${money(ac)}${G.lim?" · "+Math.round(ac/G.lim*100)+"% do limite":""}</span>`}${G.lim?`<span>ritmo ideal neste dia: ${money(G.lim*d/G.n)}</span>`:""}`;
  tip.style.display="";const px=X/G.W*r.width;tip.style.left=Math.min(Math.max(px,90),r.width-90)+"px";};
  const sai=e=>{const svg=e.target.closest&&e.target.closest(".fin-gm");if(!svg)return;svg.querySelector(".cur").style.display="none";const t=svg.parentElement.querySelector(".fin-tip");if(t)t.style.display="none";};
  document.addEventListener("mousemove",mv);document.addEventListener("touchmove",mv,{passive:true});document.addEventListener("mouseout",sai);})();

/* ---------- faturas ---------- */
/* calcula uma vez por desenho da tela (é chamado por vários quadros) */
let _fcMemo=null;function finCartoes(){if(_fcMemo)return _fcMemo;_fcMemo=finCartoes0();setTimeout(()=>{_fcMemo=null;},0);return _fcMemo;}
function finCartoes0(){const S=finSaldo();const t=TODAY();
  return (S.cartoes||[]).map(c=>{const dia=+String(c.vence||(c.faturas&&c.faturas[0]&&c.faturas[0].vence)||"").slice(8,10)||0;const ult=(c.faturas||[])[0]||null;
    const gap=ult&&ult.fecha&&ult.vence?Math.round((pd(ult.vence)-pd(ult.fecha))/864e5):7;
    let pv=dia?t.slice(0,8)+String(dia).padStart(2,"0"):"";if(pv&&pv<t)pv=finAddMes(pv,1);
    const pf=pv?addDays(pv,-gap):"";const pfAnt=pf?finAddMes(pf,-1):"";
    const nomeConta=c.nome||"";const doCartao=all("bk").filter(b=>String(b.conta||"").startsWith(nomeConta)&&/cart/i.test(b.conta||""));
    /* tudo o que mexe na fatura, como no extrato do cartão: compras e cobranças (+), descontos/estornos/créditos (−), pagamentos (−) */
    const ehPag=b=>b.tipo==="entrada"&&/pagamento recebido|pagamento de fatura|pagamento efetuado/i.test(b.desc||"");
    const meus=doCartao.filter(b=>b.tipo==="saida");const creds=doCartao.filter(b=>b.tipo==="entrada"&&!ehPag(b));const pagsC=doCartao.filter(ehPag);
    const calc=(incl,tirarEnc)=>{
    const naJ=(b,i,f)=>incl?(b.d>i&&b.d<=f):(b.d>=i&&b.d<f);const encAnt=b=>tirarEnc&&/juros|multa|iof/i.test(b.desc||"")&&b.d>pfAnt&&b.d<=addDays(pfAnt,7);
    const comp0=pf?meus.filter(b=>naJ(b,pfAnt,pf)&&!encAnt(b)):[],cred0=pf?creds.filter(b=>naJ(b,pfAnt,pf)):[];
    const aberta=Math.round((comp0.reduce((a,b)=>a+(+b.v||0),0)-cred0.reduce((a,b)=>a+(+b.v||0),0))*100)/100;
    const pfProx=pf?finAddMes(pf,1):"";const proxima=0;const pvProx=pv?finAddMes(pv,1):"";
    const ultPaga=ult?ult.pago>=ult.total-1:false;const pctLim=c.limite?c.usado/c.limite:0;
    const itens=comp0.concat(cred0.map(b=>Object.assign({},b,{v:-(+b.v||0),_cred:1})));
    const W=[];if(pf)for(let k=0;k<13;k++)W.push({ini:finAddMes(pf,k-1),fim:finAddMes(pf,k),vence:finAddMes(pv,k),lanc:0,parc:0,L:[]});
    const wi=d=>{for(let k=0;k<W.length;k++)if(incl?(d>W[k].ini&&d<=W[k].fim):(d>=W[k].ini&&d<W[k].fim))return k;return d<(W[0]||{}).ini?-1:W.length;};
    /* parcela já lançada até o fechamento conta nesta fatura; as que faltam entram uma por fatura, a partir da próxima
       (as datas futuras que o banco manda para as parcelas não valem: mudam quando você adianta) */
    const pnum=b=>{const m=String(b.desc).match(/(\d{1,2})\s*\/\s*(\d{1,2})\s*$/);return m?{n:+m[1],t:+m[2]}:(+b.parcTot>1?{n:+b.parc||0,t:+b.parcTot}:null);};
    const baseN=b=>String(b.desc).replace(/\s*\d{1,2}\s*\/\s*\d{1,2}\s*$/,"").trim();
    W[0]&&(W[0].lanc=aberta);meus.forEach(b=>{const k=wi(b.d);if(k<1||k>=W.length||pnum(b))return;W[k].lanc+=+b.v||0;});
    const G={};meus.forEach(b=>{const q=pnum(b);if(!q||q.t<2||!q.n)return;const key=(b.compra?b.compra+"|"+finNorm(baseN(b)).replace(/[^a-z]/g,"").slice(0,6):finNorm(baseN(b)).slice(0,18))+"|"+q.t;
      const g=(G[key]=G[key]||{n:baseN(b),tot:q.t,max:0,v:+b.v,id:b.id,vf:0,nf:99});if(pf&&(incl?b.d<=pf:b.d<pf)&&q.n>g.max){g.max=q.n;g.v=+b.v;g.id=b.id;if(b.desc.length>g.n.length)g.n=baseN(b);}
      if(pf&&(incl?b.d>pf:b.d>=pf)&&q.n<g.nf){g.nf=q.n;g.vf=+b.v;}});
    Object.values(G).forEach(g=>{if(g.vf)g.v=g.vf;if(!g.max)return;for(let i=1;i<=g.tot-g.max;i++){if(i<W.length){W[i].parc+=g.v;W[i].L.push({n:g.n,v:g.v,p:g.max+i,t:g.tot,id:g.id});}}});
    W.forEach(w=>w.total=Math.round((w.lanc+w.parc)*100)/100);
    /* pagamentos feitos desde o último fechamento; o que passou da fatura anterior abate esta */
    let pagL=pf?pagsC.filter(b=>(incl?b.d>pfAnt:b.d>=pfAnt)&&b.d<=t):[];
    if(!pagL.length&&pf){const rxB=c.banco==="Nubank"?/nu pagamentos|nubank/i:new RegExp(String(c.banco||"x").split(" ")[0],"i");
      pagL=all("bk").filter(b=>b.tipo==="saida"&&!/cart/i.test(b.conta||"")&&rxB.test(b.conta||"")&&/pagamento (de )?fatura/i.test(b.desc||"")&&b.d>=pfAnt&&b.d<=t);}
    const pagoTot=pagL.reduce((a,b)=>a+(+b.v||0),0);const devAnt=ult&&ult.fecha&&ult.fecha>=addDays(pfAnt,-3)?(+ult.total||0):0;
    const credito=Math.max(0,Math.round((pagoTot-devAnt)*100)/100);const pagoAnt=Math.min(credito,Math.max(0,aberta));const falta=Math.max(0,Math.round((aberta-credito)*100)/100);
    const sobra=Math.max(0,Math.round((credito-aberta)*100)/100);W.forEach((w,k)=>{if(k===0){w.pago=pagoAnt;w.falta=falta;return;}w.pago=0;w.falta=w.total;});
      return {incl,aberta,itens,W,falta,pagoAnt,sobra,pagoTot,devAnt,erro:Math.abs(W.reduce((a,w)=>a+w.falta,0)-(+c.usado||0))};};
    /* escolhe o jeito de contar que bate com o total usado do cartão informado pelo banco */
    let R=calc(false,false);for(const [i,e] of [[true,false],[false,true],[true,true]]){const x=calc(i,e);if(x.erro<R.erro-0.5)R=x;}
    let {aberta,itens,W,pagoAnt,sobra,pagoTot,devAnt}=R;let falta=R.falta;let conf=R.erro<=Math.max(5,(+c.usado||0)*0.01);
    /* se a conta dos pagamentos não bate com o total usado do banco (ex.: "crédito de atraso" do Nubank), o banco manda:
       o que falta desta fatura = total usado − o que já está nas faturas seguintes */
    if(!conf&&+c.usado>=0&&W[0]){const depois=W.slice(1).reduce((a,w)=>a+(w.falta||0),0);const f2=Math.round(((+c.usado)-depois)*100)/100;
      if(f2>=-1){falta=Math.max(0,f2);W[0].falta=falta;W[0].pago=Math.max(0,Math.round((W[0].total-falta)*100)/100);pagoAnt=W[0].pago;sobra=0;conf=true;R={...R,erro:0};}}
    const pfProx=pf?finAddMes(pf,1):"",pvProx=pv?finAddMes(pv,1):"",proxima=0,ultPaga=ult?ult.pago>=ult.total-1:false;
    /* limite de verdade = usado + disponível (o app do banco deixa você baixar o limite; o total do banco fica em c.limite) */
    const limEf=(+c.disp>=0&&+c.usado>=0&&(+c.usado+ +c.disp)>0)?Math.round((+c.usado+ +c.disp)*100)/100:(+c.limite||0);const pctLim=limEf?(+c.usado||0)/limEf:0;
    /* melhor dia de compra: o primeiro dia que já cai na fatura seguinte */
    const fechou=!!(pf&&pf<t);const fRef=fechou?pfProx:pf;const melhorDia=fRef?(R.incl?addDays(fRef,1):fRef):"";const pagaEm=W[fechou?2:1]?W[fechou?2:1].vence:"";
    /* cobranças por atraso dentro desta fatura (multa, juros, IOF; já descontados os créditos do banco) */
    const cobr=Math.round(itens.filter(b=>typeof FX_COB!=="undefined"&&FX_COB.test(b.desc||"")).reduce((a,b)=>a+(+b.v||0),0)*100)/100;
    /* você marcou como paga no app (o banco confirma depois) */
    const PG=getD("finpagos");const pagoManual=pv&&PG&&PG.m?PG.m[c.final+"_"+pv.slice(0,7)]||"":"";const faltaBanco=falta;if(pagoManual&&falta>0.009){falta=0;if(W[0])W[0].falta=0;}
    return{...c,itens,dia,proxVence:pv,proxFecha:pf,aberta,falta,faltaBanco,pagoManual,pagoAnt,sobra,pagoTot,devAnt,conf,difUsado:R.erro,limEf,melhorDia,pagaEm,cobr,incl:R.incl,proxima:W[1]?W[1].falta:proxima,pvProx,pfProx,ult,ultPaga,pctLim,fechou,futuras:W};});}
function finFaturaCard(c){const cor=finBancoCor(c.banco);const pl=Math.min(100,c.pctLim*100);const W=c.futuras||[];const mesN=finMesN[+(c.proxVence||TODAY()).slice(5,7)-1];
  const st=c.falta<=0.009?`<b class="up">Paga ✓</b>`:`<b>${money(c.falta)}</b>`;
  return `<div class="fin-fat fc2" style="--bc:${cor}">
    <div class="fc2-h">${finBadge(c.banco)}<span>${esc(c.bandeira?c.bandeira[0]+c.bandeira.slice(1).toLowerCase():"Cartão")} · final ${esc(c.final||"")}</span></div>
    <div class="fc2-m"><small>Fatura de ${mesN} · vence ${finDM(c.proxVence)}</small><div class="fc2-v">${c.falta<=0.009?"Paga ✓":money(c.falta)}</div>
      <span>${c.falta<=0.009?`total ${money(c.aberta)} · você já pagou adiantado${c.sobra>0.009?` · sobrou ${money(c.sobra)} de crédito`:""}`:c.pagoAnt>0.009?`falta pagar · fatura ${money(c.aberta)} · já pago ${money(c.pagoAnt)}`:`${c.fechou?"fechada":"ainda aberta · fecha "+finDM(c.proxFecha)}`}</span></div>
    <div class="fc2-n">${W.slice(1,5).map(w=>`<div><small>${finAbrev[+w.vence.slice(5,7)-1]}</small><b>${money(w.falta).replace(",00","")}</b></div>`).join("")}</div>
    <div class="fc2-l"><i style="width:${pl.toFixed(1)}%;background:${pl>=85?"var(--no)":pl>=60?"var(--wait)":cor}"></i></div>
    <div class="fc2-lt">${money(c.disp)} livre de ${money(c.limEf||c.limite)} de limite</div>
  </div>`;}

/* ---------- contas fixas e próximos pagamentos ---------- */
const finFixas=()=>(getD("finfixas")||{L:[]}).L||[];
function finPagoNoMes(mes,v,rx,banco){return all("bk").find(b=>b.tipo==="saida"&&b.d.slice(0,7)===mes&&(rx?rx.test(b.desc)&&(!banco||(b.conta||"").toLowerCase().includes(banco==="Nubank"?"nu ":banco.toLowerCase())):Math.abs((+b.v||0)-v)<=Math.max(1,v*.03)));}
function finProximos(){const t=TODAY();const L=[];
  finCartoes().forEach(c=>{if(!c.proxVence)return;const pg=finPagoNoMes(c.proxVence.slice(0,7),0,/pagamento (de )?fatura/i,c.banco);
    L.push({tipo:"fatura",final:c.final,n:`Fatura ${c.banco}`,sub:`${c.bandeira?c.bandeira[0]+c.bandeira.slice(1).toLowerCase()+" ":""}final ${c.final}`,banco:c.banco,d:c.proxVence,v:c.falta,parcial:!c.fechou,pago:pg&&pg.d>=addDays(c.proxVence,-10)?pg:null});});
  finFixas().forEach(f=>{let d=t.slice(0,8)+String(Math.min(+f.dia||1,28)).padStart(2,"0");const pgMes=finPagoNoMes(d.slice(0,7),+f.v||0);
    if(pgMes||d<t){if(d<t&&!pgMes)L.push({tipo:"fixa",id:f.id,n:f.n,d,v:+f.v||0,atras:true});d=finAddMes(d,1);}
    L.push({tipo:"fixa",id:f.id,n:f.n,d,v:+f.v||0,pago:null,pagoAnt:pgMes||null});});
  all("conta").filter(c=>c.tipo==="pagar"&&c.status!=="paga"&&!c.bk&&!c.fin).forEach(c=>L.push({tipo:"conta",n:c.desc||"Conta",d:c.venc||"",v:+c.valor||0}));
  return L.sort((a,b)=>(a.d||"9").localeCompare(b.d||"9"));}
function finPagarBox(){const P=finProximos();const t=TODAY();const tot=P.filter(p=>!p.pago).reduce((a,p)=>a+(p.v||0),0);
  const linha=p=>{const fal=p.d?Math.round((pd(p.d)-pd(t))/864e5):null;const quando=p.pago?`pago ${finDM(p.pago.d)}`:p.atras?"atrasado":fal===0?"hoje":fal===1?"amanhã":fal!=null?`em ${fal} dias · ${finDM(p.d)}`:"sem data";
    return `<div class="fin-pg ${p.pago?"ok":p.atras||fal===0?"urg":fal!=null&&fal<=3?"perto":""}">${p.banco?finBadge(p.banco):`<span class="fin-ic">${ic(p.tipo==="fixa"?"repeat":"receipt")}</span>`}
      <span class="grow"><b>${esc(p.n)}</b><small>${p.sub?esc(p.sub)+" · ":""}${quando}${p.pagoAnt?" · este mês já pago em "+finDM(p.pagoAnt.d):""}</small></span>
      <b class="cmd-n">${p.v?money(p.v):"—"}${p.parcial?"<small>até agora</small>":""}</b>
      ${p.tipo==="fixa"?`<button class="lk small" data-a="finFixaDel" data-v="${esc(p.id)}" aria-label="Remover ${esc(p.n)}">${ic("x")}</button>`:""}</div>`;};
  return `<div class="fin-box"><div class="cmd-mh">${ic("receipt")} A pagar<b class="r dn">${money(tot)}</b></div>
    ${P.length?P.slice(0,8).map(linha).join(""):`<div class="cmd-s">Nada a pagar.</div>`}
    <div class="fin-fx"><input id="finFxN" placeholder="Conta fixa (ex.: Aluguel)" aria-label="Nome da conta fixa"><input id="finFxD" inputmode="numeric" placeholder="Dia" aria-label="Dia do vencimento" maxlength="2"><input id="finFxV" inputmode="decimal" placeholder="Valor" aria-label="Valor"><button class="btn sm" data-a="finFixaAdd">${ic("plus")}</button></div>
    <div class="cmd-s">Você recebe aviso no celular 3 dias antes e no dia. Se o banco mostrar o pagamento, aparece como pago.</div></div>`;}
ACT.finFixaAdd=()=>{const n=($("finFxN")||{}).value||"",d=+(($("finFxD")||{}).value||0),v=+String(($("finFxV")||{}).value||"").replace(/\./g,"").replace(",",".");
  if(!n.trim()||!(d>=1&&d<=31)){toast("triangle-alert","Falta nome e dia","Ex.: Aluguel · dia 10 · 474,57");return;}
  const F=getD("finfixas")||{id:"finfixas",c:"finfixas",L:[]};F.L=[...(F.L||[]),{id:"fx"+Date.now().toString(36),n:n.trim(),dia:d,v:v||0}];save(F);if(typeof MUF!=="undefined")MUF.key="";rr();};
ACT.finFixaDel=_x=>{const id=FINV(_x);const F=getD("finfixas");if(!F)return;F.L=(F.L||[]).filter(x=>x.id!==id);save(F);if(typeof MUF!=="undefined")MUF.key="";rr();};

/* faturas e contas fixas viram contas a pagar de verdade (módulo Contas), com id fixo: nunca duplica */
let _finCK="";
function finSyncContas(){if(typeof ofLigado!=="function"||!ofLigado())return;try{if(typeof pkAbre==="function")pkAbre();}catch(e){}if(!all("bk").length)return;const C=finCartoes(),t=TODAY();
  const quer=[];C.forEach(c=>{if(!c.proxVence)return;const pg=finPagoNoMes(c.proxVence.slice(0,7),0,/pagamento (de )?fatura/i,c.banco);const pago=pg&&pg.d>=addDays(c.proxVence,-10);
    quer.push({id:"conta_fat_"+c.final+"_"+c.proxVence.slice(0,7),c:"conta",tipo:"pagar",desc:`Fatura ${c.banco} (final ${c.final})`,quem:c.banco,valor:Math.round((c.falta>0.009?c.falta:c.aberta)*100)/100,venc:c.proxVence,status:(pago||c.falta<=0.009)?"paga":"aberta",pagoEm:pago?pg.d:undefined,fin:1,auto:1});});
  finFixas().forEach(f=>{const d=t.slice(0,8)+String(Math.min(+f.dia||1,28)).padStart(2,"0");const pg=finPagoNoMes(d.slice(0,7),+f.v||0);
    quer.push({id:"conta_fx_"+f.id+"_"+d.slice(0,7),c:"conta",tipo:"pagar",desc:f.n,valor:+f.v||0,venc:d,status:pg?"paga":"aberta",pagoEm:pg?pg.d:undefined,fin:1,auto:1});});
  const k=JSON.stringify(quer);if(k===_finCK)return;_finCK=k;
  quer.forEach(q=>{Object.keys(q).forEach(x=>q[x]===undefined&&delete q[x]);const o=getD(q.id);const a=o?Object.assign({},o):null;if(a){delete a.u;}
    if(!a||JSON.stringify(Object.keys(q).sort().map(x=>[x,q[x]]))!==JSON.stringify(Object.keys(q).sort().map(x=>[x,a[x]])))save(Object.assign({},o||{},q));});}
if(typeof rr==="function"){const _rrFC=rr;rr=function(){try{finSyncContas();}catch(e){}return _rrFC.apply(this,arguments);};}
/* ---------- saldo real ---------- */
function finReal(){const S=finSaldo();const contas=(S.contas||[]).reduce((a,c)=>a+(+c.saldo||0),0),caix=(S.caixinhas||[]).reduce((a,c)=>a+(+c.saldo||0),0),inv=(typeof finInvNu==="function"?finInvNu():(S.invest||[])).reduce((a,c)=>a+(+c.saldo||0),0)+(typeof finInvPend==="function"?finInvPend():0);
  const cart=(S.cartoes||[]).reduce((a,c)=>a+(+c.usado||0),0);const pagar=all("conta").filter(c=>c.tipo==="pagar"&&c.status!=="paga"&&!c.bk).reduce((a,c)=>a+(+c.valor||0),0);
  return{contas,caix,inv,cart,pagar,tenho:contas+caix+inv,devo:cart+pagar,livre:contas+caix+inv-cart-pagar,S};}
function finRealBox(){const R=finReal();if(!R.S.em)return "";
  const inv=(R.S.invest||[]).reduce((m,i)=>{m[i.nome]=(m[i.nome]||0)+i.saldo;return m;},{});
  return `<div class="fin-box fin-real"><div class="cmd-mh">${ic("scale")} Quanto é meu de verdade<span class="r cmd-s">banco em ${new Date(R.S.em).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}</span></div>
    <div class="fin-rg"><div class="fin-rv ${R.livre<0?"dn":"up"}"><small>Livre de verdade</small><b>${R.livre<0?"−":""}${money(Math.abs(R.livre))}</b><span class="cmd-s">tudo o que você tem − o que já deve no cartão${R.pagar?" e contas":""}</span></div>
      <div class="fin-rl"><div><span>Nas contas</span><b>${money(R.contas)}</b></div>
       ${(R.S.caixinhas||[]).filter(c=>c.saldo>0).map(c=>`<div><span>${finBadge(c.banco)} ${esc(c.nome)}</span><b>${money(c.saldo)}</b></div>`).join("")}
       ${Object.entries(inv).map(([k,v])=>`<div><span>${finBadge((R.S.invest.find(i=>i.nome===k)||{}).banco)} ${esc(k)}</span><b>${money(v)}</b></div>`).join("")}
       <div class="tot"><span>Você tem</span><b class="up">${money(R.tenho)}</b></div>
       ${(R.S.cartoes||[]).map(c=>`<div><span>${finBadge(c.banco)} cartão final ${esc(c.final)} (inclui parcelas futuras)</span><b class="dn">−${money(c.usado)}</b></div>`).join("")}
       ${R.pagar?`<div><span>Contas em aberto</span><b class="dn">−${money(R.pagar)}</b></div>`:""}</div></div></div>`;}

/* ---------- parcelas ---------- */
function finParcelas(){const G={};all("bk").filter(b=>b.tipo==="saida"&&!finInterno(b)).forEach(b=>{const m=String(b.desc).match(/(\d{1,2})\s*\/\s*(\d{1,2})\s*$/);if(!m)return;
  const base=b.desc.replace(/\s*\d{1,2}\s*\/\s*\d{1,2}\s*$/,"").trim();const k=finNorm(base)+"|"+(b.conta||"")+"|"+m[2];const g=(G[k]=G[k]||{n:base,conta:b.conta,v:+b.v,L:[]});g.L.push({k:+m[1],t:+m[2],d:b.d,v:+b.v});});
  const t=TODAY();return Object.values(G).map(g=>{g.L.sort((a,b)=>a.d.localeCompare(b.d));const last=g.L[g.L.length-1],tot=last.t;
    g.v=last.v;const fim=finAddMes(last.d,tot-last.k);const rest=g.L.filter(x=>x.d>t).length+Math.max(0,tot-last.k);return{...g,tot,fim,rest,falta:rest*g.v};})
    .filter(g=>g.rest>0).sort((a,b)=>b.v-a.v);}
function finParcelasBox(){const P=finParcelas();if(!P.length)return "";const tot=P.reduce((a,p)=>a+p.falta,0);const ult=P.reduce((a,p)=>p.fim>a?p.fim:a,"");
  const porMes={};P.forEach(p=>{for(let i=0;i<p.rest;i++){const d=finAddMes(p.fim,-i).slice(0,7);porMes[d]=(porMes[d]||0)+p.v;}});
  const ymH=TODAY().slice(0,7);const meses=Object.keys(porMes).filter(m=>m>=ymH).sort().slice(0,12);const mx=Math.max(1,...meses.map(m=>porMes[m]));
  return `<div class="fin-box"><div class="cmd-mh">${ic("layers")} Parcelas do cartão<b class="r dn">${money(tot)} a pagar</b></div>
    <div class="fin-pm">${meses.map(m=>`<div title="${finMesN[+m.slice(5)-1]}: ${money(porMes[m])}"><i style="height:${(porMes[m]/mx*100).toFixed(1)}%"></i><b>${Math.round(porMes[m])}</b><span>${finAbrev[+m.slice(5)-1]}</span></div>`).join("")}</div>
    <div class="fin-pl">${P.map(p=>`<div><span class="grow"><b>${esc(p.n)}</b><small>${esc(finConta(p.conta))} · faltam ${p.rest} de ${p.tot}</small></span><span class="cmd-n">${money(p.v)}/mês</span><span class="fin-fim">acaba em ${finAbrev[+p.fim.slice(5,7)-1]}/${p.fim.slice(2,4)}</span></div>`).join("")}</div>
    <div class="cmd-s">Em ${finMesN[+ult.slice(5,7)-1]} de ${ult.slice(0,4)} você fica livre de todas as parcelas de hoje.</div></div>`;}

/* ---------- editais: Pix de projeto → dar baixa ---------- */
function finEdPend(){const t=TODAY();const ab=all("conta").filter(c=>c.tipo==="receber"&&c.status!=="paga");if(!ab.length)return[];
  return all("bk").filter(b=>b.tipo==="entrada"&&!finInterno(b)&&!b.ed&&!b.edNao&&(+b.v||0)>=50&&b.d>=addDays(t,-60)).sort((a,b)=>b.d.localeCompare(a.d)).filter(b=>ab.some(c=>Math.abs(+c.valor-b.v)<=Math.max(1,b.v*.1))).map(b=>({b,op:ab.slice().sort((x,y)=>Math.abs(+x.valor-b.v)-Math.abs(+y.valor-b.v)||(x.venc||"").localeCompare(y.venc||""))}));}
function finEdPrompt(){const P=finEdPend();if(!P.length)return "";
  return P.slice(0,3).map(({b,op})=>`<div class="fin-ed"><span class="fin-ic">${ic("hand-coins")}</span><div class="grow"><b>Caiu ${money(b.v)} · ${esc(b.desc)}</b><small>${finDM(b.d)} · ${esc(finConta(b.conta))} · é de qual edital?</small>
    <div class="fin-edr"><select id="finEd_${esc(b.id)}" aria-label="Edital">${op.map(c=>`<option value="${esc(c.id)}">${esc(c.desc||c.quem||"Conta")} · ${money(+c.valor||0)}${Math.abs(+c.valor-b.v)<0.01?" ✓ mesmo valor":""}</option>`).join("")}</select>
    <button class="btn sm" data-a="finEdOk" data-v="${esc(b.id)}">${ic("check")} Dar baixa</button><button class="btn sm ghost" data-a="finEdNao" data-v="${esc(b.id)}">Não é de edital</button></div></div></div>`).join("");}
ACT.finEdOk=_x=>{const id=FINV(_x);const b=getD(id),s=$("finEd_"+id);if(!b||!s)return;const c=getD(s.value);if(!c)return;
  c.status="paga";c.pagoEm=b.d;c.bkId=b.id;if(+c.valor>b.v+0.01){c.obs=(c.obs?c.obs+" · ":"")+`recebido ${money(b.v)} de ${money(+c.valor)}`;}save(c);b.ed=c.id;save(b);
  toast("hand-coins","Baixa dada",`${c.desc||"Conta"} · ${money(b.v)}`);if(typeof MUF!=="undefined")MUF.key="";rr();};
ACT.finEdNao=_x=>{const id=FINV(_x);const b=getD(id);if(!b)return;b.edNao=1;save(b);if(typeof MUF!=="undefined")MUF.key="";rr();};

/* médias dos últimos 6 meses fechados (banco) */
function finMedias(){const ym=TODAY().slice(0,7);let g=0,e=0,n=0;for(let i=1;i<=6;i++){const m=finYM(ym,-i);const S=finSai(m),E=finEnt(m);if(!S.length&&!E.length)continue;g+=somaV(S);e+=somaV(E);n++;}return{gasto:n?g/n:0,ent:n?e/n:0,n};}
/* ---------- saúde financeira ---------- */
function finSaude(){const R=finReal(),F=finDados();const S=finSaldo();
  const reserva=R.inv; /* reserva = só o investido no Nubank; caixinhas do Mercado Pago são caixa */
  const fixas=finFixas().reduce((a,f)=>a+(+f.v||0),0);const MD=finMedias();const custo=Math.max(MD.gasto||F.ritmo||F.gasto,fixas,1);
  const meses=reserva/custo;const uso=(S.cartoes||[]).reduce((a,c)=>a+c.usado,0)/Math.max(1,(S.cartoes||[]).reduce((a,c)=>a+((+c.disp>=0&&+c.usado>=0)?(+c.usado+ +c.disp):+c.limite||0),0));
  const prox=finSai(finYM(F.ym,1)).reduce((a,b)=>a+(+b.v||0),0);const renda=MD.ent||F.ent||0;const comp=renda?prox/renda:null;const saldo=F.ent-F.gasto-F.aCair;
  const sc=[Math.min(25,meses/6*25),uso<=.3?25:Math.max(0,25*(1-(uso-.3)/.6)),comp==null?12:Math.max(0,25*(1-comp/.5)),saldo>=0?25:Math.max(0,25+saldo/Math.max(1,renda)*25)];
  const nota=Math.round(sc.reduce((a,b)=>a+b,0));
  return{nota,itens:[
    {n:"Reserva",v:`${meses.toFixed(1).replace(".",",")} meses`,d:`${money(reserva)} investidos ÷ ${money(custo)} de gasto médio por mês (ideal: 6 meses)`,s:sc[0]},
    {n:"Limite do cartão",v:`${Math.round(uso*100)}% usado`,d:"o ideal é ficar abaixo de 30%",s:sc[1]},
    {n:"Parcelas x renda",v:comp==null?"—":`${Math.round(comp*100)}%`,d:comp==null?"sem entradas para comparar":`${money(prox)} de parcelas no mês que vem para ${money(renda)} de renda média`,s:sc[2]},
    {n:"Saldo do mês",v:(saldo<0?"−":"")+money(Math.abs(saldo)),d:"entradas − gastos − o que ainda cai no cartão",s:sc[3]}]};}
function finSaudeBox(){const H=finSaude();const cor=H.nota>=70?"var(--acc)":H.nota>=45?"var(--wait)":"var(--wait)";const lab=H.nota>=70?"Saudável":H.nota>=45?"Atenção":"Apertado";
  return `<div class="fin-box"><div class="cmd-mh">${ic("heart-pulse")} Saúde financeira</div><div class="fin-sd"><div class="fin-sn" style="--c:${cor};--p:${H.nota}"><b>${H.nota}</b><small>${lab}</small></div>
    <div class="fin-si">${H.itens.map(i=>`<div><span class="grow"><b>${i.n}</b><small>${esc(i.d)}</small></span><b class="cmd-n">${i.v}</b><i style="--w:${(i.s/25*100).toFixed(0)}%;--c:${i.s>=17?"var(--acc)":i.s>=10?"var(--wait)":"var(--wait)"}"></i></div>`).join("")}</div></div></div>`;}

/* ---------- relatório do mês ---------- */
function finRelatorio(ym){const S=finSai(ym),E=finEnt(ym);const sai=somaV(S),ent=somaV(E);const ant=somaV(finSai(finYM(ym,-1)));
  const cats={};S.forEach(b=>{const c=b.catUser||b.cat||"Outros";cats[c]=(cats[c]||0)+(+b.v||0);});
  return{ym,sai,ent,ant,cats,maiores:S.slice().sort((a,b)=>b.v-a.v).slice(0,5),n:S.length+E.length,E};}
function finRelBox(){const t=TODAY();const meses=[...new Set(all("bk").filter(b=>b.d<=t).map(b=>b.d.slice(0,7)))].sort().reverse();if(!meses.length)return "";
  const ym=meses.includes(VIEW.finRel)?VIEW.finRel:meses[0];const R=finRelatorio(ym);const parcial=ym===t.slice(0,7);const top=Object.entries(R.cats).sort((a,b)=>b[1]-a[1]).slice(0,4);
  return `<div class="fin-box"><div class="cmd-mh">${ic("file-text")} Relatório do mês<select class="fin-sel r" data-finrel aria-label="Mês do relatório" style="max-width:170px">${meses.map(m=>`<option value="${m}"${m===ym?" selected":""}>${finMesN[+m.slice(5)-1]} ${m.slice(0,4)}${m===t.slice(0,7)?" (parcial)":""}</option>`).join("")}</select></div>
    <p class="fin-rt">Em ${finMesN[+ym.slice(5)-1]}${parcial?" (até hoje)":""} entrou <b class="up">${money(R.ent)}</b> e saiu <b class="dn">${money(R.sai)}</b>, ${R.ent-R.sai>=0?`sobrando <b class="up">${money(R.ent-R.sai)}</b>`:`faltando <b class="dn">${money(R.sai-R.ent)}</b>`}.
     ${top.length?`O que mais pesou: ${top.map(([c,v])=>`${esc(c)} (${money(v)})`).join(", ")}.`:""} ${R.ant?`Em relação ao mês anterior, os gastos ${R.sai>R.ant?"subiram "+money(R.sai-R.ant):"caíram "+money(R.ant-R.sai)}.`:""}</p>
    ${R.maiores.length?`<div class="cmd-s">Maiores gastos: ${R.maiores.map(b=>`${esc(b.desc.slice(0,28))} ${money(b.v)}`).join(" · ")}</div>`:""}
    <div class="cmd-s">No dia 1º de cada mês o relatório do mês anterior chega como aviso no celular.</div></div>`;}
document.addEventListener("change",e=>{const s=e.target.closest&&e.target.closest("[data-finrel]");if(!s)return;VIEW.finRel=s.value;if(typeof MUF!=="undefined")MUF.key="";rr();});

/* ---------- Jarvis com os dados do banco ---------- */
const FIN_MESES_RX=finMesN.map(m=>finNorm(m));
function finPeriodo(q){const t=TODAY(),y=t.slice(0,4);
  if(/este ano|esse ano|neste ano|no ano|do ano|em \d{4}/.test(q)){const a=(q.match(/em (\d{4})/)||[])[1]||y;return{ini:a+"-01-01",fim:a===y?t:a+"-12-31",nome:a===y?"este ano":"em "+a};}
  if(/hoje/.test(q))return{ini:t,fim:t,nome:"hoje"};
  if(/semana/.test(q))return{ini:addDays(t,-6),fim:t,nome:"nos últimos 7 dias"};
  if(/mes passado|ultimo mes/.test(q)){const m=finYM(t.slice(0,7),-1);return{ini:m+"-01",fim:m+"-31",nome:"no mês passado"};}
  for(let i=0;i<12;i++)if(new RegExp("\\b(em|de|no mes de) "+FIN_MESES_RX[i]+"\\b").test(q)){let a=+y;if(i+1>+t.slice(5,7))a--;const m=a+"-"+String(i+1).padStart(2,"0");return{ini:m+"-01",fim:m+"-31",nome:"em "+finMesN[i]};}
  return{ini:t.slice(0,7)+"-01",fim:t,nome:"este mês"};}
function finValor(s){const m=String(s).match(/(\d[\d\.]*(?:,\d+)?)\s*(mil|k)?/i);if(!m)return 0;let v=+m[1].replace(/\./g,"").replace(",",".");if(m[2])v*=1000;return v;}
function finResponde(qOrig){if(typeof ofLigado!=="function"||!ofLigado())return null;const q=finNorm(qOrig).replace(/[?!.]/g," ").replace(/\s+/g," ").trim();const t=TODAY();
  /* definir meta: "a R6 custa 12 mil" / "meta da R6 é 12000" */
  let m=q.match(/(?:meta (?:da |do |de )?|(?:a |o )?)(.+?) (?:custa|vale|e de|é de|sera de|=) (?:r\$ ?)?([\d\.,]+ ?(?:mil|k)?)/);
  if(m&&/custa|vale|meta/.test(q)){const nome=m[1].replace(/^(a|o) /,"").trim(),v=finValor(m[2]);if(v>0){const M=getD("finmetas")||{id:"finmetas",c:"finmetas",m:{}};M.m[nome]=v;save(M);return `Anotado: a meta "${nome}" é de ${money(v)}. Agora pergunte "quanto guardar por mês para a ${nome} até julho?".`;}}
  /* guardar por mês */
  m=q.match(/quanto (?:preciso |devo |tenho que |eu )?(?:guardar|poupar|juntar|separar)(?: por mes)? (?:para|pra|pro|pela|pelo) (?:a |o )?(.+?)(?: ate (?:o |a )?(?:fim de |final de )?(\w+)(?: de (\d{4}))?)?$/);
  if(m){const nome=m[1].replace(/ por mes$/,"").trim();const S=finSaldo();const cx=(S.caixinhas||[]).find(c=>finNorm(c.nome).includes(finNorm(nome))||finNorm(nome).includes(finNorm(c.nome).split(" ")[0]));
    const M=(getD("finmetas")||{m:{}}).m||{};const chave=Object.keys(M).find(k=>finNorm(k).includes(finNorm(nome))||finNorm(nome).includes(finNorm(k)));const alvo=chave?M[chave]:finValor(q.replace(/.* ate .*/,""))||0;
    const tem=cx?cx.saldo:0;let mi=m[2]?FIN_MESES_RX.indexOf(finNorm(m[2])):-1;
    if(!alvo)return `${cx?`Na caixinha "${cx.nome}" você tem ${money(tem)}. `:""}Quanto custa ${nome}? Me diga, por exemplo: "a ${nome} custa 12 mil".`;
    if(mi<0)return `Faltam ${money(Math.max(0,alvo-tem))} para ${nome}${cx?` (já tem ${money(tem)} na caixinha)`:""}. Até qual mês você quer chegar?`;
    let ano=+(m[3]||t.slice(0,4));if(!m[3]&&mi+1<=+t.slice(5,7))ano++;const meses=Math.max(1,(ano-+t.slice(0,4))*12+(mi+1)-+t.slice(5,7));const falta=Math.max(0,alvo-tem);
    return falta<=0?`Você já tem o valor de ${nome}: ${money(tem)} na caixinha.`:`Para juntar ${money(alvo)} para ${nome} até ${finMesN[mi]} de ${ano}, guarde ${money(falta/meses)} por mês durante ${meses} ${meses===1?"mês":"meses"}${cx?` (você já tem ${money(tem)} na caixinha "${cx.nome}")`:""}. Nos últimos meses entraram em média ${money(finMedias().ent)} por mês no banco.`;}
  /* fatura / limite */
  if(/fatura|limite do cartao|cartao vence|quando vence/.test(q)&&!/quanto gastei/.test(q)){const C=finCartoes();if(!C.length)return null;
    return C.map(c=>`${c.banco} (final ${c.final}): fatura de ${finMesN[+c.proxVence.slice(5,7)-1]} ${c.falta<=0.009?"já está paga":"falta pagar "+money(c.falta)}${c.pagoAnt>0.009?` (fatura de ${money(c.aberta)}, você já pagou ${money(c.pagoAnt)})`:` (fatura de ${money(c.aberta)})`}, vence dia ${finDM(c.proxVence)}. Próximas: ${(c.futuras||[]).slice(1,4).map(w=>finAbrev[+w.vence.slice(5,7)-1]+" "+money(w.total)).join(", ")}. Limite: ${money(c.disp)} livres de ${money(c.limEf)} (${Math.round(c.pctLim*100)}% usado).`).join(" ");}
  /* investimentos: só o que está no Nubank (Tesouro Selic); caixinhas do Mercado Pago são dinheiro de caixa */
  if(/invest|tesouro|selic|apliquei|aplicad|aplicac|rendeu|rendimento/.test(q)&&typeof finInvNu==="function"){
    const I=finInvNu(),A=finInvAplic(),pend=finInvPend(),noBanco=I.reduce((a,x)=>a+(+x.saldo||0),0),ganho=Math.round(I.reduce((a,x)=>a+(x.orig?(+x.saldo||0)-(+x.orig||0):0),0)*100)/100;
    if(!I.length&&!A.length)return "Você ainda não tem investimentos.";
    if(/investi\b|apliquei/.test(q)&&/(este|esse|neste|nesse) (mes|ano)|mes passado|ultimo mes|semana|hoje|\b(em|de|no mes de) (janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)\b|em \d{4}/.test(q)){
      const P=finPeriodo(q),X=A.filter(x=>x.d>=P.ini&&x.d<=P.fim),v=Math.round(X.reduce((a,x)=>a+x.v,0)*100)/100;
      return v>0.009?`${P.nome[0].toUpperCase()+P.nome.slice(1)} você aplicou ${money(v)} no Tesouro Selic, em ${X.filter(x=>x.v>0).length} ${X.filter(x=>x.v>0).length===1?"aplicação":"aplicações"}.`:`${P.nome[0].toUpperCase()+P.nome.slice(1)} você não fez aplicações.`;}
    const ini=A.find(x=>x.v>0),aplicado=Math.round(A.reduce((a,x)=>a+x.v,0)*100)/100,ult=[...A].reverse().find(x=>x.v>0);
    return `Você tem ${money(noBanco+pend)} investidos no Tesouro Selic.${ini?` Começou em ${fdate(ini.d)} e já aplicou ${money(aplicado)}.`:""}${ganho>0.009?` Rendeu ${money(ganho)} até agora.`:""}${pend>0&&ult?` ${money(pend)} (aplicados em ${finDM(ult.d)}) o banco ainda está processando, por isso o saldo no banco ainda está em ${money(noBanco)} por enquanto.`:""}`;}
  /* saldo real */
  if(/quanto (eu )?tenho|meu saldo|saldo real|quanto e meu/.test(q)){const R=finReal();return `Você tem ${money(R.tenho)} (contas, caixinhas e investimentos) e deve ${money(R.devo)} no cartão${R.pagar?" e em contas":""}. Livre de verdade: ${money(R.livre)}.`;}
  /* saúde */
  if(/saude financeira|como estao? minhas financas|como (eu )?estou de dinheiro/.test(q)){const H=finSaude();return `Sua saúde financeira está em ${H.nota} de 100. `+H.itens.map(i=>`${i.n}: ${i.v}.`).join(" ");}
  /* quanto gastei / recebi */
  m=q.match(/quanto (?:eu )?(gastei|paguei|recebi|entrou|ganhei)(?: (?:com|na|no|em|de|pela|pelo|nas|nos) (.+?))?(?: (?:este|esse|neste|no|em|de|na|nesta|nessa|hoje|semana|mes passado)\b.*)?$/);
  if(m){const ent=/recebi|entrou|ganhei/.test(m[1]);const P=finPeriodo(q);let alvo=(m[2]||"").replace(/\b(este|esse|neste|nesse|no|em|de) (ano|mes|semana)\b.*/,"").replace(/\b(hoje|semana|mes passado)\b.*/,"").trim();
    FIN_MESES_RX.forEach(n=>alvo=alvo.replace(new RegExp("\\b"+n+"\\b.*"),"").trim());alvo=alvo.replace(/^(a|o|as|os) /,"");
    let L=(ent?finBk().filter(b=>b.tipo==="entrada"):finGastos()).filter(b=>b.d>=P.ini&&b.d<=P.fim&&b.d<=t);
    if(alvo){const a=finNorm(alvo);const sing=a.replace(/s$/,"");L=L.filter(b=>finNorm(b.desc).includes(sing)||finNorm(b.c==="exp"?b.cat:(b.catUser||b.cat)).includes(sing)||finNorm(b.conta).includes(sing));}
    const tot=somaV(L);if(!L.length)return `Não encontrei nada ${alvo?`com "${alvo}" `:""}${P.nome} nos dados do banco.`;
    const top=L.slice().sort((a,b)=>b.v-a.v).slice(0,3).map(b=>`${b.desc.slice(0,30)} ${money(b.v)} (${finDM(b.d)})`).join("; ");
    return `${ent?"Entrou":"Você gastou"} ${money(tot)}${alvo?` com ${alvo}`:""} ${P.nome}, em ${L.length} ${L.length===1?"movimentação":"movimentações"}. ${L.length>1?"As maiores: "+top+".":"Foi: "+top+"."}`;}
  return null;}
/* resposta exata antes de chamar a IA */
if(typeof jarPerguntar==="function"){const _jpFin=jarPerguntar;jarPerguntar=async function(q){const r=(()=>{try{return finResponde(q);}catch(e){console.warn(e);return null;}})();
  if(!r||typeof JAR==="undefined")return _jpFin.apply(this,arguments);
  JAR.turnos.push({q:String(q).trim(),a:r});jarSheet(false);try{if(typeof falarLongo==="function"&&!JAR.mudo)falarLongo(r);}catch(e){}};}
/* contexto da IA: resumo do banco no lugar dos lançamentos manuais */
if(typeof jarDados==="function"){const _jdFin=jarDados;jarDados=function(){let base=_jdFin.apply(this,arguments);if(typeof ofLigado!=="function"||!ofLigado())return base;
  try{const F=finDados(),R=finReal(),C=finCartoes();const linhas=finBk().filter(b=>b.d>=addDays(TODAY(),-120)).sort((a,b)=>a.d.localeCompare(b.d)).map(b=>`${b.d} ${b.tipo==="saida"?"-":"+"}${(+b.v).toFixed(2)} ${b.catUser||b.cat||""} | ${b.desc} | ${finConta(b.conta)}`);
    base+=`\n\n## FINANÇAS (FONTE ÚNICA: BANCO VIA OPEN FINANCE; ignore lançamentos manuais antigos)\nMês ${F.ym}: gastou ${F.gasto.toFixed(2)}, entrou ${F.ent.toFixed(2)}, ainda cai no cartão ${F.aCair.toFixed(2)}. Limite do mês: ${finLimite(F.ym)||"não definido"}.\nSaldo real: tem ${R.tenho.toFixed(2)}, deve no cartão ${R.cart.toFixed(2)}, livre ${R.livre.toFixed(2)}.\nCaixinhas do Mercado Pago (dinheiro de caixa, NÃO é investimento): ${(R.S.caixinhas||[]).map(c=>c.nome+" "+c.saldo).join("; ")}. Investimentos (só conta o Nubank: Tesouro Selic): ${R.inv.toFixed(2)}.\nCartões: ${C.map(c=>`${c.banco} final ${c.final}: fatura ${c.aberta.toFixed(2)}, já pago ${c.pagoAnt.toFixed(2)}, falta pagar ${c.falta.toFixed(2)}, vence ${c.proxVence}; próximas faturas ${(c.futuras||[]).slice(1,4).map(w=>w.vence.slice(0,7)+" "+w.total.toFixed(2)).join(", ")}; limite usado ${c.usado}/${c.limEf}`).join("; ")}.\nContas fixas: ${finFixas().map(f=>f.n+" dia "+f.dia+" "+f.v).join("; ")}.\nMovimentações válidas (sem transferências internas):\n${linhas.join("\n")}`;}catch(e){console.warn(e);}
  return base;};}
