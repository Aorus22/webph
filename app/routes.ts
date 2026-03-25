import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("boxes", "routes/boxes.tsx"),
  route("alerts", "routes/alerts.tsx"),
  route("reports", "routes/reports.tsx"),
  route("settings", "routes/settings.tsx"),
  route("api/ingest/:sensorId", "routes/api.ingest.$sensorId.ts"),
  route("api/history/:sensorId", "routes/api.history.$sensorId.ts"),
  route("api/stream", "routes/api.stream.ts"),
] satisfies RouteConfig;
