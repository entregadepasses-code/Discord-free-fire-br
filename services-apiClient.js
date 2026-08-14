/**
 * Cliente HTTP generico para as APIs externas (M4S e futuras).
 *
 * Objetivo: NENHUMA chamada de API externa deve conseguir derrubar
 * o bot. Toda falha (timeout, erro de rede, resposta invalida,
 * status de erro) e capturada aqui e devolvida em um formato
 * previsivel: { ok: true, data } ou { ok: false, error, status }.
 *
 * Os comandos do bot SEMPRE devem checar `result.ok` antes de usar
 * `result.data`.
 */

const fetch = require('node-fetch');
const logger = require('./utils-logger');

/**
 * @param {string} url - URL completa com querystring
 * @param {object} opts
 * @param {number} opts.timeoutMs - tempo maximo de espera
 * @param {string} opts.origem - nome da API, so para os logs
 */
async function safeApiRequest(url, { timeoutMs = 10000, origem = 'API' } = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    let body;
    try {
      body = await response.json();
    } catch (parseErr) {
      logger.error(`[${origem}] resposta nao era JSON valido`, parseErr.message);
      return { ok: false, error: 'RESPOSTA_INVALIDA', status: response.status };
    }

    if (!response.ok) {
      logger.warn(`[${origem}] status HTTP ${response.status}`, body);
      return { ok: false, error: body?.error || body?.message || 'ERRO_DESCONHECIDO', status: response.status, raw: body };
    }

    // Algumas dessas APIs retornam sucesso:false mesmo com HTTP 200
    if (body?.success === false || body?.sucesso === false) {
      logger.warn(`[${origem}] API retornou falha logica`, body);
      return { ok: false, error: body?.error || body?.message || 'FALHA_NA_API', status: response.status, raw: body };
    }

    return { ok: true, data: body };
  } catch (err) {
    clearTimeout(timeout);
    if (err.name === 'AbortError') {
      logger.error(`[${origem}] timeout apos ${timeoutMs}ms`);
      return { ok: false, error: 'TIMEOUT' };
    }
    logger.error(`[${origem}] erro de rede/inesperado`, err.message);
    return { ok: false, error: 'ERRO_DE_REDE', detalhe: err.message };
  }
}

module.exports = { safeApiRequest };
