/**
 * Logger simples e centralizado.
 * Na Render, tudo que for para stdout/stderr aparece na aba "Logs"
 * automaticamente - por isso nao precisa de nenhum servico externo
 * para comecar.
 */

function timestamp() {
  return new Date().toISOString();
}

module.exports = {
  info: (...args) => console.log(`[INFO ${timestamp()}]`, ...args),
  warn: (...args) => console.warn(`[WARN ${timestamp()}]`, ...args),
  error: (...args) => console.error(`[ERROR ${timestamp()}]`, ...args),
  debug: (...args) => {
    if (process.env.DEBUG === 'true') console.log(`[DEBUG ${timestamp()}]`, ...args);
  },
};
