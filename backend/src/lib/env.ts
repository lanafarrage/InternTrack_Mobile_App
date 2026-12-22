import "dotenv/config";
import { z } from "zod";

// Fail at startup, with a clear message, if the configuration is missing.
const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  JWT_SECRET: z
    .string()
    .min(32, "JWT_SECRET must be at least 32 characters")
    .refine((value) => !value.startsWith("replace-with"), "Set your own JWT_SECRET"),
  PORT: z.coerce.number().int().positive().default(4000),
});

const result = envSchema.safeParse(process.env);
if (!result.success) {
  console.error("Invalid configuration. Check backend/.env:");
  for (const issue of result.error.issues) {
    console.error(`  ${issue.path.join(".")}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = result.data;
