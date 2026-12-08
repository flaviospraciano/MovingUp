"use strict";
/* ======================================================================
   SENHAS v6.2 — o cofre como ferramenta de trabalho
   1. "Abrir e entrar": copia o e-mail (ou CPF), abre o site e deixa uma barra
      fixa "Copiar a senha" esperando você voltar. Login em 2 toques.
   2. Filtros rápidos por cidade e por tipo de conta, mais pessoas fixadas (★)
      no topo e índice A–Z quando a lista cresce.
   3. "Copiar ficha": a conta inteira (ou todas as contas da pessoa) em texto
      organizado, pronto para colar num formulário ou numa mensagem.
   4. "Juntar com…": une duas pessoas que estão separadas por grafia diferente.
   5. Desfazer: apagou uma conta ou pessoa sem querer? 8 s para desfazer.
   6. Cópia de segurança: baixa o cofre cifrado num arquivo e restaura depois.
   ====================================================================== */
Object.assign(ICONS,{
  "log-in":'<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" x2="3" y1="12" y2="12"/>',
  "star":'<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  "merge":'<path d="m8 6 4-4 4 4"/><path d="M12 2v10.3a4 4 0 0 1-1.172 2.872L4 22"/><path d="m20 22-5-5"/>',
  "download":'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  "upload":'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
  "undo-2":'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"/>',
  "file-text":'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>'
});
CF.f80=ls43.get("mu_cf_f80",{c:"",t:"",fix:0});if(CF.f80.c&&CF.f80.t)CF.f80.c="";CF.pin80=ls43.get("mu_cf_pin",{});
const cf80Url=u=>/^https?:/.test(u)?u:"https://"+u;

/* ---------- barra de ação (com botão) ---------- */
function cf80Bar(o){let b=$("cf80bar");if(b)b.remove();clearTimeout(CF.bt80);
  b=document.createElement("div");b.id="cf80bar";b.className="cf80bar";b.setAttribute("role","status");
  b.innerHTML=`<span class="cf80bi">${ic(o.icon)}</span><div class="grow"><b>${esc(o.t)}</b>${o.s?`<span>${esc(o.s)}</span>`:""}</div>${o.btn?`<button class="cf80bb">${o.btnIc?ic(o.btnIc):""}${esc(o.btn)}</button>`:""}<button class="cf80bx" aria-label="Fechar">${ic("x")}</button>`;
  document.body.appendChild(b);requestAnimationFrame(()=>b.classList.add("on"));
  const fecha=()=>{b.classList.remove("on");setTimeout(()=>b.remove(),250);};
  if(o.btn)b.querySelector(".cf80bb").onclick=async()=>{fecha();await o.fn();};
  b.querySelector(".cf80bx").onclick=fecha;if(o.ms)CF.bt80=setTimeout(fecha,o.ms);return b;}

/* ---------- 1. abrir e entrar ---------- */
ACT.cf80Entrar=async el=>{const x=CF.d&&CF.d.itens.find(i=>i.id===el.dataset.id);if(!x||!x.url)return;
  const prim=x.login||x.doc,nomeP=x.login?(/@/.test(x.login)?"E-mail":"Login"):cfDocTipo(x.doc);
  if(prim)await cfCopiar(x.login?x.login:cf77FmtDoc(x.doc));x.ultT=Date.now();
  window.open(cf80Url(x.url),"_blank","noopener");
  if(!x.senha)return toast("log-in",prim?nomeP+" copiado":"Site aberto","");
  cf80Bar({icon:"log-in",t:(prim?`1/2 · ${nomeP} copiado. `:"")+"Cole no site e volte aqui",s:`${cf79Pess(x)} · ${x.nome}`,btn:"Copiar senha",btnIc:"key-round",ms:10*60000,
    fn:async()=>{await cfCopiar(x.senha);x.usos=(x.usos||0)+1;x.ultT=Date.now();toast("key-round","2/2 · Senha copiada","Cole no site. Ela sai da área de transferência em 45 s.");clearTimeout(CF.gt);CF.gt=setTimeout(()=>cfGravar(),1500);}});};
