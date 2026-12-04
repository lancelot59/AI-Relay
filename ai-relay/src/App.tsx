
import { useEffect, useState } from "react";
import { getAllMessages } from "./shared/messages";
import type { Platform } from "./shared/types";
import "./App.css";

type DetectedPlatform = Platform | "unknown";

function App() {
  const [platform, setPlatform] = useState<DetectedPlatform>("unknown");
  const [copying, setCopying] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    async function detectCurrentTab() {
      const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true
      });

      const url = tabs[0]?.url;

      if (!url) return;

      if (url.startsWith("https://chatgpt.com") ||
          url.startsWith("https://chat.openai.com")) {
        setPlatform("chatgpt");
      } else if (url.startsWith("https://claude.ai")) {
        setPlatform("claude");
      } else if (url.startsWith("https://gemini.google.com")) {
        setPlatform("gemini");
      } else {
        setPlatform("unknown");
      }
    }

    detectCurrentTab();
  }, []);

  const platformNames: Record<DetectedPlatform, string> = {
    chatgpt: "ChatGPT",
    claude: "Claude",
    gemini: "Gemini",
    unknown: "Not detected"
  };

  async function copyPendingMessages() {
    if (platform === "unknown") return;

    setCopying(true);
    setStatusMessage("");

    try {
      // Retrieve all messages in chronological order.
      const messages = await getAllMessages();

      // Find the latest message originating from the destination platform.
      let lastPlatformMessageIndex = -1;

      for (let i = 0; i < messages.length; i++) {
        if (messages[i].sourcePlatform === platform) {
          lastPlatformMessageIndex = i;
        }
      }

      // Everything after that message is considered pending.
      const pendingMessages = messages.slice(lastPlatformMessageIndex + 1);

      if (pendingMessages.length === 0) {
        setStatusMessage("No pending messages to copy.");
        return;
      }

      // Format messages into one combined prompt.
      const formattedMessages = pendingMessages.map((message) => {
        const source = platformNames[message.sourcePlatform];
        const role =
          message.role === "user" ? "User" : "Assistant";

        return `[${source} - ${role}]\n${message.content}`;
      });

      const combinedPrompt = formattedMessages.join("\n\n---\n\n");

      // Copy the combined prompt to the clipboard.
      await navigator.clipboard.writeText(combinedPrompt);

      setStatusMessage(
        `Copied ${pendingMessages.length} messages to clipboard!`
      );
    } catch (error) {
      console.error("[AI Relay] Copy failed:", error);
      setStatusMessage("Failed to copy messages. Check console.");
    } finally {
      setCopying(false);
    }
  }

  return (
    <div className="container">
      <header>
        <div className="logo">
          <span className="logo-icon">↔</span>
          <h1>AI Relay</h1>
        </div>
        <span className="status">
          <span className="status-dot"></span>
          Active
        </span>
      </header>

      <section className="conversation">
        <span className="section-label">CURRENT TAB</span>
        <h2>{platformNames[platform]}</h2>
        <p>Platform detection active</p>
      </section>

      <section className="platforms">
        <h3>Supported platforms</h3>

        {(["chatgpt", "claude", "gemini"] as const).map((name) => (
          <div className="platform" key={name}>
            <span>{platformNames[name]}</span>
            <span className="platform-status">
              {platform === name ? "Current tab" : "Supported"}
            </span>
          </div>
        ))}
      </section>

      <section className="actions">
        <button
          className="primary-button"
          disabled={platform === "unknown" || copying}
          onClick={copyPendingMessages}
        >
          {copying ? "Copying..." : "Copy pending messages"}
        </button>

        {statusMessage && (
          <p className="status-message">{statusMessage}</p>
        )}

        <button className="secondary-button" disabled>
          View conversation log
        </button>
      </section>

      <footer>
        AI Relay · Prototype v0.1.1
      </footer>
    </div>
  );
}

export default App;
