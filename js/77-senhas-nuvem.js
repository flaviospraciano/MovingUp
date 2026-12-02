"use strict";
/* ======================================================================
   SENHAS v5.9 — cofre na nuvem, de alto padrão
   1. O cofre mora na sua conta do Firebase (users/{uid}/docs/cofre), cifrado
      com AES-256-GCM. Abre em qualquer aparelho, sempre com a senha-mestra.
   2. Senha-mestra padrão: "darthvader11". Não existe outro jeito de entrar.
      Um cofre antigo é recifrado com a senha padrão na primeira abertura.
   3. Sincronização segura entre aparelhos: antes de gravar, o app junta as
      mudanças que chegaram de outro aparelho, conta por conta (nada é
      sobrescrito). Exclusões também viajam entre os aparelhos.
   4. Se a senha-mestra for trocada ou o cofre for zerado em outro aparelho,
      este aparelho tranca na hora e pede a senha de novo.
   5. Tentativas erradas seguidas: espera crescente (anti-chute).
   6. Botão "Excluir todas as senhas": apaga tudo, na nuvem e em todos os
      aparelhos, e recomeça do zero com a senha padrão.
   ====================================================================== */
Object.assign(ICONS,{"cloud":'<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',"cloud-off":'<path d="m2 2 20 20"/><path d="M5.78 5.78A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.31-.19"/><path d="M21.53 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7 7 0 0 0 10.37 5.2"/>'});
const CF77_PADRAO="darthvader11";
Object.assign(CF,{base:null,gen:null,snap:null,sinc:"",sincT:0,puxando:false,erros:ls43.get("mu_cf_erros",{n:0,ate:0})});

/* ---------- utilidades ---------- */
const cf77Snap=d=>{const m={};(d.itens||[]).forEach(x=>{m[x.id]=JSON.stringify(x);});return m;};
const cf77Hora=t=>new Date(t).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
const cf77Nuvem=()=>!!(DB.be&&DB.be.kind==="firebase");
function cf77Norm(d){d=d||{};d.itens=Array.isArray(d.itens)?d.itens:[];d.del=d.del&&typeof d.del==="object"?d.del:{};return d;}
/* junta duas versões do cofre, conta por conta: vale a mudança mais recente */
function cf77Junta(a,b){a=cf77Norm(a);b=cf77Norm(b);const del=Object.assign({},b.del);
  Object.entries(a.del).forEach(([k,t])=>{if(!del[k]||del[k]<t)del[k]=t;});
  const m=new Map();[...b.itens,...a.itens].forEach(x=>{const y=m.get(x.id);if(!y||(x.at||0)>=(y.at||0))m.set(x.id,x);});
  const lim=Date.now()-180*864e5;Object.keys(del).forEach(k=>{if(del[k]<lim)delete del[k];});
  return{itens:[...m.values()].filter(x=>!(del[x.id]&&del[x.id]>=(x.at||0))),del};}
/* marca o que mudou desde a última sincronização */
function cf77Carimba(){const now=Date.now(),S=CF.snap||{},vivos=new Set();cf77Norm(CF.d);
  CF.d.itens.forEach(x=>{vivos.add(x.id);if(S[x.id]!==JSON.stringify(x))x.at=now;});
  Object.keys(S).forEach(id=>{if(!vivos.has(id))CF.d.del[id]=now;});}
function cf77Status(s){CF.sinc=s;CF.sincT=Date.now();const e=$("cf77st");if(e)e.outerHTML=cf77StatusHTML();}
function cf77StatusHTML(){const s=CF.sinc;
  if(!cf77Nuvem())return `<span id="cf77st" class="cf77st no">${ic("triangle-alert")} Sem login na nuvem: o cofre fica só neste aparelho</span>`;
  if(s==="ok")return `<span id="cf77st" class="cf77st ok">${ic("cloud")} Salvo na nuvem às ${cf77Hora(CF.sincT)}</span>`;
  if(s==="env")return `<span id="cf77st" class="cf77st">${ic("refresh-cw")} Enviando para a nuvem…</span>`;
  if(s==="off")return `<span id="cf77st" class="cf77st no">${ic("cloud-off")} Sem internet: envia sozinho quando voltar</span>`;
  return `<span id="cf77st" class="cf77st ok">${ic("cloud")} Sincronizado com a nuvem</span>`;}

