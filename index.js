const { Client, Collection, GatewayIntentBits, InteractionType } = require("discord.js");
const { QuickDB } = require("quick.db");
const { inspect } = require("util");
require("dotenv").config();

// Inicializa banco de dados
const db = new QuickDB();

// Criação do client com intents necessárias
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildIntegrations,
    GatewayIntentBits.GuildWebhooks,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.MessageContent
  ]
});

// Configuração da database organizada
client.database = {
  users: db.table("users"),
  guilds: db.table("guilds")
};

// Coleção de comandos
client.commands = new Collection();

// Login com token do bot
client.login(process.env.TOKEN_BOT);

// Evento para interações (slash commands e modais)
client.on("interactionCreate", async (interaction) => {
  // Verifica se é um comando de barra
  if (interaction.isChatInputCommand()) {
    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try {
      await command.run(client, interaction);
    } catch (e) {
      await interaction.reply({
        content: `Erro ao executar comando:\n\`\`\`${e.message}\`\`\``,
        ephemeral: true
      });
    }

  // Se for um modal de avaliação
  } else if (interaction.type === InteractionType.ModalSubmit && interaction.customId === "evalModal") {
    await interaction.deferReply({ ephemeral: true });

    const code = interaction.fields.getTextInputValue("evalCode");
    let result;

    try {
      result = await eval(code);
      if (typeof result !== "string") result = inspect(result);
    } catch (e) {
      result = e.message;
    }

    result = result.replace(/client\.token/g, "[CENSURADO]");

    await interaction.editReply({
      content: `\`\`\`js\n${result.slice(0, 1980)}\n\`\`\``
    });
  }
});

// Exporta o client e carrega o handler de comandos
module.exports = client;
require("./handler/index.js")(client);
