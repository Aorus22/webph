import type { LoaderFunctionArgs, ActionFunctionArgs } from "react-router";
import { requireAdmin } from "~/lib/server/auth-guard";
import { findAllUsers, createUser, updateUser, deleteUser } from "~/lib/server/user-db";

export async function loader({ request }: LoaderFunctionArgs) {
  await requireAdmin(request);
  const users = await findAllUsers();
  return Response.json({ ok: true, users });
}

export async function action({ request }: ActionFunctionArgs) {
  await requireAdmin(request);

  switch (request.method) {
    case "POST":
      return handleCreate(request);
    case "PATCH":
      return handleUpdate(request);
    case "DELETE":
      return handleDelete(request);
    default:
      return Response.json({ ok: false, error: "Method not allowed" }, { status: 405 });
  }
}

async function handleCreate(request: Request) {
  const body = await request.json();
  const { username, password, role } = body;

  if (!username || typeof username !== "string") {
    return Response.json({ ok: false, error: "Username is required" }, { status: 400 });
  }
  if (!password || typeof password !== "string" || password.length < 6) {
    return Response.json({ ok: false, error: "Password must be at least 6 characters" }, { status: 400 });
  }
  if (role !== "admin" && role !== "operator") {
    return Response.json({ ok: false, error: "Role must be admin or operator" }, { status: 400 });
  }

  try {
    const user = await createUser({ username, password, role });
    return Response.json({ ok: true, user });
  } catch (error: any) {
    if (error?.code === "P2002") {
      return Response.json({ ok: false, error: "Username sudah digunakan" }, { status: 409 });
    }
    return Response.json({ ok: false, error: "Gagal membuat user" }, { status: 500 });
  }
}

async function handleUpdate(request: Request) {
  const body = await request.json();
  const { id, username, role, password } = body;

  if (!id || typeof id !== "string") {
    return Response.json({ ok: false, error: "ID is required" }, { status: 400 });
  }

  const updateData: any = {};
  if (username) updateData.username = username;
  if (role) {
    if (role !== "admin" && role !== "operator") {
      return Response.json({ ok: false, error: "Role must be admin or operator" }, { status: 400 });
    }
    updateData.role = role;
  }
  if (password) {
    if (password.length < 6) {
      return Response.json({ ok: false, error: "Password must be at least 6 characters" }, { status: 400 });
    }
    updateData.password = password;
  }

  try {
    const user = await updateUser(id, updateData);
    return Response.json({ ok: true, user });
  } catch (error: any) {
    if (error?.code === "P2002") {
      return Response.json({ ok: false, error: "Username sudah digunakan" }, { status: 409 });
    }
    if (error?.code === "P2025") {
      return Response.json({ ok: false, error: "User tidak ditemukan" }, { status: 404 });
    }
    return Response.json({ ok: false, error: "Gagal update user" }, { status: 500 });
  }
}

async function handleDelete(request: Request) {
  const body = await request.json();
  const { id } = body;

  if (!id || typeof id !== "string") {
    return Response.json({ ok: false, error: "ID is required" }, { status: 400 });
  }

  try {
    await deleteUser(id);
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ ok: false, error: "Gagal menghapus user" }, { status: 500 });
  }
}
