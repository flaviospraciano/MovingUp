"use strict";
/* ======================================================================
   AJUSTES v44
   1. Jarvis cobra: 2 dias ou mais sem meditação, Kegel, foco, leitura da Bíblia ou ritual de
      manifestação; lembretes de hoje que já passaram da hora e não foram feitos; foco do dia.
      Aparece no Início, em avisos ao longo do dia (app aberto) e no celular (push, se ligado).
   2. Sai o bloco "Vida profissional".
   3. Gasto rápido fica logo no topo do Início (ver js/10-pro.js).
   4. Senhas: importar em lote. Cola o texto do Notion (ou de qualquer lugar) e o app separa
      cada conta, descobre e-mail, senha e site, e coloca cada uma no bloco certo.
   ====================================================================== */
const ls44={get:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};

/* ---------- 2. sem "Vida profissional" ---------- */
(()=>{try{MOD_GROUPS.forEach(g=>{g[1]=g[1].filter(k=>k!=="prof");});
  for(let i=MOD_GROUPS.length-1;i>=0;i--)if(!MOD_GROUPS[i][1].length)MOD_GROUPS.splice(i,1);
  const U=ls44.get("mu_uso",null);if(U&&U.prof){delete U.prof;ls44.set("mu_uso",U);}}catch(e){}})();

/* ---------- 1. COBRANÇAS DO JARVIS ---------- */
const COB_ROT=[
  {k:"med",n:"Meditação",ic:"wind",v:{v:"med"},msg:"10 minutos de silêncio. Só isso."},
  {k:"kegel",n:"Kegel",ic:"activity",v:{v:"kegel"},msg:"Leva 5 minutos e ninguém vê."},
  {k:"foco",n:"Momento de foco",ic:"timer",foco:1,msg:"25 minutos numa coisa só, celular longe."},
  {k:"bib",n:"Leitura da Bíblia",ic:"book-heart",v:{v:"trk",k:"bib"},msg:"Um capítulo hoje já reabre o hábito."},
  {k:"man",n:"Ritual de manifestação",ic:"sparkles",v:{v:"manif"},msg:"Faça o ritual antes de dormir."}];
const cobDias=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
function cobUltimo(k){let u="";
  if(k==="foco")all("dia").forEach(x=>{if((+x.foco||0)>0&&x.d>u)u=x.d;});
  else all("trk").forEach(x=>{if(x.k===k&&x.d>u)u=x.d;});
  return u;}
function cobFeitoHoje(k){const t=TODAY();return k==="foco"?((getD("dia_"+t)||{}).foco||0)>0:all("trk").some(x=>x.k===k&&x.d===t);}
/* rotinas atrasadas: passou 2 dias ou mais sem fazer (e não fez hoje) */
function cobRotinas(){const t=TODAY(),L=[];
  COB_ROT.forEach(r=>{if(cobFeitoHoje(r.k))return;const u=cobUltimo(r.k);const d=u?cobDias(u,t):null;
    if(d==null||d>=2)L.push({...r,dias:d,ult:u});});
  return L.sort((a,b)=>(b.dias==null?999:b.dias)-(a.dias==null?999:a.dias));}
/* lembretes de hoje que já passaram da hora e não foram concluídos */
function cobLembretes(){const now=new Date(),t=TODAY(),L=[];
  all("rem").forEach(r=>{if(r.feito)return;let w=null;try{w=lastOcc(r,now);}catch(e){}if(!w)return;
    const d=iso(w);if(d!==t&&!(r.rep===""||!r.rep))return; /* repetidos: só a vez de hoje */
    if(d<addDays(t,-7))return;L.push({r,w});});
  return L.sort((a,b)=>a.w-b.w);}
/* foco do dia: depois das 10h, sem nenhum minuto de foco */
const cobFocoPendente=()=>new Date().getHours()>=10&&!cobFeitoHoje("foco");
function cobTxtDias(x){return x.dias==null?"ainda sem registro":x.dias+" dias sem fazer";}

