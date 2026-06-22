import { Injectable } from "@nestjs/common";
import { scryptSync, randomBytes, timingSafeEqual } from "crypto";

@Injectable()
export class PasswordService {
  private readonly saltRounds = 12;

  async hash(password: string): Promise<string> {
    const salt = randomBytes(16).toString("hex");
    const derivedKey = scryptSync(password, salt, 64);
    return `${salt}:${derivedKey.toString("hex")}`;
  }

  async verify(password: string, hash: string): Promise<boolean> {
    try {
      const [salt, key] = hash.split(":");
      if (!salt || !key) return false;
      const keyBuffer = Buffer.from(key, "hex");
      const derivedKey = scryptSync(password, salt, 64);
      return timingSafeEqual(keyBuffer, derivedKey);
    } catch {
      return false;
    }
  }
}
