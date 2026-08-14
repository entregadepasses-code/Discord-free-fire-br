const { Events } = require('discord.js');
const { getGuildConfig, removeGuildConfig } = require('./database-db');
const logger = require('./utils-logger');

// Este arquivo exporta DOIS listeners. O loader de eventos trata isso
// verificando se o modulo tem `multiple: true`.
module.exports = {
  multiple: true,
  handlers: [
    {
      name: Events.GuildCreate,
      execute(guild) {
        logger.info(`Bot adicionado ao servidor: ${guild.name} (${guild.id})`);
        getGuildConfig(guild.id); // ja cria a config padrao
      },
    },
    {
      name: Events.GuildDelete,
      execute(guild) {
        logger.info(`Bot removido do servidor: ${guild.name} (${guild.id})`);
        // Mantemos a config salva por padrao (caso o bot volte); troque
        // para removeGuildConfig(guild.id) se preferir apagar tudo.
      },
    },
  ],
};
