const { Events } = require('discord.js');
const { getGuildConfig } = require('./database-db');
const { getTemplate } = require('./templates-welcome-index');
const logger = require('./utils-logger');

module.exports = {
  name: Events.GuildMemberAdd,
  async execute(member) {
    try {
      const cfg = getGuildConfig(member.guild.id);
      if (!cfg.liberado || !cfg.welcome?.enabled || !cfg.welcome?.channelId) return;

      const canal = member.guild.channels.cache.get(cfg.welcome.channelId);
      if (!canal || !canal.isTextBased()) return;

      const template = getTemplate(cfg.welcome.template);
      const payload = template.build(member, cfg);

      await canal.send(payload);
    } catch (err) {
      logger.error('Erro ao enviar mensagem de boas-vindas:', err);
    }
  },
};
