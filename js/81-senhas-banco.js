"use strict";
/* ======================================================================
   SENHAS v6.6 — CONTAS BANCÁRIAS (pessoa física e jurídica)
   Em qualquer cadastro do tipo "Bancos": banco (código), agência, conta com
   dígito, tipo (corrente, poupança, pagamento), titular PF ou PJ e chave Pix.
   Cada dado tem botão de copiar, e "Copiar dados bancários" monta o bloco
   pronto para colar num edital, num contrato ou mandar para alguém.
   A conta PJ fica ligada à associação pelo CNPJ; a PF, à pessoa pelo CPF.
   ====================================================================== */
const CF81_BANCOS=[["001","Banco do Brasil"],["104","Caixa Econômica Federal"],["237","Bradesco"],["341","Itaú"],["033","Santander"],["260","Nubank"],["077","Inter"],
  ["380","PicPay"],["323","Mercado Pago"],["336","C6 Bank"],["290","PagBank (PagSeguro)"],["004","Banco do Nordeste (BNB)"],["756","Sicoob"],["748","Sicredi"],
  ["212","Banco Original"],["403","Cora"],["197","Stone"],["735","Neon"],["102","XP"],["208","BTG Pactual"],["655","Votorantim (BV)"],["041","Banrisul"],["070","BRB"],["085","Ailos"]];
const cf81Tem=x=>!!(x&&(x.ag||x.cc||x.pix||x.bco));
/* descobre o código do banco pelo nome da conta ("Bradesco" → 237) */
function cf81Cod(x){if(x.bco)return x.bco;const n=normTxt(x.nome||"");const b=CF81_BANCOS.find(([c,nm])=>n.includes(normTxt(nm).split(" (")[0])||n.includes(normTxt(nm).split(" ")[0])&&normTxt(nm).split(" ")[0].length>3);return b?b[0]+" · "+b[1]:"";}
const cf81Tit=x=>x.tit||(cf78Dig(x.doc).length===14?"PJ":cf78Dig(x.doc).length===11?"PF":"");

/* ---------- campos no formulário: só aparecem quando o tipo é "Bancos" ---------- */
function cf81Campos(x){const tit=cf81Tit(x)||"PF";
  return `<div class="cf81bk" id="cf81bk" hidden>
   <div class="cf81tt">${ic("landmark")} Dados bancários</div>
   <div class="fld"><span>Titular da conta</span><div class="seg" data-k="cf81T" data-on="cf81Tit"><button type="button" data-a="seg" data-v="PF" aria-pressed="${tit==="PF"}">${ic("user")} Pessoa física</button><button type="button" data-a="seg" data-v="PJ" aria-pressed="${tit==="PJ"}">${ic("landmark")} Pessoa jurídica</button></div></div>
   <label class="fld"><span>Banco (código e nome)</span><input id="cf81b" list="cf81bl" value="${esc(x.bco||cf81Cod(x))}" placeholder="Ex.: 260 · Nubank" autocomplete="off"><datalist id="cf81bl">${CF81_BANCOS.map(([c,n])=>`<option value="${c} · ${esc(n)}">`).join("")}</datalist></label>
   <div class="row" style="gap:10px;flex-wrap:wrap"><label class="fld" style="flex:1 1 110px"><span>Agência</span><input id="cf81a" value="${esc(x.ag||"")}" inputmode="numeric" placeholder="0001" autocomplete="off"></label>
    <label class="fld" style="flex:2 1 170px"><span>Conta com dígito</span><input id="cf81c" value="${esc(x.cc||"")}" inputmode="numeric" placeholder="12345678-9" autocomplete="off"></label></div>
   <div class="fld"><span>Tipo de conta</span><div class="seg" data-k="cf81K">${["Corrente","Poupança","Pagamento"].map(t=>`<button type="button" data-a="seg" data-v="${t}" aria-pressed="${(x.tipoc||"Corrente")===t}">${t}</button>`).join("")}</div></div>
   <label class="fld"><span>Chave Pix (opcional)</span><input id="cf81p" value="${esc(x.pix||"")}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="CPF/CNPJ, e-mail, celular ou chave aleatória"></label></div>`;}
function cf81Ler(s){if(segVal(s,"cfC")!=="banco")return{};const v=id=>{const e=s.querySelector(id);return e?e.value.trim():"";};
  const o={bco:v("#cf81b"),ag:v("#cf81a"),cc:v("#cf81c"),pix:v("#cf81p"),tit:segVal(s,"cf81T")||"PF",tipoc:segVal(s,"cf81K")||"Corrente"};
  if(/^\d{3}$/.test(o.bco)){const b=CF81_BANCOS.find(a=>a[0]===o.bco);if(b)o.bco=b[0]+" · "+b[1];}
  return o;}
