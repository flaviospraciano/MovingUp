"use strict";
/* ======================================================================
   TAREFAS POR PRAZO · prioridade · etiquetas de projeto (v8.7)
   Atrasadas → Hoje → Esta semana (por dia) → Depois / sem data
   prio: "alta" | "baixa" | (normal)   ·   sd:1 = sem data (d="9999-12-31")   ·   proj: id do projeto
   ====================================================================== */
const TP_SEM="9999-12-31";
const TP_PROJ0=[
  {id:"picapau",nome:"Pica-Pau",cor:"#7F77DD",ic:"feather",kw:["pica-pau","pica pau","picapau","ninho"]},
  {id:"vemdancar",nome:"Vem Dançar",cor:"#D4537E",ic:"music",kw:["vem dançar","vem dancar","forró","forro"]},
  {id:"cordao",nome:"Cordão",cor:"#BA7517",ic:"users",kw:["cordão","cordao","capoeira"]},
  {id:"foto",nome:"Fotografia",cor:"#1D9E75",ic:"camera",kw:["foto","fotograf","casamento","ensaio"]}];
Object.assign(ICONS,{"tp-flag":'<path d="M4 22V4"/><path d="M4 4h12l-2 4 2 4H4"/>',"tp-dots":'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  "feather":'<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><path d="M16 8 2 22"/><path d="M17.5 15H9"/>',
  "music":'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'});
const tpProjs=()=>{const d=getD("tproj");return d&&Array.isArray(d.L)?d.L:TP_PROJ0;};
const tpNorm=s=>String(s||"").toLowerCase();
function tpProjDe(x){if(x.proj==="-")return null;if(x.proj)return tpProjs().find(p=>p.id===x.proj)||null;const t=tpNorm(x.t);return tpProjs().find(p=>(p.kw||[]).some(k=>k&&t.includes(tpNorm(k))))||null;}
const tpPrio=x=>x.imp?"alta":(x.prio==="baixa"?"baixa":"");
const tpOcorr=x=>{const m=String(x.id||"").match(/_(\d{4}-\d{2}-\d{2})$/);return m?m[1]:x.d;};
const tpAtrasada=(x,t)=>!x.ok&&x.d<=t&&((x.prazo&&x.prazo<t)||(x.ev&&tpOcorr(x)<t));
const TP_DSEM=["dom","seg","ter","qua","qui","sex","sáb"];
const tpDiaTxt=d=>{const t=TODAY();if(d===t)return "hoje";if(d===addDays(t,1))return "amanhã";const D=pd(d);return `${TP_DSEM[D.getDay()]} ${D.getDate()}`;};

/* entende datas escritas na tarefa: "hoje", "amanhã", "sexta", "dia 23", "23/12" (e tira do texto) */
function tpLeData(txt){const t=TODAY();let s=" "+txt+" ",d=null;const n=[...s.toLowerCase()].map(c=>c.normalize("NFD")[0]).join("");
  const tira=re=>{const m=n.match(re);if(m){const a=[...s];s=a.slice(0,m.index).join("")+" "+a.slice(m.index+m[0].length).join("");return true;}return false;};
  let m;
  if((m=n.match(/\s(?:ate |para |pra |no |em )?(?:dia )?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?(?=\s)/))){let y=m[3]?+m[3]:+t.slice(0,4);if(y<100)y+=2000;const c=`${y}-${String(+m[2]).padStart(2,"0")}-${String(+m[1]).padStart(2,"0")}`;d=!m[3]&&c<t?`${y+1}${c.slice(4)}`:c;tira(/\s(?:ate |para |pra |no |em )?(?:dia )?\d{1,2}\/\d{1,2}(?:\/\d{2,4})?(?=\s)/);}
  else if((m=n.match(/\s(?:ate |para |pra |no |em )?dia (\d{1,2})(?=\s)/))){const dd=+m[1];if(dd>=1&&dd<=31){let y=+t.slice(0,4),mo=+t.slice(5,7);if(dd<+t.slice(8,10)){mo++;if(mo>12){mo=1;y++;}}d=`${y}-${String(mo).padStart(2,"0")}-${String(dd).padStart(2,"0")}`;tira(/\s(?:ate |para |pra |no |em )?dia \d{1,2}(?=\s)/);}}
  else if(tira(/\s(?:para |pra )?amanha(?=\s)/))d=addDays(t,1);
  else if(tira(/\s(?:para |pra )?depois de amanha(?=\s)/))d=addDays(t,2);
  else if(tira(/\s(?:para |pra )?hoje(?=\s)/))d=t;
  else{const W=["domingo","segunda","terca","quarta","quinta","sexta","sabado"];for(let i=0;i<7;i++){const re=new RegExp("\\s(?:na |no |ate |para |pra )?(?:proxima |proximo )?"+W[i]+"(?:-feira)?(?=\\s)");if(re.test(n)){let k=(i-pd(t).getDay()+7)%7;if(k===0)k=7;d=addDays(t,k);tira(re);break;}}}
  return{t:s.replace(/\s+/g," ").replace(/\s*\|\s*$/,"").trim(),d};}

