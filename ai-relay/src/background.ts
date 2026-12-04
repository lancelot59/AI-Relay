
import { saveMessage } from "./shared/messages";
import type { Message } from "./shared/types";

chrome.runtime.onMessage.addListener(
  (request, _sender, sendResponse) => {

    if (request.type === "AI_RELAY_SAVE_MESSAGE") {
      const message = request.message as Message;

      saveMessage(message)
        .then(() => {
          console.log("[AI Relay] Message saved:", message.id);
          sendResponse({ success: true });
        })
        .catch((error) => {
          console.error("[AI Relay] Failed to save message:", error);
          sendResponse({ success: false });
        });

      return true;
    }

    return false;
  }
);

console.log("[AI Relay] Background service worker started");
