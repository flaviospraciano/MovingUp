"use strict";
/* ======================================================================
   v76 · CORREÇÕES DO JARVIS e GRATIDÃO NO INÍCIO
   1. "tarefa: X", "nova tarefa X", "anota tarefa X", "adiciona tarefa X" viram
      tarefa na hora, sem IA (antes só a IA entendia, e sem IA dava "não entendi").
   2. Pergunta dupla ("quanto gastei este mês e quantos treinos fiz") vai inteira
      para o Jarvis com ferramentas, em vez de responder só a primeira metade.
   3. A pausa de gratidão ao abrir o app saiu. No Início fica o cartão
      "Gratidão de hoje" para anotar a qualquer hora do dia.
   (Modelos inexistentes e a "Decisions API" foram corrigidos em js/62-ia-42.js.)
   ====================================================================== */

/* ---------- 1. tarefas no comando rápido ---------- */
const JV76_TAREFA=/^(?:jarvis[,\s]+)?(?:(?:anota|anote|anotar|adiciona|adicione|adicionar|cria|crie|criar|coloca|coloque|bota|nova|novo)\s+(?:uma\s+|a\s+)?)?tarefas?\s*[:\-–]?\s+(.{2,})$/i;
function jv76Tarefa(frase){const t=String(frase||"").trim().replace(/[.!]+$/,"");const m=t.match(JV76_TAREFA);if(!m)return null;
  let titulo=m[1].trim(),data=TODAY();const n=normTxt(titulo);
  if(/\bamanha\b/.test(n)){data=addDays(TODAY(),1);titulo=titulo.replace(/\s*(para |pra )?amanh[ãa]\s*/i," ").trim();}
  else if(/\bhoje\b/.test(n))titulo=titulo.replace(/\s*(para |pra )?hoje\s*/i," ").trim();
  if(!titulo)return null;titulo=titulo[0].toUpperCase()+titulo.slice(1);
  return[{tipo:"tarefa",titulo,data}];}
if(typeof parseLocal==="function"){const _pl76=parseLocal;parseLocal=function(frase){const t=jv76Tarefa(frase);if(t)return t;return _pl76.apply(this,arguments);};}
/* com IA ligada o comando também passa primeiro pelo entendimento local (mais rápido e sem gastar cota) */
if(typeof copiRun==="function"){const _cr76=copiRun;copiRun=async function(txt){
  const t=jv76Tarefa(txt);if(t&&typeof rodarLocal==="function"&&rodarLocal({acoes:t},txt))return;
  /* ---------- 2. pergunta com dois assuntos ---------- */
  try{const n=normTxt(txt);const temKey=!!(window.MU_CONFIG&&MU_CONFIG.geminiKey);
    const pergunta=/^(quanto|quantos|quantas|qual|quais|como|quando|o que|me diz|me fala|resum)/.test(n)||/\?\s*$/.test(txt);
    const temas=[/gast|dinheiro|compr/,/trein|corri|academia|natac|capoeira|kegel/,/agenda|compromisso|reuniao|amanha/,/tarefa/,/conta|boleto|receber|pagar/,/estud|questo|ibge|foco|simulado/,/agua|copo/].filter(r=>r.test(n)).length;
    if(temKey&&pergunta&&temas>=2&&/\b(e|alem|tambem)\b/.test(n)&&typeof jarPerguntar==="function"){closeSheet();return jarPerguntar(txt);}}catch(e){}
  return _cr76.apply(this,arguments);};}

/* ---------- 3. gratidão: sem pausa na abertura, com cartão no Início ---------- */
if(typeof gratOpen==="function")gratOpen=function(){};
function grat76Hoje(){const x=typeof dia==="function"?dia():{grat:[]};
  return (x.grat||[]).filter(Boolean).concat(all("grat").filter(z=>z.d===TODAY()).sort((a,b)=>(a.u||0)-(b.u||0)).map(z=>z.t));}
function secGrat76(){const g=grat76Hoje();
  return `<div class="card grat76" style="margin-top:10px"><div class="row" style="gap:10px"><span class="mb" style="background:#F59E0B;width:34px;height:34px;border-radius:10px">${ic("heart")}</span>
    <b class="grow">Gratidão de hoje</b>${g.length?`<span class="chip">${g.length}</span>`:""}</div>
    ${g.length?`<ul class="grat76l">${g.map(s=>`<li>${esc(s)}</li>`).join("")}</ul>`:`<p class="small muted" style="margin:6px 0 0">Anote algo bom do dia, na hora em que acontecer.</p>`}
    <div class="todo-in" style="margin-top:10px"><input id="grat76" placeholder="Hoje sou grato por…" aria-label="Motivo de gratidão" data-enter="grat76Add" enterkeyhint="done">
    <button class="btn sm" data-a="grat76Add" aria-label="Guardar gratidão">${ic("plus")}</button></div></div>`;}
ACT.grat76Add=()=>{const i=$("grat76");const v=i?i.value.trim():"";if(!v){if(i)i.focus();return;}
  save({id:"grat_"+nid(),c:"grat",t:v,d:TODAY()});toast("heart","Gratidão registrada",v);rr();};
/* aparece em todos os períodos: vai junto do cartão de Mentalidade; o antigo da noite sai para não duplicar */
if(typeof secGrat==="function")secGrat=function(){return"";};
if(typeof secMente==="function"){const _sm76=secMente;secMente=function(){return _sm76.apply(this,arguments)+secGrat76();};}
else if(typeof secAfirm==="function"){const _sa76=secAfirm;secAfirm=function(){return _sa76.apply(this,arguments)+secGrat76();};}
