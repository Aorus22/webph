import { getPrisma } from "./prisma";

export async function getSettings() {
  const prisma = getPrisma();
  const settings = await prisma.systemSetting.findUnique({
    where: { id: "singleton" },
  });
  
  if (!settings) {
    // Fallback if seed didn't run or entry was deleted
    return prisma.systemSetting.create({
      data: { id: "singleton" },
    });
  }
  
  return settings;
}

export async function updateSettings(data: any) {
  const prisma = getPrisma();
  // Filter out id and updatedAt if they somehow leaked in
  const { id, updatedAt, ...rest } = data;
  return prisma.systemSetting.update({
    where: { id: "singleton" },
    data: rest,
  });
}

export async function findAllDevices() {
  const prisma = getPrisma();
  return prisma.device.findMany({
    orderBy: { id: "asc" },
  });
}

export async function updateDevice(id: string, data: any) {
  const prisma = getPrisma();
  const { id: _, createdAt, updatedAt, ...rest } = data;
  return prisma.device.update({
    where: { id },
    data: rest,
  });
}
