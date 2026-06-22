import * as crypto from "crypto";

/**
 * Hash password using PBKDF2 with SHA-512
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

/**
 * Verify password matching PBKDF2 hash
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  try {
    const [salt, hash] = storedHash.split(":");
    if (!salt || !hash) return false;
    const checkHash = crypto.pbkdf2Sync(password, salt, 10000, 64, "sha512").toString("hex");
    return hash === checkHash;
  } catch {
    return false;
  }
}

/**
 * Helper to encode buffer to Base64Url string
 */
function base64url(buf: Buffer): string {
  return buf.toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

/**
 * Sign JWT token
 */
export function signJwt(payload: any, secret: string, expiresInSeconds: number): string {
  const header = { alg: "HS256", typ: "JWT" };
  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresAt = issuedAt + expiresInSeconds;
  
  const tokenPayload = {
    ...payload,
    iat: issuedAt,
    exp: expiresAt,
  };

  const headerStr = base64url(Buffer.from(JSON.stringify(header)));
  const payloadStr = base64url(Buffer.from(JSON.stringify(tokenPayload)));
  
  const signature = base64url(
    crypto.createHmac("sha256", secret)
      .update(`${headerStr}.${payloadStr}`)
      .digest()
  );
  
  return `${headerStr}.${payloadStr}.${signature}`;
}

/**
 * Verify and decode JWT token
 */
export function verifyJwt(token: string, secret: string): any {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [headerStr, payloadStr, signature] = parts;
    
    const expectedSignature = base64url(
      crypto.createHmac("sha256", secret)
        .update(`${headerStr}.${payloadStr}`)
        .digest()
    );
    
    if (signature !== expectedSignature) return null;
    
    const payload = JSON.parse(Buffer.from(payloadStr, "base64").toString("utf8"));
    if (payload.exp && Math.floor(Date.now() / 1000) > payload.exp) {
      return null; // Expired
    }
    
    return payload;
  } catch {
    return null;
  }
}
