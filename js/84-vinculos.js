"use strict";
/* ======================================================================
   VÍNCULOS · senha ↔ contato ↔ edital
   - Cada conta do cofre pode apontar para um CONTATO (de quem é) e para
     um ou mais EDITAIS (onde é usada).
   - O vínculo fica num registro à parte, c:"lig", que guarda SÓ os códigos:
       {id:"lig_<id da conta>", c:"lig", cf:<id da conta>, ctt:<id do contato>, eds:[ids dos editais]}
     Nada de nome de conta, login ou senha sai do cofre cifrado.
     Com o cofre trancado, edital e contato mostram só "🔒 acesso guardado".
   - Navegação nos três sentidos:
       edital/pessoa → acessos do edital e do contato vinculado
       contato       → editais (já existia) + acessos dele
       conta (senha) → de quem é + em quais editais é usada
   ====================================================================== */
Object.assign(ICONS,{
  "key-round":ICONS["key-round"]||'<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>',
  "unlink":'<path d="m18.84 12.25 1.72-1.71h-.02a5.004 5.004 0 0 0-.12-7.07 5.006 5.006 0 0 0-6.95 0l-1.72 1.71"/><path d="m5.17 11.75-1.71 1.71a5.004 5.004 0 0 0 .12 7.07 5.006 5.006 0 0 0 6.95 0l1.71-1.71"/><line x1="8" x2="8" y1="2" y2="5"/><line x1="2" x2="5" y1="8" y2="8"/><line x1="16" x2="16" y1="19" y2="22"/><line x1="19" x2="22" y1="16" y2="16"/>'
});

/* ---------- dados ---------- */
const ligId=cf=>"lig_"+cf;
const ligDe=cf=>getD(ligId(cf))||null;
const ligAberto=()=>!!(typeof CF!=="undefined"&&CF.key&&CF.d&&CF.d.itens);
const ligConta=cf=>ligAberto()?CF.d.itens.find(x=>x.id===cf)||null:null;
function ligGravar(cf,patch){let l=ligDe(cf)||{id:ligId(cf),c:"lig",cf,ctt:"",eds:[]};Object.assign(l,patch);l.eds=[...new Set(l.eds||[])].filter(id=>getD(id));
  if(!l.ctt&&!l.eds.length){if(getD(l.id))removeDoc(l.id);return null;}return save(l);}
/* com o cofre aberto, esconde vínculos de contas que foram apagadas */
const ligVivo=l=>!ligAberto()||!!ligConta(l.cf);
const ligDoCtt=cid=>all("lig").filter(l=>l.ctt===cid&&ligVivo(l));
const ligDoEd=eid=>all("lig").filter(l=>(l.eds||[]).includes(eid)&&ligVivo(l));
const ligNomeConta=x=>x?(x.nome||x.login||"Conta sem nome"):"Acesso guardado no cofre";
const ligUrl=u=>u?(/^https?:/i.test(u)?u:"https://"+u):"";

/* ---------- uma linha de acesso (usada no edital e no contato) ---------- */
function ligLinha(l,origem){const x=ligConta(l.cf);
  if(!x)return `<div class="ligrow lock"><span class="ligic">${ic("lock")}</span><span class="grow"><b>Acesso guardado no cofre</b><small>destranque para ver e copiar</small></span></div>`;
  const c=l.ctt?getD(l.ctt):null,sub=[x.login,c&&origem!=="ctt"?"de "+eddPrimeiro(c.nome):(x.dono||"")].filter(Boolean).join(" · ");
  return `<div class="ligrow"><button class="ligic" data-a="ligVerConta" data-cf="${x.id}" aria-label="Abrir conta">${ic("key-round")}</button>
   <button class="grow ligt" data-a="ligVerConta" data-cf="${x.id}"><b>${esc(ligNomeConta(x))}</b>${sub?`<small>${esc(sub)}</small>`:""}</button>
   ${x.login?`<button class="btn ghost sm" data-a="cfCopia" data-id="${x.id}" data-k="login" aria-label="Copiar login">${ic("copy")} Login</button>`:""}
   ${x.senha?`<button class="btn sm" data-a="cfCopia" data-id="${x.id}" data-k="senha" aria-label="Copiar senha">${ic("copy")} Senha</button>`:""}
   ${x.url?`<a class="ib" href="${esc(ligUrl(x.url))}" target="_blank" rel="noopener" aria-label="Abrir site">${ic("external-link")}</a>`:""}</div>`;}
