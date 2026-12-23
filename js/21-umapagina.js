"use strict";
/* ======================================================================
   2027 em uma página: todas as metas, por categoria, com o nível de
   progresso de cada uma, de cada categoria e do ano.
   ====================================================================== */
VIEWS.umapagina=()=>{const L=m27Metas();m27Corrigir(L);const cats=m27Cats(),sem=L.filter(m=>!cats.some(c=>c.id===m.cat));
  const grupos=cats.map(c=>({...c,G:L.filter(m=>m.cat===c.id)})).concat(sem.length?[{e:"📌",n:"Sem categoria",cor:"#6F6C88",G:sem}]:[]).filter(c=>c.G.length);
  const barra=p=>`<span class="bar"><i style="width:${p}%"></i></span>`;
  const linha=m=>{const p=m27Pct(m),nivel=m.feito?"Concluída":+m.alvo>0?m27N(m.atual)+"/"+m27N(m.alvo):"A fazer";
    return `<li class="${m.feito?"ok":""}"><button class="opck" data-a="m27Feito" data-id="${m.id}" aria-pressed="${!!m.feito}" aria-label="Concluir: ${esc(m.t)}">${ic("check")}</button>
    <button class="opt" data-a="m27Editar" data-id="${m.id}"><span class="opl"><span>${esc(m.t)}</span><small>${nivel}</small></span>${+m.alvo>0&&!m.feito?barra(p):""}</button></li>`;};
  const anel=(p,cls="")=>`<span class="opanel ${cls}" style="--p:${p}"><b>${p}%</b></span>`;
  const titulo=c=>{const x=/^(\p{Extended_Pictographic}\uFE0F?)\s*(.+)$/u.exec(c.n);return x?[x[1],x[2]]:[c.e,c.n];};
  const h=grupos.map(c=>{const[e,n]=titulo(c),f=c.G.filter(m=>m.feito).length;
    return `<section class="card opg" style="--c1:${c.cor}"><header><span class="ope">${esc(e)}</span><div><b>${esc(n)}</b><small>${f} de ${c.G.length} concluídas</small></div>${anel(m27Media(c.G))}</header><ul>${c.G.map(linha).join("")}</ul></section>`;}).join("");
  const feitas=L.filter(m=>m.feito).length;
  return `<div class="app m27 op">${topbar("2027 em uma página","ciclo")}
  <div class="opano">${anel(m27Media(L),"g")}<div class="grow"><h2>Meu 2027</h2><p>${feitas} de ${L.length} metas concluídas · faltam ${L.length-feitas}</p>${barra(m27Media(L))}</div></div>
  ${L.length?`<div class="opgrid">${h}</div>`:empty("ciclo","Sem metas ainda","Crie as metas na tela 2027 para vê-las aqui.")}</div>`;};
