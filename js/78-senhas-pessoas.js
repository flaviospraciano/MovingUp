"use strict";
/* ======================================================================
   SENHAS v6.0 — cofre organizado por PESSOA
   1. Cada pessoa vira um cartão (nome + CPF). O CPF e o nome ligam todos os
      cadastros dela: Mapa Cultural, Ponto de Cultura, Gov.br, e-mail…
   2. Toque na pessoa: ficha com o CPF, todos os cadastros agrupados por tipo
      e o botão "Novo cadastro para esta pessoa" (já vem com nome e CPF).
   3. "Editar pessoa": muda nome/CPF de uma vez em todos os cadastros dela.
   4. No computador, a tela usa a largura toda, em colunas.
   ====================================================================== */
CF.v78=ls43.get("mu_cf_v78","pessoas");CF.p78=null;
const cf78Dig=s=>String(s||"").replace(/\D/g,"");
/* CPF (11 números) = pessoa; CNPJ (14) = associação, empresa, coletivo */
const cfDocTipo=d=>{const n=String(d||"").replace(/\D/g,"").length;return n===14?"CNPJ":n===11?"CPF":"CPF/CNPJ";};
const cf78Assoc=p=>cfDocTipo(p.doc)==="CNPJ";
const cf78Nome=x=>(x.dono||"").trim()||"Minhas contas";
/* monta as pessoas: CPF liga; quem não tem CPF herda o CPF de outro cadastro com o mesmo nome */
function cf78Pessoas(itens){const docPorNome={};
  itens.forEach(x=>{const d=cf78Dig(x.doc);if(d.length===11||d.length===14){const n=normTxt(cf78Nome(x));if(!docPorNome[n])docPorNome[n]=d;}});
  const P=new Map();
  itens.forEach(x=>{const n=normTxt(cf78Nome(x)),d0=cf78Dig(x.doc),d=(d0.length===11||d0.length===14)?d0:(docPorNome[n]||"");
    const k=d?"d:"+d:"n:"+n;if(!P.has(k))P.set(k,{k,nome:cf78Nome(x),doc:d?cf77FmtDoc(d):"",itens:[],grupos:new Set()});
    const p=P.get(k);p.itens.push(x);if(x.grupo)p.grupos.add(x.grupo);if(p.nome==="Minhas contas"&&x.dono)p.nome=x.dono;});
  return [...P.values()].sort((a,b)=>a.nome==="Minhas contas"?-1:b.nome==="Minhas contas"?1:a.nome.localeCompare(b.nome,"pt-BR"));}

