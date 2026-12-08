"use strict";
/* ======================================================================
   BANCÁRIO · Banco do Brasil (Escriturário – Agente Comercial · Cesgranrio)
   Fica dentro de "Estudos p/ concurso", ao lado do IBGE.
   - ~2.000 questões com gabarito e explicação: aulas comentadas, 3 rodadas de
     simulados e as provas oficiais de 2023 e 2015 (explicações próprias).
   - 18 aulas resumidas de Conhecimentos Bancários (foco da prova).
   - Treino com correção na hora, modo prova cronometrado (5 h, como a real),
     caderno de erros com revisão espaçada, raio-x por disciplina e por aula,
     meta diária, XP e sequência de dias. Progresso salvo na nuvem (doc "bancario").
   - Dados em js/dados/bb-*.js, carregados só quando o módulo é aberto.
   ====================================================================== */
Object.assign(ICONS,{
  "languages":'<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/>',
  "newspaper":'<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/>',
  "calculator":'<rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/>',
  "percent":'<line x1="19" x2="5" y1="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  "circle-x":'<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
  "shuffle":'<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.972a4 4 0 0 1 3.6 2.2"/><path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"/>',
  "bookmark":'<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
  "chart-column":'<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>'
});

/* ---------- edital (prova de 2023, Agente Comercial) ---------- */
/* [código, nome, ícone, cor, questões na prova, pontos por questão, bloco] */
const BB_DISC=[
  ["cb","Conhecimentos Bancários","landmark","#0F766E",10,1.5,"Específicos"],
  ["ven","Vendas e Negociação","handshake","#C2410C",15,1.5,"Específicos"],
  ["inf","Informática","monitor","#2563EB",15,1.5,"Específicos"],
  ["matfin","Matemática Financeira","percent","#7C3AED",5,1.5,"Específicos"],
  ["por","Língua Portuguesa","spell-check","#DB2777",10,1.5,"Básicos"],
  ["mat","Matemática e Raciocínio Lógico","calculator","#9333EA",5,1.5,"Básicos"],
  ["atu","Atualidades do Mercado Financeiro","newspaper","#B45309",5,1.0,"Básicos"],
  ["ing","Língua Inglesa","languages","#0891B2",5,1.0,"Básicos"]];
const bbD=k=>BB_DISC.find(d=>d[0]===k)||["?","Outras","book-open","#64748B",0,1,""];
const BB_ARQ=["cb","ven","inf","matfin","por","mat","atu","ing"];
const BB_INT=[0,1,3,7,15,30]; /* dias até revisar, por caixa */
const BB_XP_NV=[["Estagiário",0],["Escriturário",300],["Agente Comercial",900],["Assistente",2000],["Gerente de Relacionamento",4000],["Gerente de Agência",7000],["Superintendente",11000],["Diretor",16000],["Presidente do BB",24000]];

/* ---------- carga dos dados ---------- */
let BBD=null,BBTXT={},BBAU=[],BB_RAW=[],BB_LOADP=null;
function BB_ADD(ar,L){BB_RAW.push([ar,L]);}
let BBSV={},BBSVok={};
function BB_SV(o){Object.assign(BBSV,o);}
function bbSvgDe(o){if(!o)return"";const ea=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");let h=`<svg viewBox="0 0 ${o.w} ${o.h}" xmlns="http://www.w3.org/2000/svg" role="img" style="width:100%;height:auto;max-width:${Math.round(o.w*1.6)}px;display:block;font-family:'Times New Roman',Georgia,serif">`;
  (o.r||[]).forEach(r=>{h+=`<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" fill="${r[4]||"none"}" stroke="${r[5]||"none"}" stroke-width=".6"/>`;});
  (o.i||[]).forEach(i=>{h+=`<image x="${i[0]}" y="${i[1]}" width="${i[2]}" height="${i[3]}" href="${i[4]}"/>`;});
  (o.p||[]).forEach(p=>{h+=`<path d="${p[0]}" fill="${p[3]||"none"}" stroke="${p[1]}" stroke-width="${p[2]}"/>`;});
  (o.g||[]).forEach(g=>{h+=`<line x1="${g[0]}" y1="${g[1]}" x2="${g[2]}" y2="${g[3]}" stroke="${g[5]}" stroke-width="${g[4]}"/>`;});
  (o.t||[]).forEach(t=>{const st=o.s[t[3]]||["#000",0,0];h+=`<text x="${t[0]}" y="${t[1]}" font-size="${t[2]}"${st[0]!=="#000"?` fill="${st[0]}"`:""}${st[1]?' font-weight="700"':""}${st[2]?' font-style="italic"':""}${t[5]>4?` textLength="${t[5]}" lengthAdjust="spacingAndGlyphs"`:""}>${ea(t[4])}</text>`;});
  return h+"</svg>";}
/* ---------- leitura confortável: o desenho do PDF vira texto que se ajusta à tela;
   só tabelas, frações, gráficos e figuras continuam como desenho (SVG recortado). ---------- */
function bbRefluxo(o){if(!o||!o.t)return"";const ea=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const T=o.t.filter(t=>!(/^\d{1,4}$/.test(t[4])&&t[0]>o.w*.8)).map(t=>({x:t[0],y:t[1],s:t[2],st:o.s[t[3]]||["#000",0,0],tx:t[4],w:t[5]}));
  const med=(()=>{const a=T.map(t=>t.s).sort((a,b)=>a-b);return a[a.length>>1]||10;})();
  /* realces (marca-texto) e sublinhados não são figura */
  const R=o.r||[],G=o.g||[],hl=[],gr=[],ul=[];
  R.forEach(r=>{const f=r[4];if(r[3]<1.8&&r[2]>3){ul.push({x0:r[0],x1:r[0]+r[2],y:r[1]});return;}if(f&&r[3]<med*1.9&&r[2]>4&&T.some(t=>t.x<r[0]+r[2]&&t.x+t.w>r[0]&&t.y>r[1]&&t.y-t.s*.7<r[1]+r[3]))hl.push(r);else if(!(r[3]<1.2&&r[2]<2))gr.push({a:r[1],b:r[1]+r[3]});});
  G.forEach(g=>{const hz=Math.abs(g[1]-g[3])<.8,y=(g[1]+g[3])/2,x0=Math.min(g[0],g[2]),x1=Math.max(g[0],g[2]);
    if(hz){const acima=T.some(t=>t.y<=y+.5&&t.y>y-4&&t.x<x1&&t.x+t.w>x0),abaixo=T.some(t=>t.y-t.s*.75>y-1&&t.y-t.s*.75<y+t.s*.35&&t.x<x1&&t.x+t.w>x0&&t.x>=x0-2&&t.x+t.w<=x1+2);
      if(acima&&!abaixo){ul.push({x0,x1,y});return;}}
    gr.push({a:Math.min(g[1],g[3]),b:Math.max(g[1],g[3])});});
  (o.p||[]).forEach(p=>{const n=p[0].match(/-?[\d.]+/g).map(Number);let a=1e9,b=-1e9;for(let i=1;i<n.length;i+=2){a=Math.min(a,n[i]);b=Math.max(b,n[i]);}gr.push({a,b});});
  (o.i||[]).forEach(i=>gr.push({a:i[1],b:i[1]+i[3]}));
  /* linhas de texto (sobrescrito e subscrito ficam na mesma linha) */
  T.sort((a,b)=>a.y-b.y||a.x-b.x);const L=[];
  T.forEach(t=>{const l=L.find(l=>Math.abs(l.base-t.y)<Math.max(l.s,t.s)*.45);if(l){l.r.push(t);if(t.s>l.s){l.s=t.s;l.base=t.y;}}else L.push({base:t.y,s:t.s,r:[t]});});
  L.forEach(l=>{l.r.sort((a,b)=>a.x-b.x);l.a=l.base-l.s*.85;l.b=l.base+l.s*.25;l.x0=Math.min(...l.r.map(t=>t.x));l.x1=Math.max(...l.r.map(t=>t.x+t.w));});
  L.sort((a,b)=>a.base-b.base);
  /* linhas que encostam numa figura (ou se sobrepõem a outra linha) viram desenho */
  const pad=2;gr.forEach(g=>{g.a-=pad;g.b+=pad;});
  L.forEach((l,i)=>{l.fig=gr.some(g=>g.a<l.b&&g.b>l.a);
    /* duas colunas de texto na mesma linha muito separadas = tabela sem bordas */
    for(let k=1;k<l.r.length;k++)if(l.r[k].x-(l.r[k-1].x+l.r[k-1].w)>l.s*4)l.fig=true;});
  for(let i=1;i<L.length;i++)if(L[i].a<L[i-1].b-L[i].s*.35){L[i].fig=L[i-1].fig=true;}
  const W=o.w,blocos=[];let cur=null;
  L.forEach(l=>{if(l.fig){if(cur&&cur.fig&&l.a-cur.b<med*1.2){cur.b=Math.max(cur.b,l.b);cur.L.push(l);}else{cur={fig:1,a:l.a,b:l.b,L:[l]};blocos.push(cur);}}else{cur={fig:0,L:[l],a:l.a,b:l.b};blocos.push(cur);}});
  gr.forEach(g=>{if(!blocos.some(b=>b.fig&&b.a<g.b&&b.b>g.a)){const b={fig:1,a:g.a,b:g.b,L:[]};blocos.push(b);}else blocos.filter(b=>b.fig&&b.a<g.b&&b.b>g.a).forEach(b=>{b.a=Math.min(b.a,g.a);b.b=Math.max(b.b,g.b);});});
  blocos.sort((a,b)=>a.a-b.a);
  /* junta blocos de figura que se tocam */
  for(let i=1;i<blocos.length;i++){const p=blocos[i-1],b=blocos[i];if(p.fig&&b.fig&&b.a<p.b+3){p.b=Math.max(p.b,b.b);p.L=p.L.concat(b.L);blocos.splice(i,1);i--;}}
  const runHtml=(t,l)=>{let s=ea(t.tx);const st=t.st,sty=[];
    if(st[0]!=="#000")sty.push("color:"+st[0]);
    const h=hl.find(r=>t.x<r[0]+r[2]&&t.x+t.w>r[0]&&t.y>r[1]&&t.y-t.s*.7<r[1]+r[3]);if(h)sty.push("background:"+h[4]);
    if(ul.some(u=>u.x0<t.x+t.w-1&&u.x1>t.x+1&&u.y>=t.y-1.5&&u.y<t.y+4))sty.push("text-decoration:underline");
    if(st[1]||t.s>l.s*1.15&&t.s>med*1.15)s=`<b>${s}</b>`;if(st[2])s=`<i>${s}</i>`;
    if(t.s<l.s*.86){s=t.y<l.base-.6?`<sup>${s}</sup>`:t.y>l.base+.6?`<sub>${s}</sub>`:s;}
    return sty.length?`<span style="${sty.join(";")}">${s}</span>`:s;};
  const linhaHtml=l=>l.r.map((t,k)=>{const p=l.r[k-1];const gap=p?t.x-(p.x+p.w):0;return (p&&gap>t.s*.12&&!(t.s<l.s*.86&&gap<t.s*.5)?" ":"")+runHtml(t,l);}).join("");
  const svgBloco=b=>{const y0=b.a-2,y1=b.b+2;let x0=1e9,x1=-1e9;
    const inn=(a,c)=>a<y1&&c>y0;const tt=o.t.filter(t=>inn(t[1]-t[2]*.85,t[1]+t[2]*.25)),gg=(o.g||[]).filter(g=>inn(Math.min(g[1],g[3]),Math.max(g[1],g[3])+.1)),
      rr2=(o.r||[]).filter(r=>inn(r[1],r[1]+r[3])),ii=(o.i||[]).filter(i=>inn(i[1],i[1]+i[3])),pp=(o.p||[]).filter(p=>{const n=p[0].match(/-?[\d.]+/g).map(Number);for(let i=1;i<n.length;i+=2)if(n[i]>=y0&&n[i]<=y1)return true;return false;});
    tt.forEach(t=>{x0=Math.min(x0,t[0]);x1=Math.max(x1,t[0]+t[5]);});gg.forEach(g=>{x0=Math.min(x0,g[0],g[2]);x1=Math.max(x1,g[0],g[2]);});rr2.forEach(r=>{x0=Math.min(x0,r[0]);x1=Math.max(x1,r[0]+r[2]);});ii.forEach(i=>{x0=Math.min(x0,i[0]);x1=Math.max(x1,i[0]+i[2]);});
    pp.forEach(p=>{const n=p[0].match(/-?[\d.]+/g).map(Number);for(let i=0;i<n.length;i+=2){x0=Math.min(x0,n[i]);x1=Math.max(x1,n[i]);}});
    if(x0>x1)return"";x0-=3;x1+=3;const w=x1-x0,h=y1-y0;
    const sub={w,h,s:o.s,t:tt.map(t=>[t[0]-x0,t[1]-y0,t[2],t[3],t[4],t[5]]),g:gg.map(g=>[g[0]-x0,g[1]-y0,g[2]-x0,g[3]-y0,g[4],g[5]]),r:rr2.map(r=>[r[0]-x0,r[1]-y0,r[2],r[3],r[4],r[5]]),i:ii.map(i=>[i[0]-x0,i[1]-y0,i[2],i[3],i[4]]),
      p:pp.map(p=>[p[0].replace(/(-?[\d.]+) (-?[\d.]+)/g,(m,a,c)=>`${+(a-x0).toFixed(1)} ${+(c-y0).toFixed(1)}`),p[1],p[2],p[3]])};
    return `<div class="bbfig" data-a="bbZoom">${bbSvgDe(sub).replace(/max-width:[\d.]+px/,`max-width:min(100%,${Math.round(w*1.75)}px)`)}</div>`;};
  let h="",par=[];const fecha=()=>{if(par.length){h+=`<p>${par.join(" ")}</p>`;par=[];}};let ult=null;
  blocos.forEach(b=>{if(b.fig){fecha();h+=svgBloco(b);ult=null;return;}
    const l=b.L[0],tx=linhaHtml(l);if(/^\s*\d{1,4}(\s+\d{1,4})?\s*$/.test(l.r.map(t=>t.tx).join(" "))&&l.r.length<=2&&b.L.length===1&&!/[=+]/.test(tx))return;
    const novo=!ult||l.a-ult.b>l.s*.9||/^\s*([-–•►▪✓]|\(?[A-Ea-e]\)|\d+[).]|[IVX]+[\s.–-])/.test(l.r[0].tx)||ult.x1<W*.72||Math.abs(l.s-ult.s)>1.5;
    if(novo)fecha();
    const cent=l.x0>W*.18&&Math.abs((l.x0+l.x1)/2-W/2)<W*.08;
    if(cent){fecha();h+=`<p class="c">${tx}</p>`;ult=null;return;}
    if(par.length&&/-$/.test(par[par.length-1])&&!novo)par[par.length-1]=par[par.length-1].slice(0,-1)+tx;else par.push(tx);ult=l;});
  fecha();return `<div class="bbrf">${h}</div>`;}

