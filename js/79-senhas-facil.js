"use strict";
/* ======================================================================
   SENHAS v6.1 — achar e copiar no menor número de toques
   1. Busca instantânea: digitou, aparecem as CONTAS (não só as pessoas), cada
      uma com botões grandes "E-mail · CPF · Senha". Achou → copiou.
   2. "Usadas por último": as contas que você copiou recentemente, com um toque
      para copiar a senha de novo.
   3. Cartão da pessoa com atalho direto para copiar o CPF.
   4. Teclado no computador: "/" ou Ctrl+K busca · Enter copia a senha do 1º
      resultado · Esc limpa. A busca já vem selecionada ao abrir o cofre.
   5. Menos senha-mestra: tranca após 30 min sem uso (antes 5) e só tranca em
      segundo plano depois de 15 min fora do app (antes 1).
   6. Barra de busca fixa no topo enquanto rola a lista.
   ====================================================================== */
Object.assign(ICONS,{"history":'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>'});
const CF79_INATIVO=30*60000,CF79_FORA=15*60000;
cfMexeu=function(){CF.t=Date.now();clearTimeout(CF.timer);CF.timer=setTimeout(()=>{if(CF.key)cfTravar("30 minutos sem uso");},CF79_INATIVO);};
const _trav79=cfTravar;cfTravar=function(msg){if(msg==="o app ficou em segundo plano"&&CF_OCULTO&&Date.now()-CF_OCULTO<CF79_FORA)return;return _trav79(msg);};

/* registra o momento da cópia (para "usadas por último") */
const _cop79=ACT.cfCopia;ACT.cfCopia=async el=>{const x=CF.d&&CF.d.itens.find(i=>i.id===el.dataset.id);if(x)x.ultT=Date.now();return _cop79(el);};

const cf79Pess=x=>cf78Nome(x)==="Minhas contas"?"Minhas contas":cf78Nome(x);
/* uma conta como linha de resultado: tudo o que precisa copiar à mão */
function cf79Linha(x,i){const c=cf45Cat(x.cat),docF=x.doc?cf77FmtDoc(x.doc):"";
  const b=(k,icn,t,v)=>v?`<button class="cf79b" data-a="cfCopia" data-id="${x.id}" data-k="${k}" aria-label="Copiar ${t}">${ic(icn)}<span><b>${t}</b><small>${esc(v)}</small></span></button>`:"";
  return `<div class="cf79l" style="--cc:${c[3]}">${i===0?`<span class="cf79enter">Enter copia a senha</span>`:""}
   <button class="cf79h" data-a="cf78P" data-v="${esc(cf79Chave(x))}"><span class="cf79ci">${ic(c[2])}</span><span class="grow"><b>${esc(cf79Pess(x))}</b><span class="tiny muted">${esc([x.nome,x.grupo].filter(Boolean).join(" · "))}</span></span>${ic("chevron-right")}</button>
   <div class="cf79bs">${b("login",/@/.test(x.login||"")?"at-sign":"user",/@/.test(x.login||"")?"E-mail":"Login",x.login)}${b("doc","id-card",cf78Dig(x.doc).length>11?"CNPJ":"CPF",docF)}${x.senha?`<button class="cf79b cf79sen" data-a="cfCopia" data-id="${x.id}" data-k="senha" aria-label="Copiar senha">${ic("key-round")}<span><b>Senha</b><small>${"•".repeat(Math.min(10,Math.max(6,x.senha.length)))}</small></span></button>`:""}${x.admin?`<button class="cf79b" data-a="cfCopia" data-id="${x.id}" data-k="admin" aria-label="Copiar senha de admin">${ic("shield-check")}<span><b>Admin</b><small>${"•".repeat(Math.min(10,Math.max(6,x.admin.length)))}</small></span></button>`:""}</div></div>`;}