const cf80BtEntrar=x=>x.url?`<button class="cf80ent" data-a="cf80Entrar" data-id="${x.id}">${ic("log-in")}<span>Abrir site${x.login||x.doc?` e copiar ${x.login?(/@/.test(x.login)?"e-mail":"login"):cfDocTipo(x.doc)}`:""}</span><small>${esc(cf45Dom(x.url))}</small></button>`:"";

/* contas na ficha da pessoa: botão de entrar + copiar ficha da conta */
const _conta80=cf78Conta;cf78Conta=function(x){let h=_conta80(x);
  h=h.replace(`<button class="ib" data-a="cfEditar" data-id="${x.id}" aria-label="Editar">`,`<button class="ib" data-a="cf80CopConta" data-id="${x.id}" aria-label="Copiar a ficha desta conta" title="Copiar ficha">${ic("file-text")}</button><button class="ib" data-a="cfEditar" data-id="${x.id}" aria-label="Editar">`);
  return h.slice(0,-6)+cf80BtEntrar(x)+"</div>";};
/* resultados da busca */
const _lin80=cf79Linha;cf79Linha=function(x,i){const h=_lin80(x,i);return x.url?h.slice(0,-6)+cf80BtEntrar(x)+"</div>":h;};

/* ---------- 3. copiar ficha ---------- */
function cf80Txt(x,semDono){const L=[`▸ ${x.nome}${x.grupo?" ("+x.grupo+")":""}`];
  if(!semDono&&x.dono)L.push("Nome: "+x.dono);if(x.doc&&!semDono)L.push((cf78Dig(x.doc).length>11?"CNPJ: ":"CPF: ")+cf77FmtDoc(x.doc));
  if(x.login)L.push((/@/.test(x.login)?"E-mail: ":"Login: ")+x.login);if(x.senha)L.push("Senha: "+x.senha);if(x.admin)L.push("Senha de admin: "+x.admin);if(x.url)L.push("Site: "+x.url);if(x.nota)L.push("Obs.: "+x.nota);return L.join("\n");}
ACT.cf80CopConta=async el=>{const x=CF.d&&CF.d.itens.find(i=>i.id===el.dataset.id);if(!x)return;await cfCopiar(cf80Txt(x));x.ultT=Date.now();toast("file-text","Ficha da conta copiada","Inclui a senha · sai da área de transferência em 45 s");};
ACT.cf80CopPessoa=async el=>{const p=cf78Achar(el.dataset.v);if(!p)return;
  const t=[`${p.nome}`+(p.doc?`\n${cf78Dig(p.doc).length>11?"CNPJ":"CPF"}: ${p.doc}`:""),...p.itens.sort(cf45Ord).map(x=>cf80Txt(x,true))].join("\n\n");
  await cfCopiar(t);toast("file-text",`Ficha de ${p.nome} copiada`,`${p.itens.length} ${p.itens.length===1?"conta":"contas"}, com senhas · some em 45 s`);};

/* ---------- 2. filtros, fixadas e A–Z ---------- */
const cf80Fix=k=>!!CF.pin80[k];
function cf80Chips(P){const F=CF.f80,cid=new Map(),cat=new Map();
  P.forEach(p=>{new Set(p.itens.map(x=>x.grupo).filter(Boolean)).forEach(g=>cid.set(g,(cid.get(g)||0)+1));new Set(p.itens.map(x=>x.cat||"outros")).forEach(c=>cat.set(c,(cat.get(c)||0)+1));});
  const nFix=P.filter(p=>cf80Fix(p.k)).length,ativo=F.c||F.t||F.fix;
  let h=`<div class="cf80fil"><div class="cf80row">`;
  h+=`<button class="cf80ch" data-a="cf80F" data-k="all" aria-pressed="${!ativo}">Todas</button>`;
  if(nFix)h+=`<button class="cf80ch" data-a="cf80F" data-k="fix" aria-pressed="${!!F.fix}">${ic("star")} Fixadas <b>${nFix}</b></button>`;
  CF_CATS.filter(c=>cat.has(c[0])).forEach(c=>{h+=`<button class="cf80ch" style="--cc:${c[3]}" data-a="cf80F" data-k="t" data-v="${c[0]}" aria-pressed="${F.t===c[0]}">${ic(c[2])} ${esc(c[1])} <b>${cat.get(c[0])}</b></button>`;});
  h+=`</div>`;
  if(cid.size)h+=`<div class="cf80row">${[...cid.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"pt-BR")).map(([g,n])=>`<button class="cf80ch cid" data-a="cf80F" data-k="c" data-v="${esc(g)}" aria-pressed="${F.c===g}">${ic("map-pin")} ${esc(g)} <b>${n}</b></button>`).join("")}</div>`;
  h+=`</div>`;
  if(P.length>10&&!CF.q){const ls=[...new Set(P.map(p=>cf80Letra(p.nome)))].sort();h+=`<div class="cf80az" aria-label="Ir para a letra">${ls.map(l=>`<button data-a="cf80Az" data-v="${l}">${l}</button>`).join("")}</div>`;}
  return h;}
