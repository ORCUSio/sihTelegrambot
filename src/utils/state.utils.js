// In-memory state machine to track user's conversation flow.
// Key: chatId (number), Value: { step: string, data: object }
const userStates = new Map();

/**
 * Sets the state for a given chat ID.
 * @param {number} chatId
 * @param {object} state
 */
const setUserState = (chatId, state) => {
  userStates.set(chatId, state);
};

/**
 * Gets the state for a given chat ID.
 * @param {number} chatId
 * @returns {object | undefined}
 */
const getUserState = (chatId) => {
  return userStates.get(chatId);
};

/**
 * Checks if a user has an active state.
 * @param {number} chatId
 * @returns {boolean}
 */
const hasUserState = (chatId) => {
  return userStates.has(chatId);
};

/**
 * Deletes the state for a given chat ID.
 * @param {number} chatId
 */
const deleteUserState = (chatId) => {
  userStates.delete(chatId);
};

module.exports = {
  setUserState,
  getUserState,
  hasUserState,
  deleteUserState,
};
