"use strict";
/* ======================================================================
   VISUAL 8.12 · uma só família de letras em todas as telas (Inter + Inter Tight),
   cartões mais finos, pastas sem foto compactas, números alinhados.
   ====================================================================== */
(function(){if(document.getElementById("vis812"))return;
  if(!document.querySelector('link[href*="DM+Sans"]')){const l=document.createElement("link");l.rel="stylesheet";
    l.href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=Archivo:wght@600;700;800;900&display=swap";document.head.appendChild(l);}
  const st=document.createElement("style");st.id="vis812";st.textContent=`
:root:root,:root:root[data-theme],:root:root[data-theme="auto"]{--disp:"Archivo","DM Sans",system-ui,sans-serif;--body:"DM Sans",system-ui,-apple-system,"Segoe UI",sans-serif;--mono:"DM Sans",system-ui,sans-serif}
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

/* ======================================================================
   CORES DA IDENTIDADE CENTELHA (Noite · Centelha · Brasa · Aurora · Festa · Âmbar · Creme)
   fundo noite com auroras, cartões de vidro em relevo, botões em degradê
   ====================================================================== */
(function(){if(document.getElementById("visCent"))return;const st=document.createElement("style");st.id="visCent";st.textContent=`
:root:root,:root:root[data-theme],:root:root[data-theme="auto"],:root:root[data-theme="light"],:root:root[data-theme="dark"]{--bg:#100C2A;--sf:#1A1440;--sf2:#211A4C;--sf3:#2D245F;--line:rgba(255,246,230,.09);--ink:#FFF6E6;--soft:#D3CBEA;--faint:#9E95C4;
  --brand:#FFC93C;--acc:#FFC93C;--acc2:#6C4CF1;--sun:#FFC93C;--ok:#5BE3A0;--wait:#FFC93C;--no:#FF4F7B;--okbg:rgba(91,227,160,.13);--waitbg:rgba(255,201,60,.14);--nobg:rgba(255,79,123,.15);--oktx:#9CF0C6;--waittx:#FFE08A;--notx:#FFB0C3;
  --topbg:rgba(16,12,42,.8);--navbg:rgba(20,15,52,.94);--shadow:0 18px 40px -20px rgba(4,2,18,.9);color-scheme:only dark}
:root:root [style*="--c1"]{--t:color-mix(in srgb,var(--c1) 16%,#1A1440);--t2:color-mix(in srgb,var(--c1) 26%,#1A1440);--t3:color-mix(in srgb,var(--c1) 40%,#1A1440);--deep:color-mix(in srgb,var(--c1) 55%,#FFF6E6)}
html body{background:radial-gradient(1100px 700px at 105% -10%,rgba(108,76,241,.38),transparent 60%),radial-gradient(900px 620px at -15% 105%,rgba(255,106,19,.20),transparent 62%),radial-gradient(800px 520px at 55% 125%,rgba(255,79,123,.16),transparent 60%),radial-gradient(600px 400px at 15% -5%,rgba(255,201,60,.08),transparent 60%),#100C2A!important;background-attachment:fixed!important;color:var(--ink)}
/* cartões de vidro com relevo */
.card,.cmd-c,.fin,.qn-col,.lg-card,.rfac,.pc{background:linear-gradient(160deg,rgba(255,246,230,.075),rgba(255,246,230,.02))!important;border:1px solid rgba(255,246,230,.10)!important;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 22px 44px -22px rgba(4,2,18,.85)!important;backdrop-filter:blur(12px) saturate(1.2);-webkit-backdrop-filter:blur(12px) saturate(1.2)}
.qn-card,.tp-it,.mit{transition:transform .15s,box-shadow .15s,border-color .15s}
.qn-card{background:linear-gradient(160deg,rgba(255,246,230,.09),rgba(255,246,230,.035))!important;border-color:rgba(255,246,230,.10)!important;box-shadow:0 8px 18px -10px rgba(4,2,18,.9)!important}
.qn-card:hover,.alb:hover .cv{transform:translateY(-2px)}
/* botões principais: degradê Centelha → Brasa */
.btn:not(.ghost):not(.danger):not(.lk),.lg-btn,.fab{background:linear-gradient(135deg,#FFC93C,#FF8A2A 55%,#FF6A13)!important;color:#100C2A!important;border:0!important;box-shadow:0 10px 24px -10px rgba(255,106,19,.65),inset 0 1px 0 rgba(255,255,255,.35)!important}
.btn:not(.ghost):not(.danger):not(.lk):hover{filter:brightness(1.06)}
.btn.ghost{border-color:rgba(255,246,230,.16)!important}
/* barra lateral e navegação */
.dk-side{background:linear-gradient(185deg,rgba(108,76,241,.22),rgba(16,12,42,.35) 40%,rgba(255,79,123,.08))!important;border-right:1px solid rgba(255,246,230,.07)!important}
.dk-side [aria-current="page"],.dk-side .on,.dk-nav .on{background:linear-gradient(90deg,rgba(108,76,241,.45),rgba(255,79,123,.18))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}
#nav{background:linear-gradient(180deg,rgba(26,20,64,.88),rgba(16,12,42,.96))!important;backdrop-filter:blur(14px);border-top:1px solid rgba(255,246,230,.08)!important}
#nav .on .ni,#nav button.on>span:first-child{background:linear-gradient(135deg,#6C4CF1,#FF4F7B)!important;color:#fff!important}
/* barras de progresso e destaques */
.bar i,.todo-pg .bar i,.rfprog i{background:linear-gradient(90deg,#6C4CF1,#FF4F7B,#FFC93C)!important}
.top{background:linear-gradient(180deg,rgba(16,12,42,.85),rgba(16,12,42,.55))!important;backdrop-filter:blur(14px)}
input,textarea,select,.in{background-color:rgba(255,246,230,.05)!important;border-color:rgba(255,246,230,.12)!important;color:var(--ink)!important}
input:focus,textarea:focus,select:focus{border-color:#FFC93C!important;box-shadow:0 0 0 4px rgba(255,201,60,.14)!important}
.cmd-hello b,.hello b{background:linear-gradient(90deg,#FFC93C,#FF6A13 50%,#FF4F7B);-webkit-background-clip:text;background-clip:text;color:transparent!important}
h1,h2,h3,.top h1,.sec h2,.cmd-h{font-weight:700!important}
.perh{background:linear-gradient(120deg,rgba(108,76,241,.55),rgba(255,79,123,.28) 55%,rgba(255,106,19,.22))!important;border:1px solid rgba(255,246,230,.12)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 20px 40px -22px rgba(108,76,241,.8)!important;color:#FFF6E6!important}
.perh .hello,.perh .small,.perh *{color:#FFF6E6!important}.hello{background:none!important}
/* login nas cores da marca */
#lgscr{background:#100C2A!important}.lg-art{background:radial-gradient(120% 90% at 0% 100%,rgba(255,106,19,.28) 0%,transparent 55%),radial-gradient(90% 80% at 100% 0%,rgba(108,76,241,.55) 0%,transparent 60%),radial-gradient(60% 50% at 70% 90%,rgba(255,79,123,.25),transparent 60%),#100C2A!important}
.lg-orb{background:radial-gradient(circle at 40% 40%,rgba(255,201,60,.32),transparent 60%),radial-gradient(circle at 70% 30%,rgba(255,79,123,.35),transparent 55%)!important}
.lg-orb2{background:radial-gradient(circle,rgba(108,76,241,.5),transparent 62%)!important}
.lg-form{background:radial-gradient(80% 60% at 50% 0%,rgba(108,76,241,.18),transparent 70%),#100C2A!important}
.lg-in input{background:#1A1440!important;border-color:rgba(255,246,230,.12)!important}.lg-art li .i{color:#FFC93C!important}
.lg-art h1{background:linear-gradient(180deg,#FFF6E6,#FFC93C)!important;-webkit-background-clip:text!important;background-clip:text!important}
.lg-lnk{color:#FFC93C!important}.lg-hab u.on{background:linear-gradient(135deg,#FFC93C,#FF6A13)!important}`;document.head.appendChild(st);})();
