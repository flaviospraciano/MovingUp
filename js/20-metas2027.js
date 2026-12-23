"use strict";
/* ======================================================================
   2027 · metas por categoria, em formato de jogo, e Mapa dos Sonhos.
   Substitui "12 semanas" e "Contratos de compromisso".
   Metas: c:"ano" com ano 2027 (reaproveita a atualização automática de 41-conexoes)
     + {cat, com:[{d,t}], img}
   Categorias: documento único "cat2027" {list:[{id,e,n,cor}]}
   ====================================================================== */
const M27_ANO=2027,M27_XP=100,M27_NIVEL=500;
const M27_CORES=["#6D28D9","#E11D48","#0369A1","#B45309","#047857","#BE185D","#4338CA","#C2410C"];
MODS.ciclo={n:"2027",ic:"rocket",c1:"#6D28D9",c2:"#FF3D7F",g:3,v:{v:"ciclo"}};

/* nomes antigos ainda citados por outros módulos: ficam neutros (os dados antigos não são apagados) */
const cicAberto=()=>null,cicSem=()=>0,cicFim=c=>c.ini,cicSemIni=c=>c.ini,cicNota=()=>null,tatFeitas=()=>0,cmpVencidos=()=>[],cmpPendentes=()=>[];

const m27Cats=()=>(single("cat2027",{list:[]}).list||[]);
function m27SalvarCats(L){const d=single("cat2027",{list:[]});d.list=L;save(d);}
const m27Metas=()=>all("ano").filter(m=>+m.ano===M27_ANO).sort((a,b)=>(!!a.feito-!!b.feito)||(a.o||a.u||0)-(b.o||b.u||0));
const m27Pct=m=>m.feito?100:(+m.alvo>0?clamp(Math.round((+m.atual||0)/+m.alvo*100),0,99):0);
const m27Media=L=>L.length?Math.round(sum(L.map(m27Pct))/L.length):0;
const m27N=v=>(+v||0).toLocaleString("pt-BR");
const M27_FONTES=[["manual","Eu marco"],["gym","Academia (automático)"],["run_km","Corrida em km (automático)"],["run_n","Corridas (automático)"],["cap","Treinos de capoeira (automático)"],["treinos","Todos os treinos (automático)"],["livros","Livros lidos (automático)"],["ed","Editais aprovados (automático)"]];
function m27Fonte(t){if(/v[ií]deo|palestra|curso/i.test(t)||!/^\s*\d/.test(t))return"manual";const f=metaAdivinha({t});return M27_FONTES.some(x=>x[0]===f)&&f!=="ed"?f:"manual";}

/* ---------- tela ---------- */
function m27Card(m){const p=m27Pct(m),auto=m.fsrc,num=+m.alvo>0,nc=(m.com||[]).length;
  return `<div class="m27q ${m.feito?"ok":""}">
  <button class="m27ck" data-a="m27Feito" data-id="${m.id}" aria-pressed="${!!m.feito}" aria-label="Concluir: ${esc(m.t)}">${ic("check")}</button>
  <button class="m27b" data-a="m27Editar" data-id="${m.id}"><b>${esc(m.t)}</b>
   ${num?`<span class="bar"><i style="width:${p}%"></i></span><small>${m27N(m.atual)} de ${m27N(m.alvo)} ${esc(m.un||"")}${auto?" · automático":""}</small>`:""}
   ${m.prazo?`<small>até ${fdate(m.prazo)}</small>`:""}${nc?`<small>💬 ${nc}: ${esc(m.com[nc-1].t.slice(0,60))}</small>`:""}</button>
  ${num&&+m.alvo<=1000&&!auto&&!m.feito?`<button class="m27mais" data-a="m27Mais" data-id="${m.id}" aria-label="Somar 1">+1</button>`:""}</div>`;}
function m27Quadro(L){const cats=m27Cats(),filtro=VIEW.cat||"";
  const sem=L.filter(m=>!cats.some(c=>c.id===m.cat));
  const todas=cats.concat(sem.length?[{id:"",e:"📌",n:"Sem categoria",cor:"#6F6C88",fixa:1}]:[]);
  let h=`<div class="m27chips"><button data-a="m27Filtro" data-v="" aria-pressed="${!filtro}">Todas</button>${cats.map(c=>`<button data-a="m27Filtro" data-v="${c.id}" aria-pressed="${filtro===c.id}">${esc(c.e)} ${esc(c.n)}</button>`).join("")}<button data-a="m27Cat">${ic("plus")} Categoria</button></div><div class="m27grid">`;
  h+=todas.filter(c=>!filtro||c.id===filtro).map(c=>{const G=c.fixa?sem:L.filter(m=>m.cat===c.id);
    return `<section class="card m27col" style="--c1:${c.cor}"><header><span class="m27e">${esc(c.e)}</span><div class="grow"><b>${esc(c.n)}</b><small>${G.filter(m=>m.feito).length}/${G.length} missões · ${m27Media(G)}%</small></div>
    ${c.fixa?"":`<button class="ib" data-a="m27Cat" data-id="${c.id}" aria-label="Editar categoria">${ic("pencil")}</button>`}</header><div class="bar"><i style="width:${m27Media(G)}%"></i></div>
    ${G.map(m27Card).join("")}<button class="lk" data-a="m27Nova" data-cat="${c.id}">${ic("plus")} Meta</button></section>`;}).join("");
  return h+`</div>`;}
