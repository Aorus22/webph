import type { LoaderFunctionArgs, ActionFunctionArgs } from "react-router";
import { requireAuthApi, requireAdmin } from "~/lib/server/auth-guard";
import { getSettings, updateSettings } from "~/lib/server/settings-db";

export async function loader({ request }: LoaderFunctionArgs) {
  await requireAuthApi(request);
  const settings = await getSettings();
  return Response.json({ ok: true, settings });
}

export async function action({ request }: ActionFunctionArgs) {
  await requireAdmin(request);

  if (request.method !== "PUT") {
    return Response.json({ ok: false, error: "Method not allowed" }, { status: 405 });
  }

  try {
    const body = await request.json();
    const settings = await updateSettings(body);
    return Response.json({ ok: true, settings });
  } catch (error: any) {
    console.error("Failed to update settings:", error);
    return Response.json({ ok: false, error: "Gagal update pengaturan" }, { status: 500 });
  }
}
