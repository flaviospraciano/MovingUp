"use strict";
/* ======================================================================
   2027 em uma página: todas as metas, por categoria, com o nível de
   progresso de cada uma, de cada categoria e do ano.
   ====================================================================== */
VIEWS.umapagina=()=>{const L=m27Metas(),cats=m27Cats(),sem=L.filter(m=>!cats.some(c=>c.id===m.cat));
  const grupos=cats.map(c=>({...c,G:L.filter(m=>m.cat===c.id)})).concat(sem.length?[{e:"📌",n:"Sem categoria",cor:"#6F6C88",G:sem}]:[]).filter(c=>c.G.length);
  const barra=p=>`<span class="bar"><i style="width:${p}%"></i></span>`;
  const linha=m=>{const p=m27Pct(m),nivel=m.feito?"Concluída":+m.alvo>0?m27N(m.atual)+"/"+m27N(m.alvo):"A fazer";
    return `<li class="${m.feito?"ok":""}"><button class="opck" data-a="m27Feito" data-id="${m.id}" aria-pressed="${!!m.feito}" aria-label="Concluir: ${esc(m.t)}">${ic("check")}</button>
    <button class="opt" data-a="m27Editar" data-id="${m.id}"><span class="opl"><span>${esc(m.t)}</span><small>${nivel}</small></span>${+m.alvo>0&&!m.feito?barra(p):""}</button></li>`;};
  const h=grupos.map(c=>`<section class="card opg" style="--c1:${c.cor}"><header><b>${esc(c.e)} ${esc(c.n)}</b><span>${m27Media(c.G)}%</span></header>${barra(m27Media(c.G))}<ul>${c.G.map(linha).join("")}</ul></section>`).join("");
  return `<div class="app m27 op">${topbar("2027 em uma página","ciclo")}
  <div class="opano"><b>Ano: ${m27Media(L)}%</b>${barra(m27Media(L))}<span>${L.filter(m=>m.feito).length} de ${L.length} concluídas</span></div>
  ${L.length?`<div class="opgrid">${h}</div>`:empty("ciclo","Sem metas ainda","Crie as metas na tela 2027 para vê-las aqui.")}</div>`;};
