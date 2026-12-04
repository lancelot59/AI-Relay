
import type { Message, Platform } from "../../shared/types";

const platform: Platform = "chatgpt";

const capturedMessages = new Set<string>();

console.log("[AI Relay] ChatGPT adapter initialized");

// Simple deterministic hash for fallback identification.
function hashString(value: string): string {
  let hash = 2166136261;

  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  return (hash >>> 0).toString(16);
}

function getMessageId(
  element: HTMLElement,
  role: string,
  content: string
): string {
  const nativeId =
    element.getAttribute("data-dil-source-message-id") ||
    element.getAttribute("data-response-body") ||
    element.getAttribute("data-chatgpt-search-message-ids") ||
    element.getAttribute("data-accepted-prompt-id");

  if (nativeId) {
    return `${platform}-${nativeId}`;
  }

  return `${platform}-${hashString(
    `${location.pathname}|${role}|${content}`
  )}`;
}

async function saveMessage(
  role: "user" | "assistant",
  element: HTMLElement
): Promise<void> {
  const content = element.innerText.trim();

  if (!content) return;

  const id = getMessageId(element, role, content);

  if (capturedMessages.has(id)) return;

  const message: Message = {
    id,
    sourcePlatform: platform,
    role,
    content,
    timestamp: Date.now(),
    sourceUrl: location.href
  };

  try {
    const response = await chrome.runtime.sendMessage({
      type: "AI_RELAY_SAVE_MESSAGE",
      message
    });

    if (response?.success) {
      capturedMessages.add(id);

      console.log(
        `[AI Relay] Saved ${role} message:`,
        content.slice(0, 80)
      );
    }
  } catch (error) {
    console.error("[AI Relay] Save failed:", error);
  }
}

// Find and capture user messages.
async function captureUserMessages(): Promise<void> {
  const elements = document.querySelectorAll<HTMLElement>(
    'main [class*="user-message"]'
  );

  for (const element of elements) {
    await saveMessage("user", element);
  }
}

// Temporary assistant detection using the original semantic selector.
// Our DOM investigation showed that the current interface doesn't
// expose this selector, so this is a compatibility fallback.
async function captureAssistantMessages(): Promise<void> {
  const elements = document.querySelectorAll<HTMLElement>(
    'main [data-chatgpt-assistant-response][data-final-response]'
  );

  for (const element of elements) {
    const contentElement = element.querySelector<HTMLElement>(
      "[data-response-body]"
    );

    if (!contentElement) continue;

    await saveMessage("assistant", contentElement);
  }
}

// Run a complete capture scan.
async function captureMessages(): Promise<void> {
  await captureUserMessages();
  await captureAssistantMessages();
}

let captureTimer: ReturnType<typeof setTimeout>;

function scheduleCapture(): void {
  clearTimeout(captureTimer);

  captureTimer = setTimeout(() => {
    void captureMessages();
  }, 1000);
}

// Observe changes to the conversation.
const observer = new MutationObserver(() => {
  scheduleCapture();
});

observer.observe(document.body, {
  childList: true,
  subtree: true,
  characterData: true
});

// Capture existing messages on initialization.
scheduleCapture();

console.log("[AI Relay] ChatGPT observer started");
