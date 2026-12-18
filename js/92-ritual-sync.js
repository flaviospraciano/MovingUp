/* Moving Up · Ritual da manhã + lembretes que insistem + agenda ↔ tarefas ↔ lembretes (v95)
   1) RITUAL DA MANHÃ: Bíblia, Kegel, Meditação e Afirmações num cartão só, com prazo (padrão 12:00).
      Avisos no celular às 06:30, 07:30 e 1 hora antes do prazo, só se faltar algo. Sequência de manhãs cumpridas.
      Depois do prazo o ritual do dia fica "perdido" (dá para marcar, mas conta como fora do horário).
   2) INSISTÊNCIA: lembrete, compromisso e tarefa com hora avisam na hora, de novo 30 min depois e às 21:00,
      até você marcar. Marcou, os avisos seguintes somem sozinhos.
   3) TUDO LIGADO: cada compromisso de hoje vira tarefa de hoje (id fixo, nunca duplica). Marcar em qualquer lugar
      (Tarefas, Lembretes ou Agenda) marca nos três; a agenda mostra "cumprido". */
const RSV=x=>x&&typeof x==="object"&&x.dataset?(x.dataset.v??x.dataset.id):x;
const RIT_K=[["bib","Bíblia","book-open"],["kegel","Kegel","activity"],["med","Meditação","wind"],["afirm","Afirmações","sparkles"]];
const ritCfg=()=>{const r=getD("ritualm")||{id:"ritualm",c:"ritualm",ate:"12:00",lembra:"06:30",log:{}};r.log=r.log||{};return r;};
const ritFeito=(k,d)=>k==="afirm"?((typeof dia==="function"?dia(d).decl:0)||0)>0:(typeof trkHas==="function"&&trkHas(k,d));
const ritHHMM=()=>{const n=new Date();return String(n.getHours()).padStart(2,"0")+":"+String(n.getMinutes()).padStart(2,"0");};
function ritEstado(d){d=d||TODAY();const C=ritCfg();const f=RIT_K.filter(([k])=>ritFeito(k,d)).length;const tudo=f===RIT_K.length;
  const passou=d<TODAY()||(d===TODAY()&&ritHHMM()>=C.ate);const lg=C.log[d]||{};
  return{f,n:RIT_K.length,tudo,passou,noPrazo:tudo&&lg.fim&&lg.fim<=C.ate,perdido:passou&&!(tudo&&lg.fim&&lg.fim<=C.ate),C};}
function ritSeq(){const C=ritCfg();let s=0;let d=TODAY();if(!(C.log[d]&&C.log[d].fim&&C.log[d].fim<=C.ate))d=addDays(d,-1);
  for(let i=0;i<400;i++){const l=C.log[d];if(l&&l.fim&&l.fim<=C.ate){s++;d=addDays(d,-1);}else break;}return s;}
function ritRegistra(){const t=TODAY();const C=ritCfg();const tudo=RIT_K.every(([k])=>ritFeito(k,t));const lg=C.log[t]||{};
  if(tudo&&!lg.fim){C.log[t]={fim:ritHHMM()};Object.keys(C.log).forEach(x=>{if(x<addDays(t,-400))delete C.log[x];});save(C);
    if(C.log[t].fim<=C.ate)setTimeout(()=>toast("sunrise","Ritual da manhã completo",`Sequência: ${ritSeq()} ${ritSeq()===1?"manhã":"manhãs"} seguidas`),50);}
  else if(!tudo&&lg.fim){delete C.log[t];save(C);}}
ACT.ritToggle=_x=>{const k=RSV(_x),t=TODAY();
  if(k==="afirm"){const x=dia();x.decl=(x.decl||0)>0?0:1;save(x);}
  else{const id=tid(k,t);if(DB.docs.has(id))removeDoc(id);else save({id,c:"trk",k,d:t,rit:1});}
  ritRegistra();if(typeof MUF!=="undefined")MUF.key="";rr();};
ACT.ritHora=()=>{const C=ritCfg();sheet(`<h2>${ic("sunrise")} Ritual da manhã</h2><p class="muted small">Bíblia, Kegel, Meditação e Afirmações precisam estar feitos até o horário-limite.</p>
  <label class="fld"><span>Primeiro aviso</span><input id="ritL" type="time" value="${C.lembra}"></label><label class="fld"><span>Fazer até</span><input id="ritA" type="time" value="${C.ate}"></label>
  <div class="btns"><button class="btn full" id="ritS">Salvar</button></div>`,s=>{s.querySelector("#ritS").onclick=()=>{const c=ritCfg();c.lembra=s.querySelector("#ritL").value||"06:30";c.ate=s.querySelector("#ritA").value||"12:00";save(c);closeSheet();rr();};});};
