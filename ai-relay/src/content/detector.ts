
console.log("[AI Relay] Detecting platform...");

const hostname = window.location.hostname;

if (hostname === "chatgpt.com" || hostname === "chat.openai.com") {
  void import("./adapters/chatgpt");
} else if (hostname === "claude.ai") {
  console.log("[AI Relay] Claude detected (adapter pending)");
} else if (hostname === "gemini.google.com") {
  console.log("[AI Relay] Gemini detected (adapter pending)");
} else {
  console.log("[AI Relay] Unsupported platform:", hostname);
}