/* ---------- tela ---------- */
const _vsen78=VIEWS.senhas;
VIEWS.senhas=function(){const h0=_vsen78.apply(this,arguments);if(!CF.key||!CF.d)return h0;
  const P=cf78Pessoas(CF.d.itens),q=normTxt(CF.q);
  /* o painel da nuvem (status, importar, excluir tudo) é reaproveitado da tela anterior */
  const pm=h0.match(/<div class="card cf77painel">[\s\S]*?<\/p><\/div>/);const painel=pm?pm[0]:"";
  let h=topbar("Senhas","senhas",`<button class="ib" data-a="cfTravar" aria-label="Trancar o cofre">${ic("lock")}</button>`);
  const seg=`<div class="cf78bar"><div class="seg cf45seg"><button data-a="cf78V" data-v="pessoas" aria-pressed="${CF.v78==="pessoas"}">${ic("users")} Pessoas · ${P.length}</button><button data-a="cf78V" data-v="tipos" aria-pressed="${CF.v78!=="pessoas"}">${ic("layout-grid")} Tipos de conta · ${CF.d.itens.length}</button></div></div>`;
  if(CF.v78!=="pessoas"){return h0.replace('<div class="app">','<div class="app cf78app">').replace(/(<div class="cfbusca">)/,seg+"$1");}
  /* ficha de uma pessoa */
  const p=CF.p78&&P.find(x=>x.k===CF.p78);
  if(p){h+=`<button class="cf78volta" data-a="cf78P" data-v="">${ic("chevron-left")} Todas as pessoas</button>`;
    h+=`<div class="cf78ficha" style="--pc:${cfCor(p.nome)}"><span class="cf78av big">${esc(cfIni(p.nome))}</span><div class="grow"><h2>${esc(p.nome)}</h2>
      <div class="cf78meta">${p.doc?`<button class="cf78doc" data-a="cf78CopDoc" data-v="${esc(p.doc)}">${ic(cf78Assoc(p)?"landmark":"id-card")} <span class="cf78dt ${cf78Assoc(p)?"cnpj":""}">${cfDocTipo(p.doc)}</span> <span class="mono">${esc(p.doc)}</span> ${ic("copy")}</button>`:`<span class="tiny muted">${ic("id-card")} sem CPF/CNPJ</span>`}
      ${[...p.grupos].map(g=>`<span class="chip">${ic("map-pin")} ${esc(g)}</span>`).join("")}<span class="chip">${p.itens.length} ${p.itens.length===1?"cadastro":"cadastros"}</span></div></div>
      <div class="cf78fa">${typeof cf80FichaBts==="function"?cf80FichaBts(p):""}<button class="btn" data-a="cf78Novo" data-v="${esc(p.k)}">${ic("plus")} Novo cadastro</button><button class="btn ghost" data-a="cf78Edita" data-v="${esc(p.k)}">${ic("pencil")} Editar</button></div></div>`;
    const porCat=CF_CATS.map(c=>[c,p.itens.filter(x=>(x.cat||"outros")===c[0]).sort(cf45Ord)]).filter(a=>a[1].length);
    h+=`<div class="cf78cats">${porCat.map(([c,arr])=>`<section class="cf78cat" style="--cc:${c[3]}"><header>${ic(c[2])}<b>${esc(c[1])}</b><span>${arr.length}</span></header>${arr.map(cf78Conta).join("")}</section>`).join("")}</div>`;
    return `<div class="app cf78app">${h}</div>${fab("cf78Novo","Novo cadastro",`data-v="${esc(p.k)}"`)}`;}
  /* lista de pessoas */
  h+=seg+`<div class="cfbusca">${ic("search")}<input id="cfQ" placeholder="Buscar pessoa, associação, CPF/CNPJ, site, e-mail ou cidade" value="${esc(CF.q)}" data-in="cfBusca" aria-label="Buscar">${CF.q?`<button class="ib" data-a="cfLimpaQ" aria-label="Limpar">${ic("x")}</button>`:""}</div>`;
  let L=q?P.filter(p=>normTxt(p.nome+" "+p.doc+" "+cf78Dig(p.doc)+" "+[...p.grupos].join(" ")).includes(q)||p.itens.some(x=>cf45Busca(x).includes(q))):P;
  if(typeof cf80Lista==="function")L=cf80Lista(L);if(typeof cf80Chips==="function")h+=cf80Chips(P);
  if(!P.length)h+=`<div class="empty"><div class="mb">${ic("users")}</div><b>Nenhuma pessoa ainda</b><div class="small">Toque em + para cadastrar a primeira pessoa e as contas dela.</div></div>`;
  else if(!L.length)h+=`<div class="note cf78nada">Nada encontrado ${CF.q?"para essa busca":"com esses filtros juntos"}. <button class="lnk" data-a="cf78Limpa">${ic("x")} Limpar ${CF.q?"busca e ":""}filtros</button></div>`;
  else h+=`<div class="cf78grade">${L.map(cf78Cartao).join("")}</div>`;
  h+=painel;
  return `<div class="app cf78app">${h}</div>${fab("cf78Pessoa","Nova pessoa ou associação")}`;};

function cf78Cartao(p){const cats=[...new Set(p.itens.map(x=>x.cat||"outros"))].map(k=>cf45Cat(k));
  return `<button class="cf78p" style="--pc:${cfCor(p.nome)}" data-a="cf78P" data-v="${esc(p.k)}">
   <span class="cf78av">${esc(cfIni(p.nome))}</span><span class="grow cf78pt"><b>${esc(p.nome)}</b>
   <span class="tiny muted mono">${p.doc?`<span class="cf78dt ${cf78Assoc(p)?"cnpj":""}">${cfDocTipo(p.doc)}</span> ${esc(p.doc)}`:"sem CPF/CNPJ"}</span>
   <span class="cf78ic">${cats.map(c=>`<i style="--cc:${c[3]}" title="${esc(c[1])}">${ic(c[2])}</i>`).join("")}<em>${p.itens.length} ${p.itens.length===1?"cadastro":"cadastros"}</em></span></span>${ic("chevron-right")}</button>`;}

