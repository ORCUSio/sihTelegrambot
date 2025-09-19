const { loadComplaints } = require("../utils/complaint.utils");
const { setUserState, getUserState } = require("../utils/state.utils");

/**
 * Registers all command handlers with the bot.
 * @param {TelegramBot} bot The Telegram Bot instance.
 */
const registerCommandHandlers = (bot) => {
  /**
   * Handles the /start command.
   * Sends a welcome message and instructions.
   */
  bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    const welcomeMessage = `
👋 *Welcome to the Civic Issue Reporter!*

I'm here to help you report issues in your community.

*Available Commands:*
/new - Report a new issue (pothole, broken light, etc.)
/status \`<complaint_id>\` - Check the status of a previous report.

Let's make our community better, together!
      `;
    bot.sendMessage(chatId, welcomeMessage, { parse_mode: "Markdown" });
  });

  /**
   * Handles the /new command.
   * Initiates the multi-step complaint submission process.
   */
  bot.onText(/\/new/, (msg) => {
    const chatId = msg.chat.id;

    // Set initial state for the user
    setUserState(chatId, { step: "AWAITING_PHOTO", data: {} });

    bot.sendMessage(
      chatId,
      "Ok, let's report a new issue.\n\n*Step 1 of 3:* Please send a photo of the issue.",
      { parse_mode: "Markdown" }
    );
  });

  /**
   * Handles the /status command.
   * Looks up a complaint by its ID and reports its status.
   */
  bot.onText(/\/status (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const complaintId = match[1].trim().toUpperCase();

    const complaints = await loadComplaints();
    const complaint = complaints.find(
      (c) => c.id.toUpperCase() === complaintId
    );

    if (complaint) {
      const statusMessage = `
*Complaint Status for ID: ${complaint.id}*

📝 *Description:* ${complaint.description}
📍 *Status:* ${complaint.status}

Thank you for your report!
          `;
      bot.sendMessage(chatId, statusMessage, { parse_mode: "Markdown" });
    } else {
      bot.sendMessage(
        chatId,
        `❌ Sorry, I couldn't find a complaint with the ID *${complaintId}*. Please check the ID and try again.`,
        { parse_mode: "Markdown" }
      );
    }
  });
};

module.exports = {
  registerCommandHandlers,
};
