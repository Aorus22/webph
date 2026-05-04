import { getPrisma } from "./prisma";
import type { TelemetryPoint } from "../telemetry";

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

  const metricsToCheck = [
    { key: "ph" as const, name: "pH" },
    { key: "temp" as const, name: "Temperature" },
    { key: "gas" as const, name: "Gas/Ammonia" },
  ];

  for (const { key, name } of metricsToCheck) {
    const value = telemetry[key];
    if (value === undefined || value === null) continue;

    // Find threshold for this metric
    const threshold = thresholds.find((t) => t.metric === key);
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
          metric: key,
          value: value,
          threshold: limitLabel,
          severity: severity,
        },
      });
      alerts.push(alert);
    }
  }

  return alerts;
}
