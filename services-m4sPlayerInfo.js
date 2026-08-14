const { safeApiRequest } = require('./services-apiClient');
const cfg = require('./config-apis').playerInfo;

/**
 * Busca informacoes de um jogador do Free Fire.
 * @param {string} uid
 * @param {string} region
 */
async function getPlayerInfo(uid, region) {
  const url = `${cfg.baseUrl}?uid=${encodeURIComponent(uid)}&region=${encodeURIComponent(region)}&key=${encodeURIComponent(cfg.key)}`;
  return safeApiRequest(url, { timeoutMs: cfg.timeoutMs, origem: cfg.nome });
}

module.exports = { getPlayerInfo };