function ritCard(){const t=TODAY();try{ritRegistra();}catch(e){}const E=ritEstado(t);const seq=ritSeq();
  const st=E.noPrazo?"ok":E.perdido?"perdido":E.f?"andando":"";
  const msg=E.noPrazo?`Feito às ${E.C.log[t].fim}. Manhã vencida!`:E.perdido?(E.tudo?`Completo, mas fora do horário (${E.C.log[t]&&E.C.log[t].fim}).`:`O horário acabou (${E.C.ate}). Faltou ${RIT_K.filter(([k])=>!ritFeito(k,t)).map(x=>x[1]).join(", ")}.`):`Faça até as ${E.C.ate} · faltam ${E.n-E.f}`;
  return `<div class="card rit ${st}"><div class="rit-h"><span class="rit-ic">${ic("sunrise")}</span><div class="grow"><b>Ritual da manhã</b><small>${esc(msg)}</small></div>
    <span class="rit-seq" title="Manhãs seguidas cumpridas no horário">${ic("flame")} ${seq}</span><button class="ib sm" data-a="ritHora" aria-label="Horários do ritual">${ic("settings")}</button></div>
    <div class="rit-g">${RIT_K.map(([k,n,i])=>{const on=ritFeito(k,t);return `<button class="rit-b ${on?"on":""}" data-a="ritToggle" data-v="${k}" aria-pressed="${on}">${ic(on?"check":i)}<span>${n}</span></button>`;}).join("")}</div>
    <div class="rit-bar"><i style="width:${E.f/E.n*100}%"></i></div></div>`;}

/* ---------- agenda → tarefas de hoje (id fixo) ---------- */
const evTodoId=(evId,d)=>"todo_ev_"+evId+"_"+d;
/* o dia do compromisso fica gravado no id da tarefa (a tarefa pode ter sido passada para outro dia) */
const evOcorr=x=>{const m=String(x&&x.id||"").match(/_(\d{4}-\d{2}-\d{2})$/);return m?m[1]:(x&&x.d)||TODAY();};
let _rsKey="";
function rsSync(){const t=TODAY();const evs=all("ev").filter(e=>evNoDia(e,t));const k=t+"|"+evs.map(e=>e.id+(e.t||"")+(e.h||"")).join(",");if(k===_rsKey)return;_rsKey=k;
  evs.forEach(e=>{const id=evTodoId(e.id,t);const x=getD(id);
    if(!x)save({id,c:"todo",t:e.t||"Compromisso",d:t,dias:[t],ok:false,o:-1,h:e.h||"",ev:e.id,auto:1});
    else if(!x.ok&&(x.t!==(e.t||"Compromisso")||(x.h||"")!==(e.h||""))){x.t=e.t||"Compromisso";x.h=e.h||"";save(x);}});
  /* compromisso apagado ou mudado de dia: a tarefa automática de hoje (não feita) sai */
  /* só sai a tarefa automática criada para HOJE cujo compromisso mudou de dia ou foi apagado (nunca as que você passou de outros dias) */
  all("todo").filter(x=>x.ev&&x.auto&&evOcorr(x)===t&&x.d===t&&!x.ok&&!evs.some(e=>evTodoId(e.id,t)===x.id)).forEach(x=>{DB.docs.delete(x.id);DB.be.del(x.id).catch(()=>{});});}
const evCumprido=(evId,d)=>{d=d||TODAY();const x=getD(evTodoId(evId,d));if(x)return !!x.ok;const e=getD(evId);return !!(e&&e.feitos&&e.feitos[d]);};
function evMarca(evId,d,ok){d=d||TODAY();const id=evTodoId(evId,d);let x=getD(id);const e=getD(evId);
  if(!x&&e)x=save({id,c:"todo",t:e.t||"Compromisso",d,dias:[d],ok:false,o:-1,h:e.h||"",ev:evId,auto:1});if(!x)return;
  if(typeof todoMarca==="function")todoMarca(x,ok);else{x.ok=ok;save(x);}}
/* marcar a tarefa marca a agenda e os lembretes */
if(typeof todoMarca==="function"){const _tmRS=todoMarca;todoMarca=function(x,ok){const r=_tmRS.apply(this,arguments);
  try{if(x&&x.ev){const d=evOcorr(x);const h=lhub();const k="ev:"+x.ev;h.ok[d]=h.ok[d]||{};if(ok)h.ok[d][k]=1;else delete h.ok[d][k];save(h);
      const e=getD(x.ev);if(e){e.feitos=e.feitos||{};if(ok)e.feitos[d]=1;else delete e.feitos[d];save(e);}}}catch(err){console.warn(err);}return r;};}