function m27Mapa(L){const cats=m27Cats();
  const itens=L.filter(m=>m.img||(m.com||[]).length||m.sonho);
  return `<p class="small muted">Os sonhos que você quer ver. Abra uma meta e adicione foto, comentário ou marque “No mapa dos sonhos”.</p><div class="m27mapa">${itens.map(m=>{const c=cats.find(x=>x.id===m.cat)||{e:"✨",cor:"#6D28D9"};const u=(m.com||[]).slice(-1)[0];
    return `<button class="m27sonho ${m.feito?"ok":""}" style="--c1:${c.cor}" data-a="m27Editar" data-id="${m.id}">${m.img?imgTag(m.img,"full","",m.t):`<span class="m27bg">${esc(c.e)}</span>`}
    <span class="m27leg"><b>${m.feito?"🏆 ":""}${esc(m.t)}</b>${u?`<small>${esc(u.t.slice(0,90))}</small>`:""}<span class="bar"><i style="width:${m27Pct(m)}%"></i></span></span></button>`;}).join("")}
    <button class="m27sonho m27add" data-a="m27Nova" data-sonho="1">${ic("plus")}<b>Novo sonho</b></button></div>`;}
VIEWS.ciclo=()=>{const L=m27Metas(),ab=VIEW.ct||"metas",feitas=L.filter(m=>m.feito).length,xp=feitas*M27_XP,niv=Math.floor(xp/M27_NIVEL)+1;
  let h=topbar("2027","ciclo")+`<div class="hero row"><div class="ring" style="--p:${m27Media(L)}"><b>${m27Media(L)}%</b></div><div class="grow"><h2>Nível ${niv}</h2><div class="small muted">${xp} XP · faltam ${niv*M27_NIVEL-xp} para o próximo<br>${feitas} de ${L.length} missões concluídas</div></div></div>
  <div class="tabs"><button data-a="m27Aba" data-v="metas" aria-pressed="${ab==="metas"}">Missões</button><button data-a="m27Aba" data-v="mapa" aria-pressed="${ab==="mapa"}">Mapa dos sonhos</button></div>`;
  if(!L.length&&!m27Cats().length)h+=empty("ciclo","Monte o seu 2027","Cole sua lista de metas para criar tudo de uma vez, ou comece por uma categoria.",`<button class="btn" data-a="m27Importar">Colar minha lista</button> <button class="btn ghost" data-a="m27Cat">Criar categoria</button>`);
  else h+=ab==="mapa"?m27Mapa(L):m27Quadro(L)+`<button class="lk" data-a="m27Importar">Colar mais metas</button>`;
  return `<div class="app m27">${h}</div>${fab("m27Nova","Nova meta")}`;};
ACT.m27Aba=el=>{VIEW.ct=el.dataset.v;rr();};
ACT.m27Filtro=el=>{VIEW.cat=el.dataset.v;rr();};

/* ---------- marcar ---------- */
function m27Festa(m){const n=m27Metas().filter(x=>x.feito).length*M27_XP;toast("trophy",n%M27_NIVEL<M27_XP?"Subiu de nível! 🎉":"Missão concluída! +"+M27_XP+" XP",m.t);if(navigator.vibrate)navigator.vibrate(60);}
ACT.m27Feito=el=>{const m=getD(el.dataset.id);if(!m)return;
  if(m.fsrc)return toast("zap","Meta automática","Ela se conclui sozinha com os seus registros.");
  m.feito=!m.feito;if(m.feito&&+m.alvo>0){m.antes=+m.atual||0;m.atual=+m.alvo;}else if(!m.feito&&+m.alvo>0)m.atual=m.antes||0;
  save(m);rr();if(m.feito)m27Festa(m);};
ACT.m27Mais=el=>{const m=getD(el.dataset.id);if(!m)return;m.atual=(+m.atual||0)+1;const fim=m.atual>=+m.alvo;if(fim){m.feito=true;m.antes=m.atual-1;}save(m);rr();if(fim)m27Festa(m);};

