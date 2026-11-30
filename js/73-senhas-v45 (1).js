"use strict";
/* ======================================================================
   SENHAS v4.5 — organização por quadrantes
   1. Categorias novas: Mapa Cultural e Editais/plataformas.
   2. Campos novos em cada conta: "De quem é" (pessoa/grupo), "Cidade ou grupo" e CPF/CNPJ.
   3. Tela em quadrantes: cada categoria vira um bloco colorido que abre e fecha,
      com subdivisão por cidade (ex.: Mapa Cultural › Itapipoca/CE, Fortaleza/CE).
   4. Agrupar por Tipo ou por Pessoa; ver em Cartões ou em Lista compacta.
   5. Botões grandes: copiar e-mail · copiar CPF/CNPJ · copiar senha.
   6. Importar do Notion: cole o texto da página e o app separa as contas sozinho.
   A criptografia (AES-256 no aparelho) continua a mesma do módulo 70.
   ====================================================================== */
Object.assign(ICONS,{
  "list":'<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
  "house-heart":'<path d="M8.62 13.8A2.25 2.25 0 1 1 12 10.836a2.25 2.25 0 1 1 3.38 2.966l-2.626 2.856a.998.998 0 0 1-1.507 0z"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  "map":'<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/>',
  "id-card":'<path d="M16 10h2"/><path d="M16 14h2"/><path d="M6.17 15a3 3 0 0 1 5.66 0"/><circle cx="9" cy="11" r="2"/><rect x="2" y="5" width="20" height="14" rx="2"/>',
  "clipboard-paste":'<path d="M15 2H9a1 1 0 0 0-1 1v2c0 .6.4 1 1 1h6c.6 0 1-.4 1-1V3c0-.6-.4-1-1-1Z"/><path d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2M16 4h2a2 2 0 0 1 2 2v2M11 14h10"/><path d="m17 10 4 4-4 4"/>',
  "landmark":'<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>'
});

/* ---------- categorias ---------- */
(function(){const o=CF_CATS.findIndex(c=>c[0]==="outros");const novas=[["mapa","Mapa Cultural","map","#C2410C"],["ponto","Ponto de Cultura","house-heart","#0E7490"],["editais","Editais e plataformas","layers","#9333EA"]];
  novas.forEach(n=>{if(!CF_CATS.some(c=>c[0]===n[0]))CF_CATS.splice(o<0?CF_CATS.length:CF_CATS.findIndex(c=>c[0]==="outros"),0,n);});
  const gov=CF_CATS.find(c=>c[0]==="gov");if(gov){gov[1]="Gov.br e governo";gov[2]="landmark";}})();
const cf45Cat=k=>CF_CATS.find(c=>c[0]===k)||CF_CATS.find(c=>c[0]==="outros");

/* preferências de tela (ficam só neste aparelho) */
CF.modo=ls43.get("mu_cf_modo","cartao");CF.agr=ls43.get("mu_cf_agr","cat");CF.fech=ls43.get("mu_cf_fech",{});

