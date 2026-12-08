"use strict";
/* ======================================================================
   MODO COMPUTADOR · só age em telas largas (≥ 1100px).
   No celular nada muda: este arquivo não mexe em nada abaixo dessa largura.
   - barra de baixo vira menu lateral, com todos os módulos à mão
   - Início vira painel em colunas
   - listas longas ganham grade de 2 colunas
   ====================================================================== */
(()=>{
const MQ=matchMedia("(min-width:1100px)"),MQ3=matchMedia("(min-width:1600px)");
const isDk=()=>MQ.matches;
let side=null;const HGT=new Map();let rebal=0;
const bkey=w=>{const f=w.firstElementChild;return f?(f.className+"|"+f.textContent.trim().slice(0,24)):"";};

/* ---------- menu lateral ---------- */
function buildSide(){
  const nav=$("nav");if(!nav)return;
  if(!side){
    side=document.createElement("div");side.className="dk-side";
    nav.insertBefore(side,nav.firstChild);
    const top=document.createElement("div");top.className="dk-top";top.id="dkTop";nav.appendChild(top);
    const mods=document.createElement("div");mods.className="dk-mods";mods.id="dkMods";nav.appendChild(mods);
    const ft=document.createElement("div");ft.className="dk-sfoot";nav.appendChild(ft);
  }
  side.innerHTML=`<button class="dk-brand" data-a="tab" data-v='{"v":"home"}'>${typeof logo==="function"?logo(38):""}<span><b>Moving Up</b><small>um degrau por dia</small></span></button>`;
  const box=$("dkMods");
  try{
    if(typeof modsGrid==="function"){
      const t=document.createElement("div");t.innerHTML=modsGrid();
      let h=`<div class="dk-mh"><div class="dk-mhr"><span>Módulos</span><button class="dk-qb" data-a="dkBusca" aria-label="Buscar módulo" title="Buscar módulo ( / )">${ic("search")}</button></div><input id="dkQ" type="search" placeholder="Buscar módulo…" aria-label="Buscar módulo" hidden></div>`;
      t.querySelectorAll(".grp").forEach(g=>{
        const grid=g.nextElementSibling;if(!grid)return;
        const tiles=[...grid.querySelectorAll(".tile")];if(!tiles.length)return;
        h+=`<div class="dk-g"><div class="dk-gt">${esc(g.textContent.trim())}</div>`+tiles.map(b=>{
          const mb=b.querySelector(".mb");const st=b.getAttribute("style")||"";
          return `<button class="dk-l" data-a="${b.dataset.a||"go"}" data-v='${(b.dataset.v||"").replace(/'/g,"&#39;")}' style="${st}" title="${esc(b.textContent.trim())}"><span class="dk-ic">${mb?mb.innerHTML:""}</span><span class="ell">${esc(b.textContent.trim())}</span></button>`;}).join("")+`</div>`;
      });
      box.innerHTML=h+`<div class="dk-wid" id="dkWid"></div>`;wid();
      const q=$("dkQ");q.addEventListener("input",()=>{const s=q.value.trim().toLowerCase();
        box.querySelectorAll(".dk-g").forEach(g=>{let any=0;g.querySelectorAll(".dk-l").forEach(l=>{const ok=!s||l.textContent.toLowerCase().includes(s);l.style.display=ok?"":"none";if(ok)any=1;});g.style.display=any?"":"none";});});
      q.addEventListener("blur",()=>{if(!q.value.trim())q.hidden=true;});
      q.addEventListener("keydown",e=>{if(e.key==="Enter"){const f=[...box.querySelectorAll(".dk-l")].find(l=>l.style.display!=="none");if(f)f.click();}if(e.key==="Escape"){q.value="";q.dispatchEvent(new Event("input"));q.blur();}});
    }
  }catch(e){console.warn("menu lateral",e);}
}
function markSide(){
  const box=$("dkMods");if(!box||typeof VIEW==="undefined")return;
  const chain=((typeof STACK!=="undefined"&&STACK.length)?STACK.concat([VIEW]):[VIEW]).filter(Boolean);
  const same=(a,b)=>Object.keys(a).every(k=>k==="tab"||JSON.stringify(a[k])===JSON.stringify(b[k]));
  let hit=null;
  box.querySelectorAll(".dk-l").forEach(l=>{l.classList.remove("on");let d=null;try{d=JSON.parse(l.dataset.v);}catch(e){}
    if(d&&!hit&&chain.some(c=>c.v===d.v&&same(d,c)))hit=l;});
  if(hit)hit.classList.add("on");
}


/* ---------- painéis da barra lateral (depois da lista de módulos) ---------- */
const DSW="DSTQQSS";
function wid(){const el=$("dkWid");if(!el)return;try{
  const n=new Date(),t=TODAY(),hh=pad(n.getHours())+":"+pad(n.getMinutes());
  /* foco */
  let foco="";
  if(typeof FOCO!=="undefined"&&FOCO){const left=typeof focoLeft==="function"?focoLeft():0,par=FOCO.paused!=null;
    foco=`<div class="dk-fc on"><div class="dk-fct"><span>${par?"Foco pausado":"Em foco"}</span><b id="dkFocoT">${typeof mmss==="function"?mmss(left):""}</b></div>
      <div class="dk-fb"><button class="btn ghost sm" data-a="focoPause">${ic(par?"play":"pause")} ${par?"Seguir":"Pausar"}</button><button class="btn ghost sm" data-a="focoStop">${ic("square")} Encerrar</button></div></div>`;}
  else foco=`<div class="dk-fc"><div class="dk-fct"><span>Começar foco</span></div><div class="dk-fb"><button class="btn sm" data-a="dkFoco" data-m="25">${ic("play")} 25 min</button><button class="btn ghost sm" data-a="dkFoco" data-m="50">50 min</button></div></div>`;
  /* água */
  let agua="";if(typeof aguaCfg==="function"){const a=aguaCfg(),q=typeof aguaHoje==="function"?aguaHoje():0,meta=+a.meta||30,ml=+a.ml||100;
    agua=`<div class="dk-card"><div class="dk-ch">${ic("droplet")} Água<span>${q}/${meta} copos · ${String(Math.round(q*ml/100)/10).replace(".",",")} L</span></div>
      <div class="dk-ab"><i style="width:${Math.min(100,Math.round(q/meta*100))}%"></i></div>
      <div class="dk-fb"><button class="btn ghost sm" data-a="aguaMenos" aria-label="Tirar um copo">−</button><button class="btn sm" data-a="aguaMais" data-n="1">+1 copo</button><button class="btn ghost sm" data-a="aguaMais" data-n="3">+3</button></div></div>`;}
  /* compromissos */
  const lim=addDays(t,6);
  const E=all("ev").filter(e=>e.d>=t&&e.d<=lim&&!(e.d===t&&e.h&&e.h<hh)).sort((a,b)=>(a.d+(a.h||"99")).localeCompare(b.d+(b.h||"99")));
  let prox="";const p=E[0];
  if(p){const alvo=new Date(p.d+"T"+(p.h||"09:00")+":00");let mins=Math.round((alvo-n)/60000);
    const falta=mins<=0?"agora":mins<60?`em ${mins} min`:mins<1440?`em ${Math.floor(mins/60)}h${pad(mins%60)}`:`em ${Math.round(mins/1440)} ${Math.round(mins/1440)===1?"dia":"dias"}`;
    prox=`<button class="dk-card dk-prox" data-a="dkAgenda"><div class="dk-ch">${ic("bell")} Próximo compromisso</div><b>${esc(p.t||"Compromisso")}</b><small>${p.d===t?"hoje":p.d===addDays(t,1)?"amanhã":fdate(p.d).slice(0,5)}${p.h?" às "+p.h:""} · <em>${falta}</em></small></button>`;}
  const resto=E.slice(p?1:0,8);let lista="",dia="";
  resto.forEach(e=>{if(e.d!==dia){dia=e.d;lista+=`<div class="dk-dd">${e.d===t?"Hoje":e.d===addDays(t,1)?"Amanhã":DSW[pd(e.d).getDay()]+" "+fdate(e.d).slice(0,5)}</div>`;}
    lista+=`<button class="dk-ev" data-a="dkAgenda"><span>${esc(e.h||"dia")}</span><b>${esc(e.t||"Compromisso")}</b></button>`;});
  const prox7=`<div class="dk-card"><div class="dk-ch">${ic("calendar-days")} Próximos dias</div>${lista||`<small class="dk-vz">${p?"Só esse compromisso na semana.":"Nada marcado nos próximos 7 dias."}</small>`}</div>`;
  const tp=$("dkTop");if(tp)tp.innerHTML=`<div class="dk-clock"><b id="dkHora">${hh}</b><small>${esc(flong(t))}</small></div>`;
  el.innerHTML=`${foco}${agua}${prox}${prox7}`;
}catch(e){console.warn("barra lateral",e);}}
/* foco pela barra: o tempo corre aqui mesmo, sem cobrir a tela */
ACT.dkFoco=el=>{ACT.focoGo(el);try{if(typeof FOCO!=="undefined"&&FOCO){FOCO.dk=1;if(typeof focoSave==="function")focoSave();}}catch(e){}const fecha=()=>{try{if(typeof FX!=="undefined"&&FX.el&&typeof fxFecha==="function")fxFecha();}catch(e){}};setTimeout(fecha,30);setTimeout(fecha,400);setTimeout(()=>{wid();toast("timer","Foco começou",el.dataset.m+" minutos · o tempo fica na barra lateral");},450);};
if(typeof fxAbre==="function"){const _fxA=fxAbre;fxAbre=function(){try{if(isDk()&&typeof FOCO!=="undefined"&&FOCO&&FOCO.dk&&FX.modo!=="fim")return;}catch(e){}return _fxA.apply(this,arguments);};}
ACT.dkBusca=()=>{const q=$("dkQ");if(!q)return;q.hidden=false;q.focus();};
ACT.dkAgenda=()=>{const b=document.querySelectorAll("#navIn button")[1];if(b)b.click();};
setInterval(()=>{if(!isDk())return;const h=$("dkHora");const n=new Date();if(h)h.textContent=pad(n.getHours())+":"+pad(n.getMinutes());
  const f=$("dkFocoT");if(f&&typeof FOCO!=="undefined"&&FOCO&&typeof focoLeft==="function")f.textContent=mmss(focoLeft());
  else if(f||(typeof FOCO!=="undefined"&&FOCO&&!f))wid();},1000);
setInterval(()=>{if(isDk())wid();},60000);

/* ---------- agrupadores ---------- */
function wrapRun(nodes,cls){if(nodes.length<2)return;const w=document.createElement("div");w.className=cls;nodes[0].before(w);nodes.forEach(n=>w.appendChild(n));}
function gridLists(root){
  /* sequências de 3+ itens de lista viram grade de 2 colunas */
  root.querySelectorAll(".item").forEach(it=>{
    if(it.parentElement.classList.contains("dk-list"))return;
    if(it.previousElementSibling&&it.previousElementSibling.classList.contains("item"))return;
    const run=[];let n=it;while(n&&n.classList&&n.classList.contains("item")){run.push(n);n=n.nextElementSibling;}
    if(run.length>=3)wrapRun(run,"dk-list");
  });
}
function homeBoard(app){
  if([...app.children].some(c=>c.classList.contains("dk-board")))return;
  /* painel "Centro de comando" (js/91-comando.js) monta o topo; o resto vai em 2 colunas */
  let resto=null;try{if(typeof CMD!=="undefined")resto=CMD.montar(app);}catch(e){console.warn("painel",e);}
  if(!resto)resto=[...app.children].filter(k=>!k.classList.contains("foot"));
  const foot=[...app.children].find(k=>k.classList.contains("foot"));
  const blocks=[];let cur=null;
  resto.forEach(k=>{if(k.classList.contains("sec")){cur=[k];blocks.push(cur);return;}if(/Resumo da sua semana|Feito hoje|Sua semana em uma imagem|Briefing|Sessão de foco/.test(k.textContent.slice(0,80))){cur=null;blocks.push([k]);return;}if(cur)cur.push(k);else blocks.push([k]);});
  if(!blocks.length)return;
  const tit=document.createElement("div");tit.className="sec dk-mais";tit.innerHTML="<h2>Mais do seu dia</h2>";app.appendChild(tit);
  const board=document.createElement("div");board.className="dk-board";app.appendChild(board);
  const n=2;const cols=[],wt=[];
  for(let i=0;i<n;i++){const c=document.createElement("div");c.className="dk-col";board.appendChild(c);cols.push(c);wt.push(0);}
  const wide=[];
  /* rotina (cobranças, check, rotina, desafio) à esquerda; mentalidade e gratidão à direita; o resto equilibra */
  const W=blocks.map(b=>{const w=document.createElement("section");w.className="dk-blk";b.forEach(x=>w.appendChild(x));return w;});
  const txt=w=>w.textContent.slice(0,160);
  const ROT=/Jarvis está cobrando|Rotina de hoje|Resumo da sua semana|Feito hoje/;
  const MEN=/Mentalidade|Gratidão de hoje|Check de hoje|Semana do desafio|Sessão de foco|Briefing|Sua semana em uma imagem/;
  const peso=w=>HGT.get(bkey(w))||(80+w.textContent.length*.6+w.querySelectorAll(".item,li,button,input,.b").length*34);
  const livres=[];
  W.forEach(w=>{if(w.querySelector(":scope > .grid"))return wide.push(w);
    if(ROT.test(txt(w))){cols[0].appendChild(w);wt[0]+=peso(w);}
    else if(MEN.test(txt(w))||w.querySelector(".grat76")){cols[1].appendChild(w);wt[1]+=peso(w);}
    else livres.push(w);});
  livres.forEach(w=>{let k=0;for(let i=1;i<n;i++)if(wt[i]<wt[k]-1)k=i;cols[k].appendChild(w);wt[k]+=peso(w);});
  let prev=board;wide.forEach(w=>{w.classList.add("dk-wide");prev.after(w);prev=w;});
  if(foot)app.appendChild(foot);
}
function transform(html){
  /* reorganiza o HTML da tela ANTES de ir para a página: assim o atualizador
     parcial do app (75-fluidez) compara estrutura igual com igual */
  if(!isDk()||typeof html!=="string"||html.indexOf('class="app')<0)return html;
  try{
    const t=document.createElement("template");t.innerHTML=html;
    const app=[...t.content.children].find(c=>c.classList.contains("app"));if(!app)return html;
    const v=(typeof VIEW!=="undefined"&&VIEW)?VIEW.v:"";
    if(v==="home"&&!(typeof STACK!=="undefined"&&STACK.length))homeBoard(app);
    gridLists(app);
    return t.innerHTML;
  }catch(e){console.warn("layout computador",e);return html;}
}
function measure(){
  const cols=[...document.querySelectorAll("#view .dk-col")];if(!cols.length)return;
  document.querySelectorAll("#view .dk-blk").forEach(b=>HGT.set(bkey(b),b.offsetHeight+20));
  const h=cols.map(c=>c.offsetHeight);const gap=Math.max(...h)-Math.min(...h);
  if(gap>260&&rebal<2){rebal++;try{if(typeof MUF!=="undefined")MUF.key="";rr();}catch(e){}}
}
function after(){
  if(!isDk())return;
  if(VIEW&&VIEW.v==="home")requestAnimationFrame(()=>setTimeout(measure,60));
  document.documentElement.dataset.dkv=(typeof VIEW!=="undefined"&&VIEW&&VIEW.v)||"";
  markSide();wid();
}
function hookHost(){
  const host=$("view");if(!host||host.__dk)return;host.__dk=1;
  const own=Object.getOwnPropertyDescriptor(host,"innerHTML")||Object.getOwnPropertyDescriptor(Element.prototype,"innerHTML");
  Object.defineProperty(host,"innerHTML",{configurable:true,get(){return own.get.call(this);},
    set(html){own.set.call(this,transform(html));try{after();}catch(e){}}});
}

/* ---------- liga tudo ---------- */
function start(){
  hookHost();
  const nav=$("navIn");if(nav)new MutationObserver(()=>{if(isDk())markSide();}).observe(nav,{childList:true});
  if(isDk())buildSide();
  MQ3.addEventListener("change",()=>{try{if(isDk()&&DB.be){if(typeof MUF!=="undefined")MUF.key="";rr();}}catch(e){}});
  MQ.addEventListener("change",()=>{if(isDk()&&!side)buildSide();try{if(typeof rr==="function"&&typeof DB!=="undefined"&&DB.be){const h=$("view");if(typeof MUF!=="undefined")MUF.key="";rr();}}catch(e){}});
  /* atalhos de teclado: "/" busca módulo · Alt+1..5 abas */
  document.addEventListener("keydown",e=>{
    if(!isDk())return;const t=e.target;const typing=t&&(t.tagName==="INPUT"||t.tagName==="TEXTAREA"||t.isContentEditable);
    if(e.key==="/"&&!typing){e.preventDefault();ACT.dkBusca();}
    if(e.altKey&&/^[1-5]$/.test(e.key)){const b=document.querySelectorAll("#navIn button")[+e.key-1];if(b){e.preventDefault();b.click();}}
  });
}
const _sa=typeof startApp==="function"?startApp:null;
if(_sa){startApp=function(){const r=_sa.apply(this,arguments);try{if(isDk()){buildSide();after();}}catch(e){}return r;};}
start();
})();
