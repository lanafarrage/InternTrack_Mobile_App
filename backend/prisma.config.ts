import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  // Not env(): that throws when unset, and "prisma generate" does not need a database.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
