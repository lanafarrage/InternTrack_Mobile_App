import bcrypt from "bcrypt";
import { Router } from "express";
import { Prisma } from "../generated/prisma/client.ts";
import { HttpError } from "../lib/httpError.ts";
import { prisma } from "../lib/prisma.ts";
import { createToken } from "../lib/token.ts";
import { validateBody } from "../middleware/validateBody.ts";
import { loginSchema, registerSchema } from "../schemas/authSchemas.ts";

const SALT_ROUNDS = 10;
// Compared against when the email is unknown, so both failures take equally long.
const UNUSED_HASH = bcrypt.hashSync("no-such-user", SALT_ROUNDS);

export const authRouter = Router();

// Only these fields are ever sent back. passwordHash is never included.
function publicUser(user: { id: string; name: string; email: string }) {
  return { id: user.id, name: user.name, email: user.email };
}

authRouter.post("/register", validateBody(registerSchema), async (req, res) => {
  const { name, email, password } = req.body;
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    const user = await prisma.user.create({ data: { name, email, passwordHash } });
    res.status(201).json({ data: { token: createToken(user.id), user: publicUser(user) } });
  } catch (err) {
    // P2002 = unique constraint failed: the email is already registered.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      const message = "An account with this email already exists.";
      throw new HttpError(409, message, { email: message });
    }
    throw err;
  }
});

authRouter.post("/login", validateBody(loginSchema), async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  const matches = await bcrypt.compare(password, user?.passwordHash ?? UNUSED_HASH);

  // Same message for both cases, so nobody can test which emails have accounts.
  if (!user || !matches) {
    throw new HttpError(401, "Incorrect email or password.");
  }
  res.json({ data: { token: createToken(user.id), user: publicUser(user) } });
});
