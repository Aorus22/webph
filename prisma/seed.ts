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

  await prisma.systemSetting.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      orgName: "Tanah Air Digital",
      mainLocation: "Warehouse A",
    },
  });

  console.log("Seeded default system settings");

  const devices = [
    { id: "1042", name: "BioBox #1042", location: "Warehouse A", refLat: -7.5561, refLng: 110.8317 },
    { id: "2043", name: "BioBox #2043", location: "Warehouse A", refLat: -7.5572, refLng: 110.8325 },
    { id: "9001", name: "BioBox #9001", location: "Warehouse B", refLat: -7.5590, refLng: 110.8340 },
  ];

  for (const d of devices) {
    await prisma.device.upsert({
      where: { id: d.id },
      update: {
        name: d.name,
        location: d.location,
        refLat: d.refLat,
        refLng: d.refLng,
        isSimulationMachine: d.id === "9001",
        simulationInterval: d.id === "9001" ? 3600 : undefined,
      },
      create: { ...d, isSimulationMachine: d.id === "9001", simulationInterval: d.id === "9001" ? 3600 : 3600 },
    });
  }

  console.log(`Seeded ${devices.length} devices`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });