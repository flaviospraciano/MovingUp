"use strict";
/* ======================================================================
   REFERÊNCIAS DE FOTOS · álbuns de inspiração (poses, luz, enquadramento…)
   Álbum: c:"ralb" {nome, ord, cols(1|2)}   Foto: c:"rfoto" {alb, img:{s,f,t}, ord, nota, w, h}
   As imagens vão para o mesmo armazenamento das outras fotos do app (só carregam quando você abre).
   ====================================================================== */
MODS.refs={n:"Referências de fotos",ic:"images",c1:"#BE123C",c2:"#FB7185",g:2,v:{v:"refs"}};
(function(){const g=(typeof MOD_GROUPS!=="undefined")&&MOD_GROUPS.find(x=>x[0]==="Trabalho e cultura");if(g&&!g[1].includes("refs"))g[1].push("refs");})();
Object.assign(ICONS,{
  "rf-1col":'<rect x="5" y="3" width="14" height="18" rx="2"/>',
  "rf-2col":'<rect x="3" y="3" width="8" height="18" rx="2"/><rect x="13" y="3" width="8" height="18" rx="2"/>',
  "rf-left":'<path d="m15 18-6-6 6-6"/>',"rf-right":'<path d="m9 18 6-6-6-6"/>',
  "rf-up":'<path d="M12 16V4"/><path d="m6 10 6-6 6 6"/><path d="M4 20h16"/>'});

const rfAlbs=()=>all("ralb").sort((a,b)=>(a.ord||0)-(b.ord||0)||String(a.nome).localeCompare(b.nome));
const rfFilhos=id=>rfAlbs().filter(a=>(a.pai||"")===(id||""));
const rfDesc=id=>{const out=[];const v=x=>rfFilhos(x).forEach(a=>{out.push(a);v(a.id);});v(id);return out;};
const rfCaminho=a=>{const n=[];let x=a,g=0;while(x&&g++<20){n.unshift(x.nome);x=x.pai?getD(x.pai):null;}return n.join(" › ");};
const rfFotos=id=>all("rfoto").filter(f=>f.alb===id).sort((a,b)=>(a.ord||0)-(b.ord||0));
let RF_UP=null; /* envio em andamento: {feito,total,alb} */

VIEWS.refs=()=>VIEW.a&&getD(VIEW.a)?rfAlbum(getD(VIEW.a)):rfLista();

function rfCard(a){const F=rfFotos(a.id),sub=rfFilhos(a.id).length;let capa=F[0];if(!capa){const d=rfDesc(a.id).find(x=>rfFotos(x.id).length);if(d)capa=rfFotos(d.id)[0];}
  return `<button class="rfac" data-a="rfAbrir" data-id="${a.id}" data-alb="${a.id}">
      <span class="rfcv">${capa?imgTag(capa.img,"t","",""):`<span class="rfvz">${ic(sub?"folder":"images")}</span>`}${sub?`<span class="rfsubb">${ic("folder")} ${sub}</span>`:""}</span>
      <span class="rfan"><b>${esc(a.nome)}</b><small>${F.length} ${F.length===1?"foto":"fotos"}${sub?` · ${sub} ${sub===1?"pasta":"pastas"}`:""}</small></span></button>`;}
function rfLista(){const A=rfFilhos("");let h=topbar("Referências de fotos","refs",`<button class="btn sm" data-a="rfNovoAlb" style="margin-left:auto">${ic("plus")} Novo álbum</button>`);
  if(!A.length)return `<div class="app">${h}${empty("refs","Seus álbuns de referência","Crie um álbum (ex.: Poses de casal, Luz natural, Detalhes da cerimônia) e jogue as fotos lá dentro.",`<button class="btn" data-a="rfNovoAlb">${ic("plus")} Criar o primeiro álbum</button>`)}</div>`;
  h+=`<div class="rfal">${A.map(rfCard).join("")}</div>
    <p class="rfdica">Dica: arraste fotos do computador para cima de um álbum para guardar nele.</p>`;
  return `<div class="app rfapp">${h}</div>`;}

