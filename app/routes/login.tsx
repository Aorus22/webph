import type { LoaderFunctionArgs } from "react-router";
import { useState } from "react";
import { getSessionUser } from "~/lib/server/auth";
import { Button } from "~/components/ui/button";

export function meta() {
  return [{ title: "Login — BioChest" }];
}

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await getSessionUser(request);
  if (user) {
    throw new Response(null, { status: 302, headers: { Location: "/" } });
  }
  return null;
}

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Terjadi kesalahan");
      } else {
        window.location.href = "/";
      }
    } catch (err) {
      setError("Gagal menghubungi server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f5f7f9] text-[#2c2f31]">
      <div className="w-full max-w-md rounded-2xl border border-[#abadaf]/15 bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <h1 className="font-manrope text-3xl font-bold text-[#005f98]">BioChest</h1>
          <p className="mt-2 text-sm text-[#595c5e]">Sistem monitoring kualitas air BioChest</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#2c2f31]" htmlFor="username">
              Username
            </label>
            <input
              id="username"
              type="text"
              className="mt-1 block w-full rounded-lg border border-[#abadaf]/30 px-3 py-2 shadow-sm focus:border-[#005f98] focus:outline-none focus:ring-1 focus:ring-[#005f98]"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#2c2f31]" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="mt-1 block w-full rounded-lg border border-[#abadaf]/30 px-3 py-2 shadow-sm focus:border-[#005f98] focus:outline-none focus:ring-1 focus:ring-[#005f98]"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className="text-sm text-red-600">{error}</div>}

          <Button
            type="submit"
            className="w-full bg-[#005f98] text-white hover:bg-[#005f98]/90"
            disabled={loading}
          >
            {loading ? "Memproses..." : "Masuk"}
          </Button>
        </form>
      </div>
    </div>
  );
}