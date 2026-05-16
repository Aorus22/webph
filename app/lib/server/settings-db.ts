import { getPrisma } from "./prisma";

export async function getSettings() {
  const prisma = getPrisma();
  const settings = await prisma.systemSetting.findUnique({
    where: { id: "singleton" },
  });

  if (!settings) {
    return prisma.systemSetting.create({
      data: { id: "singleton" },
    });
  }

  return settings;
}

export async function updateSettings(data: any) {
  const prisma = getPrisma();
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

export async function createDevice(data: {
  id: string;
  name: string;
  location?: string;
  isSimulationMachine?: boolean;
  simulationInterval?: number;
  refLat?: number;
  refLng?: number;
}) {
  const prisma = getPrisma();
  return prisma.device.create({
    data: {
      id: data.id,
      name: data.name,
      location: data.location ?? "Unknown",
      isSimulationMachine: data.isSimulationMachine ?? false,
      simulationInterval: data.simulationInterval ?? 3600,
      refLat: data.refLat ?? 0,
      refLng: data.refLng ?? 0,
    },
  });
}