function rfAlbum(a){const F=rfFotos(a.id),cols=a.cols===1?1:2,S=rfFilhos(a.id);
  let h=topbar(a.nome,"refs",`<div class="rftb">
    <div class="rfseg" role="group" aria-label="Fotos por fileira"><button class="${cols===1?"on":""}" data-a="rfCols" data-v="1" aria-pressed="${cols===1}" title="1 foto por fileira (ampliada)">${ic("rf-1col")}</button><button class="${cols===2?"on":""}" data-a="rfCols" data-v="2" aria-pressed="${cols===2}" title="2 fotos por fileira">${ic("rf-2col")}</button></div>
    <button class="btn ghost sm" data-a="rfNovoAlb" data-pai="${a.id}" title="Criar uma pasta dentro desta">${ic("folder-plus")} Subpasta</button>
    <button class="ib" data-a="rfAlbMenu" data-id="${a.id}" aria-label="Renomear ou apagar álbum" title="Renomear ou apagar">${ic("pencil")}</button>
    <button class="btn sm" data-a="rfAdd" data-id="${a.id}">${ic("image-plus")} Adicionar fotos</button></div>`);
  if(a.pai)h+=`<div class="rfbc">${rfCaminho(a).split(" › ").slice(0,-1).map(esc).join(" › ")} ›</div>`;
  if(S.length)h+=`<div class="rfal rfsub">${S.map(rfCard).join("")}</div>`;
  if(RF_UP&&RF_UP.alb===a.id)h+=`<div class="rfprog" role="status">${ic("rf-up")} Enviando ${RF_UP.feito} de ${RF_UP.total}…<span><i style="width:${Math.round(RF_UP.feito/RF_UP.total*100)}%"></i></span></div>`;
  if(!F.length&&S.length)h+=`<button class="rfdrop rfdrop2" data-a="rfAdd" data-id="${a.id}" data-alb="${a.id}">${ic("image-plus")}<span>Adicionar fotos soltas nesta pasta</span></button>`;
  else if(!F.length)h+=`<button class="rfdrop" data-a="rfAdd" data-id="${a.id}" data-alb="${a.id}">${ic("image-plus")}<b>Adicione fotos a este álbum</b><span>Clique para escolher, arraste do computador ou cole (Ctrl+V)</span></button>`;
  else h+=`<div class="rfg c${cols}" data-alb="${a.id}">${F.map((f,i)=>`<div class="rfi" draggable="true" data-fid="${f.id}" style="aspect-ratio:${f.w&&f.h?(f.w/f.h).toFixed(3):"4/5"}">
      <button class="rfo" data-a="rfVer" data-id="${f.id}" aria-label="Abrir foto ${i+1}${f.nota?": "+esc(f.nota):""}">${imgTag(f.img,"t","",f.nota||"")}</button>
      ${f.nota?`<span class="rfnt">${esc(f.nota)}</span>`:""}</div>`).join("")}</div>
    <p class="rfdica">Arraste uma foto para mudar de lugar. Clique nela para ampliar, escrever uma nota ou mudar de álbum.</p>`;
  return `<div class="app rfapp" data-alb="${a.id}">${h}</div>`;}

/* ---------- álbuns ---------- */
ACT.rfAbrir=el=>go({v:"refs",a:el.dataset.id});
ACT.rfNovoAlb=el=>{const pai=(el&&el.dataset&&el.dataset.pai)||"";rfNomeSheet(pai?"Nova subpasta em "+(getD(pai)||{}).nome:"Novo álbum","",n=>{const A=rfAlbs();const a=save({id:"ralb"+nid(),c:"ralb",nome:n,pai,ord:(A.length?Math.max(...A.map(x=>x.ord||0)):0)+1,cols:2});go({v:"refs",a:a.id});});};
function rfNomeSheet(tit,val,fn){sheet(`<h2>${esc(tit)}</h2><input id="rfNome" class="in" value="${esc(val)}" placeholder="Ex.: Poses de casal" maxlength="60" autofocus style="width:100%">
  <div class="btns"><button class="btn full" id="rfOk">Salvar</button><button class="btn ghost full" data-a="close">Cancelar</button></div>`,s=>{const i=s.querySelector("#rfNome");const ok=()=>{const n=i.value.trim();if(!n){i.focus();return;}closeSheet();fn(n);};
  s.querySelector("#rfOk").onclick=ok;i.onkeydown=e=>{if(e.key==="Enter")ok();};setTimeout(()=>{i.focus();i.select();},50);});}