const cf80Letra=n=>{const c=normTxt(n||"#").charAt(0).toUpperCase();return /[A-Z]/.test(c)?c:"#";};
function cf80Lista(L){const F=CF.f80;
  if(F.fix)L=L.filter(p=>cf80Fix(p.k));
  if(F.t)L=L.filter(p=>p.itens.some(x=>(x.cat||"outros")===F.t));
  if(F.c)L=L.filter(p=>p.itens.some(x=>x.grupo===F.c));
  return L.slice().sort((a,b)=>(cf80Fix(b.k)?1:0)-(cf80Fix(a.k)?1:0));}
ACT.cf80F=el=>{const k=el.dataset.k,v=el.dataset.v||"",F=CF.f80;
  /* um filtro por vez: tocar em outro troca o filtro (antes somava tipo + cidade e a lista ficava vazia) */
  const igual=(k==="fix"&&F.fix)||(k==="t"&&F.t===v)||(k==="c"&&F.c===v);F.c="";F.t="";F.fix=0;
  if(!igual&&k!=="all"){if(k==="fix")F.fix=1;else if(k==="t")F.t=v;else if(k==="c")F.c=v;}
  ls43.set("mu_cf_f80",F);rr();};
ACT.cf80Az=el=>{const t=document.querySelector(`.cf80w[data-l="${el.dataset.v}"]`);if(t)t.scrollIntoView({behavior:"smooth",block:"start"});};
const _cart80=cf78Cartao;cf78Cartao=function(p){let h=_cart80(p);if(cf80Fix(p.k))h=h.replace(`<b>${esc(p.nome)}</b>`,`<b><span class="cf80star">★</span> ${esc(p.nome)}</b>`);
  return `<div class="cf80w" data-l="${cf80Letra(p.nome)}">${h}</div>`;};

/* ---------- botões da ficha ---------- */
function cf80FichaBts(p){const f=cf80Fix(p.k);
  return `<button class="btn ghost" data-a="cf80Pin" data-v="${esc(p.k)}" aria-pressed="${f}">${ic("star")} ${f?"Fixada":"Fixar no topo"}</button><button class="btn ghost" data-a="cf80CopPessoa" data-v="${esc(p.k)}">${ic("file-text")} Copiar ficha</button><button class="btn ghost" data-a="cf80Junta" data-v="${esc(p.k)}">${ic("merge")} Juntar com…</button>`;}
ACT.cf80Pin=el=>{const k=el.dataset.v;if(CF.pin80[k])delete CF.pin80[k];else CF.pin80[k]=1;ls43.set("mu_cf_pin",CF.pin80);rr();toast("star",CF.pin80[k]?"Fixada no topo":"Desafixada","");};

