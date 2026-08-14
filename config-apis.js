/**
 * Configuracao central de todas as APIs externas usadas pelo bot.
 *
 * Para adicionar uma nova API no futuro, basta criar um novo bloco
 * aqui dentro seguindo o mesmo padrao. NUNCA espalhe chaves/URLs
 * direto dentro dos comandos - sempre importe deste arquivo.
 */

require('dotenv').config();

module.exports = {
  playerInfo: {
    nome: 'M4S - Player Info',
    baseUrl: process.env.M4S_PLAYERINFO_URL || 'https://ggxdev.com/api/v1/player-info',
    key: process.env.M4S_PLAYERINFO_KEY || '',
    timeoutMs: 8000,
  },

  likes: {
    nome: 'M4S - Likes FF',
    baseUrl: process.env.M4S_LIKES_URL || 'https://hubsdev.com/api/v1/likes',
    key: process.env.M4S_LIKES_KEY || '',
    timeoutMs: 15000,
    tokensMin: 50,
    tokensMax: 350,
  },

  interact: {
    nome: 'M4S - Interacoes',
    baseUrl: process.env.M4S_INTERACT_URL || 'https://ggxdev.com/api/v1/interact',
    poolsUrl: (process.env.M4S_INTERACT_URL || 'https://ggxdev.com/api/v1/interact') + '/pools',
    key: process.env.M4S_INTERACT_KEY || '',
    timeoutMs: 15000,
  },

  // Espaco reservado para futuras APIs (basta seguir o padrao acima):
  // exemplo: { nome: '', baseUrl: '', key: '', timeoutMs: 8000 }
};
