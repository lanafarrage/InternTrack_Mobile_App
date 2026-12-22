import type { ErrorRequestHandler, RequestHandler } from "express";
import { HttpError } from "../lib/httpError.ts";

export const notFound: RequestHandler = (req) => {
  throw new HttpError(404, `No route for ${req.method} ${req.path}`);
};

// Every error leaves the API in the same shape: { error: { message, fields? } }
export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof HttpError) {
    res.status(err.status).json({ error: { message: err.message, fields: err.fields } });
    return;
  }
  // Raised by express.json() for malformed or oversized bodies.
  if (err?.type === "entity.parse.failed") {
    res.status(400).json({ error: { message: "The request body is not valid JSON." } });
    return;
  }
  if (err?.type === "entity.too.large") {
    res.status(413).json({ error: { message: "The request body is too large." } });
    return;
  }

  // Details go to the server log only, never to the client.
  console.error(err);
  res.status(500).json({ error: { message: "Something went wrong. Please try again." } });
};