/* ---------- a lista ---------- */
let TP_F="",TP_DEP=false;
function tpLinha(x,t,extra){const _z=x.d;const p=tpProjDe(x),pr=tpPrio(x),ida=todoIdade(x);const atr=tpAtrasada(x,t);
  const quando=atr?`<span class="tp-dt atr">era ${fdate(x.prazo&&x.prazo<t?x.prazo:tpOcorr(x)).slice(0,5)}</span>`:x.prazo&&x.prazo>=t&&x.prazo<=addDays(t,7)?`<span class="tp-dt ${x.prazo===t?"hj":""}">${x.prazo===t?"vence hoje":"até "+tpDiaTxt(x.prazo)}</span>`:(!atr&&ida>=3?`<span class="tp-dt">parada há ${ida} dias</span>`:"");
  return `<div class="mit todo-it tp-it${pr==="alta"?" tp-alta":""}${pr==="baixa"?" tp-baixa":""}" data-sw="${x.id}" data-d="${tpAtrasada(x,t)?t:_z}">
    <button class="ck" data-a="todoOk" data-id="${x.id}" aria-label="Concluir: ${esc(x.t)}">${ic("check")}</button>
    <button class="grow todo-tx tp-tx" data-a="todoEd" data-id="${x.id}"><span class="tp-t">${esc(x.t)}</span><span class="tp-meta">${p?`<span class="tp-tag" style="--c:${p.cor}">${ic(p.ic||"tag")}${esc(p.nome)}</span>`:""}${quando}${extra||""}</span></button>
    <button class="tp-fl ${pr}" data-a="tpPrio" data-id="${x.id}" title="Prioridade: ${pr==="alta"?"alta":pr==="baixa"?"quando der":"normal"} (toque para mudar)" aria-label="Prioridade ${pr==="alta"?"alta":pr==="baixa"?"quando der":"normal"}, tocar para mudar">${ic("tp-flag")}</button>
    <button class="tp-mais" data-a="tpOpc" data-id="${x.id}" aria-label="Mais opções: data e projeto">${ic("tp-dots")}</button></div>`;}
