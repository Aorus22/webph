import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  route("login", "routes/web/login.tsx"),
  index("routes/web/home.tsx"),
  route("boxes", "routes/web/boxes.tsx"),
  route("alerts", "routes/web/alerts.tsx"),
  route("reports", "routes/web/reports.tsx"),
  route("settings", "routes/web/settings/settings.tsx"),
  route("api/ingest/:sensorId", "routes/api/api.ingest.$sensorId.ts"),
  route("api/history/:sensorId", "routes/api/api.history.$sensorId.ts"),
  route("api/stream", "routes/api/api.stream.ts"),
  route("api/auth/login", "routes/api/api.auth.login.ts"),
  route("api/auth/logout", "routes/api/api.auth.logout.ts"),
  route("api/users", "routes/api/api.users.ts"),
  route("api/alerts", "routes/api/api.alerts.ts"),
  route("api/thresholds", "routes/api/api.thresholds.ts"),
  route("api/reports", "routes/api/api.reports.ts"),
  route("api/settings", "routes/api/api.settings.ts"),
  route("api/devices", "routes/api/api.devices.ts"),
] satisfies RouteConfig;