function secCobra(){if(ls44.get("mu_cob_x_"+TODAY(),false))return "";
  const R=cobRotinas(),M=cobLembretes(),foco=cobFocoPendente()&&!R.some(x=>x.k==="foco");
  if(!R.length&&!M.length&&!foco)return "";
  const linha=(i,t,s,a)=>`<button class="item" style="width:100%;text-align:left" ${a}><span class="mb" style="width:32px;height:32px;border-radius:10px">${ic(i)}</span><span class="grow"><b>${esc(t)}</b><span class="tiny muted" style="display:block">${esc(s)}</span></span>${ic("chevron-right")}</button>`;
  let h=`<div class="card" style="margin-top:10px;border:1.5px solid var(--no,#DC2626)"><div class="row"><span class="mb" style="width:34px;height:34px;border-radius:10px">${ic("audio-lines")}</span><b class="grow">Jarvis está cobrando</b><button class="lk small" data-a="cobOcultar">Hoje não</button></div>`;
  R.forEach(x=>{h+=linha(x.ic,x.n+" · "+cobTxtDias(x),x.msg,x.foco?`data-a="focoGo" data-m="25"`:`data-a="go" data-v="${gv(x.v)}"`);});
  if(foco)h+=linha("timer","Momento de foco de hoje","Ainda não teve foco hoje. Bora 25 minutos?",`data-a="focoGo" data-m="25"`);
  M.slice(0,6).forEach(({r,w})=>{h+=linha("alarm-clock",r.t,"Era para "+pad(w.getHours())+":"+pad(w.getMinutes())+(iso(w)!==TODAY()?" de "+fdate(iso(w)):"")+" · toque para concluir",`data-a="remDone" data-id="${r.id}"`);});
  if(M.length>6)h+=`<button class="lk small" data-a="go" data-v="${gv({v:"lemb"})}">+${M.length-6} lembretes pendentes</button>`;
  return h+`</div>`;}
ACT.cobOcultar=()=>{ls44.set("mu_cob_x_"+TODAY(),true);rr();};

/* ao longo do dia, com o app aberto: um aviso por item a cada 3 horas, das 8h às 22h */
function cobAvisar(){try{if(!DB.be)return;const h=new Date().getHours();if(h<8||h>=22)return;
  const visto=ls44.get("mu_cob_visto",{}),agora=Date.now(),fila=[];
  cobRotinas().forEach(x=>fila.push(["r_"+x.k,x.n+": "+cobTxtDias(x),x.msg]));
  if(cobFocoPendente())fila.push(["foco","Cadê o foco de hoje?","25 minutos numa coisa só. Toque no Início para começar."]);
  cobLembretes().forEach(({r})=>fila.push(["l_"+r.id,"Ainda não fez: "+r.t,"Está nos seus lembretes de hoje."]));
  const x=fila.find(f=>!visto[f[0]]||agora-visto[f[0]]>3*3600e3);if(!x)return;
  visto[x[0]]=agora;Object.keys(visto).forEach(k=>{if(agora-visto[k]>2*864e5)delete visto[k];});ls44.set("mu_cob_visto",visto);
  toast("audio-lines","Jarvis: "+x[1],x[2]);}catch(e){}}
setTimeout(cobAvisar,20000);setInterval(cobAvisar,20*60000);

/* no celular (push): entra na mesma fila dos outros avisos */
if(typeof pushFila==="function"){const _pf44=pushFila;pushFila=function(){const F=_pf44.apply(this,arguments);try{
  const now=Date.now(),t=TODAY(),am=addDays(t,1);
  const add=(k,at,tt,b)=>{if(at>now+60000)F.push({k,at:Math.round(at),t:String(tt).slice(0,120),b:String(b||"").slice(0,240),rep:""});};
  /* rotinas: amanhã já vai estar atrasada? avisa no meio do dia e à noite */
  COB_ROT.forEach(r=>{if(cobFeitoHoje(r.k))return;const u=cobUltimo(r.k),d=u?cobDias(u,t):99;
    if(d>=2){add("cob_"+r.k+"_1",pushEm(t,"12:30"),"Jarvis: "+r.n+" · "+(u?d+" dias sem fazer":"ainda sem registro"),r.msg);
      add("cob_"+r.k+"_2",pushEm(t,"19:30"),"Jarvis: hoje ainda dá tempo de "+r.n.toLowerCase(),r.msg);}
    else if(d===1)add("cob_"+r.k+"_3",pushEm(t,"20:00"),"Amanhã faz 2 dias sem "+r.n.toLowerCase(),"Faz hoje e mantém a sequência. "+r.msg);});
  if(!cobFeitoHoje("foco")){add("cob_foco_a",pushEm(t,"10:30"),"Jarvis: hora do foco","25 minutos numa coisa só, celular longe.");add("cob_foco_b",pushEm(t,"15:30"),"Jarvis: ainda sem foco hoje","Abra o Moving Up e comece uma sessão de 25 minutos.");}
  /* lembretes que passaram da hora: cobra de novo 2 h depois (até as 22h) */
  all("rem").forEach(r=>{if(r.feito)return;let w=null;try{w=lastOcc(r,new Date());}catch(e){}if(!w||iso(w)!==t)return;
    let at=w.getTime()+2*3600e3;const lim=pushEm(t,"22:00");while(at<=now+60000&&at<lim)at+=2*3600e3;if(at<lim)add("remcob_"+r.id,at,"Jarvis: ainda não fez · "+r.t,"Estava nos seus lembretes de hoje.");});
  /* amanhã cedo, um resumo do que ficou atrasado */
  add("cob_manha",pushEm(am,"08:15"),"Jarvis: o que está esperando por você","Abra o Moving Up e veja o que está atrasado.");
 }catch(e){console.warn("cob",e);}return F;};}


