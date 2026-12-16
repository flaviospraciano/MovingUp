/* Moving Up · Open Finance pelo GitHub Actions (Pluggy / Meu Pluggy). v93 — o banco é a única fonte.
   A cada execução, para quem ligou o Open Finance em Ajustes (doc "pluggy" com on:true):
   1) busca as transações (GET /v2/transactions, com cursor) e grava cada uma uma vez só: bk_<id da Pluggy>;
   2) classifica: movimento interno (entre suas contas, caixinha, reserva, fatura, investimento) não é gasto nem entrada;
      a sua escolha no app (userInt) sempre vale mais que a regra;
   3) espelha os gastos válidos em exp_bk<id> (id fixo: nunca duplica) e apaga qualquer outro gasto —
      gasto lançado à mão vai antes para a cópia de segurança (doc backup_gastos_2026);
   4) roda os agentes (vigia diário, assinaturas, tendências, projeção) e avisa no celular.
   Segredos: FIREBASE_SERVICE_ACCOUNT, PLUGGY_CLIENT_ID, PLUGGY_CLIENT_SECRET, PLUGGY_ITEM_IDS. */
import {initializeApp,cert} from "firebase-admin/app";
import {getFirestore} from "firebase-admin/firestore";
import {classificaUma,marcaPares,nomesDe} from "./classificar.mjs";

const {FIREBASE_SERVICE_ACCOUNT:SEG,PLUGGY_CLIENT_ID:CID,PLUGGY_CLIENT_SECRET:SEC,PLUGGY_ITEM_IDS:ITENS=""}=process.env;
const SIMULAR=process.env.SIMULAR==="1",SEM_BUSCA=process.env.SEM_BUSCA==="1";
if(!SEG||(!SEM_BUSCA&&(!CID||!SEC))){console.log("Faltam segredos (FIREBASE_SERVICE_ACCOUNT, PLUGGY_CLIENT_ID ou PLUGGY_CLIENT_SECRET). Nada a fazer.");process.exit(0);}
initializeApp({credential:cert(JSON.parse(SEG))});
const db=getFirestore();db.settings({preferRest:true});
const API="https://api.pluggy.ai";
/* SO_PEDIDO=1 (roda a cada 5 min junto com os avisos): só segue se alguém apertou "Buscar agora" no app */
const SO_PEDIDO=process.env.SO_PEDIDO==="1";
if(SO_PEDIDO){let tem=false;for(const u of await db.collection("users").listDocuments()){const p=(await u.collection("docs").doc("ofpedido").get()).data();if(p&&p.em>(p.feito||0)){tem=true;break;}}
  if(!tem){console.log("Sem pedido de atualização.");process.exit(0);}}
const agora=Date.now(),HOJE=new Date(agora-3*3600e3).toISOString().slice(0,10);
const addD=(iso,n)=>new Date(Date.parse(iso+"T12:00:00Z")+n*864e5).toISOString().slice(0,10);
const brl=v=>"R$ "+Number(v).toFixed(2).replace(".",",");
const expId=tid=>"exp_bk"+String(tid).replace(/[^\w-]/g,"").slice(-14);

let KEY="";
async function pg(path){const r=await fetch(API+path,{headers:{"X-API-KEY":KEY}});const t=await r.text();
  if(!r.ok)throw new Error("Pluggy recusou "+path.split("?")[0]+" ("+r.status+"): "+t.slice(0,160));return JSON.parse(t);}
if(!SEM_BUSCA){const r=await fetch(API+"/auth",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({clientId:CID,clientSecret:SEC})});
  const j=await r.json();if(!j.apiKey){console.error("Client ID/Secret da Pluggy inválidos.",JSON.stringify(j).slice(0,160));process.exit(1);}KEY=j.apiKey;}