const tpOrd=(a,b)=>{const P={alta:0,"":1,baixa:2};return (P[tpPrio(a)]-P[tpPrio(b)])||((a.o||0)-(b.o||0));};
function secTodo(){todoRolarUmaVez();const t=TODAY(),fim=addDays(t,7);
  let A=all("todo").filter(x=>!x.ok);const solo=fizSolo(t),S=todoStats(t);
  const fP=x=>!TP_F||(TP_F==="-"?!tpProjDe(x):(tpProjDe(x)||{}).id===TP_F);
  const cont={};A.forEach(x=>{const p=tpProjDe(x);const k=p?p.id:"-";cont[k]=(cont[k]||0)+1;});A=A.filter(fP);
  const atr=A.filter(x=>tpAtrasada(x,t)).sort(tpOrd),hoje=A.filter(x=>x.d===t&&!tpAtrasada(x,t)).sort(tpOrd),
    sem=A.filter(x=>x.d>t&&x.d<=fim).sort((a,b)=>a.d.localeCompare(b.d)||tpOrd(a,b)),dep=A.filter(x=>x.d>fim).sort((a,b)=>(a.d===TP_SEM)-(b.d===TP_SEM)||a.d.localeCompare(b.d)||tpOrd(a,b));
  const feitas=all("todo").filter(x=>x.ok&&x.feito===t).filter(fP),nf=feitas.length+solo.length;
  const chips=`<div class="tp-chips" role="group" aria-label="Filtrar por projeto"><button class="tp-ch${!TP_F?" on":""}" data-a="tpFil" data-v="" aria-pressed="${!TP_F}">Todas <b>${Object.values(cont).reduce((a,b)=>a+b,0)}</b></button>${tpProjs().filter(p=>cont[p.id]).map(p=>`<button class="tp-ch${TP_F===p.id?" on":""}" data-a="tpFil" data-v="${p.id}" aria-pressed="${TP_F===p.id}"><i style="background:${p.cor}"></i>${esc(p.nome)} <b>${cont[p.id]}</b></button>`).join("")}${cont["-"]?`<button class="tp-ch${TP_F==="-"?" on":""}" data-a="tpFil" data-v="-" aria-pressed="${TP_F==="-"}"><i style="background:#878787"></i>Pessoal <b>${cont["-"]}</b></button>`:""}<button class="tp-ch tp-chg" data-a="tpProjs" aria-label="Editar projetos">${ic("settings")}</button></div>`;
  const grupo=(tit,ico,cls,L,corpo)=>L.length?`<div class="tp-sec ${cls}" data-zona="${cls==="sm"?addDays(t,1):t}">${ic(ico)}<span>${tit}</span><b>${L.length}</b></div><div class="todo-l tp-l" data-zona="${cls==="sm"?"":t}">${corpo||L.map(x=>tpLinha(x,t)).join("")}</div>`:"";
  let semH="";if(sem.length){let ult="";semH=sem.map(x=>{const h=x.d!==ult?`<div class="tp-dia" data-zona="${x.d}">${tpDiaTxt(x.d)}</div>`:"";ult=x.d;return h+tpLinha(x,t);}).join("");}
  const vazio=!atr.length&&!hoje.length&&!sem.length&&!dep.length;
  return `<div class="sec"><h2>${ic("list-checks")} Tarefas</h2>${typeof despAbrir==="function"?`<button class="lk despb" data-a="despAbrir" aria-label="Falar e separar em tarefas">${ic("mic")} Falar</button>`:""}<button class="lk" data-a="go" data-v="${gv({v:"todo"})}">Produtividade</button></div>
  <div class="card todo" ${mstyle("todo")}>
    <div class="todo-in"><input id="todoI" placeholder="Nova tarefa… ex.: pagar cartões dia 23" data-enter="todoAdd" aria-label="Nova tarefa. Pode escrever a data: hoje, amanhã, sexta, dia 23" enterkeyhint="done">
      <button class="btn ghost todo-jf" data-a="todoJaFiz" aria-label="Anotar como já feita">${ic("check")} Já fiz</button><button class="btn" data-a="todoAdd" aria-label="Anotar como a fazer">${ic("plus")}</button></div>
    ${S.tot?`<div class="todo-pg"><span class="small" style="font-weight:800">${S.fe} de ${S.tot} feitas hoje</span><span class="bar"><i style="width:${S.pct}%"></i></span><b class="todo-p">${S.pct}%</b></div>`:""}
    ${Object.keys(cont).length?chips:""}
    ${grupo("Atrasadas","alert-circle","atr",atr)}
    ${grupo("Hoje","sun","hj",hoje)}
    ${grupo("Esta semana","calendar","sm",sem,semH)}
    ${dep.length?`<button class="tp-sec tp-dep" data-zona="${TP_SEM}" data-a="tpDep" aria-expanded="${TP_DEP}">${ic("archive")}<span>Depois / sem data</span><b>${dep.length}</b>${ic(TP_DEP?"chevron-up":"chevron-down")}</button>${TP_DEP?`<div class="todo-l tp-l" data-zona="${TP_SEM}">${dep.map(x=>tpLinha(x,t,x.d===TP_SEM?"":`<span class="tp-dt">${fdate(x.d).slice(0,5)}</span>`)).join("")}</div>`:""}`:""}
    ${vazio?`<p class="small faint" style="margin:10px 2px">${TP_F?"Nada aberto neste projeto.":"Nada pendente. Escreva acima o que precisa fazer."}</p>`:""}
    ${nf?`<button class="todo-fe" data-a="todoVer" aria-expanded="${TODO_VER}">${ic("circle-check")}<span class="grow">${nf===1?"1 feita hoje":`${nf} feitas hoje`}</span>${ic(TODO_VER?"chevron-up":"chevron-down")}</button>
      ${TODO_VER?`<div class="todo-l">${feitas.map(x=>`<div class="mit todo-it"><button class="ck on" data-a="todoOk" data-id="${x.id}" aria-label="Desmarcar: ${esc(x.t)}">${ic("check")}</button><button class="grow todo-tx strike" data-a="todoEd" data-id="${x.id}">${esc(x.t)}</button></div>`).join("")}${solo.map(f=>`<div class="mit todo-it"><span class="ck on">${ic("check")}</span><button class="grow todo-tx strike" data-a="todoFizEd" data-id="${f.id}">${esc(f.t)}</button></div>`).join("")}</div>`:""}`:""}
  </div>${typeof rotinaHTML==="function"?rotinaHTML():""}`;}

