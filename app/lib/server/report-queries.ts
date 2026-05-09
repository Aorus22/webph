import { getPrisma } from "./prisma";

export interface ReportDataItem {
  sensorId: string;
  avgPh: number;
  avgTemp: number;
  avgGas: number;
  alertCount: number;
  latestStatus: string;
  latestLat: number;
  latestLng: number;
  deviceLocation: string;
  deviceName: string;
}

export async function getReportData(startDate: Date, endDate: Date): Promise<ReportDataItem[]> {
  const prisma = getPrisma();

  const aggregations = await prisma.telemetryHistory.groupBy({
    by: ['sensorId'],
    _avg: {
      ph: true,
      temp: true,
      gas: true,
    },
    where: {
      createdAt: {
        gte: startDate,
        lte: endDate,
      },
    },
  });

  const alertCounts = await prisma.alert.groupBy({
    by: ['sensorId'],
    _count: {
      _all: true,
    },
    where: {
      createdAt: {
        gte: startDate,
        lte: endDate,
      },
    },
  });

  const allDevices = await prisma.device.findMany({
    select: { id: true, name: true, location: true },
  });
  const deviceMap = new Map(allDevices.map((d) => [d.id, d]));

  const reportData = await Promise.all(aggregations.map(async (agg) => {
    const sensorId = agg.sensorId;
    const device = deviceMap.get(sensorId);

    const latest = await prisma.telemetryHistory.findFirst({
      where: { sensorId },
      orderBy: { createdAt: 'desc' },
    });

    const alertCountObj = alertCounts.find(ac => ac.sensorId === sensorId);

    return {
      sensorId,
      avgPh: agg._avg.ph || 0,
      avgTemp: agg._avg.temp || 0,
      avgGas: agg._avg.gas || 0,
      alertCount: alertCountObj?._count._all || 0,
      latestStatus: latest?.status || 'Unknown',
      latestLat: latest?.lat || 0,
      latestLng: latest?.lng || 0,
      deviceLocation: device?.location || 'Unknown',
      deviceName: device?.name || sensorId,
    };
  }));

  return reportData;
}