ACT.rfAlbMenu=el=>{const a=getD(el.dataset.id);if(!a)return;const D=rfDesc(a.id),n=rfFotos(a.id).length+D.reduce((t,x)=>t+rfFotos(x.id).length,0);const proib=new Set([a.id,...D.map(x=>x.id)]);
  sheet(`<h2>${esc(a.nome)}</h2><div class="btns"><button class="btn full" data-a="rfRen" data-id="${a.id}">${ic("pencil")} Renomear</button>
    <label class="rfvl" style="width:100%"><span>Fica dentro de</span><select id="rfPaiSel" class="in" style="flex:1"><option value="">(nenhuma pasta — fica no início)</option>${rfAlbs().filter(x=>!proib.has(x.id)).map(x=>`<option value="${x.id}" ${x.id===a.pai?"selected":""}>${esc(rfCaminho(x))}</option>`).join("")}</select></label>
    <button class="btn danger full" data-a="rfDelAlb" data-id="${a.id}">${ic("trash-2")} Apagar ${D.length?"a pasta, as subpastas":"álbum"}${n?` e as ${n} fotos`:""}</button><button class="btn ghost full" data-a="close">Fechar</button></div>`,s=>{s.querySelector("#rfPaiSel").onchange=e=>{const g=getD(a.id);save({...g,pai:e.target.value});closeSheet();rr();toast("check","Pasta movida");};});};
ACT.rfRen=el=>{const a=getD(el.dataset.id);if(!a)return;rfNomeSheet("Renomear álbum",a.nome,n=>{save({...a,nome:n});rr();});};
ACT.rfDelAlb=el=>{const a=getD(el.dataset.id);if(!a)return;const D=rfDesc(a.id);const F=[a,...D].flatMap(x=>rfFotos(x.id));
  confirmSheet("Apagar este álbum?",F.length?`As ${F.length} fotos dele também serão apagadas. Não dá para desfazer.`:"Ele está vazio.","Apagar",()=>{F.forEach(f=>removeDoc(f.id));D.forEach(x=>removeDoc(x.id));removeDoc(a.id);closeSheet();VIEW=a.pai&&getD(a.pai)?{v:"refs",a:a.pai}:{v:"refs"};STACK=[];render();toast("trash-2","Álbum apagado");});};
ACT.rfCols=el=>{const a=getD(VIEW.a);if(!a)return;save({...a,cols:+el.dataset.v});rr();};

/* ---------- envio de fotos (botão, arrastar do computador, colar) ---------- */
/* prepara a foto: versão grande (até 1600px, ~450 KB) e miniatura (900px) mantendo o formato */
async function rfPrep(file){const im=await loadBitmap(file);const W=im.width,H=im.height;
  const tam=async(mx,q,lim)=>{let blob=null;for(let i=0;i<5;i++){const s=Math.min(1,mx/Math.max(W,H)),c=document.createElement("canvas");c.width=Math.round(W*s);c.height=Math.round(H*s);
    c.getContext("2d").drawImage(im,0,0,c.width,c.height);blob=await toBlob(c,q);if(!lim||blob.size<lim)break;mx=Math.round(mx*.85);q=Math.max(.6,q-.06);}return blob;};
  const full=await tam(1600,.82,450000),thumb=await tam(900,.78,200000);try{if(im.close)im.close();}catch(e){}return{full,thumb,w:W,h:H};}
