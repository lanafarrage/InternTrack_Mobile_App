import { z } from "zod";
import { APPLICATION_STATUSES } from "../types/application";

export const applicationSchema = z.object({
  company: z
    .string()
    .trim()
    .min(2, "Company must be at least 2 characters")
    .max(100, "Company must be 100 characters or less"),
  position: z
    .string()
    .trim()
    .min(2, "Position must be at least 2 characters")
    .max(100, "Position must be 100 characters or less"),
  status: z.enum(APPLICATION_STATUSES),
  location: z
    .string()
    .trim()
    .min(2, "Location must be at least 2 characters")
    .max(100, "Location must be 100 characters or less"),
  // "" means no deadline. z.iso.date() also rejects dates such as 2026-02-31.
  deadline: z
    .string()
    .trim()
    .pipe(z.literal("").or(z.iso.date("Use a real date, e.g. 2027-01-15"))),
  notes: z.string().trim().max(300, "Notes must be 300 characters or less"),
});

export type ApplicationInput = z.infer<typeof applicationSchema>;