function bbFig(q,k){const o=BBSV[q.id];if(o)return `<figure class="bbimg${k==="s"?" s":""}" >${bbRefluxo(o[k])}</figure>`;
  if(!BBSVok[q.ar]){BBSVok[q.ar]=loadScript("js/dados/bb-sv-"+q.ar+".js").then(()=>{if(/^bb/.test(VIEW.v))rr();}).catch(()=>{BBSVok[q.ar]=0;});}
  return `<figure class="bbimg${k==="s"?" s":""}"><div class="small muted" style="padding:20px;text-align:center">Desenhando a ${k==="s"?"resolução":"questão"}…</div></figure>`;}
let BBREP=[];function BB_REP(o){BBREP=o;}
function BB_TX(t){Object.assign(BBTXT,t);}
function BB_AULAS(L){BBAU=L;}
function bbCarregar(){if(BBD)return Promise.resolve(BBD);if(BB_LOADP)return BB_LOADP;
  BB_LOADP=(async()=>{const fs=BB_ARQ.map(a=>"js/dados/bb-q-"+a+".js").concat(["js/dados/bb-tx.js","js/dados/bb-aulas.js","js/dados/bb-rep.js"]);
    await Promise.all(fs.map(f=>loadScript(f)));
    const L=[],by={};
    BB_RAW.forEach(([ar,arr])=>arr.forEach(x=>{const q={id:x[0],ar,au:x[1],src:x[2],e:x[3],a:x[4]&&x[4].length?x[4]:null,r:x[5],c:x[6]||[]};
      const ex=x[7]||{};q.tx=ex.tx||"";q.rod=ex.rod||0;q.pv=ex.pv||0;q.pn=ex.pn||0;q.of=ex.of||0;q.im=ex.im||0;q.fx=ex.fx||0;q.ce=!q.a;
      if(!by[q.id]){by[q.id]=q;L.push(q);}}));
    BB_RAW=[];BBD={L,by};return BBD;})().catch(e=>{BB_LOADP=null;throw e;});
  return BB_LOADP;}

/* ---------- estado salvo (sincroniza pela nuvem) ---------- */
const bbEst=()=>{let s=DB.docs.get("bancario");if(!s){s=single("bancario",{r:{},er:{},fav:{},xp:0,dia:{},meta:30,sims:[],au:{}});save(s);}
  ["r","er","fav","dia","au"].forEach(k=>s[k]=s[k]||{});s.sims=s.sims||[];s.meta=s.meta||30;s.xp=s.xp||0;return s;};
const bbDia=s=>s.dia[TODAY()]||{q:0,ok:0};
function bbSeq(s){let n=0,d=new Date();if(!(s.dia[iso(d)]||{}).q)d.setDate(d.getDate()-1);
  while((s.dia[iso(d)]||{}).q>0){n++;d.setDate(d.getDate()-1);}return n;}
function bbNivel(xp){let i=0;BB_XP_NV.forEach((n,k)=>{if(xp>=n[1])i=k;});const prox=BB_XP_NV[i+1];
  return {n:i+1,nome:BB_XP_NV[i][0],pct:prox?Math.round((xp-BB_XP_NV[i][1])/(prox[1]-BB_XP_NV[i][1])*100):100,falta:prox?prox[1]-xp:0,prox:prox?prox[0]:""};}
/* r[id] = [acertos, erros, último(ms), caixa] */
const bbR=(s,id)=>s.r[id]||[0,0,0,0];
function bbDue(s){const now=Date.now();return Object.keys(s.er).filter(id=>{const r=bbR(s,id);return now>=r[2]+BB_INT[Math.min(r[3],5)]*864e5;});}
function bbStats(s,filtro){const o={tot:0,feitas:0,ok:0,err:0};if(!BBD)return o;
  BBD.L.forEach(q=>{if(filtro&&!filtro(q))return;o.tot++;const r=s.r[q.id];if(r){o.feitas++;o.ok+=r[0];o.err+=r[1];}});
  o.pct=o.ok+o.err?Math.round(o.ok/(o.ok+o.err)*100):null;return o;}

