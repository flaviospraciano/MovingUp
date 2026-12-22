"use strict";
/* ======================================================================
   VISUAL 8.12 · uma só família de letras em todas as telas (Inter + Inter Tight),
   cartões mais finos, pastas sem foto compactas, números alinhados.
   ====================================================================== */
(function(){if(document.getElementById("vis812"))return;
  if(!document.querySelector('link[href*="Inter+Tight"]')){const l=document.createElement("link");l.rel="stylesheet";
    l.href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Inter+Tight:wght@500;600;700&display=swap";document.head.appendChild(l);}
  const st=document.createElement("style");st.id="vis812";st.textContent=`
:root:root,:root:root[data-theme],:root:root[data-theme="auto"]{--disp:"Inter Tight","Inter",system-ui,-apple-system,"Segoe UI",sans-serif;--body:"Inter",system-ui,-apple-system,"Segoe UI",sans-serif;--mono:"Inter",system-ui,sans-serif}
html body{font-family:var(--body);font-feature-settings:"cv11","ss01","tnum" 0;letter-spacing:-.011em;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
h1,h2,h3,.hello,.top h1,.sec h2,.cmd-h,.cmd-hello,.dk-brand b,.lg-art h1{font-family:var(--disp)!important;letter-spacing:-.025em!important}
.top h1{font-weight:650!important}.sec h2,.cmd-h{font-weight:600!important;letter-spacing:-.015em!important}
.cmd-hello{font-weight:500!important;letter-spacing:-.035em!important}.cmd-hello b{font-style:normal!important;font-weight:650!important;font-family:var(--disp)!important}
b,strong{font-weight:650}
.cmd-big,.cmd-big2,.cmd-free,.cmd-v,.cmd-n,.dk-top .dk-clock b,.dk-fct b,.fh-n,.ivh-n,.big{font-family:var(--disp)!important;font-weight:650!important;letter-spacing:-.03em!important;font-variant-numeric:tabular-nums lining-nums}
.dk-top .dk-clock b{font-weight:600!important}
/* cartões e superfícies mais finos */
.card,.cmd-c{border-width:1px!important;border-color:rgba(255,255,255,.06)!important;border-radius:18px!important}
:root[data-theme="light"] .card,:root[data-theme="light"] .cmd-c{border-color:rgba(10,12,20,.07)!important}
.btn{font-weight:650;letter-spacing:-.01em;border-radius:12px}
.small,.faint,small{letter-spacing:-.005em}
/* pastas/álbuns sem foto: compactos e elegantes, em vez de quadrados enormes */
.albums{grid-template-columns:repeat(auto-fill,minmax(220px,1fr))!important;gap:14px!important}
.alb .cv:not(:has(img)){aspect-ratio:16/10!important;border-radius:18px!important;border:1px solid color-mix(in srgb,var(--deep,#fff) 14%,transparent)!important;
  background:linear-gradient(145deg,color-mix(in srgb,var(--deep,#888) 22%,transparent),color-mix(in srgb,var(--deep,#888) 6%,transparent))!important;transition:transform .18s,border-color .18s}
.alb:hover .cv:not(:has(img)){transform:translateY(-2px);border-color:color-mix(in srgb,var(--deep,#fff) 35%,transparent)!important}
.alb .cv:not(:has(img)) b{font-family:var(--disp)!important;font-weight:600!important;letter-spacing:-.04em!important;font-size:2.2rem!important}
.alb .cv:not(:has(img))>span:has(.i){order:-1;width:52px;height:52px;border-radius:16px;display:grid;place-items:center;margin-bottom:6px;
  background:linear-gradient(145deg,color-mix(in srgb,var(--deep,#888) 38%,transparent),color-mix(in srgb,var(--deep,#888) 14%,transparent));
  border:1px solid color-mix(in srgb,var(--deep,#fff) 30%,transparent);box-shadow:0 8px 22px color-mix(in srgb,var(--deep,#000) 25%,transparent),inset 0 1px 0 rgba(255,255,255,.12)}
.alb .cv:not(:has(img))>span:has(.i) .i{width:28px!important;height:28px!important;font-size:28px!important;opacity:1;stroke-width:1.8}
.alb .cv:not(:has(img))>.i{width:40px!important;height:40px!important;opacity:.9}
.alb:hover .cv:not(:has(img))>span:has(.i){transform:translateY(-2px) rotate(-4deg);transition:transform .2s}
.alb>b{font-weight:650!important;margin-top:10px!important;letter-spacing:-.015em}
.alb>span{font-weight:500!important;font-variant-numeric:tabular-nums}
@media (max-width:700px){.albums{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
`;document.head.appendChild(st);})();

/* ---------- transições suaves entre telas (só quando muda de tela, não a cada atualização) ---------- */
(function(){if(window._muVT)return;window._muVT=1;let ult="";const red=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
  const chave=()=>{try{return JSON.stringify([VIEW.v,VIEW.a||"",VIEW.ano||"",VIEW.id||"",VIEW.t||""]);}catch(e){return "";}};
  const _render=render;render=function(){const k=chave();const muda=ult&&k!==ult;ult=k;
    if(muda&&document.startViewTransition&&!red()&&DB.be){try{document.startViewTransition(()=>{_render.apply(this,arguments);window.scrollTo(0,0);});return;}catch(e){}}
    if(muda&&!red()){_render.apply(this,arguments);const v=document.getElementById("view");if(v){v.classList.remove("mu-in");void v.offsetWidth;v.classList.add("mu-in");}return;}
    return _render.apply(this,arguments);};
  const st=document.createElement("style");st.textContent=`
::view-transition-old(root){animation:muOut .14s ease-in both}::view-transition-new(root){animation:muNew .2s cubic-bezier(.2,.8,.2,1) both}
@keyframes muOut{to{opacity:0;transform:translateY(-4px)}}@keyframes muNew{from{opacity:0;transform:translateY(8px)}}
#view.mu-in{animation:muNew .2s cubic-bezier(.2,.8,.2,1)}
.sheet,#sheet>*{transition:transform .22s cubic-bezier(.2,.8,.2,1),opacity .18s}
button,.btn,.card,.alb,.qn-card,.tp-it{-webkit-tap-highlight-color:transparent}
@media (prefers-reduced-motion:reduce){::view-transition-old(root),::view-transition-new(root),#view.mu-in{animation:none}}`;document.head.appendChild(st);})();