/* "sem data" e tarefas futuras não rolam para hoje */
const _tpRolar=todoRolar;todoRolar=function(){return _tpRolar.apply(this,arguments);};
ACT.tpFil=el=>{TP_F=el.dataset.v||"";rr();};
ACT.tpDep=()=>{TP_DEP=!TP_DEP;rr();};
ACT.tpPrio=el=>{const x=getD(el.dataset.id);if(!x)return;const p=tpPrio(x),n=p===""?"alta":p==="alta"?"baixa":"";x.prio=n;x.imp=n==="alta";save(x);rr();
  toast("tp-flag",n==="alta"?"Prioridade alta":n==="baixa"?"Quando der":"Prioridade normal");};
ACT.todoImp=ACT.tpPrio;
/* adicionar já entendendo a data */
ACT.todoAdd=()=>{const i=$("todoI");if(!i)return;const v=i.value.trim();if(!v)return i.focus();const t=TODAY();const L=tpLeData(v);const d=L.d&&L.d>=t?L.d:t;
  const o=Math.max(0,...all("todo").filter(x=>x.d===d).map(x=>x.o||0))+1;const x={id:"todo_"+nid(),c:"todo",t:L.t||v,d,dias:[d],ok:false,o};if(L.d&&L.d>t)x.prazo=L.d;
  save(x);i.value="";rr();const n=$("todoI");if(n)n.focus();if(d!==t)toast("calendar",`Anotado para ${tpDiaTxt(d)}`,x.t);};
/* opções: data e projeto */
ACT.tpOpc=el=>{const x=getD(el.dataset.id);if(!x)return;const t=TODAY(),p=tpProjDe(x);
  const dias=[["Hoje",t],["Amanhã",addDays(t,1)],...[2,3,4,5,6].map(k=>{const d=addDays(t,k);return[tpDiaTxt(d),d];}),["Sem data",TP_SEM]];
  sheet(`<h2 style="margin-bottom:4px">${esc(x.t)}</h2>
   <div class="tp-op"><span>Para quando</span><div class="tp-opg">${dias.map(([n,d])=>`<button class="tp-o${x.d===d?" on":""}${d===TP_SEM?" tp-nc":""}" data-a="tpQuando" data-id="${x.id}" data-v="${d}">${n}</button>`).join("")}<label class="tp-o tp-od">${ic("calendar")}<input type="date" id="tpDt" value="${x.d&&x.d!==TP_SEM?x.d:""}" aria-label="Escolher data"></label></div></div>
   <div class="tp-op"><span>Projeto</span><div class="tp-opg">${tpProjs().map(q=>`<button class="tp-o${p&&p.id===q.id?" on":""}" data-a="tpProjSet" data-id="${x.id}" data-v="${q.id}"><i class="tp-pt" style="background:${q.cor}"></i>${esc(q.nome)}</button>`).join("")}<button class="tp-o${!p?" on":""}" data-a="tpProjSet" data-id="${x.id}" data-v="-">Pessoal</button></div></div>
   <div class="btns"><button class="btn full" data-a="close">Pronto</button></div>`,s=>{const i=s.querySelector("#tpDt");if(i)i.onchange=()=>{if(i.value)tpMuda(x.id,i.value);};});};
function tpMuda(id,d){const x=getD(id);if(!x)return;x.d=d;if(d!==TP_SEM){const D=todoDias(x).slice();if(!D.includes(d))D.push(d);x.dias=D;}if(d>TODAY()&&d!==TP_SEM)x.prazo=d;else delete x.prazo;x.sd=d===TP_SEM?1:0;save(x);closeSheet();rr();toast("calendar",d===TP_SEM?"Guardada em Depois":"Agora para "+tpDiaTxt(d));}
ACT.tpQuando=el=>tpMuda(el.dataset.id,el.dataset.v);
ACT.tpProjSet=el=>{const x=getD(el.dataset.id);if(!x)return;x.proj=el.dataset.v;save(x);closeSheet();rr();};
/* editar projetos: nome, cor e palavras que ele reconhece */
ACT.tpProjs=()=>{const L=tpProjs();const cores=["#7F77DD","#D4537E","#BA7517","#1D9E75","#378ADD","#D85A30","#639922","#E24B4A"];
  sheet(`<h2>Projetos</h2><p class="small faint" style="margin:0 0 10px">A etiqueta entra sozinha quando a tarefa tem uma das palavras. Separe as palavras por vírgula.</p>
   <div id="tpPL">${L.map((p,i)=>`<div class="tp-pe" data-i="${i}"><select class="in tp-cor" aria-label="Cor">${cores.map(c=>`<option value="${c}" ${c===p.cor?"selected":""} style="color:${c}">●</option>`).join("")}</select><input class="in tp-nm" value="${esc(p.nome)}" aria-label="Nome do projeto"><input class="in tp-kw" value="${esc((p.kw||[]).join(", "))}" aria-label="Palavras" placeholder="palavras"><button class="ib" data-a="tpProjDel" data-i="${i}" aria-label="Apagar projeto">${ic("trash-2")}</button></div>`).join("")}</div>
   <button class="btn ghost full" data-a="tpProjNovo" style="margin-top:8px">${ic("plus")} Novo projeto</button>
   <div class="btns"><button class="btn full" data-a="tpProjSalva">Salvar</button><button class="btn ghost full" data-a="close">Cancelar</button></div>`);};
