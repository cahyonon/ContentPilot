import { Injectable } from "@nestjs/common";
import * as crypto from "crypto";

interface StateEntry {
  userId: string;
  expiresAt: number;
}

@Injectable()
export class OAuthStateService {
  private readonly states = new Map<string, StateEntry>();

  constructor() {
    // Periodically clean up expired keys to prevent memory leaks in long-running processes
    setInterval(() => this.cleanup(), 60000);
  }

  generate(userId: string): string {
    const state = crypto.randomBytes(32).toString("hex");
    const ttl = 10 * 60 * 1000; // 10 minutes TTL
    this.states.set(state, {
      userId,
      expiresAt: Date.now() + ttl,
    });
    return state;
  }

  validate(state: string, userId: string): boolean {
    const entry = this.states.get(state);
    if (!entry) {
      return false;
    }
    if (entry.expiresAt < Date.now()) {
      this.states.delete(state);
      return false;
    }
    return entry.userId === userId;
  }

  consume(state: string, userId: string): boolean {
    const isValid = this.validate(state, userId);
    this.states.delete(state); // Enforce single-use (one-time consumption)
    return isValid;
  }

  private cleanup() {
    const now = Date.now();
    for (const [state, entry] of this.states.entries()) {
      if (entry.expiresAt < now) {
        this.states.delete(state);
      }
    }
  }
}