const CAT=[[/food|restaurant|delivery/i,"Alimentação"],[/groceries|supermarket/i,"Mercado"],
  [/transport|taxi|ride|fuel|gas station|parking|toll/i,"Transporte"],[/rent|housing|condominium|mortgage/i,"Moradia"],
  [/electricity|water|telecom|internet|phone|utilities/i,"Contas"],[/health|pharmacy|drugstore|hospital|doctor|dentist/i,"Saúde"],
  [/education|school|course|university|book/i,"Educação"],[/streaming|subscription|digital service|software/i,"Assinaturas"],
  [/entertainment|leisure|travel|tickets|games|bar/i,"Lazer"],[/clothing|apparel/i,"Vestuário"],[/shopping|online|marketplace/i,"Compras"],
  [/gym|sport|fitness/i,"Esportes"],[/beauty|personal care|hair/i,"Cuidados pessoais"],[/donation|charity/i,"Doações"]];
const PALAVRA=[[/ifood|rappi|restaurante|lanchonete|padaria|pizza|burger|acai|cafe|sorvete/i,"Alimentação"],[/uber|99app|99 pop|posto|combust|shell|ipiranga/i,"Transporte"],
  [/atacad|supermerc|mercadinho|assai|carrefour|frutaria/i,"Mercado"],[/farmac|drogar|pague menos/i,"Saúde"],
  [/netflix|spotify|youtube|prime video|disney|apple\.com|google|capcut|canva|chatgpt|openai|anthropic|claude/i,"Assinaturas"],
  [/enel|cagece|claro|vivo|tim |oi fibra/i,"Contas"],[/academia|smart ?fit|natac/i,"Esportes"],[/ingresso|cinema|show/i,"Lazer"],
  [/universidade|faculdade|curso|livraria/i,"Educação"],[/^(pix enviado|transferencia enviada|transferência enviada)/i,"Pix para pessoas"],[/amazon|mercadolivre|mercado livre|shopee|magalu|aliexpress|shein|loja/i,"Compras"],[/floricultura/i,"Outros"]];
const categoria=t=>{for(const [r,c] of PALAVRA)if(r.test(t.description||""))return c;
  const k=[t.category,t.categoryId].filter(Boolean).join(" ");for(const [r,c] of CAT)if(r.test(k))return c;return "Outros";};

async function transacoes(conta,desde){const out=[];let q=`?accountId=${conta}&dateFrom=${desde}`;
  for(let i=0;i<40&&q;i++){const j=await pg("/v2/transactions"+q);out.push(...(j.results||[]));
    const n=j.next;q=!n?null:n.startsWith("/v2/transactions")?n.slice(16):n.startsWith("?")?n:n.startsWith("http")?n.slice(n.indexOf("?")):"?"+n;
    if(q&&!/accountId=/.test(q))q+=`&accountId=${conta}`;}return out;}

/* escreve em lotes (a API aceita até 500 por lote) */
async function emLotes(ops){for(let i=0;i<ops.length;i+=400){const b=db.batch();ops.slice(i,i+400).forEach(([tipo,ref,dado])=>tipo==="del"?b.delete(ref):b.set(ref,dado));await b.commit();}}
const ord=o=>o&&typeof o==="object"&&!Array.isArray(o)?Object.keys(o).sort().reduce((r,k)=>(o[k]!==undefined&&(r[k]=ord(o[k])),r),{}):Array.isArray(o)?o.map(ord):o;
const igual=(a,b)=>JSON.stringify(ord(a))===JSON.stringify(ord(b));