function tpLePE(){return [...document.querySelectorAll("#tpPL .tp-pe")].map((r,i)=>{const nome=r.querySelector(".tp-nm").value.trim();const old=tpProjs()[+r.dataset.i]||{};
  return{id:old.id||("p"+nid()),nome,cor:r.querySelector(".tp-cor").value,ic:old.ic||"tag",kw:r.querySelector(".tp-kw").value.split(",").map(s=>s.trim()).filter(Boolean)};}).filter(p=>p.nome);}
ACT.tpProjSalva=()=>{const L=tpLePE();save({...(getD("tproj")||{}),id:"tproj",c:"tproj",L});closeSheet();rr();toast("check","Projetos salvos");};
ACT.tpProjNovo=()=>{const L=tpLePE();L.push({id:"p"+nid(),nome:"Novo projeto",cor:"#378ADD",ic:"tag",kw:[]});save({...(getD("tproj")||{}),id:"tproj",c:"tproj",L});ACT.tpProjs();};
ACT.tpProjDel=el=>{const L=tpLePE();L.splice(+el.dataset.i,1);save({...(getD("tproj")||{}),id:"tproj",c:"tproj",L});ACT.tpProjs();};

/* tira o botão flutuante da câmera (a câmera continua na busca: "Câmera rápida") */
try{camBotao=function(){};const cf=document.getElementById("camfab");if(cf)cf.remove();}catch(e){}
document.addEventListener("DOMContentLoaded",()=>{const cf=document.getElementById("camfab");if(cf)cf.remove();});
setTimeout(()=>{const cf=document.getElementById("camfab");if(cf)cf.remove();},3000);

(function(){if(document.getElementById("tpcss"))return;const st=document.createElement("style");st.id="tpcss";st.textContent=`
.tp-chips{display:flex;gap:6px;overflow-x:auto;padding:2px 0 6px;margin:8px 0 2px;scrollbar-width:none}.tp-chips::-webkit-scrollbar{display:none}
.tp-ch{flex:none;display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:99px;border:1px solid var(--line,rgba(255,255,255,.12));background:transparent;color:var(--soft,#B4BACB);font:600 .8rem/1 var(--body);cursor:pointer}
.tp-ch i{width:8px;height:8px;border-radius:50%;display:inline-block}.tp-ch b{font-weight:800;color:var(--ink,#E8EAF2)}
.tp-ch.on{background:var(--ink,#E8EAF2);color:var(--bg,#0B0D12);border-color:transparent}.tp-ch.on b{color:inherit}.tp-chg{padding:6px 9px}.tp-chg .i{width:14px;height:14px}
.tp-sec{display:flex;align-items:center;gap:7px;margin:14px 2px 4px;font:800 .78rem/1 var(--body);letter-spacing:.04em;text-transform:uppercase;color:var(--soft,#B4BACB);width:100%;background:none;border:0;padding:0;text-align:left}
.tp-sec .i{width:15px;height:15px}.tp-sec b{font-weight:800;color:var(--faint,#8189A3)}.tp-sec.atr{color:var(--no,#FF6B7A)}.tp-sec.hj{color:var(--ok,#7CFFB2)}
.tp-dep{cursor:pointer;margin-top:16px}.tp-dep .i:last-child{margin-left:auto}
.tp-dia{font:700 .75rem/1 var(--body);color:var(--faint,#8189A3);padding:10px 2px 4px;text-transform:capitalize}
.tp-it{position:relative}.tp-it.tp-alta{box-shadow:inset 3px 0 0 var(--no,#FF6B7A);padding-left:12px!important}.tp-it.tp-alta .tp-t{font-weight:800}
.tp-it.tp-baixa .tp-t{color:var(--faint,#8189A3);font-weight:500}
.tp-tx{display:flex!important;flex-direction:column;align-items:flex-start;gap:4px;text-align:left}
.tp-meta{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.tp-meta:empty{display:none}
.tp-tag{display:inline-flex;align-items:center;gap:4px;font:700 .7rem/1 var(--body);padding:3px 8px;border-radius:99px;color:var(--c);background:color-mix(in srgb,var(--c) 18%,transparent)}.tp-tag .i{width:11px;height:11px}
.tp-dt{font:700 .7rem/1 var(--body);color:var(--faint,#8189A3)}.tp-dt.atr{color:var(--no,#FF6B7A)}.tp-dt.hj{color:var(--wait,#F5B23D)}
.tp-fl,.tp-mais{flex:none;width:32px;height:32px;display:grid;place-items:center;border:0;background:transparent;color:var(--faint,#8189A3);border-radius:8px;cursor:pointer}
.tp-fl .i,.tp-mais .i{width:16px;height:16px}.tp-fl.alta{color:var(--no,#FF6B7A)}.tp-fl.baixa{opacity:.45}.tp-fl:hover,.tp-mais:hover{background:rgba(255,255,255,.06)}
.tp-op{margin:12px 0}.tp-op>span{display:block;font:700 .8rem/1 var(--body);color:var(--faint,#8189A3);margin-bottom:8px}
.tp-opg{display:flex;flex-wrap:wrap;gap:6px}.tp-o{display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border-radius:10px;border:1px solid var(--line,rgba(255,255,255,.14));background:transparent;color:var(--ink,#E8EAF2);font:600 .85rem/1 var(--body);cursor:pointer;text-transform:capitalize}
.tp-o.tp-nc{text-transform:none}.tp-o.on{background:var(--brand,#7CFFB2);color:#0B0D12;border-color:transparent}.tp-pt{width:9px;height:9px;border-radius:50%;display:inline-block}
.tp-od{position:relative}.tp-od input{border:0;background:transparent;color:inherit;font:inherit;width:130px}
.tp-pe{display:grid;grid-template-columns:56px 1fr 1.4fr 36px;gap:6px;margin-bottom:6px;align-items:center}
#camfab{display:none!important}`;document.head.appendChild(st);})();
/* tarefas antigas escritas como "... | DIA 23": passam uma vez para o dia certo */
setTimeout(()=>{try{const t=TODAY();let n=0;all("todo").filter(x=>!x.ok&&!x.tpLido&&x.d<=t&&/\|\s*dia\s*\d{1,2}\b/i.test(x.t||"")).forEach(x=>{const L=tpLeData(x.t);x.tpLido=1;
  if(L.d&&L.d>t){x.d=L.d;x.prazo=L.d;const D=todoDias(x).slice();if(!D.includes(L.d))D.push(L.d);x.dias=D;}save(x);n++;});if(n)rr();}catch(e){console.warn(e);}},4500);