function cf78Conta(x){const ver=CF.ver[x.id],F=cfForca(x.senha);
  return `<div class="cf78c"><div class="cf78ch"><button class="cf78cn" data-a="cfEditar" data-id="${x.id}"><b>${x.fav?"★ ":""}${esc(x.nome)}</b><span class="tiny muted">${esc([x.grupo,cf45Dom(x.url)].filter(Boolean).join(" · "))}</span></button>
    ${x.url?`<a class="ib" href="${esc(/^https?:/.test(x.url)?x.url:"https://"+x.url)}" target="_blank" rel="noopener" aria-label="Abrir o site">${ic("external-link")}</a>`:""}<button class="ib" data-a="cfEditar" data-id="${x.id}" aria-label="Editar">${ic("pencil")}</button></div>
   ${x.login?`<button class="cf78r" data-a="cfCopia" data-id="${x.id}" data-k="login">${ic(/@/.test(x.login)?"at-sign":"user")}<span class="grow">${esc(x.login)}</span><span class="cf78cp">${ic("copy")} Copiar</span></button>`:""}
   <div class="cf78r cf78s"><button class="grow" data-a="cfCopia" data-id="${x.id}" data-k="senha">${ic("key-round")}<span class="mono grow">${x.senha?(ver?cfSenhaHTML(x.senha):"•".repeat(Math.min(12,Math.max(8,x.senha.length)))):"sem senha"}</span><span class="cf78cp">${ic("copy")} Copiar</span></button><button class="ib" data-a="cfVer" data-id="${x.id}" aria-label="${ver?"Esconder":"Mostrar"} a senha">${ic(ver?"eye-off":"eye")}</button></div>
   ${x.admin?`<button class="cf78r" data-a="cfCopia" data-id="${x.id}" data-k="admin">${ic("shield-check")}<span class="grow mono">admin · ${"•".repeat(Math.min(10,Math.max(6,x.admin.length)))}</span><span class="cf78cp">${ic("copy")} Copiar</span></button>`:""}
   ${x.senha?`<div class="cf78f"><span class="cfbar"><i style="width:${F.n/3*100}%;background:${F.c}"></i></span><span class="tiny" style="color:${F.c}">${F.t}</span></div>`:""}
   ${x.nota?`<p class="tiny muted" style="margin:6px 0 0">${esc(x.nota)}</p>`:""}</div>`;}

/* ---------- ações ---------- */
ACT.cf78V=el=>{CF.v78=el.dataset.v;ls43.set("mu_cf_v78",CF.v78);CF.p78=null;rr();window.scrollTo(0,0);};
ACT.cf78P=el=>{CF.p78=el.dataset.v||null;rr();window.scrollTo(0,0);};
ACT.cf78CopDoc=async el=>{await cfCopiar(el.dataset.v);toast(cfDocTipo(el.dataset.v)==="CNPJ"?"landmark":"id-card",cfDocTipo(el.dataset.v)+" copiado",el.dataset.v);};
const cf78Achar=k=>CF.d?cf78Pessoas(CF.d.itens).find(p=>p.k===k):null;
/* novo cadastro já preenchido com a pessoa */
ACT.cf78Novo=el=>{if(!CF.key)return;const p=cf78Achar(el.dataset.v);cfForm(null);
  if(p)setTimeout(()=>{const s=$("sheet"),d=s.querySelector("#cfD"),c=s.querySelector("#cfDoc"),g=s.querySelector("#cfGr");
    if(d&&p.nome!=="Minhas contas")d.value=p.nome;if(c)c.value=p.doc;if(g&&p.grupos.size===1)g.value=[...p.grupos][0];
    const h=s.querySelector("h2");if(h)h.innerHTML=`${ic("key-round")} Novo cadastro · ${esc(p.nome)}`;const n=s.querySelector("#cfN");if(n)n.focus();},30);};
/* nova pessoa: nome + CPF, depois o primeiro cadastro */
ACT.cf78Pessoa=()=>{if(!CF.key)return;sheet(`<h2>${ic("user-plus")} Nova pessoa ou associação</h2><p class="small muted">Use CPF para pessoa e CNPJ para associação, coletivo ou empresa. Depois você adiciona quantos cadastros quiser para ela (Mapa Cultural, Gov.br, e-mail…).</p>
  <label class="fld"><span>Nome da pessoa ou da associação</span><input id="pN" placeholder="Ex.: Aureliano ou Instituto Sonhando Alto" autocomplete="off"></label>
  <label class="fld"><span>CPF ou CNPJ (opcional)</span><input id="cfDoc" inputmode="numeric" autocomplete="off" placeholder="000.000.000-00"></label>
  <div class="btns"><button class="btn full" id="pOk">${ic("arrow-right")} Continuar para o primeiro cadastro</button><button class="btn ghost full" data-a="close">Cancelar</button></div>`,s=>{
  s.querySelector("#pOk").onclick=()=>{const nome=s.querySelector("#pN").value.trim(),doc=cf77FmtDoc(s.querySelector("#cfDoc").value);if(!nome)return toast("triangle-alert","Digite o nome da pessoa","");
    closeSheet();const d=cf78Dig(doc),k=(d.length===11||d.length===14)?"d:"+d:"n:"+normTxt(nome);CF.p78=k;CF.v78="pessoas";
    cfForm(null);setTimeout(()=>{const t=$("sheet");const a=t.querySelector("#cfD"),b=t.querySelector("#cfDoc");if(a)a.value=nome;if(b)b.value=doc;const n=t.querySelector("#cfN");if(n)n.focus();},30);};});};
/* editar pessoa: nome e CPF mudam em todos os cadastros dela */
ACT.cf78Edita=el=>{const p=cf78Achar(el.dataset.v);if(!p)return;
  sheet(`<h2>${ic("pencil")} Editar ${cf78Assoc(p)?"associação":"pessoa"}</h2><p class="small muted">Vale para os ${p.itens.length} cadastros de ${esc(p.nome)}.</p>
   <label class="fld"><span>Nome</span><input id="pN" value="${esc(p.nome==="Minhas contas"?"":p.nome)}"></label>
   <label class="fld"><span>CPF ou CNPJ</span><input id="cfDoc" inputmode="numeric" value="${esc(p.doc)}" placeholder="000.000.000-00"></label>
   <div class="btns"><button class="btn full" id="pOk">${ic("check")} Salvar em todos</button><button class="btn danger full" id="pX">${ic("trash-2")} Apagar a pessoa e os ${p.itens.length} cadastros</button></div>`,s=>{
   s.querySelector("#pOk").onclick=async()=>{const nome=s.querySelector("#pN").value.trim(),doc=cf77FmtDoc(s.querySelector("#cfDoc").value.trim());
     p.itens.forEach(x=>{x.dono=nome;x.doc=doc;});await cfGravar();const d=cf78Dig(doc);CF.p78=(d.length===11||d.length===14)?"d:"+d:"n:"+normTxt(nome||"Minhas contas");closeSheet();rr();toast("shield-check","Pessoa atualizada",nome);};
   s.querySelector("#pX").onclick=()=>confirmSheet("Apagar "+p.nome+"?","Os "+p.itens.length+" cadastros dessa pessoa saem do cofre, em todos os aparelhos.","Apagar",async()=>{const ids=new Set(p.itens.map(x=>x.id));CF.d.itens=CF.d.itens.filter(x=>!ids.has(x.id));CF.p78=null;await cfGravar();rr();});});};
/* depois de salvar um cadastro novo na ficha, continua na ficha (o CPF pode ter criado a ligação) */
const _trav78=cfTravar;cfTravar=function(m){CF.p78=null;return _trav78(m);};

(function(){const st=document.createElement("style");st.textContent=`
@media (min-width:900px){.app.cf78app{max-width:min(1500px,96vw)}}
.cf78bar{display:flex;margin:4px 0 12px}.cf78bar .seg{flex:1}.cf78bar .seg button{flex:1;justify-content:center}
.cf78grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px;margin-top:12px}
.cf78p{display:flex;align-items:center;gap:12px;padding:14px;border-radius:18px;background:var(--sf);border:1px solid var(--line);border-left:5px solid var(--pc);text-align:left;width:100%;transition:transform .15s,box-shadow .15s}
.cf78p:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(0,0,0,.18)}
.cf78av{width:46px;height:46px;flex:none;border-radius:14px;display:grid;place-items:center;background:var(--pc);color:#fff;font:800 1.05rem var(--disp)}
.cf78av.big{width:64px;height:64px;border-radius:20px;font-size:1.4rem}
.cf78pt{display:flex;flex-direction:column;gap:3px;min-width:0}.cf78pt b{font-size:1.02rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cf78ic{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-top:3px}
.cf78ic i{width:24px;height:24px;border-radius:8px;display:grid;place-items:center;background:color-mix(in srgb,var(--cc) 18%,var(--sf));color:var(--cc)}.cf78ic i .i{width:14px;height:14px}
.cf78ic em{font-style:normal;font-size:.75rem;font-weight:700;color:var(--faint);margin-left:4px}
.cf78volta{display:inline-flex;align-items:center;gap:4px;font-weight:700;color:var(--faint);margin:4px 0 10px;background:none}
.cf78ficha{display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:18px;border-radius:22px;background:linear-gradient(135deg,color-mix(in srgb,var(--pc) 22%,var(--sf)),var(--sf));border:1px solid color-mix(in srgb,var(--pc) 35%,var(--line))}
.cf78ficha h2{margin:0 0 6px;font-size:1.4rem}
.cf78meta{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.cf78dt{font:800 .62rem var(--body);letter-spacing:.04em;padding:1px 6px;border-radius:6px;background:var(--sf3);color:var(--soft);vertical-align:1px}.cf78dt.cnpj{background:#EDE9FE;color:#6D28D9}
.cf78doc{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:var(--sf2);font-weight:700;color:var(--ink)}.cf78doc .i{width:15px;height:15px}
.cf78fa{display:flex;gap:8px;flex-wrap:wrap}
.cf78cats{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:14px;margin-top:16px;align-items:start}
.cf78cat{border-radius:20px;border:1px solid color-mix(in srgb,var(--cc) 35%,var(--line));background:var(--sf);overflow:hidden}
.cf78cat>header{display:flex;align-items:center;gap:8px;padding:11px 14px;background:color-mix(in srgb,var(--cc) 16%,var(--sf));color:var(--cc)}
.cf78cat>header b{color:var(--ink);flex:1;text-transform:uppercase;letter-spacing:.04em;font-size:.82rem}
.cf78cat>header span{font-size:.75rem;font-weight:800;background:var(--sf2);color:var(--faint);border-radius:999px;padding:2px 9px}
.cf78c{padding:12px 14px;border-top:1px solid var(--line)}.cf78cat>header+.cf78c{border-top:0}
.cf78ch{display:flex;align-items:center;gap:6px;margin-bottom:8px}
.cf78cn{flex:1;min-width:0;text-align:left;background:none;display:flex;flex-direction:column}.cf78cn b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cf78r{display:flex;align-items:center;gap:8px;width:100%;padding:9px 11px;border-radius:12px;background:var(--sf2);margin-top:6px;text-align:left;font-size:.9rem;min-width:0}
.cf78r>span.grow,.cf78r .grow span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cf78r .i{width:16px;height:16px;flex:none;color:var(--faint)}
.cf78s{padding:0 4px 0 0}.cf78s>button.grow{display:flex;align-items:center;gap:8px;padding:9px 11px;background:none;min-width:0;text-align:left}
.cf78cp{flex:none;display:inline-flex;align-items:center;gap:4px;padding:5px 10px;border-radius:9px;font-size:.78rem;font-weight:800;background:color-mix(in srgb,var(--cc) 16%,var(--sf));color:var(--cc)}.cf78r .cf78cp .i{color:var(--cc);width:14px;height:14px}
.cf78f{display:flex;align-items:center;gap:8px;margin-top:8px}.cf78f .cfbar{flex:1}`;document.head.appendChild(st);})();

ACT.cf78Limpa=()=>{CF.q="";if(CF.f80){CF.f80={c:"",t:"",fix:0};ls43.set("mu_cf_f80",CF.f80);}rr();};
