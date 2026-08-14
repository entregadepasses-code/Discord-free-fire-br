const { EmbedBuilder } = require('discord.js');

/**
 * Modelo padrao de boas-vindas.
 * Recebe o membro que entrou e a config do servidor (welcome.message
 * define o texto, com suporte a variaveis {user} e {server}).
 */
function build(member, guildConfig) {
  const textoBase = guildConfig?.welcome?.message || 'Bem-vindo(a) {user} ao {server}! 🎉';
  const texto = textoBase
    .replace(/{user}/g, `${member}`)
    .replace(/{server}/g, member.guild.name);

  const embed = new EmbedBuilder()
    .setColor(0x00ff88)
    .setTitle('Novo membro!')
    .setDescription(texto)
    .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
    .setFooter({ text: `Agora somos ${member.guild.memberCount} membros` })
    .setTimestamp();

  return { embeds: [embed] };
}

module.exports = { build };
