import { PlaceholderPage } from "~/components/placeholder-page";

export async function loader({ request }: import("react-router").LoaderFunctionArgs) {
  const { requireAuth } = await import("~/lib/server/auth-guard");
  await requireAuth(request);
  return null;
}

export default function ReportsPage() {
  return (
    <PlaceholderPage
      title="Reports"
      description="Ringkasan historis dan export laporan performa sensor per periode."
    />
  );
}