/* liga/desliga o "modo banco" do formulário */
const cf81Fld=(s,id)=>{const e=s.querySelector(id);return e?e.closest(".fld"):null;};
function cf81Modo(s){if(!s)return;const bk=s.querySelector("#cf81bk");if(!bk)return;const on=segVal(s,"cfC")==="banco";
  s.classList.toggle("cf81on",on);bk.hidden=!on;
  /* esconde o que não é de conta bancária */
  [cf81Fld(s,"#cfL"),cf81Fld(s,"#cfU"),cf81Fld(s,"#cfAd"),cf81Fld(s,"#cfGr")].forEach(e=>{if(e)e.hidden=on;});
  const gr=s.querySelector(".cfgl");if(gr&&gr.closest(".row"))gr.closest(".row").hidden=on;const ge=s.querySelector('[data-a="cfGera"]');if(ge)ge.hidden=on;
  /* rótulos e ordem: Banco/apelido → titular → nome e CPF/CNPJ → dados → senha */
  const rot=(id,txt)=>{const f=cf81Fld(s,id);const sp=f&&f.querySelector(":scope>span");if(!sp)return;if(!sp.dataset.o)sp.dataset.o=sp.textContent;sp.textContent=on?txt:sp.dataset.o;};
  const T=segVal(s,"cf81T")||"PF";
  rot("#cfN","Nome da conta (ex.: Nubank da associação)");rot("#cfD",T==="PJ"?"Nome da associação ou empresa":"Nome do titular");rot("#cfDoc",T==="PJ"?"CNPJ do titular":"CPF do titular");rot("#cfS","Senha (app do banco ou cartão)");
  const d=s.querySelector("#cfDoc");if(d)d.placeholder=on&&T==="PJ"?"00.000.000/0000-00":"000.000.000-00";
  const sen=cf81Fld(s,"#cfS"),doc=cf81Fld(s,"#cfDoc"),nomeRow=s.querySelector("#cfD")&&s.querySelector("#cfD").closest(".row");
  if(on){const tt=bk.querySelector(".fld");/* titular PF/PJ antes do nome */if(nomeRow&&tt)nomeRow.before(tt);if(doc)doc.after(bk);if(sen)bk.after(sen);}
  else{const tt=s.querySelector('[data-k="cf81T"]');if(tt&&tt.closest(".fld").parentElement!==bk)bk.insertBefore(tt.closest(".fld"),bk.children[1]);}}
ACT.cf81Cat=()=>cf81Modo($("sheet"));
ACT.cf81Tit=()=>cf81Modo($("sheet"));
/* CPF/CNPJ digitado acerta PF/PJ sozinho */
document.addEventListener("input",e=>{if(e.target&&e.target.id==="cfDoc"){const s=$("sheet");if(!s||!s.classList.contains("cf81on"))return;const n=cf78Dig(e.target.value).length,v=n===14?"PJ":n===11?"PF":"";
  if(v&&segVal(s,"cf81T")!==v){const b=s.querySelector(`[data-k="cf81T"] [data-v="${v}"]`);if(b)ACT.seg(b);}}});
const _form81=cfForm;cfForm=function(x){const r=_form81.apply(this,arguments);setTimeout(()=>cf81Modo($("sheet")),0);return r;};

/* ---------- texto "dados bancários" ---------- */
function cf81Txt(x){const T=cf81Tit(x),L=[];
  L.push("Banco: "+(x.bco||cf81Cod(x)||x.nome));if(x.ag)L.push("Agência: "+x.ag);if(x.cc)L.push(`Conta ${(x.tipoc||"corrente").toLowerCase()}: `+x.cc);
  if(x.dono||x.doc)L.push(`Titular${T?" ("+T+")":""}: `+[x.dono,x.doc?cf77FmtDoc(x.doc):""].filter(Boolean).join(" · "));
  if(x.pix)L.push("Pix: "+x.pix);return L.join("\n");}
ACT.cf81Cop=async el=>{const x=CF.d&&CF.d.itens.find(i=>i.id===el.dataset.id);if(!x)return;await cfCopiar(cf81Txt(x));x.ultT=Date.now();
  toast("landmark","Dados bancários copiados",(x.dono?x.dono+" · ":"")+(x.bco||x.nome));};

/* bloco visual com os dados e botões de copiar */
function cf81Bloco(x){if(!cf81Tem(x))return"";const T=cf81Tit(x);
  const lin=(k,rot,val)=>val?`<button class="cf81r" data-a="cfCopia" data-id="${x.id}" data-k="${k}"><span class="cf81k">${rot}</span><span class="cf81v mono">${esc(val)}</span>${ic("copy")}</button>`:"";
  return `<div class="cf81box"><div class="cf81hd">${ic("landmark")}<b>${esc(x.bco||cf81Cod(x)||"Conta bancária")}</b>${T?`<span class="cf81tit ${T==="PJ"?"pj":""}">${T}</span>`:""}${x.tipoc?`<span class="tiny muted">${esc(x.tipoc)}</span>`:""}</div>
   ${lin("ag","Agência",x.ag)}${lin("cc","Conta",x.cc)}${lin("pix","Pix",x.pix)}
   <button class="cf81all" data-a="cf81Cop" data-id="${x.id}">${ic("file-text")} Copiar dados bancários</button></div>`;}

