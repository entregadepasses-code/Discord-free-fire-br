const express = require('express');
const session = require('express-session');
const passport = require('passport');
const path = require('path');
const { setupAuth } = require('./panel-auth');
const logger = require('./utils-logger');

module.exports = function startPanel(client) {
  const app = express();

  app.set('view engine', 'ejs');
  app.set('views', __dirname); // os .ejs estão soltos na raiz junto com o código
  app.use(express.urlencoded({ extended: true }));

  // Serve so o style.css (evita expor os arquivos .js/.env por engano)
  app.get('/style.css', (req, res) => {
    res.type('text/css').sendFile(path.join(__dirname, 'style.css'));
  });

  app.use(
    session({
      secret: process.env.SESSION_SECRET || 'troque_essa_chave',
      resave: false,
      saveUninitialized: false,
    })
  );

  setupAuth();
  app.use(passport.initialize());
  app.use(passport.session());

  app.get('/', (req, res) => {
    res.render('home', { user: req.user });
  });

  app.use('/auth', require('./panel-routes-auth'));
  app.use('/dashboard', require('./panel-routes-dashboard')(client));

  // Tratamento de erro generico do painel - nunca derruba o bot
  app.use((err, req, res, next) => {
    logger.error('Erro no painel web:', err);
    res.status(500).send('Ocorreu um erro no painel.');
  });

  // Render injeta a variavel PORT automaticamente - ela tem prioridade
  const port = process.env.PORT || process.env.PANEL_PORT || 3000;
  app.listen(port, () => logger.info(`Painel web rodando na porta ${port}.`));
};
