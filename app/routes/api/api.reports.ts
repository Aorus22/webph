import type { LoaderFunctionArgs } from "react-router";
import { requireAuthApi } from "~/lib/server/auth-guard";
import { getReportData } from "~/lib/server/report-queries";
import { parseISO, isValid } from "date-fns";

export async function loader({ request }: LoaderFunctionArgs) {
  await requireAuthApi(request);

  const url = new URL(request.url);
  const startStr = url.searchParams.get("start");
  const endStr = url.searchParams.get("end");

  if (!startStr || !endStr) {
    return Response.json(
      { ok: false, error: "start and end dates are required" },
      { status: 400 }
    );
  }

  const startDate = parseISO(startStr);
  const endDate = parseISO(endStr);

  if (!isValid(startDate) || !isValid(endDate)) {
    return Response.json(
      { ok: false, error: "Invalid date format" },
      { status: 400 }
    );
  }

  try {
    const data = await getReportData(startDate, endDate);
    return Response.json({ ok: true, data });
  } catch (error) {
    console.error("Failed to fetch report data:", error);
    return Response.json(
      { ok: false, error: "Failed to fetch report data" },
      { status: 500 }
    );
  }
}
