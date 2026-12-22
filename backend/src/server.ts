import { app } from "./app.ts";
import { env } from "./lib/env.ts";

app.listen(env.PORT, (error) => {
  if (error) {
    console.error(`Could not start on port ${env.PORT}:`, error.message);
    process.exit(1);
  }
  console.log(`InternTrack API running at http://localhost:${env.PORT}/api`);
});
