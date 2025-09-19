const fs = require("fs").promises;
const { COMPLAINTS_FILE } = require("../config/bot.config");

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

module.exports = {
  generateComplaintId,
  loadComplaints,
  saveComplaint,
};
