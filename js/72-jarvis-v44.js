"use strict";
/* ======================================================================
   JARVIS v44 (tudo gratuito)
   1. Voz própria do Jarvis: criada uma vez pelo Voice design do Gemini 3.8 TTS (POST /v1beta/voices)
      e usada sempre pelo id (voice_...). Se a conta não puder criar, continua a voz Charon.
   2. App Check no Firebase AI Logic (obrigatório desde 2/11/2026): liga com uma chave reCAPTCHA v3
      (gratuita). Sai o Gemini 2.5 da reserva do Firebase (descontinuado em 1/12/2026).
   3. Modo mãos livres no treino: o Jarvis fala a série, conta o descanso e ouve "feito".
      Usa a voz do próprio celular: grátis, sem internet e sem gastar a cota da IA.
   4. Briefing da manhã: toca sozinho no primeiro toque na tela do dia (o navegador não deixa
      tocar som antes de um toque).
   5. Memória do Jarvis: "lembra que ..." vira um fato que você confirma; o Jarvis usa nas respostas.
   6. Flashcards do que você errou (Português e IBGE).
   7. Jarvis offline: sem internet, entende comandos simples e responde contas básicas.
   (Gemini 4 Hydrogen e Decisions API já estavam ativos desde a v42: js/62-ia-42.js.)
   ====================================================================== */
