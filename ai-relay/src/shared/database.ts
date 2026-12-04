
import Dexie, { type Table } from "dexie";
import type { Message, PlatformState, Platform } from "./types";

class AIRelayDatabase extends Dexie {
  messages!: Table<Message, string>;
  platformStates!: Table<PlatformState, Platform>;

  constructor() {
    super("AIRelayDatabase");

    this.version(1).stores({
      messages: "&id, sourcePlatform, timestamp, sourceUrl",
      platformStates: "&platform"
    });
  }
}

export const db = new AIRelayDatabase();
