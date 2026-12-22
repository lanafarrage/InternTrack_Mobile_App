import bcrypt from "bcrypt";
import { prisma } from "../src/lib/prisma.ts";

// Two demo accounts for testing. Safe to run again: existing data is left alone.
const demoUsers = [
  {
    name: "Sara",
    email: "student@interntrack.com",
    password: "intern123",
    applications: [
      { company: "Google", position: "Software Engineering Intern", status: "Applied", location: "Remote", deadline: new Date("2027-02-01"), notes: "Referred by a classmate." },
      { company: "Spotify", position: "Mobile Developer Intern", status: "Interview", location: "Stockholm", deadline: new Date("2027-01-30"), notes: "Technical interview next week." },
      { company: "Anghami", position: "React Native Intern", status: "Accepted", location: "Beirut", notes: "Starts in January." },
      { company: "Microsoft", position: "Data Analyst Intern", status: "Interested", location: "Dubai", deadline: new Date("2027-02-10") },
      { company: "Meta", position: "Product Design Intern", status: "Rejected", location: "London", notes: "Try again next cycle." },
    ],
  },
  {
    name: "Omar",
    email: "omar@interntrack.com",
    password: "intern123",
    applications: [
      { company: "Careem", position: "Backend Intern", status: "Applied", location: "Dubai", deadline: new Date("2027-01-25") },
    ],
  },
] as const;

for (const { applications, password, ...user } of demoUsers) {
  const exists = await prisma.user.findUnique({ where: { email: user.email } });
  if (exists) {
    console.log(`${user.email} already exists, skipped`);
    continue;
  }
  await prisma.user.create({
    data: {
      ...user,
      passwordHash: await bcrypt.hash(password, 10),
      applications: { create: [...applications] },
    },
  });
  console.log(`Created ${user.email} with ${applications.length} application(s)`);
}
await prisma.$disconnect();
