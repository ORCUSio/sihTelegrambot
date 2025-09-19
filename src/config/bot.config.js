const path = require("path");
const dotenv = require("dotenv");

dotenv.config();
// Replace with your bot's token from BotFather
const TOKEN = process.env.BOT_TOKEN;
const COMPLAINTS_FILE = path.join(__dirname, "../../complaints.json"); // Adjust path relative to app.js

module.exports = {
  TOKEN,
  COMPLAINTS_FILE,
};
