"use strict";
/* ======================================================================
   NOTAS · quadro no estilo Trello (listas lado a lado com cartões)
   Lista: c:"qlist" {nome, ord}   Cartão: c:"qcard" {lista, t, desc, ord, ok, img, cor}
   Arrastar: mouse (segure e arraste) · dedo (segure meio segundo e arraste)
   Importa o quadro exportado do Trello (arquivo .json)
   ====================================================================== */
MODS.quadro={n:"Notas",ic:"layout-kanban",c1:"#0E7490",c2:"#22D3EE",g:1,v:{v:"quadro"}};
(function(){const g=(typeof MOD_GROUPS!=="undefined")&&MOD_GROUPS.find(x=>/Rotina/.test(x[0]));if(g&&!g[1].includes("quadro"))g[1].unshift("quadro");})();
Object.assign(ICONS,{"layout-kanban":'<path d="M4 4h6v16H4z"/><path d="M14 4h6v10h-6z"/>',"qn-desc":'<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h10"/>',"qn-upload":'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>'});
const qnListas=()=>all("qlist").sort((a,b)=>(a.ord||0)-(b.ord||0));
const qnCards=id=>all("qcard").filter(c=>c.lista===id).sort((a,b)=>(a.ord||0)-(b.ord||0));
const QN_CORES=["","#61BD4F","#F2D600","#FF9F1A","#EB5A46","#C377E0","#0079BF","#00C2E0"];

VIEWS.quadro=()=>{const L=qnListas();
  let h=topbar("Notas","quadro",`<div style="margin-left:auto;display:flex;gap:8px"><button class="btn ghost sm" data-a="qnImport" title="Trazer um quadro exportado do Trello">${ic("qn-upload")} Importar do Trello</button></div>`);
  h+=`<div class="board qn-board" id="qnBoard">${L.map(l=>{const C=qnCards(l.id);return `<section class="qn-col" data-lista="${l.id}">
      <header class="qn-ch"><button class="qn-nm" data-a="qnListaMenu" data-id="${l.id}">${esc(l.nome)}</button><span class="qn-ct">${C.length}</span><button class="qn-mn" data-a="qnListaMenu" data-id="${l.id}" aria-label="Opções da lista ${esc(l.nome)}">${ic("tp-dots")}</button></header>
      <div class="qn-cards" data-lista="${l.id}">${C.map(qnCard).join("")}</div>
      <div class="qn-add"><input class="qn-ni" data-lista="${l.id}" placeholder="+ Adicionar um cartão" aria-label="Novo cartão em ${esc(l.nome)}" enterkeyhint="done"></div></section>`;}).join("")}
    <section class="qn-col qn-nova"><input id="qnNovaL" placeholder="+ Adicionar outra lista" aria-label="Nova lista" enterkeyhint="done"></section></div>
    ${L.length?`<p class="qn-dica">Segure um cartão e arraste para outra lista ou outra posição. Toque para abrir.</p>`:`<div class="qn-vz">${ic("layout-kanban")}<b>Seu quadro de notas</b><span>Crie listas como “Afirmações”, “Orações”, “Ideias”… ou traga tudo do Trello.</span><button class="btn" data-a="qnImport">${ic("qn-upload")} Importar do Trello</button></div>`}`;
  return `<div class="app wide qn-app">${h}</div>`;};
function qnCard(c){const cor=c.cor?`<i class="qn-cor" style="background:${c.cor}"></i>`:"";
  return `<article class="qn-card${c.ok?" ok":""}" data-card="${c.id}" tabindex="0" data-a="qnAbrir" data-id="${c.id}" role="button" aria-label="${esc(c.t)}">
    ${c.img?`<div class="qn-capa">${imgTag(c.img,"t","","")}</div>`:""}${cor}
    <div class="qn-tt">${c.ok?`<span class="qn-okb">${ic("check")}</span>`:""}<span>${esc(c.t)}</span></div>
    ${c.desc?`<div class="qn-ic">${ic("qn-desc")}</div>`:""}</article>`;}

