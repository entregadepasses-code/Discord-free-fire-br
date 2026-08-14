/**
 * Banco de dados simples baseado em arquivo JSON (lowdb).
 *
 * Motivo de usar isso agora: nao exige servico externo pago para
 * comecar a funcionar na Render. Quando o projeto crescer, troque
 * este arquivo por uma conexao real (Postgres, MongoDB etc) -
 * como todo o resto do bot fala com o banco atraves das funcoes
 * exportadas aqui embaixo, o resto do codigo nao precisa mudar.
 *
 * ATENCAO PARA A RENDER: no plano free, o disco NAO e persistente
 * entre deploys. Para producao de verdade, o ideal e trocar por um
 * banco externo (ex: Postgres da propria Render, ou MongoDB Atlas
 * gratuito). Deixei a troca facil de propósito.
 */

const path = require('path');
const fs = require('fs');
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');

// Arquivo do "banco de dados" fica solto na raiz do projeto (db.json).
// Ele é criado automaticamente na primeira execução - não precisa
// criar nem subir esse arquivo pro git (já está no .gitignore).
const adapter = new FileSync(path.join(__dirname, 'db.json'));
const db = low(adapter);

db.defaults({ guilds: {} }).write();

/** Configuracao padrao de um servidor novo */
function defaultGuildConfig(guildId) {
  return {
    id: guildId,
    liberado: true, // "Liberar grupo" no painel - se false, o bot ignora comandos
    antiLink: {
      enabled: false,
      allowedDomains: [], // dominios permitidos mesmo com anti-link ativo
      exemptChannelIds: [], // canais onde links sao sempre permitidos
      exemptRoleIds: [], // cargos que podem postar links mesmo com anti-link ativo
    },
    welcome: {
      enabled: false,
      channelId: null,
      template: 'default', // nome do modelo (preparado para futuros modelos)
      message: 'Bem-vindo(a) {user} ao {server}! 🎉',
    },
    // Configuracao de funcao por canal: canalId -> lista de funcoes liberadas
    // ex: { "123456789": ["like"] }
    channelFunctions: {},
  };
}

function getGuildConfig(guildId) {
  const existing = db.get(`guilds.${guildId}`).value();
  if (existing) return existing;
  const fresh = defaultGuildConfig(guildId);
  db.set(`guilds.${guildId}`, fresh).write();
  return fresh;
}

function saveGuildConfig(guildId, partialConfig) {
  const current = getGuildConfig(guildId);
  const merged = { ...current, ...partialConfig, id: guildId };
  db.set(`guilds.${guildId}`, merged).write();
  return merged;
}

function removeGuildConfig(guildId) {
  db.unset(`guilds.${guildId}`).write();
}

function getAllGuildConfigs() {
  return db.get('guilds').value() || {};
}

/** Verifica se um canal tem uma funcao especifica liberada (ex: 'like') */
function channelHasFunction(guildId, channelId, functionName) {
  const cfg = getGuildConfig(guildId);
  const funcs = cfg.channelFunctions[channelId];
  return Array.isArray(funcs) && funcs.includes(functionName);
}

/** Retorna em quais canais uma funcao esta liberada (para mensagens de erro) */
function channelsWithFunction(guildId, functionName) {
  const cfg = getGuildConfig(guildId);
  return Object.entries(cfg.channelFunctions)
    .filter(([, funcs]) => Array.isArray(funcs) && funcs.includes(functionName))
    .map(([channelId]) => channelId);
}

module.exports = {
  db,
  defaultGuildConfig,
  getGuildConfig,
  saveGuildConfig,
  removeGuildConfig,
  getAllGuildConfigs,
  channelHasFunction,
  channelsWithFunction,
};
