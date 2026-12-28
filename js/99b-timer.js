"use strict";
/* 8.37 · Temporizador em tela cheia (grupo Estudos) */
MODS.timer={n:"Temporizador",ic:"alarm-clock",c1:"#2563EB",c2:"#2563EB",g:1,v:{v:"timer"}};
(()=>{const g=MOD_GROUPS.find(x=>x[0]==="Estudos e crescimento");if(g&&!g[1].includes("timer"))g[1].push("timer");
const css=document.createElement("style");css.textContent=`
#tmr{position:fixed;inset:0;z-index:9999;background:radial-gradient(circle at 50% 40%,#1a1b52,#05071a 75%);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3vh;padding:56px 12px 16px;overflow:auto}
#tmr button{color:#fff;background:none;border:0;cursor:pointer;font:inherit}
#tmr .x{position:absolute;top:14px;right:18px;font-size:30px;opacity:.7}
#tmr .l{position:absolute;top:22px;left:22px;font-weight:800;opacity:.7}
#tmr .w{display:flex;gap:2vw}#tmr .c{display:flex;flex-direction:column;align-items:center}
#tmr .c button{font-size:34px;opacity:.5;padding:2px 24px}
#tmr input{width:min(28vw,250px,30vh);font-size:min(15vw,150px,18vh);font-weight:800;text-align:center;color:#fff;background:#ffffff0d;border:0;border-radius:24px;padding:0}
#tmr small{opacity:.6}
#tmr .b{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
#tmr .b button{border:1px solid #ffffff30;border-radius:16px;padding:14px 26px;font-weight:700}
#tmr button.y{background:#ffc93c;color:#111;border-color:#ffc93c}
#tmr .r{position:relative;width:min(92vw,66vh);aspect-ratio:1;flex:none}
#tmr svg{width:100%;transform:rotate(-90deg)}
#tmr .m{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
#tmr .t{font-weight:800;font-variant-numeric:tabular-nums;font-size:min(22vw,16vh)}
#tmr .t.h{font-size:min(16vw,12vh)}`;document.head.appendChild(css);})();
(()=>{
const KEY="mu_timer",C=2*Math.PI*300,p2=n=>String(n).padStart(2,"0");
let T=lsGet(KEY,null),last=lsGet("mu_timer_ult",1500),tick=null,wl=null,ac=null,open=false;
const keep=()=>lsSet(KEY,T);
const left=()=>T.paused!=null?T.paused:Math.max(0,T.end-Date.now());
const fmt=ms=>{const s=Math.ceil(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return (h?h+":":"")+p2(m)+":"+p2(s%60);};
async function lock(on){try{if(on&&!wl&&navigator.wakeLock){wl=await navigator.wakeLock.request("screen");wl.addEventListener("release",()=>{wl=null;});}else if(!on&&wl){await wl.release();wl=null;}}catch(e){}}
function audio(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();}catch(e){}}
function beep(){if(!ac)return;for(let i=0;i<9;i++){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.35+Math.floor(i/3)*.4;o.frequency.value=880;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.4,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.start(t);o.stop(t+.3);}}
const box=()=>{let b=document.getElementById("tmr");if(!b){b=document.createElement("div");b.id="tmr";document.body.appendChild(b);b.addEventListener("click",onClick);}return b;};
const val=()=>{const v=[...box().querySelectorAll("input")].map(i=>Math.max(0,parseInt(i.value,10)||0));return Math.min(359999,v[0]*3600+v[1]*60+v[2]);};
function setup(sec){const v=[Math.floor(sec/3600),Math.floor(sec%3600/60),sec%60];
  box().innerHTML=`<div class="l">Temporizador</div><button class="x" data-t="x" aria-label="Fechar">✕</button><h2>Quanto tempo?</h2><div class="w">${["horas","minutos","segundos"].map((n,i)=>`<div class="c"><button data-t="inc" data-i="${i}" data-d="1" aria-label="Mais ${n}">＋</button><input inputmode="numeric" maxlength="2" value="${p2(v[i])}" aria-label="${n}"><button data-t="inc" data-i="${i}" data-d="-1" aria-label="Menos ${n}">－</button><small>${n}</small></div>`).join("")}</div>
  <div class="b">${[5,10,15,25,50].map(m=>`<button data-t="pre" data-m="${m}" class="${sec===m*60?"y":""}">${m} min</button>`).join("")}</div><div class="b"><button class="y" data-t="go" style="padding:18px 90px">▶ Iniciar</button></div>`;
  box().querySelectorAll("input").forEach(i=>{i.onfocus=()=>i.select();i.onchange=()=>{i.value=p2(Math.max(0,parseInt(i.value,10)||0));box().querySelectorAll("[data-t=pre]").forEach(b=>b.classList.toggle("y",val()===b.dataset.m*60));};});}
function run(){box().innerHTML=`<div class="l">Temporizador</div><button class="x" data-t="x" aria-label="Fechar">✕</button><div class="r"><svg viewBox="0 0 640 640"><circle cx="320" cy="320" r="300" fill="none" stroke="#ffffff14" stroke-width="20"/><circle id="tmA" cx="320" cy="320" r="300" fill="none" stroke="#ffc93c" stroke-width="20" stroke-linecap="round"/></svg><div class="m"><div class="t" id="tmT"></div><small id="tmS"></small></div></div><div class="b"><button data-t="zero">↺ Zerar</button><button class="y" data-t="pause" id="tmP"></button><button data-t="more">+1 min</button></div>`;paint();}
function paint(){if(!T||!open)return;const l=left(),t=document.getElementById("tmT");if(!t)return;
  t.textContent=fmt(l);t.classList.toggle("h",l>=3600000);
  const a=document.getElementById("tmA");a.style.strokeDasharray=`${C*Math.min(1,l/T.total)} ${C}`;a.style.opacity=l?1:0;
  const e=new Date(T.end);
  document.getElementById("tmS").textContent=l?`de ${fmt(T.total)} · ${T.paused!=null?"pausado":"termina às "+p2(e.getHours())+":"+p2(e.getMinutes())}`:"Tempo esgotado!";
  document.getElementById("tmP").textContent=!l?"↻ Repetir":T.paused!=null?"▶ Continuar":"❚❚ Pausar";}
function loop(){clearInterval(tick);tick=setInterval(()=>{if(!T)return clearInterval(tick);paint();
  if(T.paused==null&&!left()&&!T.done){T.done=true;keep();clearInterval(tick);lock(false);beep();if(navigator.vibrate)navigator.vibrate([400,200,400,200,400]);if(!open)show();else paint();toast("alarm-clock","Tempo esgotado!",fmt(T.total));}},250);}
function start(ms){T={total:ms,end:Date.now()+ms,paused:null,done:false};keep();audio();lock(true);run();loop();}
function show(){open=true;box();if(T){run();if(T.paused==null&&!T.done){lock(true);loop();}}else setup(last);}
function hide(){open=false;const b=document.getElementById("tmr");if(b)b.remove();if(!T||T.paused!=null||T.done)lock(false);}
function onClick(e){const b=e.target.closest("[data-t]");if(!b)return;e.stopPropagation();const k=b.dataset.t;
  if(k==="x"){if(T&&T.done){T=null;keep();}hide();if(VIEW.v==="timer")back();return;}
  if(k==="pre")return setup(b.dataset.m*60);
  if(k==="inc"){const step=[3600,60,1][b.dataset.i];return setup(Math.max(0,Math.min(359999,val()+step*b.dataset.d)));}
  if(k==="go"){const s=val();if(!s)return toast("triangle-alert","Escolha um tempo","");last=s;lsSet("mu_timer_ult",s);return start(s*1000);}
  if(k==="zero"){T=null;keep();clearInterval(tick);lock(false);return setup(last);}
  if(k==="more"){audio();if(T.done)return start(60000);T.total+=60000;if(T.paused!=null)T.paused+=60000;else T.end+=60000;keep();return paint();}
  if(k==="pause"){audio();if(T.done)return start(T.total);if(T.paused!=null){T.end=Date.now()+T.paused;T.paused=null;lock(true);loop();}else{T.paused=left();clearInterval(tick);lock(false);}keep();paint();}}
VIEWS.timer=()=>{setTimeout(show,0);return `<div class="app">${topbar("Temporizador","timer")}<div class="empty"><button class="btn" data-a="tmrAbrir">Abrir temporizador</button></div></div>`;};
ACT.tmrAbrir=show;
ACT.tmrEstudar=()=>{open=true;box();if(T&&!T.done){show();}else{guard();start(1500000);}};
addEventListener("popstate",hide);
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&T&&T.paused==null&&!T.done){lock(true);paint();}});
if(T&&!T.done&&T.paused==null){if(left())loop();else{T=null;keep();}}
})();