/* ---------- sessão (treino ou prova) ---------- */
let BBS=null;
const BB_SK="mu_bb_sessao";
function bbSalvaSessao(){try{if(BBS&&!BBS.fimOk)localStorage.setItem(BB_SK,JSON.stringify(BBS));else localStorage.removeItem(BB_SK);}catch(e){}}
function bbSessaoSalva(){try{const x=JSON.parse(localStorage.getItem(BB_SK)||"null");if(x&&x.L&&x.L.length&&(!x.fim||x.fim>Date.now()))return x;}catch(e){}return null;}
function bbEmbaralha(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
/* prioriza: erradas vencidas > nunca feitas > feitas com erro > o resto */
function bbEscolhe(s,pool,n){const now=Date.now();const p=bbEmbaralha(pool).map(q=>{const r=s.r[q.id];let w;
    if(s.er[q.id]&&r&&now>=r[2]+BB_INT[Math.min(r[3],5)]*864e5)w=0;else if(!r)w=1;else if(r[1]>r[0])w=2;else w=3;return [w,q];});
  p.sort((a,b)=>a[0]-b[0]);return p.slice(0,n).map(x=>x[1].id);}
function bbIniciar(o){BBS=Object.assign({k:0,resp:{},ini:Date.now(),modo:"treino"},o);if(!BBS.L.length){toast("circle-help","Nenhuma questão encontrada","Tente outro filtro.");BBS=null;return;}
  bbSalvaSessao();go({v:"bbQ"});}

/* ---------- tela inicial ---------- */
VIEWS.bb=()=>{if(!BBD){bbCarregar().then(()=>{if(VIEW.v==="bb")rr();}).catch(()=>{if(VIEW.v==="bb"){BBD=null;rr();}});
    return `<div class="app">${topbar("Bancário · Banco do Brasil","conc")}<div class="bbload">${ic("landmark")}<b>Abrindo o banco de questões…</b><span class="small muted">Na primeira vez pode levar alguns segundos. Depois funciona sem internet.</span></div></div>`;}
  const s=bbEst(),nv=bbNivel(s.xp),hj=bbDia(s),seq=bbSeq(s),due=bbDue(s).length,cad=Object.keys(s.er).length,sv=bbSessaoSalva(),ger=bbStats(s);
  const meta=Math.min(100,Math.round(hj.q/s.meta*100));
  let h=topbar("Bancário · Banco do Brasil","conc",`<button class="ib" data-a="bbMeta" aria-label="Meta diária">${ic("target")}</button>`);
  h+=`<div class="bbhero"><div class="bbhero-t"><span class="bbbadge">${ic("landmark")}</span><div class="grow"><b>Escriturário · Agente Comercial</b><span>Cesgranrio · 70 questões · ${BBD.L.length.toLocaleString("pt-BR")} no banco</span></div></div>
    <div class="bbkpis"><div><b>${hj.q}<small>/${s.meta}</small></b><span>hoje</span><i style="width:${meta}%"></i></div><div><b>${ger.pct==null?"—":ger.pct+"%"}</b><span>acertos</span></div><div><b>${seq}</b><span>${seq===1?"dia seguido":"dias seguidos"}</span></div><div><b>${nv.n}</b><span>${esc(nv.nome)}</span></div></div>
    <div class="bbxp"><i style="width:${nv.pct}%"></i></div><div class="tiny" style="opacity:.85;margin-top:4px">${nv.falta?`${nv.falta} XP para ${esc(nv.prox)}`:"Nível máximo!"}</div></div>`;
  if(sv)h+=`<button class="bbcont" data-a="bbContinuar">${ic("play")}<span class="grow"><b>Continuar: ${esc(sv.nome)}</b><span class="tiny">questão ${Math.min(sv.k+1,sv.L.length)} de ${sv.L.length}${sv.fim?` · ${bbTempo(sv.fim-Date.now())} restantes`:""}</span></span>${ic("chevron-right")}</button>`;
  h+=`<div class="bbmodos">
    <button class="bbmodo hot" data-a="bbRapido"><span>${ic("zap")}</span><b>Treino rápido</b><small>10 questões de Bancários</small></button>
    <button class="bbmodo" data-a="go" data-v="${gv({v:"bbDisc",d:"cb"})}"><span>${ic("book-open")}</span><b>Aulas de Bancários</b><small>18 aulas + questões</small></button>
    <button class="bbmodo" data-a="go" data-v="${gv({v:"bbProvas"})}"><span>${ic("clipboard-check")}</span><b>Provas e simulados</b><small>2023, 2015 e 3 rodadas</small></button>
    <button class="bbmodo hot" data-a="go" data-v="${gv({v:"bbRep"})}"><span>${ic("repeat")}</span><b>Mais cobrados</b><small>o que se repete entre provas e anos</small></button>
    <button class="bbmodo" data-a="bbRevisar"${due||cad?"":" disabled"}><span>${ic("rotate-ccw")}</span><b>Revisar erros</b><small>${due?`${due} para hoje`:cad?`${cad} no caderno`:"nada por enquanto"}</small></button>
    <button class="bbmodo" data-a="go" data-v="${gv({v:"bbRaio"})}"><span>${ic("chart-column")}</span><b>Raio-x</b><small>onde você erra mais</small></button>
    <button class="bbmodo" data-a="bbDesafio"><span>${ic("flame")}</span><b>Desafio do dia</b><small>${s.des===TODAY()?"feito hoje ✓":"10 questões, iguais o dia todo"}</small></button>
    <button class="bbmodo" data-a="bbSimMontar"><span>${ic("timer")}</span><b>Simulado completo</b><small>70 questões no peso do edital</small></button></div>`;
  h+=`<div class="sec"><h2>Disciplinas</h2><span class="small muted">peso da prova de 2023</span></div><div class="bbdiscs">`;
  BB_DISC.forEach(d=>{const st=bbStats(s,q=>q.ar===d[0]);const pt=d[4]*d[5];
    h+=`<button class="bbdisc" style="--dc:${d[3]}" data-a="go" data-v="${gv({v:"bbDisc",d:d[0]})}"><span class="bbdi">${ic(d[2])}</span><span class="grow"><b>${esc(d[1])}</b>
      <span class="tiny muted">${d[4]} na prova · ${pt.toLocaleString("pt-BR")} pts · ${st.tot} no banco</span><span class="bbbar"><i style="width:${st.tot?Math.round(st.feitas/st.tot*100):0}%"></i></span></span>
      <span class="bbpct">${st.pct==null?"—":st.pct+"%"}</span></button>`;});
  h+=`</div><p class="tiny muted" style="margin:14px 2px 0">Básicos: 32,5 pontos · Específicos: 67,5 pontos. Conhecimentos Bancários, Vendas e Informática somam 60 dos 100 pontos da objetiva.</p>`;
  return `<div class="app">${h}</div>`;};

ACT.bbContinuar=()=>{const x=bbSessaoSalva();if(!x)return toast("timer","Essa sessão terminou","");bbCarregar().then(()=>{BBS=x;go({v:"bbQ"});});};
ACT.bbRapido=()=>{const s=bbEst();bbIniciar({nome:"Treino rápido · Bancários",L:bbEscolhe(s,BBD.L.filter(q=>q.ar==="cb"),10)});};
ACT.bbRevisar=()=>{const s=bbEst();let ids=bbDue(s);if(ids.length<5)ids=ids.concat(bbEmbaralha(Object.keys(s.er).filter(i=>!ids.includes(i))));
  ids=ids.filter(i=>BBD.by[i]).slice(0,20);bbIniciar({nome:"Revisão do caderno de erros",L:ids,rev:1});};
ACT.bbMeta=()=>{const s=bbEst();sheet(`<h2>${ic("target")} Meta diária</h2><p class="small muted">Quantas questões você quer fazer por dia?</p>
  <div class="seg" data-k="bbM">${[10,20,30,50,80].map(n=>`<button data-a="seg" data-v="${n}" aria-pressed="${s.meta===n}">${n}</button>`).join("")}</div>
  <div class="btns"><button class="btn full" id="bbMok">${ic("check")} Salvar</button></div>`,el=>{el.querySelector("#bbMok").onclick=()=>{const v=+segVal(el,"bbM");if(v){s.meta=v;save(s);}closeSheet();rr();};});};
/* simulado montado no formato do edital: 70 questões, na ordem da prova */
ACT.bbSimMontar=()=>{const s=bbEst();let L=[];
  ["por","ing","mat","atu","matfin","cb","inf","ven"].forEach(ar=>{const d=bbD(ar);const pool=BBD.L.filter(q=>q.ar===ar&&!q.ce&&!q.pv);L=L.concat(bbEscolhe(s,pool,d[4]));});
  bbIniciar({nome:"Simulado completo · 70 questões",L,modo:"prova",fim:Date.now()+5*3600e3,dur:5*3600e3,tipo:"montado"});};

/* ---------- disciplina ---------- */
VIEWS.bbDisc=()=>{if(!BBD){VIEW={v:"bb"};return VIEWS.bb();}
  const s=bbEst(),d=bbD(VIEW.d),qs=BBD.L.filter(q=>q.ar===d[0]),st=bbStats(s,q=>q.ar===d[0]);
  let h=topbar(d[1],"conc");
  h+=`<div class="bbdh" style="--dc:${d[3]}"><span class="bbdi">${ic(d[2])}</span><div class="grow"><b>${qs.length} questões</b><span class="tiny">${d[4]} questões na prova · ${(d[4]*d[5]).toLocaleString("pt-BR")} pontos · ${st.feitas} já feitas · ${st.pct==null?"sem acertos ainda":st.pct+"% de acerto"}</span></div></div>
   <div class="btns h"><button class="btn" data-a="bbTreinoDisc" data-d="${d[0]}" data-n="10">${ic("play")} Treinar 10</button><button class="btn ghost" data-a="bbTreinoDisc" data-d="${d[0]}" data-n="30">30 questões</button></div>
   <div class="seg" style="margin-top:8px"><button data-a="bbTreinoDisc" data-d="${d[0]}" data-n="15" data-f="novas">${ic("sparkles")} Só inéditas</button><button data-a="bbTreinoDisc" data-d="${d[0]}" data-n="15" data-f="of">${ic("award")} Só de provas oficiais e simulados</button><button data-a="bbTreinoDisc" data-d="${d[0]}" data-n="15" data-f="ce">Certo ou errado</button></div>`;
  if(d[0]==="cb"){h+=`<div class="sec"><h2>Aulas</h2><span class="small muted">leia o resumo e treine as questões da aula</span></div><div class="bbaulas">`;
    BBAU.forEach(a=>{const n=a[0],qa=qs.filter(q=>q.au===n),sa=bbStats(s,q=>q.ar==="cb"&&q.au===n),lida=s.au[n];
      h+=`<div class="bbaula"><button class="bbal" data-a="go" data-v="${gv({v:"bbAula",n})}"><span class="bban ${lida?"ok":""}">${lida?ic("check"):String(n).padStart(2,"0")}</span><span class="grow"><b>${esc(a[1])}</b><span class="tiny muted">${qa.length} questões${sa.pct!=null?` · ${sa.pct}% de acerto`:""}</span></span>${ic("chevron-right")}</button>
        <button class="bbat" data-a="bbTreinoAula" data-n="${n}"${qa.length?"":" disabled"} aria-label="Treinar a aula ${n}">${ic("play")}</button></div>`;});
    h+=`</div>`;}
  else h+=`<div class="note" style="margin-top:16px">${ic("lightbulb")} ${esc(BB_DICA[d[0]]||"")}</div>`;
  return `<div class="app">${h}</div>`;};
const BB_DICA={
  ven:"Cesgranrio cobra marketing de serviços (SERVQUAL, 4 Ps/8 Ps, valor percebido), técnicas de vendas e negociação, gatilhos mentais, CDC, ouvidoria (Res. CMN 4.860/2020) e o Estatuto da Pessoa com Deficiência no atendimento.",
  inf:"Foco em segurança da informação, redes e internet (protocolos), nuvem, Microsoft 365 (Teams, Word, Excel), Windows, navegadores e conceitos de dados e inteligência de negócios.",
  matfin:"Juros simples e compostos, taxas equivalentes e efetivas, desconto, equivalência de capitais e sistemas de amortização (SAC e Price). Tenha as fórmulas na ponta da língua.",
  por:"Interpretação de texto, coesão, crase, concordância, regência, colocação pronominal e pontuação. Na Cesgranrio, quase todas as questões partem de um texto.",
  mat:"Raciocínio lógico, porcentagem, razão e proporção, PA e PG, funções, combinatória e probabilidade. As questões da prova são contextualizadas.",
  atu:"Pix, Open Finance, moedas digitais e blockchain, bancos digitais e fintechs, política monetária e temas recentes do mercado financeiro.",
  ing:"Interpretação de textos de economia e finanças. Vocabulário, sinônimos em contexto e tempos verbais."};
ACT.bbTreinoDisc=el=>{const s=bbEst(),ar=el.dataset.d,n=+el.dataset.n||10,f=el.dataset.f||"";let pool=BBD.L.filter(q=>q.ar===ar);
  if(f==="novas")pool=pool.filter(q=>!s.r[q.id]);if(f==="of")pool=pool.filter(q=>q.of||q.rod);if(f==="ce")pool=pool.filter(q=>q.ce);
  if(!pool.length)return toast("circle-help","Nenhuma questão nesse filtro","");
  bbIniciar({nome:`${bbD(ar)[1]}${f==="novas"?" · inéditas":f==="of"?" · provas e simulados":f==="ce"?" · certo ou errado":""}`,L:bbEscolhe(s,pool,n)});};
ACT.bbTreinoAula=el=>{const s=bbEst(),n=+el.dataset.n,a=BBAU.find(x=>x[0]===n);bbIniciar({nome:`Aula ${String(n).padStart(2,"0")} · ${a?a[1]:""}`,L:bbEscolhe(s,BBD.L.filter(q=>q.ar==="cb"&&q.au===n),15),aula:n});};

/* ---------- aula (resumo) ---------- */
VIEWS.bbAula=()=>{if(!BBD){VIEW={v:"bb"};return VIEWS.bb();}
  const a=BBAU.find(x=>x[0]===VIEW.n);if(!a)return `<div class="app">${topbar("Aula","conc")}</div>`;
  const s=bbEst(),nq=BBD.L.filter(q=>q.ar==="cb"&&q.au===a[0]).length;
  let h=topbar(`Aula ${String(a[0]).padStart(2,"0")}`,"conc");
  h+=`<article class="bbart"><h1>${esc(a[1])}</h1><p class="bblead">${esc(a[2])}</p>`;
  a[3].forEach(([t,L])=>{h+=`<h2>${esc(t)}</h2><ul>${L.map(x=>`<li>${bbFmt(x)}</li>`).join("")}</ul>`;});
  if(a[4]&&a[4].length)h+=`<div class="bbpega"><b>${ic("triangle-alert")} Pegadinhas da banca</b><ul>${a[4].map(x=>`<li>${bbFmt(x)}</li>`).join("")}</ul></div>`;
  if(a[5]&&a[5].length)h+=`<div class="bbmem"><b>${ic("brain-circuit")} Para memorizar</b><ul>${a[5].map(x=>`<li>${bbFmt(x)}</li>`).join("")}</ul></div>`;
  h+=`</article><div class="btns h" style="margin-top:14px"><button class="btn" data-a="bbAulaFeita" data-n="${a[0]}">${ic("play")} Treinar ${Math.min(15,nq)} questões desta aula</button></div>`;
  const prox=BBAU.find(x=>x[0]===a[0]+1);if(prox)h+=`<button class="bbprox" data-a="go" data-v="${gv({v:"bbAula",n:prox[0]})}"><span class="tiny muted">Próxima aula</span><b>${esc(prox[1])}</b>${ic("chevron-right")}</button>`;
  return `<div class="app">${h}</div>`;};
/* negrito do que vem antes de ":" no começo do item */
function bbFmt(t){t=esc(t);const m=t.match(/^([^:]{2,60}):\s/);return m?`<b>${m[1]}:</b> ${t.slice(m[0].length)}`:t;}
ACT.bbAulaFeita=el=>{const s=bbEst(),n=+el.dataset.n;s.au[n]=Date.now();save(s);ACT.bbTreinoAula(el);};

/* ---------- provas e simulados ---------- */
VIEWS.bbProvas=()=>{if(!BBD){VIEW={v:"bb"};return VIEWS.bb();}
  const s=bbEst();let h=topbar("Provas e simulados","conc");
  const card=(k,nome,sub,ids,dur,tag)=>{const ult=s.sims.filter(x=>x.k===k).slice(-1)[0];
    return `<div class="bbprova"><div class="grow"><b>${esc(nome)}</b><span class="tiny muted">${esc(sub)} · ${ids.length} questões${ult?` · última: ${ult.ok}/${ult.tot} (${Math.round(ult.ok/ult.tot*100)}%)`:""}</span>${tag?`<span class="chip" style="margin-top:6px">${esc(tag)}</span>`:""}</div>
      <div class="bbpb"><button class="btn sm" data-a="bbProvaIni" data-k="${k}" data-m="prova" data-dur="${dur}">${ic("timer")} Modo prova</button><button class="btn ghost sm" data-a="bbProvaIni" data-k="${k}" data-m="treino">${ic("book-open")} Treino comentado</button></div></div>`;};
  h+=`<div class="sec"><h2>Provas oficiais</h2><span class="small muted">gabarito oficial + explicação</span></div>`;
  h+=card("pv2023","Banco do Brasil 2023","Cesgranrio · Escriturário – Agente Comercial",bbIdsProva("pv2023"),5*3600e3,"mais recente · mesmo cargo");
  h+=card("pv2015","Banco do Brasil 2015","Cesgranrio · Escriturário",bbIdsProva("pv2015"),5*3600e3,"edital antigo: algumas normas mudaram (explicado)");
  h+=`<div class="sec"><h2>Rodadas de simulados</h2><span class="small muted">questões inéditas comentadas</span></div>`;
  [1,2,3].forEach(r=>{const ids=bbIdsProva("rod"+r);if(ids.length)h+=card("rod"+r,`${r}ª rodada de simulados`,"Estratégia · formato BB 2023",ids,5*3600e3,"");});
  const hist=s.sims.slice(-8).reverse();
  if(hist.length){h+=`<div class="sec"><h2>Seu histórico</h2></div><div class="card" style="padding:6px 14px">${hist.map(x=>`<div class="bbhist"><span class="grow"><b>${esc(x.nome)}</b><span class="tiny muted">${new Date(x.dt).toLocaleDateString("pt-BR")} · ${bbTempo(x.dur)}</span></span><b class="${x.ok/x.tot>=.7?"ok":x.ok/x.tot>=.5?"meio":"no"}">${x.pts!=null?x.pts.toLocaleString("pt-BR")+" pts · ":""}${Math.round(x.ok/x.tot*100)}%</b></div>`).join("")}</div>`;}
  return `<div class="app">${h}</div>`;};
function bbIdsProva(k){if(!BBD)return[];let L;
  if(k.startsWith("pv")){const y=+k.slice(2);L=BBD.L.filter(q=>q.pv===y).sort((a,b)=>a.pn-b.pn);}
  else{const r=+k.slice(3);const ord=["por","ing","mat","atu","matfin","cb","inf","ven"];L=BBD.L.filter(q=>q.rod===r).sort((a,b)=>ord.indexOf(a.ar)-ord.indexOf(b.ar));}
  return L.map(q=>q.id);}
ACT.bbProvaIni=el=>{const k=el.dataset.k,m=el.dataset.m,ids=bbIdsProva(k);const nome={pv2023:"Prova BB 2023",pv2015:"Prova BB 2015",rod1:"1ª rodada",rod2:"2ª rodada",rod3:"3ª rodada"}[k]||k;
  if(m==="prova"){const dur=+el.dataset.dur||5*3600e3;
    confirmSheet(`Começar ${nome} em modo prova?`,`${ids.length} questões e ${bbTempo(dur)} de relógio, como na prova real. Você só vê o gabarito e as explicações no final. Se fechar o app, a prova continua de onde parou.`,"Começar",
      ()=>bbIniciar({nome,L:ids,modo:"prova",fim:Date.now()+dur,dur,tipo:k}));}
  else bbIniciar({nome:nome+" · treino comentado",L:ids,tipo:k});};

/* ---------- questão ---------- */
function bbTempo(ms){ms=Math.max(0,ms);const h=Math.floor(ms/3600e3),m=Math.floor(ms%3600e3/60e3),s=Math.floor(ms%60e3/1e3);return h?`${h}h${String(m).padStart(2,"0")}`:`${m}:${String(s).padStart(2,"0")}`;}
function bbTxt(t){return esc(t).replace(/\s(?=\d{1,2}\s[A-ZÀ-Ú“"])/g,"<br><br>");}
VIEWS.bbQ=()=>{const S=BBS;if(!S||!BBD){VIEW={v:"bb"};return VIEWS.bb();}
  if(S.fimOk)return bbResultado();
  if(S.modo==="prova"&&S.fim&&Date.now()>=S.fim){bbFinalizar(true);return bbResultado();}
  const id=S.L[S.k],q=BBD.by[id];if(!q){S.k++;if(S.k>=S.L.length){bbFinalizar();return bbResultado();}return VIEWS.bbQ();}
  const d=bbD(q.ar),resp=S.resp[id],prova=S.modo==="prova",mostra=!prova&&resp!=null,s=bbEst(),fav=s.fav[id];
  let h=`<header class="top bbtop"><button class="ib" data-a="bbSair" aria-label="Sair">${ic("x")}</button><div class="grow bbprog"><span>${esc(S.nome)}</span><div class="bbbar"><i style="width:${Math.round(S.k/S.L.length*100)}%"></i></div></div>
    <span class="bbcount">${S.k+1}/${S.L.length}</span>${prova&&S.fim?`<span class="bbclock" id="bbClock">${ic("timer")} ${bbTempo(S.fim-Date.now())}</span>`:""}</header>`;
  h+=`<div class="bbqhead" style="--dc:${d[3]}"><span class="chip" style="background:${d[3]}18;color:${d[3]};border-color:${d[3]}40">${ic(d[2])} ${esc(d[1])}</span>${q.ar==="cb"&&q.au!=null&&BBAU[q.au]?`<span class="chip">Aula ${String(q.au).padStart(2,"0")}</span>`:""}
    ${q.src?`<span class="tiny muted bbsrc">${esc(q.src)}</span>`:""}<button class="ib bbfav ${fav?"on":""}" data-a="bbFav" aria-label="Marcar questão">${ic("bookmark")}</button></div>`;
  if(q.tx&&BBTXT[q.tx])h+=`<details class="bbtx" ${S.txAberto!==false?"open":""}><summary>${ic("file-text")} Texto-base</summary><div class="bbtxc">${bbTxt(BBTXT[q.tx])}</div></details>`;
  if(q.im)h+=`${bbFig(q,'q')}`;
  else h+=`<div class="bbenun">${esc(q.e)}</div>`;
  if(q.fx)h+=`<p class="tiny muted" style="margin:6px 4px 0">${ic("info")} Algumas fórmulas desta questão podem aparecer simplificadas.</p>`;
  const opts=q.ce?[["C","Certo"],["E","Errado"]]:q.a.map((t,i)=>[i,q.im?"":t]);
  h+=`<div class="bbalts ${q.ce?"ce":""} ${q.im&&!q.ce?"let":""}">`+opts.map(([v,t],i)=>{let cls="";
      if(mostra){if(String(v)===String(q.r))cls="certa";else if(String(v)===String(resp))cls="errada";else cls="apaga";}
      else if(String(v)===String(resp))cls="marcada";
      return `<button class="bbalt ${cls}" data-a="bbResp" data-v="${v}"${mostra?" disabled":""}><span class="bbl">${q.ce?(v==="C"?ic("check"):ic("x")):"ABCDE"[i]}</span><span class="grow">${esc(t)}</span></button>`;}).join("")+`</div>`;
  if(mostra){const ok=String(resp)===String(q.r);
    h+=`<div class="bbfb ${ok?"ok":"no"}"><b>${ok?ic("circle-check")+" Correto!":ic("circle-x")+" Resposta: "+(q.ce?(q.r==="C"?"Certo":"Errado"):"letra "+"ABCDE"[q.r])}</b>
      <div class="bbexp">${q.im?`${bbFig(q,'s')}`:q.c.map(p=>`<p>${esc(p)}</p>`).join("")}</div>
      ${ok?"":`<div class="bbporq"><span class="tiny muted">Por que você errou?</span>${[["nsabia","Não sabia"],["confundi","Confundi conceitos"],["li","Li errado"],["conta","Errei a conta"],["chute","Chutei"]].map(([k,t])=>`<button class="chip ${(s.pq||{})[q.id]===k?"on":""}" data-a="bbPorq" data-k="${k}">${t}</button>`).join("")}</div>`}</div>`;
    h+=`<div class="btns h bbnav"><button class="btn full" data-a="bbProx">${S.k+1<S.L.length?`Próxima ${ic("arrow-right")}`:`Ver resultado ${ic("trophy")}`}</button></div>`;}
  else if(prova){h+=`<div class="btns h bbnav"><button class="btn ghost" data-a="bbAnt"${S.k?"":" disabled"}>${ic("chevron-left")} Anterior</button><button class="btn" data-a="bbProx">${S.k+1<S.L.length?`Próxima ${ic("chevron-right")}`:`Entregar ${ic("flag")}`}</button></div>
     <button class="bbgrade-t" data-a="bbGrade">${ic("list-checks")} ${Object.keys(S.resp).length} de ${S.L.length} respondidas · ver cartão-resposta</button>`;}
  else h+=`<p class="tiny muted" style="text-align:center;margin-top:10px">Toque na alternativa para responder${matchMedia("(hover:hover)").matches?" · teclas A–E ou 1–5":""}.</p>`;
  if(prova&&S.fim)after(bbRelogio);
  return `<div class="app bbq">${h}</div>`;};
function bbRelogio(){clearInterval(BBS&&BBS._t);if(!BBS||!BBS.fim)return;const t=setInterval(()=>{const el=$("bbClock");if(!el||!BBS||VIEW.v!=="bbQ"){clearInterval(t);return;}
  const r=BBS.fim-Date.now();el.innerHTML=`${ic("timer")} ${bbTempo(r)}`;el.classList.toggle("fim",r<15*60e3);if(r<=0){clearInterval(t);bbFinalizar(true);rr();}},1000);Object.defineProperty(BBS,"_t",{value:t,enumerable:false,writable:true,configurable:true});}

ACT.bbResp=el=>{const S=BBS;if(!S)return;const id=S.L[S.k],q=BBD.by[id];if(!q)return;const v=el.dataset.v;
  if(S.modo==="prova"){S.resp[id]=q.ce?v:+v;bbSalvaSessao();rr();return;}
  if(S.resp[id]!=null)return;S.resp[id]=q.ce?v:+v;bbRegistra(q,String(S.resp[id])===String(q.r),S);bbSalvaSessao();rr();
  after(()=>{const f=document.querySelector(".bbfb");if(f)f.scrollIntoView({behavior:"smooth",block:"nearest"});});};
function bbRegistra(q,ok,S){const s=bbEst(),r=bbR(s,q.id).slice(),now=Date.now();
  if(ok){r[0]++;r[3]=Math.min(5,(r[3]||0)+1);}else{r[1]++;r[3]=0;}
  r[2]=now;s.r[q.id]=r;
  if(!ok)s.er[q.id]=1;else if(s.er[q.id]&&(S&&S.rev?r[3]>=2:r[3]>=3))delete s.er[q.id];
  const dd=s.dia[TODAY()]||{q:0,ok:0};dd.q++;if(ok)dd.ok++;s.dia[TODAY()]=dd;
  s.xp+=ok?10:2;clearTimeout(bbRegistra._t);bbRegistra._t=setTimeout(()=>save(s),800);
  if(dd.q===s.meta)setTimeout(()=>toast("trophy","Meta do dia batida!",`${s.meta} questões hoje. Boa!`),300);
  /* conta como dia de estudo no rastreador de concurso */
  try{if(dd.q===10&&typeof TRK!=="undefined"&&TRK.conc){const tidc=tid("conc",TODAY());if(!getD(tidc))save({id:tidc,c:"trk",k:"conc",d:TODAY(),t:"Dia de estudo",s:"Bancário (BB)"});}}catch(e){}}
ACT.bbProx=()=>{const S=BBS;if(!S)return;
  if(S.k+1>=S.L.length){if(S.modo==="prova"){const falta=S.L.length-Object.keys(S.resp).length;
      if(falta)return confirmSheet("Entregar a prova?",`Ainda há ${falta} ${falta===1?"questão":"questões"} sem resposta. Questões em branco contam como erro.`,"Entregar",()=>{bbFinalizar();rr();});}
    bbFinalizar();rr();return;}
  S.k++;bbSalvaSessao();window.scrollTo(0,0);rr();};
ACT.bbAnt=()=>{if(BBS&&BBS.k>0){BBS.k--;bbSalvaSessao();window.scrollTo(0,0);rr();}};
ACT.bbPorq=el=>{const S=BBS,s=bbEst();if(!S)return;s.pq=s.pq||{};s.pq[S.L[S.k]]=el.dataset.k;save(s);rr();};
/* desafio do dia: as mesmas 10 questões para o dia todo (2 de cada disciplina específica + Bancários extra) */
function bbSemente(t){let h=2166136261;for(const c of t){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return ()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return (h>>>0)/4294967296;};}
ACT.bbDesafio=()=>{const rnd=bbSemente("bb"+TODAY()),L=[];[["cb",4],["ven",2],["inf",2],["matfin",1],["atu",1]].forEach(([ar,n])=>{const p=BBD.L.filter(q=>q.ar===ar);for(let i=0;i<n&&p.length;i++)L.push(p.splice(Math.floor(rnd()*p.length),1)[0].id);});
  bbIniciar({nome:"Desafio do dia · "+new Date().toLocaleDateString("pt-BR"),L,desafio:TODAY()});};
ACT.bbFav=()=>{const S=BBS,s=bbEst();if(!S)return;const id=S.L[S.k];if(s.fav[id])delete s.fav[id];else s.fav[id]=1;save(s);rr();};
ACT.bbSair=()=>{const S=BBS;if(!S)return back();
  if(S.fimOk||(!Object.keys(S.resp).length)){BBS=null;bbSalvaSessao();return back();}
  sheet(`<h2>Sair da sessão?</h2><p class="small muted">${S.modo==="prova"?"A prova fica guardada: você pode continuar depois, mas o relógio não para.":"Seu progresso até aqui já está salvo."}</p>
    <div class="btns"><button class="btn full" data-a="close">Continuar respondendo</button>${S.modo==="prova"?`<button class="btn ghost full" id="bbEnt">${ic("flag")} Entregar agora</button>`:""}<button class="btn ghost full" id="bbSa">Sair</button></div>`,el=>{
    el.querySelector("#bbSa").onclick=()=>{closeSheet();if(S.modo!=="prova"){BBS=null;bbSalvaSessao();}BBS=null;back();};
    const en=el.querySelector("#bbEnt");if(en)en.onclick=()=>{closeSheet();bbFinalizar();rr();};});};
ACT.bbGrade=()=>{const S=BBS;if(!S)return;sheet(`<h2>${ic("list-checks")} Cartão-resposta</h2><p class="small muted">Toque no número para ir à questão.</p>
  <div class="bbgrid">${S.L.map((id,i)=>{const q=BBD.by[id],r=S.resp[id];return `<button class="${r!=null?"ok":""} ${i===S.k?"cur":""}" data-i="${i}">${i+1}<small>${r==null?"·":q&&q.ce?r:"ABCDE"[r]}</small></button>`;}).join("")}</div>`,el=>{
  el.querySelectorAll(".bbgrid button").forEach(b=>b.onclick=()=>{S.k=+b.dataset.i;bbSalvaSessao();closeSheet();window.scrollTo(0,0);rr();});});};

/* ---------- fim da sessão ---------- */
function bbFinalizar(tempo){const S=BBS;if(!S||S.fimOk)return;S.fimOk=1;S.dt=Date.now();clearInterval(S._t);
  const s=bbEst();let ok=0,pts=0,max=0;const por={};
  S.L.forEach(id=>{const q=BBD.by[id];if(!q)return;const r=S.resp[id],acertou=r!=null&&String(r)===String(q.r);const d=bbD(q.ar);
    por[q.ar]=por[q.ar]||[0,0];por[q.ar][1]++;if(acertou){ok++;por[q.ar][0]++;}
    if(S.modo==="prova"){bbRegistra(q,acertou,S);pts+=acertou?d[5]:0;max+=d[5];}});
  S.ok=ok;S.tot=S.L.length;S.por=por;
  if(S.modo==="prova"){S.pts=Math.round(pts*10)/10;S.max=max;s.sims.push({k:S.tipo||"",nome:S.nome,dt:S.dt,dur:Math.min(S.dt,S.fim||S.dt)-S.ini,ok,tot:S.tot,pts:S.pts,por});
    if(s.sims.length>60)s.sims=s.sims.slice(-60);save(s);if(tempo)toast("timer","Tempo esgotado","A prova foi entregue automaticamente.");}
  else{s.xp+=ok>=S.tot*.8?30:0;if(S.desafio){s.des=S.desafio;s.desH=(s.desH||[]).concat([[S.desafio,ok,S.tot]]).slice(-60);s.xp+=20;}save(s);}
  try{localStorage.removeItem(BB_SK);}catch(e){}}
function bbResultado(){const S=BBS,pct=S.tot?Math.round(S.ok/S.tot*100):0;
  let h=`<header class="top"><button class="ib" data-a="bbFechar" aria-label="Fechar">${ic("x")}</button><h1>Resultado</h1></header>`;
  h+=`<div class="bbres ${pct>=70?"ok":pct>=50?"meio":"no"}"><div class="bbring" style="--p:${pct}"><b>${pct}%</b></div><div class="grow"><b>${S.ok} de ${S.tot} acertos</b>
    ${S.pts!=null?`<span>${S.pts.toLocaleString("pt-BR")} de ${S.max.toLocaleString("pt-BR")} pontos na objetiva</span>`:""}<span>${esc(S.nome)}</span>
    <span class="tiny">${pct>=70?"Desempenho de aprovação. Mantenha o ritmo!":pct>=50?"No caminho. Revise os erros abaixo.":"Hora de reforçar a teoria e refazer os erros."}</span></div></div>`;
  h+=`<div class="sec"><h2>Por disciplina</h2></div><div class="card" style="padding:8px 14px">`+BB_DISC.filter(d=>S.por[d[0]]).map(d=>{const [o,t]=S.por[d[0]],p=Math.round(o/t*100);
    return `<div class="bbrow"><span class="bbdot" style="background:${d[3]}"></span><span class="grow">${esc(d[1])}</span><b>${o}/${t}</b><span class="bbmini"><i style="width:${p}%;background:${d[3]}"></i></span></div>`;}).join("")+`</div>`;
  const erros=S.L.filter(id=>{const q=BBD.by[id];return q&&String(S.resp[id])!==String(q.r);});
  h+=`<div class="btns h" style="margin-top:14px">${erros.length?`<button class="btn" data-a="bbRefazErros">${ic("rotate-ccw")} Refazer os ${erros.length} erros</button>`:""}<button class="btn ghost" data-a="bbFechar">Concluir</button></div>`;
  if(S.modo==="prova"){h+=`<div class="sec"><h2>Correção comentada</h2><span class="small muted">toque para ver a explicação</span></div>`;
    h+=S.L.map((id,i)=>{const q=BBD.by[id];if(!q)return"";const r=S.resp[id],ok=r!=null&&String(r)===String(q.r),lt=v=>v==null?"em branco":q.ce?(v==="C"?"Certo":"Errado"):"letra "+"ABCDE"[v];
      return `<details class="bbcor ${ok?"ok":"no"}"><summary><span class="bbn">${i+1}</span><span class="grow">${esc(q.e.slice(0,120))}${q.e.length>120?"…":""}</span>${ic(ok?"circle-check":"circle-x")}</summary>
        <div class="bbcorb"><p class="small"><b>Sua resposta:</b> ${lt(r)} · <b>Gabarito:</b> ${lt(q.r)}</p>${q.im?`${bbFig(q,'q')}${bbFig(q,'s')}`:`${q.a?`<ol class="bbol">${q.a.map((t,k)=>`<li class="${k===q.r?"c":k===r?"e":""}">${esc(t)}</li>`).join("")}</ol>`:""}${q.c.map(p=>`<p>${esc(p)}</p>`).join("")}`}</div></details>`;}).join("");}
  return `<div class="app">${h}</div>`;}
ACT.bbRefazErros=()=>{const S=BBS;const erros=S.L.filter(id=>{const q=BBD.by[id];return q&&String(S.resp[id])!==String(q.r);});BBS=null;STACK=STACK.filter(v=>v.v!=="bbQ");VIEW={v:"bb"};bbIniciar({nome:"Refazendo os erros",L:erros,rev:1});};
ACT.bbFechar=()=>{BBS=null;try{localStorage.removeItem(BB_SK);}catch(e){}STACK=STACK.filter(v=>v.v!=="bbQ");VIEW=STACK.pop()||{v:"bb"};if(VIEW.v!=="bb"&&!VIEW.v.startsWith("bb"))VIEW={v:"bb"};render();};

/* ---------- raio-x ---------- */
VIEWS.bbRaio=()=>{if(!BBD){VIEW={v:"bb"};return VIEWS.bb();}
  const s=bbEst(),g=bbStats(s);let h=topbar("Raio-x","conc");
  const dias=Object.keys(s.dia).sort().slice(-14);
  h+=`<div class="card bbr1"><div><b>${g.feitas}</b><span>questões diferentes feitas</span></div><div><b>${g.pct==null?"—":g.pct+"%"}</b><span>de acerto geral</span></div><div><b>${Object.keys(s.er).length}</b><span>no caderno de erros</span></div><div><b>${s.sims.length}</b><span>provas/simulados</span></div></div>`;
  if(dias.length){const mx=Math.max(...dias.map(d=>s.dia[d].q),1);
    h+=`<div class="sec"><h2>Últimos dias</h2></div><div class="card bbdias">${dias.map(d=>{const x=s.dia[d];return `<div title="${d}: ${x.q} questões, ${x.ok} acertos"><i style="height:${Math.round(x.q/mx*100)}%"><em style="height:${x.q?Math.round(x.ok/x.q*100):0}%"></em></i><span>${d.slice(8)}</span></div>`;}).join("")}</div><p class="tiny muted" style="margin:6px 2px">Barra = questões do dia · parte escura = acertos.</p>`;}
  h+=`<div class="sec"><h2>Por disciplina</h2><span class="small muted">ordenado por prioridade</span></div><div class="card" style="padding:8px 14px">`;
  const pri=BB_DISC.map(d=>{const st=bbStats(s,q=>q.ar===d[0]);const p=st.pct==null?0:st.pct;return [d,st,(100-p)*d[4]*d[5]+(st.feitas?0:50)];}).sort((a,b)=>b[2]-a[2]);
  h+=pri.map(([d,st])=>`<button class="bbrow lk" data-a="go" data-v="${gv({v:"bbDisc",d:d[0]})}"><span class="bbdot" style="background:${d[3]}"></span><span class="grow">${esc(d[1])}<span class="tiny muted" style="display:block">${st.feitas} de ${st.tot} feitas</span></span><b>${st.pct==null?"—":st.pct+"%"}</b><span class="bbmini"><i style="width:${st.pct||0}%;background:${d[3]}"></i></span></button>`).join("")+`</div>`;
  h+=`<div class="sec"><h2>Bancários por aula</h2></div><div class="card" style="padding:8px 14px">`+BBAU.map(a=>{const st=bbStats(s,q=>q.ar==="cb"&&q.au===a[0]);
    return `<button class="bbrow lk" data-a="go" data-v="${gv({v:"bbAula",n:a[0]})}"><span class="bban sm">${String(a[0]).padStart(2,"0")}</span><span class="grow">${esc(a[1])}</span><b class="${st.pct==null?"":st.pct>=70?"ok":st.pct>=50?"meio":"no"}">${st.pct==null?"—":st.pct+"%"}</b></button>`;}).join("")+`</div>`;
  const pq=Object.values(s.pq||{});if(pq.length){const nm={nsabia:"Não sabia",confundi:"Confundi conceitos",li:"Li errado",conta:"Errei a conta",chute:"Chutei"},dc={nsabia:"Volte às aulas da matéria antes de treinar.",confundi:"Faça o treino por aula e releia as pegadinhas.",li:"Sublinhe EXCETO, NÃO, INCORRETA antes de responder.",conta:"Refaça as contas no papel e confira as unidades.",chute:"Marque a questão e revise o tema no mesmo dia."};
    const c={};pq.forEach(k=>c[k]=(c[k]||0)+1);const top=Object.entries(c).sort((a,b)=>b[1]-a[1]);
    h+=`<div class="sec"><h2>Por que você erra</h2></div><div class="card" style="padding:8px 14px">${top.map(([k,n])=>`<div class="bbrow"><span class="grow">${nm[k]}<span class="tiny muted" style="display:block">${dc[k]}</span></span><b>${n}</b></div>`).join("")}</div>`;}
  const favs=Object.keys(s.fav).filter(i=>BBD.by[i]);
  if(favs.length)h+=`<div class="btns h" style="margin-top:14px"><button class="btn ghost" data-a="bbFavs">${ic("bookmark")} Treinar as ${favs.length} questões marcadas</button></div>`;
  return `<div class="app">${h}</div>`;};
ACT.bbFavs=()=>{const s=bbEst();bbIniciar({nome:"Questões marcadas",L:bbEmbaralha(Object.keys(s.fav).filter(i=>BBD.by[i]))});};

/* ---------- teclado (computador) ---------- */
document.addEventListener("keydown",e=>{if(VIEW.v!=="bbQ"||!BBS||BBS.fimOk||!$("sheet").classList.contains("hidden"))return;if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
  const q=BBD&&BBD.by[BBS.L[BBS.k]];if(!q)return;const k=e.key.toUpperCase();
  let v=null;if(q.ce){if(k==="C"||k==="1")v="C";else if(k==="E"||k==="2")v="E";}else{const i="ABCDE".indexOf(k);const n="12345".indexOf(k);v=i>=0?i:n>=0?n:null;if(v!=null&&v>=q.a.length)v=null;}
  if(v!=null&&(BBS.modo==="prova"||BBS.resp[q.id]==null)){e.preventDefault();ACT.bbResp({dataset:{v:String(v)}});return;}
  if((e.key==="Enter"||e.key==="ArrowRight")&&(BBS.modo==="prova"||BBS.resp[q.id]!=null)){e.preventDefault();ACT.bbProx();}
  else if(e.key==="ArrowLeft"&&BBS.modo==="prova"){e.preventDefault();ACT.bbAnt();}});

/* ---------- entrada em "Estudos p/ concurso" ---------- */
const _trkBB=VIEWS.trk;VIEWS.trk=function(){const h=_trkBB.apply(this,arguments);if(VIEW.k!=="conc")return h;const s=bbEst(),hj=bbDia(s),cad=Object.keys(s.er).length;
  const card=`<button class="ibent bbent" data-a="go" data-v="${gv({v:"bb"})}"><span class="ibent-i">${ic("landmark")}</span><span class="grow"><b>Bancário · Banco do Brasil</b><span class="tiny" style="display:block">Agente Comercial · 3.000 questões · aulas de Bancários · provas 2023 e 2015</span>
    <span class="ibent-c"><span>${hj.q}/${s.meta} hoje</span>${cad?`<span>${cad} erros p/ revisar</span>`:""}<span>${s.sims.length} simulados</span></span></span>${ic("chevron-right")}</button>`;
  return h.replace("</header>","</header>"+card);};
/* Jarvis / busca: "treinar bancário", "simulado do banco do brasil" */
try{const _rBB=rotaNova;rotaNova=function(txt){const n=normTxt(txt);if(/(bancario|bancarios|banco do brasil|agente comercial|conhecimentos bancarios)/.test(n)&&/(treinar|estudar|questoes|questao|simulado|abrir|revisar|prova)/.test(n)){closeSheet();
  go({v:"bb"});if(/simulado|prova/.test(n))setTimeout(()=>bbCarregar().then(()=>go({v:"bbProvas"})),150);return true;}return _rBB(txt);};}catch(e){}

(function(){const st=document.createElement("style");st.textContent=`
.bbload{display:flex;flex-direction:column;align-items:center;gap:8px;padding:60px 20px;text-align:center}.bbload>.i{width:44px;height:44px;color:#0F766E;animation:bbpulse 1.2s infinite}
@keyframes bbpulse{50%{opacity:.35}}
.bbhero{border-radius:22px;padding:18px;color:#fff;background:linear-gradient(135deg,#0F4C81,#0F766E 60%,#F2C230 160%);box-shadow:var(--shadow)}
.bbhero-t{display:flex;gap:12px;align-items:center}.bbhero-t b{display:block;font:800 1.1rem var(--disp)}.bbhero-t span{font-size:.8rem;opacity:.9}
.bbbadge{width:46px;height:46px;border-radius:14px;background:#F2C230;color:#0F4C81;display:grid;place-items:center;flex:none}.bbbadge .i{width:26px;height:26px}
.bbkpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:14px}.bbkpis>div{position:relative;background:rgba(255,255,255,.14);border-radius:14px;padding:9px 8px;overflow:hidden}
.bbkpis b{display:block;font:800 1.25rem var(--disp)}.bbkpis b small{font-size:.75rem;opacity:.8}.bbkpis span{font-size:.68rem;opacity:.9;display:block;line-height:1.2}
.bbkpis i{position:absolute;left:0;bottom:0;height:3px;background:#F2C230}
.bbxp{height:6px;border-radius:9px;background:rgba(255,255,255,.2);margin-top:12px;overflow:hidden}.bbxp i{display:block;height:100%;background:#F2C230;border-radius:9px}
.bbcont{display:flex;align-items:center;gap:12px;width:100%;margin-top:12px;padding:14px;border-radius:16px;background:var(--sf);border:1.5px solid #0F766E;text-align:left;color:var(--ink)}.bbcont>.i:first-child{color:#0F766E}.bbcont b{display:block}
.bbmodos{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:14px}
.bbmodo{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:14px;border-radius:18px;background:var(--sf);border:1px solid var(--line);box-shadow:var(--shadow);text-align:left;color:var(--ink);min-height:104px}
.bbmodo>span{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:#0F766E18;color:#0F766E;margin-bottom:4px}.bbmodo b{font-size:.92rem}.bbmodo small{font-size:.74rem;color:var(--faint)}
.bbmodo.hot{background:linear-gradient(135deg,#0F766E,#14B8A6);color:#fff;border:0}.bbmodo.hot>span{background:rgba(255,255,255,.2);color:#fff}.bbmodo.hot small{color:rgba(255,255,255,.85)}
.bbmodo:disabled{opacity:.55}
.bbdiscs{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:8px}
.bbdisc{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;background:var(--sf);border:1px solid var(--line);border-left:4px solid var(--dc);text-align:left;color:var(--ink)}
.bbdi{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:color-mix(in srgb,var(--dc) 14%,var(--sf));color:var(--dc);flex:none}.bbdisc b{display:block;font-size:.92rem}
.bbbar{display:block;height:5px;border-radius:9px;background:var(--sf3);margin-top:6px;overflow:hidden}.bbbar i{display:block;height:100%;background:var(--dc,#0F766E);border-radius:9px}
.bbpct{font:800 1rem var(--disp);min-width:42px;text-align:right}
.bbdh{display:flex;align-items:center;gap:12px;padding:14px;border-radius:18px;background:color-mix(in srgb,var(--dc) 10%,var(--sf));border:1px solid color-mix(in srgb,var(--dc) 30%,var(--line));margin-bottom:12px}.bbdh b{display:block;font:800 1.05rem var(--disp)}
.bbaulas{display:flex;flex-direction:column;gap:8px}.bbaula{display:flex;gap:8px}
.bbal{flex:1;display:flex;align-items:center;gap:12px;padding:12px;border-radius:15px;background:var(--sf);border:1px solid var(--line);text-align:left;color:var(--ink);min-width:0}.bbal b{display:block;font-size:.9rem}
.bban{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:#0F766E18;color:#0F766E;font:800 .85rem var(--disp);flex:none}.bban.ok{background:#0F766E;color:#fff}.bban.sm{width:28px;height:28px;font-size:.75rem}
.bbat{width:52px;border-radius:15px;background:#0F766E;color:#fff;display:grid;place-items:center;flex:none}.bbat:disabled{opacity:.4}
.bbart{background:var(--sf);border:1px solid var(--line);border-radius:20px;padding:18px 18px 8px;box-shadow:var(--shadow)}
.bbart h1{font:800 1.35rem/1.25 var(--disp);margin:0 0 8px}.bbart h2{font:800 1rem var(--disp);margin:18px 0 6px;color:#0F766E}
.bblead{font-size:.95rem;color:var(--soft);background:#0F766E0F;border-left:4px solid #0F766E;padding:10px 12px;border-radius:0 12px 12px 0;margin:0}
.bbart ul{margin:0;padding-left:20px}.bbart li{margin:6px 0;line-height:1.5;font-size:.92rem}
.bbpega,.bbmem{margin:16px 0 8px;padding:12px 14px;border-radius:14px}.bbpega{background:var(--waitbg);color:var(--waittx)}.bbmem{background:#0F766E14;color:var(--ink)}
.bbpega b,.bbmem b{display:flex;align-items:center;gap:6px}.bbpega li,.bbmem li{font-size:.88rem}
.bbprox{display:flex;align-items:center;gap:8px;flex-wrap:wrap;width:100%;margin-top:12px;padding:14px;border-radius:16px;background:var(--sf);border:1px solid var(--line);text-align:left;color:var(--ink)}.bbprox b{flex:1}
.bbprova{display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding:14px;border-radius:18px;background:var(--sf);border:1px solid var(--line);margin-bottom:10px;box-shadow:var(--shadow)}.bbprova b{display:block}
.bbpb{display:flex;gap:8px;flex-wrap:wrap}
.bbhist{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)}.bbhist:last-child{border:0}.bbhist b{display:block;font-size:.88rem}
b.ok,.ok>b.ok{color:var(--ok)}b.meio{color:var(--wait)}b.no{color:var(--no)}
.bbtop{gap:10px}.bbprog{min-width:0}.bbprog span{display:block;font-size:.75rem;font-weight:700;color:var(--faint);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bbprog .bbbar{margin-top:4px}
.bbcount{font:800 .85rem var(--disp);color:var(--soft)}.bbclock{display:inline-flex;align-items:center;gap:4px;font:800 .82rem var(--disp);padding:5px 9px;border-radius:10px;background:var(--sf2)}.bbclock.fim{background:var(--nobg);color:var(--no)}.bbclock .i{width:14px;height:14px}
.bbqhead{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:4px 0 10px}.bbsrc{flex:1;min-width:120px}
.bbfav{margin-left:auto}.bbfav.on{color:#F59E0B}.bbfav.on .i{fill:#F59E0B}
.bbtx{background:var(--sf);border:1px solid var(--line);border-radius:16px;margin-bottom:12px}.bbtx summary{padding:12px 14px;font-weight:800;cursor:pointer;display:flex;gap:8px;align-items:center}
.bbtxc{padding:0 16px 14px;font-size:.9rem;line-height:1.6;max-height:55vh;overflow:auto;color:var(--soft)}
.bbenun{font-size:1rem;line-height:1.6;white-space:pre-wrap;background:var(--sf);border:1px solid var(--line);border-radius:18px;padding:16px;box-shadow:var(--shadow)}
.bbalts{display:flex;flex-direction:column;gap:8px;margin-top:12px}.bbalts.ce{flex-direction:row}.bbalts.ce .bbalt{flex:1;justify-content:center}
.bbalt{display:flex;align-items:flex-start;gap:12px;padding:13px 14px;border-radius:15px;background:var(--sf);border:1.5px solid var(--line);text-align:left;color:var(--ink);font-size:.95rem;line-height:1.45;transition:border-color .15s,background .15s}
.bbalt:not(:disabled):hover{border-color:#0F766E}
.bbl{width:28px;height:28px;border-radius:9px;display:grid;place-items:center;background:var(--sf2);font:800 .85rem var(--disp);flex:none}.bbl .i{width:16px;height:16px}
.bbalt.marcada{border-color:#0F766E;background:#0F766E10}.bbalt.marcada .bbl{background:#0F766E;color:#fff}
.bbalt.certa{border-color:var(--ok);background:var(--okbg);color:var(--oktx)}.bbalt.certa .bbl{background:var(--ok);color:#fff}
.bbalt.errada{border-color:var(--no);background:var(--nobg);color:var(--notx)}.bbalt.errada .bbl{background:var(--no);color:#fff}
.bbalt.apaga{opacity:.55}
.bbfb{margin-top:14px;border-radius:16px;padding:14px 16px;border:1.5px solid}.bbfb.ok{background:var(--okbg);border-color:var(--ok);color:var(--oktx)}.bbfb.no{background:var(--nobg);border-color:var(--no);color:var(--notx)}
.bbfb>b{display:flex;align-items:center;gap:6px;font-size:1rem}.bbexp{color:var(--ink);margin-top:8px}.bbexp p{margin:8px 0 0;line-height:1.55;font-size:.92rem}
.bbnav{margin-top:14px;position:sticky;bottom:calc(76px + env(safe-area-inset-bottom));z-index:3}
.bbgrade-t{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-top:10px;padding:10px;background:none;color:var(--faint);font-weight:700;font-size:.84rem}
.bbgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:6px;max-height:60vh;overflow:auto}
.bbgrid button{display:flex;flex-direction:column;align-items:center;padding:7px 0;border-radius:10px;background:var(--sf2);font-weight:800;color:var(--ink)}.bbgrid small{font-size:.7rem;color:var(--faint)}
.bbgrid button.ok{background:#0F766E18;color:#0F766E}.bbgrid button.cur{outline:2px solid #0F766E}
.bbres{display:flex;align-items:center;gap:16px;padding:18px;border-radius:20px;background:var(--sf);border:1px solid var(--line);box-shadow:var(--shadow)}.bbres b{font:800 1.15rem var(--disp)}.bbres span{display:block;font-size:.85rem;color:var(--soft);margin-top:2px}
.bbring{--c:var(--no);width:84px;height:84px;border-radius:50%;flex:none;display:grid;place-items:center;background:conic-gradient(var(--c) calc(var(--p)*1%),var(--sf3) 0)}.bbring b{width:66px;height:66px;border-radius:50%;background:var(--sf);display:grid;place-items:center;font-size:1.05rem}
.bbres.ok .bbring{--c:var(--ok)}.bbres.meio .bbring{--c:var(--wait)}
.bbrow{display:flex;align-items:center;gap:10px;width:100%;padding:10px 0;border-bottom:1px solid var(--line);background:none;text-align:left;color:var(--ink);font-size:.9rem}.bbrow:last-child{border:0}
.bbdot{width:10px;height:10px;border-radius:50%;flex:none}.bbmini{width:70px;height:6px;border-radius:9px;background:var(--sf3);overflow:hidden;flex:none}.bbmini i{display:block;height:100%}
.bbcor{background:var(--sf);border:1px solid var(--line);border-left:4px solid var(--ok);border-radius:14px;margin-bottom:8px}.bbcor.no{border-left-color:var(--no)}
.bbcor summary{display:flex;align-items:center;gap:10px;padding:12px;cursor:pointer;font-size:.86rem;list-style:none}.bbcor summary::-webkit-details-marker{display:none}
.bbcor.ok summary>.i{color:var(--ok)}.bbcor.no summary>.i{color:var(--no)}
.bbn{width:26px;height:26px;border-radius:8px;display:grid;place-items:center;background:var(--sf2);font:800 .78rem var(--disp);flex:none}
.bbcorb{padding:0 14px 12px;font-size:.88rem;line-height:1.55}.bbol{margin:6px 0;padding-left:22px}.bbol li{list-style:upper-alpha;margin:3px 0}.bbol li.c{color:var(--ok);font-weight:800}.bbol li.e{color:var(--no);text-decoration:line-through}
.bbr1{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.bbr1 b{display:block;font:800 1.3rem var(--disp)}.bbr1 span{font-size:.72rem;color:var(--faint)}
.bbdias{display:flex;align-items:flex-end;gap:5px;height:130px;padding:12px}.bbdias>div{flex:1;display:flex;flex-direction:column;align-items:center;height:100%;justify-content:flex-end}
.bbdias i{display:flex;flex-direction:column;justify-content:flex-end;width:100%;max-width:26px;background:#0F766E33;border-radius:6px 6px 0 0;min-height:3px}.bbdias em{display:block;background:#0F766E;border-radius:6px 6px 0 0}
.bbdias span{font-size:.65rem;color:var(--faint);margin-top:4px}
.bbimg{margin:0;background:#fff;border:1px solid var(--line);border-radius:16px;padding:10px;overflow:hidden}.bbimg img{display:block;width:100%;height:auto}.bbimg.s{margin-top:8px}
.bbalts.let{flex-direction:row;flex-wrap:wrap}.bbalts.let .bbalt{flex:1 1 56px;justify-content:center;padding:14px 6px}.bbalts.let .bbalt .grow{display:none}.bbalts.let .bbl{width:34px;height:34px;font-size:1rem}
.bbporq{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:12px}.bbporq .chip{cursor:pointer}.bbporq .chip.on{background:var(--no);color:#fff;border-color:var(--no)}
.bbent .ibent-i{background:linear-gradient(135deg,#0F4C81,#0F766E)!important;color:#F2C230!important}
@media (max-width:420px){.bbkpis{grid-template-columns:repeat(2,1fr)}.bbr1{grid-template-columns:repeat(2,1fr)}}
@media (min-width:900px){.bbq{max-width:860px}.bbalt{font-size:1rem}}`;document.head.appendChild(st);})();

/* ---------- Mais cobrados: questões/temas que se repetem entre provas, bancas e anos ---------- */
VIEWS.bbRep=()=>{if(!BBD){bbCarregar().then(()=>{if(VIEW.v==="bbRep")rr();});return `<div class="app">${topbar("Mais cobrados","bb")}<div class="card small muted">Carregando…</div></div>`;}
  const f=VIEW.d||"",G=BBREP.filter(g=>!f||g.ar===f).map(g=>Object.assign({},g,{L:g.ids.map(i=>BBD.by[i]).filter(Boolean)})).filter(g=>g.L.length>1);
  const ars=[...new Set(BBREP.map(g=>g.ar))];
  let h=topbar("Mais cobrados","bb");
  h+=`<div class="card"><p class="small" style="margin:0;text-align:justify">Juntei as questões que aparecem de novo — iguais ou quase iguais — em provas, bancas e anos diferentes. Se caiu várias vezes, a chance de cair outra vez é alta: comece por aqui.</p>
   <div class="btns h" style="margin-top:10px"><button class="btn full" data-a="bbRepTudo" data-v="${f}">${ic("play")} Treinar todas (${G.reduce((a,g)=>a+g.L.length,0)})</button></div></div>`;
  h+=`<div class="seg" style="flex-wrap:wrap;margin:10px 0">${[["","Todas"]].concat(ars.map(a=>[a,bbD(a)[1]])).map(([k,n])=>`<button class="${k===f?"on":""}" data-a="go" data-v="${gv({v:"bbRep",d:k})}">${esc(n)}</button>`).join("")}</div>`;
  h+=G.map((g,i)=>{const q=g.L[0],d=bbD(g.ar),dica=(q.c||[]).find(p=>p.length>40)||"";
    return `<div class="card"><div style="display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center"><span class="chip" style="background:${d[3]}22;color:${d[3]}">${esc(d[1])}</span><b>Caiu ${g.f}× em fontes diferentes</b>${g.anos.length?`<span class="tiny muted" style="flex-basis:100%">${g.anos.join(" · ")}</span>`:""}</div>
      <p class="small" style="text-align:justify">${esc(q.e.slice(0,260))}${q.e.length>260?"…":""}</p>
      ${dica?`<details><summary class="small"><b>Como se resolve</b></summary><p class="small" style="text-align:justify">${esc(dica.slice(0,600))}</p></details>`:""}
      <button class="btn sm full" data-a="bbRepG" data-v="${BBREP.indexOf(BBREP.find(x=>x.ids[0]===g.ids[0]))}">${ic("play")} Resolver as ${g.L.length} versões</button></div>`;}).join("")||`<div class="card small muted">Nada aqui ainda.</div>`;
  return `<div class="app">${h}</div>`;};
ACT.bbRepG=el=>{const g=BBREP[+el.dataset.v];if(!g)return;bbIniciar({nome:"Mais cobrados",L:g.ids.filter(i=>BBD.by[i])});};
ACT.bbRepTudo=el=>{const f=el.dataset.v||"";const L=[];BBREP.forEach(g=>{if(!f||g.ar===f)g.ids.forEach(i=>{if(BBD.by[i])L.push(i);});});bbIniciar({nome:"Mais cobrados",L});};

ACT.bbZoom=el=>{el.classList.toggle("zoom");};
(()=>{const st=document.createElement("style");st.textContent=`.bbimg{position:relative;cursor:zoom-in;-webkit-overflow-scrolling:touch}.bbimg svg{color:#111}
.bbimg .bbzi{position:absolute;right:8px;top:8px;opacity:.45;color:#334155;pointer-events:none}.bbimg .bbzi svg{width:16px;height:16px}
.bbimg{cursor:auto;padding:14px 16px}.bbrf{font-size:1rem;line-height:1.55;color:#1f2937;text-align:justify;hyphens:auto}.bbrf p{margin:0 0 .55em}.bbrf p.c{text-align:center}.bbrf sup,.bbrf sub{font-size:.72em}
.bbfig{margin:.5em 0 .8em;overflow-x:auto;cursor:zoom-in;text-align:center}.bbfig svg{margin:0 auto}.bbfig.zoom svg{max-width:none!important;width:auto!important;min-width:150%}`;document.head.appendChild(st);})();
