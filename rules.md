# Codebase Rules and Conventions

This document outlines the structure, code allocation, and naming conventions for the Telegram bot project to ensure consistency, maintainability, and scalability.

## 1. Folder Structure

The project will follow a modular structure, with core functionalities separated into logical directories under the `src/` folder.

```
.
├── src/
│   ├── config/
│   │   └── bot.config.js
│   ├── handlers/
│   │   ├── command.handlers.js
│   │   ├── message.handlers.js
│   │   └── callback.handlers.js
│   ├── utils/
│   │   ├── complaint.utils.js
│   │   └── state.utils.js
│   └── app.js
├── complaints.json
├── package.json
├── package-lock.json
└── rules.md
```

### Directory Responsibilities:

- **`src/`**: Contains all source code for the bot.
- **`src/config/`**: Stores configuration files, environment variables, and constants.
  - `bot.config.js`: Bot token, file paths, and other bot-specific configurations.
- **`src/handlers/`**: Contains modules responsible for handling different types of Telegram updates.
  - `command.handlers.js`: Logic for handling `/` commands (e.g., `/start`, `/new`, `/status`).
  - `message.handlers.js`: General message listener and state machine logic for multi-step conversations.
  - `callback.handlers.js`: Logic for handling inline keyboard button callbacks.
- **`src/utils/`**: Contains reusable utility functions that don't directly relate to bot handlers.
  - `complaint.utils.js`: Functions for generating complaint IDs, loading, and saving complaints.
  - `state.utils.js`: Functions for managing user conversation states.
- **`src/app.js`**: The main entry point of the application. It initializes the bot, loads configurations, and registers all handlers.

## 2. Naming Conventions

### Files and Folders:

- **Folders**: Use lowercase, plural nouns (e.g., `handlers`, `utils`).
- **JavaScript Files**: Use lowercase, kebab-case, and descriptive names.
  - Handler files should end with `.handlers.js` (e.g., `command.handlers.js`).
  - Utility files should end with `.utils.js` (e.g., `complaint.utils.js`).
  - Configuration files should end with `.config.js` (e.g., `bot.config.js`).
  - The main application file should be `app.js`.

### Variables and Functions:

- **Constants**: Use `UPPER_SNAKE_CASE` (e.g., `TOKEN`, `COMPLAINTS_FILE`).
- **Variables**: Use `camelCase` (e.g., `chatId`, `userState`).
- **Functions**: Use `camelCase` (e.g., `generateComplaintId`, `loadComplaints`).
- **Classes (if any)**: Use `PascalCase`.

## 3. Code Allocation Guidelines

- **Separation of Concerns**: Each file and module should have a single, well-defined responsibility.
- **Bot Initialization**: The `app.js` file is solely responsible for setting up the bot instance and registering all handlers. It should not contain business logic.
- **Handler Logic**: All logic directly related to processing specific Telegram updates (commands, messages, callbacks) should reside in their respective handler files.
- **Utility Functions**: Generic, reusable functions that can be used across different parts of the application should be placed in `utils/`. These functions should be pure where possible and not directly interact with the Telegram Bot API unless specifically designed to do so (e.g., a utility to send a formatted message).
- **Configuration**: All sensitive information (tokens) and configurable parameters should be in `config/`.
- **State Management**: The `userStates` map and its manipulation should be encapsulated within `state.utils.js` to centralize state logic.
