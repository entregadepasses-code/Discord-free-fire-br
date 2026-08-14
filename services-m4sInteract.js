const { safeApiRequest } = require('./services-apiClient');
const cfg = require('./config-apis').interact;

/**
 * Executa uma interacao (RequestFriend, RequestVisits, RequestProfileSubs,
 * RequestSubscribers, RequestStars).
 */
async function interact(type, id, region, tokens) {
  let url = `${cfg.baseUrl}?type=${encodeURIComponent(type)}&id=${encodeURIComponent(id)}&region=${encodeURIComponent(region)}&key=${encodeURIComponent(cfg.key)}`;
  if (tokens) url += `&tokens=${encodeURIComponent(tokens)}`;
  return safeApiRequest(url, { timeoutMs: cfg.timeoutMs, origem: cfg.nome });
}

/** Consulta quantas contas estao disponiveis por regiao (nao consome uso) */
async function getPools() {
  const url = `${cfg.poolsUrl}?key=${encodeURIComponent(cfg.key)}`;
  return safeApiRequest(url, { timeoutMs: cfg.timeoutMs, origem: `${cfg.nome} (pools)` });
}

module.exports = { interact, getPools };
