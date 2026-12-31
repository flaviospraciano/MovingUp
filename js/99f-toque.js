"use strict";
/* 8.48 · todo toque ou clique vale: a tela não se redesenha no meio do toque e o clique perdido é refeito */
(()=>{let P=null,pend=false,solto=0;
  const ocupado=()=>!!P||Date.now()-solto<350;
  const _rr=rr;rr=function(){if(ocupado()){pend=true;return;}return _rr.apply(this,arguments);};
  /* redesenho adiado por causa do dedo ainda na tela; uma ação disparada pelo próprio toque passa direto */
  const _click=()=>{P=null;solto=0;};
  const chave=el=>el.dataset.a+"|"+JSON.stringify(el.dataset);
  const solta=()=>{P=null;solto=Date.now();setTimeout(()=>{if(pend&&!ocupado()){pend=false;_rr();}},380);};
  addEventListener("pointerdown",e=>{if(e.button>0||!e.isPrimary)return;const el=e.target.closest&&e.target.closest("[data-a]");
    P={el:el&&!el.closest("#nav")&&!el.disabled?el:null,x:e.clientX,y:e.clientY,t:Date.now(),clicou:false};},true);
  addEventListener("click",()=>{if(P)P.clicou=true;if(window.__ultimo)window.__ultimo.clicou=true;_click();},true);
  addEventListener("pointercancel",solta,true);
  addEventListener("pointerup",e=>{const p=P;if(!p||!e.isPrimary)return;window.__ultimo=p;P=null;
    setTimeout(()=>{window.__ultimo=null;
      if(!p.clicou&&p.el&&Date.now()-p.t<900&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<14&&!(window.__dragT&&Date.now()-window.__dragT<450)){
        const no=document.elementFromPoint(e.clientX,e.clientY),al=no&&no.closest("[data-a]");
        if(al&&chave(al)===chave(p.el))al.click();}
      if(pend&&!ocupado()){pend=false;_rr();}},90);},true);
  addEventListener("blur",solta);
  const s=document.createElement("style");s.textContent=".mu-press{transform:none!important}";document.head.appendChild(s);
})();