/* ---------- gravar: junta com a nuvem antes, nunca sobrescreve outro aparelho ---------- */
async function cf77Puxa(){const D=cfDoc();if(!CF.key||!D)return true;
  if(D.gen!==CF.gen){cfTravar("O cofre foi zerado em outro aparelho");return false;}
  if(D.u===CF.base)return true;
  let r;try{r=await cfDecifrar(CF.key,D);}catch(e){cfTravar("A senha-mestra foi trocada em outro aparelho");return false;}
  cf77Carimba();CF.d=cf77Junta(CF.d,r);CF.snap=cf77Snap(r);CF.base=D.u;return true;}
cfGravar=async function(){const D=cfDoc();if(!CF.key||!D||!CF.d)return;
  if(!(await cf77Puxa()))return;cf77Carimba();
  const e=await cfCifrar(CF.key,CF.d);const doc=Object.assign(D,e,{n:CF.d.itens.length,v:2});doc.u=Date.now();DB.docs.set(doc.id,doc);
  CF.base=doc.u;CF.snap=cf77Snap(CF.d);
  if(!DB.be)return;cf77Status("env");const tm=setTimeout(()=>{if(CF.sinc==="env")cf77Status("off");},6000);
  try{await DB.be.put(doc);clearTimeout(tm);cf77Status("ok");}catch(x){clearTimeout(tm);cf77Status("off");saveErr(x);}};

/* mudança chegou de outro aparelho com o cofre aberto: junta e redesenha */
async function cf77Atualiza(){if(CF.puxando||!CF.key)return;CF.puxando=true;
  try{const ok=await cf77Puxa();if(ok&&VIEW.v==="senhas"&&$("sheet").classList.contains("hidden"))rr();}finally{CF.puxando=false;}}

/* ---------- criar / abrir ---------- */
async function cf77Cria(motivo,auto){if(CF.criando)return;CF.criando=true;
  try{/* antes de criar, confere no servidor: o cofre pode já existir e só não ter chegado a este aparelho */
    if(auto&&cf77Nuvem()&&typeof FDB!=="undefined"&&FDB){try{const r=await FDB.collection("users").doc(FUID).collection("docs").doc("cofre").get({source:"server"});
        if(r.exists){DB.docs.set("cofre",r.data());return;}}
      catch(e){CF.semRede=1;return;}}
    CF.semRede=0;const salt=crypto.getRandomValues(new Uint8Array(16)),key=await cfDerivar(CF77_PADRAO,salt),d={itens:[],del:{}},gen=nid();
    const enc=await cfCifrar(key,d);const D=save({id:"cofre",c:"single",v:2,gen,padrao:1,salt:b64(salt),n:0,...enc});
    CF.key=null;CF.d=null;CF.base=D.u;cf77Status("ok");if(motivo)toast("shield-check",motivo,"Entre com a senha-mestra padrão.");}
  finally{CF.criando=false;if(VIEW.v==="senhas")rr();}}
