import { PlaceholderPage } from "~/components/placeholder-page";

export async function loader({ request }: import("react-router").LoaderFunctionArgs) {
  const { requireAuth } = await import("~/lib/server/auth-guard");
  await requireAuth(request);
  return null;
}

export default function AlertsPage() {
  return (
    <PlaceholderPage
      title="Alerts"
      description="Pusat notifikasi anomali sensor (pH, temperatur, gas) untuk semua sensor."
    />
  );
}

