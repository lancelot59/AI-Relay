
export type Platform = "chatgpt" | "claude" | "gemini";

export type MessageRole = "user" | "assistant";

export interface Message {
  id: string;
  sourcePlatform: Platform;
  role: MessageRole;
  content: string;
  timestamp: number;
  sourceUrl: string;
}

export interface PlatformState {
  platform: Platform;
  lastTransferredMessageId: string | null;
}