ACT.cfCriar=()=>cf77Cria("Cofre criado na nuvem");
const cf77Espera=()=>Math.max(0,Math.ceil(((CF.erros.ate||0)-Date.now())/1000));
ACT.cfAbrir=async()=>{const i=$("cfM"),D=cfDoc(),er=$("cfErr");if(!i||!D)return;const s=i.value;if(!s)return;
  const w=cf77Espera();if(w){if(er)er.textContent=`Muitas tentativas. Aguarde ${w} s.`;return;}
  if(er)er.textContent="Abrindo…";const b=document.querySelector('[data-a="cfAbrir"].btn');if(b)b.disabled=true;
  try{const key=await cfDerivar(s,ub64(D.salt));const d=cf77Norm(await cfDecifrar(key,D));
    CF.erros={n:0,ate:0};ls43.set("mu_cf_erros",CF.erros);
    CF.key=key;CF.d=d;CF.gen=D.gen;CF.base=D.u;CF.snap=cf77Snap(d);CF.sinc="";
    /* cofre antigo: passa a usar a senha-mestra padrão */
    if(!D.padrao&&s!==CF77_PADRAO){const salt=crypto.getRandomValues(new Uint8Array(16));CF.key=await cfDerivar(CF77_PADRAO,salt);D.salt=b64(salt);D.padrao=1;
      if(!D.gen){D.gen=nid();CF.gen=D.gen;}await cfGravar();toast("key-round","Senha-mestra atualizada","A partir de agora, use a senha padrão em todos os aparelhos.");}
    else if(!D.padrao||!D.gen){D.padrao=1;if(!D.gen){D.gen=nid();CF.gen=D.gen;}await cfGravar();}
    rr();}
  catch(e){CF.erros.n=(CF.erros.n||0)+1;if(CF.erros.n>=5)CF.erros.ate=Date.now()+Math.min(300,15*2**(CF.erros.n-5))*1000;ls43.set("mu_cf_erros",CF.erros);
    if(b)b.disabled=false;const w2=cf77Espera();if(er)er.textContent=w2?`Senha-mestra incorreta. Aguarde ${w2} s para tentar de novo.`:`Senha-mestra incorreta${CF.erros.n>=3?` (${CF.erros.n}ª tentativa)`:""}.`;
    i.value="";i.focus();const c=i.closest(".cfpw");if(c){c.classList.remove("cf77treme");void c.offsetWidth;c.classList.add("cf77treme");}
    try{navigator.vibrate&&navigator.vibrate([60,40,60]);}catch(x){}}};
const _trav77=cfTravar;cfTravar=function(msg){_trav77(msg);CF.base=null;CF.snap=null;CF.gen=null;};

/* trocar a senha-mestra: confere a atual antes */
ACT.cfTroca=()=>{sheet(`<h2>${ic("refresh-cw")} Trocar senha-mestra</h2><p class="small muted">A troca vale para todos os aparelhos. Os outros trancam na hora e passam a pedir a nova.</p>
  <label class="fld"><span>Senha-mestra atual</span><input id="ct0" type="password" autocomplete="current-password"></label>
  <label class="fld"><span>Nova senha-mestra</span><input id="ct1" type="password" autocomplete="new-password" data-in="cfForcaM"></label><div class="cfbar big"><i id="cmBar"></i></div><p class="tiny" id="cmTx"></p>
  <label class="fld"><span>Repita a nova</span><input id="ct2" type="password" autocomplete="new-password"></label>
  <div class="btns"><button class="btn full" id="ctOk">${ic("check")} Trocar</button><button class="btn ghost full" data-a="close">Cancelar</button></div>`,s=>{
  s.querySelector("#ctOk").onclick=async ev=>{const D=cfDoc(),a0=s.querySelector("#ct0").value,a=s.querySelector("#ct1").value;
    try{await cfDecifrar(await cfDerivar(a0,ub64(D.salt)),D);}catch(e){return toast("triangle-alert","Senha-mestra atual incorreta","");}
    if(a.length<8)return toast("triangle-alert","Use pelo menos 8 caracteres","");if(a!==s.querySelector("#ct2").value)return toast("triangle-alert","As senhas não conferem","");
    ev.currentTarget.disabled=true;if(!(await cf77Puxa()))return closeSheet();
    const salt=crypto.getRandomValues(new Uint8Array(16));CF.key=await cfDerivar(a,salt);D.salt=b64(salt);D.padrao=1;await cfGravar();closeSheet();rr();
    toast("shield-check","Senha-mestra trocada","Use a nova em todos os aparelhos.");};});};

