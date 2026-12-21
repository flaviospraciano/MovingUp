# Capoeira Sobralense

Aplicativo (PWA) da capoeira de Sobral: rodas e treinos do dia, onde treinar, grupos com locais, agenda com calendário, Roda Mensal no Arco, músicas autorais com áudio, mural de fotos, editais e vitrine. Desenvolvido por Flávio S. Praciano.

## Como colocar no ar (uma vez só)

1. **Firebase** (console.firebase.google.com) → Criar projeto `capoeira-sobralense`.
2. **Authentication** → Começar → ativar **E-mail/senha**. Em *Templates*, deixe o idioma em **Português (Brasil)** (e-mail de confirmação e de nova senha).
3. **Firestore Database** → Criar banco (modo produção, região `southamerica-east1`). Em *Regras*, cole o conteúdo de `firestore.rules` e publique.
4. **Storage** → Começar. Em *Regras*, cole `storage.rules` e publique. (O Storage pede o plano Blaze; dentro do uso gratuito não há cobrança. Crie um alerta de orçamento de R$ 10 em *Uso e faturamento*.)
5. **Configurações do projeto** → *Seus apps* → ícone **</>** (Web) → copie os dados para `config.js`.
6. Em `config.js`, `firestore.rules` e `storage.rules`, deixe o seu e-mail de administração (já está `flaviosantosp12@gmail.com`).
7. **Authentication → Configurações → Domínios autorizados** → adicione `flaviospraciano.github.io`.
8. **GitHub** → novo repositório `CapoeiraSobralense` → envie todos os arquivos desta pasta → *Settings → Pages* → Branch `main`, pasta `/root` → Save.
9. Abra `https://flaviospraciano.github.io/CapoeiraSobralense/`, crie sua conta com o e-mail de administração e confirme pelo link que chega no e-mail.

## Como funciona a conta
- Sem conta, a pessoa vê só a tela de **Entrar** ou **Criar conta**.
- O app só abre depois de criar a conta **e confirmar o e-mail** pelo link (e-mail inexistente nunca fica ativo).
- "Esqueci a senha" envia o link direto para o e-mail cadastrado.
- Em "Minha conta" a pessoa troca a senha ou exclui a conta e os dados (exigência da LGPD e das lojas).

## Ao atualizar
Troque `CACHE = "cs-v1"` em `sw.js` (cs-v2, cs-v3…) para os celulares baixarem a versão nova.
