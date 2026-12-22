"use strict";
/* ================= INÍCIO DO APP ================= */
const FBCFG=(window.MU_CONFIG&&window.MU_CONFIG.firebase&&window.MU_CONFIG.firebase.apiKey)?window.MU_CONFIG.firebase:null;
const FBV="10.12.2";
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement("script");s.src=src;s.onload=res;s.onerror=()=>rej(new Error("script"));document.head.appendChild(s);});}
function hideSplash(){const s=$("splash");if(s)s.remove();}
function startApp(be,docs){const lg=$("lgscr");if(lg)lg.remove();DB.be=be;DB.docs.clear();docs.forEach(d=>DB.docs.set(d.id,d));try{migrateData();}catch(e){console.warn(e);}applyTheme();hideSplash();$("main").classList.remove("hidden");$("nav").classList.remove("hidden");VIEW={v:"home"};STACK=[];render();setTimeout(tick,1500);}
/* tela de login (modo Firebase) */
function showLogin(msg){hideSplash();DB.be=null;try{DB.docs.clear();}catch(e){}$("nav").classList.add("hidden");$("main").classList.add("hidden");
  const ant=$("lgscr");const eAnt=ant&&ant.querySelector("#lgE")?ant.querySelector("#lgE").value:"";if(ant)ant.remove();
  const d=document.createElement("div");d.id="lgscr";d.setAttribute("role","main");
  d.innerHTML=`<section class="lg-art" aria-hidden="true"><div class="lg-orb"></div><div class="lg-orb2"></div><div class="lg-grid"></div>
      <div class="lg-3d"><div class="lg-stage">
        <div class="lg-c lg-c1"><small>Tarefas de hoje</small><i class="lg-row"><em></em><span style="width:72%"></span><b class="r"></b></i><i class="lg-row"><em class="ok"></em><span style="width:54%"></span></i><i class="lg-row"><em></em><span style="width:64%"></span><b class="p"></b></i></div>
        <div class="lg-c lg-c2"><small>Dezembro</small><strong>R$ 1.510</strong><svg viewBox="0 0 160 52"><path d="M0 46 L22 40 L44 42 L66 30 L88 33 L110 20 L132 22 L160 8" fill="none" stroke="#7CFFB2" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M0 46 L22 40 L44 42 L66 30 L88 33 L110 20 L132 22 L160 8 L160 52 L0 52Z" fill="url(#lgg)" opacity=".35"/><defs><linearGradient id="lgg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7CFFB2"/><stop offset="1" stop-color="#7CFFB2" stop-opacity="0"/></linearGradient></defs></svg></div>
        <div class="lg-c lg-c3"><small>Hábitos</small><div class="lg-hab">${Array.from({length:21},(_,i)=>`<u class="${[1,2,4,5,6,8,9,11,12,13,15,16,18,19,20].includes(i)?"on":""}"></u>`).join("")}</div></div>
      </div></div>
      <div class="lg-art-in">${logo(72)}<h1>Moving Up</h1><p>um degrau por dia</p>
      <ul><li>${ic("list-checks")}<span>Tarefas, agenda e hábitos no mesmo lugar</span></li><li>${ic("wallet")}<span>Seu dinheiro direto do banco</span></li><li>${ic("cloud")}<span>Tudo sincronizado no celular e no computador</span></li></ul></div></section>
    <section class="lg-form"><form class="lg-card" onsubmit="return false" novalidate>
      <div class="lg-top">${logo(52)}<div><h2>Bem-vindo de volta</h2><p>Entre para ver seus dados em qualquer aparelho.</p></div></div>
      <label class="lg-f"><span>E-mail</span><span class="lg-in">${ic("mail")}<input id="lgE" type="email" autocomplete="email" inputmode="email" placeholder="voce@email.com" required></span></label>
      <label class="lg-f"><span>Senha</span><span class="lg-in">${ic("lock")}<input id="lgS" type="password" autocomplete="current-password" data-enter="lgIn" placeholder="Sua senha" required><button type="button" class="lg-eye" data-a="lgOlho" aria-label="Mostrar senha">${ic("eye")}</button></span></label>
      <div class="lg-msg" role="alert" aria-live="polite">${msg?`${ic("triangle-alert")}<span>${esc(msg)}</span>`:""}</div>
      <button class="lg-btn" data-a="lgIn" type="submit">Entrar</button>
      <div class="lg-sep"><span>ou</span></div>
      <button class="lg-btn2" data-a="lgUp" type="button">Criar minha conta</button>
      <button class="lg-lnk" data-a="lgReset" type="button">Esqueci a senha</button>
    </form></section>`;
  document.body.appendChild(d);const e=d.querySelector("#lgE");if(eAnt)e.value=eAnt;setTimeout(()=>{(eAnt?d.querySelector("#lgS"):e).focus();},60);
  if(!$("lgcss")){const st=document.createElement("style");st.id="lgcss";st.textContent=`
#lgscr{position:fixed;inset:0;z-index:50;display:grid;grid-template-columns:1.05fr 1fr;background:#0B0D12;color:#E8EAF2;overflow:auto;font-family:var(--body,system-ui)}
.lg-art{position:relative;overflow:hidden;background:#11131C;display:flex;align-items:center;justify-content:center;padding:48px}
.lg-orb{position:absolute;width:720px;height:720px;border-radius:50%;left:-180px;bottom:-260px;background:radial-gradient(circle at 40% 40%,rgba(124,255,178,.28),rgba(124,255,178,0) 60%),radial-gradient(circle at 70% 30%,rgba(122,92,255,.35),rgba(122,92,255,0) 55%);filter:blur(10px)}
.lg-art-in{position:relative;max-width:420px;z-index:2}
#lgscr{background:#07080C}.lg-art{background:radial-gradient(120% 90% at 0% 100%,#0F2A22 0%,rgba(15,42,34,0) 55%),radial-gradient(90% 80% at 100% 0%,#1E1748 0%,rgba(30,23,72,0) 60%),linear-gradient(160deg,#0B0D16,#090A10);align-items:flex-end;justify-content:flex-start;padding:56px 56px 64px}
.lg-orb{animation:lgf1 14s ease-in-out infinite alternate}.lg-orb2{position:absolute;width:520px;height:520px;border-radius:50%;right:-160px;top:-140px;background:radial-gradient(circle at 50% 50%,rgba(169,155,255,.35),rgba(169,155,255,0) 62%);filter:blur(8px);animation:lgf2 18s ease-in-out infinite alternate}
.lg-grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:44px 44px;mask-image:radial-gradient(ellipse 70% 60% at 60% 40%,#000 30%,transparent 75%)}
@keyframes lgf1{to{transform:translate(80px,-60px) scale(1.08)}}@keyframes lgf2{to{transform:translate(-70px,50px) scale(.92)}}
.lg-3d{position:absolute;inset:0;perspective:1400px;display:flex;align-items:center;justify-content:center;padding-bottom:180px}
.lg-stage{position:relative;width:420px;height:320px;transform-style:preserve-3d;transform:rotateX(18deg) rotateY(-24deg) rotateZ(4deg);animation:lgst 9s ease-in-out infinite alternate}
@keyframes lgst{to{transform:rotateX(12deg) rotateY(-14deg) rotateZ(2deg) translateY(-8px)}}
.lg-c{position:absolute;border-radius:20px;padding:16px 18px;background:linear-gradient(150deg,rgba(255,255,255,.12),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 60px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.12);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
.lg-c small{display:block;font:600 .72rem/1 var(--body,Inter,sans-serif);color:#9AA1B5;letter-spacing:.02em;margin-bottom:12px}
.lg-c1{width:250px;left:0;top:30px;transform:translateZ(60px)}.lg-c2{width:220px;right:0;top:0;transform:translateZ(130px)}.lg-c3{width:210px;right:30px;bottom:0;transform:translateZ(20px)}
.lg-row{display:flex;align-items:center;gap:10px;margin:10px 0}.lg-row em{width:16px;height:16px;border-radius:50%;border:2px solid #4B5168;flex:none}.lg-row em.ok{background:#7CFFB2;border-color:#7CFFB2}
.lg-row span{height:8px;border-radius:9px;background:rgba(255,255,255,.18)}.lg-row b{width:16px;height:8px;border-radius:9px;margin-left:auto}.lg-row b.r{background:#FF6B7A}.lg-row b.p{background:#7F77DD}
.lg-c2 strong{display:block;font:650 1.6rem/1 var(--disp,"Inter Tight",sans-serif);color:#fff;letter-spacing:-.03em;margin-bottom:8px}.lg-c2 svg{width:100%;height:52px;display:block}
.lg-hab{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}.lg-hab u{aspect-ratio:1;border-radius:5px;background:rgba(255,255,255,.08)}.lg-hab u.on{background:linear-gradient(135deg,#7CFFB2,#3FD48A)}
.lg-form{background:radial-gradient(80% 60% at 50% 0%,rgba(124,255,178,.05),transparent 70%),#07080C}
@media (min-width:861px){.lg-card{padding:36px 34px;border-radius:24px;background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,255,255,.015));border:1px solid rgba(255,255,255,.08);box-shadow:0 40px 80px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.06)}
 .lg-btn{background:linear-gradient(135deg,#8CFFC0,#4FE39A);box-shadow:0 10px 30px rgba(79,227,154,.25)}}
@media (max-width:1180px) and (min-width:861px){.lg-stage{transform:scale(.8) rotateX(18deg) rotateY(-24deg) rotateZ(4deg)}}
@media (prefers-reduced-motion:reduce){.lg-orb,.lg-orb2,.lg-stage{animation:none}}.lg-art h1{font-family:var(--disp,"Inter Tight",sans-serif);font-size:3.4rem;line-height:1;margin:22px 0 6px;font-weight:650;letter-spacing:-.04em;background:linear-gradient(180deg,#fff,#B9C0D4);-webkit-background-clip:text;background-clip:text;color:transparent}
.lg-art p{margin:0 0 34px;color:#B4BACB;font-size:1.05rem}.lg-art ul{list-style:none;padding:0;margin:0;display:grid;gap:14px}
.lg-art li{display:flex;gap:12px;align-items:center;color:#D7DBE7;font-size:1rem}.lg-art li .i{width:20px;height:20px;color:#7CFFB2;flex:none}
.lg-form{display:flex;align-items:center;justify-content:center;padding:32px 20px}
.lg-card{width:100%;max-width:400px;display:flex;flex-direction:column;gap:14px}
.lg-top{display:flex;gap:14px;align-items:center;margin-bottom:8px}.lg-top h2{margin:0;font-size:1.5rem;font-weight:700;letter-spacing:-.01em}.lg-top p{margin:4px 0 0;color:#9AA1B5;font-size:.92rem;line-height:1.4}
.lg-f{display:flex;flex-direction:column;gap:7px}.lg-f>span:first-child{font-size:.85rem;font-weight:700;color:#B4BACB}
.lg-in{position:relative;display:flex;align-items:center}.lg-in>.i{position:absolute;left:14px;width:18px;height:18px;color:#8189A3;pointer-events:none}
.lg-in input{width:100%;height:52px;padding:0 48px 0 44px;border-radius:14px;border:1px solid #2A2F40;background:#151824;color:#E8EAF2;font-size:1rem;outline:none;transition:border-color .15s,box-shadow .15s}
.lg-in input:focus{border-color:#7CFFB2;box-shadow:0 0 0 4px rgba(124,255,178,.14)}.lg-in input::placeholder{color:#5D6479}
.lg-eye{position:absolute;right:6px;width:40px;height:40px;border:0;background:transparent;color:#8189A3;border-radius:10px;display:grid;place-items:center;cursor:pointer}.lg-eye .i{width:18px;height:18px}
.lg-msg{display:flex;gap:8px;align-items:flex-start;color:#FF9AA5;font-size:.9rem;line-height:1.35}.lg-msg:empty{display:none}.lg-msg .i{width:16px;height:16px;flex:none;margin-top:2px}
.lg-btn{height:52px;border-radius:14px;border:0;background:#7CFFB2;color:#0B0D12;font-weight:800;font-size:1rem;cursor:pointer;margin-top:4px;transition:transform .1s,filter .15s}.lg-btn:hover{filter:brightness(1.05)}.lg-btn:active{transform:scale(.99)}.lg-btn:disabled{opacity:.6}
.lg-sep{display:flex;align-items:center;gap:12px;color:#5D6479;font-size:.8rem}.lg-sep:before,.lg-sep:after{content:"";flex:1;height:1px;background:#232737}
.lg-btn2{height:50px;border-radius:14px;border:1px solid #2A2F40;background:transparent;color:#E8EAF2;font-weight:700;font-size:.98rem;cursor:pointer}.lg-btn2:hover{border-color:#3A4057;background:#151824}
.lg-lnk{border:0;background:none;color:#A99BFF;font-weight:700;font-size:.9rem;cursor:pointer;padding:6px;align-self:center}
@media (max-width:860px){.lg-3d,.lg-grid{display:none}.lg-art{align-items:center;justify-content:center}#lgscr{grid-template-columns:1fr;grid-template-rows:auto 1fr}.lg-art{padding:56px 24px 30px}.lg-art ul{display:none}
 .lg-art-in{text-align:center;display:flex;flex-direction:column;align-items:center}.lg-art h1{font-size:2.3rem;margin:16px 0 2px}.lg-art p{margin:0}
 .lg-orb{width:460px;height:460px;left:50%;top:-220px;bottom:auto;transform:translateX(-50%)}.lg-form{align-items:flex-start;padding:6px 22px 40px}.lg-top{display:none}
 .lg-card:before{content:"Entre na sua conta";font-weight:800;font-size:1.15rem;margin-bottom:2px}}`;document.head.appendChild(st);}}
