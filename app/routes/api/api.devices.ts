import type { LoaderFunctionArgs, ActionFunctionArgs } from "react-router";
import { requireAuthApi, requireAdmin } from "~/lib/server/auth-guard";
import { findAllDevices, updateDevice, createDevice } from "~/lib/server/settings-db";

export async function loader({ request }: LoaderFunctionArgs) {
  await requireAuthApi(request);
  const devices = await findAllDevices();
  return Response.json({ ok: true, devices });
}

export async function action({ request }: ActionFunctionArgs) {
  await requireAdmin(request);

  if (request.method === "POST") {
    try {
      const body = await request.json();
      const { id, name, location, isSimulationMachine, simulationInterval, refLat, refLng } = body;

      if (!id || !name) {
        return Response.json({ ok: false, error: "ID dan Nama perangkat wajib diisi" }, { status: 400 });
      }

      const device = await createDevice({ id, name, location, isSimulationMachine, simulationInterval, refLat, refLng });
      return Response.json({ ok: true, device }, { status: 201 });
    } catch (error: any) {
      console.error("Failed to create device:", error);
      if (error?.code === "P2002") {
        return Response.json({ ok: false, error: "ID perangkat sudah digunakan" }, { status: 409 });
      }
      return Response.json({ ok: false, error: "Gagal tambah perangkat" }, { status: 500 });
    }
  }

  if (request.method !== "PUT" && request.method !== "PATCH") {
    return Response.json({ ok: false, error: "Method not allowed" }, { status: 405 });
  }

  try {
    const body = await request.json();
    const { id, ...data } = body;
    
    if (!id) {
      return Response.json({ ok: false, error: "Device ID is required" }, { status: 400 });
    }

    const device = await updateDevice(id, data);
    return Response.json({ ok: true, device });
  } catch (error: any) {
    console.error("Failed to update device:", error);
    if (error?.code === "P2025") {
      return Response.json({ ok: false, error: "Perangkat tidak ditemukan" }, { status: 404 });
    }
    return Response.json({ ok: false, error: "Gagal update perangkat" }, { status: 500 });
  }
}