function cf79Chave(x){const p=cf78Pessoas(CF.d.itens).find(p=>p.itens.includes(x));return p?p.k:"";}
function cf79Achar(q){q=normTxt(q);const qd=cf78Dig(q);const P=cf78Pessoas(CF.d.itens),out=[];
  P.forEach(p=>{const pm=normTxt(p.nome).includes(q)||(qd.length>=3&&cf78Dig(p.doc).includes(qd));
    p.itens.forEach(x=>{const nx=cf45Busca(x);const sc=pm?2:nx.includes(q)?1:0;if(sc)out.push([sc+(x.fav?.5:0)+(x.ultT?.2:0),x]);});});
  return out.sort((a,b)=>b[0]-a[0]).map(a=>a[1]);}

/* CPF copiável direto no cartão da pessoa */
const _cart79=cf78Cartao;cf78Cartao=function(p){const h=_cart79(p);return `<div class="cf79pw" style="--pc:${cfCor(p.nome)}">${h}${p.doc?`<button class="cf79cpf" data-a="cf78CopDoc" data-v="${esc(p.doc)}" aria-label="Copiar ${cfDocTipo(p.doc)} de ${esc(p.nome)}">${ic("copy")} ${cfDocTipo(p.doc)}</button>`:""}</div>`;};
const _vsen79=VIEWS.senhas;
VIEWS.senhas=function(){let h=_vsen79.apply(this,arguments);if(!CF.key||!CF.d||CF.v78!=="pessoas"||CF.p78)return h;
  const q=(CF.q||"").trim();
  if(q){const R=cf79Achar(q);CF.r79=R[0]?R[0].id:null;
    const res=R.length?`<div class="cf79tit">${R.length} ${R.length===1?"conta encontrada":"contas encontradas"} · toque no que quer copiar</div><div class="cf79res">${R.slice(0,60).map(cf79Linha).join("")}</div>`:`<div class="note">Nada com “${esc(q)}”. Tente parte do nome, do CPF/CNPJ, do e-mail ou o site.</div>`;
    h=h.replace(/<div class="cf78grade">[\s\S]*?(?=<div class="card cf77painel">|<\/div>\s*<button[^>]*class="fab)/,res).replace(/<div class="note">Nada encontrado para essa busca.<\/div>/,R.length?res:"");}
  else{CF.r79=null;const rec=CF.d.itens.filter(x=>x.ultT).sort((a,b)=>b.ultT-a.ultT).slice(0,6);
    if(rec.length)h=h.replace('<div class="cf78grade">',`<div class="cf79tit">${ic("history")} Usadas por último</div><div class="cf79rec">${rec.map(x=>{const c=cf45Cat(x.cat);return `<div class="cf79r" style="--cc:${c[3]}"><button class="cf79rt" data-a="cf78P" data-v="${esc(cf79Chave(x))}"><span class="cf79ci">${ic(c[2])}</span><span class="grow"><b>${esc(cf79Pess(x))}</b><small>${esc(x.nome)}</small></span></button>${x.senha?`<button class="cf79rk" data-a="cfCopia" data-id="${x.id}" data-k="senha" aria-label="Copiar a senha de ${esc(cf79Pess(x))}">${ic("key-round")}</button>`:""}</div>`;}).join("")}</div><div class="cf79tit">${ic("users")} Todas as pessoas</div><div class="cf78grade">`);}
  after(()=>{const i=$("cfQ");if(i&&!CF.f79&&matchMedia("(hover:hover)").matches){CF.f79=1;i.focus();}});
  return h;};
const _trav79b=cfTravar;cfTravar=function(m){CF.f79=0;return _trav79b(m);};

/* teclado (computador) */
document.addEventListener("keydown",e=>{if(VIEW.v!=="senhas"||!CF.key||!$("sheet").classList.contains("hidden"))return;const i=$("cfQ"),emQ=document.activeElement===i;
  if(!emQ&&((e.key==="/"&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName))||(e.key.toLowerCase()==="k"&&(e.ctrlKey||e.metaKey)))){if(i){e.preventDefault();i.focus();i.select();}return;}
  if(emQ&&e.key==="Enter"&&CF.r79){e.preventDefault();ACT.cfCopia({dataset:{id:CF.r79,k:"senha"},querySelector:()=>null,classList:{contains:()=>false}});}
  if(emQ&&e.key==="Escape"&&CF.q){e.preventDefault();e.stopPropagation();CF.q="";rr();setTimeout(()=>{const j=$("cfQ");if(j)j.focus();},30);}},true);

(function(){const st=document.createElement("style");st.textContent=`
.cf78app .cfbusca{position:sticky;top:64px;z-index:5;box-shadow:0 6px 18px rgba(0,0,0,.08)}
.cf78app .cfbusca input{font-size:1.05rem}
.cf79tit{display:flex;align-items:center;gap:6px;margin:16px 2px 8px;font-size:.8rem;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:var(--faint)}.cf79tit .i{width:15px;height:15px}
.cf79res{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:12px}
.cf79l{position:relative;border-radius:18px;background:var(--sf);border:1px solid var(--line);border-top:4px solid var(--cc);padding:12px}
.cf79enter{position:absolute;top:-11px;right:12px;font-size:.68rem;font-weight:800;padding:2px 8px;border-radius:999px;background:var(--cc);color:#fff}
@media (hover:none){.cf79enter{display:none}}
.cf79h{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:none;margin-bottom:10px}
.cf79h b{display:block;font-size:1.02rem}
.cf79ci{width:34px;height:34px;flex:none;border-radius:11px;display:grid;place-items:center;background:color-mix(in srgb,var(--cc) 18%,var(--sf));color:var(--cc)}.cf79ci .i{width:18px;height:18px}
.cf79bs{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:8px}
.cf79b{display:flex;align-items:center;gap:8px;min-width:0;padding:11px 10px;border-radius:13px;background:var(--sf2);border:1px solid var(--line);text-align:left;min-height:52px;transition:transform .1s,background .15s}
.cf79b:active{transform:scale(.97)}.cf79b:hover{border-color:var(--cc)}
.cf79b .i{width:18px;height:18px;flex:none;color:var(--cc)}
.cf79b span{display:flex;flex-direction:column;min-width:0}.cf79b b{font-size:.82rem}.cf79b small{font-size:.72rem;color:var(--faint);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cf79b.ok,.cf79b.cf45b.ok{background:color-mix(in srgb,#15803D 18%,var(--sf));border-color:#15803D}
.cf79sen{background:var(--cc);border-color:var(--cc);color:#fff}.cf79sen .i,.cf79sen small{color:#fff!important;opacity:.95}
.cf79rec{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px}
.cf79r{display:flex;align-items:center;border-radius:14px;background:var(--sf);border:1px solid var(--line);border-left:4px solid var(--cc);overflow:hidden}
.cf79rt{flex:1;display:flex;align-items:center;gap:9px;padding:9px 10px;background:none;text-align:left;min-width:0}
.cf79rt b,.cf79rt small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cf79rt small{font-size:.72rem;color:var(--faint)}
.cf79rk{align-self:stretch;width:52px;display:grid;place-items:center;background:color-mix(in srgb,var(--cc) 14%,var(--sf));color:var(--cc)}.cf79rk .i{width:20px;height:20px}
.cf79pw{position:relative;display:flex;flex-direction:column}
.cf79pw .cf78p{flex:1}
.cf79cpf{position:absolute;right:40px;top:12px;display:inline-flex;align-items:center;gap:4px;padding:5px 9px;border-radius:9px;font-size:.72rem;font-weight:800;background:var(--sf2);color:var(--ink);border:1px solid var(--line)}.cf79cpf .i{width:13px;height:13px}
.cf79cpf:hover{border-color:var(--pc)}`;document.head.appendChild(st);})();
