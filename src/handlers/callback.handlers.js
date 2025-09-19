const { setUserState } = require("../utils/state.utils");

/**
 * Registers the callback query handler with the bot.
 * @param {TelegramBot} bot The Telegram Bot instance.
 */
const registerCallbackHandlers = (bot) => {
  /**
   * Handles callbacks from inline keyboard buttons.
   */
  bot.on("callback_query", (callbackQuery) => {
    const msg = callbackQuery.message;
    const chatId = msg.chat.id;
    const action = callbackQuery.data;

    // Acknowledge the callback to remove the loading icon on the button
    bot.answerCallbackQuery(callbackQuery.id);

    switch (action) {
      case "new_complaint":
        // Trigger the /new command flow again
        setUserState(chatId, { step: "AWAITING_PHOTO", data: {} });
        bot.sendMessage(
          chatId,
          "Ok, let's report a new issue.\n\n*Step 1 of 3:* Please send a photo of the issue.",
          { parse_mode: "Markdown" }
        );
        break;
      case "check_status":
        bot.sendMessage(
          chatId,
          "Please send your command like this: `/status C12345`"
        );
        break;
    }
  });
};

module.exports = {
  registerCallbackHandlers,
};