const cf45Busca=x=>normTxt([x.nome,x.dono,x.grupo,x.login,x.doc,x.url,x.nota].filter(Boolean).join(" "));
const cf45Ord=(a,b)=>(b.fav?1:0)-(a.fav?1:0)||String(a.dono||a.nome).localeCompare(String(b.dono||b.nome),"pt-BR")||String(a.nome).localeCompare(b.nome,"pt-BR");
const cf45Dom=u=>String(u||"").replace(/^https?:\/\//,"").replace(/\/.*$/,"");

/* ---------- tela ---------- */
const _vsen45=VIEWS.senhas;
VIEWS.senhas=function(){if(!cfDoc()||!CF.key)return _vsen45.apply(this,arguments);
  if(CF.mig45!==CF.d){CF.mig45=CF.d;try{cf45Migra();}catch(e){console.warn(e);}}
  cfMexeu();const I=CF.d.itens,Sd=cfSaude(),q=normTxt(CF.q);
  let h=topbar("Senhas","senhas",`<button class="ib" data-a="cfTravar" aria-label="Trancar o cofre">${ic("lock")}</button>`);
  const L=I.filter(x=>(!CF.cat||x.cat===CF.cat)&&(!q||cf45Busca(x).includes(q))).sort(cf45Ord);
  h+=`<div class="cfbusca">${ic("search")}<input id="cfQ" placeholder="Buscar pessoa, conta, e-mail, CPF ou cidade" value="${esc(CF.q)}" data-in="cfBusca" aria-label="Buscar">${CF.q?`<button class="ib" data-a="cfLimpaQ" aria-label="Limpar">${ic("x")}</button>`:""}</div>`;
  /* quadrantes de atalho: um bloco por categoria com contagem */
  const fixas=["mapa","ponto"],usadas=CF_CATS.filter(c=>fixas.includes(c[0])).concat(CF_CATS.filter(c=>!fixas.includes(c[0])&&I.some(x=>x.cat===c[0])));
  if(usadas.length)h+=`<div class="cf45grade">${usadas.map(c=>{const n=I.filter(x=>x.cat===c[0]).length;return `<button class="cf45q" style="--cc:${c[3]}" data-a="cfCat" data-v="${CF.cat===c[0]?"":c[0]}" aria-pressed="${CF.cat===c[0]}"><span class="cf45qi">${ic(c[2])}</span><span class="cf45qt">${esc(c[1])}</span><b>${n}</b></button>`;}).join("")}</div>`;
  h+=`<div class="cf45bar"><div class="seg cf45seg"><button data-a="cf45Agr" data-v="cat" aria-pressed="${CF.agr==="cat"}">${ic("layout-grid")} Por tipo</button><button data-a="cf45Agr" data-v="dono" aria-pressed="${CF.agr==="dono"}">${ic("users")} Por pessoa</button></div>
    <div class="seg cf45seg"><button data-a="cf45Modo" data-v="cartao" aria-pressed="${CF.modo==="cartao"}" aria-label="Cartões">${ic("layers")}</button><button data-a="cf45Modo" data-v="lista" aria-pressed="${CF.modo==="lista"}" aria-label="Lista compacta">${ic("list")}</button></div></div>`;
  if(CF.cat)h+=`<button class="cf45filtro" data-a="cfCat" data-v="">${ic("x")} Mostrando só ${esc(cf45Cat(CF.cat)[1])} · ver todas</button>`;
  const nAlert=new Set(Sd.fracas.concat(Sd.rep)).size;
  if(I.length&&nAlert)h+=`<button class="cfsaude" data-a="cfSaudeVer">${ic("shield-alert")}<span class="grow"><b>${nAlert} ${nAlert===1?"senha pede":"senhas pedem"} atenção</b><span class="tiny">${Sd.fracas.length?Sd.fracas.length+" fraca"+(Sd.fracas.length>1?"s":""):""}${Sd.fracas.length&&Sd.rep.length?" · ":""}${Sd.rep.length?Sd.rep.length+" repetida"+(Sd.rep.length>1?"s":""):""}</span></span>${ic("chevron-right")}</button>`;
  if(!I.length)h+=`<div class="empty"><div class="mb">${ic("key-round")}</div><b>Cofre pronto</b><div class="small">Toque no + para guardar a primeira conta.</div></div>`;
  else if(!L.length)h+=`<div class="note">Nada encontrado para essa busca.</div>`;
  else h+=cf45Secoes(L,Sd,!!q);
  h+=`<div class="row" style="gap:8px;margin-top:16px;flex-wrap:wrap"><button class="btn ghost sm" data-a="cfTroca">${ic("refresh-cw")} Trocar senha-mestra</button>${I.length?`<button class="btn danger sm" data-a="cf45ApagaTudo">${ic("trash-2")} Apagar todas as senhas</button>`:""}</div>`;
  h+=`<p class="tiny faint" style="text-align:center;margin:12px 0 0">${ic("lock")} Cifrado no aparelho · tranca sozinho após 5 min · a área de transferência é limpa em 45 s</p>`;
  return `<div class="app">${h}</div>${fab("cfNovo","Nova conta")}`;};

/* monta os quadrantes (seções) */
function cf45Secoes(L,Sd,abrirTudo){const sec=[];
  if(CF.agr==="dono"){const m=new Map();L.forEach(x=>{const k=(x.dono||"").trim()||"Sem dono definido";if(!m.has(k))m.set(k,[]);m.get(k).push(x);});
    [...m.keys()].sort((a,b)=>a==="Sem dono definido"?1:b==="Sem dono definido"?-1:a.localeCompare(b,"pt-BR")).forEach(k=>sec.push({id:"p:"+k,t:k,ic:"user",cor:cfCor(k),av:cfIni(k),itens:m.get(k),sub:false}));}
  else [...CF_CATS].sort((a,b)=>(["mapa","ponto"].includes(b[0])?1:0)-(["mapa","ponto"].includes(a[0])?1:0)).forEach(c=>{const it=L.filter(x=>(x.cat||"outros")===c[0]);if(it.length)sec.push({id:"c:"+c[0],t:c[1],ic:c[2],cor:c[3],itens:it,sub:true});});
  return sec.map(s=>{const fech=!abrirTudo&&CF.fech[s.id];let corpo="";
    if(!fech){if(s.sub&&s.itens.some(x=>x.grupo)){const g=new Map();s.itens.forEach(x=>{const k=(x.grupo||"").trim()||"Outros";if(!g.has(k))g.set(k,[]);g.get(k).push(x);});
        [...g.keys()].sort((a,b)=>a==="Outros"?1:b==="Outros"?-1:a.localeCompare(b,"pt-BR")).forEach(k=>{const sid=s.id+"|"+k,f2=!abrirTudo&&CF.fech[sid];
          corpo+=`<div class="cf45cid ${f2?"fech":""}"><button class="cf45ch" data-a="cf45Abre" data-v="${esc(sid)}" aria-expanded="${!f2}">${ic("map-pin")}<b class="grow">${esc(k==="Outros"?"Sem cidade":k)}</b><span>${g.get(k).length}</span>${ic(f2?"chevron-down":"chevron-up")}</button>${f2?"":`<div class="cf45cc">${cf45Itens(g.get(k),Sd)}</div>`}</div>`;});}
      else corpo=cf45Itens(s.itens,Sd);}
    return `<section class="cf45sec ${fech?"fech":""}" style="--sc:${s.cor}"><button class="cf45sh" data-a="cf45Abre" data-v="${esc(s.id)}" aria-expanded="${!fech}">
      <span class="cf45si">${s.av?esc(s.av):ic(s.ic)}</span><span class="grow"><b>${esc(s.t)}</b><span class="tiny">${s.itens.length} ${s.itens.length===1?"conta":"contas"}${CF.agr==="dono"?" · "+[...new Set(s.itens.map(x=>cf45Cat(x.cat)[1]))].join(", "):""}</span></span>${ic(fech?"chevron-down":"chevron-up")}</button>
      ${fech?"":`<div class="cf45corpo">${corpo}</div>`}</section>`;}).join("");}

const cf45Itens=(arr,Sd)=>CF.modo==="lista"?`<div class="cf45lista">${arr.map(x=>cf45Linha(x)).join("")}</div>`:`<div class="cflist cf45cards">${arr.map(x=>cf45Card(x,Sd)).join("")}</div>`;

/* título de cada conta: a pessoa aparece em destaque quando a tela está "por tipo" */
function cf45Tit(x){const c=cf45Cat(x.cat);if(CF.agr==="dono")return{t:x.nome,s:[c[1],x.grupo].filter(Boolean).join(" · ")};
  return{t:x.dono?x.dono:x.nome,s:[x.dono?x.nome:"",x.grupo&&CF.agr!=="cat"?x.grupo:"",cf45Dom(x.url)].filter(Boolean).join(" · ")||c[1]};}

function cf45Card(x,Sd){const c=cf45Cat(x.cat),F=cfForca(x.senha),ver=CF.ver[x.id],seq=CF.seq[x.id],T=cf45Tit(x);
  const tags=[];if(Sd.cont[x.senha]>1)tags.push(`<span class="chip n">${ic("repeat")} repetida</span>`);if(x.senha&&F.n<=1)tags.push(`<span class="chip n">fraca</span>`);
  return `<div class="cfc" style="--cc:${c[3]}">
   <div class="cfh"><span class="cfav">${esc(cfIni(T.t))}</span><button class="cft" data-a="cfEditar" data-id="${x.id}"><b>${x.fav?"★ ":""}${esc(T.t)}</b><span class="tiny muted">${ic(c[2])} ${esc(T.s)}</span></button>
    ${x.url?`<a class="ib" href="${esc(/^https?:/.test(x.url)?x.url:"https://"+x.url)}" target="_blank" rel="noopener" aria-label="Abrir o site">${ic("external-link")}</a>`:""}<button class="ib" data-a="cfEditar" data-id="${x.id}" aria-label="Editar">${ic("pencil")}</button></div>
   ${x.login?`<button class="cfrow" data-a="cfCopia" data-id="${x.id}" data-k="login"><span class="cfl">${ic(/@/.test(x.login)?"at-sign":"user")}</span><span class="cfv grow">${esc(x.login)}</span><span class="cfcp">${ic("copy")} Copiar</span></button>`:""}
   ${x.doc?`<button class="cfrow" data-a="cfCopia" data-id="${x.id}" data-k="doc"><span class="cfl">${ic("id-card")}</span><span class="cfv grow mono">${esc(x.doc)}</span><span class="cfcp">${ic("copy")} Copiar</span></button>`:""}
   <div class="cfrow cfsenha"><button class="cfrowb" data-a="cfCopia" data-id="${x.id}" data-k="senha"><span class="cfl">${ic("key-round")}</span><span class="cfv grow mono">${x.senha?(ver?cfSenhaHTML(x.senha):"•".repeat(Math.min(14,Math.max(8,x.senha.length)))):"sem senha"}</span><span class="cfcp">${ic("copy")} Copiar</span></button><button class="ib cfeye" data-a="cfVer" data-id="${x.id}" aria-label="${ver?"Esconder":"Mostrar"} a senha">${ic(ver?"eye-off":"eye")}</button></div>
   ${x.nota?`<p class="tiny muted cf45nota">${esc(x.nota)}</p>`:""}
   <div class="cff"><span class="cfbar"><i style="width:${F.n/3*100}%;background:${F.c}"></i></span><span class="tiny" style="color:${F.c};font-weight:800">${F.t}</span>${tags.join("")}${(x.login||x.doc)&&x.senha?`<button class="cfseq ${seq?"on":""}" data-a="cfSeq" data-id="${x.id}">${ic(seq?"key-round":"zap")} ${seq?"Agora a senha":"Entrar: login, depois senha"}</button>`:""}</div></div>`;}

/* lista compacta: uma linha por conta, botões de copiar lado a lado */
function cf45Linha(x){const c=cf45Cat(x.cat),T=cf45Tit(x),ok=CF.ok45||{};
  const b=(k,i,t)=>x[k]?`<button class="cf45b ${ok[x.id+k]?"ok":""}" data-a="cfCopia" data-id="${x.id}" data-k="${k}" aria-label="Copiar ${t} de ${esc(T.t)}">${ic(ok[x.id+k]?"copy-check":i)}<span>${t}</span></button>`:"";
  return `<div class="cf45l" style="--cc:${c[3]}"><button class="cf45lt" data-a="cfEditar" data-id="${x.id}"><span class="cf45lav">${esc(cfIni(T.t))}</span><span class="grow"><b>${x.fav?"★ ":""}${esc(T.t)}</b><span class="tiny muted">${esc(x.login||x.doc||T.s)}</span></span></button>
   <div class="cf45lb">${b("login",/@/.test(x.login||"")?"at-sign":"user",/@/.test(x.login||"")?"E-mail":"Login")}${b("doc","id-card",String(x.doc||"").replace(/\D/g,"").length>11?"CNPJ":"CPF")}${b("senha","key-round","Senha")}</div></div>`;}

/* ---------- ações ---------- */
ACT.cf45Abre=el=>{const k=el.dataset.v;CF.fech[k]=!CF.fech[k];if(!CF.fech[k])delete CF.fech[k];ls43.set("mu_cf_fech",CF.fech);rr();};
ACT.cf45Agr=el=>{CF.agr=el.dataset.v;ls43.set("mu_cf_agr",CF.agr);rr();};
ACT.cf45Modo=el=>{CF.modo=el.dataset.v;ls43.set("mu_cf_modo",CF.modo);rr();};
ACT.cfCopia=async el=>{const x=CF.d&&CF.d.itens.find(i=>i.id===el.dataset.id);if(!x)return;const k=el.dataset.k,v=x[k];
  const nomes={login:/@/.test(x.login||"")?"E-mail":"Login",doc:String(x.doc||"").replace(/\D/g,"").length>11?"CNPJ":"CPF",senha:"Senha"};
  if(!v)return toast("triangle-alert",nomes[k]+" não guardado","");
  await cfCopiar(k==="doc"?String(v).trim():v);x.usos=(x.usos||0)+1;x.ult=TODAY();
  const b=el.querySelector&&el.querySelector(".cfcp");if(b){b.innerHTML=`${ic("copy-check")} Copiado`;b.classList.add("ok");}
  if(el.classList&&el.classList.contains("cf45b")){CF.ok45={[x.id+k]:1};el.classList.add("ok");el.innerHTML=`${ic("copy-check")}<span>Copiado</span>`;clearTimeout(CF.okt);CF.okt=setTimeout(()=>{CF.ok45={};if(VIEW.v==="senhas")rr();},2500);}
  toast(k==="senha"?"key-round":k==="doc"?"id-card":"at-sign",nomes[k]+" copiado",(x.dono?x.dono+" · ":"")+x.nome+(k==="senha"?" · some da área de transferência em 45 s":""));
  clearTimeout(CF.gt);CF.gt=setTimeout(()=>cfGravar(),1500);};
/* sequência: se não houver e-mail, usa o CPF/CNPJ como login */
const _seq45=ACT.cfSeq;ACT.cfSeq=async el=>{const x=CF.d&&CF.d.itens.find(i=>i.id===el.dataset.id);if(x&&!x.login&&x.doc&&!CF.seq[x.id]){await cfCopiar(x.doc);CF.seq[x.id]=1;
    toast("id-card","1/2 · CPF/CNPJ copiado","Cole no site e volte: o próximo toque copia a senha.");clearTimeout(CF.st);CF.st=setTimeout(()=>{CF.seq={};if(VIEW.v==="senhas")rr();},60000);rr();return;}
  return _seq45(el);};

/* ---------- formulário com os campos novos ---------- */
function cf45Lista(k){return [...new Set((CF.d?CF.d.itens:[]).map(x=>(x[k]||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"pt-BR"));}
cfForm=function(x){const novo=!x;x=x||{cat:CF.cat||"outros"};CF.edit=x.id||"";
  sheet(`<h2>${ic("key-round")} ${novo?"Nova conta":"Editar conta"}</h2>
  <div class="fld"><span>Tipo</span><div class="seg cfseg" data-k="cfC">${CF_CATS.map(c=>`<button type="button" data-a="seg" data-v="${c[0]}" aria-pressed="${(x.cat||"outros")===c[0]}">${ic(c[2])} ${esc(c[1])}</button>`).join("")}</div></div>
  <label class="fld"><span>Nome da conta</span><input id="cfN" value="${esc(x.nome||"")}" placeholder="Ex.: Mapa Cultural, Gov.br, Gmail, Banco do Brasil"></label>
  <div class="row" style="gap:10px;flex-wrap:wrap"><label class="fld grow" style="min-width:160px"><span>De quem é</span><input id="cfD" list="cfDl" value="${esc(x.dono||"")}" placeholder="Ex.: Kaio, Mestre Narcelio, eu"><datalist id="cfDl">${cf45Lista("dono").map(v=>`<option value="${esc(v)}">`).join("")}</datalist></label>
   <label class="fld grow" style="min-width:160px"><span>Cidade ou grupo</span><input id="cfGr" list="cfGl" value="${esc(x.grupo||"")}" placeholder="Ex.: Itapipoca/CE"><datalist id="cfGl">${cf45Lista("grupo").map(v=>`<option value="${esc(v)}">`).join("")}</datalist></label></div>
  <label class="fld"><span>E-mail ou usuário</span><input id="cfL" value="${esc(x.login||"")}" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="email" placeholder="voce@email.com"></label>
  <label class="fld"><span>CPF ou CNPJ (opcional)</span><input id="cfDoc" value="${esc(x.doc||"")}" autocomplete="off" inputmode="numeric" placeholder="000.000.000-00"></label>
  <div class="fld"><span>Senha</span><div class="cfpw"><input id="cfS" type="text" class="mono" value="${esc(x.senha||"")}" autocomplete="off" autocapitalize="off" spellcheck="false" data-in="cfForcaS"><button type="button" class="btn ghost" data-a="cfGera" aria-label="Gerar senha forte">${ic("wand-sparkles")}</button></div>
   <div class="cfbar big"><i id="csBar"></i></div><div class="row" style="margin-top:6px;gap:8px;flex-wrap:wrap"><span class="tiny grow" id="csTx"></span><div class="seg cfgl" data-k="cfG">${[12,16,20,24].map(n=>`<button type="button" data-a="seg" data-v="${n}" aria-pressed="${n===16}">${n}</button>`).join("")}</div><div class="seg cfgl" data-k="cfY"><button type="button" data-a="seg" data-v="1" aria-pressed="true">#@!</button><button type="button" data-a="seg" data-v="" aria-pressed="false">sem símbolos</button></div></div></div>
  <label class="fld"><span>Site (opcional)</span><input id="cfU" value="${esc(x.url||"")}" inputmode="url" autocapitalize="off" placeholder="mapacultural.secult.ce.gov.br"></label>
  <label class="fld"><span>Observações (opcional)</span><textarea id="cfO" placeholder="Dicas: pergunta de segurança, agência…">${esc(x.nota||"")}</textarea></label>
  <div class="seg" data-k="cfF"><button type="button" data-a="seg" data-v="1" aria-pressed="${!!x.fav}">★ Favorita (aparece primeiro)</button><button type="button" data-a="seg" data-v="" aria-pressed="${!x.fav}">Normal</button></div>
  <div class="btns"><button class="btn full" id="cfOk">${ic("check")} ${novo?"Guardar no cofre":"Salvar"}</button>${novo?"":`<button class="btn danger full" id="cfX">${ic("trash-2")} Apagar conta</button>`}</div>`,s=>{
   CH.cfForcaS(s.querySelector("#cfS"));
   s.querySelector("#cfOk").onclick=async()=>{const v=id=>s.querySelector(id).value.trim();const nome=v("#cfN");if(!nome)return toast("triangle-alert","Dê um nome à conta","Ex.: Mapa Cultural, Gov.br");
     const o={nome,cat:segVal(s,"cfC")||"outros",dono:v("#cfD"),grupo:v("#cfGr"),login:v("#cfL"),doc:v("#cfDoc"),senha:s.querySelector("#cfS").value,url:v("#cfU"),nota:v("#cfO"),fav:!!segVal(s,"cfF")};
     if(novo)CF.d.itens.push(Object.assign({id:"pw_"+nid(),cri:TODAY(),mud:TODAY(),usos:0},o));else{if(o.senha!==x.senha)o.mud=TODAY();Object.assign(x,o);}
     await cfGravar();closeSheet();rr();toast("shield-check",novo?"Conta guardada":"Conta atualizada",(o.dono?o.dono+" · ":"")+nome);};
   const del=s.querySelector("#cfX");if(del)del.onclick=()=>confirmSheet("Apagar esta conta do cofre?",x.nome+": login e senha serão apagados.","Apagar",async()=>{CF.d.itens=CF.d.itens.filter(i=>i.id!==x.id);await cfGravar();rr();});});};

/* ---------- importar do Notion (texto colado) ---------- */
const CF45_CID=["Itapipoca","Fortaleza","Sobral","Santa Quitéria","Juazeiro do Norte","Juazeiro","Caucaia","Crato","Canindé","Quixadá","Iguatu","Maracanaú","Camocim","Tianguá"];
const cf45Cap=s=>String(s).toLowerCase().replace(/(^|[\s(/-])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()).replace(/\b(De|Da|Do|Das|Dos|E)\b/g,w=>w.toLowerCase()).replace(/\/(\w\w)$/,(m,u)=>"/"+u.toUpperCase()).replace(/\bCdo\b/g,"CDO").replace(/\bGov\b/g,"Gov.br").replace(/\bSpu/g,"SPU");
function cf45CatDe(t){const s=normTxt(t);
  if(/mapa cultural/.test(s))return"mapa";if(/ponto(s)? de cultura|pontao/.test(s))return"ponto";if(/^gov\b|gov\.br|receita|inss|meu inss|cnh/.test(s))return"gov";
  if(/gmail|e-?mail|hotmail|outlook|yahoo/.test(s))return"email";if(/banco|caixa|nubank|itau|bradesco|santander|\bbb\b|inter|picpay|mercado pago/.test(s))return"banco";
  if(/instagram|facebook|tiktok|youtube|whatsapp|twitter|\bx\b/.test(s))return"social";
  if(/spu|prosas|salic|edital|plataforma|sic\b|sigaa|siconv|transferegov|cultura|secult|funarte/.test(s))return"editais";
  if(/amazon|shopee|magalu|mercado livre|ifood/.test(s))return"compras";return"outros";}
function cf45GrupoDe(t){const m=String(t).match(/-\s*([^-()]+\/\s*[A-Z]{2})\s*$/i);if(m)return cf45Cap(m[1].replace(/\s+/g,""));
  const n=normTxt(t);for(const c of CF45_CID)if(n.includes(normTxt(c)))return c+"/CE";return"";}
function cf45Parse(txt){const out=[];let grupo="",cur=null;
  const fecha=()=>{if(!cur)return;if(cur.login||cur.senha||cur.doc){out.push(cur);}else{/* bloco sem campos = título de seção */const g=cf45GrupoDe(cur.bruto);if(g)grupo=g;}cur=null;};
  String(txt).replace(/\r/g,"").split("\n").map(l=>l.replace(/^[\s•\-*>#]+/,"").replace(/\*\*/g,"").trim()).forEach(l=>{if(!l)return;
    const f=l.match(/^(e-?mail|login|usu[aá]rio|user|cpf|cnpj|senha|password|pin)\s*:\s*(.*)$/i);
    if(f){if(!cur)cur={bruto:"Conta",nome:"Conta"};const k=normTxt(f[1]),v=f[2].trim();
      if(/senha|password|pin/.test(k)){if(cur.senha){fecha();cur={bruto:"Conta",nome:"Conta"};}cur.senha=v;}
      else if(/cpf|cnpj/.test(k))cur.doc=v;else cur.login=v;return;}
    if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(l)&&cur&&!cur.login){cur.login=l;return;}
    /* linha de título */
    fecha();let nome=l,dono="";const p=l.match(/^(.*?)\s*\(([^)]*)\)?\s*$/);const tr=l.match(/^(.*?)\s+[-–]\s+(.+)$/);
    if(p&&p[2]){nome=p[1];dono=p[2];}else if(tr&&!/\/\s*[A-Z]{2}\s*$/i.test(l)){nome=tr[1];dono=tr[2];}
    cur={bruto:l,nome:cf45Cap(nome.trim()||l),dono:dono?cf45Cap(dono.trim()):"",cat:cf45CatDe(l),grupoTit:cf45GrupoDe(l)};});
  fecha();
  return out.map(x=>{const g=x.grupoTit||(x.cat==="mapa"?grupo:"");
    /* tira a cidade do nome da pessoa quando ela já virou grupo: "Carlos CDO Itapipoca" → "Carlos CDO" */
    let dono=x.dono;if(g&&dono){const c=g.replace(/\/[A-Z]{2}$/,"");dono=dono.replace(new RegExp("\\s*"+c.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\s*$","i"),"").trim()||dono;}
    return{nome:x.nome,dono,grupo:g,cat:x.cat||"outros",login:x.login||"",doc:x.doc||"",senha:x.senha||""};});}

ACT.cf45Importar=()=>{if(!CF.key)return toast("lock","Abra o cofre primeiro","");
  sheet(`<h2>${ic("clipboard-paste")} Importar do Notion</h2>
   <p class="small muted">No Notion, abra a página <b>Senhas</b>, aperte <b>Ctrl+A</b> e <b>Ctrl+C</b>, e cole aqui. O app separa cada conta, descobre o tipo (Mapa Cultural, Gov.br, Gmail…), a pessoa entre parênteses e a cidade dos títulos.</p>
   <label class="fld"><span>Texto copiado</span><textarea id="cfImp" class="mono" rows="9" placeholder="MAPA CULTURAL (NILMARA)&#10;E-mail: …&#10;Senha: …" data-in="cf45Prev" autocomplete="off" spellcheck="false"></textarea></label>
   <div id="cfImpPrev"></div>
   <div class="btns"><button class="btn full" id="cfImpOk" disabled>${ic("check")} Guardar no cofre</button><button class="btn ghost full" data-a="close">Cancelar</button></div>
   <p class="tiny faint">Depois de conferir no app, apague a página do Notion: lá as senhas ficam sem criptografia.</p>`,s=>{
   s.querySelector("#cfImpOk").onclick=async()=>{const L=CF.imp45||[];const novos=L.filter(x=>!x.dup);if(!novos.length)return;
     novos.forEach(x=>{delete x.dup;CF.d.itens.push(Object.assign({id:"pw_"+nid(),cri:TODAY(),mud:TODAY(),usos:0,url:x.cat==="mapa"?"mapacultural.secult.ce.gov.br":x.cat==="gov"?"gov.br":"",nota:"",fav:false},x));});
     await cfGravar();CF.imp45=null;closeSheet();rr();toast("shield-check",novos.length+(novos.length===1?" conta importada":" contas importadas"),"Já estão separadas por tipo, pessoa e cidade.");};});};
CH.cf45Prev=el=>{clearTimeout(CF.ipt);CF.ipt=setTimeout(()=>{const L=cf45Parse(el.value),ex=new Set(CF.d.itens.map(x=>normTxt(x.nome+"|"+(x.login||x.doc))));
  L.forEach(x=>{x.dup=ex.has(normTxt(x.nome+"|"+(x.login||x.doc)));});CF.imp45=L;const n=L.filter(x=>!x.dup).length,P=$("cfImpPrev"),B=$("cfImpOk");
  if(B){B.disabled=!n;B.innerHTML=`${ic("check")} Guardar ${n||""} ${n===1?"conta":"contas"} no cofre`;}
  if(!P)return;if(!L.length){P.innerHTML=el.value.trim()?`<div class="note">Não reconheci nenhuma conta. Cada conta precisa de uma linha "Senha:".</div>`:"";return;}
  const por={};L.forEach(x=>{(por[x.cat]=por[x.cat]||[]).push(x);});
  P.innerHTML=`<div class="cf45prev">${CF_CATS.filter(c=>por[c[0]]).map(c=>`<div class="cf45sub" style="--sc:${c[3]}">${ic(c[2])} ${esc(c[1])} <span>${por[c[0]].length}</span></div>`+por[c[0]].map(x=>`<div class="cf45pi ${x.dup?"dup":""}"><b>${esc(x.dono||x.nome)}</b><span class="tiny muted">${esc([x.dono?x.nome:"",x.grupo,x.login||x.doc].filter(Boolean).join(" · "))}${x.dup?" · já está no cofre":""}${x.senha?"":" · sem senha"}</span></div>`).join("")).join("")}</div>`;},200);};

/* contas antigas: o que for Mapa Cultural ou Ponto de Cultura vai para o bloco certo, com a cidade e a pessoa */
function cf45Migra(){let n=0;(CF.d.itens||[]).forEach(x=>{const t=normTxt([x.nome,x.url,x.nota,x.dono].filter(Boolean).join(" "));
  const cat=/mapa ?cultural|mapacultural/.test(t)?"mapa":/ponto(s)? de cultura|pontao/.test(t)?"ponto":"";if(!cat)return;
  if(x.cat!==cat){x.cat=cat;n++;}
  if(!x.dono){const p=String(x.nome).match(/\(([^)]+)\)?\s*$/)||String(x.nome).match(/(?:cultural|cultura)\s*[-–]\s*(.+)$/i);if(p){x.dono=cf45Cap(p[1].trim());n++;}}
  if(!x.grupo){const g=cf45GrupoDe([x.nome,x.dono,x.nota].join(" "));if(g){x.grupo=g;if(x.dono){const c=g.replace(/\/[A-Z]{2}$/,"");x.dono=x.dono.replace(new RegExp("\\s*"+c+"\\s*$","i"),"").trim()||x.dono;}n++;}}
  if(/^mapa cultural\b/i.test(x.nome)&&x.dono)x.nome="Mapa Cultural";else if(/^ponto de cultura\b/i.test(x.nome)&&x.dono)x.nome="Ponto de Cultura";});
  if(n)setTimeout(()=>cfGravar(),300);}
/* estilos dos sub-blocos de cidade (dentro deste arquivo, para não precisar trocar o CSS) */
(function(){const st=document.createElement("style");st.textContent=`
.cf45cid{margin-top:10px;border:1px solid color-mix(in srgb,var(--sc) 30%,var(--line));border-radius:16px;overflow:hidden;background:var(--sf)}
.cf45ch{display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:10px 12px;background:color-mix(in srgb,var(--sc) 8%,var(--sf));color:var(--sc);font-size:.86rem}
.cf45ch b{color:var(--ink);text-transform:uppercase;letter-spacing:.03em;font-size:.82rem}
.cf45ch span{font-size:.75rem;font-weight:800;background:var(--sf2);border-radius:999px;padding:2px 9px;color:var(--muted)}
.cf45ch .i{width:16px;height:16px}
.cf45cc{padding:0 8px 10px}
.cf45q b{opacity:1}`;document.head.appendChild(st);})();

/* o cofre abre SOMENTE com a senha-mestra: "abrir com um toque" desligado e a chave guardada no aparelho apagada */
try{ls43.set("mu_cofre_toque",false);cfToqueSet(null);}catch(e){}
ACT.cfToque=()=>{const er=$("cfErr");if(er)er.textContent="Digite a senha-mestra.";};
ACT.cfToqueTg=()=>{};

/* apagar todas as contas do cofre: pede a senha-mestra e a palavra APAGAR */
ACT.cf45ApagaTudo=()=>{if(!CF.key||!CF.d)return;const n=CF.d.itens.length;
  sheet(`<h2>${ic("trash-2")} Apagar todas as senhas</h2>
   <p class="small muted">Isso apaga as <b>${n} ${n===1?"conta":"contas"}</b> do cofre, neste aparelho e na nuvem. <b>Não tem como desfazer.</b> O cofre e a senha-mestra continuam.</p>
   <label class="fld"><span>Senha-mestra</span><input id="cfAx" type="password" autocomplete="current-password"></label>
   <label class="fld"><span>Digite APAGAR para confirmar</span><input id="cfAy" autocomplete="off" autocapitalize="characters" placeholder="APAGAR"></label>
   <p class="tiny" id="cfAe" style="color:var(--no)"></p>
   <div class="btns"><button class="btn danger full" id="cfAok">${ic("trash-2")} Apagar tudo</button><button class="btn ghost full" data-a="close">Cancelar</button></div>`,s=>{
   s.querySelector("#cfAok").onclick=async e=>{const er=s.querySelector("#cfAe"),D=cfDoc();
     if(s.querySelector("#cfAy").value.trim().toUpperCase()!=="APAGAR"){er.textContent="Digite APAGAR para confirmar.";return;}
     const b=e.currentTarget;b.disabled=true;er.textContent="Conferindo a senha-mestra…";
     try{const k=await cfDerivar(s.querySelector("#cfAx").value,ub64(D.salt));await cfDecifrar(k,D);}
     catch(x){er.textContent="Senha-mestra incorreta.";b.disabled=false;return;}
     CF.d.itens=[];CF.ver={};CF.seq={};await cfGravar();closeSheet();rr();toast("trash-2","Todas as senhas foram apagadas",n+(n===1?" conta removida":" contas removidas"));};});};
