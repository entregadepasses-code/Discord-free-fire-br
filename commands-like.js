const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { channelHasFunction, channelsWithFunction } = require('./database-db');
const { sendLikes } = require('./services-m4sLikes');

const REGIOES = ['BR', 'US', 'SAC', 'NA', 'IND', 'BD', 'ID', 'ME', 'VN', 'TH', 'CIS', 'PK', 'SG', 'EU', 'TW'];

module.exports = {
  // Nome da "funcao de canal" que este comando exige (usado pelo painel)
  requiredChannelFunction: 'like',

  data: new SlashCommandBuilder()
    .setName('like')
    .setDescription('Envia likes para um jogador de Free Fire')
    .addStringOption((opt) => opt.setName('uid').setDescription('UID do jogador').setRequired(true))
    .addStringOption((opt) =>
      opt
        .setName('regiao')
        .setDescription('Região da conta')
        .setRequired(true)
        .addChoices(...REGIOES.map((r) => ({ name: r, value: r })))
    )
    .addIntegerOption((opt) =>
      opt.setName('quantidade').setDescription('Quantidade de tokens (50 a 350)').setRequired(false)
    ),

  async execute(interaction) {
    const { guild, channel } = interaction;

    // Verifica se este canal foi liberado para a funcao "like" no painel
    if (!channelHasFunction(guild.id, channel.id, 'like')) {
      const canaisLiberados = channelsWithFunction(guild.id, 'like');
      const listaTexto = canaisLiberados.length
        ? canaisLiberados.map((id) => `<#${id}>`).join(', ')
        : 'nenhum canal configurado ainda — peça a um administrador para configurar no painel.';

      await interaction.reply({
        content: `❌ O comando \`/like\` não pode ser usado neste canal.\nCanais liberados: ${listaTexto}`,
        ephemeral: true,
      });
      return;
    }

    const uid = interaction.options.getString('uid');
    const regiao = interaction.options.getString('regiao');
    const quantidade = interaction.options.getInteger('quantidade') || 100;

    await interaction.deferReply();

    const result = await sendLikes(uid, regiao, quantidade);

    if (!result.ok) {
      await interaction.editReply(`❌ Não foi possível enviar os likes agora. (${result.error})`);
      return;
    }

    const { data } = result;
    const embed = new EmbedBuilder()
      .setColor(0x00c853)
      .setTitle('✅ Likes enviados')
      .addFields(
        { name: 'Jogador', value: `${data?.data?.conta?.nome_conta ?? uid}`, inline: true },
        { name: 'Antes', value: `${data?.data?.likes?.antes ?? '—'}`, inline: true },
        { name: 'Depois', value: `${data?.data?.likes?.depois ?? '—'}`, inline: true },
        { name: 'Enviados', value: `${data?.data?.likes?.enviadas ?? '—'}`, inline: true }
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
