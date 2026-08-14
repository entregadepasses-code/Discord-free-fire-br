const { Events } = require('discord.js');
const { getGuildConfig } = require('./database-db');
const logger = require('./utils-logger');

const URL_REGEX = /(https?:\/\/[^\s]+|discord\.gg\/[^\s]+|www\.[^\s]+)/i;

module.exports = {
  name: Events.MessageCreate,
  async execute(message) {
    try {
      if (!message.guild || message.author.bot) return;

      const cfg = getGuildConfig(message.guild.id);
      if (!cfg.liberado || !cfg.antiLink?.enabled) return;
      if (!URL_REGEX.test(message.content)) return;

      // Canal isento
      if (cfg.antiLink.exemptChannelIds?.includes(message.channel.id)) return;

      // Cargo isento
      if (
        message.member &&
        cfg.antiLink.exemptRoleIds?.some((roleId) => message.member.roles.cache.has(roleId))
      ) {
        return;
      }

      // Administradores sempre podem postar link
      if (message.member?.permissions.has('Administrator')) return;

      // Dominio permitido na lista branca
      const match = message.content.match(URL_REGEX);
      if (match && cfg.antiLink.allowedDomains?.some((dominio) => match[0].includes(dominio))) {
        return;
      }

      await message.delete().catch(() => {});
      const aviso = await message.channel
        .send(`🔗 ${message.author}, links não são permitidos neste servidor.`)
        .catch(() => null);
      if (aviso) setTimeout(() => aviso.delete().catch(() => {}), 6000);
    } catch (err) {
      logger.error('Erro no sistema Anti-Link:', err);
    }
  },
};
