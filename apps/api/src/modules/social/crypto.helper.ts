import * as crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;

function getKeys(): string[] {
  const keys: string[] = [];
  if (process.env.SOCIAL_TOKEN_SECRET) {
    keys.push(process.env.SOCIAL_TOKEN_SECRET);
  }
  if (process.env.SOCIAL_TOKEN_SECRET_PREVIOUS) {
    keys.push(process.env.SOCIAL_TOKEN_SECRET_PREVIOUS);
  }
  // Fallback key if none configured
  if (keys.length === 0) {
    keys.push(process.env.ENCRYPTION_KEY || "devkeydevelopmentkeydevelopmentk");
  }
  return keys;
}

export function encrypt(text: string): string {
  if (!text) return "";
  const keys = getKeys();
  const primaryKey = keys[0];
  if (primaryKey.length !== 32) {
    throw new Error("Encryption key must be exactly 32 bytes (256 bits)");
  }
  
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(primaryKey), iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag().toString("hex");
  return `${iv.toString("hex")}:${authTag}:${encrypted}`;
}

export function decrypt(text: string): string {
  if (!text) return "";
  const parts = text.split(":");
  if (parts.length < 3) {
    throw new Error("Invalid GCM encrypted payload structure");
  }
  const iv = Buffer.from(parts[0], "hex");
  const authTag = Buffer.from(parts[1], "hex");

  const keys = getKeys();
  let lastError: any = null;

  for (const key of keys) {
    try {
      if (key.length !== 32) {
        continue;
      }
      const decipher = crypto.createDecipheriv(ALGORITHM, Buffer.from(key), iv);
      decipher.setAuthTag(authTag);
      let decrypted = decipher.update(parts[2], "hex", "utf8");
      decrypted += decipher.final("utf8");
      return decrypted;
    } catch (err) {
      lastError = err;
    }
  }
  throw new Error(`Decryption failed: ${lastError?.message || "Invalid credentials or key mismatch"}`);
}
