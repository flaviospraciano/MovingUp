"use strict";
/* ======================================================================
   FLUIDEZ (v4.7) — transições rápidas entre as partes do app
   1. Toque: resposta visual na hora, sem atraso de 300 ms; a barra de baixo troca de aba já no toque.
   2. Transições: a tela nova desliza (avançar →, voltar ←, trocar de aba = surge suave).
   3. Memória de rolagem: ao voltar ou trocar de aba, você cai no mesmo ponto onde estava.
   4. Antecipação: o app aquece as telas principais quando o celular está parado.
   5. Atualização parcial: quando algo muda na mesma tela, só o que mudou é redesenhado
      (listas horizontais, campos e rolagens internas ficam onde estavam).
   6. Gestos: arrastar da borda esquerda volta; arrastar a janela de baixo para baixo fecha;
      puxar o topo da tela para baixo atualiza.
   7. Abertura instantânea: o Início da última vez aparece na hora (o index.html desenha) e
      é trocado pelos dados novos assim que eles chegam.
   8. Trabalho pesado fora do caminho: tarefas de fundo esperam o celular ficar parado e
      cartões fora da tela não gastam processamento.
   ====================================================================== */
const MUF={key:"",stack:0,scr:{},snap:!!window.MU_SNAP_ON};
const idle=fn=>(window.requestIdleCallback?requestIdleCallback(fn,{timeout:1500}):setTimeout(fn,120));
const reduz=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- CSS ---------- */
(function(){const st=document.createElement("style");st.textContent=`
html{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
[data-a]{touch-action:manipulation}
.mu-press{transform:scale(.97);filter:brightness(.96);transition:transform .06s,filter .06s}
@keyframes muFwd{from{opacity:.35;transform:translateX(22px)}to{opacity:1;transform:none}}
@keyframes muBack{from{opacity:.35;transform:translateX(-22px)}to{opacity:1;transform:none}}
@keyframes muFade{from{opacity:.4;transform:translateY(6px)}to{opacity:1;transform:none}}
#view.mu-fwd{animation:muFwd .2s cubic-bezier(.2,.8,.2,1)}
#view.mu-back{animation:muBack .2s cubic-bezier(.2,.8,.2,1)}
#view.mu-fade{animation:muFade .18s ease-out}
@media (prefers-reduced-motion:reduce){#view.mu-fwd,#view.mu-back,#view.mu-fade{animation:none}}
/* cartões fora da tela não são desenhados até você rolar até eles */
.cflist>.cfc,.cf45lista>.cf45l,.list>.item,.cards>.card{content-visibility:auto;contain-intrinsic-size:auto 140px}
.mu-swipe{position:fixed;left:0;top:50%;width:44px;height:44px;margin-top:-22px;border-radius:0 22px 22px 0;background:var(--sf);box-shadow:var(--shadow);display:grid;place-items:center;z-index:60;transform:translateX(-48px);pointer-events:none;opacity:.95}
.mu-ptr{position:fixed;left:50%;top:8px;width:38px;height:38px;margin-left:-19px;border-radius:50%;background:var(--sf);box-shadow:var(--shadow);display:grid;place-items:center;z-index:60;transform:translateY(-60px);pointer-events:none}
#sheet .in{will-change:transform}`;document.head.appendChild(st);})();

/* ---------- 5. atualização parcial (só muda o que mudou) ---------- */
const MUF_NAO=/<(canvas|video|iframe|audio)\b/i;
function mufAttrs(a,b){for(const at of [...a.attributes])if(!b.hasAttribute(at.name))a.removeAttribute(at.name);
  for(const at of [...b.attributes])if(a.getAttribute(at.name)!==at.value)a.setAttribute(at.name,at.value);
  const t=a.tagName;if(t==="INPUT"&&a!==document.activeElement){a.value=b.getAttribute("value")||"";a.checked=b.hasAttribute("checked");}
  else if(t==="SELECT"&&a!==document.activeElement){const s=[...b.options].findIndex(o=>o.hasAttribute("selected"));if(s>=0)a.selectedIndex=s;}}
