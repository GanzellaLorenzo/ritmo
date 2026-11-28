import { Navigate, Outlet } from "react-router";
import { authClient } from "../lib/auth-client";

export function ProtectedRoute() {
  const { data, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <main className="flex min-h-screen items-center justify-center px-5 py-12 max-[600px]:items-start max-[600px]:pt-16">
        Carregando…
      </main>
    );
  }

  if (!data?.user) return <Navigate to="/" replace />;
  return <Outlet context={{ name: data.user.name }} />;
}
