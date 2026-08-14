# 🔥 FREE FIRE BR — Bot para Discord

Bot de Discord focado em segurança, organização e gerenciamento de servidores da comunidade Free Fire, com painel web de administração e integração com as APIs M4S.

Todos os arquivos ficam soltos na raiz do projeto (sem subpastas) para facilitar o upload direto pelo GitHub no celular.

## Arquivos principais

- `index.js` → inicia o bot e o painel juntos
- `deploy-commands.js` → registra os slash commands no Discord
- `commands-start.js`, `commands-like.js` → um arquivo por comando
- `events-*.js` → eventos do discord.js (ready, anti-link, boas-vindas, entrada/saída de servidor)
- `config-apis.js` → URLs/chaves das APIs (edite aqui quando trocar de chave)
- `config-startButton.js` → texto/link/estilo do botão do `/start`
- `database-db.js` → banco local em `db.json` (gerado sozinho, troque depois por Postgres/Mongo se quiser)
- `services-*.js` → chamadas às APIs M4S, sempre com try/catch e timeout
- `templates-welcome-index.js` / `templates-welcome-default.js` → modelos de boas-vindas (fácil adicionar novos)
- `panel-*.js` → painel web (Express + login "Entrar com Discord")
- `home.ejs`, `dashboard.ejs`, `guild.ejs`, `style.css` → páginas do painel

## 1. Criar a aplicação no Discord

1. Acesse https://discord.com/developers/applications e crie uma aplicação.
2. Em **Bot**, crie o bot e copie o `DISCORD_TOKEN`.
3. Em **Bot**, ative os intents: `Server Members Intent` e `Message Content Intent`.
4. Em **OAuth2 → General**, copie `CLIENT_ID` e `CLIENT_SECRET`.
5. Em **OAuth2 → Redirects**, adicione: `https://SEU-DOMINIO/auth/callback` (e `http://localhost:3000/auth/callback` para testar local).
6. Gere um link de convite em **OAuth2 → URL Generator** com os scopes `bot` e `applications.commands`, e as permissões: Gerenciar Mensagens, Ler Histórico, Enviar Mensagens, Usar Comandos de Barra.

## 2. Configurar variáveis de ambiente

Copie `.env.example` para `.env` e preencha os valores (token, IDs, chaves das APIs M4S, etc). No GitHub pelo celular, é só criar o arquivo `.env` direto (ele já está no `.gitignore`, então prefira configurar as variáveis direto no painel da Render em produção).

## 3. Instalar e rodar localmente

```bash
npm install
npm run deploy-commands   # registra os comandos no Discord
npm run dev                # inicia o bot + painel em http://localhost:3000
```

Dica: defina `GUILD_ID_DEV` no `.env` para os comandos aparecerem instantaneamente em um servidor de testes (sem isso, o registro global leva até 1h para propagar).

## 4. Publicar na Render

1. Suba estes arquivos para um repositório no GitHub (pode arrastar/soltar todos de uma vez pela interface web do GitHub — como está tudo solto, sem pastas, o upload funciona bem pelo celular).
2. Na Render, crie um **Web Service** apontando para o repositório (o `render.yaml` já deixa a build/start command configuradas).
3. Preencha as variáveis de ambiente no painel da Render (mesmas do `.env`).
4. Ajuste `PANEL_URL` para a URL pública gerada pela Render (ex: `https://freefire-br-bot.onrender.com`) e atualize o redirect no Discord Developer Portal.
5. Depois do primeiro deploy, rode `npm run deploy-commands` (pode ser via Render Shell) para registrar os comandos globalmente.

⚠️ No plano gratuito da Render, o disco não é persistente entre deploys — o `db.json` pode ser apagado a cada novo deploy. Para produção, troque `database-db.js` por um banco externo (Postgres/Mongo) — o resto do código só chama as funções exportadas por esse arquivo, então a troca é isolada.

## 5. Como adicionar coisas novas

- **Nova API**: adicione um bloco em `config-apis.js` e crie um arquivo `services-nome.js` usando `require('./services-apiClient')` (já trata timeout/erro automaticamente).
- **Novo comando**: crie um arquivo `commands-nome.js` (o `index.js` carrega automaticamente qualquer arquivo que comece com `commands-`), rode `npm run deploy-commands` de novo.
- **Novo modelo de boas-vindas**: crie `templates-welcome-nome.js` exportando `build(member, config)` e registre em `templates-welcome-index.js`. Aparece sozinho como opção no painel.
- **Nova opção no painel**: adicione o campo no formulário em `guild.ejs` e uma rota `POST` correspondente em `panel-routes-dashboard.js` que chama `saveGuildConfig`.

## Comandos disponíveis hoje

| Comando | Descrição |
| --- | --- |
| `/start` | Mostra informações do bot, lista de comandos e botão para o site |
| `/like` | Envia likes para um jogador (funciona só nos canais liberados no painel) |
