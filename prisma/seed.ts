import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { STARTER_CATEGORIES } from "../src/lib/starter-categories";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const email = "demo@example.com";
  const passwordHash = await bcrypt.hash("demo-password", 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, name: "Demo User", passwordHash },
  });

  for (const category of STARTER_CATEGORIES) {
    await prisma.category.upsert({
      where: { userId_name: { userId: user.id, name: category.name } },
      update: {},
      create: { ...category, userId: user.id },
    });
  }

  const targets = [
    { periodType: "DAILY", amountCents: 5000 },
    { periodType: "WEEKLY", amountCents: 30000 },
    { periodType: "MONTHLY", amountCents: 120000 },
  ] as const;

  for (const target of targets) {
    const existing = await prisma.budgetTarget.findFirst({
      where: { userId: user.id, periodType: target.periodType, categoryId: null },
    });
    if (!existing) {
      await prisma.budgetTarget.create({
        data: { ...target, userId: user.id },
      });
    }
  }

  console.log(`Seeded user ${email} (password: demo-password)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
