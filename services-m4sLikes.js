const { safeApiRequest } = require('./services-apiClient');
const cfg = require('./config-apis').likes;

/**
 * Envia likes para um jogador.
 * @param {string} uid
 * @param {string} region
 * @param {number} tokens - quantidade de tokens (respeita min/max do config)
 */
async function sendLikes(uid, region, tokens) {
  const qtd = Math.min(Math.max(tokens, cfg.tokensMin), cfg.tokensMax);
  const url = `${cfg.baseUrl}?key=${encodeURIComponent(cfg.key)}&uid=${encodeURIComponent(uid)}&region=${encodeURIComponent(region)}&token=${qtd}`;
  return safeApiRequest(url, { timeoutMs: cfg.timeoutMs, origem: cfg.nome });
}

module.exports = { sendLikes };
