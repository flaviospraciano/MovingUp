/* Moving Up · Pacotes mensais do banco (v96)
   O robô guarda o banco em 1 documento por mês (bkm_AAAA-MM = transações; expm_AAAA-MM = lista única de gastos).
   Aqui eles são abertos na memória como se fossem documentos soltos (c:"bk" e c:"exp"), então planilha, gráficos,
   Jarvis e contas continuam funcionando igual — mas o Firebase lê ~30 documentos em vez de ~3.300.
   Editar uma transação (categoria, "é interno", edital) grava de volta dentro do pacote do mês. */
const PK={key:"",ids:new Set()};
function pkAbre(){const B=[];DB.docs.forEach(d=>{if(d.c==="bkm"||d.c==="expm")B.push(d);});
  const key=B.map(b=>b.id+":"+(b.u||0)).sort().join("|");
  if(key===PK.key&&[...PK.ids].every(id=>DB.docs.has(id)))return false;
  PK.ids.forEach(id=>{const d=DB.docs.get(id);if(d&&d._vb)DB.docs.delete(id);});PK.ids.clear();
  for(const b of B){const c=b.c==="bkm"?"bk":"exp";for(const x of b.L||[]){const o=DB.docs.get(x.id);if(o&&!o._vb)continue;DB.docs.set(x.id,Object.assign({},x,{c,_vb:b.id}));PK.ids.add(x.id);}}
  PK.key=key;return true;}
/* grava uma entrada de volta no pacote dela */
function pkGrava(doc){const b=DB.docs.get(doc._vb);if(!b)return;const L=b.L||[];const i=L.findIndex(x=>x.id===doc.id);
  const e=Object.assign({},doc);delete e._vb;delete e.c;delete e.u;if(i>=0)L[i]=e;else L.push(e);b.L=L;_pkSave(b);}
function pkBkSet(id,campos){const b=DB.docs.get(id);if(!b||!b._vb)return;Object.assign(b,campos);pkGrava(b);}
const _pkSave=save;
save=function(doc){if(doc&&doc._vb){
    if(doc.c==="exp"){/* categoria editada na planilha: vale também para a(s) transação(ões) do banco */
      (doc.bks||[doc.bk]).filter(Boolean).forEach(id=>{const bk=DB.docs.get(id);if(bk&&bk.catUser!==doc.cat)pkBkSet(id,{catUser:doc.cat});});}
    doc.u=Date.now();DB.docs.set(doc.id,doc);pkGrava(doc);try{if(typeof pushAgendar==="function")pushAgendar();}catch(e){}return doc;}
  return _pkSave.apply(this,arguments);};
const _pkRemove=removeDoc;
removeDoc=function(id){const d=DB.docs.get(id);if(d&&d._vb){
    /* apagar um gasto do banco = dizer que não é gasto (movimento interno); o robô respeita */
    if(d.c==="exp"){(d.bks||[d.bk]).filter(Boolean).forEach(x=>pkBkSet(x,{userInt:true}));
      const b=DB.docs.get(d._vb);if(b){b.L=(b.L||[]).filter(x=>x.id!==id);_pkSave(b);}DB.docs.delete(id);PK.ids.delete(id);}
    else if(d.c==="bk")pkBkSet(id,{userInt:true});
    toast&&toast("landmark","Marcado como movimento interno","Não conta mais como gasto. Desfaça em Dinheiro → Movimentações.");return;}
  return _pkRemove.apply(this,arguments);};
/* abre os pacotes antes de cada desenho da tela e ao iniciar */
if(typeof rr==="function"){const _rrPK=rr;rr=function(){try{pkAbre();}catch(e){console.warn(e);}return _rrPK.apply(this,arguments);};}
setTimeout(()=>{try{if(pkAbre())rr();}catch(e){}},1200);
setInterval(()=>{try{if(pkAbre())rr();}catch(e){}},5000);