/* ---------- meta: criar, editar, comentar ---------- */
let M27_FOTO=null;
ACT.m27Nova=el=>m27Form(null,el.dataset.cat||VIEW.cat||"",!!el.dataset.sonho);
ACT.m27Editar=el=>m27Form(getD(el.dataset.id));
function m27Form(m,cat,sonho){M27_FOTO=null;const cats=m27Cats(),v=m||{cat,sonho,fonte:"manual"};
  sheet(`<h2>${m?"Meta":"Nova meta"}</h2>
  <label class="fld"><span>Meta</span><input id="gT" value="${esc(v.t||"")}" placeholder="Ex.: 250 treinos na academia" autofocus></label>
  <label class="fld"><span>Categoria</span><select id="gC"><option value="">Sem categoria</option>${cats.map(c=>`<option value="${c.id}" ${v.cat===c.id?"selected":""}>${esc(c.e)} ${esc(c.n)}</option>`).join("")}</select></label>
  <label class="fld"><span>Como marcar</span><select id="gF">${M27_FONTES.map(f=>`<option value="${f[0]}" ${(v.fonte||"manual")===f[0]?"selected":""}>${f[1]}</option>`).join("")}</select></label>
  <div class="tri"><label class="fld"><span>Alvo (número)</span><input id="gA" inputmode="decimal" value="${v.alvo||""}"></label><label class="fld"><span>Atual</span><input id="gN" inputmode="decimal" value="${v.atual||""}" ${v.fsrc?"disabled":""}></label><label class="fld"><span>Prazo</span><input id="gP" type="date" value="${esc(v.prazo||"")}"></label></div>
  <label class="fld"><span><input type="checkbox" id="gS" ${v.sonho?"checked":""}> No mapa dos sonhos</span></label>
  ${v.img?imgTag(v.img,"t","m27prev"):""}<button class="btn ghost full" id="gI">${ic("camera")} ${v.img?"Trocar foto":"Foto do sonho"}</button>
  ${(v.com||[]).length?`<div class="fld"><span>Comentários</span>${v.com.map((c,i)=>`<div class="mit"><span class="grow">${esc(c.t)}<small class="tiny faint" style="display:block">${fdate(c.d)}</small></span><button class="ib" data-i="${i}" aria-label="Apagar comentário">${ic("trash-2")}</button></div>`).join("")}</div>`:""}
  <label class="fld"><span>Novo comentário / o que está acontecendo</span><textarea id="gM"></textarea></label>
  <div class="btns"><button class="btn full" id="gS2">Salvar</button>${m?`<button class="btn danger full" id="gX">Apagar meta</button>`:""}</div>`,s=>{
  s.querySelector("#gT").addEventListener("change",e=>{if(m)return;const f=m27Fonte(e.target.value),n=/\d+/.exec(e.target.value);s.querySelector("#gF").value=f;if(n&&!s.querySelector("#gA").value)s.querySelector("#gA").value=n[0];});
  s.querySelector("#gI").onclick=async()=>{const F=await pickFiles(false);if(!F.length)return;try{M27_FOTO=await processImage(F[0]);s.querySelector("#gI").textContent="Foto escolhida ✓";}catch(e){toast("triangle-alert","Não consegui abrir a foto","");}};
  s.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{m.com.splice(+b.dataset.i,1);save(m);closeSheet();rr();m27Form(m);});
  s.querySelector("#gS2").onclick=async e=>{const t=s.querySelector("#gT").value.trim();if(!t)return toast("triangle-alert","Escreva a meta","");e.currentTarget.disabled=true;
    const d=m||{id:"ano_"+nid(),c:"ano",o:Date.now(),ano:M27_ANO,feito:false,com:[]},fonte=s.querySelector("#gF").value;
    if(d.fsrc&&fonte!==d.fonte){d.fsrc="";d.fbase=0;d.feito=false;}
    Object.assign(d,{t,cat:s.querySelector("#gC").value,fonte,alvo:num(s.querySelector("#gA").value)||"",prazo:s.querySelector("#gP").value,sonho:s.querySelector("#gS").checked});
    if(!d.fsrc)d.atual=num(s.querySelector("#gN").value);
    if(fonte!=="manual"&&!d.un)d.un=(META_FONTES.find(f=>f[0]===fonte)||[])[2]||"";
    const c=s.querySelector("#gM").value.trim();if(c)(d.com=d.com||[]).push({d:TODAY(),t:c});
    if(M27_FOTO){try{const old=d.img;d.img=await storeImage(M27_FOTO);if(old)DB.be.imgs.del(old);}catch(x){toast("triangle-alert","A foto não foi salva","");}}
    if(fonte==="manual"&&+d.alvo>0&&d.atual>=+d.alvo)d.feito=true;
    save(d);metasSync(true);closeSheet();rr();};
  const x=s.querySelector("#gX");if(x)x.onclick=()=>confirmSheet("Apagar esta meta?",m.t,"Apagar",()=>{removeDoc(m.id);rr();});});}