/* ---------- 4. SENHAS: IMPORTAR EM LOTE ---------- */
const NOTION_SENHAS="https://app.notion.com/p/Senhas-871d70c69a3742d189b4eeaeac5cb0e1";
const IMP_CAT=[
  ["banco",/nubank|ita[uú]|bradesco|caixa|santander|\binter\b|banco|\bbb\b|picpay|mercado ?pago|\bc6\b|sicoob|sicredi|neon|next|pagbank|pagseguro|binance|pix|cart[aã]o|xp |rico|clear|btg|nomad|wise|paypal/],
  ["email",/gmail|outlook|hotmail|yahoo|e-?mail|icloud|proton/],
  ["social",/instagram|insta\b|facebook|face\b|tiktok|twitter|\bx\b|linkedin|whats|youtube|threads|telegram|pinterest|discord|kwai|snapchat/],
  ["gov",/gov|inss|receita|detran|\bsus\b|enem|cnh|prefeitura|serpro|e-?social|fgts|cpf|meu inss|tse|ibge|cebraspe|cesgranrio|fgv|banca|concurso|sefaz|nota fiscal|mapa cultural|secult/],
  ["trab",/prosas|ufc|sigaa|slack|notion|canva|trello|drive|trabalho|edital|zoom|teams|github|firebase|google|strava|chatgpt|openai|claude|adobe|dropbox|wordpress|hostinger|instituto|associa/],
  ["compras",/amazon|shopee|mercado ?livre|magalu|magazine|ifood|aliexpress|shein|uber|99|netflix|spotify|prime|disney|globoplay|hbo|max\b|deezer|steam|playstation|xbox|americanas|casas bahia|rappi|temu|ingresso|sympla/]];
function impCat(nome,url){const n=normTxt((nome||"")+" "+(url||""));for(const [c,re] of IMP_CAT)if(re.test(n))return c;return "outros";}
const IMP_EMAIL=/[^\s:;|,<>()]+@[^\s:;|,<>()]+\.[a-z]{2,}/i;
const IMP_URL=/^(https?:\/\/|www\.)\S+$|^[a-z0-9-]+\.(com|com\.br|br|net|org|gov\.br|app|io)(\/\S*)?$/i;
const IMP_K={login:/^(e-?mail|email|login|usu[aá]rio|user(name)?|conta|cpf|n[uú]mero|telefone|celular|ag[eê]ncia ?\/? ?conta|id)\b/i,
  senha:/^(senha|password|pass|pwd|pw|pin|c[oó]digo|senha de acesso|senha do app)\b/i,url:/^(site|url|link|endere[cç]o)\b/i,
  nota:/^(obs|observa[cç][aã]o|nota|dica|pergunta|resposta|2fa|recupera[cç][aã]o)\b/i,nome:/^(nome|servi[cç]o|plataforma|app|aplicativo|sistema|conta de)\b/i};
