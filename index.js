require('dotenv').config();
const {
  Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder,
  ButtonBuilder, ButtonStyle, Events, REST, Routes, SlashCommandBuilder,
  PermissionFlagsBits
} = require('discord.js');

const { BOT_TOKEN, CLIENT_ID, REDIRECT_URI } = process.env;

const AUTH =
  'https://discord.com/oauth2/authorize' +
  `?client_id=${CLIENT_ID}` +
  `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}` +
  '&response_type=token' +
  '&scope=identify%20guilds%20email%20guilds.join' +
  '&prompt=consent';

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers] });

function panel(guildId) {
  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle('Verification required')
    .setDescription('To gain access to this server, verify your account below.\nTakes about 10 seconds.')
    .setFooter({ text: 'Protected by Sentry' });

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setLabel('Verify')
      .setEmoji('✅')
      .setStyle(ButtonStyle.Link)
      .setURL(`${AUTH}&state=${guildId}`)
  );

  return { embeds: [embed], components: [row] };
}

client.once(Events.ClientReady', async c => {
  console.log(`logged in as ${c.user.tag}`);

  const cmd = new SlashCommandBuilder()
    .setName('panel')
    .setDescription('Post the verification panel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild);

  await new REST().setToken(BOT_TOKEN).put(
    Routes.applicationCommands(c.user.id),
    { body: [cmd.toJSON()] }
  ).catch(console.error);
});

client.on(Events.InteractionCreate, async i => {
  if (i.isChatInputCommand() && i.commandName === 'panel') {
    await i.channel.send(panel(i.guildId));
    await i.reply({ content: 'Panel posted.', ephemeral: true });
  }
});

client.on(Events.GuildCreate, async g => {
  const ch = g.systemChannel ??
    g.channels.cache.find(c => c.isTextBased() && c.permissionsFor(g.members.me)?.has('SendMessages'));
  if (ch) ch.send(panel(g.id)).catch(() => {});
});

client.login(BOT_TOKEN);