/* ficha da pessoa */
const _conta81=cf78Conta;cf78Conta=function(x){let h=_conta81(x);if(!cf81Tem(x))return h;
  /* conta bancária sem senha: não mostra a linha "sem senha" */
  if(!x.senha)h=h.replace(/<div class="cf78r cf78s">[\s\S]*?<\/button><\/div>/,"");
  const i=h.indexOf('<div class="cf78f">')>-1?h.indexOf('<div class="cf78f">'):h.lastIndexOf("</div>");return h.slice(0,i)+cf81Bloco(x)+h.slice(i);};
/* resultados da busca */
const _lin81=cf79Linha;cf79Linha=function(x,i){const h=_lin81(x,i);if(!cf81Tem(x))return h;
  const b=(k,t,v)=>v?`<button class="cf79b" data-a="cfCopia" data-id="${x.id}" data-k="${k}" aria-label="Copiar ${t}">${ic(k==="pix"?"zap":"landmark")}<span><b>${t}</b><small>${esc(v)}</small></span></button>`:"";
  const extra=`<div class="cf79bs" style="margin-top:8px">${b("ag","Agência",x.ag)}${b("cc","Conta",x.cc)}${b("pix","Pix",x.pix)}<button class="cf79b" data-a="cf81Cop" data-id="${x.id}">${ic("file-text")}<span><b>Tudo</b><small>dados bancários</small></span></button></div>`;
  const k=h.lastIndexOf("</div></div>");return k<0?h:h.slice(0,k)+"</div>"+extra+"</div>";};
/* "Copiar ficha" inclui os dados bancários */
const _txt81=cf80Txt;cf80Txt=function(x,semDono){const t=_txt81(x,semDono);if(!cf81Tem(x))return t;
  const b=[x.bco||cf81Cod(x)?"Banco: "+(x.bco||cf81Cod(x)):"",x.ag?"Agência: "+x.ag:"",x.cc?`Conta ${(x.tipoc||"corrente").toLowerCase()}: `+x.cc:"",cf81Tit(x)?"Titular: "+cf81Tit(x):"",x.pix?"Pix: "+x.pix:""].filter(Boolean);
  return t+"\n"+b.join("\n");};

(function(){const st=document.createElement("style");st.textContent=`
.cf81bk{margin-top:14px;border:1.5px solid color-mix(in srgb,#15803D 35%,var(--line));border-radius:16px;padding:10px 14px 12px;background:color-mix(in srgb,#15803D 5%,var(--sf))}
.cf81bk[hidden],.cf81on [hidden]{display:none!important}
.cf81tt{display:flex;align-items:center;gap:8px;font-weight:800;color:#15803D}.cf81tt .i{width:18px;height:18px}
.cf81box{margin-top:8px;border-radius:14px;border:1px solid color-mix(in srgb,#15803D 30%,var(--line));background:color-mix(in srgb,#15803D 5%,var(--sf));padding:10px}
.cf81hd{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px}.cf81hd .i{width:17px;height:17px;color:#15803D}.cf81hd b{font-size:.9rem}
.cf81tit{font:800 .66rem var(--body);padding:2px 7px;border-radius:6px;background:var(--sf3);color:var(--soft)}.cf81tit.pj{background:#EDE9FE;color:#6D28D9}
.cf81r{display:flex;align-items:center;gap:10px;width:100%;padding:8px 10px;border-radius:10px;background:var(--sf);margin-top:5px;text-align:left}
.cf81r .i{width:15px;height:15px;color:#15803D;flex:none}
.cf81k{flex:none;width:62px;font-size:.72rem;font-weight:800;color:var(--faint);text-transform:uppercase;letter-spacing:.03em}
.cf81v{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}
.cf81all{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-top:8px;padding:9px;border-radius:11px;background:#15803D;color:#fff;font-weight:800;font-size:.84rem}.cf81all .i{width:16px;height:16px}`;document.head.appendChild(st);})();
/* v7.1: formulário e cartões mais limpos: sem medidor de força, sem tamanhos/símbolos sugeridos e sem senha de administrador */
(function(){const st=document.createElement("style");st.textContent=`
#sheet .cfbar.big,#sheet .row:has(#csTx),#sheet .fld:has(#cfAd),.cf78f{display:none!important}
.cfbar,.cfbar+span.tiny{display:none!important}`;document.head.appendChild(st);})();
/* v7.1: "Tipos de conta" mais organizado: sem aviso de senhas fracas/repetidas e com 3 ou 4 colunas no computador */
(function(){const st=document.createElement("style");st.textContent=`
.cfsaude,.app:has(#cfQ) .chip.n{display:none!important}
.cflist,.cf45lista{display:grid;grid-template-columns:1fr;gap:10px}
@media (min-width:760px){.cflist,.cf45lista{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (min-width:1100px){.cflist,.cf45lista{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (min-width:1500px){.cflist,.cf45lista{grid-template-columns:repeat(4,minmax(0,1fr))}}
.cflist>*,.cf45lista>*{min-width:0}
.cf45grade{grid-template-columns:repeat(auto-fill,minmax(130px,1fr))}
@media (max-width:520px){.cf45grade{grid-template-columns:repeat(2,minmax(0,1fr))}}`;document.head.appendChild(st);})();
