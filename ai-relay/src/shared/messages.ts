
import { db } from "./database";
import type { Message, Platform } from "./types";

export async function saveMessage(
  message: Message
): Promise<void> {
  await db.messages.put(message);
}

export async function getAllMessages(): Promise<Message[]> {
  return db.messages.orderBy("timestamp").toArray();
}

export async function getMessagesFromPlatform(
  platform: Platform
): Promise<Message[]> {
  return db.messages
    .where("sourcePlatform")
    .equals(platform)
    .toArray();
}

export async function getMessageCount(): Promise<number> {
  return db.messages.count();
}