function ligBloco(titulo,L,origem,extraBtn){
  const tr=L.some(l=>!ligConta(l.cf))&&!ligAberto();
  return `<div class="ligbox"><div class="grp" style="margin-top:14px">${ic("key-round")} ${titulo}${L.length?`<span class="chip">${L.length}</span>`:""}</div>
   ${L.length?L.map(l=>ligLinha(l,origem)).join(""):`<div class="small faint" style="padding:2px 2px 6px">Nenhum acesso ligado ainda.</div>`}
   ${tr?`<button class="btn ghost full" data-a="ligDestrancar">${ic("lock-open")} Destrancar o cofre</button>`:""}${extraBtn||""}</div>`;}

ACT.ligDestrancar=()=>{closeSheet();go({v:"senhas"});toast("lock","Destranque o cofre","Depois volte ao edital ou contato: os acessos aparecem com os botões de copiar.");};
ACT.ligVerConta=el=>{const x=ligConta(el.dataset.cf);if(x)cfForm(x);};

/* ---------- 1. na conta (senha): de quem é + editais ---------- */
function ligResumo(cf){const l=ligDe(cf);if(!l)return{c:null,E:[]};return{c:l.ctt?getD(l.ctt):null,E:(l.eds||[]).map(getD).filter(Boolean)};}
const _formLig=cfForm;
cfForm=function(x){const r=_formLig.apply(this,arguments);
  if(x&&x.id)setTimeout(()=>{const s=$("sheet");if(!s||s.querySelector(".ligcf"))return;const h2=s.querySelector("h2");if(!h2)return;
    const{c,E}=ligResumo(x.id);
    h2.insertAdjacentHTML("afterend",`<button class="ligcf" data-a="ligAbrir" data-cf="${x.id}"><span class="mb" ${mstyle("ctt")}>${c?esc(cttIni(c.nome)):ic("link")}</span>
      <span class="grow"><span class="tiny faint" style="display:block">De quem é · onde é usada</span><b>${c?esc(c.nome):"Ligar a um contato"}</b>
      <small style="display:block">${E.length?E.length+(E.length===1?" edital: ":" editais: ")+esc(E.slice(0,2).map(e=>e.nome).join(", "))+(E.length>2?"…":""):"Nenhum edital ligado"}</small></span>${ic("chevron-right")}</button>`);},0);
  return r;};

ACT.ligAbrir=el=>ligSheet(el.dataset.cf,"");
function ligSheet(cf,q){const x=ligConta(cf);if(!x)return toast("lock","Cofre trancado","Destranque para editar os vínculos.");
  const l=ligDe(cf)||{ctt:"",eds:[]},nq=normTxt(q||"");
  const C=all("ctt").sort((a,b)=>String(a.nome).localeCompare(String(b.nome),"pt-BR"));
  const sug=!l.ctt&&x.dono?C.find(c=>normTxt(c.nome)===normTxt(x.dono)||(normTxt(x.dono).length>3&&normTxt(c.nome).startsWith(normTxt(x.dono)))):null;
  const F=nq?C.filter(c=>normTxt([c.nome,c.org].join(" ")).includes(nq)):C;
  const cur=l.ctt?getD(l.ctt):null;
  const anos=[...new Set(all("ed").map(edAno))].sort().reverse();
  sheet(`<button class="eddvolta" data-a="ligVolta" data-cf="${cf}">${ic("chevron-left")} ${esc(ligNomeConta(x))}</button>
   <h2>Vínculos desta conta</h2><p class="small muted" style="margin:0 0 6px">Só os códigos ficam fora do cofre. Nome, login e senha continuam cifrados.</p>
   <div class="grp" style="margin-top:12px">${ic("users")} De quem é</div>
   ${cur?`<div class="eddctt"><button class="grow eddcttn" data-a="eddVerCtt" data-id="${cur.id}"><span class="mb cttav" ${mstyle("ctt")}>${esc(cttIni(cur.nome))}</span><span class="grow"><b>${esc(cur.nome)}</b><span class="tiny faint" style="display:block">${esc([cur.papel,cur.org].filter(Boolean).join(" · "))}</span></span></button><button class="ib" data-a="ligTiraCtt" data-cf="${cf}" aria-label="Desligar contato">${ic("unlink")}</button></div>`
     :`${sug?`<button class="ligsug" data-a="ligPoeCtt" data-cf="${cf}" data-c="${sug.id}">${ic("sparkles")} Ligar a <b>${esc(sug.nome)}</b>? (mesmo nome do dono)</button>`:""}
      <div class="search" style="margin-top:6px">${ic("search")}<input id="ligQ" placeholder="Buscar contato" value="${esc(q||"")}"></div>
      <div class="ligcl">${F.length?F.slice(0,40).map(c=>`<button class="item eddci" style="width:100%" data-a="ligPoeCtt" data-cf="${cf}" data-c="${c.id}"><span class="mb cttav" ${mstyle("ctt")}>${esc(cttIni(c.nome))}</span><span class="ibody"><b>${esc(c.nome)}</b><span class="tiny faint">${esc([c.papel,c.org].filter(Boolean).join(" · "))}</span></span></button>`).join(""):`<div class="small faint">Nenhum contato encontrado. Cadastre em Contatos profissionais.</div>`}</div>`}
   <div class="grp" style="margin-top:16px">${ic("file-text")} Usada nos editais</div>
   ${anos.length?anos.map(y=>`<div class="tiny faint" style="margin:8px 2px 4px;font-weight:800">${y}</div><div class="wrap-row">${edsDoAno(y).map(e=>{const on=(l.eds||[]).includes(e.id);
      return `<button class="chip ligchip${on?" on":""}" data-a="ligEd" data-cf="${cf}" data-ed="${e.id}" aria-pressed="${on}">${on?ic("check"):""} ${esc(e.nome)}</button>`;}).join("")}</div>`).join("")
     :`<div class="small faint">Nenhum edital cadastrado ainda.</div>`}
   <div class="btns" style="margin-top:16px"><button class="btn full" data-a="ligVolta" data-cf="${cf}">${ic("check")} Pronto</button></div>`,
  s=>{const i=s.querySelector("#ligQ");if(i)i.addEventListener("input",()=>{clearTimeout(i._t);i._t=setTimeout(()=>{ligSheet(cf,i.value);const n=$("ligQ");if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length);}},180);});});}
