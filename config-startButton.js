/**
 * Configuracao do botao exibido no final da mensagem do /start.
 *
 * Altere aqui o texto, link, emoji e estilo do botao - nao precisa
 * mexer no comando em si.
 *
 * Estilos permitidos pelo Discord para um botao de LINK:
 * Botoes do tipo "Link" (com url) so podem usar o estilo Link (cinza
 * com icone de link externo) - o Discord nao permite mudar a cor de
 * um botao de link para Primary/Success/Danger, isso so é possivel
 * em botoes com customId (que disparam interacoes internas, nao
 * links). Deixei isso documentado para nao gerar confusao depois.
 */

const { ButtonStyle } = require('discord.js');

module.exports = {
  label: process.env.START_BUTTON_LABEL || 'Acesse nosso site',
  url: process.env.START_BUTTON_URL || 'https://seusite.com.br',
  emoji: '🌐', // pode trocar por outro emoji ou deixar null
  style: ButtonStyle.Link, // fixo: unico estilo valido para botoes com url
};