ACT.lgOlho=el=>{const i=$("lgS");if(!i)return;i.type=i.type==="password"?"text":"password";el.setAttribute("aria-label",i.type==="password"?"Mostrar senha":"Esconder senha");};
const authMsg=e=>{const c=(e&&e.code)||"";return c.includes("invalid-credential")||c.includes("wrong-password")||c.includes("user-not-found")?"E-mail ou senha incorretos.":c.includes("email-already-in-use")?"Este e-mail já tem conta. Use Entrar.":c.includes("weak-password")?"A senha precisa ter pelo menos 6 caracteres.":c.includes("invalid-email")?"Digite um e-mail válido.":c.includes("network")?"Sem internet. Conecte-se e tente de novo.":c.includes("too-many")?"Muitas tentativas. Espere alguns minutos.":c.includes("operation-not-allowed")?"Ative o login por e-mail/senha no Firebase (Authentication > Sign-in method).":"Não foi possível entrar ("+c+").";};
const lgVals=()=>[($("lgE").value||"").trim(),$("lgS").value||""];
ACT.lgIn=async el=>{const[e,p]=lgVals();if(!e||!p)return showLogin("Preencha e-mail e senha.");el.disabled=true;el.textContent="Entrando…";try{await firebase.auth().signInWithEmailAndPassword(e,p);}catch(x){showLogin(authMsg(x));$("lgE").value=e;}};
ACT.lgUp=async el=>{const[e,p]=lgVals();if(!e||!p)return showLogin("Preencha e-mail e uma senha (mínimo 6 caracteres) para criar a conta.");el.disabled=true;try{await firebase.auth().createUserWithEmailAndPassword(e,p);}catch(x){showLogin(authMsg(x));$("lgE").value=e;}};
ACT.lgReset=async()=>{const[e]=lgVals();if(!e)return showLogin("Digite seu e-mail acima e toque em “Esqueci a senha”.");try{await firebase.auth().sendPasswordResetEmail(e);toast("mail","E-mail enviado","Abra o link para criar uma nova senha.");}catch(x){showLogin(authMsg(x));}};
ACT.logout=()=>confirmSheet("Sair da conta?","Seus dados continuam salvos na nuvem. Basta entrar de novo.","Sair",()=>{firebase.auth().signOut();});
/* leva o que estava salvo só neste aparelho para a nuvem (inclusive as fotos) */
async function localDocs(){try{const L=LocalBackend();return await L.loadAll();}catch(e){return[];}}
async function migrateLocal(){const docs=await localDocs();if(!docs.length)return toast("info","Nada para enviar","Não há dados guardados só neste aparelho.");
  const bar=document.createElement("div");bar.className="toast";bar.innerHTML=`<span class="ti">${ic("cloud-upload")}</span><div><b>Enviando para a nuvem</b><span id="mgn">0 de ${docs.length}</span></div>`;$("toasts").appendChild(bar);let n=0,fail=0;
  for(const d of docs){try{if(d.img&&d.img.s==="l"){const d2=await idb();const full=await idbReq(d2.transaction("imgs").objectStore("imgs").get(d.img.f));const th=await idbReq(d2.transaction("imgs").objectStore("imgs").get(d.img.t));
      if(full&&th)d.img=await FireImgs.put(full,th);else delete d.img;}
    if(!DB.docs.has(d.id)||(DB.docs.get(d.id).u||0)<(d.u||0)){DB.docs.set(d.id,d);await DB.be.put(d);}}catch(e){fail++;}n++;const m=$("mgn");if(m)m.textContent=n+" de "+docs.length;}
  bar.remove();localStorage.setItem("mu_migrado","1");rr();toast(fail?"triangle-alert":"check",fail?"Envio concluído com "+fail+" falhas":"Tudo enviado para a nuvem",(docs.length-fail)+" registros");}