/* guarda sem ficar esperando a confirmação do servidor: a foto já aparece e o envio termina sozinho em segundo plano */
async function rfGuarda(full,thumb){if(DB.be.imgs!==FireImgs){return DB.be.imgs.put(full,thumb);}
  const id="F"+nid();const[a,b]=await Promise.all([blobToDataURL(full),blobToDataURL(thumb)]);FURL.set(id+"f",a);FURL.set(id+"t",b);offPut(id+"f",full);offPut(id+"t",thumb);
  FireImgs.col().doc(id+"f").set({b:a}).catch(e=>{console.error("foto (grande) não enviada",e);RF_FALHAS++;});FireImgs.col().doc(id+"t").set({b:b}).catch(e=>{console.error("foto (miniatura) não enviada",e);RF_FALHAS++;});
  return{s:"f",f:id+"f",t:id+"t"};}
let RF_FALHAS=0;
const rfTempo=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error("demorou demais")),ms))]);
async function rfEnviar(albId,files){files=[...files].filter(f=>/^image\//.test(f.type)||/\.(jpe?g|png|webp|gif|heic|heif)$/i.test(f.name));
  if(!files.length){toast("image","Nenhuma imagem","Escolha arquivos de foto (JPG, PNG ou WEBP).");return;}
  if(RF_UP){toast("rf-up","Espere o envio atual terminar");return;}
  RF_UP={feito:0,total:files.length,alb:albId};rr();let ord=Math.max(0,...rfFotos(albId).map(f=>f.ord||0));const ruins=[];let prox=0;
  const um=async()=>{while(prox<files.length){const i=prox++;const f=files[i];
      try{const p=await rfTempo(rfPrep(f),60000);const ref=await rfTempo(rfGuarda(p.full,p.thumb),60000);save({id:"rfoto"+nid(),c:"rfoto",alb:albId,img:ref,ord:ord+i+1,nota:"",w:p.w,h:p.h});}
      catch(e){console.error(f.name,e);ruins.push(f.name);}
      RF_UP.feito++;if(VIEW.v==="refs")rr();}};
  await Promise.all([um(),um(),um()]);rfReordena(rfFotos(albId));
  RF_UP=null;if(VIEW.v==="refs")rr();const ok=files.length-ruins.length;
  toast(ruins.length?"triangle-alert":"check",`${ok} ${ok===1?"foto guardada":"fotos guardadas"}`,ruins.length?`${ruins.length} não ${ruins.length===1?"abriu":"abriram"} (ex.: ${ruins[0]}). Fotos HEIC do iPhone precisam ser convertidas para JPG.`:"");}
ACT.rfAdd=async el=>{const id=el.dataset.id;const fs=await pickFiles(true);if(fs.length)rfEnviar(id,fs);};
const rfAlbAlvo=t=>{const e=t&&t.closest&&t.closest("[data-alb]");return e?e.dataset.alb:null;};
document.addEventListener("dragover",e=>{if(VIEW.v!=="refs")return;const dt=e.dataTransfer;if(!dt)return;
  if([...dt.types].includes("Files")){const alb=rfAlbAlvo(e.target);if(alb){e.preventDefault();dt.dropEffect="copy";document.querySelectorAll(".rfhot").forEach(x=>x.classList.remove("rfhot"));(e.target.closest(".rfac,.rfapp")||{classList:{add(){}}}).classList.add("rfhot");}}});
document.addEventListener("dragleave",e=>{if(e.target&&e.target.classList&&e.target.classList.contains("rfhot"))e.target.classList.remove("rfhot");});
document.addEventListener("drop",e=>{if(VIEW.v!=="refs")return;const dt=e.dataTransfer;if(!dt||![...dt.types].includes("Files"))return;const alb=rfAlbAlvo(e.target);document.querySelectorAll(".rfhot").forEach(x=>x.classList.remove("rfhot"));
  if(!alb)return;e.preventDefault();rfEnviar(alb,dt.files);});
document.addEventListener("paste",e=>{if(VIEW.v!=="refs"||!VIEW.a||!getD(VIEW.a))return;if(/input|textarea/i.test((e.target&&e.target.tagName)||""))return;
  const fs=[...(e.clipboardData&&e.clipboardData.files||[])];if(fs.length){e.preventDefault();rfEnviar(VIEW.a,fs);}});

/* ---------- mudar a ordem arrastando (computador) ---------- */
let RF_DRAG=null;
document.addEventListener("dragstart",e=>{const t=e.target.closest&&e.target.closest(".rfi");if(!t)return;RF_DRAG=t.dataset.fid;t.classList.add("rfdrag");e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",RF_DRAG);}catch(_){}});
document.addEventListener("dragend",()=>{RF_DRAG=null;document.querySelectorAll(".rfdrag,.rfov").forEach(x=>x.classList.remove("rfdrag","rfov"));});
document.addEventListener("dragover",e=>{if(!RF_DRAG)return;const t=e.target.closest&&e.target.closest(".rfi");if(!t)return;e.preventDefault();document.querySelectorAll(".rfov").forEach(x=>x!==t&&x.classList.remove("rfov"));if(t.dataset.fid!==RF_DRAG)t.classList.add("rfov");});
document.addEventListener("drop",e=>{if(!RF_DRAG)return;const t=e.target.closest&&e.target.closest(".rfi");e.preventDefault();const de=RF_DRAG;RF_DRAG=null;if(!t||t.dataset.fid===de){rr();return;}
  const f=getD(de);if(!f)return;const L=rfFotos(f.alb).filter(x=>x.id!==de);const i=L.findIndex(x=>x.id===t.dataset.fid);const r=t.getBoundingClientRect();
  const depois=(e.clientX-r.left)>r.width/2;L.splice(i+(depois?1:0),0,f);rfReordena(L);rr();});
function rfReordena(L){L.forEach((x,i)=>{if(x.ord!==i+1)save({...x,ord:i+1});});}

/* ---------- ver foto: ampliar, nota, mover de lugar e de álbum, apagar ---------- */
ACT.rfVer=el=>rfVer(el.dataset.id);
function rfVer(id){const f=getD(id);if(!f)return;const L=rfFotos(f.alb),i=L.findIndex(x=>x.id===id),A=rfAlbs();
  sheet(`<div class="rfv"><div class="rfvi"><img id="rfBig" alt="${esc(f.nota||"Foto de referência")}">${i>0?`<button class="rfnav l" data-a="rfVaPara" data-id="${L[i-1].id}" aria-label="Foto anterior">${ic("rf-left")}</button>`:""}${i<L.length-1?`<button class="rfnav r" data-a="rfVaPara" data-id="${L[i+1].id}" aria-label="Próxima foto">${ic("rf-right")}</button>`:""}<span class="rfcnt">${i+1} / ${L.length}</span></div>
    <input id="rfNota" class="in" placeholder="Nota (ex.: luz de janela, lente 85mm)" value="${esc(f.nota||"")}" maxlength="140">
    <div class="rfva"><div class="rfvl"><span>Posição</span><button class="btn ghost sm" data-a="rfMove" data-id="${id}" data-v="-1" ${i===0?"disabled":""}>${ic("rf-left")} Antes</button><button class="btn ghost sm" data-a="rfMove" data-id="${id}" data-v="1" ${i===L.length-1?"disabled":""}>Depois ${ic("rf-right")}</button></div>
      <label class="rfvl"><span>Álbum</span><select id="rfAlbSel" class="in">${A.map(a=>`<option value="${a.id}" ${a.id===f.alb?"selected":""}>${esc(rfCaminho(a))}</option>`).join("")}</select></label></div>
    <div class="btns"><button class="btn full" data-a="rfFecha" data-id="${id}">Pronto</button><button class="btn danger ghost full" data-a="rfDel" data-id="${id}">${ic("trash-2")} Apagar foto</button></div></div>`,
  async s=>{const u=await imgURL(f.img,"f");const b=s.querySelector("#rfBig");if(b&&u)b.src=u;
    const n=s.querySelector("#rfNota");n.onchange=()=>{const g=getD(id);if(g)save({...g,nota:n.value.trim()});};
    s.querySelector("#rfAlbSel").onchange=e=>{const g=getD(id);if(!g)return;const novo=e.target.value;const ord=Math.max(0,...rfFotos(novo).map(x=>x.ord||0))+1;save({...g,alb:novo,ord});rfReordena(rfFotos(g.alb));
      toast("check","Foto movida para "+(getD(novo)||{}).nome);closeSheet();rr();};});}
function rfSalvaNota(){const n=document.getElementById("rfNota");const sel=document.querySelector("#sheet [data-a=rfFecha]");if(n&&sel){const g=getD(sel.dataset.id);if(g&&(g.nota||"")!==n.value.trim())save({...g,nota:n.value.trim()});}}
ACT.rfVaPara=el=>{rfSalvaNota();rfVer(el.dataset.id);};
ACT.rfFecha=()=>{rfSalvaNota();closeSheet();rr();};
ACT.rfMove=el=>{rfSalvaNota();const f=getD(el.dataset.id);if(!f)return;const L=rfFotos(f.alb);const i=L.findIndex(x=>x.id===f.id),j=i+(+el.dataset.v);if(j<0||j>=L.length)return;
  [L[i],L[j]]=[L[j],L[i]];rfReordena(L);rr();rfVer(f.id);};
ACT.rfDel=el=>{const f=getD(el.dataset.id);if(!f)return;confirmSheet("Apagar esta foto?","Não dá para desfazer.","Apagar",()=>{const alb=f.alb;removeDoc(f.id);rfReordena(rfFotos(alb));closeSheet();rr();toast("trash-2","Foto apagada");});};

(function(){if(document.getElementById("rfcss"))return;const st=document.createElement("style");st.id="rfcss";st.textContent=`
.rfapp .top{flex-wrap:wrap}.rftb{margin-left:auto;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.rfseg{display:inline-flex;border:1px solid var(--line,rgba(255,255,255,.12));border-radius:10px;overflow:hidden}
.rfseg button{width:40px;height:36px;display:grid;place-items:center;background:transparent;border:0;color:var(--soft,#B4BACB);cursor:pointer}
.rfseg button.on{background:var(--brand,#7CFFB2);color:#0B0D12}.rfseg button:focus-visible{outline:2px solid var(--brand,#7CFFB2);outline-offset:-2px}
.rfal{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px;margin-top:8px}
.rfac{display:flex;flex-direction:column;gap:0;padding:0;border-radius:16px;overflow:hidden;border:1px solid var(--line,rgba(255,255,255,.1));background:var(--sf2,rgba(255,255,255,.04));color:inherit;text-align:left;cursor:pointer;transition:transform .15s,border-color .15s}
.rfac:hover,.rfac:focus-visible{transform:translateY(-2px);border-color:var(--brand,#7CFFB2);outline:none}
.rfcv{position:relative;display:block;aspect-ratio:4/3;background:rgba(255,255,255,.04);overflow:hidden}.rfcv>img{width:100%;height:100%;object-fit:cover;display:block}
.rfcv2{position:absolute;right:8px;bottom:8px;width:34%;aspect-ratio:1;border-radius:10px;overflow:hidden;border:2px solid rgba(0,0,0,.5);box-shadow:0 4px 14px rgba(0,0,0,.4)}.rfcv2 img{width:100%;height:100%;object-fit:cover}
.rfvz{position:absolute;inset:0;display:grid;place-items:center;color:var(--faint,#8189A3)}.rfvz .i{width:36px;height:36px}
.rfan{display:flex;flex-direction:column;padding:12px 14px}.rfan b{font-size:1rem}.rfan small{color:var(--faint,#8189A3)}
.rfsubb{position:absolute;left:8px;top:8px;display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:99px;background:rgba(0,0,0,.6);color:#fff;font-size:.75rem;font-weight:700}.rfsubb .i{width:13px;height:13px}
.rfsub{margin-bottom:6px}.rfsub .rfcv{aspect-ratio:16/9}.rfbc{color:var(--faint,#8189A3);font-size:.85rem;margin:2px 2px 6px}
.rfdrop.rfdrop2{padding:16px;flex-direction:row;justify-content:center}.rfdrop.rfdrop2 .i{width:24px;height:24px}
.rfhot{outline:3px dashed var(--brand,#7CFFB2)!important;outline-offset:3px}
.rfdica{color:var(--faint,#8189A3);font-size:.82rem;margin:14px 2px}
.rfdrop{width:100%;margin-top:10px;padding:48px 16px;border:2px dashed var(--line,rgba(255,255,255,.18));border-radius:18px;background:transparent;color:var(--soft,#B4BACB);display:flex;flex-direction:column;align-items:center;gap:8px;cursor:pointer}
.rfdrop .i{width:40px;height:40px}.rfdrop b{color:var(--ink,#E8EAF2);font-size:1.05rem}.rfdrop:hover{border-color:var(--brand,#7CFFB2)}
.rfg{display:grid;gap:10px;margin-top:10px;align-items:start}.rfg.c2{grid-template-columns:1fr 1fr}.rfg.c1{grid-template-columns:1fr;max-width:900px;margin-left:auto;margin-right:auto}
.rfi{position:relative;border-radius:14px;overflow:hidden;background:rgba(255,255,255,.04);cursor:grab;transition:transform .12s,opacity .12s}
.rfi .rfo{display:block;width:100%;height:100%;padding:0;border:0;background:none;cursor:zoom-in}.rfi img{width:100%;height:100%;object-fit:cover;display:block}
.rfi.rfdrag{opacity:.35}.rfi.rfov{outline:3px solid var(--brand,#7CFFB2);outline-offset:2px;transform:scale(.98)}
.rfnt{position:absolute;left:0;right:0;bottom:0;padding:18px 10px 8px;background:linear-gradient(transparent,rgba(0,0,0,.75));color:#fff;font-size:.82rem;pointer-events:none}
.rfprog{display:flex;align-items:center;gap:10px;margin-top:10px;padding:10px 14px;border-radius:12px;background:rgba(124,255,178,.08);color:var(--ink,#E8EAF2);font-weight:600}
.rfprog span{flex:1;height:6px;border-radius:9px;background:rgba(255,255,255,.1);overflow:hidden}.rfprog i{display:block;height:100%;background:var(--brand,#7CFFB2);transition:width .3s}
.rfv{display:flex;flex-direction:column;gap:12px}.rfvi{position:relative;border-radius:14px;overflow:hidden;background:#000;display:grid;place-items:center;min-height:200px}
.rfvi img{max-width:100%;max-height:min(56vh,640px);object-fit:contain;display:block}
.rfnav{position:absolute;top:50%;transform:translateY(-50%);width:42px;height:42px;border-radius:50%;border:0;background:rgba(0,0,0,.55);color:#fff;display:grid;place-items:center;cursor:pointer}.rfnav.l{left:10px}.rfnav.r{right:10px}
.rfcnt{position:absolute;top:10px;right:10px;padding:3px 9px;border-radius:99px;background:rgba(0,0,0,.55);color:#fff;font-size:.78rem}
.rfva{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between}.rfvl{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.rfvl>span{color:var(--faint,#8189A3);font-size:.82rem}
.rfvl select{min-width:180px}
@media (max-width:560px){.rfal{grid-template-columns:1fr 1fr;gap:10px}.rfg{gap:6px}.rftb .btn{padding:8px 10px}}`;document.head.appendChild(st);})();

/* garante que as Tarefas novas carreguem mesmo se o index.html antigo ainda estiver no ar */
["94-tarefas-pro","95-visual","96-quadro-notas"].forEach(n=>{if([...document.scripts].some(s=>s.src.includes(n)))return;const s=document.createElement("script");s.src="js/"+n+".js?v=8.25";s.onload=()=>{try{rr();}catch(e){}};document.head.appendChild(s);});
