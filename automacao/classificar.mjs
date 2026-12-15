/* Moving Up · regras do Open Finance, usadas pelo robô.
   O banco é a única fonte: cada transação vira no máximo um gasto (id fixo exp_bk_<id>), nunca dois.
   Movimentos internos (entre suas contas, caixinhas, reservas, fatura, investimentos) não são gasto nem entrada. */
export const norm=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/\s+/g," ").trim();
const INTERNO=/dinheiro (reservado|retirado|guardado)|reserva por gasto|rendimento|cofrinho|caixinha|porquinho|resgate|aplicacao|tesouro direto|\bcdb\b|\brdb\b|poupanca|investimento|pagamento (de )?fatura|pgto fatura|pagamento recebido|estorno de pagamento/;
/* transferência para você mesmo: nome completo (não basta o sobrenome) */
export function proprio(desc,nomes){const d=norm(desc);return nomes.some(n=>n&&d.includes(n));}
export function nomesDe(cfgNome){const base=["flavio santos praciano","flavio s praciano","flavio s. praciano"];const n=norm(cfgNome);if(n&&n.split(" ").length>=3)base.push(n);return base;}
export function classificaUma(b,nomes){
  if(b.userInt!==undefined)return !!b.userInt;      /* você decidiu na mão: vale a sua decisão */
  const d=norm(b.desc);const cp=norm(b.catPluggy);
  if(INTERNO.test(d))return true;
  if(b.mesmoCpf)return true;                        /* quem pagou e quem recebeu têm o mesmo CPF: é você com você */
  if(/saldo em atraso|saldo anterior|saldo da fatura anterior/.test(d))return true; /* saldo jogado para a fatura seguinte: as compras já contaram */
  /* a própria Pluggy sabe: transferência para você mesmo, investimento, pagamento de fatura, rendimento */
  if(/same person transfer|^investments?$|credit card payment|proceeds interests|interests and dividends/.test(cp))return true;
  if(b.tipo==="entrada"&&/loans/.test(cp))return true;
  if(/pix|transfer|ted|doc/.test(d)&&proprio(d,nomes))return true;
  if(b.cartao&&b.tipo==="entrada")return true;
  if(b.tipo==="entrada"&&/emprestimo|credito pessoal|antecipacao/.test(d))return true; /* dinheiro emprestado não é renda */       /* crédito no cartão = pagamento da fatura ou estorno */
  return false;}
/* nome de quem mandou/recebeu, quando a descrição traz (Pix/transferência) */
export function nomeNaDesc(desc){const d=norm(desc).replace(/\|/g," ");const m=d.match(/(?:pix (?:recebido|enviado)|transferencia (?:recebida|enviada(?: pelo pix)?)|ted (?:recebida|enviada)|pagamento com pix)\s+(.+)$/);const n=m?m[1].trim():"";return /^(pelo )?pix$/.test(n)?"":n;}
/* par: saiu de uma conta e entrou na outra, mesmo valor, até 2 dias → é o mesmo dinheiro.
   Só vale quando nenhum dos lados tem nome de outra pessoa (Pix da sua mãe nunca vira "interno"). */
export function marcaPares(L,nomes=[]){const terceiro=b=>{const n=nomeNaDesc(b.desc);return !!n&&!nomes.some(x=>n.includes(x));};
  const livres=L.filter(b=>!b.interno&&b.userInt===undefined&&!terceiro(b));
  for(const s of livres.filter(b=>b.tipo==="saida")){const e=livres.find(x=>x.tipo==="entrada"&&!x._par&&x.conta!==s.conta&&Math.abs(x.v-s.v)<0.005&&Math.abs(Date.parse(x.d)-Date.parse(s.d))<=2*864e5);
    if(e&&!s._par){s.interno=true;e.interno=true;s._par=e._par=1;s.par=e.id;e.par=s.id;}}
  /* dinheiro que só passou pela conta: "Crédito em conta" sem nome e, em até 2 dias, Pix sem nome de valor quase igual (±1%) na mesma conta */
  const sem=b=>!nomeNaDesc(b.desc);const L2=L.filter(b=>!b.interno&&b.userInt===undefined&&sem(b));
  for(const e of L2.filter(b=>b.tipo==="entrada"&&/cr[eé]dito em conta/i.test(b.desc))){const s=L2.find(x=>x.tipo==="saida"&&!x._par&&!x.cartao&&x.conta===e.conta&&/pix|transfer/i.test(x.desc)&&Math.abs(x.v-e.v)<=e.v*0.01&&Date.parse(x.d)>=Date.parse(e.d)&&Date.parse(x.d)-Date.parse(e.d)<=2*864e5);
    if(s&&!e._par){s.interno=true;e.interno=true;s._par=e._par=1;s.par=e.id;e.par=s.id;s.passou=e.passou=1;}}
  L.forEach(b=>delete b._par);return L;}