ACT.ligVolta=el=>{const x=ligConta(el.dataset.cf);if(x)cfForm(x);else closeSheet();};
ACT.ligPoeCtt=el=>{const c=getD(el.dataset.c);ligGravar(el.dataset.cf,{ctt:el.dataset.c});toast("link","Conta ligada",c?c.nome:"");ligSheet(el.dataset.cf,"");rr();};
ACT.ligTiraCtt=el=>{ligGravar(el.dataset.cf,{ctt:""});ligSheet(el.dataset.cf,"");rr();};
ACT.ligEd=el=>{const cf=el.dataset.cf,eid=el.dataset.ed,l=ligDe(cf)||{eds:[]};const s=new Set(l.eds||[]);s.has(eid)?s.delete(eid):s.add(eid);
  ligGravar(cf,{eds:[...s]});const y=$("sheet")?$("sheet").querySelector(".in").scrollTop:0;ligSheet(cf,"");const n=$("sheet");if(n)n.querySelector(".in").scrollTop=y;rr();};

/* selo no cartão da conta (tela por pessoa) */
if(typeof cf78Conta==="function"){const _c78=cf78Conta;cf78Conta=function(x){let h=_c78.apply(this,arguments);try{const{c,E}=ligResumo(x.id);if(!c&&!E.length)return h;
  const tag=`<button class="ligtag" data-a="ligAbrir" data-cf="${x.id}">${c?`${ic("users")} ${esc(eddPrimeiro(c.nome))}`:""}${E.length?`${ic("file-text")} ${E.length} ${E.length===1?"edital":"editais"}`:""}</button>`;
  const k=h.lastIndexOf("</div>");if(k>0)h=h.slice(0,k)+tag+h.slice(k);}catch(e){}return h;};}

/* ---------- 2. no contato: os acessos dele ---------- */
const _cttLig=cttSheet;
cttSheet=function(c){_cttLig.apply(this,arguments);if(!c)return;const s=$("sheet");if(!s)return;const L=ligDoCtt(c.id);
  const add=ligAberto()?`<button class="btn ghost full" data-a="ligAddCtt" data-c="${c.id}">${ic("link")} Ligar uma conta do cofre</button>`:"";
  const h=ligBloco("Acessos de "+eddPrimeiro(c.nome),L,"ctt",add);
  const alvo=s.querySelector("#ctL"),lab=alvo?alvo.closest("label"):null;
  if(lab)lab.insertAdjacentHTML("beforebegin",h);else s.querySelector(".in")?.insertAdjacentHTML("beforeend",h);};

