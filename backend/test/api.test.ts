import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { app } from "../src/app.ts";
import { prisma } from "../src/lib/prisma.ts";

// Runs the real API against the configured database with throwaway accounts,
// which are deleted at the end.
const run = Date.now();
const emailA = `a-${run}@test.example`;
const emailB = `b-${run}@test.example`;
const input = {
  company: "Acme", position: "Intern", location: "Beirut",
  status: "Applied", deadline: "2027-03-01", notes: "",
};

let base = "";
let server: ReturnType<typeof app.listen>;
let tokenA = "";
let tokenB = "";
let id = "";

async function call(method: string, path: string, body?: unknown, token?: string) {
  const res = await fetch(base + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
  return { status: res.status, json: await res.json() };
}

before(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => resolve());
  });
  base = `http://localhost:${(server.address() as AddressInfo).port}/api`;
});

after(async () => {
  await prisma.user.deleteMany({ where: { email: { in: [emailA, emailB] } } });
  await prisma.$disconnect();
  server.close();
});

test("register validates, hashes the password and rejects duplicates", async () => {
  const bad = await call("POST", "/auth/register", { name: "A", email: "nope", password: "1" });
  assert.equal(bad.status, 400);
  assert.deepEqual(Object.keys(bad.json.error.fields).sort(), ["email", "name", "password"]);

  const a = await call("POST", "/auth/register", { name: "Aya", email: emailA.toUpperCase(), password: "secret1" });
  assert.equal(a.status, 201);
  assert.equal(a.json.data.user.email, emailA);
  assert.ok(!JSON.stringify(a.json).toLowerCase().includes("hash"));
  tokenA = a.json.data.token;

  const row = await prisma.user.findUniqueOrThrow({ where: { email: emailA } });
  assert.match(row.passwordHash, /^\$2b\$10\$/);

  const again = await call("POST", "/auth/register", { name: "Aya", email: emailA, password: "secret1" });
  assert.equal(again.status, 409);

  const b = await call("POST", "/auth/register", { name: "Bilal", email: emailB, password: "secret2" });
  tokenB = b.json.data.token;
});

test("login accepts only the right password", async () => {
  assert.equal((await call("POST", "/auth/login", { email: emailA, password: "wrong" })).status, 401);
  assert.equal((await call("POST", "/auth/login", { email: `x${emailA}`, password: "secret1" })).status, 401);
  const ok = await call("POST", "/auth/login", { email: emailA, password: "secret1" });
  assert.equal(ok.status, 200);
  assert.ok(ok.json.data.token);
});

test("protected routes need a valid token", async () => {
  assert.equal((await call("GET", "/applications")).status, 401);
  assert.equal((await call("GET", "/applications", undefined, "garbage")).status, 401);
  assert.equal((await call("GET", "/applications", undefined, tokenA.slice(0, -3) + "abc")).status, 401);
});

test("create, list, read and update", async () => {
  const bad = await call("POST", "/applications", { ...input, status: "Maybe", deadline: "2027-02-31" }, tokenA);
  assert.equal(bad.status, 400);
  assert.deepEqual(Object.keys(bad.json.error.fields).sort(), ["deadline", "status"]);
  assert.match(bad.json.error.fields.deadline, /real date/);

  const created = await call("POST", "/applications", { ...input, userId: "someone-else" }, tokenA);
  assert.equal(created.status, 201);
  assert.equal(created.json.data.deadline, "2027-03-01");
  id = created.json.data.id;

  const list = await call("GET", "/applications", undefined, tokenA);
  assert.equal(list.json.data.length, 1);

  const updated = await call("PUT", `/applications/${id}`, { ...input, company: "Changed", deadline: "" }, tokenA);
  assert.equal(updated.status, 200);
  const read = await call("GET", `/applications/${id}`, undefined, tokenA);
  assert.equal(read.json.data.company, "Changed");
  assert.equal(read.json.data.deadline, "");
});

test("another user cannot read, edit or delete the record", async () => {
  assert.equal((await call("GET", `/applications/${id}`, undefined, tokenB)).status, 403);
  assert.equal((await call("PUT", `/applications/${id}`, { ...input, company: "Hacked" }, tokenB)).status, 403);
  assert.equal((await call("DELETE", `/applications/${id}`, undefined, tokenB)).status, 403);
  assert.equal((await call("GET", "/applications", undefined, tokenB)).json.data.length, 0);
  assert.equal((await call("GET", `/applications/${id}`, undefined, tokenA)).json.data.company, "Changed");
});

test("delete, missing records and bad requests", async () => {
  assert.equal((await call("DELETE", `/applications/${id}`, undefined, tokenA)).status, 200);
  assert.deepEqual((await call("GET", "/applications", undefined, tokenA)).json.data, []);
  assert.equal((await call("GET", `/applications/${id}`, undefined, tokenA)).status, 404);
  assert.equal((await call("GET", "/applications/not-an-id", undefined, tokenA)).status, 404);
  assert.equal((await call("POST", "/auth/login", "{broken")).status, 400);
  assert.equal((await call("GET", "/nothing")).status, 404);
});

test("a token stops working when its account is deleted", async () => {
  await prisma.user.delete({ where: { email: emailB } });
  assert.equal((await call("GET", "/applications", undefined, tokenB)).status, 401);
});