/* ---------- 4. juntar pessoas ---------- */
ACT.cf80Junta=el=>{const p=cf78Achar(el.dataset.v);if(!p)return;const O=cf78Pessoas(CF.d.itens).filter(o=>o.k!==p.k);
  sheet(`<h2>${ic("merge")} Juntar ${esc(p.nome)} com…</h2><p class="small muted">Os ${p.itens.length} cadastros de <b>${esc(p.nome)}</b> passam para a pessoa escolhida (nome e CPF/CNPJ).</p>
   <div class="cfbusca" style="margin:10px 0"><input id="j80q" placeholder="Buscar pessoa" autocomplete="off" aria-label="Buscar pessoa"></div>
   <div class="cf80jl" id="j80l">${O.map(o=>`<button class="cf80jo" data-k="${esc(o.k)}" data-n="${esc(normTxt(o.nome+" "+o.doc))}"><span class="cf78av" style="--pc:${cfCor(o.nome)};width:38px;height:38px;border-radius:12px;font-size:.9rem">${esc(cfIni(o.nome))}</span><span class="grow"><b>${esc(o.nome)}</b><span class="tiny muted">${o.doc?cfDocTipo(o.doc)+" "+esc(o.doc):"sem CPF/CNPJ"} · ${o.itens.length} cad.</span></span>${ic("chevron-right")}</button>`).join("")||`<div class="note">Não há outra pessoa no cofre.</div>`}</div>`,s=>{
   s.querySelector("#j80q").oninput=e=>{const q=normTxt(e.target.value);s.querySelectorAll(".cf80jo").forEach(b=>{b.style.display=!q||b.dataset.n.includes(q)?"":"none";});};
   s.querySelectorAll(".cf80jo").forEach(b=>b.onclick=()=>{const t=O.find(o=>o.k===b.dataset.k);if(!t)return;
     confirmSheet(`Juntar ${p.nome} em ${t.nome}?`,`Os ${p.itens.length} cadastros passam a ser de ${t.nome}${t.doc?" ("+cfDocTipo(t.doc)+" "+t.doc+")":""}.`,"Juntar",async()=>{
       p.itens.forEach(x=>{x.dono=t.nome==="Minhas contas"?"":t.nome;x.doc=t.doc;});if(CF.pin80[p.k]){CF.pin80[t.k]=1;delete CF.pin80[p.k];ls43.set("mu_cf_pin",CF.pin80);}
       await cfGravar();CF.p78=t.k;rr();toast("merge","Pessoas juntadas",`${t.nome} · ${t.itens.length+p.itens.length} cadastros`);});});});};

/* ---------- 5. desfazer exclusão ---------- */
const _grav80=cfGravar;cfGravar=async function(){const S=CF.snap||{},vivos=new Set(((CF.d&&CF.d.itens)||[]).map(x=>x.id));
  const sumiu=CF.key?Object.keys(S).filter(id=>!vivos.has(id)).map(id=>{try{return JSON.parse(S[id]);}catch(e){return null;}}).filter(Boolean):[];
  const r=await _grav80.apply(this,arguments);
  if(sumiu.length&&CF.key){CF.undo80=sumiu;cf80Bar({icon:"trash-2",t:sumiu.length===1?`“${sumiu[0].nome}” apagada`:`${sumiu.length} contas apagadas`,s:sumiu[0].dono||"",btn:"Desfazer",btnIc:"undo-2",ms:8000,fn:cf80Desfaz});}
  return r;};
async function cf80Desfaz(){const L=CF.undo80;CF.undo80=null;if(!L||!CF.key)return;
  L.forEach(x=>{delete CF.d.del[x.id];if(!CF.d.itens.some(i=>i.id===x.id))CF.d.itens.push(x);});await _grav80();rr();toast("undo-2","Desfeito",L.length===1?L[0].nome+" voltou para o cofre":L.length+" contas voltaram");}

