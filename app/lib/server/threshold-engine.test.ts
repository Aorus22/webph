import { test } from 'node:test';
import assert from 'node:assert';
import { getPrisma } from './prisma';
// @ts-ignore
import { processTelemetryAlerts } from './threshold-engine';

test('processTelemetryAlerts should detect breaches', async () => {
  // Mock telemetry data
  const telemetry = {
    id: 1,
    sensorId: '1042',
    ph: 4.0, // Should breach min ph
    temp: 25.0,
    gas: 10.0,
    lat: 0,
    lng: 0,
    freshness: 1,
    condition: 'Good',
    status: 'Active',
    createdAt: new Date().toISOString()
  };

  const alerts = await processTelemetryAlerts(telemetry);
  
  assert.ok(Array.isArray(alerts));
  assert.ok(alerts.length > 0);
  assert.strictEqual(alerts[0].metric, 'ph');
  assert.strictEqual(alerts[0].severity, 'CRITICAL');
});

test('processTelemetryAlerts should detect geofence violations', async () => {
  const prisma = getPrisma();
  
  // Setup setting and device for geofence check
  await prisma.systemSetting.upsert({
    where: { id: 'singleton' },
    update: { geofenceActive: true, geofenceRadius: 100 },
    create: { id: 'singleton', geofenceActive: true, geofenceRadius: 100 },
  });

  await prisma.device.upsert({
    where: { id: 'geofence-test-sensor' },
    update: { refLat: 10.0, refLng: 10.0 },
    create: { id: 'geofence-test-sensor', name: 'Test Sensor', refLat: 10.0, refLng: 10.0 },
  });

  const telemetry = {
    id: 2,
    sensorId: 'geofence-test-sensor',
    ph: 7.0,
    temp: 25.0,
    gas: 10.0,
    lat: 10.1, // significant distance from 10.0
    lng: 10.1,
    freshness: 1,
    condition: 'Good',
    status: 'Active',
    createdAt: new Date().toISOString()
  };

  const alerts = await processTelemetryAlerts(telemetry);
  
  assert.ok(Array.isArray(alerts));
  
  const gpsAlert = alerts.find((a: any) => a.metric === 'gps');
  assert.ok(gpsAlert, 'Should create a gps alert');
  assert.strictEqual(gpsAlert.severity, 'CRITICAL');
});
