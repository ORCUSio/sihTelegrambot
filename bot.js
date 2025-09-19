// =================================================================
// CROWDSOURCED CIVIC ISSUE REPORTING BOT (USER-SIDE)
// =================================================================
// This script implements the user-facing side of a Telegram bot
// for reporting civic issues like broken streetlights or potholes.
//
// Tech Stack: Node.js, node-telegram-bot-api
//
// To Run:
// 1. Install dependencies: npm install node-telegram-bot-api
// 2. Replace 'YOUR_TELEGRAM_BOT_TOKEN' with your actual bot token.
// 3. Run the script: node bot.js
// =================================================================

const TelegramBot = require("node-telegram-bot-api");
const fs = require("fs").promises;
const path = require("path");
const { TOKEN } = require("./src/config/bot.config");
require("dotenv").config();
// --- CONFIGURATION ---
// Replace with your bot's token from BotFather
console.log(TOKEN);
const COMPLAINTS_FILE = path.join(__dirname, "complaints.json");

// --- INITIALIZATION ---
const bot = new TelegramBot(TOKEN, { polling: true });

// In-memory state machine to track user's conversation flow.
// Key: chatId (number), Value: { step: string, data: object }
const userStates = new Map();

// =================================================================
// HELPER FUNCTIONS
// =================================================================

/**
 * Generates a unique complaint ID.
 * In a real-world application, this would be a more robust UUID or
 * a database sequence.
 * @returns {string} A unique ID like 'C54321'.
 */
const generateComplaintId = () => {
  const randomNumber = Math.floor(10000 + Math.random() * 90000);
  return `C${randomNumber}`;
};

/**
 * Loads all complaints from the JSON file.
 * Creates the file with an empty array if it doesn't exist.
 * @returns {Promise<Array>} A promise that resolves to the array of complaints.
 */
const loadComplaints = async () => {
  try {
    await fs.access(COMPLAINTS_FILE);
    const data = await fs.readFile(COMPLAINTS_FILE, "utf8");
    return JSON.parse(data);
  } catch (error) {
    // If file doesn't exist, create it with an empty array
    if (error.code === "ENOENT") {
      await fs.writeFile(COMPLAINTS_FILE, "[]", "utf8");
      return [];
    }
    // For other errors (like corrupted JSON), log and return empty
    console.error("Error loading complaints:", error);
    return [];
  }
};

/**
 * Saves a new complaint to the JSON file.
 * @param {object} newComplaint The complaint object to save.
 * @returns {Promise<void>}
 */
const saveComplaint = async (newComplaint) => {
  try {
    const complaints = await loadComplaints();
    complaints.push(newComplaint);
    // Use JSON.stringify with indentation for readability
    await fs.writeFile(
      COMPLAINTS_FILE,
      JSON.stringify(complaints, null, 2),
      "utf8"
    );
  } catch (error) {
    console.error("Error saving complaint:", error);
  }
};

// =================================================================
// BOT COMMAND HANDLERS
// =================================================================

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
  userStates.set(chatId, { step: "AWAITING_PHOTO", data: {} });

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
  const complaint = complaints.find((c) => c.id.toUpperCase() === complaintId);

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

// =================================================================
// MESSAGE HANDLER FOR STATE MACHINE
// =================================================================

/**
 * General message listener to handle the guided /new complaint flow.
 */
bot.on("message", async (msg) => {
  const chatId = msg.chat.id;

  // Ignore commands, as they are handled by onText listeners
  if (msg.text && msg.text.startsWith("/")) {
    return;
  }

  // Check if the user is in a guided flow
  if (userStates.has(chatId)) {
    const userState = userStates.get(chatId);

    switch (userState.step) {
      // Step 1: User is expected to send a photo
      case "AWAITING_PHOTO":
        if (msg.photo) {
          // Get the highest resolution photo's file_id
          userState.data.photoFileId = msg.photo[msg.photo.length - 1].file_id;
          userState.step = "AWAITING_LOCATION";
          bot.sendMessage(
            chatId,
            "Great, photo received.\n\n*Step 2 of 3:* Now, please share the location of the issue.",
            {
              parse_mode: "Markdown",
              reply_markup: {
                keyboard: [
                  [{ text: "📍 Share My Location", request_location: true }],
                ],
                one_time_keyboard: true, // Keyboard hides after use
                resize_keyboard: true,
              },
            }
          );
        } else {
          bot.sendMessage(chatId, "⚠️ Please send a photo to continue.");
        }
        break;

      // Step 2: User is expected to send their location
      case "AWAITING_LOCATION":
        if (msg.location) {
          userState.data.location = {
            lat: msg.location.latitude,
            lon: msg.location.longitude,
          };
          userState.step = "AWAITING_DESCRIPTION";
          bot.sendMessage(
            chatId,
            'Location received.\n\n*Step 3 of 3:* Finally, please provide a short description of the issue (e.g., "Large pothole on Main Street").',
            {
              parse_mode: "Markdown",
              reply_markup: {
                remove_keyboard: true, // Remove the location button
              },
            }
          );
        } else {
          bot.sendMessage(
            chatId,
            '⚠️ Please use the "Share My Location" button or send a location pin.'
          );
        }
        break;

      // Step 3: User is expected to send a text description
      case "AWAITING_DESCRIPTION":
        if (msg.text) {
          userState.data.description = msg.text;

          // All data collected, finalize the complaint
          const newComplaint = {
            id: generateComplaintId(),
            photoFileId: userState.data.photoFileId,
            location: userState.data.location,
            description: userState.data.description,
            status: "Pending",
            reportedBy: msg.from.id,
            timestamp: new Date().toISOString(),
          };

          await saveComplaint(newComplaint);

          // Clean up the state
          userStates.delete(chatId);

          // Send confirmation with inline keyboard for next actions
          bot.sendMessage(
            chatId,
            `✅ Complaint submitted! Your unique ID is *${newComplaint.id}*. We will review it shortly.`,
            {
              parse_mode: "Markdown",
              reply_markup: {
                inline_keyboard: [
                  [
                    {
                      text: "➕ Report Another Issue",
                      callback_data: "new_complaint",
                    },
                    { text: "🔍 Check Status", callback_data: "check_status" },
                  ],
                ],
              },
            }
          );
        } else {
          bot.sendMessage(
            chatId,
            "⚠️ Please type a text description of the issue."
          );
        }
        break;
    }
  }
});

// =================================================================
// CALLBACK QUERY HANDLER (for inline buttons)
// =================================================================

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
      userStates.set(chatId, { step: "AWAITING_PHOTO", data: {} });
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

// =================================================================
// START THE BOT
// =================================================================

console.log("Bot is running...");