/* ---------- excluir todas as senhas e recomeçar do zero ---------- */
ACT.cf77Zerar=()=>{const n=CF.d?CF.d.itens.length:(cfDoc()?cfDoc().n||0:0);
  sheet(`<h2 style="color:var(--no)">${ic("trash-2")} Excluir todas as senhas</h2>
   <p class="small">Isto apaga <b>${n} ${n===1?"conta":"contas"}</b> do cofre, na nuvem e em <b>todos os aparelhos</b>. Não tem como desfazer.</p>
   <p class="small muted">O cofre recomeça vazio e a senha-mestra volta a ser a padrão.</p>
   <label class="fld"><span>Para confirmar, digite <b>EXCLUIR</b></span><input id="czT" autocomplete="off" autocapitalize="characters" spellcheck="false" data-in="cf77ZerOk" placeholder="EXCLUIR"></label>
   <div class="btns"><button class="btn danger full" id="czOk" disabled>${ic("trash-2")} Excluir tudo e recomeçar</button><button class="btn ghost full" data-a="close">Cancelar</button></div>`,s=>{
   s.querySelector("#czOk").onclick=async ev=>{if(s.querySelector("#czT").value.trim().toUpperCase()!=="EXCLUIR")return;ev.currentTarget.disabled=true;
     _trav77("");CF.base=CF.snap=CF.gen=null;CF.q="";CF.cat="";CF.erros={n:0,ate:0};ls43.set("mu_cf_erros",CF.erros);closeSheet();
     await cf77Cria("Cofre zerado");toast("trash-2","Todas as senhas foram excluídas","O cofre recomeçou do zero, em todos os aparelhos.");};});};
CH.cf77ZerOk=el=>{const b=$("czOk");if(b)b.disabled=el.value.trim().toUpperCase()!=="EXCLUIR";};