const impLimpa=l=>String(l).replace(/^\s*(?:[-*•▪◦·–—>]|\d+\s*[.)-]|\[\s*[xX ]?\s*\]|[☐☑✅✔🔑🔐📧🔒])\s*/u,"").replace(/\*\*/g,"").trim();
/* separa o texto em contas */
function impParse(txt){const out=[];let cur=null;
  const fecha=()=>{if(cur&&(cur.login||cur.senha)){cur.nome=cur.nome||(cur.login?cur.login.split("@")[1]||cur.login:"Conta");out.push(cur);}cur=null;};
  const novo=nome=>{fecha();cur={nome:nome||"",login:"",senha:"",url:"",nota:""};};
  String(txt||"").replace(/\r/g,"").split("\n").forEach(raw=>{const l=impLimpa(raw);
    if(!l){if(cur&&(cur.login||cur.senha))fecha();return;}
    /* "Chave: valor" */
    const kv=/^([^:=]{1,28})\s*[:=]\s*(.*)$/.exec(l);
    if(kv&&!/^https?$/i.test(kv[1].trim())){const k=kv[1].trim(),v=kv[2].trim();
      for(const tipo of ["senha","login","url","nota","nome"])if(IMP_K[tipo].test(k)){
        if(tipo==="nome"){novo(v);return;}
        if(!cur)novo("");
        if(cur[tipo]&&tipo!=="nota"){const n=cur.nome;fecha();novo(n);} /* 2ª conta do mesmo serviço */
        cur[tipo]=tipo==="nota"&&cur.nota?cur.nota+" · "+k+": "+v:(tipo==="nota"&&!IMP_K.nota.test(k)?k+": "+v:v);
        if(tipo==="nota"&&IMP_K.nota.test(k)&&!/^(obs|nota)/i.test(k))cur.nota=(cur.nota&&cur.nota!==v?cur.nota+" · ":"")+k+": "+v;
        return;}
      /* "Instagram: email@x.com senha123" ou "Netflix:" (título) */
      if(!v){novo(k);return;}
      const r=impLinha(v,k);if(r.senha||(r.login&&/\t| \| | - | – | \/ |;/.test(v))){fecha();out.push(r);return;}
      if(IMP_EMAIL.test(v)){novo(k);cur.login=v;return;}
      novo(k);cur.senha=v;return;}
    /* uma linha com tudo: "Netflix - eu@x.com - senha" / tabela copiada (tabs) */
    if(/\t| \| | - | – | \/ |;/.test(l)){const r=impLinha(l);if(r.login&&r.senha||(r.senha&&r.nome)){fecha();out.push(r);return;}}
    if(IMP_EMAIL.test(l)&&l.match(IMP_EMAIL)[0]===l){if(!cur)novo("");if(cur.login){const n=cur.nome;fecha();novo(n);}cur.login=l;return;}
    if(IMP_URL.test(l)){if(!cur)novo("");cur.url=l;return;}
    if(cur&&cur.login&&!cur.senha&&!/\s/.test(l)){cur.senha=l;return;}
    if(cur&&!cur.login&&!cur.senha&&cur.nome&&!/\s/.test(l)&&/\d|[^A-Za-zÀ-ú]/.test(l)){cur.login=l;return;}
    /* senão é o nome de um novo serviço */
    if(l.length<=60)novo(l);});
  fecha();
  out.forEach(x=>{x.nome=x.nome.replace(/[:\-–]+\s*$/,"").trim().slice(0,60);if(!x.url){const m=/([a-z0-9-]+\.(com\.br|gov\.br|com|br|net|org|app|io))\b/i.exec(x.nome);if(m)x.url=m[0];}x.cat=impCat(x.nome,x.url);});
  return out;}
function impLinha(l,nome){const P=l.split(/\t| \| | - | – | \/ |;/).map(s=>s.trim()).filter(Boolean),r={nome:nome||"",login:"",senha:"",url:"",nota:""},R=[];
  P.forEach(p=>{const kv=/^([^:]{1,20}):\s*(.+)$/.exec(p);if(kv){for(const t of ["senha","login","url"])if(IMP_K[t].test(kv[1])){r[t]=kv[2];return;}}
    if(!r.login&&IMP_EMAIL.test(p)&&!/\s/.test(p))r.login=p;else if(!r.url&&IMP_URL.test(p)&&!/@/.test(p))r.url=p;else R.push(p);});
  if(!r.nome&&R.length)r.nome=R.shift();
  if(!r.login&&R.length>=2)r.login=R.shift();
  if(!r.senha&&R.length)r.senha=R.pop();
  if(R.length)r.nota=R.join(" · ");return r;}

