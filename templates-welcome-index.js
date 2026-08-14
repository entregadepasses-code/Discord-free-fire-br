/**
 * Registro central de modelos ("templates") de mensagem de boas-vindas.
 *
 * Para adicionar um novo modelo no futuro:
 * 1. Crie um arquivo novo nesta pasta (ex: neon.js) exportando uma
 *    funcao `build(member, config)` que devolve `{ embeds, content }`
 *    (o formato aceito pelo discord.js em channel.send).
 * 2. Registre o modelo no objeto `templates` abaixo com uma chave
 *    curta (ex: 'neon').
 * 3. O nome da chave e o que aparece no painel para o usuario
 *    escolher em cada servidor (config.welcome.template).
 */

const defaultTemplate = require('./templates-welcome-default');

const templates = {
  default: defaultTemplate,
  // neon: require('./neon'),
  // minimal: require('./minimal'),
};

function getTemplate(name) {
  return templates[name] || templates.default;
}

function listTemplates() {
  return Object.keys(templates);
}

module.exports = { getTemplate, listTemplates };