const users=await db.collection("users").listDocuments();let pessoas=0;
for(const u of users){const docs=u.collection("docs");
  const cS=await docs.doc("pluggy").get();if(!cS.exists)continue;const C=cS.data();if(!C.on)continue;pessoas++;
  const itens=[...new Set([...ITENS.split(","),...(C.itens||[])].map(s=>String(s).trim()).filter(Boolean))];
  if(!itens.length&&!SEM_BUSCA){await docs.doc("pluggy").set({erro:"Nenhuma conexão: cadastre PLUGGY_ITEM_IDS no GitHub.",sync:agora,u:agora},{merge:true});continue;}
  const pedS=await docs.doc("ofpedido").get();const ped=pedS.exists?pedS.data():null;const pedido=!!(ped&&ped.em>(ped.feito||0));
  if(SO_PEDIDO&&!pedido)continue;
  /* quando o banco foi lido pela última vez e quando será o próximo (conexões MeuPluggy não aceitam atualização forçada) */
  const sincs=[];if(!SEM_BUSCA)for(const it of itens){try{const g=await pg("/items/"+it);sincs.push({last:g.lastUpdatedAt?Date.parse(g.lastUpdatedAt):null,next:g.nextAutoSyncAt?Date.parse(g.nextAutoSyncAt):null,st:g.status||""});}catch(e){}}
  if(pedido)await docs.doc("ofpedido").set({feito:Date.now()},{merge:true});
  const cfgD=(await docs.doc("cfg").get()).data()||{};const nomes=nomesDe(cfgD.nome);

  /* 1) buscar */
  /* primeira vez (ou histórico incompleto): o ano inteiro; depois, só os últimos 10 dias */
  const desde=process.env.TUDO!=="1"&&C.hist2&&C.desde?addD(C.desde,-10):(HOJE.slice(0,4)+"-01-01"<addD(HOJE,-90)?HOJE.slice(0,4)+"-01-01":addD(HOJE,-365));const contasNome={};const erros=[];const vindas=[];
  const SALDO={id:"finsaldo",c:"finsaldo",contas:[],caixinhas:[],cartoes:[],invest:[],em:agora};
  const bancoDe=n=>/nu pagamentos|nubank|platinum|ultravioleta|^nu\b/i.test(n)?"Nubank":/mercado ?pago/i.test(n)?"Mercado Pago":/inter\b/i.test(n)?"Inter":/caixa/i.test(n)?"Caixa":/ita[uú]/i.test(n)?"Itaú":/bradesco/i.test(n)?"Bradesco":/santander/i.test(n)?"Santander":/brasil|bb\b/i.test(n)?"Banco do Brasil":/picpay/i.test(n)?"PicPay":/c6/i.test(n)?"C6":n;
  for(const item of SEM_BUSCA?[]:itens){try{const acc=await pg(`/accounts?itemId=${item}`);
    let bancoItem="";for(const a of acc.results||[])if(a.type==="BANK")bancoItem=bancoDe(a.marketingName||a.name||"");
    for(const a of acc.results||[]){const cartao=a.type==="CREDIT";contasNome[a.id]=(a.marketingName||a.name||"Conta")+(cartao?" · cartão":"");
      const banco=bancoDe(a.marketingName||a.name||"")===(a.marketingName||a.name)?(bancoItem||a.name):bancoDe(a.marketingName||a.name||"");
      if(cartao){const cd=a.creditData||{};let bills=[];try{bills=((await pg(`/bills?accountId=${a.id}`)).results||[]).sort((x,y)=>String(y.dueDate).localeCompare(String(x.dueDate))).slice(0,3);}catch(e){}
        SALDO.cartoes.push({id:a.id,banco,nome:a.name,final:a.number,bandeira:cd.brand||"",nivel:cd.level||"",limite:+cd.creditLimit||0,disp:+cd.availableCreditLimit||0,usado:+a.balance||0,minimo:+cd.minimumPayment||0,
          vence:String(cd.balanceDueDate||"").slice(0,10),fecha:String(cd.balanceCloseDate||"").slice(0,10),
          faturas:bills.map(b=>({fecha:String(b.billClosingDate||"").slice(0,10),vence:String(b.dueDate||"").slice(0,10),total:+b.totalAmount||0,minimo:+b.minimumPaymentAmount||0,pago:(b.payments||[]).reduce((x,p)=>x+(+p.amount||0),0),encargos:(b.financeCharges||[]).reduce((x,f)=>x+(+f.amount||0),0)}))});}
      else{SALDO.contas.push({id:a.id,banco,nome:a.marketingName||a.name,saldo:+a.balance||0});
        for(const r of ((a.bankData||{}).reservedBalances||[]))SALDO.caixinhas.push({banco,nome:r.name,saldo:(r.availableAmounts||[]).reduce((x,m)=>x+(+m.amount||0),0)});}
      for(const t of await transacoes(a.id,desde)){const amt=Number(t.amount)||0;
        const saida=t.type?t.type==="DEBIT":(cartao?amt>0:amt<0);
        const cm=t.creditCardMetadata||{},pdP=t.paymentData||{};const docP=((pdP.payer||{}).documentNumber||{}).value,docR=((pdP.receiver||{}).documentNumber||{}).value;
        const pdLoc=cm.purchaseDate?new Date(Date.parse(cm.purchaseDate)-3*3600e3).toISOString().slice(0,10):"";
        vindas.push({id:"bk_"+String(t.id).replace(/[^\w-]/g,"").slice(0,60),c:"bk",tid:String(t.id),v:Math.abs(amt),
          mesmoCpf:!!(docP&&docR&&docP===docR)||undefined,compra:pdLoc||undefined,compraTs:cm.purchaseDate||undefined,parc:+cm.installmentNumber||undefined,parcTot:+cm.totalInstallments||undefined,
          desc:(t.descriptionRaw||t.description||"Transação").replace(/\s+/g," ").trim(),d:String(t.date).slice(0,10),
          tipo:saida?"saida":"entrada",cartao,conta:contasNome[a.id],pag:cartao?"Crédito":"Débito/Pix",cat:saida?categoria(t):"Entrada",catPluggy:t.category||""});}}
    try{const inv=await pg(`/investments?itemId=${item}`);for(const x of inv.results||[])if((+x.balance||0)>0)SALDO.invest.push({banco:bancoItem,nome:x.name,tipo:x.subtype||x.type,saldo:+x.balance||0,bruto:+x.amount||0,orig:+x.amountOriginal||0,vence:x.dueDate?String(x.dueDate).slice(0,10):"",taxa:x.rateType?(x.rateType==="SELIC"?"Selic":x.rateType)+(x.rate?` + ${String(x.rate).replace(".",",")}%`:""):(x.fixedAnnualRate?`${x.fixedAnnualRate}% a.a.`:"")});}catch(e){}
  }catch(e){erros.push(String(e.message||e).slice(0,140));console.error(e.message);}}

  /* 2) juntar com o que já existe e classificar tudo de novo (idempotente) */
  /* lê só o necessário (economiza a cota do Firebase): pacotes mensais + docs soltos antigos (migração) */
  const TIPOS=["bkm","expm","bk","exp","conta","backup","finag","finfixas","finsaldo","invhist"];
  const snap=await docs.where("c","in",TIPOS).get();const D=snap.docs.map(d=>d.data());
  const bkMap=new Map();for(const p of D.filter(x=>x.c==="bkm"))for(const b of p.L||[])bkMap.set(b.id,{...b,c:"bk"});
  for(const b of D.filter(x=>x.c==="bk"))if(!bkMap.has(b.id))bkMap.set(b.id,b);let novos=0;
  for(const n of vindas){const o=bkMap.get(n.id);if(!o){bkMap.set(n.id,{...n,em:agora});novos++;}
    else bkMap.set(n.id,{...o,...n,em:o.em,userInt:o.userInt,catUser:o.catUser,nomeUser:o.nomeUser,ed:o.ed,edNao:o.edNao,edObs:o.edObs});}
  const L=[...bkMap.values()].map(b=>{const x={...b};Object.keys(x).forEach(k=>x[k]===undefined&&delete x[k]);if(x.cartao===undefined)x.cartao=/cart[aã]o/i.test(x.conta||"");x.interno=classificaUma(x,nomes);x.naoConc=1;delete x.par;return x;});
  marcaPares(L,nomes);
  const efInt=b=>b.userInt!==undefined?!!b.userInt:!!b.interno;
  const ops=[];
  for(const b of L){b.st=efInt(b)?"interno":"ok";delete b.lanc;delete b.u;delete b.c;}
  /* pacote do banco por mês (1 documento por mês, em vez de 1 por transação) */
  const porMes=(arr,campo)=>{const m=new Map();for(const x of arr){const k=String(x[campo]||"sem-data").slice(0,7);if(!m.has(k))m.set(k,[]);m.get(k).push(x);}return m;};
  const pacote=(pref,c,mapa)=>{const vistos=new Set();for(const [m,arr] of mapa){const id=pref+m;vistos.add(id);arr.sort((a,b)=>String(a.d).localeCompare(String(b.d))||String(a.id).localeCompare(String(b.id)));
      const o=D.find(x=>x.id===id);if(!o||!igual(o.L,arr))ops.push(["set",docs.doc(id),{id,c,m,L:arr,u:agora}]);}
    for(const o of D.filter(x=>x.c===c&&!vistos.has(x.id)))ops.push(["del",docs.doc(o.id)]);};
  pacote("bkm_","bkm",porMes(L,"d"));
  for(const b of D.filter(x=>x.c==="bk"))ops.push(["del",docs.doc(b.id)]);

  /* 3) LISTA ÚNICA DE GASTOS (exp): o que realmente saiu.
        Pix/débito na data; cartão à vista na data da compra; parcelado = UMA compra com o valor cheio na data da compra.
        Investimento, caixinha, transferência entre suas contas e pagamento de fatura nunca entram. */
  const quer=new Map();const grupos=new Map();
  for(const b of L){if(b.tipo!=="saida"||efInt(b))continue;
    if(b.cartao&&(b.parcTot||0)>1){const k=(b.conta||"")+"|"+(b.compraTs||b.compra||b.d)+"|"+b.parcTot;const g=grupos.get(k)||{L:[],k};g.L.push(b);grupos.set(k,g);continue;}
    const id=expId(b.tid);quer.set(id,{id,c:"exp",v:b.v,desc:b.nomeUser||b.desc,descBanco:b.desc,cat:b.catUser||b.cat||"Outros",pag:b.pag,d:b.cartao&&b.compra?b.compra:b.d,bk:b.id,conta:b.conta});}
  for(const g of grupos.values()){g.L.sort((a,b)=>(a.parc||0)-(b.parc||0));const f=g.L[0],tot=f.parcTot;const nums=new Set(g.L.map(x=>x.parc));
    const ult=g.L[g.L.length-1].v;const cheio=g.L.length>=tot&&nums.size>=tot?g.L.reduce((a,x)=>a+x.v,0):g.L.reduce((a,x)=>a+x.v,0)+(tot-nums.size)*ult;
    const base=String(g.L.map(x=>x.desc).sort((a,b)=>b.length-a.length)[0]).replace(/\s*\d{1,2}\s*\/\s*\d{1,2}\s*$/,"").trim();
    const h=[...g.k].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7).toString(36);const id="exp_bkc_"+h;const cu=g.L.find(x=>x.catUser);const nu=g.L.find(x=>x.nomeUser);
    quer.set(id,{id,c:"exp",v:Math.round(cheio*100)/100,desc:nu?`${nu.nomeUser} (${tot}x de ${brl(ult)})`:`${base} (${tot}x de ${brl(ult)})`,descBanco:base,nome:nu?nu.nomeUser:"",cat:(cu&&cu.catUser)||f.cat||"Outros",pag:"Crédito parcelado",d:f.compra||f.d,bk:f.id,bks:g.L.map(x=>x.id),parcTot:tot,conta:f.conta});}
  const backup=D.find(x=>x.id==="backup_gastos_2026")||{id:"backup_gastos_2026",c:"backup",meses:{},criado:agora};let guardou=0;
  if(process.env.DUMPQ)(await import("fs")).writeFileSync(process.env.DUMPQ,JSON.stringify([...quer.values()]));
  /* gastos manuais soltos vão para a cópia; os espelhos soltos antigos saem (agora ficam no pacote mensal) */
  for(const e of D.filter(x=>x.c==="exp")){
    if(!e.bk&&!String(e.id).startsWith("exp_bk")){const m=String(e.d||"sem-data").slice(0,7);(backup.meses[m]=backup.meses[m]||[]).push({d:e.d,v:e.v,desc:e.desc||"",cat:e.cat||"",pag:e.pag||""});guardou++;}
    ops.push(["del",docs.doc(e.id)]);}
  pacote("expm_","expm",porMes([...quer.values()].map(q=>{const x={...q};delete x.c;return x;}),"d"));
  if(guardou){backup.u=agora;ops.push(["set",docs.doc(backup.id),backup]);}
  if(!SEM_BUSCA&&(SALDO.contas.length||SALDO.cartoes.length)){SALDO.u=agora;ops.push(["set",docs.doc("finsaldo"),SALDO]);}
  /* histórico diário do investimento (saldo e valor aplicado), para mostrar o rendimento de cada dia */
  if(!SEM_BUSCA&&SALDO.invest.length){const nu=SALDO.invest.filter(x=>/nubank|nu pag/i.test(x.banco||""));if(nu.length){
    const ih=D.find(x=>x.id==="invhist")||{id:"invhist",c:"invhist",m:{}};ih.m=ih.m||{};const dia=new Date(Date.now()-3*3600e3).toISOString().slice(0,10);
    ih.m[dia]={s:Math.round(nu.reduce((a,x)=>a+(+x.saldo||0),0)*100)/100,o:Math.round(nu.reduce((a,x)=>a+(+x.orig||0),0)*100)/100};ih.u=agora;ops.push(["set",docs.doc("invhist"),ih]);}}
  /* contas a receber que versões antigas criaram a partir do banco */
  for(const c of D.filter(x=>x.c==="conta"&&(x.bk||String(x.id).startsWith("conta_bk"))))ops.push(["del",docs.doc(c.id)]);
  for(const c of D.filter(x=>x.c==="conta"&&x.bkConf)){const n={...c};delete n.bkConf;n.u=agora;ops.push(["set",docs.doc(c.id),n]);}
  if(SIMULAR){const r={};ops.forEach(([t,ref])=>{const k=t+" "+ref.id.replace(/_.*$/,"");r[k]=(r[k]||0)+1;});console.log("SIMULAÇÃO",r,"backup:",guardou);continue;}
  await emLotes(ops);
  if(SEM_BUSCA){console.log("Reorganizado:",ops.length,"ajustes,",guardou,"gastos guardados na cópia");continue;}
  await docs.doc("pluggy").set({desde:HOJE,hist:!erros.length,hist2:!erros.length,sync:agora,sincs,contas:Object.values(contasNome),erro:erros[0]||null,u:agora},{merge:true});
  console.log(u.id.slice(0,6),"→",novos,"transações novas ·",ops.length,"ajustes ·",guardou,"gastos manuais guardados na cópia");

  /* 4) agentes (só com o que é válido) */
  const val=L.filter(b=>!efInt(b)&&b.d<=HOJE);const sai=val.filter(b=>b.tipo==="saida");
  const AG=D.find(x=>x.id==="finag")||{id:"finag",c:"finag"};const alertas=[];
  if(AG.vigiaEm!==HOJE){const med={};for(const g of sai.filter(x=>x.d<addD(HOJE,-2)))(med[g.catUser||g.cat]=med[g.catUser||g.cat]||[]).push(g.v);
    for(const t of sai.filter(x=>x.d>=addD(HOJE,-2))){const Lm=med[t.catUser||t.cat]||[];const m=Lm.length>=4?Lm.reduce((a,b)=>a+b,0)/Lm.length:0;
      if(m&&t.v>Math.max(3*m,m+80))alertas.push({k:"vigia",t:`${t.desc}: ${brl(t.v)}`,b:`${Math.round(t.v/m)}× a sua média em ${t.catUser||t.cat} (${brl(m)}).`});
      const dup=sai.filter(y=>y!==t&&y.d===t.d&&y.v===t.v&&y.desc===t.desc&&y.conta===t.conta);if(dup.length&&t.id<dup[0].id)alertas.push({k:"vigia",t:`Cobrança repetida: ${t.desc}`,b:`${dup.length+1}× de ${brl(t.v)} no mesmo dia. Confira com o banco.`});}
    AG.vigiaEm=HOJE;}
  {const grupos={};for(const t of sai){const k=t.desc.toLowerCase().replace(/\d+\/\d+/g,"").replace(/[\d*#.\-\/]+/g," ").replace(/\s+/g," ").trim().slice(0,22);(grupos[k]=grupos[k]||[]).push(t);}
    AG.assin=Object.values(grupos).map(Lg=>{const meses=new Set(Lg.map(x=>x.d.slice(0,7)));const v=Lg.map(x=>x.v);const mx=Math.max(...v),mn=Math.min(...v);
      return meses.size>=2&&mx-mn<=Math.max(2,mx*.1)&&!/\d+\/\d+/.test(Lg[0].desc)?{n:Lg[Lg.length-1].desc,v:Lg[Lg.length-1].v,meses:meses.size,ult:Lg.map(x=>x.d).sort().pop()}:null;}).filter(Boolean).filter(a=>a.ult>=addD(HOJE,-40)).slice(0,12);
    const novas=AG.assin.filter(a=>!(AG.assinVistas||[]).includes(a.n));
    if(novas.length)alertas.push({k:"assin",t:`${novas.length} cobrança(s) que se repetem todo mês`,b:novas.slice(0,3).map(a=>a.n+" "+brl(a.v)).join(" · ")});
    AG.assinVistas=[...new Set([...(AG.assinVistas||[]),...novas.map(a=>a.n)])].slice(-60);}
  if(!AG.tendEm||AG.tendEm<=addD(HOJE,-15)){const soma=(a,b)=>{const r={};for(const g of sai.filter(x=>x.d>=a&&x.d<b))r[g.catUser||g.cat]=(r[g.catUser||g.cat]||0)+g.v;return r;};
    const A=soma(addD(HOJE,-30),addD(HOJE,1)),B=soma(addD(HOJE,-60),addD(HOJE,-30));
    if(Object.keys(B).length){const dif=[...new Set([...Object.keys(A),...Object.keys(B)])].map(c=>({c,d:(A[c]||0)-(B[c]||0)})).filter(x=>Math.abs(x.d)>=40).sort((x,y)=>Math.abs(y.d)-Math.abs(x.d)).slice(0,3);
      if(dif.length)alertas.push({k:"tend",t:"Resumo dos últimos 15 dias",b:dif.map(x=>`${x.c} ${x.d>0?"subiu":"caiu"} ${brl(Math.abs(x.d))}`).join(" · ")});}
    AG.tendEm=HOJE;}
  {const mes=HOJE.slice(0,7),dia=+HOJE.slice(8),ultimo=new Date(+mes.slice(0,4),+mes.slice(5,7),0).getDate();
    const gasto=sai.filter(x=>x.d.startsWith(mes)).reduce((a,g)=>a+g.v,0);const aCair=L.filter(b=>!efInt(b)&&b.tipo==="saida"&&b.d.startsWith(mes)&&b.d>HOJE).reduce((a,g)=>a+g.v,0);
    const lim=+cfgD.orc||0;AG.proj={mes,gasto,aCair,lim,em:HOJE};
    if(lim&&gasto+aCair>lim*1.05&&AG.projAvisoMes!==mes){alertas.push({k:"proj",t:"O mês vai passar do limite",b:`${brl(gasto)} gastos + ${brl(aCair)} que ainda caem, para um limite de ${brl(lim)}.`});AG.projAvisoMes=mes;}}
  /* lembretes: faturas (dia de vencimento do cartão) e contas fixas (doc finfixas), 3 dias antes e no dia, uma vez cada */
  {const horaLocal=new Date(agora-3*3600e3).getUTCHours();const env=AG.lemb||{};
    if(horaLocal>=8){const ym=HOJE.slice(0,7);const prox=dia=>{let d=ym+"-"+String(Math.min(dia,28)).padStart(2,"0");if(d<HOJE){d=addD(d,32).slice(0,7)+"-"+String(Math.min(dia,28)).padStart(2,"0");}return d;};
      const pago=(mes,v,rx)=>L.some(b=>b.tipo==="saida"&&b.d.slice(0,7)===mes&&(rx?rx.test(b.desc):Math.abs(b.v-v)<=Math.max(1,v*.03)));
      const itensL=[];for(const c of SALDO.cartoes.length?SALDO.cartoes:((D.find(x=>x.id==="finsaldo")||{}).cartoes||[])){const dia=+String(c.vence||"").slice(8,10)||0;if(dia)itensL.push({k:"fat_"+c.final,n:`Fatura ${c.banco} (final ${c.final})`,dia,v:0,rx:/pagamento (de )?fatura/i,banco:c.banco});}
      for(const f of ((D.find(x=>x.id==="finfixas")||{}).L||[]))if(+f.dia)itensL.push({k:"fix_"+f.id,n:f.n,dia:+f.dia,v:+f.v||0});
      for(const it of itensL){const d=prox(it.dia);const falta=Math.round((Date.parse(d)-Date.parse(HOJE))/864e5);if(falta!==3&&falta!==0)continue;
        if(it.v&&pago(d.slice(0,7),it.v))continue;const chave=it.k+"_"+d+"_"+falta;if(env[chave])continue;env[chave]=1;
        alertas.push({k:"lemb",t:falta?`${it.n} vence em 3 dias`:`${it.n} vence hoje`,b:`${falta?"Dia "+d.slice(8,10)+"/"+d.slice(5,7):"Hoje"}${it.v?" · "+brl(it.v):""}. Toque para ver no Moving Up.`});}
      AG.lemb=Object.fromEntries(Object.entries(env).filter(([k])=>k.split("_").slice(-2,-1)[0]>=addD(HOJE,-40)));}}
  /* relatório do mês anterior: no dia 1º (ou na primeira execução do mês) */
  {const mesAnt=addD(HOJE.slice(0,7)+"-01",-1).slice(0,7);
    if(AG.relMes!==mesAnt&&+HOJE.slice(8,10)<=5){const S2=L.filter(b=>!efInt(b)&&b.d.startsWith(mesAnt));const ent=S2.filter(b=>b.tipo==="entrada").reduce((a,b)=>a+b.v,0),sai2=S2.filter(b=>b.tipo==="saida").reduce((a,b)=>a+b.v,0);
      if(S2.length){alertas.push({k:"rel",t:`Seu relatório de ${["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"][+mesAnt.slice(5)-1]} está pronto`,b:`Entrou ${brl(ent)} · saiu ${brl(sai2)} · ${ent-sai2>=0?"sobrou "+brl(ent-sai2):"faltou "+brl(sai2-ent)}. Abra Dinheiro → Ano.`});}
      AG.relMes=mesAnt;}}
  AG.alertas=[...alertas.map(a=>({...a,em:HOJE})),...(AG.alertas||[])].slice(0,25);AG.u=agora;
  await docs.doc("finag").set(AG);
  if(process.env.SEM_AVISO!=="1")for(const [i,a] of alertas.slice(0,3).entries())
    await db.collection("pushq").doc(`${u.id}_of_${agora}_${i}`).set({uid:u.id,at:agora,rep:"",tzo:0,t:a.t,b:a.b});
}
console.log("Open Finance: "+pessoas+" pessoa(s) verificada(s).");
