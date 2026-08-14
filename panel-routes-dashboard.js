const express = require('express');
const { ensureAuth, isAdminOfGuild, isOwnerOverride } = require('./panel-auth');
const { getGuildConfig, saveGuildConfig } = require('./database-db');
const { listTemplates } = require('./templates-welcome-index');
const logger = require('./utils-logger');

module.exports = function dashboardRouter(client) {
  const router = express.Router();
  router.use(ensureAuth);

  /** Servidores onde o bot esta presente E o usuario logado tem admin */
  function guildsDoUsuario(user) {
    return client.guilds.cache
      .filter((g) => isOwnerOverride(user.id) || isAdminOfGuild(user, g.id))
      .map((g) => ({
        id: g.id,
        name: g.name,
        icon: g.iconURL(),
        memberCount: g.memberCount,
      }));
  }

  function podeGerenciar(req, guildId) {
    return isOwnerOverride(req.user.id) || isAdminOfGuild(req.user, guildId);
  }

  router.get('/', (req, res) => {
    res.render('dashboard', { user: req.user, guilds: guildsDoUsuario(req.user) });
  });

  router.get('/:guildId', (req, res) => {
    const { guildId } = req.params;
    if (!podeGerenciar(req, guildId)) return res.status(403).send('Sem permissão para este servidor.');

    const guild = client.guilds.cache.get(guildId);
    if (!guild) return res.status(404).send('O bot não está neste servidor.');

    const config = getGuildConfig(guildId);
    const channels = guild.channels.cache
      .filter((c) => c.isTextBased() && !c.isThread())
      .map((c) => ({ id: c.id, name: c.name }));

    res.render('guild', {
      user: req.user,
      guild: { id: guild.id, name: guild.name, icon: guild.iconURL() },
      config,
      channels,
      templates: listTemplates(),
    });
  });

  /** Liberar / remover funcionamento do bot no servidor */
  router.post('/:guildId/liberado', (req, res) => {
    const { guildId } = req.params;
    if (!podeGerenciar(req, guildId)) return res.status(403).end();
    saveGuildConfig(guildId, { liberado: req.body.liberado === 'true' });
    res.redirect(`/dashboard/${guildId}`);
  });

  /** Sair do servidor */
  router.post('/:guildId/sair', async (req, res) => {
    const { guildId } = req.params;
    if (!podeGerenciar(req, guildId)) return res.status(403).end();
    const guild = client.guilds.cache.get(guildId);
    try {
      await guild?.leave();
      logger.info(`Bot saiu do servidor ${guildId} via painel.`);
    } catch (err) {
      logger.error('Erro ao sair do servidor:', err);
    }
    res.redirect('/dashboard');
  });

  /** Anti-Link */
  router.post('/:guildId/antilink', (req, res) => {
    const { guildId } = req.params;
    if (!podeGerenciar(req, guildId)) return res.status(403).end();
    const current = getGuildConfig(guildId);
    saveGuildConfig(guildId, {
      antiLink: {
        ...current.antiLink,
        enabled: req.body.enabled === 'true',
        allowedDomains: (req.body.allowedDomains || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      },
    });
    res.redirect(`/dashboard/${guildId}`);
  });

  /** Boas-vindas */
  router.post('/:guildId/boasvindas', (req, res) => {
    const { guildId } = req.params;
    if (!podeGerenciar(req, guildId)) return res.status(403).end();
    const current = getGuildConfig(guildId);
    saveGuildConfig(guildId, {
      welcome: {
        ...current.welcome,
        enabled: req.body.enabled === 'true',
        channelId: req.body.channelId || null,
        template: req.body.template || 'default',
        message: req.body.message || current.welcome.message,
      },
    });
    res.redirect(`/dashboard/${guildId}`);
  });

  /** Funcao de um canal (ex: liberar canal para /like) */
  router.post('/:guildId/canais/:channelId', (req, res) => {
    const { guildId, channelId } = req.params;
    if (!podeGerenciar(req, guildId)) return res.status(403).end();
    const current = getGuildConfig(guildId);
    const funcoes = Array.isArray(req.body.funcoes)
      ? req.body.funcoes
      : req.body.funcoes
      ? [req.body.funcoes]
      : [];

    const channelFunctions = { ...current.channelFunctions, [channelId]: funcoes };
    saveGuildConfig(guildId, { channelFunctions });
    res.redirect(`/dashboard/${guildId}`);
  });

  return router;
};