const ls72={get:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const online72=()=>navigator.onLine!==false;
function falaLocal(t,onFim){try{if(!("speechSynthesis" in window)){onFim&&onFim();return;}speechSynthesis.cancel();const v=speechSynthesis.getVoices().find(v=>/pt(-|_)BR/i.test(v.lang));
  const u=new SpeechSynthesisUtterance(String(t));u.lang="pt-BR";u.rate=1.05;if(v)u.voice=v;if(onFim)u.onend=onFim;speechSynthesis.speak(u);}catch(e){onFim&&onFim();}}

/* ---------- 1. VOZ PRÓPRIA ---------- */
const JV_VOZ_DESC="Mordomo de inteligência artificial, homem de uns 45 anos, voz grave e aveludada, calma e segura, dicção impecável, ritmo tranquilo, cordial e com leve humor seco. Fala português do Brasil, sotaque neutro.";
async function jvVozCriar(){const key=window.MU_CONFIG&&MU_CONFIG.geminiKey;if(!key)return toast("triangle-alert","Falta a chave do Gemini","Ajustes → Chave do Gemini.");
  if(!online72())return toast("triangle-alert","Sem internet","Conecte para criar a voz.");
  toast("audio-lines","Criando a voz do Jarvis…","Leva alguns segundos.");
  try{const r=await gFetch("https://generativelanguage.googleapis.com/v1beta/voices",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({store:true,voice:{model:"gemini-3.8-flash-tts",type:"prompted",display_name:"Jarvis Moving Up",gender:"male",language_code:"pt-BR",prompted:{input:JV_VOZ_DESC}}})},key);
    const t=await r.text();if(!r.ok)throw new Error(r.status+" "+t.slice(0,200));const j=JSON.parse(t);const id=j.id||j.name&&String(j.name).replace(/^voices\//,"");if(!/^voice_/.test(id||""))throw new Error("sem id");
    const c=cfg();c.vozNomeAnt=c.vozNome||"Charon";c.vozNome=id;c.vozModo="ia";save(c);ls72.set("mu_jv_vozid",id);
    try{if(typeof VOZ!=="undefined")VOZ.modelo="gemini-3.8-flash-tts";}catch(e){}
    const a=j.sample_audio||j.sampleAudio;if(a&&a.data){try{new Audio("data:"+(a.mime_type||a.mimeType||"audio/wav")+";base64,"+a.data).play();}catch(e){}}
    toast("circle-check","Voz do Jarvis criada","Agora ele fala sempre com essa voz.");if(VIEW.v==="jv44")rr();}
  catch(e){console.warn("voz",e);toast("triangle-alert","Não deu para criar a voz agora",/429|quota|RESOURCE/i.test(String(e))?"Limite gratuito do dia atingido. Tente amanhã.":/403|404|PERMISSION|not found/i.test(String(e))?"Sua chave ainda não tem acesso ao Voice design. O Jarvis segue com a voz Charon.":"Tente de novo em alguns minutos.");}}
function jvVozRemover(){const c=cfg();c.vozNome=c.vozNomeAnt&&!/^voice_/.test(c.vozNomeAnt)?c.vozNomeAnt:"Charon";save(c);ls72.set("mu_jv_vozid","");toast("rotate-ccw","Voz padrão de volta",c.vozNome);if(VIEW.v==="jv44")rr();}
/* a voz própria só existe no TTS 3.8: se o modelo trocar, volta para Charon sem quebrar */
if(typeof vozGemini==="function"){const _vg72=vozGemini;vozGemini=async function(t){try{return await _vg72.apply(this,arguments);}catch(e){const c=cfg();
  if(/^voice_/.test(c.vozNome||"")&&/400|404|voice/i.test(String(e&&e.message))){const n=c.vozNome;c.vozNome="Charon";try{const r=await _vg72.apply(this,arguments);return r;}finally{c.vozNome=n;}}throw e;}};}

/* ---------- 2. APP CHECK + modelos da reserva Firebase ---------- */
if(typeof aiFirebase==="function"){aiFirebase=async function(parts){if(!FBCFG)throw new Error("sem firebase");if(!online72())throw new Error("offline");const V="11.10.0";
  const appM=await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);const aiM=await import(`https://www.gstatic.com/firebasejs/${V}/firebase-ai.js`);
  const app=appM.getApps().find(a=>a.name==="mu-ai")||appM.initializeApp(FBCFG,"mu-ai");
  const ack=(cfg().appCheckKey||(window.MU_CONFIG&&MU_CONFIG.appCheckKey)||"").trim();
  if(ack&&!app._muAC){try{const acM=await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app-check.js`);acM.initializeAppCheck(app,{provider:new acM.ReCaptchaV3Provider(ack),isTokenAutoRefreshEnabled:true});app._muAC=1;}catch(e){console.warn("appcheck",e);}}
  const ai=aiM.getAI(app,{backend:new aiM.GoogleAIBackend()});let last=null;
  const models=[(window.MU_CONFIG&&MU_CONFIG.aiModel)||"","gemini-4-hydrogen","gemini-flash-latest","gemini-3.8-flash","gemini-3.5-flash-lite"].filter((v,i,a)=>v&&!/2\.5/.test(v)&&a.indexOf(v)===i);
  for(const m of models){try{const gc={responseMimeType:"application/json"};if(!/gemini-4/.test(m))gc.temperature=0.2;const model=aiM.getGenerativeModel(ai,{model:m,generationConfig:gc});const r=await model.generateContent(parts);return r.response.text();}
    catch(e){last=e;const s=String(e&&e.message||e);if(/App Check|appCheck|attestation/i.test(s)&&!ack){const x=new Error(s);x.amigavel="A IA do Firebase agora exige App Check. Em Ajustes → Jarvis v44, cole a chave do reCAPTCHA (grátis).";throw x;}
      if(/not found|404|not supported|unknown model|is not available/i.test(s))continue;throw e;}}throw last||new Error("modelo indisponível");};}

/* ---------- 7. OFFLINE: falha rápido e responde local ---------- */
if(typeof geminiREST==="function"){const _gr72=geminiREST;geminiREST=function(){if(!online72()){const e=new Error("offline");e.amigavel="Sem internet agora.";return Promise.reject(e);}return _gr72.apply(this,arguments);};}
if(typeof parseIA==="function"){const _pi72=parseIA;parseIA=function(){if(!online72())return Promise.reject(new Error("offline"));return _pi72.apply(this,arguments);};}
function jvLocalResposta(q){const n=normTxt(q),t=TODAY(),ym=t.slice(0,7);
  const gs=f=>sum(all("exp").filter(f).map(e=>+e.v||0));
  if(/quanto.*gast.*(hoje)/.test(n))return `Hoje você gastou ${money(gs(e=>e.d===t))}.`;
  if(/quanto.*gast.*(semana)/.test(n)){const ini=addDays(t,-6);return `Nos últimos 7 dias: ${money(gs(e=>e.d>=ini&&e.d<=t))}.`;}
  if(/quanto.*gast/.test(n))return `Neste mês você gastou ${money(gs(e=>(e.d||"").startsWith(ym)))}.`;
  if(/(devendo|atrasad|cobran|o que falta)/.test(n)&&typeof cobRotinas==="function"){const R=cobRotinas(),M=cobLembretes();if(!R.length&&!M.length)return "Nada atrasado. Tudo em dia.";
    return [R.length?"Atrasado: "+R.map(x=>x.n.toLowerCase()+(x.dias!=null?" ("+x.dias+" dias)":"")).join(", ")+".":"",M.length?"Lembretes de hoje sem fazer: "+M.slice(0,4).map(x=>x.r.t).join(", ")+".":""].filter(Boolean).join(" ");}
  if(/(proximo|próximo).*(compromisso|evento)|agenda.*hoje|o que tenho hoje/.test(n)){const E=all("ev").filter(e=>e.d>=t).sort((a,b)=>(a.d+(a.h||"")).localeCompare(b.d+(b.h||"")));return E.length?`Próximo: ${E[0].t}, ${flong(E[0].d)}${E[0].h?" às "+E[0].h:""}.`:"Sem compromissos na agenda.";}
  if(/que horas|hora agora/.test(n)){const d=new Date();return `São ${pad(d.getHours())}:${pad(d.getMinutes())}.`;}
  if(/que dia|data de hoje/.test(n))return `Hoje é ${flong(t)}.`;
  if(/contas?.*(vence|pagar)/.test(n)){const C=all("conta").filter(c=>c.status!=="paga"&&c.tipo!=="receber").sort((a,b)=>(a.venc||"").localeCompare(b.venc||""));return C.length?"Próximas contas: "+C.slice(0,3).map(c=>`${c.desc} ${money(c.valor)} em ${fdate(c.venc)}`).join("; ")+".":"Nenhuma conta em aberto.";}
  return "";}
function jvTurnoLocal(q,a){JAR.turnos.push({q,a});try{jarSheet(false);}catch(e){}falaLocal(a);}

/* ---------- 5. MEMÓRIA ---------- */
const jvMem=()=>single("jvmem",{itens:[]});
function jvMemTexto(){const I=(jvMem().itens||[]).slice(-40);return I.length?"\n\nFATOS QUE A PESSOA CONFIRMOU SOBRE ELA (use quando ajudar, nunca invente além disto):\n"+I.map(x=>"- "+x.t).join("\n"):"";}
if(typeof jarSistema==="function"){const _js72=jarSistema;jarSistema=function(){return _js72.apply(this,arguments)+jvMemTexto();};}
function jvMemPedido(q){const m=/^(?:jarvis[,\s]+)?(?:lembr[ae](?:-se)? (?:de )?que|grav[ae] (?:isso|que)|guard[ae] (?:isso|que)|memoriz[ae] (?:que)?|anot[ae] na (?:sua )?memoria que|nao esquec[ae] que)\s*[:,]?\s*(.+)$/i.exec(normTxt(q).trim());
  if(!m)return null;const ini=normTxt(q).indexOf(m[1]);return String(q).trim().slice(ini>=0?ini:0).replace(/^[\s:,]+/,"").replace(/\.$/,"");}
function jvMemConfirmar(fato){fato=fato.charAt(0).toUpperCase()+fato.slice(1);
  sheet(`<h2>${ic("audio-lines")} Guardar na memória do Jarvis?</h2><label class="fld"><span>O que ele vai lembrar (pode editar)</span><textarea id="jmT">${esc(fato)}</textarea></label>
   <p class="tiny muted">Ele usa isso nas respostas. Não guarde senhas nem números de conta aqui.</p>
   <div class="btns"><button class="btn full" id="jmOk">${ic("check")} Guardar</button><button class="btn ghost full" id="jmNo">Cancelar</button></div>`,s=>{
   s.querySelector("#jmOk").onclick=()=>{const t=s.querySelector("#jmT").value.trim();if(!t)return;const M=jvMem();M.itens=M.itens||[];M.itens.push({id:nid(),t,d:TODAY()});save(M);closeSheet();falaLocal("Anotado.");toast("check","Guardado na memória do Jarvis",t);};
   s.querySelector("#jmNo").onclick=closeSheet;});}
ACT.jvMemDel=el=>{const M=jvMem();M.itens=(M.itens||[]).filter(x=>x.id!==el.dataset.id);save(M);rr();};
ACT.jvMemNovo=()=>jvMemConfirmar("");

/* ---------- o Jarvis decide antes de chamar a IA ---------- */
let JV72_COPI=false;
if(typeof jarPerguntar==="function"){const _jp72=jarPerguntar;jarPerguntar=async function(q){q=String(q||"").trim();if(!q||JAR.busy)return _jp72.apply(this,arguments);const n=normTxt(q);
  const f=jvMemPedido(q);if(f){closeSheet();return jvMemConfirmar(f);}
  if(/(o que voce (sabe|lembra) (sobre|de) mim|sua memoria|memoria do jarvis)/.test(n)){closeSheet();return go({v:"jv44"});}
  if(/(modo )?maos livres|conta (as )?series|contar series/.test(n)){closeSheet();return go({v:"maos"});}
  if(/flash ?cards?|cartoes do que errei|revisar (meus )?erros/.test(n)){closeSheet();return go({v:"flash"});}
  if(!online72()){const a=jvLocalResposta(q);if(a)return jvTurnoLocal(q,a);
    try{if(typeof rotaNova==="function"&&rotaNova(q))return;}catch(e){}
    try{const c=typeof comandoLocal==="function"?comandoLocal(q):null;if(c&&rodarLocal(c,q))return;}catch(e){}
    if(!JV72_COPI&&typeof copiRun==="function"){JV72_COPI=true;try{closeSheet();await copiRun(q);}finally{JV72_COPI=false;}return;}
    return jvTurnoLocal(q,"Estou sem internet. Offline eu entendo: gastos (gastei 20 no almoço), lembretes, marcar treino e hábitos, quanto gastei, o que estou devendo e o próximo compromisso.");}
  return _jp72.apply(this,arguments);};}
/* copiloto (barra do Início): o mesmo pedido de memória funciona lá */
if(typeof copiRun==="function"){const _cr72=copiRun;copiRun=async function(txt){const f=jvMemPedido(txt);if(f)return jvMemConfirmar(f);
  if(!online72()&&!JV72_COPI){const a=jvLocalResposta(txt);if(a){toast("audio-lines","Jarvis (offline)",a);falaLocal(a);return;}}return _cr72.apply(this,arguments);};}
window.addEventListener("offline",()=>toast("triangle-alert","Sem internet","O Jarvis segue com comandos simples."));

/* ---------- 4. BRIEFING NO PRIMEIRO TOQUE DA MANHÃ ---------- */
function brfAutoOn(){return cfg().brfAuto!==false;}
document.addEventListener("pointerdown",function brf72(){try{const h=new Date().getHours();if(h<5||h>=12||!brfAutoOn()||!DB.be)return;
  const k="mu_brf_auto_"+TODAY();if(ls72.get(k,false))return;ls72.set(k,true);
  let o="";try{o=localStorage.getItem("mu_brf_ouvido")||"";}catch(e){}if(o===TODAY()+"_manha")return;
  if(typeof brfAbrir==="function")setTimeout(()=>brfAbrir("manha"),250);}catch(e){}},{capture:true});

/* ---------- 3. MODO MÃOS LIVRES NO TREINO ---------- */
MODS.maos={n:"Treino mãos livres",ic:"audio-lines",c1:"#0F766E",c2:"#22C55E",g:1,v:{v:"maos"}};
MODS.flash={n:"Flashcards dos erros",ic:"rotate-ccw",c1:"#7C3AED",c2:"#EC4899",g:1,v:{v:"flash"}};
MODS.jv44={n:"Jarvis: voz e memória",ic:"audio-lines",c1:"#1E3A8A",c2:"#6366F1",g:2,v:{v:"jv44"}};
(()=>{try{const t=MOD_GROUPS.find(g=>g[1].includes("gym"));if(t&&!t[1].includes("maos"))t[1].splice(1,0,"maos");
  const e=MOD_GROUPS.find(g=>g[1].includes("conc"));if(e&&!e[1].includes("flash"))e[1].splice(1,0,"flash");
  const r=MOD_GROUPS.find(g=>g[1].includes("senhas"))||MOD_GROUPS[MOD_GROUPS.length-1];if(r&&!r[1].includes("jv44"))r[1].push("jv44");}catch(e){}})();
let ML=null;const MLC=()=>ls72.get("mu_ml_cfg",{ex:"Supino",ser:4,rep:12,desc:60});
let ML_WL=null;async function mlTela(on){try{if(on&&"wakeLock" in navigator&&!ML_WL)ML_WL=await navigator.wakeLock.request("screen");if(!on&&ML_WL){ML_WL.release();ML_WL=null;}}catch(e){}}
let ML_REC=null;
function mlOuvir(){if(ML_REC||!ML)return;const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return;
  try{const r=new SR();r.lang="pt-BR";r.continuous=true;r.interimResults=false;
    r.onresult=ev=>{const t=normTxt(Array.from(ev.results).slice(ev.resultIndex).map(x=>x[0].transcript).join(" "));
      if(/\b(feito|pronto|acabei|terminei|proxim|foi|bora|vai)\b/.test(t)&&ML&&ML.fase==="serie")mlFeita();
      else if(/\b(pula|pular)\b/.test(t)&&ML&&ML.fase==="desc")mlFimDesc();
      else if(/\b(para|parar|encerra|chega)\b/.test(t))mlParar();};
    r.onend=()=>{ML_REC=null;if(ML&&!ML.fim)setTimeout(mlOuvir,400);};r.start();ML_REC=r;}catch(e){ML_REC=null;}}
function mlFalar(t){falaLocal(t);}
function mlIniciar(){const c=MLC();ML={...c,i:1,fase:"serie",fim:false,t0:Date.now(),resta:0,timer:null};mlTela(true);mlFalar(`Vamos de ${c.ex}. ${c.ser} séries de ${c.rep}. Série 1, pode começar. Quando terminar, diga feito.`);mlOuvir();rr();}
function mlFeita(){if(!ML||ML.fase!=="serie")return;try{navigator.vibrate&&navigator.vibrate(60);}catch(e){}
  if(ML.i>=ML.ser){ML.fase="fim";ML.fim=true;mlFalar(`Fechou! ${ML.ser} séries de ${ML.ex}. Mandou bem.`);mlTela(false);try{ML_REC&&ML_REC.stop();}catch(e){}rr();return;}
  ML.fase="desc";ML.resta=+ML.desc||60;mlFalar(`Série ${ML.i} feita. Descanso de ${ML.resta} segundos.`);clearInterval(ML.timer);
  ML.timer=setInterval(()=>{if(!ML)return;ML.resta--;const r=ML.resta;if(r===30&&ML.desc>40)mlFalar("Trinta segundos.");else if(r===10)mlFalar("Dez segundos. Prepara.");else if(r<=3&&r>0)mlFalar(String(r));
    const el=$("mlT");if(el)el.textContent=r+"s";if(r<=0)mlFimDesc();},1000);rr();}
function mlFimDesc(){if(!ML)return;clearInterval(ML.timer);ML.i++;ML.fase="serie";try{navigator.vibrate&&navigator.vibrate([100,60,100]);}catch(e){}mlFalar(`Série ${ML.i} de ${ML.ser}. Vai!`);rr();}
function mlParar(){if(!ML)return;clearInterval(ML.timer);const feitas=ML.fase==="fim"?ML.ser:ML.i-1;ML=null;try{ML_REC&&ML_REC.stop();}catch(e){}ML_REC=null;mlTela(false);calar&&calar();if(feitas>0)toast("check","Treino encerrado",feitas+" séries feitas");rr();}
ACT.mlGo=()=>{const g=id=>$(id)&&$(id).value;const c={ex:(g("mlE")||"Exercício").trim(),ser:Math.max(1,Math.min(20,+g("mlS")||4)),rep:Math.max(1,Math.min(100,+g("mlR")||12)),desc:Math.max(10,Math.min(600,+g("mlD")||60))};ls72.set("mu_ml_cfg",c);mlIniciar();};
ACT.mlFeita=()=>mlFeita();ACT.mlPula=()=>mlFimDesc();ACT.mlParar=()=>mlParar();
ACT.mlReg=()=>{const t=TODAY(),id=tid("gym",t),c=MLC(),d=getD(id);if(d){d.s=[d.s,c.ex+" "+c.ser+"x"+c.rep].filter(Boolean).join(" · ");save(d);}else save({id,c:"trk",k:"gym",d:t,t:"Treino de academia",s:c.ex+" "+c.ser+"x"+c.rep});toast("check","Treino registrado",c.ex);ML=null;rr();};
VIEWS.maos=()=>{let h=topbar("Treino mãos livres","maos");const c=MLC();
  if(!ML)return `<div class="app">${h}<div class="card"><p class="small muted" style="margin-top:0">O Jarvis fala cada série, conta o descanso em voz alta e ouve você dizer <b>“feito”</b>. Funciona sem internet e mantém a tela acesa.</p>
   <label class="fld"><span>Exercício</span><input id="mlE" value="${esc(c.ex)}"></label>
   <div class="row" style="gap:8px"><label class="fld grow"><span>Séries</span><input id="mlS" inputmode="numeric" value="${c.ser}"></label><label class="fld grow"><span>Repetições</span><input id="mlR" inputmode="numeric" value="${c.rep}"></label><label class="fld grow"><span>Descanso (s)</span><input id="mlD" inputmode="numeric" value="${c.desc}"></label></div>
   <button class="btn full" style="padding:16px;margin-top:8px" data-a="mlGo">${ic("audio-lines")} Começar</button>
   <p class="tiny faint" style="margin-top:10px">Comandos de voz: “feito”, “pula” (pula o descanso), “para”.</p></div></div>`;
  if(ML.fase==="fim")return `<div class="app">${h}<div class="card" style="text-align:center"><h2>${ic("party-popper")} ${ML.ser} séries de ${esc(ML.ex)}</h2><div class="btns"><button class="btn full" data-a="mlReg">${ic("check")} Registrar o treino de hoje</button><button class="btn ghost full" data-a="mlParar">Fechar</button></div></div></div>`;
  const desc=ML.fase==="desc";
  return `<div class="app">${h}<div class="card" style="text-align:center"><div class="tiny muted">${esc(ML.ex)} · ${ML.rep} repetições</div><h2 style="font-size:2rem;margin:8px 0">Série ${ML.i} de ${ML.ser}</h2>
   ${desc?`<div class="tiny muted">Descanso</div><div id="mlT" class="big" style="font-size:3.4rem;font-weight:800">${ML.resta}s</div><button class="btn ghost full" data-a="mlPula">Pular descanso</button>`
    :`<button class="btn full" style="padding:28px;font-size:1.3rem" data-a="mlFeita">${ic("check")} Feito</button><p class="tiny muted">ou diga “feito”</p>`}
   <button class="btn danger full" style="margin-top:12px" data-a="mlParar">Encerrar</button></div></div>`;};

/* ---------- 6. FLASHCARDS DOS ERROS ---------- */
let FC={L:null,i:0,virado:false};
async function fcMontar(){const L=[],ok=ls72.get("mu_fc_ok",{});
  try{if(typeof ptCarregar==="function"){const Q=await ptCarregar(),st=ptStat();Q.forEach(q=>{const x=st.q[q.id];if(x&&x[1]>0&&x[2]<3)L.push({id:"pt_"+q.id,m:"Português",f:String(q.f||"").replace(/_{2,}|\.\.\.\s*/g,"____"),op:q.op,b:q.op[q.certa],x:q.exp||""});});}}catch(e){console.warn(e);}
  try{if(typeof ibBanco==="function"&&typeof ibEst==="function"){const B=ibBanco().B,s=ibEst();Object.keys(s.er||{}).forEach(id=>{const Q=B[id];if(Q&&Q.alt)L.push({id:"ib_"+id,m:"IBGE",f:Q.en,op:Q.alt,b:Q.alt[Q.ok],x:Q.com||""});});}}catch(e){console.warn(e);}
  FC={L:L.filter(c=>(ok[c.id]||0)<2).sort(()=>Math.random()-.5),i:0,virado:false};rr();}
const fcTxt=s=>esc(String(s||"").replace(/<[^>]+>/g,"")).slice(0,900);
VIEWS.flash=()=>{let h=topbar("Flashcards dos erros","flash");if(!FC.L){after(fcMontar);return `<div class="app">${h}<div class="note">Juntando o que você errou…</div></div>`;}
  if(!FC.L.length)return `<div class="app">${h}<div class="empty"><div class="mb">${ic("party-popper")}</div><b>Nenhum erro pendente</b><div class="small">Quando errar no Português ou no IBGE, as questões viram cartões aqui. Acertou 2 vezes, o cartão sai.</div></div></div>`;
  if(FC.i>=FC.L.length)return `<div class="app">${h}<div class="card" style="text-align:center"><h2>${ic("party-popper")} Rodada feita</h2><p class="muted small">${FC.L.length} cartões revisados.</p><button class="btn full" data-a="fcDeNovo">${ic("rotate-ccw")} Nova rodada</button></div></div>`;
  const c=FC.L[FC.i];
  return `<div class="app">${h}<div class="small muted" style="text-align:center">${FC.i+1} de ${FC.L.length} · ${esc(c.m)}</div>
   <button class="card" style="width:100%;min-height:240px;text-align:left;margin-top:8px" data-a="fcVirar">${FC.virado?`<div class="tiny muted">Resposta</div><h2 style="margin:6px 0">${fcTxt(c.b)}</h2><p class="small">${fcTxt(c.x)}</p>`
     :`<div class="tiny muted">Pergunta · toque para ver a resposta</div><p style="font-size:1.05rem;line-height:1.5">${fcTxt(c.f)}</p>${c.op&&c.op.length?`<div class="tiny muted">${c.op.map(fcTxt).join(" · ")}</div>`:""}`}</button>
   ${FC.virado?`<div class="btns h"><button class="btn ghost full" data-a="fcRes" data-v="0">${ic("x")} Errei</button><button class="btn full" data-a="fcRes" data-v="1">${ic("check")} Acertei</button></div>`:""}</div>`;};
ACT.fcVirar=()=>{FC.virado=!FC.virado;rr();};
ACT.fcRes=el=>{const c=FC.L[FC.i],ok=ls72.get("mu_fc_ok",{});ok[c.id]=el.dataset.v==="1"?(ok[c.id]||0)+1:0;ls72.set("mu_fc_ok",ok);if(el.dataset.v==="1"&&ok[c.id]>=2)toast("circle-check","Cartão dominado","Saiu dos flashcards.");FC.i++;FC.virado=false;rr();};
ACT.fcDeNovo=()=>{FC.L=null;rr();};

/* ---------- tela de ajustes do Jarvis ---------- */
VIEWS.jv44=()=>{const c=cfg(),vid=/^voice_/.test(c.vozNome||"");let h=topbar("Jarvis: voz e memória","jv44");const M=jvMem().itens||[];
  h+=`<div class="card"><b>${ic("audio-lines")} Voz própria</b><p class="small muted">${vid?"O Jarvis está com a voz própria dele.":"Cria uma voz única e fixa para o Jarvis (grave, calma, português do Brasil). É feito uma vez só."}</p>
   ${vid?`<button class="btn ghost full" data-a="jvVozX">Voltar para a voz padrão</button>`:`<button class="btn full" data-a="jvVoz">${ic("wand-sparkles")} Criar a voz do Jarvis</button>`}</div>`;
  h+=`<div class="card"><div class="row"><b class="grow">${ic("sunrise")} Briefing da manhã automático</b><button class="btn sm ${brfAutoOn()?"":"ghost"}" data-a="jvBrf">${brfAutoOn()?"Ligado":"Desligado"}</button></div><p class="small muted">Das 5h às 12h, no primeiro toque na tela do dia, o Jarvis lê o resumo da manhã.</p></div>`;
  h+=`<div class="card"><div class="row"><b class="grow">${ic("list-checks")} Memória do Jarvis · ${M.length}</b><button class="btn sm ghost" data-a="jvMemNovo">${ic("plus")} Adicionar</button></div>
   <p class="small muted">Diga “Jarvis, lembra que…” e confirme. Ele usa esses fatos nas respostas.</p>
   ${M.length?M.slice().reverse().map(x=>`<div class="item"><span class="grow small">${esc(x.t)}<span class="tiny faint" style="display:block">${fdate(x.d)}</span></span><button class="ib" data-a="jvMemDel" data-id="${x.id}" aria-label="Apagar">${ic("x")}</button></div>`).join(""):`<div class="note small">Nada guardado ainda.</div>`}</div>`;
  h+=`<div class="card"><b>${ic("shield-check")} App Check (Firebase)</b><p class="small muted">Só para a IA de reserva do Firebase. Crie uma chave reCAPTCHA v3 grátis (Firebase → App Check → registrar o app web) e cole aqui.</p>
   <div class="row" style="gap:8px"><input id="jvAC" value="${esc(c.appCheckKey||"")}" placeholder="Chave do site reCAPTCHA v3" style="flex:1"><button class="btn sm" data-a="jvACsalvar">Salvar</button></div></div>`;
  h+=`<div class="card"><b>${ic("triangle-alert")} Offline</b><p class="small muted">Sem internet o Jarvis ainda entende: gastos, lembretes, marcar treino e hábitos, quanto gastei, o que estou devendo, próximo compromisso e contas a vencer.</p></div>`;
  return `<div class="app">${h}</div>`;};
ACT.jvVoz=()=>jvVozCriar();ACT.jvVozX=()=>jvVozRemover();
ACT.jvBrf=()=>{const c=cfg();c.brfAuto=!brfAutoOn();save(c);rr();};
ACT.jvACsalvar=()=>{const c=cfg();c.appCheckKey=($("jvAC").value||"").trim();save(c);toast("check","Chave do App Check salva","Vale na próxima vez que a IA do Firebase for usada.");};
/* atalho em Ajustes */
if(VIEWS.ajustes){const _aj72=VIEWS.ajustes;VIEWS.ajustes=function(){const h=_aj72.apply(this,arguments);const bt=`<button class="btn ghost full" style="margin:8px 0" data-a="go" data-v="${gv({v:"jv44"})}">${ic("audio-lines")} Jarvis: voz, memória, briefing e App Check</button>`;
  const i=h.indexOf("</header>");return i<0?h:h.slice(0,i+9)+bt+h.slice(i+9);};}
