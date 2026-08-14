require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');
const logger = require('./utils-logger');

const commands = [];
const commandFiles = fs.readdirSync(__dirname).filter((f) => f.startsWith('commands-') && f.endsWith('.js'));
for (const file of commandFiles) {
  const command = require(path.join(__dirname, file));
  commands.push(command.data.toJSON());
}

const rest = new REST().setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    logger.info(`Registrando ${commands.length} comando(s)...`);

    // Se GUILD_ID_DEV estiver definido, registra so num servidor (instantaneo,
    // ideal para testar). Sem isso, registra globalmente (leva ate 1h para
    // propagar) - use assim em producao.
    if (process.env.GUILD_ID_DEV) {
      await rest.put(
        Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID_DEV),
        { body: commands }
      );
      logger.info('Comandos registrados no servidor de desenvolvimento.');
    } else {
      await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body: commands });
      logger.info('Comandos registrados globalmente.');
    }
  } catch (err) {
    logger.error('Falha ao registrar comandos:', err);
  }
})();