/* ---------- 3. no edital (ficha da pessoa/projeto): acessos ---------- */
const _ppLig=ppSheet;
ppSheet=function(eid,i){_ppLig.apply(this,arguments);const e=getD(eid);if(!e||!e.pess||!e.pess[i])return;const p=e.pess[i];const s=$("sheet");if(!s)return;
  const dir=ligDoEd(e.id),viaC=p.ctt?ligDoCtt(p.ctt).filter(l=>!dir.includes(l)):[];
  const outros=(e.pess||[]).filter((q,k)=>k!==i&&q.ctt).map(q=>getD(q.ctt)).filter(Boolean);
  let h=ligBloco("Acessos deste edital",dir,"ed",ligAberto()?`<button class="btn ghost full" data-a="ligAddEd" data-ed="${e.id}" data-i="${i}">${ic("link")} Ligar uma conta do cofre a este edital</button>`:"");
  if(viaC.length){const c=getD(p.ctt);h+=ligBloco("Outros acessos de "+eddPrimeiro(c?c.nome:""),viaC,"ed","");}
  if(outros.length)h+=`<div class="ligbox"><div class="grp" style="margin-top:14px">${ic("users")} Pessoas neste edital</div><div class="wrap-row">${outros.map(c=>`<button class="chip" data-a="eddVerCtt" data-id="${c.id}">${esc(c.nome)}</button>`).join("")}</div></div>`;
  const b=s.querySelector(".eddbloco");if(b)b.insertAdjacentHTML("afterend",h);else s.querySelector(".in")?.insertAdjacentHTML("beforeend",h);};

/* escolher uma conta do cofre (para edital ou contato) */
function ligEscolher(titulo,volta,acao,q,marcadas){
  if(!ligAberto())return toast("lock","Cofre trancado","Destranque para escolher a conta.");
  const nq=normTxt(q||""),I=CF.d.itens.slice().sort((a,b)=>String(a.nome||"").localeCompare(String(b.nome||""),"pt-BR"));
  const F=nq?I.filter(x=>normTxt([x.nome,x.dono,x.login,x.cidade].join(" ")).includes(nq)):I;
  sheet(`<button class="eddvolta" data-a="ligEscVolta">${ic("chevron-left")} Voltar</button><h2>${esc(titulo)}</h2>
   <div class="search">${ic("search")}<input id="ligEQ" placeholder="Buscar conta, pessoa ou login" value="${esc(q||"")}"></div>
   <div style="margin-top:8px">${F.slice(0,60).map(x=>{const on=marcadas.has(x.id);return `<button class="item eddci" style="width:100%" data-a="ligEscolhe" data-cf="${x.id}" aria-pressed="${on}"><span class="mb" ${mstyle("senhas")}>${ic(on?"check":"key-round")}</span><span class="ibody"><b>${esc(ligNomeConta(x))}</b><span class="tiny faint">${esc([x.dono,x.login].filter(Boolean).join(" · "))}</span></span></button>`;}).join("")||`<div class="small faint">Nada encontrado.</div>`}</div>`,
  s=>{LIG_ESC={volta,acao,titulo,marcadas};const i=s.querySelector("#ligEQ");if(i){if(matchMedia("(hover:hover)").matches)i.focus();i.addEventListener("input",()=>{clearTimeout(i._t);i._t=setTimeout(()=>{ligEscolher(titulo,volta,acao,i.value,marcadas);const n=$("ligEQ");if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length);}},180);});}});}
let LIG_ESC=null;
ACT.ligEscVolta=()=>{if(LIG_ESC)LIG_ESC.volta();else closeSheet();};
ACT.ligEscolhe=el=>{if(!LIG_ESC)return;LIG_ESC.acao(el.dataset.cf);rr();LIG_ESC.volta();};
ACT.ligAddEd=el=>{const eid=el.dataset.ed,i=+el.dataset.i,e=getD(eid);if(!e)return;
  ligEscolher("Conta usada em "+e.nome,()=>ppSheet(eid,i),cf=>{const l=ligDe(cf)||{eds:[]};const s=new Set(l.eds||[]);s.has(eid)?s.delete(eid):s.add(eid);ligGravar(cf,{eds:[...s]});toast("link",s.has(eid)?"Acesso ligado ao edital":"Acesso desligado",e.nome);},"",new Set(ligDoEd(eid).map(l=>l.cf)));};
ACT.ligAddCtt=el=>{const cid=el.dataset.c,c=getD(cid);if(!c)return;
  ligEscolher("Conta de "+c.nome,()=>cttSheet(getD(cid)),cf=>{const l=ligDe(cf);const tira=l&&l.ctt===cid;ligGravar(cf,{ctt:tira?"":cid});toast("link",tira?"Conta desligada":"Conta ligada",c.nome);},"",new Set(ligDoCtt(cid).map(l=>l.cf)));};
