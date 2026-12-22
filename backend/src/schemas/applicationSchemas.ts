import { z } from "zod";
import { ApplicationStatus } from "../generated/prisma/enums.ts";

const requiredText = (label: string) =>
  z
    .string(`${label} is required`)
    .trim()
    .min(2, `${label} must be at least 2 characters`)
    .max(100, `${label} must be 100 characters or less`);

const DATE_MESSAGE = "Use a real date in the format YYYY-MM-DD";

// Used for both create and update: the form always sends every field.
// userId is not accepted here; the owner always comes from the token.
export const applicationSchema = z.object({
  company: requiredText("Company"),
  position: requiredText("Position"),
  location: requiredText("Location"),
  status: z.enum(ApplicationStatus, "Choose a valid status"),
  // "" means no deadline. z.iso.date() also rejects dates such as 2026-02-31.
  deadline: z.union([z.literal(""), z.iso.date(DATE_MESSAGE)], DATE_MESSAGE),
  notes: z
    .string("Notes must be text")
    .trim()
    .max(300, "Notes must be 300 characters or less"),
});

export const idSchema = z.uuid();