function mufFilhos(a,b){const nb=[...b.childNodes];let i=0;
  for(;i<nb.length;i++){const n=nb[i],o=a.childNodes[i];
    if(!o){a.appendChild(n);continue;}
    if(o.nodeType!==n.nodeType){a.replaceChild(n,o);continue;}
    if(n.nodeType===3||n.nodeType===8){if(o.nodeValue!==n.nodeValue)o.nodeValue=n.nodeValue;continue;}
    if(n.nodeType!==1){a.replaceChild(n,o);continue;}
    if(o.tagName!==n.tagName||(o.id||"")!==(n.id||"")||(o.dataset.id||"")!==(n.dataset.id||"")){a.replaceChild(n,o);continue;}
    mufAttrs(o,n);
    if(o.tagName==="TEXTAREA"){if(o!==document.activeElement&&o.value!==n.value)o.value=n.value;continue;}
    if(o.tagName==="svg"||o.tagName==="SVG"){if(o.innerHTML!==n.innerHTML)o.innerHTML=n.innerHTML;continue;}
    mufFilhos(o,n);}
  while(a.childNodes.length>nb.length)a.removeChild(a.lastChild);}

/* intercepta a troca de conteúdo da tela principal */
(function(){const host=$("view");if(!host)return;const D=Object.getOwnPropertyDescriptor(Element.prototype,"innerHTML");
  Object.defineProperty(host,"innerHTML",{configurable:true,get(){return D.get.call(this);},set(html){html=String(html);
    /* abertura instantânea: ignora a tela "carregando" do login enquanto o Início salvo está à mostra */
    if(MUF.snap&&/class="splash"/.test(html)&&html.length<6000)return;
    const k=(VIEW&&VIEW.v||"")+"|"+(VIEW&&VIEW.tab||"")+"|"+(VIEW&&VIEW.id||""),mesma=k===MUF.key&&!MUF.snap,st=STACK?STACK.length:0;
    if(mesma&&!MUF_NAO.test(html)&&!MUF_NAO.test(D.get.call(this))){try{const t=document.createElement("template");t.innerHTML=html;mufFilhos(this,t.content);return;}catch(e){console.warn("parcial",e);}}
    D.set.call(this,html);
    if(!mesma){const dir=MUF.snap?"":st>MUF.stack?"mu-fwd":st<MUF.stack?"mu-back":"mu-fade";const antes=MUF.key;MUF.key=k;MUF.stack=st;MUF.snap=false;window.MU_SNAP_ON=false;
      if(dir&&!reduz&&antes){this.classList.remove("mu-fwd","mu-back","mu-fade");void this.offsetWidth;this.classList.add(dir);}
      /* 3. volta para onde estava (ao voltar ou trocar de aba) */
      const y=dir==="mu-fwd"?0:(MUF.scr[k]||0);if(y)requestAnimationFrame(()=>requestAnimationFrame(()=>window.scrollTo(0,y)));}}});
  host.addEventListener("animationend",()=>host.classList.remove("mu-fwd","mu-back","mu-fade"));})();

/* 3. guarda a rolagem de cada tela */
let mufRaf=0;window.addEventListener("scroll",()=>{if(mufRaf)return;mufRaf=requestAnimationFrame(()=>{mufRaf=0;if(MUF.key)MUF.scr[MUF.key]=window.scrollY;});},{passive:true});

/* ---------- 1. toque ---------- */
(function(){let alvo=null;const solta=()=>{if(alvo){alvo.classList.remove("mu-press");alvo=null;}};
  document.addEventListener("pointerdown",e=>{const el=e.target.closest("[data-a],button,.item");if(!el||el.disabled)return;alvo=el;el.classList.add("mu-press");
    /* barra de baixo: troca de aba já no toque */
    const nav=e.target.closest("#nav [data-a]");if(nav&&e.button===0){const f=ACT[nav.dataset.a];if(f){window.__navT=Date.now();try{f(nav,e);}catch(x){}}}},{passive:true});
  ["pointerup","pointercancel","pointerleave","scroll"].forEach(ev=>document.addEventListener(ev,solta,{passive:true,capture:true}));
  /* o clique que vem depois do toque na barra não repete a ação */
  document.addEventListener("click",e=>{if(window.__navT&&Date.now()-window.__navT<700&&e.target.closest("#nav [data-a]")){e.stopImmediatePropagation();e.preventDefault();window.__navT=0;}},true);})();

