"use strict";
/* ======================================================================
   VISUAL 8.12 · uma só família de letras em todas as telas (Inter + Inter Tight),
   cartões mais finos, pastas sem foto compactas, números alinhados.
   ====================================================================== */
(function(){if(document.getElementById("vis812"))return;
  if(!document.querySelector('link[href*="DM+Sans"]')){const l=document.createElement("link");l.rel="stylesheet";
    l.href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=Archivo:wght@600;700;800;900&display=swap";document.head.appendChild(l);}
  const st=document.createElement("style");st.id="vis812";st.textContent=`
:root:root,:root:root[data-theme],:root:root[data-theme="auto"]{--disp:"Archivo","DM Sans","MuEmoji",system-ui,sans-serif;--body:"DM Sans","MuEmoji",system-ui,-apple-system,"Segoe UI",sans-serif;--mono:"DM Sans","MuEmoji",system-ui,sans-serif}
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

/* CORES DA IDENTIDADE CENTELHA — cores chapadas, sem degradê */
(function(){if(document.getElementById("visCent"))return;
{const fe=document.createElement("style");fe.textContent='@font-face{font-family:"MuEmoji";src:local("Segoe UI Emoji"),local("Apple Color Emoji"),local("Noto Color Emoji"),url(https://fonts.gstatic.com/s/notocoloremoji/v32/Yq6P-KqIXTD0t4D9z1ESnKM3-HpFab5s79iz64w.ttf);unicode-range:U+00A9,U+00AE,U+203C,U+2049,U+2122,U+2139,U+2194-21AA,U+231A-23FF,U+24C2,U+25AA-27BF,U+2934-2935,U+2B05-2B55,U+3030,U+303D,U+3297,U+3299,U+1F000-1FAFF}';document.head.appendChild(fe);}
if(!document.querySelector('link[href*="Newsreader"]')){const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;0,6..72,700;1,6..72,500;1,6..72,600&display=swap";document.head.appendChild(l);}
const st=document.createElement("style");st.id="visCent";st.textContent=`
:root:root,:root:root[data-theme],:root:root[data-theme="auto"],:root:root[data-theme="light"],:root:root[data-theme="dark"]{--bg:#0B0820;--sf:#1A1440;--sf2:#1F1849;--sf3:#2B2358;--line:rgba(255,246,230,.10);--ink:#FFF6E6;--soft:#D3CBEA;--faint:#9E95C4;
  --brand:#FFC93C;--acc:#FFC93C;--acc2:#6C4CF1;--sun:#FFC93C;--ok:#5BE3A0;--wait:#FFC93C;--no:#FF4F7B;--okbg:rgba(91,227,160,.13);--waitbg:rgba(255,201,60,.14);--nobg:rgba(255,79,123,.15);--oktx:#9CF0C6;--waittx:#FFE08A;--notx:#FFB0C3;
  --topbg:#100C2A;--navbg:#16113A;--shadow:0 14px 30px -18px rgba(4,2,18,.9);color-scheme:only dark}
:root:root [style*="--c1"]{--t:color-mix(in srgb,var(--c1) 16%,#1A1440);--t2:color-mix(in srgb,var(--c1) 26%,#1A1440);--t3:color-mix(in srgb,var(--c1) 40%,#1A1440);--deep:color-mix(in srgb,var(--c1) 55%,#FFF6E6)}
html body{background:#0B0820!important;color:var(--ink)}
#sheet .in,.sheet .in{background:var(--sf)!important;border:1px solid rgba(255,246,230,.10);border-bottom:0}
.sheet{background:rgba(5,4,16,.72)!important}
body,input,textarea,select,button{font-family:var(--body)}

.ntx,.cmd-nota .ntx{color:#FFF6E6!important}
.card,.cmd-c,.fin,.qn-col,.lg-card,.rfac,.pc{background:#1A1440!important;border:1px solid rgba(255,246,230,.10)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 16px 32px -20px rgba(4,2,18,.9)!important}
.qn-card{background:#2A2262!important;border:1px solid rgba(255,246,230,.13)!important;box-shadow:0 6px 14px -10px rgba(4,2,18,.9)!important;transition:transform .15s}
.qn-card:hover{transform:translateY(-2px)}
.btn:not(.ghost):not(.danger):not(.lk),.lg-btn,.fab{background:#FFC93C!important;color:#100C2A!important;border:0!important;box-shadow:0 6px 16px -8px rgba(255,201,60,.5)!important}
.btn.ghost{border-color:rgba(255,246,230,.16)!important}
.dk-side{background:#140F35!important;border-right:1px solid rgba(255,246,230,.07)!important}
.dk-side [aria-current="page"],.dk-side .on,.dk-nav .on{background:#2B2358!important}
#nav{background:#16113A!important;border-top:1px solid rgba(255,246,230,.08)!important}
#nav .on .ni,#nav button.on>span:first-child{background:#6C4CF1!important;color:#fff!important}
.bar i,.todo-pg .bar i,.rfprog i{background:#FFC93C!important}
.top{background:#0B0820!important}
input,textarea,select{background-color:rgba(255,246,230,.05)!important;border-color:rgba(255,246,230,.12)!important;color:var(--ink)!important}
input:focus,textarea:focus,select:focus{border-color:#FFC93C!important;box-shadow:0 0 0 3px rgba(255,201,60,.14)!important}
/* quadro de notas: respiro e cores */
body:has(.qn-board) .app{padding-left:max(28px,var(--gut,28px))!important}
#view .qn-board,.qn-board{padding:6px 24px 22px 0!important;margin:0!important;box-sizing:border-box;gap:18px!important}
.qn-col{background:#16113A!important;border:1px solid rgba(255,246,230,.09)!important;border-top:3px solid var(--qa,#FFC93C)!important;padding:12px!important}
.qn-col:nth-child(5n+1){--qa:#FFC93C}.qn-col:nth-child(5n+2){--qa:#FF4F7B}.qn-col:nth-child(5n+3){--qa:#6C4CF1}.qn-col:nth-child(5n+4){--qa:#FF6A13}.qn-col:nth-child(5n+5){--qa:#5BE3A0}
.qn-nm{color:#FFF6E6!important}.qn-ct{background:rgba(255,246,230,.08);padding:2px 8px;border-radius:99px}
.qn-cards{gap:10px!important;padding:2px 4px 4px 2px!important}
.qn-card:hover{border-color:var(--qa,#FFC93C)!important}
/* saudação: fonte serifada, clara */
.cmd-hello,.cmd-hello .g{font-family:"Newsreader","MuEmoji",Georgia,serif!important;font-weight:700!important;letter-spacing:-.02em!important;color:#F3EEFF!important}
.cmd-hello b{font-family:"Newsreader",Georgia,serif!important;font-style:italic!important;font-weight:600!important;background:linear-gradient(100deg,#C08A2E 0%,#FFC93C 30%,#FFF1B8 48%,#FFC93C 62%,#C08A2E 100%)!important;background-size:220% 100%!important;-webkit-background-clip:text!important;background-clip:text!important;color:transparent!important;-webkit-text-fill-color:transparent!important;animation:muOuro 6s ease-in-out infinite;padding-right:.08em}
@keyframes muOuro{0%,100%{background-position:100% 0}50%{background-position:0 0}}
@media (prefers-reduced-motion:reduce){.cmd-hello b{animation:none}}
.perh{background:#1F1849!important;border:1px solid rgba(255,246,230,.12)!important;color:#FFF6E6!important}
.perh .hello,.perh .small,.perh *{color:#FFF6E6!important}.hello{background:none!important;font-family:"Newsreader",Georgia,serif!important;font-weight:400!important}
/* nada encostando: respiros entre blocos */
#view .card+.card{margin-top:12px}
#view .card>*,#view .cmd-c>*{max-width:100%}
#view [class*="chips"],#view .tp-chips{gap:8px;padding:2px 2px 6px;overflow-x:auto;scrollbar-width:none}
#view .row,#view .tp-add,#view .cmd-add{gap:10px}
.nb-it,.nota,.tp-it{margin-bottom:10px}
/* login sem degradê */
#lgscr,.lg-art,.lg-form{background:#100C2A!important}.lg-orb,.lg-orb2{display:none!important}
.lg-in input{background:#1A1440!important;border-color:rgba(255,246,230,.12)!important}.lg-art li .i{color:#FFC93C!important}
.lg-art h1{background:none!important;-webkit-text-fill-color:#FFF6E6!important;color:#FFF6E6!important}
.lg-lnk{color:#FFC93C!important}.lg-hab u.on{background:#FFC93C!important}`;document.head.appendChild(st);})();

/* Escolha do tom de fundo (Ajustes → Cor do fundo) — salvo neste aparelho */
const MU_FUNDOS=[["centelha","Noite Centelha","#0B0820","#1A1440","#2A2262"],["cobalto","Cobalto profundo","#08102E","#0F1D4F","#1A2C70"],["indigo","Índigo noturno","#0B0B24","#16163F","#23235E"],["safira","Safira","#060B22","#0E1A45","#17296B"],["tinta","Azul-tinta","#050816","#0D1330","#162050"]];
function muFundoAplica(){let k="centelha";try{k=localStorage.getItem("muFundo")||k}catch(e){}const f=MU_FUNDOS.find(x=>x[0]===k)||MU_FUNDOS[0];let st=document.getElementById("muFundoCss");if(!st){st=document.createElement("style");st.id="muFundoCss";document.head.appendChild(st);}
 st.textContent=`:root:root:root,:root:root:root[data-theme]{--bg:${f[2]};--sf:${f[3]};--sf2:${f[3]};--sf3:${f[4]};--topbg:${f[2]};--navbg:${f[3]}}
html body,.top,#lgscr,.lg-art,.lg-form{background:${f[2]}!important}
.card,.cmd-c,.fin,.lg-card,.rfac,.pc,.perh,.dk-side,#nav,.qn-col{background:${f[3]}!important}.qn-card,.dk-side .on,.dk-side [aria-current="page"]{background:${f[4]}!important}
html[data-dkv] .dk-side{background:color-mix(in srgb,${f[3]} 70%,${f[2]})!important}`;
 const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=f[2];}
muFundoAplica();
ACT.muFundo=el=>{try{localStorage.setItem("muFundo",el.dataset.k)}catch(e){}muFundoAplica();render();};
(function(){const _aj=VIEWS.ajustes;VIEWS.ajustes=function(){const h=_aj.apply(this,arguments);let k="centelha";try{k=localStorage.getItem("muFundo")||k}catch(e){}
 const box=`<div class="card mu-fundos"><h2 style="margin:0 0 4px;font-size:1.05rem">Cor do fundo</h2><p class="small" style="margin:0 0 12px;color:var(--soft)">Escolha o tom do aplicativo neste aparelho.</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px">${MU_FUNDOS.map(f=>`<button data-a="muFundo" data-k="${f[0]}" aria-pressed="${f[0]===k}" style="text-align:left;cursor:pointer;border-radius:14px;padding:10px;background:${f[2]};border:2px solid ${f[0]===k?"#FFC93C":"rgba(255,246,230,.12)"};color:#FFF6E6;font:600 .85rem var(--body)"><span style="display:flex;gap:4px;margin-bottom:8px"><i style="flex:1;height:26px;border-radius:7px;background:${f[3]}"></i><i style="flex:1;height:26px;border-radius:7px;background:${f[4]}"></i><i style="width:26px;height:26px;border-radius:7px;background:#FFC93C"></i></span>${f[1]}${f[0]===k?" ✓":""}<br><small style="opacity:.7;font-weight:400">${f[2]}</small></button>`).join("")}</div></div>`;
 const i=h.indexOf('<div class="card');return i<0?h.replace("</div>",box+"</div>"):h.slice(0,i)+box+h.slice(i);};})();

/* Emojis coloridos em qualquer texto: envolve só os emojis numa fonte de emoji (números ficam normais) */
(function(){const RX=/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?|[\u{1F3FB}-\u{1F3FF}])*/gu,TEM=/\p{Extended_Pictographic}/u;
 const st=document.createElement("style");st.textContent='.emj{font-family:"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif!important;font-style:normal;font-weight:400;-webkit-text-fill-color:initial;line-height:1}';document.head.appendChild(st);
 function trata(raiz){if(!raiz||!raiz.querySelectorAll)return;const w=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentNode;if(!p||!TEM.test(n.nodeValue))return 2;if(p.closest&&p.closest(".emj,textarea,input,script,style,svg,[contenteditable]"))return 2;return 1;}});const L=[];while(w.nextNode())L.push(w.currentNode);
  L.forEach(n=>{const t=n.nodeValue,f=document.createDocumentFragment();let i=0;t.replace(RX,(m,o)=>{if(o>i)f.appendChild(document.createTextNode(t.slice(i,o)));const s=document.createElement("span");s.className="emj";s.textContent=m;f.appendChild(s);i=o+m.length;return m;});if(i<t.length)f.appendChild(document.createTextNode(t.slice(i)));n.parentNode.replaceChild(f,n);});}
 let ag=0;new MutationObserver(()=>{if(ag)return;ag=requestAnimationFrame(()=>{ag=0;trata(document.body);});}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});trata(document.body);})();
