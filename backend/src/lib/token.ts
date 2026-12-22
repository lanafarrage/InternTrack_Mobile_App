import jwt from "jsonwebtoken";
import { env } from "./env.ts";

export function createToken(userId: string): string {
  return jwt.sign({}, env.JWT_SECRET, {
    subject: userId,
    expiresIn: "7d",
    algorithm: "HS256",
  });
}

// Returns the user id, or null if the token is invalid or expired.
export function readToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });
    return typeof payload === "object" ? payload.sub ?? null : null;
  } catch {
    return null;
  }
}
