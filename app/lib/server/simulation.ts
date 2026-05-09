import { getPrisma } from "./prisma";
import { nextMockPoint } from "./mock-telemetry";
import { insertTelemetryIfChanged } from "./telemetry-db";
import { publishTelemetry } from "./sse-bus";
import { processTelemetryAlerts } from "./threshold-engine";

let simulationInterval: NodeJS.Timeout | null = null;

export async function isSimulationActive(): Promise<boolean> {
  const prisma = getPrisma();
  const settings = await prisma.systemSetting.findUnique({
    where: { id: "singleton" },
    select: { simulationActive: true },
  });
  return settings?.simulationActive ?? false;
}

export async function findSimulationMachines(): Promise<{ id: string; refLat: number; refLng: number }[]> {
  const prisma = getPrisma();
  const devices = await prisma.device.findMany({
    where: { isSimulationMachine: true, isActive: true },
    select: { id: true, refLat: true, refLng: true },
  });
  return devices;
}

export async function runSimulationTick(): Promise<void> {
  const active = await isSimulationActive();
  if (!active) return;

  const devices = await findSimulationMachines();
  if (devices.length === 0) return;

  for (const device of devices) {
    const point = nextMockPoint(device.id, { lat: device.refLat, lng: device.refLng });
    const payload = {
      ph: point.ph,
      temp: point.temp,
      gas: point.gas,
      lat: point.lat,
      lng: point.lng,
      freshness: point.freshness,
      condition: point.condition,
      status: point.status,
    };

    const result = await insertTelemetryIfChanged(device.id, payload);
    if (result.stored && result.entry) {
      publishTelemetry(result.entry);
      await processTelemetryAlerts(result.entry);
    }
  }
}

export function ensureSimulationRunner(): void {
  if (simulationInterval) return;
  simulationInterval = setInterval(runSimulationTick, 5000);
}

export function stopSimulationRunner(): void {
  if (simulationInterval) {
    clearInterval(simulationInterval);
    simulationInterval = null;
  }
}

export async function toggleSimulation(active: boolean): Promise<void> {
  const prisma = getPrisma();
  await prisma.systemSetting.update({
    where: { id: "singleton" },
    data: { simulationActive: active },
  });

  if (active) {
    ensureSimulationRunner();
  } else {
    stopSimulationRunner();
  }
}

ensureSimulationRunner();
