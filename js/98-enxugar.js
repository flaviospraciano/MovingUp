"use strict";
/* ======================================================================
   8.36 · um bloco só para o dia · módulos retirados
   Os dados salvos continuam no banco; só saem das telas.
   ====================================================================== */
(()=>{const fora=["fiz","livros","audio","feyn","renda","poup","hiit","grav","curso"];
  for(let i=MOD_GROUPS.length-1;i>=0;i--){const g=MOD_GROUPS[i];g[1]=g[1].filter(k=>!fora.includes(k));if(!g[1].length||g[0]==="Projetos pessoais")MOD_GROUPS.splice(i,1);}
  fora.forEach(k=>{if(MODS[k])delete MODS[k].v;}); /* também somem da busca */
  if(MODS.todo)MODS.todo.n="Meu dia: tarefas e feitos";
})();
/* a tela do módulo abre com o bloco único: a fazer + feito hoje */
TODO_VER=true;
const _todoV98=VIEWS.todo;VIEWS.todo=function(){return _todoV98.apply(this,arguments).replace("</header>",()=>"</header>"+secTodo());};