/* ---------- lembretes: ritual agrupado, agenda ligada às tarefas ---------- */
if(typeof lhItens==="function"){const _lhRS=lhItens;lhItens=function(){rsSync();const L=_lhRS.apply(this,arguments);const t=TODAY();
  return L.filter(x=>!["ck:bib","ck:kegel","ck:med","afirm"].includes(x.k)).filter(x=>!(x.k&&x.k.startsWith("td:")&&(getD(x.k.slice(3))||{}).ev)).map(x=>{
    if(x.k&&x.k.startsWith("ev:")){const evId=x.k.split(":")[1];const d=x.d||t;if(evCumprido(evId,d))return null;return Object.assign({},x,{ok:()=>evMarca(evId,d,true)});}return x;}).filter(Boolean);};}
if(typeof lhHTML==="function"){const _lhH=lhHTML;lhHTML=function(){return ritCard()+_lhH.apply(this,arguments);};}

/* ---------- início: o cartão do ritual também aparece ---------- */
if(typeof secMente==="function"){const _smRS=secMente;secMente=function(){return ritCard()+_smRS.apply(this,arguments);};}

/* ---------- agenda: mostra "cumprido" e deixa marcar ---------- */
ACT.evCumpre=_x=>{const id=RSV(_x);const ok=!evCumprido(id);evMarca(id,TODAY(),ok);toast(ok?"circle-check":"rotate-ccw",ok?"Compromisso cumprido":"Desmarcado",(getD(id)||{}).t||"");if(typeof MUF!=="undefined")MUF.key="";rr();};
{const _calRS=VIEWS.cal;VIEWS.cal=function(){rsSync();let h=_calRS.apply(this,arguments);const t=TODAY();
  return h.replace(/(<button class="ibody" data-a="evEdit" data-id="([^"]+)">)/g,(m,ab,id)=>{const e=getD(id);if(!e||!evNoDia(e,VIEW.sel||t))return m;const d=VIEW.sel||t;if(d>t)return m;const ok=evCumprido(id,d);
      return `<button class="ev-ok ${ok?"on":""}" data-a="evCumpre" data-v="${esc(id)}" aria-label="${ok?"Desmarcar":"Marcar como cumprido"}" title="${ok?"Cumprido":"Marcar como cumprido"}">${ic("check")}</button>`+ab.replace('class="ibody"',`class="ibody${ok?" ev-feito":""}"`);})
    .replace(/(<div class="calpc-it" style="--ec:[^"]+">\s*<button class="calpc-ib" data-a="evEdit" data-id="([^"]+)")/g,(m,ab,id)=>evCumprido(id,t)?ab.replace('class="calpc-it"','class="calpc-it feito"'):ab);};}

/* ---------- avisos que insistem (fila do celular) ---------- */
if(typeof pushFila==="function"){const _pfRS=pushFila;pushFila=function(){const F=_pfRS.apply(this,arguments);const now=Date.now(),t=TODAY();
  const add=(k,at,tt,b)=>{if(at>now-30000)F.push({k,at:Math.round(at),t:String(tt).slice(0,120),b:String(b||"").slice(0,240),rep:""});};
  const noite=pushEm(t,"21:00");
  /* ritual da manhã */
  try{const C=ritCfg();if(!RIT_K.every(([k])=>ritFeito(k,t))){const falta=RIT_K.filter(([k])=>!ritFeito(k,t)).map(x=>x[1]).join(", ");
      add("rit_1",pushEm(t,C.lembra),"Ritual da manhã",`Comece agora: ${falta}. Prazo ${C.ate}.`);
      add("rit_2",pushEm(t,C.lembra)+60*60000,"Ainda falta o ritual da manhã",`Falta: ${falta}. Prazo ${C.ate}.`);
      add("rit_3",pushEm(t,C.ate)-60*60000,"Última hora do ritual da manhã",`Falta: ${falta}. Termina às ${C.ate}.`);}
    const am=addDays(t,1);add("rit_am",pushEm(am,C.lembra),"Ritual da manhã","Bíblia, Kegel, Meditação e Afirmações. Prazo "+C.ate+".");}catch(e){}
  /* lembretes (rem) de hoje com hora, ainda não feitos */
  all("rem").forEach(r=>{if(r.feito||r.rep||!r.h)return;const w=dtOf(r.d,r.h).getTime();if(r.d!==t)return;
    add("remi30_"+r.id,w+30*60000,"Ainda não feito: "+r.t,"Marque no Moving Up quando fizer.");if(w<noite-30*60000)add("remin_"+r.id,noite,"Pendente do dia: "+r.t,"Último lembrete de hoje.");});
  /* tarefas de hoje com hora (inclui as que vieram da agenda) */
  all("todo").forEach(x=>{if(x.ok||!x.h||(x.d!==t&&!(x.dias||[]).includes(t)))return;const w=dtOf(t,x.h).getTime();
    add("tdh_"+x.id,w,(x.ev?"Agora: ":"Hora de: ")+x.t,x.ev?"Compromisso da agenda":"Tarefa de hoje");
    add("tdi30_"+x.id,w+30*60000,"Ainda não marcado: "+x.t,"Se já fez, marque no Moving Up.");
    if(w<noite-30*60000)add("tdin_"+x.id,noite,"Pendente do dia: "+x.t,"Último lembrete de hoje.");});
  return F;};}