let IMP=[];
ACT.cfImport=()=>{if(!CF.key)return toast("lock","Abra o cofre primeiro","Digite a senha-mestra.");IMP=[];
  sheet(`<h2>${ic("clipboard-list")} Importar senhas em lote</h2>
   <p class="muted small" style="margin:4px 0 0">Abra sua página de senhas, selecione tudo (Ctrl+A ou toque longo → Selecionar tudo), copie e cole aqui. O app separa cada conta, acha o e-mail, a senha e o site, e coloca no bloco certo (Bancos, Redes, E-mail…). Você confere antes de salvar.</p>
   <a class="btn ghost full" style="margin-top:10px" href="${NOTION_SENHAS}" target="_blank" rel="noopener">${ic("external-link")} Abrir minha página de senhas no Notion</a>
   <label class="fld"><span>Cole aqui</span><textarea id="impT" class="tall" style="min-height:200px" placeholder="Nubank&#10;email: eu@gmail.com&#10;senha: ****&#10;&#10;Instagram - @meuuser - ****&#10;Netflix: eu@gmail.com / ****"></textarea></label>
   <div class="btns"><button class="btn full" id="impGo">${ic("wand-sparkles")} Organizar</button></div><div id="impR"></div>`,s=>{
   const pv=()=>{const box=s.querySelector("#impR");if(!IMP.length){box.innerHTML=`<div class="note">Não achei nenhuma conta. Confira se tem e-mail ou senha no texto.</div>`;return;}
     const ja=new Set(CF.d.itens.map(x=>normTxt(x.nome)+"|"+normTxt(x.login)));
     box.innerHTML=`<div class="grp" style="margin-top:14px">${IMP.length} contas encontradas<span class="chip">${IMP.filter(x=>x.on).length} marcadas</span></div>`+
      IMP.map((x,i)=>{const dup=ja.has(normTxt(x.nome)+"|"+normTxt(x.login));return `<div class="card" style="padding:10px;margin:6px 0">
       <div class="row" style="gap:8px"><input type="checkbox" data-i="${i}" class="impOn" ${x.on?"checked":""} style="width:auto"><input class="impN" data-i="${i}" value="${esc(x.nome)}" style="flex:1" aria-label="Nome da conta">
       <select class="impC" data-i="${i}" style="width:auto">${CF_CATS.map(c=>`<option value="${c[0]}" ${c[0]===x.cat?"selected":""}>${esc(c[1])}</option>`).join("")}</select></div>
       <div class="tiny muted" style="margin-top:6px">${ic("at-sign")} ${esc(x.login||"sem login")} · ${ic("key-round")} ${x.senha?"•".repeat(Math.min(10,x.senha.length))+" ("+x.senha.length+")":"sem senha"}${x.url?" · "+esc(x.url):""}${dup?` · <b style="color:var(--no)">já está no cofre (atualiza)</b>`:""}</div></div>`;}).join("")+
      `<div class="btns"><button class="btn full" id="impOk">${ic("check")} Guardar no cofre</button></div>`;
     box.querySelectorAll(".impOn").forEach(e=>e.onchange=()=>{IMP[+e.dataset.i].on=e.checked;});
     box.querySelectorAll(".impN").forEach(e=>e.oninput=()=>{IMP[+e.dataset.i].nome=e.value;});
     box.querySelectorAll(".impC").forEach(e=>e.onchange=()=>{IMP[+e.dataset.i].cat=e.value;});
     box.querySelector("#impOk").onclick=async ev=>{const b=ev.currentTarget;b.disabled=true;let n=0,u=0;
       IMP.filter(x=>x.on&&(x.login||x.senha)).forEach(x=>{const ex=CF.d.itens.find(y=>normTxt(y.nome)===normTxt(x.nome)&&normTxt(y.login)===normTxt(x.login));
         if(ex){if(x.senha&&ex.senha!==x.senha){ex.senha=x.senha;ex.mud=TODAY();}if(x.url&&!ex.url)ex.url=x.url;if(x.nota&&!ex.nota)ex.nota=x.nota;ex.cat=x.cat||ex.cat;u++;}
         else{CF.d.itens.push({id:"cf_"+nid(),nome:x.nome.trim()||"Conta",login:x.login,senha:x.senha,url:x.url,nota:x.nota,cat:x.cat,mud:TODAY(),usos:0});n++;}});
       await cfGravar();closeSheet();rr();
       toast("shield-check",n+" "+(n===1?"conta guardada":"contas guardadas")+(u?" · "+u+" atualizadas":""),"Dica: depois de conferir, apague as senhas do Notion, lá elas ficam sem proteção.");};};
   s.querySelector("#impGo").onclick=()=>{IMP=impParse(s.querySelector("#impT").value).map(x=>({...x,on:true}));pv();};});};
/* botão no cofre aberto */
const _senhas44=VIEWS.senhas;VIEWS.senhas=function(){let h=_senhas44.apply(this,arguments);if(!CF.key)return h;
  const bt=`<button class="btn ghost full" style="margin:8px 0" data-a="cfImport">${ic("clipboard-list")} Importar várias de uma vez (Notion, bloco de notas…)</button>`;
  const i=h.indexOf('<div class="tabs cfcats"');return i<0?h.replace('<div class="app">','<div class="app">'+bt):h.slice(0,i)+bt+h.slice(i);};
