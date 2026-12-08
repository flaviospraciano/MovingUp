/* Moving Up · Open Finance pelo GitHub Actions (de graça, via Pluggy / Meu Pluggy).
   A cada execução, para cada pessoa que ligou o Open Finance em Ajustes (doc "pluggy" com on:true):
   · busca as transações novas dos bancos e cartões conectados no Meu Pluggy;
   · grava cada uma uma vez só (users/{uid}/docs/bk_<id da transação>) na fila "Do banco · revisar";
   · se a pessoa ligou "confirmar sozinho", já lança como gasto ou entrada quando a categoria é segura;
   · roda os agentes: Vigia (todo dia), Tendências (a cada 15 dias), Projeção (todo mês) e Caça-assinaturas.
   Segredos no GitHub: FIREBASE_SERVICE_ACCOUNT (o mesmo dos avisos), PLUGGY_CLIENT_ID, PLUGGY_CLIENT_SECRET
   e PLUGGY_ITEM_IDS (os IDs das conexões do Meu Pluggy, separados por vírgula). Nada disso aparece no app. */
import {initializeApp,cert} from "firebase-admin/app";
import {getFirestore} from "firebase-admin/firestore";

const {FIREBASE_SERVICE_ACCOUNT:SEG,PLUGGY_CLIENT_ID:CID,PLUGGY_CLIENT_SECRET:SEC,PLUGGY_ITEM_IDS:ITENS=""}=process.env;
if(!SEG||!CID||!SEC){console.log("Faltam segredos (FIREBASE_SERVICE_ACCOUNT, PLUGGY_CLIENT_ID ou PLUGGY_CLIENT_SECRET). Nada a fazer.");process.exit(0);}
initializeApp({credential:cert(JSON.parse(SEG))});
const db=getFirestore();
const API="https://api.pluggy.ai";
const agora=Date.now(),HOJE=new Date(agora-3*3600e3).toISOString().slice(0,10);
const addD=(iso,n)=>new Date(Date.parse(iso+"T12:00:00Z")+n*864e5).toISOString().slice(0,10);
const brl=v=>"R$ "+Number(v).toFixed(2).replace(".",",");

let KEY="";
async function pg(path){const r=await fetch(API+path,{headers:{"X-API-KEY":KEY}});const t=await r.text();
  if(!r.ok)throw new Error("Pluggy recusou "+path.split("?")[0]+" ("+r.status+"): "+t.slice(0,160));return JSON.parse(t);}
{const r=await fetch(API+"/auth",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({clientId:CID,clientSecret:SEC})});
  const j=await r.json();if(!j.apiKey){console.error("Client ID/Secret da Pluggy inválidos.",JSON.stringify(j).slice(0,160));process.exit(1);}KEY=j.apiKey;}

/* Categoria da Pluggy → categoria do app */
const CAT=[[/food|restaurant|delivery|groceries.*restaurant/i,"Alimentação"],[/groceries|supermarket/i,"Mercado"],
  [/transport|taxi|ride|fuel|gas station|parking|toll|public transport/i,"Transporte"],[/rent|housing|condominium|mortgage/i,"Moradia"],
  [/electricity|water|telecom|internet|phone|utilities|bills/i,"Contas"],[/health|pharmacy|drugstore|hospital|doctor|dentist/i,"Saúde"],
  [/education|school|course|university|book/i,"Educação"],[/streaming|subscription|digital service|software/i,"Assinaturas"],
  [/entertainment|leisure|travel|tickets|games|bar/i,"Lazer"],[/clothing|apparel|shopping/i,"Vestuário"],
  [/gym|sport|fitness/i,"Esportes"],[/beauty|personal care|hair/i,"Cuidados pessoais"],[/donation|charity/i,"Doações"]];
