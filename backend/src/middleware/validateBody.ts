import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { HttpError } from "../lib/httpError.ts";

// Checks req.body against a Zod schema and replaces it with the cleaned values.
export function validateBody(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      const fields: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const field = String(issue.path[0] ?? "body");
        fields[field] ??= issue.message; // keep the first message per field
      }
      throw new HttpError(400, "Please check the highlighted fields.", fields);
    }
    req.body = result.data;
    next();
  };
}