/* ---------- arrastar tarefas (mouse: segure e arraste; dedo: segure um instante e arraste) ---------- */
(()=>{let P=null,D=null;
  const zonaDe=el=>{if(!el)return null;const it=el.closest(".tp-it");if(it&&D&&it!==D.row)return{tipo:"it",el:it,d:it.dataset.d};const z=el.closest("[data-zona]");if(z&&z.dataset.zona)return{tipo:"z",el:z,d:z.dataset.zona};return null;};
  function doca(){const t=TODAY();const dias=[["Hoje",t],["Amanhã",addDays(t,1)],...[2,3,4,5,6].map(k=>[tpDiaTxt(addDays(t,k)),addDays(t,k)]),["Depois",TP_SEM]];
    const d=document.createElement("div");d.className="tp-doca";d.innerHTML=`<span>Soltar em:</span>`+dias.map(([n,x])=>`<b data-zona="${x}">${n}</b>`).join("");document.documentElement.appendChild(d);return d;}
  function comeca(e){const row=P.row;const r=row.getBoundingClientRect();const g=row.cloneNode(true);g.className+=" tp-ghost";g.style.width=r.width+"px";const tc=(getComputedStyle(row).color.match(/\d+/g)||[0,0,0]).slice(0,3).map(Number);const claro=tc[0]+tc[1]+tc[2]>380;g.style.background=claro?"#1E2230":"#FFFFFF";g.style.opacity="1";g.style.left=r.left+"px";g.style.top=r.top+"px";document.documentElement.appendChild(g);
    row.classList.add("tp-orig");D={row,g,dy:e.clientY-r.top,dx:e.clientX-r.left,doca:doca(),alvo:null,antes:true};document.body.classList.add("tp-arr");if(navigator.vibrate)try{navigator.vibrate(12);}catch(x){}}
  function move(e){D.g.style.left=(e.clientX-D.dx)+"px";D.g.style.top=(e.clientY-D.dy)+"px";D.g.style.pointerEvents="none";
    document.querySelectorAll(".tp-ov,.tp-ovb,.tp-ova").forEach(x=>x.classList.remove("tp-ov","tp-ovb","tp-ova"));
    const z=zonaDe(document.elementFromPoint(e.clientX,e.clientY));D.alvo=z;if(!z)return;
    if(z.tipo==="it"){const r=z.el.getBoundingClientRect();D.antes=e.clientY<r.top+r.height/2;z.el.classList.add(D.antes?"tp-ovb":"tp-ova");}else z.el.classList.add("tp-ov");
    const H=innerHeight;if(e.clientY>H-90)scrollBy(0,12);else if(e.clientY<70)scrollBy(0,-12);}
  function solta(){const {row,g,doca,alvo,antes}=D;D=null;g.remove();doca.remove();row.classList.remove("tp-orig");document.body.classList.remove("tp-arr");
    document.querySelectorAll(".tp-ov,.tp-ovb,.tp-ova").forEach(x=>x.classList.remove("tp-ov","tp-ovb","tp-ova"));
    const bloq=ev=>{ev.stopPropagation();ev.preventDefault();};row.addEventListener("click",bloq,{capture:true,once:true});setTimeout(()=>row.removeEventListener("click",bloq,{capture:true}),400);
    if(!alvo)return;const x=getD(row.dataset.sw);if(!x)return;const d=alvo.d;const t=TODAY();
    /* nova ordem no dia de destino */
    let L=all("todo").filter(z=>!z.ok&&z.id!==x.id&&(d===t?(z.d===t):z.d===d)).sort(tpOrd);
    let i=L.length;if(alvo.tipo==="it"){const j=L.findIndex(z=>z.id===alvo.el.dataset.sw);if(j>=0)i=antes?j:j+1;}
    const mudouDia=x.d!==d&&!(tpAtrasada(x,t)&&d===t);
    if(mudouDia){x.d=d;if(d!==TP_SEM){const DD=todoDias(x).slice();if(!DD.includes(d))DD.push(d);x.dias=DD;}if(d>t&&d!==TP_SEM)x.prazo=d;else delete x.prazo;x.sd=d===TP_SEM?1:0;}
    L.splice(i,0,x);L.forEach((z,k)=>{if(z.o!==k+1||z===x){z.o=k+1;save(z);}});rr();
    if(mudouDia)toast("calendar",d===TP_SEM?"Guardada em Depois":"Agora para "+tpDiaTxt(d),x.t);}
  document.addEventListener("pointerdown",e=>{if(e.button>0||D)return;const row=e.target.closest&&e.target.closest(".tp-it");if(!row||e.target.closest(".ck,.tp-fl,.tp-mais"))return;
    P={row,x:e.clientX,y:e.clientY,id:e.pointerId,toque:e.pointerType!=="mouse",tm:null};
    if(P.toque)P.tm=setTimeout(()=>{if(P&&!D){comeca({clientX:P.x,clientY:P.y});}},380);},{passive:true});
  document.addEventListener("pointermove",e=>{if(!P||e.pointerId!==P.id)return;const dx=e.clientX-P.x,dy=e.clientY-P.y;
    if(!D){if(P.toque){if(Math.hypot(dx,dy)>8){clearTimeout(P.tm);P=null;}return;}
      if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){comeca(e);}else if(Math.abs(dx)>12){P=null;}return;}
    move(e);},{passive:true});
  document.addEventListener("touchmove",e=>{if(!D)return;e.preventDefault();const t0=e.touches[0];if(t0)move({clientX:t0.clientX,clientY:t0.clientY});},{passive:false});
  document.addEventListener("touchend",()=>{if(D){if(P&&P.tm)clearTimeout(P.tm);solta();P=null;}},{passive:true});
  const fim=e=>{if(P&&P.tm)clearTimeout(P.tm);if(D)solta();P=null;};
  document.addEventListener("pointerup",fim,{passive:true});document.addEventListener("pointercancel",e=>{if(D&&P&&P.toque)return;fim(e);},{passive:true});
  document.addEventListener("contextmenu",e=>{if(D||(P&&P.toque&&e.target.closest&&e.target.closest(".tp-it")))e.preventDefault();});})();
