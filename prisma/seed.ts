import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../app/lib/server/auth";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await hashPassword("admin123");

  await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      passwordHash,
      role: "admin",
    },
  });

  console.log("Seeded admin user");

  const thresholds = [
    { metric: "ph", minWarn: 6.0, maxWarn: 8.5, minCrit: 5.0, maxCrit: 9.5 },
    { metric: "suhu", minWarn: 20.0, maxWarn: 30.0, minCrit: 15.0, maxCrit: 35.0 },
    { metric: "amonia", minWarn: 0.0, maxWarn: 25.0, minCrit: 0.0, maxCrit: 50.0 },
  ];

  for (const t of thresholds) {
    await prisma.threshold.upsert({
      where: { metric: t.metric },
      update: {},
      create: t,
    });
  }

  console.log(`Seeded ${thresholds.length} threshold defaults`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });