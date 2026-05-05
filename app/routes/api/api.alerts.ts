import type { LoaderFunctionArgs, ActionFunctionArgs } from "react-router";
import { requireAuthApi } from "~/lib/server/auth-guard";
import { getPrisma } from "~/lib/server/prisma";

export async function loader({ request }: LoaderFunctionArgs) {
  await requireAuthApi(request);
  const url = new URL(request.url);
  const resolvedParam = url.searchParams.get("resolved");
  
  const prisma = getPrisma();
  const where: any = {};
  
  if (resolvedParam === "true") {
    where.resolved = true;
  } else if (resolvedParam === "false") {
    where.resolved = false;
  }

  const alerts = await prisma.alert.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  return Response.json({ ok: true, alerts });
}

export async function action({ request }: ActionFunctionArgs) {
  await requireAuthApi(request);

  if (request.method !== "PATCH") {
    return Response.json({ ok: false, error: "Method not allowed" }, { status: 405 });
  }

  const body = await request.json();
  const { id, resolved } = body;

  if (!id || typeof id !== "string") {
    return Response.json({ ok: false, error: "ID is required" }, { status: 400 });
  }

  if (typeof resolved !== "boolean") {
    return Response.json({ ok: false, error: "Resolved status must be a boolean" }, { status: 400 });
  }

  const prisma = getPrisma();
  try {
    const alert = await prisma.alert.update({
      where: { id },
      data: { resolved },
    });
    return Response.json({ ok: true, alert });
  } catch (error) {
    return Response.json({ ok: false, error: "Alert not found or update failed" }, { status: 404 });
  }
}
