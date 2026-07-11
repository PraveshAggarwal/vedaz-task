/**
 * logger.js — Lightweight colored console logger for the backend.
 *
 * Uses ANSI escape codes (work in all Node.js terminals).
 *
 * Usage:
 *   const logger = require("./config/logger");
 *   logger.info("Server started");
 *   logger.success("MongoDB connected");
 *   logger.warn("Retrying connection...");
 *   logger.error("Something failed", error);
 *   logger.socket("User connected", "alice");
 *   logger.http("POST", "/api/messages", 201);
 */

const RESET  = "\x1b[0m";
const BOLD   = "\x1b[1m";
const DIM    = "\x1b[2m";

const RED    = "\x1b[31m";
const GREEN  = "\x1b[32m";
const YELLOW = "\x1b[33m";
const BLUE   = "\x1b[34m";
const MAGENTA= "\x1b[35m";
const CYAN   = "\x1b[36m";
const WHITE  = "\x1b[37m";

/** Returns current time as HH:MM:SS */
const timestamp = () => {
  return new Date().toLocaleTimeString("en-GB", { hour12: false });
};

/** Core print function */
const print = (level, color, icon, ...args) => {
  const ts = `${DIM}[${timestamp()}]${RESET}`;
  const label = `${color}${BOLD}${icon} ${level.padEnd(7)}${RESET}`;
  console.log(ts, label, ...args.map(String));
};

const logger = {
  /** General info — blue */
  info: (...args) => print("INFO", BLUE, "ℹ", ...args),

  /** Success / positive events — green */
  success: (...args) => print("OK", GREEN, "✅", ...args),

  /** Warnings — yellow */
  warn: (...args) => print("WARN", YELLOW, "⚠️ ", ...args),

  /**
   * Errors — red, prints message + optional full stack.
   * @param {string} context - Where the error occurred
   * @param {Error|string} err - The error object or message
   */
  error: (context, err) => {
    const ts = `${DIM}[${timestamp()}]${RESET}`;
    const label = `${RED}${BOLD}❌ ERROR  ${RESET}`;
    console.error(ts, label, `${RED}[${context}]${RESET}`, err?.message || err || "Unknown error");

    // Print stack trace only in development
    if (process.env.NODE_ENV !== "production" && err?.stack) {
      const stackLines = err.stack
        .split("\n")
        .slice(1)        // Skip the first line (same as message)
        .slice(0, 4)     // Show max 4 stack frames
        .map((line) => `  ${DIM}${line.trim()}${RESET}`)
        .join("\n");
      console.error(stackLines);
    }
  },

  /** Socket.io events — magenta */
  socket: (...args) => print("SOCKET", MAGENTA, "🔌", ...args),

  /** HTTP request/response — cyan */
  http: (method, path, statusCode) => {
    const color = statusCode >= 500 ? RED : statusCode >= 400 ? YELLOW : GREEN;
    const ts = `${DIM}[${timestamp()}]${RESET}`;
    const label = `${CYAN}${BOLD}🌐 HTTP   ${RESET}`;
    console.log(ts, label, `${WHITE}${method.padEnd(6)}${RESET}`, path, `${color}${statusCode}${RESET}`);
  },

  /** Database events — blue */
  db: (...args) => print("DB", BLUE, "🗄️ ", ...args),
};

module.exports = logger;
