const { Events, ActivityType } = require('discord.js');
const logger = require('./utils-logger');

module.exports = {
  name: Events.ClientReady,
  once: true,
  execute(client) {
    logger.info(`Bot online como ${client.user.tag} — em ${client.guilds.cache.size} servidor(es).`);
    client.user.setPresence({
      activities: [{ name: 'FREE FIRE BR 🔥', type: ActivityType.Watching }],
      status: 'online',
    });
  },
};
