const {
  generateComplaintId,
  saveComplaint,
} = require("../utils/complaint.utils");
const {
  setUserState,
  getUserState,
  hasUserState,
  deleteUserState,
} = require("../utils/state.utils");

/**
 * Registers the general message handler with the bot.
 * @param {TelegramBot} bot The Telegram Bot instance.
 */
const registerMessageHandlers = (bot) => {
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
    if (hasUserState(chatId)) {
      const userState = getUserState(chatId);

      switch (userState.step) {
        // Step 1: User is expected to send a photo
        case "AWAITING_PHOTO":
          if (msg.photo) {
            // Get the highest resolution photo's file_id
            userState.data.photoFileId =
              msg.photo[msg.photo.length - 1].file_id;
            setUserState(chatId, { ...userState, step: "AWAITING_LOCATION" });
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
            setUserState(chatId, {
              ...userState,
              step: "AWAITING_DESCRIPTION",
            });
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
            deleteUserState(chatId);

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
                      {
                        text: "🔍 Check Status",
                        callback_data: "check_status",
                      },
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
};

module.exports = {
  registerMessageHandlers,
};