/* ---------- categorias ---------- */
ACT.m27Cat=el=>{const L=m27Cats(),c=L.find(x=>x.id===el.dataset.id);
  sheet(`<h2>${c?"Editar categoria":"Nova categoria"}</h2><div class="tri"><label class="fld"><span>Emoji</span><input id="kE" value="${esc(c?c.e:"⭐")}" maxlength="4"></label><label class="fld" style="grid-column:span 2"><span>Nome</span><input id="kN" value="${esc(c?c.n:"")}" autofocus></label></div>
  <label class="fld"><span>Cor</span><input id="kC" type="color" value="${esc(c?c.cor:M27_CORES[L.length%M27_CORES.length])}"></label>
  <div class="btns"><button class="btn full" id="kS">Salvar</button>${c?`<button class="btn danger full" id="kX">Excluir categoria</button>`:""}</div>`,s=>{
  s.querySelector("#kS").onclick=()=>{const n=s.querySelector("#kN").value.trim();if(!n)return toast("triangle-alert","Dê um nome","");
    const d={id:c?c.id:nid(),e:s.querySelector("#kE").value.trim()||"⭐",n,cor:s.querySelector("#kC").value};m27SalvarCats(c?L.map(x=>x.id===c.id?d:x):L.concat(d));closeSheet();rr();};
  const x=s.querySelector("#kX");if(x)x.onclick=()=>confirmSheet("Excluir a categoria?","As metas dela não são apagadas: vão para “Sem categoria”.","Excluir",()=>{m27SalvarCats(L.filter(z=>z.id!==c.id));VIEW.cat="";rr();});});};

/* ---------- colar lista (nada pessoal fica no código publicado) ---------- */
ACT.m27Importar=()=>sheet(`<h2>Colar minha lista</h2><p class="muted small">Cada linha sem caixinha vira categoria. Cada linha com “- [ ]” vira meta.</p><label class="fld"><span>Lista</span><textarea id="iT" style="min-height:220px" placeholder="🥋 Capoeira&#10;- [ ] Nova graduação"></textarea></label><div class="btns"><button class="btn full" id="iS">Criar</button></div>`,s=>{
  s.querySelector("#iS").onclick=()=>{const L=m27Cats().slice(),tem=new Set(m27Metas().map(m=>normTxt(m.t)));let cat="",pend=null,n=0;
    s.querySelector("#iT").value.split("\n").map(x=>x.trim()).filter(Boolean).forEach(l=>{const g=/^[-*•]\s*(\[[ xX]?\]\s*)?(.+)$/.exec(l);
      if(!g){const p=/^([^\p{L}\p{N}\s]+)?\s*(.+)$/u.exec(l);pend={e:(p[1]||"⭐").slice(0,4),n:p[2].replace(/:$/,"")};return;}
      if(pend){let c=L.find(x=>normTxt(x.n)===normTxt(pend.n));if(!c){c={id:nid(),...pend,cor:M27_CORES[L.length%M27_CORES.length]};L.push(c);}cat=c.id;pend=null;}
      const t=g[2].trim();if(tem.has(normTxt(t)))return;tem.add(normTxt(t));
      const q=/^(R\$\s*)?([\d.]+)\s*(mil)?\b/.exec(t),alvo=q?num(q[2].replace(/\./g,""))*(q[3]?1000:1):"",fonte=m27Fonte(t);
      save({id:"ano_"+nid()+n,c:"ano",o:Date.now()+n,ano:M27_ANO,cat,t,feito:!!g[1]&&/x/i.test(g[1]),alvo,atual:0,un:q&&q[1]?"R$":(META_FONTES.find(f=>f[0]===fonte)||[])[2]||"",fonte,com:[]});n++;});
    m27SalvarCats(L);metasSync(false);closeSheet();rr();toast("sparkles",n+" metas criadas","");};});

/* ---------- Início ---------- */
function secCiclo(){const L=m27Metas(),p=m27Media(L);
  return `<div class="sec"><h2>${ic("rocket")} 2027</h2></div><button class="card ctac" ${mstyle("ciclo")} data-a="go" data-v="${gv({v:"ciclo"})}"><b>${L.length?L.filter(m=>m.feito).length+" de "+L.length+" missões · "+p+"%":"Monte as suas metas de 2027"}</b><span class="bar"><i style="width:${p}%"></i></span></button>`;}
