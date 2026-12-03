"use strict";
/* ======================================================================
   FOCO EM TELA CHEIA (v4.8)
   Ao tocar em 25 ou 50 min, o celular vira um relógio de foco:
   - tela cheia, sem barras, a tela não apaga (Wake Lock) e o "voltar" do Android não sai;
   - anel de progresso grande, minutos e segundos enormes, horário de término, frase do momento;
   - Pausar, e Encerrar só segurando o botão (para não sair sem querer);
   - ao terminar: vibra, comemora e oferece a pausa de 5 min (também em tela cheia) ou uma nova sessão;
   - aparece por cima de qualquer tela, e volta sozinho se você reabrir o app no meio da sessão.
   ====================================================================== */
Object.assign(ICONS,{"coffee":'<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>'});
const FX={el:null,lock:null,modo:"",fim:null,pausa:null,ult:null,hist:false};
try{FX.pausa=JSON.parse(localStorage.getItem("mu_foco_pausa")||"null");}catch(e){}
const fxSalvaPausa=()=>{try{localStorage.setItem("mu_foco_pausa",JSON.stringify(FX.pausa));}catch(e){}};
const FX_FRASES=["Uma coisa só. O resto espera.","Respira. Volta pro que importa.","Disciplina é escolher de novo, agora.","Cada minuto aqui é um tijolo do que você quer.","Sem pressa, sem pausa. Só presença.","O celular fica. Você vai.","Foco não é força, é retorno.","Faz o simples bem feito."];
const FX_PAUSA=["Levanta, alonga, bebe água.","Olha pra longe: descansa os olhos.","Respira fundo 3 vezes.","Nada de rede social: deixa a mente respirar."];

/* ---------- CSS ---------- */
(function(){const st=document.createElement("style");st.textContent=`
#fx{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:calc(env(safe-area-inset-top,0px) + 22px) 22px calc(env(safe-area-inset-bottom,0px) + 26px);
  color:#fff;background:radial-gradient(120% 80% at 50% 0%,#2A1F5C 0%,#14102B 55%,#07060F 100%);overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;animation:fxIn .35s ease-out}
#fx.pausa{background:radial-gradient(120% 80% at 50% 0%,#0F4C3A 0%,#0A2A22 55%,#050F0C 100%)}
#fx.fim{background:radial-gradient(120% 80% at 50% 10%,#5B3A00 0%,#2A1A05 55%,#0D0802 100%)}
#fx.parado .fxanel,#fx.parado .fxt{opacity:.55}
@keyframes fxIn{from{opacity:0;transform:scale(1.03)}to{opacity:1;transform:none}}
#fx .fxbg{position:absolute;width:140vmax;height:140vmax;left:50%;top:50%;margin:-70vmax 0 0 -70vmax;border-radius:50%;
  background:radial-gradient(circle,rgba(129,110,255,.20) 0%,transparent 55%);animation:fxRespira 8s ease-in-out infinite;pointer-events:none}
#fx.pausa .fxbg{background:radial-gradient(circle,rgba(52,211,153,.20) 0%,transparent 55%)}
#fx.fim .fxbg{background:radial-gradient(circle,rgba(251,191,36,.28) 0%,transparent 55%);animation-duration:3s}
#fx.parado .fxbg{animation-play-state:paused}
@keyframes fxRespira{0%,100%{transform:scale(.82);opacity:.6}50%{transform:scale(1.08);opacity:1}}
.fxtopo{position:relative;width:100%;display:flex;justify-content:space-between;align-items:center;font-size:.82rem;opacity:.75;font-weight:700;letter-spacing:.03em}
.fxtopo span{display:inline-flex;align-items:center;gap:6px}.fxtopo .i{width:15px;height:15px}
.fxmeio{position:relative;display:flex;flex-direction:column;align-items:center;gap:18px;width:100%}
.fxrot{font-size:.78rem;font-weight:900;letter-spacing:.22em;text-transform:uppercase;opacity:.7;text-align:center}
.fxlab{font-size:1.15rem;font-weight:800;text-align:center;max-width:22ch;line-height:1.25;margin-top:-8px}
.fxanel{position:relative;width:min(78vw,46vh,380px);aspect-ratio:1;transition:opacity .3s}
.fxanel svg{width:100%;height:100%;transform:rotate(-90deg);overflow:visible}
.fxanel::before{content:"";position:absolute;inset:6%;border-radius:50%;box-shadow:0 0 60px rgba(167,139,250,.35),inset 0 0 40px rgba(167,139,250,.12)}
#fx.pausa .fxanel::before{box-shadow:0 0 60px rgba(52,211,153,.35),inset 0 0 40px rgba(52,211,153,.12)}
#fx.fim .fxanel::before{box-shadow:0 0 70px rgba(251,191,36,.45),inset 0 0 40px rgba(251,191,36,.15)}
.fxanel .tr{stroke:rgba(255,255,255,.09)}
.fxanel .pg{stroke:url(#fxg);transition:stroke-dashoffset 1s linear}
#fx.pausa .fxanel .pg{stroke:#34D399}
#fx.fim .fxanel .pg{stroke:#FBBF24}
.fxt{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:opacity .3s}
.fxt b{font-family:var(--disp,inherit);font-size:min(19vw,11vh,92px);font-weight:800;letter-spacing:-.03em;font-variant-numeric:tabular-nums;line-height:1}
.fxt span{font-size:.85rem;opacity:.7;margin-top:8px;font-weight:700}
.fxfr{font-size:.98rem;opacity:.85;text-align:center;max-width:28ch;min-height:2.6em;line-height:1.35;transition:opacity .6s}
.fxbot{position:relative;display:flex;gap:12px;width:100%;max-width:420px;justify-content:center}
.fxb{flex:1;min-height:58px;border-radius:20px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.08);color:#fff;font-weight:800;font-size:.98rem;display:inline-flex;align-items:center;justify-content:center;gap:8px;position:relative;overflow:hidden;backdrop-filter:blur(6px)}
.fxb .i{width:19px;height:19px}
.fxb.pri{background:#fff;color:#14102B;border-color:transparent}
#fx.pausa .fxb.pri{color:#0A2A22}#fx.fim .fxb.pri{background:#FBBF24;color:#2A1A05}
.fxb:active{transform:scale(.97)}
.fxb .enche{position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(239,68,68,.55);transition:none}
.fxb.segura .enche{width:100%;transition:width 1.2s linear}
.fxb .tx{position:relative;display:inline-flex;align-items:center;gap:8px}
.fxdica{position:relative;font-size:.72rem;opacity:.5;text-align:center;margin-top:10px}
.fxpontos{display:flex;gap:6px;justify-content:center}.fxpontos i{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.2)}.fxpontos i.on{background:#A78BFA}
.fxconf{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.fxconf i{position:absolute;top:-12px;width:8px;height:14px;border-radius:2px;animation:fxCai 2.6s ease-in forwards}
@keyframes fxCai{to{transform:translateY(110vh) rotate(720deg);opacity:.2}}
@media (orientation:landscape) and (max-height:520px){#fx{flex-direction:row;padding:16px 28px}.fxmeio{flex-direction:row;justify-content:center;gap:28px}.fxtopo{position:absolute;top:12px;left:24px;right:24px;width:auto}.fxbot{flex-direction:column;max-width:200px}.fxfr{display:none}}
`;document.head.appendChild(st);})();