/* ---------- 6. cópia de segurança ---------- */
/* cópia de segurança = PDF organizado por pessoa, com todas as senhas. Gerado no aparelho; nada sai dele. */
ACT.cf80Backup=async()=>{if(!CF.key||!CF.d)return toast("lock","Abra o cofre primeiro","");
  toast("file-text","Montando o PDF…","");
  try{if(!window.jspdf)await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");}catch(e){return toast("wifi-off","Sem internet","Para gerar o PDF da primeira vez é preciso estar on-line.");}
  const {jsPDF}=window.jspdf,doc=new jsPDF({unit:"mm",format:"a4"}),W=210,M=16,LW=W-2*M;let y=0,pg=0;
  const limpa=t=>String(t==null?"":t).replace(/[▸•]/g,"-").normalize("NFC").replace(/[^\u0000-ÿ–—…]/g,"");
  const topo=()=>{pg++;doc.setFillColor(30,58,138);doc.rect(0,0,W,12,"F");doc.setTextColor(255);doc.setFont("helvetica","bold");doc.setFontSize(10);doc.text("Moving Up · Cofre de senhas",M,8);
    doc.setFont("helvetica","normal");doc.text(`${new Date().toLocaleString("pt-BR")} · pág. ${pg}`,W-M,8,{align:"right"});doc.setTextColor(20);y=20;};
  const precisa=h=>{if(y+h>285){doc.addPage();topo();}};
  topo();const P=cf78Pessoas(CF.d.itens);
  doc.setFont("helvetica","bold");doc.setFontSize(18);doc.text("Cópia de segurança das senhas",M,y+4);y+=11;
  doc.setFont("helvetica","normal");doc.setFontSize(9.5);doc.setTextColor(120,30,30);
  doc.splitTextToSize("CONFIDENCIAL. Este arquivo traz todas as senhas abertas. Guarde em local seguro (pendrive, pasta protegida) e não envie por e-mail ou WhatsApp.",LW).forEach(l=>{doc.text(l,M,y);y+=4.6;});
  doc.setTextColor(20);y+=2;doc.text(`${P.length} pessoas/entidades · ${CF.d.itens.length} contas`,M,y);y+=6;
  P.forEach((p,i)=>{doc.setFontSize(9.5);doc.text(`${i+1}. ${limpa(p.nome)} (${p.itens.length})`,M+2,y);y+=4.6;precisa(6);});
  P.forEach(p=>{doc.addPage();topo();
    doc.setFont("helvetica","bold");doc.setFontSize(15);doc.text(limpa(p.nome),M,y+3);y+=9;
    doc.setFont("helvetica","normal");doc.setFontSize(10);if(p.doc){doc.text(`${cf78Dig(p.doc).length>11?"CNPJ":"CPF"}: ${p.doc}`,M,y);y+=6;}
    doc.setDrawColor(200);doc.line(M,y,W-M,y);y+=5;
    p.itens.slice().sort(cf45Ord).forEach(x=>{const L=[];
      if(x.login)L.push([/@/.test(x.login)?"E-mail":"Login",x.login]);if(x.senha)L.push(["Senha",x.senha]);if(x.admin)L.push(["Senha de admin",x.admin]);
      if(x.bco)L.push(["Banco",x.bco]);if(x.tit)L.push(["Titular",x.tit==="PJ"?"Pessoa jurídica":"Pessoa física"]);if(x.ag)L.push(["Agência",x.ag]);if(x.cc)L.push(["Conta",x.cc+(x.tipoc?" ("+x.tipoc+")":"")]);if(x.pix)L.push(["Pix",x.pix]);
      if(x.url)L.push(["Site",x.url]);if(x.nota)L.push(["Obs.",x.nota]);
      const linhas=[];L.forEach(([k,v])=>doc.splitTextToSize(limpa(v),LW-38).forEach((t,j)=>linhas.push([j?"":k,t])));
      precisa(9+linhas.length*5);doc.setFillColor(241,245,249);doc.roundedRect(M,y-4,LW,7+linhas.length*5,2,2,"F");
      doc.setFont("helvetica","bold");doc.setFontSize(11);doc.text(limpa(x.nome)+(x.grupo?`  ·  ${limpa(x.grupo)}`:""),M+3,y+1);y+=6;
      doc.setFontSize(9.5);linhas.forEach(([k,v])=>{doc.setFont("helvetica","normal");doc.setTextColor(100);doc.text(k,M+3,y);doc.setTextColor(20);doc.setFont(k==="Senha"||k==="Senha de admin"?"courier":"helvetica",k==="Senha"?"bold":"normal");doc.text(v,M+38,y);y+=5;});
      doc.setFont("helvetica","normal");y+=5;});});
  doc.save(`senhas-moving-up-${TODAY()}.pdf`);toast("download","PDF baixado",`${CF.d.itens.length} contas de ${P.length} pessoas.`);};
ACT.cf80Restaura=()=>{if(!CF.key)return;sheet(`<h2>${ic("upload")} Restaurar cópia de segurança</h2><p class="small muted">Escolha o arquivo <b>cofre-moving-up-….json</b>. As contas que não estão no cofre voltam; as que já estão ficam como estão.</p>
  <label class="fld"><span>Arquivo</span><input id="r80f" type="file" accept=".json,application/json"></label>
  <label class="fld"><span>Senha-mestra usada quando a cópia foi feita</span><input id="r80s" type="password" autocomplete="off"></label>
  <div class="btns"><button class="btn full" id="r80ok">${ic("check")} Restaurar</button><button class="btn ghost full" data-a="close">Cancelar</button></div>`,s=>{
  s.querySelector("#r80ok").onclick=async ev=>{const f=s.querySelector("#r80f").files[0],pw=s.querySelector("#r80s").value;if(!f||!pw)return toast("triangle-alert","Escolha o arquivo e digite a senha","");
    ev.currentTarget.disabled=true;try{const o=JSON.parse(await f.text());const d=cf77Norm(await cfDecifrar(await cfDerivar(pw,ub64(o.salt)),o));let n=0;
      d.itens.forEach(x=>{if(!CF.d.itens.some(i=>i.id===x.id)){delete CF.d.del[x.id];CF.d.itens.push(x);n++;}});
      if(n)await cfGravar();closeSheet();rr();toast("shield-check",n?`${n} ${n===1?"conta restaurada":"contas restauradas"}`:"Nada novo nessa cópia","");}
    catch(e){ev.currentTarget.disabled=false;toast("triangle-alert","Não deu para abrir a cópia","Confira o arquivo e a senha-mestra daquela época.");}};});};

/* ---------- tela: botões de cópia de segurança no painel ---------- */
const _vsen80=VIEWS.senhas;VIEWS.senhas=function(){const h=_vsen80.apply(this,arguments);if(!CF.key)return h;
  return h.replace('<div class="cf77acoes">',`<div class="cf77acoes"><button class="btn ghost sm" data-a="cf80Backup">${ic("download")} Baixar cópia de segurança (PDF)</button>`);};

(function(){const st=document.createElement("style");st.textContent=`
.cf80bar{position:fixed;left:50%;bottom:calc(86px + env(safe-area-inset-bottom));transform:translate(-50%,20px);opacity:0;z-index:140;width:min(560px,calc(100vw - 20px));display:flex;align-items:center;gap:10px;padding:10px 10px 10px 14px;border-radius:18px;background:#16142E;color:#fff;box-shadow:0 12px 36px rgba(0,0,0,.35);transition:transform .25s,opacity .25s}
.cf80bar.on{transform:translate(-50%,0);opacity:1}
.cf80bar b{display:block;font-size:.92rem}.cf80bar span:not(.cf80bi){display:block;font-size:.76rem;opacity:.75;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cf80bar .grow{min-width:0}
.cf80bi .i{width:22px;height:22px;color:#FBBF24}
.cf80bb{flex:none;display:inline-flex;align-items:center;gap:6px;padding:11px 16px;border-radius:13px;background:#FBBF24;color:#16142E;font-weight:800;font-size:.92rem}.cf80bb .i{width:17px;height:17px}
.cf80bx{flex:none;background:none;color:#fff;opacity:.6;padding:6px}.cf80bx .i{width:18px;height:18px}
.cf80ent{display:flex;align-items:center;gap:8px;width:100%;margin-top:8px;padding:11px 12px;border-radius:13px;border:1.5px dashed color-mix(in srgb,var(--cc,var(--brand)) 55%,var(--line));background:color-mix(in srgb,var(--cc,var(--brand)) 7%,var(--sf));color:var(--ink);font-weight:800;font-size:.86rem;text-align:left}
.cf80ent .i{width:18px;height:18px;color:var(--cc,var(--brand));flex:none}.cf80ent span{flex:1}.cf80ent small{color:var(--faint);font-weight:600;font-size:.72rem}
.cf80fil{display:flex;flex-direction:column;gap:8px;margin-top:12px}
.cf80row{display:flex;gap:7px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px;-webkit-mask-image:linear-gradient(90deg,#000 92%,transparent)}.cf80row::-webkit-scrollbar{display:none}
@media (min-width:900px){.cf80row{flex-wrap:wrap;-webkit-mask-image:none}}
.cf80ch{flex:none;display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border-radius:999px;border:1px solid var(--line);background:var(--sf);font-size:.82rem;font-weight:700;color:var(--ink);white-space:nowrap}
.cf80ch .i{width:15px;height:15px;color:var(--cc,var(--faint))}.cf80ch b{font-size:.72rem;color:var(--faint)}
.cf80ch[aria-pressed="true"]{background:var(--cc,var(--brand));border-color:var(--cc,var(--brand));color:#fff}.cf80ch[aria-pressed="true"] .i,.cf80ch[aria-pressed="true"] b{color:#fff}
.cf80ch.cid{--cc:#C2410C}
.cf80az{position:sticky;top:132px;z-index:4;display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;margin-top:10px;padding:4px;border-radius:12px;background:color-mix(in srgb,var(--bg) 85%,transparent);backdrop-filter:blur(8px)}
.cf80az::-webkit-scrollbar{display:none}
.cf80az button{flex:none;min-width:30px;height:30px;border-radius:9px;font-weight:800;font-size:.8rem;color:var(--faint);background:none}.cf80az button:hover{background:var(--sf2);color:var(--ink)}
.cf80w{display:flex;flex-direction:column;scroll-margin-top:190px}.cf80w>*{flex:1}
.cf80star{color:#F59E0B}
.cf78fa .btn[aria-pressed="true"]{border-color:#F59E0B;color:#B45309}.cf78fa .btn[aria-pressed="true"] .i{color:#F59E0B;fill:#F59E0B}
.cf80jl{display:flex;flex-direction:column;gap:6px;max-height:50vh;overflow:auto}
.cf80jo{display:flex;align-items:center;gap:10px;padding:10px;border-radius:14px;background:var(--sf2);text-align:left}.cf80jo b{display:block}
.cf78ch .ib{flex:none}`;document.head.appendChild(st);})();
/* ficha no celular: botões em grade de 2, "Novo cadastro" em destaque na linha toda */
(function(){const st=document.createElement("style");st.textContent=`
@media (max-width:640px){.cf78fa{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}.cf78fa .btn{justify-content:center;padding:11px 8px;font-size:.86rem}.cf78fa [data-a="cf78Novo"]{grid-column:1/-1;order:-1;padding:14px}}`;document.head.appendChild(st);})();
(function(){const st=document.createElement("style");st.textContent=`
.cf78pt .mono{white-space:nowrap}
.cf79pw .cf78pt>b{padding-right:58px}
.cf78doc{white-space:nowrap}
@media (max-width:640px){.cf78ficha{gap:12px;padding:14px}.cf78av.big{width:48px;height:48px;border-radius:15px;font-size:1.1rem}.cf78ficha h2{font-size:1.2rem}
 .cf78doc{font-size:.8rem;padding:6px 9px;gap:5px}.cf78doc>.i:first-child{display:none}}`;document.head.appendChild(st);})();
/* v6.4: nomes longos aparecem inteiros (até 2 linhas), sem corte */
(function(){const st=document.createElement("style");st.textContent=`.cf77acoes{grid-template-columns:repeat(auto-fit,minmax(190px,1fr))!important}.cf78pt>b{white-space:normal!important;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.25}`;document.head.appendChild(st);})();
/* v6.5: seus apps (github.io) que estavam em "Outros" vão para "Meus aplicativos", uma vez por abertura do cofre */
const _vsen80b=VIEWS.senhas;VIEWS.senhas=function(){if(CF.key&&CF.d&&CF.apps80!==CF.d.itens){CF.apps80=CF.d.itens;let n=0;
  CF.d.itens.forEach(x=>{if((x.cat||"outros")==="outros"&&/github\.io|vercel\.app|netlify\.app|web\.app|firebaseapp\.com/i.test((x.url||"")+" "+(x.nota||"")+" "+x.nome)){x.cat="apps";n++;}});
  if(n)setTimeout(()=>{cfGravar();toast("app-window",n+(n===1?" app movido":" apps movidos")+" para Meus aplicativos","");},300);}
  return _vsen80b.apply(this,arguments);};