/* adicionar lista e cartões (Enter) */
document.addEventListener("keydown",e=>{if(e.key!=="Enter"||VIEW.v!=="quadro")return;const t=e.target;
  if(t.id==="qnNovaL"){const n=t.value.trim();if(!n)return;e.preventDefault();const L=qnListas();save({id:"ql"+nid(),c:"qlist",nome:n,ord:(L.length?L[L.length-1].ord||0:0)+1});rr();setTimeout(()=>{const i=$("qnNovaL");if(i)i.focus();const b=$("qnBoard");if(b)b.scrollLeft=b.scrollWidth;},60);}
  else if(t.classList&&t.classList.contains("qn-ni")){const n=t.value.trim();if(!n)return;e.preventDefault();const id=t.dataset.lista;const C=qnCards(id);
    save({id:"qc"+nid(),c:"qcard",lista:id,t:n,desc:"",ord:(C.length?C[C.length-1].ord||0:0)+1,ok:false});const sl=($("qnBoard")||{}).scrollLeft||0;rr();
    setTimeout(()=>{const b=$("qnBoard");if(b)b.scrollLeft=sl;const i=document.querySelector(`.qn-ni[data-lista="${id}"]`);if(i)i.focus();},60);}});

/* menu da lista */
ACT.qnListaMenu=el=>{const l=getD(el.dataset.id);if(!l)return;const L=qnListas(),i=L.findIndex(x=>x.id===l.id),n=qnCards(l.id).length;
  sheet(`<h2>${esc(l.nome)}</h2><input id="qnLN" class="in" value="${esc(l.nome)}" aria-label="Nome da lista" style="width:100%">
   <div class="btns"><button class="btn full" data-a="qnListaRen" data-id="${l.id}">Salvar nome</button>
   <div style="display:flex;gap:8px"><button class="btn ghost" style="flex:1" data-a="qnListaMove" data-id="${l.id}" data-v="-1" ${i===0?"disabled":""}>${ic("chevron-left")} Mover para a esquerda</button><button class="btn ghost" style="flex:1" data-a="qnListaMove" data-id="${l.id}" data-v="1" ${i===L.length-1?"disabled":""}>Para a direita ${ic("chevron-right")}</button></div>
   <button class="btn danger ghost full" data-a="qnListaDel" data-id="${l.id}">${ic("trash-2")} Apagar lista${n?` e os ${n} cartões`:""}</button></div>`);};
ACT.qnListaRen=el=>{const l=getD(el.dataset.id);const v=($("qnLN").value||"").trim();if(l&&v)save({...l,nome:v});closeSheet();rr();};
ACT.qnListaMove=el=>{const L=qnListas();const i=L.findIndex(x=>x.id===el.dataset.id),j=i+(+el.dataset.v);if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];L.forEach((x,k)=>{if(x.ord!==k+1)save({...x,ord:k+1});});closeSheet();rr();};
ACT.qnListaDel=el=>{const l=getD(el.dataset.id);if(!l)return;const C=qnCards(l.id);confirmSheet("Apagar a lista?",C.length?`Os ${C.length} cartões dela também serão apagados.`:"Ela está vazia.","Apagar",()=>{C.forEach(c=>removeDoc(c.id));removeDoc(l.id);closeSheet();rr();});};

/* cartão aberto */
ACT.qnAbrir=el=>{if(QN_ARR)return;const c=getD(el.dataset.id);if(!c)return;const L=qnListas();
  sheet(`<div class="qn-sh">${c.img?`<div class="qn-sh-capa"><img id="qnBig" alt=""></div>`:""}
   <textarea id="qnT" class="in qn-sh-t" rows="1" aria-label="Título">${esc(c.t)}</textarea>
   <div class="qn-sh-row"><label class="qn-sh-l">Lista<select id="qnL" class="in">${L.map(l=>`<option value="${l.id}" ${l.id===c.lista?"selected":""}>${esc(l.nome)}</option>`).join("")}</select></label>
     <button class="btn ghost sm${c.ok?" on":""}" data-a="qnOk" data-id="${c.id}">${ic("check")} ${c.ok?"Concluído":"Marcar concluído"}</button></div>
   <div class="qn-sh-l">Cor<div class="qn-cores">${QN_CORES.map(x=>`<button class="qn-cb${(c.cor||"")===x?" on":""}" data-a="qnCor" data-id="${c.id}" data-v="${x}" style="${x?`background:${x}`:""}" aria-label="${x?"Cor":"Sem cor"}">${x?"":ic("x")}</button>`).join("")}</div></div>
   <label class="qn-sh-l">Descrição<textarea id="qnD" class="in" rows="7" placeholder="Escreva os detalhes, a oração, a afirmação…">${esc(c.desc||"")}</textarea></label>
   <div class="btns"><button class="btn full" data-a="qnSalva" data-id="${c.id}">Salvar</button>
   <button class="btn ghost full" data-a="qnFoto" data-id="${c.id}">${ic("image-plus")} ${c.img?"Trocar a foto":"Adicionar foto"}</button>
   <button class="btn danger ghost full" data-a="qnDel" data-id="${c.id}">${ic("trash-2")} Apagar cartão</button></div></div>`,
  async s=>{if(c.img){const u=await imgURL(c.img,"f");const b=s.querySelector("#qnBig");if(b&&u)b.src=u;}const t=s.querySelector("#qnT");const fit=()=>{t.style.height="auto";t.style.height=t.scrollHeight+"px";};fit();t.oninput=fit;});};