(function(){const st=document.createElement("style");st.textContent=`
.tp-ghost{position:fixed!important;z-index:9999;pointer-events:none;opacity:.95;background:var(--sf2,#1A1D29);border-radius:12px;box-shadow:0 12px 30px rgba(0,0,0,.45);transform:rotate(1.5deg)}
.tp-orig{opacity:.3}.tp-arr,.tp-arr *{user-select:none!important;-webkit-user-select:none!important;cursor:grabbing!important}
.tp-it{-webkit-touch-callout:none}
.tp-ovb{box-shadow:inset 0 3px 0 var(--brand,#7CFFB2)!important}.tp-ova{box-shadow:inset 0 -3px 0 var(--brand,#7CFFB2)!important}
.tp-ov{outline:2px dashed var(--brand,#7CFFB2);outline-offset:3px;border-radius:8px}
.tp-doca{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 84px);transform:translateX(-50%);z-index:9998;display:flex;gap:6px;align-items:center;padding:8px 10px;border-radius:16px;background:var(--sf2,#1A1D29);border:1px solid rgba(255,255,255,.14);box-shadow:0 10px 30px rgba(0,0,0,.5);width:max-content;max-width:94vw;flex-wrap:wrap;justify-content:center}
.tp-doca span{font:700 .75rem/1 var(--body);color:var(--faint,#8189A3);white-space:nowrap;margin-right:2px}
.tp-doca b{flex:none;padding:9px 11px;border-radius:10px;background:rgba(255,255,255,.06);color:var(--ink,#E8EAF2);font:700 .8rem/1 var(--body);text-transform:capitalize;white-space:nowrap}
.tp-doca b.tp-ov{background:var(--brand,#7CFFB2);color:#0B0D12;outline:0}`;document.head.appendChild(st);})();

