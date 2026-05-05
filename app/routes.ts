import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  route("login", "routes/login.tsx"),
  index("routes/home.tsx"),
  route("boxes", "routes/boxes.tsx"),
  route("alerts", "routes/alerts.tsx"),
  route("reports", "routes/reports.tsx"),
  route("settings", "routes/settings.tsx"),
  route("api/ingest/:sensorId", "routes/api.ingest.$sensorId.ts"),
  route("api/history/:sensorId", "routes/api.history.$sensorId.ts"),
  route("api/stream", "routes/api.stream.ts"),
  route("api/auth/login", "routes/api.auth.login.ts"),
  route("api/auth/logout", "routes/api.auth.logout.ts"),
  route("api/users", "routes/api.users.ts"),
  route("api/alerts", "routes/api.alerts.ts"),
  route("api/thresholds", "routes/api.thresholds.ts"),
  route("api/reports", "routes/api.reports.ts"),
  route("api/settings", "routes/api.settings.ts"),
  route("api/devices", "routes/api.devices.ts"),
] satisfies RouteConfig;