function qnSalvaSheet(id){const c=getD(id);if(!c)return null;const t=($("qnT")||{}).value,d=($("qnD")||{}).value,l=($("qnL")||{}).value;const n={...c};
  if(t!=null&&t.trim())n.t=t.trim();if(d!=null)n.desc=d;if(l&&l!==c.lista){n.lista=l;const C=qnCards(l);n.ord=(C.length?C[C.length-1].ord||0:0)+1;}save(n);return n;}
ACT.qnSalva=el=>{qnSalvaSheet(el.dataset.id);closeSheet();rr();};
ACT.qnOk=el=>{const n=qnSalvaSheet(el.dataset.id);if(!n)return;save({...n,ok:!n.ok});ACT.qnAbrir({dataset:{id:n.id}});rr();};
ACT.qnCor=el=>{const n=qnSalvaSheet(el.dataset.id);if(!n)return;save({...n,cor:el.dataset.v});ACT.qnAbrir({dataset:{id:n.id}});rr();};
ACT.qnDel=el=>{const c=getD(el.dataset.id);if(!c)return;confirmSheet("Apagar este cartão?","Não dá para desfazer.","Apagar",()=>{removeDoc(c.id);closeSheet();rr();});};
ACT.qnFoto=async el=>{const id=el.dataset.id;qnSalvaSheet(id);const fs=await pickFiles(false);const f=fs&&fs[0];if(!f)return;try{toast("image","Enviando foto…");
  const p=typeof rfPrep==="function"?await rfPrep(f):await processImage(f);const ref=typeof rfGuarda==="function"?await rfGuarda(p.full,p.thumb):await DB.be.imgs.put(p.full,p.thumb);
  const c=getD(id);if(c)save({...c,img:ref});ACT.qnAbrir({dataset:{id}});rr();}catch(e){console.error(e);toast("triangle-alert","Não consegui ler essa foto");}};