/* ---------- 6. gestos ---------- */
(function(){let sx=0,sy=0,modo="",dx=0,dy=0,ind=null;const sheetAberto=()=>!$("sheet").classList.contains("hidden");
  const indic=(cls,icn)=>{if(!ind){ind=document.createElement("div");ind.className=cls;ind.innerHTML=ic(icn);document.body.appendChild(ind);}return ind;};
  document.addEventListener("touchstart",e=>{if(e.touches.length!==1)return;const t=e.touches[0];sx=t.clientX;sy=t.clientY;dx=dy=0;modo="";
    if(sheetAberto()){const pn=$("sheet").querySelector(".in");if(pn&&pn.contains(e.target)&&pn.scrollTop<=0&&!e.target.closest("input,textarea,select,.seg,.tabs"))modo="sheet";}
    else if(sx<24&&STACK&&STACK.length)modo="borda";
    else if(window.scrollY<=0&&!e.target.closest("input,textarea,.board,.tabs,.cfcats"))modo="topo";},{passive:true});
  document.addEventListener("touchmove",e=>{if(!modo)return;const t=e.touches[0];dx=t.clientX-sx;dy=t.clientY-sy;
    if(modo==="borda"){if(Math.abs(dy)>50){modo="";if(ind){ind.remove();ind=null;}return;}const p=Math.max(0,Math.min(dx,120));indic("mu-swipe","chevron-left").style.transform=`translateX(${p-48}px)`;}
    else if(modo==="sheet"){const pn=$("sheet").querySelector(".in");if(pn&&dy>0){pn.style.transition="none";pn.style.transform=`translateY(${dy}px)`;}}
    else if(modo==="topo"){if(dy<0||Math.abs(dx)>Math.abs(dy)){modo="";if(ind){ind.remove();ind=null;}return;}const p=Math.min(dy,110);indic("mu-ptr","refresh-cw").style.transform=`translateY(${p-60}px) rotate(${p*3}deg)`;}},{passive:true});
  document.addEventListener("touchend",()=>{const m=modo;modo="";if(ind){ind.remove();ind=null;}
    if(m==="borda"&&dx>80)ACT.back();
    else if(m==="sheet"){const pn=$("sheet").querySelector(".in");if(pn){pn.style.transition="transform .18s";if(dy>110){pn.style.transform="translateY(100%)";setTimeout(()=>{closeSheet();},170);}else pn.style.transform="";}}
    else if(m==="topo"&&dy>95){rr();try{navigator.vibrate&&navigator.vibrate(10);}catch(e){}toast("refresh-cw","Atualizado","");}},{passive:true});})();

/* ---------- 7. abertura instantânea: guarda o Início ---------- */
function mufGuarda(){try{if(VIEW.v!=="home"||STACK.length||!DB.be)return;const h=$("view").innerHTML;if(h.length>350000)return;
  localStorage.setItem("mu_snap",JSON.stringify({h,n:$("navIn").innerHTML,t:Date.now()}));}catch(e){try{localStorage.removeItem("mu_snap");}catch(x){}}}
(function(){const _r=render;render=function(){const r=_r.apply(this,arguments);if(VIEW&&VIEW.v==="home"&&!STACK.length){clearTimeout(MUF.gt);MUF.gt=setTimeout(()=>idle(mufGuarda),1500);}return r;};
  const _out=ACT.logout;if(_out)ACT.logout=function(){try{localStorage.removeItem("mu_snap");}catch(e){}return _out.apply(this,arguments);};
  const _sl=showLogin;showLogin=function(){MUF.snap=false;window.MU_SNAP_ON=false;try{localStorage.removeItem("mu_snap");}catch(e){}return _sl.apply(this,arguments);};})();

/* ---------- 8. tarefas de fundo quando o celular está parado ---------- */
(function(){if(typeof habAuto43==="function"){const _h=habAuto43;let fila=0;habAuto43=function(){const a=arguments;if(fila)return;fila=1;idle(()=>{fila=0;try{_h.apply(this,a);}catch(e){console.warn(e);}});};}
  if(typeof tick==="function"){const _t=tick;tick=function(){const a=arguments;idle(()=>{try{_t.apply(this,a);}catch(e){console.warn(e);}});};}})();

/* ---------- 4. antecipação: aquece os ícones e as imagens das telas principais ---------- */
setTimeout(()=>idle(()=>{try{const h=document.createElement("div");h.style.cssText="position:absolute;width:0;height:0;overflow:hidden;visibility:hidden";
  h.innerHTML=Object.keys(ICONS).slice(0,400).map(k=>ic(k)).join("");document.body.appendChild(h);setTimeout(()=>h.remove(),50);}catch(e){}}),5000);
/* se a internet não deixar os dados novos chegarem, avisa que é a versão salva */
setTimeout(()=>{if(MUF.snap&&!DB.be){try{toast("wifi-off","Mostrando a última versão salva","Os dados novos aparecem assim que a conexão voltar.");}catch(e){}}},15000);
