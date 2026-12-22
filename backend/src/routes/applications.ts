import { Router } from "express";
import type { z } from "zod";
import type { Application } from "../generated/prisma/client.ts";
import { HttpError } from "../lib/httpError.ts";
import { prisma } from "../lib/prisma.ts";
import { requireAuth } from "../middleware/requireAuth.ts";
import { validateBody } from "../middleware/validateBody.ts";
import { applicationSchema, idSchema } from "../schemas/applicationSchemas.ts";

export const applicationsRouter = Router();

// Every route below needs a valid token.
applicationsRouter.use(requireAuth);

function toJson(app: Application) {
  return {
    id: app.id,
    company: app.company,
    position: app.position,
    location: app.location,
    status: app.status,
    deadline: app.deadline ? app.deadline.toISOString().slice(0, 10) : "",
    notes: app.notes,
    createdAt: app.createdAt.toISOString(),
    updatedAt: app.updatedAt.toISOString(),
  };
}

function toRow(input: z.infer<typeof applicationSchema>) {
  return { ...input, deadline: input.deadline ? new Date(input.deadline) : null };
}

// The ownership check: loads a record and makes sure it belongs to this user.
async function findOwned(id: string, userId: string): Promise<Application> {
  const app = idSchema.safeParse(id).success
    ? await prisma.application.findUnique({ where: { id } })
    : null;
  if (!app) throw new HttpError(404, "Application not found.");
  if (app.userId !== userId) {
    throw new HttpError(403, "You do not have access to this application.");
  }
  return app;
}

applicationsRouter.get("/", async (_req, res) => {
  const apps = await prisma.application.findMany({
    where: { userId: res.locals.userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
  res.json({ data: apps.map(toJson) });
});

applicationsRouter.get("/:id", async (req, res) => {
  res.json({ data: toJson(await findOwned(req.params.id, res.locals.userId)) });
});

applicationsRouter.post("/", validateBody(applicationSchema), async (req, res) => {
  const app = await prisma.application.create({
    data: { ...toRow(req.body), userId: res.locals.userId },
  });
  res.status(201).json({ data: toJson(app) });
});

applicationsRouter.put("/:id", validateBody(applicationSchema), async (req, res) => {
  const { id } = await findOwned(String(req.params.id), res.locals.userId);
  const app = await prisma.application.update({ where: { id }, data: toRow(req.body) });
  res.json({ data: toJson(app) });
});

applicationsRouter.delete("/:id", async (req, res) => {
  const { id } = await findOwned(req.params.id, res.locals.userId);
  await prisma.application.delete({ where: { id } });
  res.json({ data: { id } });
});