const PALAVRA=[[/ifood|rappi|restaurante|lanchonete|padaria|pizza|burger|acai|cafe/i,"Alimentação"],[/uber|99app|99 pop|posto|combust|shell|ipiranga/i,"Transporte"],
  [/atacad|supermerc|mercad|assai|carrefour/i,"Mercado"],[/farmac|drogar|pague menos|droga/i,"Saúde"],
  [/netflix|spotify|youtube|prime video|disney|apple\.com|google|capcut|canva|chatgpt|openai|anthropic|claude/i,"Assinaturas"],
  [/enel|cagece|claro|vivo|tim |oi fibra|internet/i,"Contas"],[/academia|smart ?fit|natac/i,"Esportes"]];
const categoria=(t)=>{for(const [r,c] of PALAVRA)if(r.test(t.description||""))return c;
  const k=[t.category,t.categoryId].filter(Boolean).join(" ");for(const [r,c] of CAT)if(r.test(k))return c;return "Outros";};
/* Movimentos que não são gasto de verdade: pagar a fatura, mexer entre contas suas, aplicar/resgatar */
const INTERNO=/pagamento (de )?fatura|pgto fatura|pag fatura|transf.*mesma titularidade|aplica[cç][aã]o|resgate|rdb|cdb|poupan[cç]a|invest/i;

/* /v2/transactions com cursor: "next" já vem pronto (query string) ou null no fim */
async function transacoes(conta,desde){const out=[];let q=`?accountId=${conta}&dateFrom=${desde}`;
  for(let i=0;i<40&&q;i++){const j=await pg("/v2/transactions"+q);out.push(...(j.results||[]));
    const n=j.next;q=!n?null:n.startsWith("/v2/transactions")?n.slice(16):n.startsWith("?")?n:n.startsWith("http")?n.slice(n.indexOf("?")):"?"+n;
    if(q&&!/accountId=/.test(q))q+=`&accountId=${conta}`;}return out;}

