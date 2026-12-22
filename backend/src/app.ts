import cors from "cors";
import express from "express";
import { errorHandler, notFound } from "./middleware/errorHandler.ts";
import { applicationsRouter } from "./routes/applications.ts";
import { authRouter } from "./routes/auth.ts";

export const app = express();

app.disable("x-powered-by");
app.use(cors());
app.use(express.json({ limit: "20kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ data: { status: "ok" } });
});
app.use("/api/auth", authRouter);
app.use("/api/applications", applicationsRouter);

// These two must stay last.
app.use(notFound);
app.use(errorHandler);