ACT.migrar=()=>confirmSheet("Enviar dados deste aparelho?","Tudo o que você registrou neste celular antes do login (inclusive fotos) vai para a sua conta. Nada é apagado.","Enviar agora",migrateLocal);
async function bootFirebase(){
  try{await loadScript(`https://www.gstatic.com/firebasejs/${FBV}/firebase-app-compat.js`);await Promise.all([loadScript(`https://www.gstatic.com/firebasejs/${FBV}/firebase-auth-compat.js`),loadScript(`https://www.gstatic.com/firebasejs/${FBV}/firebase-firestore-compat.js`)]);}
  catch(e){hideSplash();$("main").classList.remove("hidden");$("view").innerHTML=`<div class="app" style="padding-top:12vh">${empty("home","Sem conexão","Na primeira vez, o app precisa de internet para entrar na sua conta. Conecte-se e toque em tentar de novo.",`<button class="btn" onclick="location.reload()">Tentar de novo</button>`)}</div>`;return;}
  firebase.initializeApp(FBCFG);const db=firebase.firestore();try{await db.enablePersistence({synchronizeTabs:true});}catch(e){}
  let started=false;
  firebase.auth().onAuthStateChanged(async u=>{
    if(!u){if(started)location.reload();else showLogin();return;}
    if(started)return;started=true;$("view").innerHTML=`<div class="splash" style="position:static;height:70vh"><div class="lg">${logo(80)}</div></div>`;
    try{const be=FireBackend(db,u.uid);const docs=await be.loadAll();startApp(be,docs);
      if(!docs.length&&!localStorage.getItem("mu_migrado")){const loc=await localDocs();if(loc.length)setTimeout(()=>ACT.migrar(),600);}}
    catch(e){started=false;showLogin(e&&e.code==="permission-denied"?"Sem permissão no banco. Confira as regras do Firestore (passo 5).":"Não foi possível carregar seus dados. Tente de novo.");}});}