/* ---------- arrastar cartões ---------- */
let QN_ARR=false;
(()=>{let P=null,D=null;
  function comeca(e){const card=P.card;const r=card.getBoundingClientRect();const g=card.cloneNode(true);g.classList.add("qn-ghost");g.style.width=r.width+"px";g.style.left=r.left+"px";g.style.top=r.top+"px";
    document.documentElement.appendChild(g);card.classList.add("qn-orig");D={card,g,dx:e.clientX-r.left,dy:e.clientY-r.top,alvo:null};QN_ARR=true;document.body.classList.add("tp-arr");const b=$("qnBoard");if(b)b.classList.add("dragging");try{navigator.vibrate&&navigator.vibrate(12);}catch(x){}}
  function move(e){D.g.style.left=(e.clientX-D.dx)+"px";D.g.style.top=(e.clientY-D.dy)+"px";
    document.querySelectorAll(".qn-ovb,.qn-ova,.qn-ovl").forEach(x=>x.classList.remove("qn-ovb","qn-ova","qn-ovl"));
    const el=document.elementFromPoint(e.clientX,e.clientY);const card=el&&el.closest&&el.closest(".qn-card");const col=el&&el.closest&&el.closest(".qn-col[data-lista]");
    if(card&&card!==D.card){const r=card.getBoundingClientRect();const antes=e.clientY<r.top+r.height/2;card.classList.add(antes?"qn-ovb":"qn-ova");D.alvo={lista:card.closest("[data-lista]").dataset.lista,card:card.dataset.card,antes};}
    else if(col){col.classList.add("qn-ovl");D.alvo={lista:col.dataset.lista};}else D.alvo=null;
    const b=$("qnBoard");if(b){const br=b.getBoundingClientRect();if(e.clientX>br.right-60)b.scrollLeft+=14;else if(e.clientX<br.left+60)b.scrollLeft-=14;}
    if(e.clientY>innerHeight-70)scrollBy(0,12);else if(e.clientY<80)scrollBy(0,-12);}
  function solta(){const {card,g,alvo}=D;D=null;g.remove();card.classList.remove("qn-orig");document.body.classList.remove("tp-arr");const b=$("qnBoard");if(b)b.classList.remove("dragging");
    document.querySelectorAll(".qn-ovb,.qn-ova,.qn-ovl").forEach(x=>x.classList.remove("qn-ovb","qn-ova","qn-ovl"));setTimeout(()=>{QN_ARR=false;},350);
    if(!alvo)return;const c=getD(card.dataset.card);if(!c)return;const L=qnCards(alvo.lista).filter(x=>x.id!==c.id);let i=L.length;
    if(alvo.card){const j=L.findIndex(x=>x.id===alvo.card);if(j>=0)i=alvo.antes?j:j+1;}
    c.lista=alvo.lista;L.splice(i,0,c);const sl=b?b.scrollLeft:0;L.forEach((x,k)=>{if(x.ord!==k+1||x===c){x.ord=k+1;save(x);}});rr();setTimeout(()=>{const bb=$("qnBoard");if(bb)bb.scrollLeft=sl;},0);}
  document.addEventListener("pointerdown",e=>{if(e.button>0||D||VIEW.v!=="quadro")return;const card=e.target.closest&&e.target.closest(".qn-card");if(!card)return;
    P={card,x:e.clientX,y:e.clientY,id:e.pointerId,toque:e.pointerType!=="mouse",tm:null};if(P.toque)P.tm=setTimeout(()=>{if(P&&!D)comeca({clientX:P.x,clientY:P.y});},380);},{passive:true});
  document.addEventListener("pointermove",e=>{if(!P||e.pointerId!==P.id)return;if(!D){const d=Math.hypot(e.clientX-P.x,e.clientY-P.y);if(P.toque){if(d>8){clearTimeout(P.tm);P=null;}return;}if(d>6)comeca(e);return;}move(e);},{passive:true});
  document.addEventListener("touchmove",e=>{if(!D)return;e.preventDefault();const t=e.touches[0];if(t)move({clientX:t.clientX,clientY:t.clientY});},{passive:false});
  document.addEventListener("touchend",()=>{if(D){if(P&&P.tm)clearTimeout(P.tm);solta();P=null;}},{passive:true});
  document.addEventListener("pointerup",()=>{if(P&&P.tm)clearTimeout(P.tm);if(D)solta();P=null;},{passive:true});
  document.addEventListener("pointercancel",()=>{if(D&&P&&P.toque)return;if(P&&P.tm)clearTimeout(P.tm);if(D)solta();P=null;},{passive:true});
  document.addEventListener("click",e=>{if(QN_ARR&&e.target.closest&&e.target.closest(".qn-card")){e.stopPropagation();e.preventDefault();}},true);
  document.addEventListener("contextmenu",e=>{if(VIEW.v==="quadro"&&e.target.closest&&e.target.closest(".qn-card")&&(D||(P&&P.toque)))e.preventDefault();});})();

/* ---------- importar do Trello (Menu do quadro › Imprimir, exportar e compartilhar › Exportar como JSON) ---------- */
ACT.qnImport=()=>{sheet(`<h2>Trazer do Trello</h2><ol class="qn-ol"><li>No Trello, abra o quadro e clique em <b>⋯ (Menu)</b>.</li><li>Vá em <b>Imprimir, exportar e compartilhar</b> › <b>Exportar como JSON</b>.</li><li>Salve a página que abrir (Ctrl+S) como arquivo <b>.json</b>.</li><li>Escolha esse arquivo aqui embaixo.</li></ol>
  <p class="small faint">Vêm as listas, os cartões, as descrições, as listas de verificação e se o cartão está concluído. Fotos anexadas no Trello não vêm (ficam como link na descrição).</p>
  <div class="btns"><button class="btn full" data-a="qnImportArq">${ic("qn-upload")} Escolher o arquivo .json</button><button class="btn ghost full" data-a="close">Cancelar</button></div>`);};
