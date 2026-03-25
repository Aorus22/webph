# BioChest Monitoring System

A real-time monitoring system for fish storage conditions (BioChest) using ESP32 and IoT technology.

## How to Run with Docker

Ensure you have Docker and Docker Compose installed on your system.

1. Navigate to the project directory:
   ```bash
   cd webph
   ```

2. Start the services using Docker Compose:
   ```bash
   docker compose up --build -d
   ```

3. Access the Dashboard:
   Open your browser and navigate to [http://localhost:17771](http://localhost:17771)

---

## API Ingest Documentation for Devices

This endpoint is used by IoT devices (such as ESP32) to send sensor data to the server.

### Endpoint
`POST /api/ingest/:sensorId`

Replace `:sensorId` with your device's unique identifier (e.g., `1042`).

### Payload Specification (JSON)
Requests must be sent with `Content-Type: application/json`.

```json
{
  "ph": 6.5,
  "temp": 4.2,
  "gas": 12.5,
  "lat": -6.2088,
  "lng": 106.8456,
  "freshness": 95.0,
  "condition": "Fresh",
  "status": "Stable"
}
```

### Field Descriptions
- ph (Number): pH level ranging from 0.0 to 14.0.
- temp (Number): Temperature value in Celsius.
- gas (Number): Ammonia Gas concentration in ppm.
- lat (Number): GPS Latitude coordinate.
- lng (Number): GPS Longitude coordinate.
- freshness (Number): Fish freshness percentage (0-100).
- condition (String): Physical condition of the fish (e.g., "Fresh", "Good", "Poor").
- status (String): System operation status (e.g., "Stable", "Warning").

### cURL Example
```bash
curl -X POST http://localhost:17771/api/ingest/1042 \
  -H "Content-Type: application/json" \
  -d '{
    "ph": 6.2,
    "temp": 3.8,
    "gas": 5.2,
    "lat": -6.2088,
    "lng": 106.8456,
    "freshness": 98.5,
    "condition": "Fresh",
    "status": "Stable"
  }'
```

---

## Technical Stack
- Framework: React Router v7 (Fullstack)
- Database: PostgreSQL with Prisma ORM
- Styling: Vanilla CSS and Tailwind Utility classes
- Real-time: Server-Sent Events (SSE)