/* ---------- tela cheia + tela acesa + travar o voltar ---------- */
async function fxPrende(){try{if(document.documentElement.requestFullscreen&&!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:"hide"});}catch(e){}
  try{if("wakeLock" in navigator&&!FX.lock){FX.lock=await navigator.wakeLock.request("screen");FX.lock.addEventListener("release",()=>{FX.lock=null;});}}catch(e){}
  if(!FX.hist&&!USE_CW){try{history.pushState({fx:1},"");FX.hist=true;}catch(e){}}}
async function fxSolta(){try{if(FX.lock){await FX.lock.release();FX.lock=null;}}catch(e){}try{if(document.fullscreenElement)await document.exitFullscreen();}catch(e){}}
window.addEventListener("popstate",e=>{if(USE_CW&&FX.el&&FX.modo!=="fim"){e.stopImmediatePropagation();GUARD=false;guard();toast("lock","Sessão de foco em andamento","Para sair, segure Encerrar.");}},true);
window.addEventListener("popstate",()=>{if(USE_CW)return;if(FX.el&&FX.modo!=="fim"){try{history.pushState({fx:1},"");}catch(e){}toast("lock","Sessão de foco em andamento","Para sair, segure Encerrar.");}else FX.hist=false;});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&FX.el){fxPrende();fxTique();}});

/* ---------- desenho ---------- */
const FX_R=46,FX_C=2*Math.PI*FX_R;
const fxHora=ms=>new Date(ms).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
function fxAbre(){if(!FX.el){FX.el=document.createElement("div");FX.el.id="fx";FX.el.setAttribute("role","dialog");FX.el.setAttribute("aria-modal","true");FX.el.setAttribute("aria-label","Sessão de foco");
    /* toques aqui não chegam aos gestos do app (voltar, atualizar…) */
    ["touchstart","touchmove","touchend","pointerdown","click"].forEach(ev=>FX.el.addEventListener(ev,e=>{if(ev==="click"){const b=e.target.closest("[data-fx]");if(b)fxAcao(b.dataset.fx,b);}e.stopPropagation();},{passive:ev!=="click"}));
    fxSeguraLiga(FX.el);document.body.appendChild(FX.el);document.body.style.overflow="hidden";fxPrende();}
  fxDesenha();}