ACT.qnImportArq=async()=>{const fs=await new Promise(res=>{const i=document.createElement("input");i.type="file";i.accept=".json,application/json";i.onchange=()=>res([...i.files]);i.click();});const f=fs[0];if(!f)return;
  try{const J=JSON.parse(await f.text());if(!J||!Array.isArray(J.lists)||!Array.isArray(J.cards))throw new Error("formato");
    const base=qnListas();let ord=base.length?base[base.length-1].ord||0:0;const mapa={};let nl=0,nc=0;
    J.lists.filter(l=>!l.closed).sort((a,b)=>(a.pos||0)-(b.pos||0)).forEach(l=>{const ex=base.find(x=>x.nome.trim().toLowerCase()===String(l.name).trim().toLowerCase());if(ex){mapa[l.id]=ex.id;return;}
      const id="ql"+nid();mapa[l.id]=id;save({id,c:"qlist",nome:String(l.name||"Lista"),ord:++ord});nl++;});
    const CL={};(J.checklists||[]).forEach(c=>{(CL[c.idCard]=CL[c.idCard]||[]).push(c);});
    const ja=new Set(all("qcard").map(c=>c.trello).filter(Boolean));
    J.cards.filter(c=>!c.closed&&mapa[c.idList]&&!ja.has(c.id)).sort((a,b)=>(a.pos||0)-(b.pos||0)).forEach(c=>{let desc=String(c.desc||"");
      (CL[c.id]||[]).forEach(k=>{desc+=(desc?"\n\n":"")+k.name+":\n"+(k.checkItems||[]).sort((a,b)=>(a.pos||0)-(b.pos||0)).map(it=>(it.state==="complete"?"[x] ":"[ ] ")+it.name).join("\n");});
      const an=(c.attachments||[]).filter(a=>a.url).map(a=>a.url);if(an.length)desc+=(desc?"\n\n":"")+"Anexos do Trello:\n"+an.join("\n");
      const lista=mapa[c.idList];const C=all("qcard").filter(x=>x.lista===lista);const cor={green:"#61BD4F",yellow:"#F2D600",orange:"#FF9F1A",red:"#EB5A46",purple:"#C377E0",blue:"#0079BF",sky:"#00C2E0"}[((c.labels||[])[0]||{}).color]||"";
      save({id:"qc"+nid(),c:"qcard",lista,t:String(c.name||"Cartão"),desc,ord:C.length+1,ok:!!c.dueComplete||!!(c.badges&&c.badges.dueComplete),cor,trello:c.id});nc++;});
    closeSheet();go({v:"quadro"});toast("check",`Trouxe ${nc} cartões`,nl?`e ${nl} listas novas`:"");}
  catch(e){console.error(e);toast("triangle-alert","Arquivo não reconhecido","Use o .json exportado do Trello.");}};

