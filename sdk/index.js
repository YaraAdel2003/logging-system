const DEFAULT_BASE_URL = "http://localhost:5000/api";
const ALLOWED_LEVELS = new Set(["INFO", "WARN", "ERROR"]);

let configuration = null;

function init({ apiKey, appName, baseURL = DEFAULT_BASE_URL } = {}) {
  if (!apiKey) {
    throw new Error("apiKey is required");
  }

  if (!appName) {
    throw new Error("appName is required");
  }

  configuration = {
    apiKey,
    appName,
    baseURL: baseURL.replace(/\/$/, ""),
  };
}

async function log({ message, level }) {
  if (!configuration) {
    throw new Error("SDK is not initialized. Call init() first.");
  }

  if (!message) {
    throw new Error("message is required");
  }

  if (!ALLOWED_LEVELS.has(level)) {
    throw new Error("level must be one of INFO, WARN, or ERROR");
  }

  const response = await fetch(
    `${configuration.baseURL}/applications/${encodeURIComponent(configuration.appName)}/logs`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        apiKey: configuration.apiKey,
        message,
        level,
      }),
    },
  );

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload.message || "Failed to send log");
  }

  return payload;
}

module.exports = {
  init,
  log,
};
