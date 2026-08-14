const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder } = require('discord.js');
const startButton = require('./config-startButton');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('start')
    .setDescription('Mostra informações e a lista de comandos do FREE FIRE BR'),

  async execute(interaction) {
    const commandList = interaction.client.commands;

    const embed = new EmbedBuilder()
      .setColor(0xff4500)
      .setTitle('🔥 FREE FIRE BR')
      .setDescription(
        'Bot focado em **segurança, organização e gerenciamento** de servidores da comunidade Free Fire.'
      )
      .addFields(
        {
          name: '📋 Funções disponíveis',
          value:
            '• Sistema Anti-Link configurável por servidor\n' +
            '• Mensagem de boas-vindas personalizável\n' +
            '• Configuração de canais por função (ex: canal de Like)\n' +
            '• Painel web de administração\n' +
            '• Integração com APIs do jogo (likes, perfil, interações)',
        },
        {
          name: '⚙️ Comandos disponíveis',
          value: [...commandList.values()]
            .map((c) => `\`/${c.data.name}\` — ${c.data.description}`)
            .join('\n') || 'Nenhum comando carregado.',
        }
      )
      .setFooter({ text: 'FREE FIRE BR' })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel(startButton.label)
        .setURL(startButton.url)
        .setStyle(startButton.style)
        .setEmoji(startButton.emoji)
    );

    await interaction.reply({ embeds: [embed], components: [row] });
  },
};
