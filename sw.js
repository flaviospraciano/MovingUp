// Service worker do Moving Up: funciona offline, atualiza em segundo plano e recebe os avisos (push).
// Os arquivos do app abrem na hora a partir do cache e são atualizados em segundo plano:
// uma mudança publicada no GitHub aparece na próxima vez que o app for aberto.
const CACHE="mu-8.48";
const LIBS="mu-libs"; /* bibliotecas grandes de fora (contador pela câmera, planilha): ficam entre versões */
const APP=["./","index.html","config.js","css/app.css","css/desktop.css","moving-up.webmanifest","mu-logo.svg","mu-icon-192.png","mu-icon-512.png","mu-maskable-512.png","mu-apple-touch.png",
  ...["01-base","02-modulos","03-nuvem","04-ferramentas","05-produtividade","06-kegel","07-curso","08-atabaque","09-violao","10-pro","11-gratidao",
      "12-icones","20-metas2027","21-contatos","22-feynman","24-carta","25-inicio","26-jarvis","27-voz","28-contas","29-foto","30-push","31-maratona","32-resistencia","33-meditacao","34-portugues","35-voz-entrada","36-leitores","37-chave","38-rapido","39-ao-vivo","40-foto-ia","41-conexoes","42-academia","43-jarvis-sessoes","44-tarefas","45-edital-docs","46-extras","47-conexoes","48-novidades","49-ajustes","50-jarvis","51-correcoes","52-ibge-tec","53-ibge-por","54-ibge","55-ibge-app","56-habitos-auto","57-ibge-plus","58-lembretes-hub","59-jarvis-pro","60-cerebro","61-camera","62-ia-42","63-busca-painel","64-rotina-tarefas","65-treino-42","66-kegel-42","67-dinheiro-42","68-prova-42","69-vida-42","70-ajustes-43","71-cobrancas","72-jarvis-v44","73-senhas-v45","74-rapido-estavel","75-fluidez","76-foco-v48","77-senhas-nuvem","78-senhas-pessoas","79-senhas-facil","80-senhas-pro","81-senhas-banco","82-bancario","83-bancario-pro","84-vinculos","85-jarvis-gratidao","85c-pacotes","86-openfinance","87-financas","88-financas-pro","89-agenda-pc","92-ritual-sync","91-comando","90-desktop","93-referencias","94-tarefas-pro","95-visual","96-quadro-notas","98-enxugar","99b-timer","99c-grade","99d-questoes","99e-anpd","99f-toque","99-iniciar"].map(f=>"js/"+f+".js")];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(APP)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==LIBS&&k!=="mu-share").map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});

/* abre do cache e atualiza em segundo plano */
function doCacheEAtualiza(e,chave){const rede=fetch(e.request,{cache:"no-cache",priority:"low"}).then(r=>{if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(chave||e.request,c));}return r;});
  e.waitUntil(rede.catch(()=>{}));return caches.match(chave||e.request,{ignoreSearch:true}).then(r=>r||rede);}
self.addEventListener("fetch",e=>{const req=e.request;const u=new URL(req.url);
  /* compartilhar com o Moving Up (fotos e arquivos de corrida): guarda e abre o app */
  if(req.method==="POST"&&u.origin===location.origin&&u.pathname.endsWith("/share-target")){e.respondWith((async()=>{try{const fd=await req.formData(),c=await caches.open("mu-share");let i=0;
      for(const f of fd.getAll("arquivos")){if(f&&typeof f!=="string")await c.put(new Request("./share/"+(i++)),new Response(f,{headers:{"content-type":f.type||"application/octet-stream","x-nome":encodeURIComponent(f.name||"arquivo")}}));}
      await c.put(new Request("./share/meta"),new Response(JSON.stringify({title:fd.get("title")||"",text:fd.get("text")||"",url:fd.get("url")||""}),{headers:{"content-type":"application/json"}}));}catch(x){}
    return Response.redirect(new URL("./index.html?compartilhado=1",self.registration.scope).href,303);})());return;}
  if(req.method!=="GET")return;
  if(req.mode==="navigate"){e.respondWith(doCacheEAtualiza(e,"index.html").catch(()=>caches.match("index.html")));return;}
  if(u.origin===location.origin){
    if(u.pathname.includes("/assets/")){ /* sons do violão: não mudam, cache permanente */
      e.respondWith(caches.match(req).then(r=>r||fetch(req).then(resp=>{if(resp.ok){const c=resp.clone();caches.open(CACHE).then(x=>x.put(req,c));}return resp;})));return;}
    e.respondWith(doCacheEAtualiza(e));return;}
  if(/(fonts\.googleapis|fonts\.gstatic|www\.gstatic|cdnjs\.cloudflare|cdn\.jsdelivr)\.(com|net)$/.test(u.hostname)||(u.hostname==="storage.googleapis.com"&&u.pathname.startsWith("/mediapipe-models/"))){
    const lib=/cdn\.jsdelivr|cdnjs\.cloudflare|storage\.googleapis/.test(u.hostname)?LIBS:CACHE;
    e.respondWith(caches.match(req).then(r=>r||fetch(req).then(resp=>{if(resp.ok){const c=resp.clone();caches.open(lib).then(x=>x.put(req,c));}return resp;})));}});

/* ---------- avisos com o app fechado ---------- */
self.addEventListener("push",e=>{let p={};try{p=e.data?e.data.json():{};}catch(x){p={data:{title:"Moving Up",body:e.data?e.data.text():""}};}
  const d=p.data||p,n=p.notification||{};
  e.waitUntil(self.registration.showNotification(d.title||n.title||"Moving Up",{body:d.body||n.body||"",icon:"mu-icon-192.png",badge:"mu-icon-192.png",
    tag:d.tag||undefined,renotify:!!d.tag,data:{url:d.url||"./"},vibrate:[120,60,120]}));});
self.addEventListener("notificationclick",e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||"./";
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{for(const c of l){if("focus" in c)return c.focus();}return self.clients.openWindow(url);}));});
