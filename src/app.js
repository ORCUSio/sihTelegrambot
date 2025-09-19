const TelegramBot = require("node-telegram-bot-api");
const { TOKEN } = require("./config/bot.config");
const { registerCommandHandlers } = require("./handlers/command.handlers");
const { registerMessageHandlers } = require("./handlers/message.handlers");
const { registerCallbackHandlers } = require("./handlers/callback.handlers");

// --- INITIALIZATION ---
const bot = new TelegramBot(TOKEN, { polling: true });

// Register all handlers
registerCommandHandlers(bot);
registerMessageHandlers(bot);
registerCallbackHandlers(bot);

// =================================================================
// START THE BOT
// =================================================================

console.log("Bot is running...");