(function(){if(document.getElementById("qncss"))return;const st=document.createElement("style");st.id="qncss";st.textContent=`
.qn-app .board{user-select:none;-webkit-user-select:none}.qn-app input,.qn-app textarea{user-select:text}html[data-dkv="quadro"] .app,body:has(.qn-board) .app{max-width:none!important;padding-right:0!important}body:has(.qn-board) .qn-board{max-width:none!important;padding-right:24px!important;margin-right:0}
.qn-board{gap:14px!important;padding-bottom:22px!important;min-height:60vh}
.qn-col{flex:0 0 288px;scroll-snap-align:start;background:var(--sf2);border:1px solid var(--line);border-radius:18px;padding:10px;display:flex;flex-direction:column;max-height:calc(100vh - 170px)}
.qn-ch{display:flex;align-items:center;gap:6px;padding:4px 4px 10px}
.qn-nm{flex:1;min-width:0;text-align:left;border:0;background:none;color:var(--ink);font:650 .95rem/1.2 var(--disp);letter-spacing:-.015em;cursor:pointer;padding:4px 2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.qn-ct{font:600 .78rem var(--body);color:var(--faint)}.qn-mn{width:30px;height:30px;border:0;background:transparent;color:var(--faint);border-radius:8px;display:grid;place-items:center;cursor:pointer}.qn-mn:hover{background:rgba(255,255,255,.07)}.qn-mn .i{width:16px;height:16px}
.qn-cards{display:flex;flex-direction:column;gap:8px;overflow-y:auto;min-height:12px;padding:2px;scrollbar-width:thin}
.qn-card{position:relative;background:var(--sf);color:var(--ink);border:1px solid var(--line);border-radius:12px;padding:10px 12px;cursor:pointer;box-shadow:0 1px 0 rgba(0,0,0,.25);transition:border-color .12s,transform .12s;touch-action:pan-x pan-y;-webkit-touch-callout:none;user-select:none}
.qn-card:hover{border-color:rgba(255,255,255,.2)}.qn-card:focus-visible{outline:2px solid var(--brand);outline-offset:2px}
.qn-capa{margin:-10px -12px 10px;border-radius:12px 12px 0 0;overflow:hidden;max-height:260px}.qn-capa img{width:100%;display:block;object-fit:cover}
.qn-cor{display:block;width:40px;height:6px;border-radius:9px;margin-bottom:8px}
.qn-tt{display:flex;gap:8px;align-items:flex-start;font:500 .92rem/1.4 var(--body);color:var(--ink);white-space:pre-wrap;overflow-wrap:anywhere}
.qn-okb{flex:none;width:18px;height:18px;border-radius:50%;background:#4BCE97;color:#0B0D12;display:grid;place-items:center;margin-top:1px}.qn-okb .i{width:12px;height:12px}
.qn-card.ok .qn-tt>span:last-child{color:var(--soft)}
.qn-ic{margin-top:8px;color:var(--faint)}.qn-ic .i{width:15px;height:15px}
.qn-add{padding-top:8px}.qn-ni,#qnNovaL{width:100%;height:40px;border-radius:10px;border:1px dashed rgba(255,255,255,.14);background:transparent;color:var(--ink);padding:0 12px;font:500 .9rem var(--body)}
.qn-ni:focus,#qnNovaL:focus{border-style:solid;border-color:var(--brand);outline:none;background:rgba(255,255,255,.04)}
.qn-nova{background:transparent;border:0;padding:0}.qn-dica{color:var(--faint);font-size:.8rem;margin:6px 2px}
.qn-vz{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:30px 16px;color:var(--soft)}.qn-vz .i{width:44px;height:44px;color:var(--faint)}.qn-vz b{color:var(--ink);font-size:1.1rem}
.qn-ghost{position:fixed!important;z-index:9999;pointer-events:none;transform:rotate(3deg);box-shadow:0 18px 40px rgba(0,0,0,.5)!important;opacity:.97}
.qn-orig{opacity:.3}.qn-ovb{box-shadow:inset 0 3px 0 var(--brand)!important}.qn-ova{box-shadow:inset 0 -3px 0 var(--brand)!important}.qn-ovl{outline:2px dashed var(--brand);outline-offset:2px}
.qn-sh{display:flex;flex-direction:column;gap:12px}.qn-sh-capa{border-radius:14px;overflow:hidden;background:#000;display:grid;place-items:center}.qn-sh-capa img{max-width:100%;max-height:46vh;display:block}
.qn-sh-t{font:650 1.15rem/1.3 var(--disp)!important;resize:none;overflow:hidden}
.qn-sh-row{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap}.qn-sh-row .btn.on{background:#4BCE97;color:#0B0D12;border-color:transparent}
.qn-sh-l{display:flex;flex-direction:column;gap:6px;font:600 .8rem var(--body);color:var(--faint);flex:1;min-width:160px}.qn-sh-l .in{color:var(--ink);font:500 .95rem/1.45 var(--body);border-radius:12px}.qn-sh-l select.in{height:44px;padding:0 12px}
.qn-cores{display:flex;gap:6px;flex-wrap:wrap}.qn-cb{width:36px;height:26px;border-radius:8px;border:2px solid transparent;cursor:pointer;background:rgba(255,255,255,.08);color:var(--faint);display:grid;place-items:center}.qn-cb.on{border-color:var(--ink)}.qn-cb .i{width:14px;height:14px}
.qn-ol{padding-left:20px;line-height:1.6;margin:6px 0 10px}
@media (max-width:700px){.qn-col{flex-basis:84vw;max-height:none}}`;document.head.appendChild(st);})();