function fxFecha(){if(FX.el){FX.el.remove();FX.el=null;}document.body.style.overflow="";FX.modo="";fxSolta();if(FX.hist){FX.hist=false;try{history.back();}catch(e){}}try{rr();}catch(e){}}

function fxDesenha(){if(!FX.el)return;const P=FX.pausa,F=typeof FOCO!=="undefined"?FOCO:null;
  if(FX.modo==="fim"){const d=FX.fim||{};FX.el.className="fim";const hoje=(dia().foco||0);
    FX.el.innerHTML=`<div class="fxbg"></div><div class="fxconf">${Array.from({length:40},(_,i)=>`<i style="left:${Math.random()*100}%;background:${["#FBBF24","#A78BFA","#34D399","#F472B6","#60A5FA"][i%5]};animation-delay:${Math.random()*1.2}s"></i>`).join("")}</div>
     <div class="fxtopo"><span>${ic("medal")} Sessão concluída</span><span>${fxHora(Date.now())}</span></div>
     <div class="fxmeio"><div class="fxrot">${d.pausa?"Pausa encerrada":"Você conseguiu"}</div><div class="fxanel"><svg viewBox="0 0 100 100"><circle class="tr" cx="50" cy="50" r="${FX_R}" fill="none" stroke-width="5"/><circle class="pg" cx="50" cy="50" r="${FX_R}" fill="none" stroke-width="5" stroke-linecap="round" stroke-dasharray="${FX_C}" stroke-dashoffset="0"/></svg>
       <div class="fxt"><b>${d.pausa?"✓":"+"+d.min}</b><span>${d.pausa?"Bora pra próxima":"minutos de foco"}</span></div></div>
       <div class="fxfr">${d.pausa?"Descansou. Agora mais uma rodada?":`Hoje você já somou <b>${hoje} min</b> de foco${d.estudo?" · contou como estudo":""}.`}</div></div>
     <div style="width:100%;max-width:420px"><div class="fxbot">${d.pausa?"":`<button class="fxb pri" data-fx="pausa5">${ic("coffee")} Pausa 5 min</button>`}<button class="fxb ${d.pausa?"pri":""}" data-fx="nova" data-m="25">${ic("play")} 25 min</button><button class="fxb" data-fx="nova" data-m="50">${ic("play")} 50 min</button></div>
       <div class="fxbot" style="margin-top:10px"><button class="fxb" data-fx="sair">${ic("house")} Voltar ao app</button></div></div>`;return;}
  if(P){FX.modo="pausa";FX.el.className="pausa";}else if(F){FX.modo="foco";FX.el.className=F.paused!=null?"parado":"";}else return;
  const tot=P?P.dur*60000:F.dur*60000;
  FX.el.innerHTML=`<div class="fxbg"></div>
   <div class="fxtopo"><span>${ic(P?"coffee":F.estudo?"graduation-cap":"timer")} ${P?"Pausa":F.estudo?"Estudo":"Foco"} · ${P?P.dur:F.dur} min</span><span id="fxRel">${fxHora(Date.now())}</span></div>
   <div class="fxmeio"><div class="fxrot" id="fxRot"></div>${P?"":`<div class="fxlab">${esc(F.label||"Sessão de foco")}</div>`}
    <div class="fxanel"><svg viewBox="0 0 100 100"><defs><linearGradient id="fxg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C4B5FD"/><stop offset="1" stop-color="#818CF8"/></linearGradient></defs>
      <circle class="tr" cx="50" cy="50" r="${FX_R}" fill="none" stroke-width="4.5"/><circle id="fxPg" class="pg" cx="50" cy="50" r="${FX_R}" fill="none" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="${FX_C}" stroke-dashoffset="0"/></svg>
     <div class="fxt"><b id="fxT">--:--</b><span id="fxFim"></span></div></div>
    <div class="fxfr" id="fxFr">${esc(P?FX_PAUSA[0]:FX_FRASES[Math.floor(Date.now()/1000/600)%FX_FRASES.length])}</div></div>
   <div style="width:100%;max-width:420px"><div class="fxbot">
     ${P?`<button class="fxb" data-fx="pulaPausa">${ic("skip-forward")} Pular pausa</button>`
       :`<button class="fxb" data-fx="pausar">${ic(F.paused!=null?"play":"pause")} ${F.paused!=null?"Retomar":"Pausar"}</button><button class="fxb" data-segura="encerrar"><span class="enche"></span><span class="tx">${ic("square")} Encerrar</span></button>`}
   </div><p class="fxdica">${P?"Quando a pausa acabar, o app avisa.":"Para encerrar, segure o botão por 1 segundo."}</p></div>`;
  fxTique(tot);}

/* atualização a cada segundo, só dos números (o resto da tela fica parado) */
function fxTique(tot){if(!FX.el||FX.modo==="fim")return;const P=FX.pausa,F=typeof FOCO!=="undefined"?FOCO:null;
  let left,dur,end;if(P){left=Math.max(0,P.end-Date.now());dur=P.dur*60000;end=P.end;}else if(F){left=focoLeft();dur=F.dur*60000;end=F.paused!=null?Date.now()+F.paused:F.end;}else return;
  const t=$("fxT"),pg=$("fxPg"),fim=$("fxFim"),rel=$("fxRel"),rot=$("fxRot");
  if(t)t.textContent=mmss(left);if(pg)pg.style.strokeDashoffset=String(FX_C*(1-left/dur));
  if(fim)fim.textContent=F&&F.paused!=null&&!P?"pausado":"termina às "+fxHora(end);if(rel)rel.textContent=fxHora(Date.now());
  if(rot){const pc=1-left/dur;rot.textContent=P?"Respira":F.paused!=null?"Em pausa":pc<.1?"Começando":pc<.5?"Mergulhado":pc<.85?"Mais da metade":"Reta final";}
  const fr=$("fxFr");if(fr&&!P){const i=Math.floor((dur-left)/1000/300)%FX_FRASES.length;if(fr.dataset.i!==String(i)){fr.dataset.i=i;fr.style.opacity=0;setTimeout(()=>{fr.textContent=FX_FRASES[i];fr.style.opacity=.85;},500);}}
  if(P&&left<=0){FX.pausa=null;fxSalvaPausa();try{notify("Pausa terminou","Bora pra próxima sessão de foco.");}catch(e){}try{navigator.vibrate&&navigator.vibrate([200,100,200]);}catch(e){}FX.fim={pausa:true};FX.modo="fim";fxDesenha();}}

/* ---------- ações ---------- */
function fxAcao(a,b){if(a==="pausar"){ACT.focoPause();fxDesenha();}
  else if(a==="pulaPausa"){FX.pausa=null;fxSalvaPausa();FX.fim={pausa:true};FX.modo="fim";fxDesenha();}
  else if(a==="pausa5"){FX.pausa={dur:5,end:Date.now()+5*60000};fxSalvaPausa();FX.modo="pausa";fxDesenha();}
  else if(a==="nova"){FX.modo="";ACT.focoGo({dataset:{m:b.dataset.m}});}
  else if(a==="sair"){fxFecha();}}
function fxSeguraLiga(root){let tm=null,bt=null;const para=()=>{clearTimeout(tm);if(bt)bt.classList.remove("segura");bt=null;};
  root.addEventListener("pointerdown",e=>{const b=e.target.closest("[data-segura]");if(!b)return;bt=b;b.classList.add("segura");try{navigator.vibrate&&navigator.vibrate(15);}catch(x){}
    tm=setTimeout(()=>{para();FX.modo="";FX.fimManual=true;ACT.focoStop();fxFecha();},1200);});
  ["pointerup","pointercancel","pointerleave"].forEach(ev=>root.addEventListener(ev,para));}

/* ---------- ligação com o foco que já existe ---------- */
const _fxGo=ACT.focoGo;ACT.focoGo=function(el){const r=_fxGo.apply(this,arguments);FX.pausa=null;fxSalvaPausa();FX.modo="";FX.fimManual=false;
  if(typeof FOCO!=="undefined"&&FOCO){FX.ult={dur:FOCO.dur,end:FOCO.end,estudo:!!FOCO.estudo};fxAbre();}return r;};
const _fxStop=ACT.focoStop;ACT.focoStop=function(){FX.fimManual=true;const r=_fxStop.apply(this,arguments);if(FX.el&&FX.modo!=="fim")fxFecha();return r;};

setInterval(()=>{const F=typeof FOCO!=="undefined"?FOCO:null;
  if(F){FX.ult={dur:F.dur,end:F.end,estudo:!!F.estudo,paused:F.paused};if(!FX.el)fxAbre();else if(FX.modo==="foco")fxTique();return;}
  if(FX.pausa){if(!FX.el)fxAbre();else fxTique();return;}
  /* o foco acabou sozinho (tempo esgotado) → tela de comemoração */
  if(FX.ult){const u=FX.ult;FX.ult=null;if(!FX.fimManual&&u.paused==null&&Date.now()>=u.end-1500){FX.fim={min:u.dur,estudo:u.estudo};FX.modo="fim";
      try{navigator.vibrate&&navigator.vibrate([300,120,300,120,500]);}catch(e){}if(!FX.el)fxAbre();else fxDesenha();}
    else if(FX.el&&FX.modo!=="fim")fxFecha();}},500);

/* abriu o app no meio de uma sessão: volta direto pra tela cheia */
setTimeout(()=>{if((typeof FOCO!=="undefined"&&FOCO)||FX.pausa)fxAbre();},600);
