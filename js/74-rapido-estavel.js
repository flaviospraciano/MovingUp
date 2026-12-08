"use strict";
/* ======================================================================
   RÁPIDO E ESTÁVEL (v4.6)
   1. Lembra o tema (claro/escuro) no aparelho: a abertura já nasce na cor certa.
   2. Uma tela com erro não trava o app: aparece um aviso com "Voltar ao início".
   3. Um botão com erro não trava o app: aparece um aviso e o resto segue funcionando.
   4. Se a abertura passar de 12 s, aparecem "Tentar de novo" e "Abrir limpo".
   ====================================================================== */

/* 1. tema salvo no aparelho */
(function(){const _ap=applyTheme;applyTheme=function(){const r=_ap.apply(this,arguments);try{localStorage.setItem("mu_tema",JSON.stringify(cfg().tema2||"light"));}catch(e){}return r;};})();

/* aviso de erro sem incomodar: no máximo um a cada 8 s */
let MU_ERR_T=0;
function muFalha(onde,e){try{console.error("[Moving Up]",onde,e);}catch(x){}
  if(Date.now()-MU_ERR_T<8000)return;MU_ERR_T=Date.now();
  try{toast("triangle-alert","Algo falhou, mas o app segue funcionando","Se repetir, toque em Início e tente de novo.");}catch(x){}}
window.addEventListener("error",ev=>{if(ev&&ev.filename&&!/\/js\/|index\.html/.test(ev.filename))return;muFalha("erro",ev.error||ev.message);});
window.addEventListener("unhandledrejection",ev=>{const m=String(ev&&ev.reason&&(ev.reason.message||ev.reason)||"");
  if(/network|offline|Failed to fetch|unavailable|permission|aborted|Load failed/i.test(m))return;muFalha("promessa",ev.reason);});

/* 2. tela com erro: mostra uma tela de socorro em vez de congelar */
(function(){const _r=render;render=function(){try{return _r.apply(this,arguments);}
  catch(e){console.error("[Moving Up] tela",VIEW&&VIEW.v,e);const host=$("view");if(!host)return;
    host.innerHTML=`<div class="app" style="padding-top:10vh;text-align:center"><div class="cflock" style="margin:0 auto;background:linear-gradient(140deg,#B45309,#F59E0B)">${ic("triangle-alert")}</div>
      <h2 style="margin:14px 0 6px">Esta tela teve um problema</h2><p class="small muted">Seus dados estão salvos. Volte ao início e tente abrir de novo.</p>
      <div class="btns" style="max-width:360px;margin:16px auto 0"><button class="btn full" data-a="muInicio">${ic("house")} Voltar ao início</button><button class="btn ghost full" data-a="muRecarrega">${ic("refresh-cw")} Recarregar o app</button></div></div>`;
    try{renderNav();hydrate(host);}catch(x){}}};})();
ACT.muInicio=()=>{try{closeSheet();}catch(e){}VIEW={v:"home"};STACK=[];rr();};
ACT.muRecarrega=()=>location.reload();

/* 3. todo botão protegido: um erro vira aviso, não trava a tela */
(function(){const prot=(k,f)=>{if(typeof f!=="function"||f.__mu)return f;const w=function(){try{const r=f.apply(this,arguments);if(r&&typeof r.then==="function")r.catch(e=>muFalha("botão "+k,e));return r;}catch(e){muFalha("botão "+k,e);}};w.__mu=1;return w;};
  Object.keys(ACT).forEach(k=>{ACT[k]=prot(k,ACT[k]);});
  /* os que forem criados depois também ficam protegidos */
  try{const alvo=ACT;window.ACT_PROT=prot;Object.keys(CH||{}).forEach(k=>{CH[k]=prot(k,CH[k]);});
    setTimeout(()=>{Object.keys(alvo).forEach(k=>{alvo[k]=prot(k,alvo[k]);});},4000);}catch(e){}})();

/* 4. abertura demorando: oferece saída em vez de ficar parado */
(function(){const sp=$("splash");if(!sp)return;const box=sp.firstElementChild;if(!box)return;
  const a=document.createElement("div");a.className="muajuda";
  a.innerHTML=`<p class="small muted" style="margin:0 0 4px">Está demorando mais que o normal…</p><button class="btn" onclick="location.reload()">Tentar de novo</button><button class="btn ghost" id="muLimpo">Abrir limpo (atualiza o app)</button>`;
  box.appendChild(a);
  setTimeout(()=>{if(document.getElementById("splash"))a.classList.add("on");},12000);
  a.querySelector("#muLimpo").onclick=async()=>{try{const ks=await caches.keys();await Promise.all(ks.filter(k=>k.startsWith("mu-v")).map(k=>caches.delete(k)));
    const rs=navigator.serviceWorker?await navigator.serviceWorker.getRegistrations():[];await Promise.all(rs.map(r=>r.unregister()));}catch(e){}location.reload();};})();