const users=await db.collection("users").listDocuments();let pessoas=0;
for(const u of users){const docs=u.collection("docs");
  const cS=await docs.doc("pluggy").get();if(!cS.exists)continue;const C=cS.data();if(!C.on)continue;pessoas++;
  const itens=[...new Set([...ITENS.split(","),...(C.itens||[])].map(s=>String(s).trim()).filter(Boolean))];
  if(!itens.length){await docs.doc("pluggy").set({...C,erro:"Nenhuma conexão: cadastre PLUGGY_ITEM_IDS no GitHub.",sync:agora},{merge:true});continue;}
  const desde=C.desde||addD(HOJE,-30);let novos=0,auto=0,conc=0;
  /* gastos que você já lançou à mão: o do banco junta com eles em vez de duplicar */
  const manu=(await docs.where("c","==","exp").get()).docs.map(d=>d.data()).filter(x=>!x.bk&&!x.bkConf&&x.d>=addD(desde,-10));
  const dd=(a,b)=>Math.abs(Date.parse(a)-Date.parse(b))/864e5;const contasNome={};const erros=[];
  for(const item of itens){try{
    const acc=await pg(`/accounts?itemId=${item}`);
    for(const a of acc.results||[]){contasNome[a.id]=(a.marketingName||a.name||"Conta")+(a.type==="CREDIT"?" · cartão":"");
      for(const t of await transacoes(a.id,addD(desde,-3))){
        const id="bk_"+String(t.id).replace(/[^\w-]/g,"").slice(0,60);const ref=docs.doc(id);
        if((await ref.get()).exists)continue;
        const cartao=a.type==="CREDIT";const amt=Number(t.amount)||0;
        /* DEBIT é saída (compra no cartão, Pix enviado); sem type, usa o sinal */
        const saida=t.type?t.type==="DEBIT":(cartao?amt>0:amt<0);
        const desc=(t.descriptionRaw||t.description||"Transação").replace(/\s+/g," ").trim();
        const interno=INTERNO.test(desc)||(cartao&&!saida); /* crédito no cartão = pagamento da fatura ou estorno */
        const doc={id,c:"bk",tid:t.id,v:Math.abs(amt),desc,d:String(t.date).slice(0,10),tipo:saida?"saida":"entrada",
          cat:saida?categoria(t):"Entrada",conta:contasNome[a.id],pag:cartao?"Crédito":"Débito/Pix",catPluggy:t.category||"",
          st:interno?"ignorado":"novo",interno:interno||undefined,em:agora};
        Object.keys(doc).forEach(k=>doc[k]===undefined&&delete doc[k]);
        const m=!interno&&saida?manu.find(x=>Math.abs((+x.v||0)-doc.v)<0.01&&dd(x.d,doc.d)<=3):null;
        if(m){manu.splice(manu.indexOf(m),1);doc.st="conc";doc.lanc=m.id;await docs.doc(m.id).set({bkConf:id,conta:doc.conta,...(m.pag?{}:{pag:doc.pag})},{merge:true});conc++;}
        /* confirmar sozinho: só saídas com categoria reconhecida */
        else if(C.auto&&!interno&&saida&&doc.cat!=="Outros"){const g={id:"exp_bk"+doc.tid.slice(-14),c:"exp",v:doc.v,desc:doc.desc,cat:doc.cat,pag:doc.pag,d:doc.d,bk:id};
          await docs.doc(g.id).set(g);doc.st="ok";doc.lanc=g.id;auto++;}
        await ref.set(doc);novos++;}}
  }catch(e){erros.push(String(e.message||e).slice(0,140));console.error(e.message);}}
  await docs.doc("pluggy").set({...C,desde:HOJE,sync:agora,contas:Object.values(contasNome),erro:erros[0]||null},{merge:true});
  if(novos)console.log(u.id.slice(0,6),"→",novos,"transações novas,",auto,"lançadas sozinhas,",conc,"juntadas com lançamentos manuais");

  /* ===== Agentes ===== */
  const ex=(await docs.where("c","==","exp").get()).docs.map(d=>d.data()).filter(x=>x.d>=addD(HOJE,-120));
  const bks=(await docs.where("c","==","bk").get()).docs.map(d=>d.data()).filter(x=>x.d>=addD(HOJE,-120)&&!x.interno&&x.st!=="ignorado");
  const AG=(await docs.doc("finag").get()).data()||{id:"finag",c:"finag"};const alertas=[];

  /* Vigia (diário): compra muito acima da média da categoria, ou cobrança repetida no mesmo dia */
  if(AG.vigiaEm!==HOJE){const med={};for(const g of ex.filter(x=>x.d<addD(HOJE,-2))){(med[g.cat]=med[g.cat]||[]).push(+g.v);}
    for(const t of bks.filter(x=>x.tipo==="saida"&&x.d>=addD(HOJE,-2))){const L=med[t.cat]||[];
      const m=L.length>=4?L.reduce((a,b)=>a+b,0)/L.length:0;
      if(m&&t.v>Math.max(3*m,m+80))alertas.push({k:"vigia",t:`${t.desc}: ${brl(t.v)}`,b:`${Math.round(t.v/m)}× a sua média em ${t.cat} (${brl(m)}).`});
      const dup=bks.filter(y=>y!==t&&y.d===t.d&&y.v===t.v&&y.desc===t.desc);if(dup.length)alertas.push({k:"vigia",t:`Cobrança repetida: ${t.desc}`,b:`${dup.length+1}× de ${brl(t.v)} no dia ${t.d.slice(8)}/${t.d.slice(5,7)}. Confira se não foi cobrado duas vezes.`});}
    AG.vigiaEm=HOJE;}

  /* Caça-assinaturas: mesmo estabelecimento, valor parecido, em 2+ meses diferentes */
  {const grupos={};for(const t of bks.filter(x=>x.tipo==="saida")){const k=t.desc.toLowerCase().replace(/[\d*#.\-\/]+/g," ").replace(/\s+/g," ").trim().slice(0,22);(grupos[k]=grupos[k]||[]).push(t);}
    AG.assin=Object.entries(grupos).map(([k,L])=>{const meses=new Set(L.map(x=>x.d.slice(0,7)));const v=L.map(x=>x.v);const mx=Math.max(...v),mn=Math.min(...v);
      return meses.size>=2&&mx-mn<=Math.max(2,mx*.1)?{n:L[L.length-1].desc,v:L[L.length-1].v,meses:meses.size,ult:L.map(x=>x.d).sort().pop()}:null;}).filter(Boolean)
      .filter(a=>a.ult>=addD(HOJE,-40)).sort((a,b)=>b.v-a.v).slice(0,12);
    const novas=AG.assin.filter(a=>!(AG.assinVistas||[]).includes(a.n));
    if(novas.length)alertas.push({k:"assin",t:`${novas.length} cobrança(s) que se repetem todo mês`,b:novas.slice(0,3).map(a=>a.n+" "+brl(a.v)).join(" · ")});
    AG.assinVistas=[...new Set([...(AG.assinVistas||[]),...novas.map(a=>a.n)])].slice(-60);}

  /* Tendências (a cada 15 dias): últimos 30 dias contra os 30 anteriores, por categoria */
  if(!AG.tendEm||AG.tendEm<=addD(HOJE,-15)){const soma=(a,b)=>{const r={};for(const g of ex.filter(x=>x.d>=a&&x.d<b))r[g.cat]=(r[g.cat]||0)+ +g.v;return r;};
    const A=soma(addD(HOJE,-30),addD(HOJE,1)),B=soma(addD(HOJE,-60),addD(HOJE,-30));
    const dif=[...new Set([...Object.keys(A),...Object.keys(B)])].map(c=>({c,a:A[c]||0,b:B[c]||0,d:(A[c]||0)-(B[c]||0)})).filter(x=>Math.abs(x.d)>=40).sort((x,y)=>Math.abs(y.d)-Math.abs(x.d)).slice(0,5);
    AG.tend={em:HOJE,itens:dif,tot:Object.values(A).reduce((a,b)=>a+b,0),totAnt:Object.values(B).reduce((a,b)=>a+b,0)};AG.tendEm=HOJE;
    if(dif.length)alertas.push({k:"tend",t:"Resumo dos últimos 15 dias",b:dif.slice(0,3).map(x=>`${x.c} ${x.d>0?"subiu":"caiu"} ${brl(Math.abs(x.d))}`).join(" · ")});}

  /* Projeção (todo mês e atualizada todo dia): ritmo do mês → fim do mês, contra o limite */
  {const mes=HOJE.slice(0,7),dia=+HOJE.slice(8),ultimo=new Date(+mes.slice(0,4),+mes.slice(5,7),0).getDate();
    const gasto=ex.filter(x=>x.d.startsWith(mes)).reduce((a,g)=>a+ +g.v,0);const proj=dia>=3?gasto/dia*ultimo:null;
    const lim=+((await docs.doc("cfg").get()).data()||{}).orc||0;
    AG.proj={mes,gasto,proj,lim,em:HOJE,folgaDia:lim&&proj?Math.max(0,(lim-gasto)/(ultimo-dia+1)):null};
    if(lim&&proj&&proj>lim*1.05&&AG.projAvisoMes!==mes){alertas.push({k:"proj",t:"No ritmo atual, o limite estoura",b:`Previsão de ${brl(proj)} para um limite de ${brl(lim)}. Para fechar no limite: até ${brl(AG.proj.folgaDia)} por dia.`});AG.projAvisoMes=mes;}}

  AG.alertas=[...alertas.map(a=>({...a,em:HOJE})),...(AG.alertas||[])].slice(0,25);AG.u=agora;
  await docs.doc("finag").set(AG);
  const avisar=[...(novos&&!C.auto?[{t:`${novos} transação(ões) do banco para revisar`,b:"Abra o Moving Up e confirme com um toque."}]:[]),...alertas];
  for(const [i,a] of avisar.slice(0,3).entries())
    await db.collection("pushq").doc(`${u.id}_of_${agora}_${i}`).set({uid:u.id,at:agora,rep:"",tzo:0,t:a.t,b:a.b});
}
console.log("Open Finance: "+pessoas+" pessoa(s) verificada(s).");
