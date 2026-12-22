import type { RequestHandler } from "express";
import { HttpError } from "../lib/httpError.ts";
import { prisma } from "../lib/prisma.ts";
import { readToken } from "../lib/token.ts";

// Expects "Authorization: Bearer <token>" and stores the user id in res.locals.
export const requireAuth: RequestHandler = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");
  if (scheme !== "Bearer" || !token) {
    throw new HttpError(401, "You must be logged in.");
  }

  const userId = readToken(token);
  // The account may have been deleted after the token was issued.
  const user = userId
    ? await prisma.user.findUnique({ where: { id: userId }, select: { id: true } })
    : null;
  if (!user) {
    throw new HttpError(401, "Your session has expired. Please log in again.");
  }

  res.locals.userId = user.id;
  next();
};