async function boot(){
  if(FBCFG)return bootFirebase();
  let be=null,docs=[];
  try{if(window.claude&&typeof claude.use==="function"){const tm=new Promise(r=>setTimeout(()=>r(null),12000));
    const db=await Promise.race([claude.use("db"),tm]);const user=db?await Promise.race([claude.use("user"),tm]):null;const uid=user?await user.id():null;
    if(db&&uid){const assets=await Promise.race([claude.use("assets"),new Promise(r=>setTimeout(()=>r(null),4000))]);const cb=CloudBackend(db,uid,assets);docs=await cb.loadAll();be=cb;}}}
  catch(e){console.warn("nuvem indisponível",e);be=null;docs=[];}
  if(!be){try{be=LocalBackend();docs=await be.loadAll();}catch(e){be={kind:"mem",loadAll:async()=>[],put:async()=>{},del:async()=>{},imgs:{put:async(f,t)=>({s:"m",f:URL.createObjectURL(f),t:URL.createObjectURL(t)}),url:async k=>k,del:async()=>{}}};docs=[];toast("triangle-alert","O armazenamento está bloqueado","Os dados desta visita não serão guardados.");}}
  startApp(be,docs);
  let hid=0;document.addEventListener("visibilitychange",async()=>{if(document.hidden){hid=Date.now();return;}tick();
    if(DB.be.kind==="cloud"&&hid&&Date.now()-hid>60000&&$("sheet").classList.contains("hidden")&&!VW){try{const d=await DB.be.loadAll();DB.docs.clear();d.forEach(x=>DB.docs.set(x.id,x));rr();}catch(e){}}});}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&DB.be)tick();});
