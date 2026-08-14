require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const logger = require('./utils-logger');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers, // necessario para boas-vindas
    GatewayIntentBits.GuildMessages, // necessario para anti-link
    GatewayIntentBits.MessageContent, // necessario para ler o conteudo e checar links
  ],
  partials: [Partials.GuildMember, Partials.Message, Partials.Channel],
});

// ===== Carregar comandos =====
client.commands = new Collection();
const commandFiles = fs.readdirSync(__dirname).filter((f) => f.startsWith('commands-') && f.endsWith('.js'));
for (const file of commandFiles) {
  const command = require(path.join(__dirname, file));
  client.commands.set(command.data.name, command);
}
logger.info(`${client.commands.size} comando(s) carregado(s).`);

// ===== Carregar eventos =====
const eventFiles = fs.readdirSync(__dirname).filter((f) => f.startsWith('events-') && f.endsWith('.js'));
for (const file of eventFiles) {
  const mod = require(path.join(__dirname, file));

  const register = (handler) => {
    if (handler.once) {
      client.once(handler.name, (...args) => handler.execute(...args));
    } else {
      client.on(handler.name, (...args) => handler.execute(...args));
    }
  };

  if (mod.multiple) {
    mod.handlers.forEach(register);
  } else {
    register(mod);
  }
}
logger.info('Eventos carregados.');

// Nunca deixar um erro nao tratado derrubar o processo inteiro
process.on('unhandledRejection', (err) => logger.error('unhandledRejection:', err));
process.on('uncaughtException', (err) => logger.error('uncaughtException:', err));

client.login(process.env.DISCORD_TOKEN).catch((err) => {
  logger.error('Falha ao logar o bot no Discord. Verifique o DISCORD_TOKEN.', err);
  process.exit(1);
});

// ===== Painel web (roda no mesmo processo, mesmo host na Render) =====
require('./panel-server')(client);

module.exports = client;
