import type { LoaderFunctionArgs, ActionFunctionArgs } from "react-router";
import { requireAuthApi, requireAdmin } from "~/lib/server/auth-guard";
import { getPrisma } from "~/lib/server/prisma";

export async function loader({ request }: LoaderFunctionArgs) {
  await requireAuthApi(request);
  const prisma = getPrisma();
  const thresholds = await prisma.threshold.findMany({
    orderBy: { metric: "asc" },
  });
  return Response.json({ ok: true, thresholds });
}

export async function action({ request }: ActionFunctionArgs) {
  // Plan says use requireAdmin here
  await requireAdmin(request);

  if (request.method !== "PUT" && request.method !== "PATCH") {
    return Response.json({ ok: false, error: "Method not allowed" }, { status: 405 });
  }

  const body = await request.json();
  const { id, minWarn, maxWarn, minCrit, maxCrit } = body;

  if (!id || typeof id !== "string") {
    return Response.json({ ok: false, error: "ID is required" }, { status: 400 });
  }

  const prisma = getPrisma();
  try {
    const threshold = await prisma.threshold.update({
      where: { id },
      data: {
        minWarn: minWarn !== undefined ? Number(minWarn) : undefined,
        maxWarn: maxWarn !== undefined ? Number(maxWarn) : undefined,
        minCrit: minCrit !== undefined ? Number(minCrit) : undefined,
        maxCrit: maxCrit !== undefined ? Number(maxCrit) : undefined,
      },
    });
    return Response.json({ ok: true, threshold });
  } catch (error) {
    return Response.json({ ok: false, error: "Threshold not found or update failed" }, { status: 404 });
  }
}
