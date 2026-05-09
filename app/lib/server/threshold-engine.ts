import { getPrisma } from "./prisma";
import type { TelemetryPoint } from "../telemetry";
import { publishAlert } from "./sse-bus";

// Haversine formula to calculate distance in meters
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in meters
  const toRad = (value: number) => (value * Math.PI) / 180;
  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δφ = toRad(lat2 - lat1);
  const Δλ = toRad(lon2 - lon1);

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

function isValidCoordinate(lat: number, lng: number): boolean {
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

/**
 * Checks a telemetry point against defined thresholds and creates alerts if necessary.
 * 
 * Logic:
 * - value > maxCrit OR value < minCrit => severity: "CRITICAL"
 * - value > maxWarn OR value < minWarn (but not critical) => severity: "WARNING"
 */
export async function processTelemetryAlerts(telemetry: TelemetryPoint) {
  const prisma = getPrisma();
  
  // Fetch all thresholds to check against
  const thresholds = await prisma.threshold.findMany();
  const alerts = [];

  const metricsToCheck: { metric: string; field: "ph" | "temp" | "gas"; name: string }[] = [
    { metric: "ph", field: "ph", name: "pH" },
    { metric: "suhu", field: "temp", name: "Temperature" },
    { metric: "amonia", field: "gas", name: "Gas/Ammonia" },
  ];

  for (const { metric, field, name } of metricsToCheck) {
    const value = telemetry[field];
    if (value === undefined || value === null) continue;

    // Find threshold for this metric
    const threshold = thresholds.find((t) => t.metric === metric);
    if (!threshold) continue;

    let severity: "CRITICAL" | "WARNING" | null = null;
    let limitLabel = "";

    // Check CRITICAL first (highest priority)
    if (value > threshold.maxCrit) {
      severity = "CRITICAL";
      limitLabel = `> ${threshold.maxCrit.toFixed(1)}`;
    } else if (value < threshold.minCrit) {
      severity = "CRITICAL";
      limitLabel = `< ${threshold.minCrit.toFixed(1)}`;
    } 
    // Then check WARNING
    else if (value > threshold.maxWarn) {
      severity = "WARNING";
      limitLabel = `> ${threshold.maxWarn.toFixed(1)}`;
    } else if (value < threshold.minWarn) {
      severity = "WARNING";
      limitLabel = `< ${threshold.minWarn.toFixed(1)}`;
    }

    if (severity) {
      const alert = await prisma.alert.create({
        data: {
          sensorId: telemetry.sensorId,
          metric: metric,
          value: value,
          threshold: limitLabel,
          severity: severity,
        },
      });
      
      // Publish to SSE bus
      publishAlert(alert);
      
      alerts.push(alert);
    }
  }

  // Geofence check
  try {
    const settings = await prisma.systemSetting.findUnique({
      where: { id: "singleton" },
    });

    if (settings?.geofenceActive && telemetry.lat !== undefined && telemetry.lng !== undefined) {
      if (isValidCoordinate(telemetry.lat, telemetry.lng)) {
        const device = await prisma.device.findUnique({
          where: { id: telemetry.sensorId },
        });

        if (device && isValidCoordinate(device.refLat, device.refLng)) {
          const distance = calculateDistance(
            device.refLat,
            device.refLng,
            telemetry.lat,
            telemetry.lng
          );

          if (distance > settings.geofenceRadius) {
            const alert = await prisma.alert.create({
              data: {
                sensorId: telemetry.sensorId,
                metric: "gps",
                value: distance,
                threshold: `> ${settings.geofenceRadius}m`,
                severity: "CRITICAL",
              },
            });

            publishAlert(alert);
            alerts.push(alert);
          }
        }
      }
    }
  } catch (err) {
    console.error("Geofence check error:", err);
  }

  return alerts;
}