/* ---------- datas sempre como DIA/MÊS/ANO (o campo nativo segue o idioma do navegador, ex.: 12/30/2026) ---------- */
(()=>{const br=v=>/^\d{4}-\d{2}-\d{2}$/.test(v)?`${v.slice(8,10)}/${v.slice(5,7)}/${v.slice(0,4)}`:"";
  function aplica(inp){if(inp.dataset.br||inp.type!=="date")return;inp.dataset.br="1";
    const w=document.createElement("span");w.className="dtbr";inp.parentNode.insertBefore(w,inp);w.appendChild(inp);
    const t=document.createElement("input");t.type="text";t.inputMode="numeric";t.placeholder="dd/mm/aaaa";t.maxLength=10;t.className=inp.className+" dtbr-t";t.value=br(inp.value);
    if(inp.getAttribute("aria-label"))t.setAttribute("aria-label",inp.getAttribute("aria-label")+" (dia/mês/ano)");if(inp.id){t.dataset.para=inp.id;}
    const b=document.createElement("button");b.type="button";b.className="dtbr-b";b.setAttribute("aria-label","Abrir calendário");b.innerHTML=ic("calendar");
    w.insertBefore(t,inp);w.appendChild(b);
    t.addEventListener("input",()=>{let d=t.value.replace(/\D/g,"").slice(0,8);let f=d;if(d.length>4)f=d.slice(0,2)+"/"+d.slice(2,4)+"/"+d.slice(4);else if(d.length>2)f=d.slice(0,2)+"/"+d.slice(2);t.value=f;
      if(d.length===8){const iso=`${d.slice(4)}-${d.slice(2,4)}-${d.slice(0,2)}`;const D=new Date(iso+"T12:00");if(!isNaN(D)&&D.getDate()===+d.slice(0,2)){inp.value=iso;inp.dispatchEvent(new Event("input",{bubbles:true}));inp.dispatchEvent(new Event("change",{bubbles:true}));t.classList.remove("err");}else t.classList.add("err");}
      else if(!d.length){inp.value="";inp.dispatchEvent(new Event("input",{bubbles:true}));inp.dispatchEvent(new Event("change",{bubbles:true}));}});
    b.addEventListener("click",()=>{try{inp.showPicker();}catch(e){inp.focus();inp.click();}});
    inp.addEventListener("change",()=>{t.value=br(inp.value);});
    /* quando o app muda o valor por código */
    const d0=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value");Object.defineProperty(inp,"value",{get(){return d0.get.call(this);},set(v){d0.set.call(this,v);t.value=br(v);},configurable:true});}
  const varre=r=>{(r.querySelectorAll?r.querySelectorAll('input[type="date"]'):[]).forEach(aplica);};
  new MutationObserver(M=>M.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType===1){if(n.matches&&n.matches('input[type="date"]'))aplica(n);else varre(n);}}))).observe(document.documentElement,{childList:true,subtree:true});
  varre(document);
  const st=document.createElement("style");st.textContent=`.dtbr{position:relative;display:flex;align-items:center;width:100%}.dtbr>input[type=date]{position:absolute;inset:0;opacity:0;pointer-events:none;width:100%}
  .dtbr-t{width:100%;padding-right:44px!important}.dtbr-t.err{border-color:var(--no,#FF6B7A)!important}
  .dtbr-b{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:34px;height:34px;display:grid;place-items:center;border:0;background:transparent;color:var(--soft,#B4BACB);cursor:pointer;border-radius:8px}.dtbr-b .i{width:18px;height:18px}
  .tp-od .dtbr{width:150px}.tp-od .dtbr-t{border:0;background:transparent;padding:0 30px 0 0!important}`;document.head.appendChild(st);})();
