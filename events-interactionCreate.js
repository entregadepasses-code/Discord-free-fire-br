const { Events } = require('discord.js');
const logger = require('./utils-logger');
const { getGuildConfig } = require('./database-db');

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction) {
    if (!interaction.isChatInputCommand()) return;

    const command = interaction.client.commands.get(interaction.commandName);
    if (!command) {
      logger.warn(`Comando desconhecido chamado: ${interaction.commandName}`);
      return;
    }

    // Se o servidor nao estiver "liberado" no painel, so o /start funciona
    if (interaction.guild) {
      const cfg = getGuildConfig(interaction.guild.id);
      if (!cfg.liberado && interaction.commandName !== 'start') {
        await interaction.reply({
          content: '🚫 Este servidor não está liberado para usar o bot no momento.',
          ephemeral: true,
        });
        return;
      }
    }

    try {
      await command.execute(interaction);
    } catch (err) {
      // Nenhum erro de comando deve derrubar o bot.
      logger.error(`Erro ao executar /${interaction.commandName}:`, err);
      const payload = { content: '⚠️ Ocorreu um erro ao executar este comando.', ephemeral: true };
      try {
        if (interaction.deferred || interaction.replied) {
          await interaction.editReply(payload);
        } else {
          await interaction.reply(payload);
        }
      } catch (innerErr) {
        logger.error('Falha ao responder após erro de comando:', innerErr);
      }
    }
  },
};