/* roda a sincronização ao abrir e a cada minuto (virada do dia, horário do ritual) */
setTimeout(()=>{try{rsSync();ritRegistra();}catch(e){}},3000);
setInterval(()=>{try{rsSync();}catch(e){}},60000);
/* tocar no texto de um item da rotina/lembretes sempre leva a algum lugar (antes alguns não faziam nada) */
const RS_ABRE={agenda:{v:"cal"},habito:{v:"habitos"},tarefa:{v:"todo"},conta:{v:"contas"},treino:{v:"home"},ritual:{v:"home"},saude:{v:"home"},estudo:{v:"home"},crescimento:{v:"home"}};
function rsAbreItem(x){if(!x)return false;if(x.acao&&ACT[x.acao]){ACT[x.acao]();return true;}if(x.abre){go(x.abre);return true;}
  if(x.k==="agua"&&ACT.aguaMais){ACT.aguaMais();return true;}const alvo=RS_ABRE[x.g];if(alvo){go(alvo);return true;}return false;}
{const _ra=ACT.rotAbre;ACT.rotAbre=el=>{let x=null;try{x=lhItens().find(y=>y.k===el.dataset.k);}catch(e){}if(!rsAbreItem(x)&&_ra)_ra(el);};}
{const _la=ACT.lhAbre;ACT.lhAbre=el=>{const x=(typeof LH_ITENS!=="undefined"?LH_ITENS:[])[+el.dataset.j];if(!rsAbreItem(x)&&_la)_la(el);};}
/* "Gratidão do dia": leva ao cartão de gratidão do Início e põe o cursor no campo (o popup antigo foi desligado) */
ACT.gratAbrirLh=()=>{go({v:"home"});setTimeout(()=>{const c=document.querySelector(".grat76");if(c){c.scrollIntoView({behavior:"smooth",block:"center"});const i=c.querySelector("input,textarea");if(i)setTimeout(()=>i.focus(),350);}},250);};

/* conserta marcações antigas: liga cada tarefa feita ao dia certo do compromisso e recria tarefas que sumiram */
function evRepara(){try{let n=0;const h=lhub();
  all("fiz").filter(f=>f.todo&&/^todo_ev_/.test(f.todo)&&!getD(f.todo)).forEach(f=>{const m=f.todo.match(/^todo_ev_(.+)_(\d{4}-\d{2}-\d{2})$/);if(!m||!getD(m[1]))return;
    save({id:f.todo,c:"todo",t:f.t,d:m[2],dias:[m[2]],ok:true,feito:f.d,o:-1,h:"",ev:m[1],auto:1});n++;});
  all("todo").filter(x=>x.ev&&getD(x.ev)).forEach(x=>{const d=evOcorr(x),e=getD(x.ev);e.feitos=e.feitos||{};const k="ev:"+x.ev;
    if(x.ok&&!e.feitos[d]){e.feitos[d]=1;save(e);n++;}if(!x.ok&&e.feitos[d]){delete e.feitos[d];save(e);n++;}
    h.ok[d]=h.ok[d]||{};if(x.ok&&!h.ok[d][k]){h.ok[d][k]=1;n++;}});
  /* compromissos dos últimos 7 dias que não foram feitos e perderam a tarefa: voltam para as tarefas de hoje (como atrasados) */
  const t=TODAY();if(typeof evNoDia==="function")for(let i=1;i<=7;i++){const d=addDays(t,-i);all("ev").filter(e=>evNoDia(e,d)&&!(e.feitos&&e.feitos[d])&&!getD(evTodoId(e.id,d))).forEach(e=>{
    const dias=[];for(let x=d;x<=t;x=addDays(x,1))dias.push(x);save({id:evTodoId(e.id,d),c:"todo",t:e.t||"Compromisso",d:t,de:d,dias,ok:false,o:-1,h:e.h||"",ev:e.id,auto:1});n++;});}
  /* chaves erradas (dia em que marcou, não o do compromisso) */
  all("ev").forEach(e=>{if(!e.feitos)return;let m=false;Object.keys(e.feitos).forEach(d=>{const x=getD(evTodoId(e.id,d));if(!x&&!all("todo").some(t=>t.ev===e.id&&evOcorr(t)===d)&&typeof evNoDia==="function"&&!evNoDia(e,d)){delete e.feitos[d];m=true;}});if(m){save(e);n++;}});
  if(n){save(h);}return n;}catch(e){console.warn(e);return 0;}}
setTimeout(()=>{if(evRepara()&&typeof rr==="function")rr();},4000);