/* ---------- tela ---------- */
const _vsen77=VIEWS.senhas;
VIEWS.senhas=function(){const D=cfDoc();
  if(!D){if(CF.semRede)return `<div class="app">${topbar("Senhas","senhas","")}<div class="cfhero"><div class="cflock">${ic("cloud-off")}</div><h2>Sem internet</h2><p class="small muted">Para abrir o cofre pela primeira vez neste aparelho, ele precisa buscar suas senhas na nuvem.</p><button class="btn full" data-a="cf77Tenta">${ic("refresh-cw")} Tentar de novo</button></div></div>`;
    if(DB.be&&!CF.criando)setTimeout(()=>cf77Cria("",true),0);
    return `<div class="app">${topbar("Senhas","senhas","")}<div class="cfhero"><div class="cflock">${ic("cloud")}</div><h2>Buscando seu cofre…</h2><p class="small muted">Conferindo a sua conta na nuvem.</p></div></div>`;}
  if(CF.key&&(D.gen!==CF.gen||D.u!==CF.base))setTimeout(cf77Atualiza,0);
  if(!CF.key){const w=cf77Espera();
    after(()=>{const i=$("cfM");if(i&&matchMedia("(hover:hover)").matches)i.focus();});
    return `<div class="app">${topbar("Senhas","senhas","")}<div class="cfhero cf77hero"><div class="cflock">${ic("lock")}</div><h2>Cofre de senhas</h2>
     <p class="small muted">${D.n||0} ${D.n===1?"conta guardada":"contas guardadas"} na nuvem · digite a senha-mestra para abrir</p>
     <form class="cfpw" onsubmit="return false"><input type="text" name="username" value="Moving Up · cofre" autocomplete="username" hidden><input id="cfM" type="password" autocomplete="current-password" placeholder="Senha-mestra" data-enter="cfAbrir" aria-label="Senha-mestra" ${w?"disabled":""}><button class="btn" data-a="cfAbrir" aria-label="Abrir o cofre" ${w?"disabled":""}>${ic("lock-open")}</button></form>
     <p class="tiny" id="cfErr" style="margin-top:10px;color:var(--no);min-height:1.2em">${w?`Muitas tentativas. Aguarde ${w} s.`:""}</p>
     <ul class="cfbul"><li>${ic("cloud")} Guardado na sua conta: abre em qualquer aparelho</li><li>${ic("shield-check")} Cifrado com AES-256 antes de sair do aparelho</li><li>${ic("lock")} Só entra com a senha-mestra</li></ul>
     <button class="lnk small" style="margin-top:14px;color:var(--no)" data-a="cf77Zerar">${ic("trash-2")} Esqueci a senha-mestra · excluir tudo e recomeçar</button></div></div>`;}
  let h=_vsen77.apply(this,arguments);
  const painel=`<div class="card cf77painel"><div class="cf77top">${cf77StatusHTML()}</div>
    <div class="cf77acoes"><button class="btn ghost sm" data-a="cf45Importar">${ic("clipboard-paste")} Importar do Notion</button><button class="btn ghost sm" data-a="cfImport">${ic("clipboard-list")} Importar em lote</button>
    <button class="btn ghost sm" data-a="cfTroca">${ic("refresh-cw")} Trocar senha-mestra</button><button class="btn ghost sm" data-a="cfTravar">${ic("lock")} Trancar agora</button></div>
    <button class="btn danger full cf77zera" data-a="cf77Zerar">${ic("trash-2")} Excluir todas as senhas</button>
    <p class="tiny faint" style="text-align:center;margin:10px 0 0">${ic("lock")} Cifrado com AES-256 e salvo na sua conta · tranca sozinho após 30 min sem uso · a área de transferência é limpa em 45 s</p></div>`;
  const re=/<div class="row" style="gap:8px;margin-top:16px;flex-wrap:wrap"><button class="btn ghost sm" data-a="cfTroca">[\s\S]*?<\/p>/;
  h=re.test(h)?h.replace(re,painel):h.replace(/<\/div>(\s*<button[^>]*class="fab)/,painel+"</div>$1");
  return h;};

/* estilos do cofre na nuvem */
(function(){const st=document.createElement("style");st.textContent=`
.cf77painel{margin-top:18px;padding:14px}
.cf77top{display:flex;justify-content:center;margin-bottom:10px}
.cf77st{display:inline-flex;align-items:center;gap:6px;font-size:.78rem;font-weight:700;padding:5px 11px;border-radius:999px;background:var(--sf2);color:var(--faint)}
.cf77st.ok{color:#15803D;background:color-mix(in srgb,#15803D 12%,var(--sf))}
.cf77st.no{color:var(--no);background:color-mix(in srgb,var(--no) 12%,var(--sf))}
.cf77st .i{width:14px;height:14px}
.cf77acoes{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.cf77acoes .btn{justify-content:center}
.cf77zera{margin-top:12px}
.cf77hero .cfbul{margin-top:16px}
.cf77treme{animation:cf77t .35s}
@keyframes cf77t{20%,60%{transform:translateX(-7px)}40%,80%{transform:translateX(7px)}}`;document.head.appendChild(st);})();
ACT.cf77Tenta=()=>{CF.semRede=0;rr();};

/* ---------- CPF/CNPJ sempre padronizado: 000.000.000-00 e 00.000.000/0000-00 ---------- */
function cf77FmtDoc(v){const s=String(v||"").trim(),d=s.replace(/\D/g,"");
  if(d.length===11)return d.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/,"$1.$2.$3-$4");
  if(d.length===14)return d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,"$1.$2.$3/$4-$5");
  return s;}
/* formata enquanto digita (só depois de completar os números) */
CH.cf77Doc=el=>{const f=cf77FmtDoc(el.value);if(f!==el.value.trim()&&/\D/.test(f))el.value=f;};
document.addEventListener("input",e=>{if(e.target&&e.target.id==="cfDoc")CH.cf77Doc(e.target);});
document.addEventListener("focusout",e=>{if(e.target&&e.target.id==="cfDoc")e.target.value=cf77FmtDoc(e.target.value);});
/* toda gravação (formulário, importação, contas antigas) sai padronizada */
const _grav77=cfGravar;cfGravar=async function(){if(CF.d&&CF.d.itens)CF.d.itens.forEach(x=>{if(x.doc){const f=cf77FmtDoc(x.doc);if(f!==x.doc)x.doc=f;}});return _grav77.apply(this,arguments);};
/* ao abrir o cofre, ajusta os CPFs que já estavam guardados fora do padrão */
const _abr77=ACT.cfAbrir;ACT.cfAbrir=async function(){await _abr77.apply(this,arguments);
  if(CF.key&&CF.d&&CF.d.itens.some(x=>x.doc&&cf77FmtDoc(x.doc)!==x.doc)){await cfGravar();rr();}};
