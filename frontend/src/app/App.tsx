import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { useState } from "react";
import { authClient } from "../lib/auth-client";
import { LoginPage } from "../features/auth/LoginPage";
import { RegisterPage } from "../features/auth/RegisterPage";
import {
  ForgotPasswordPage,
  ResetPasswordPage,
} from "../features/auth/RecoveryPage";

function AuthenticatedPage() {
  const { data, isPending } = authClient.useSession();
  const [error, setError] = useState("");
  const [leaving, setLeaving] = useState(false);
  if (isPending)
    return (
      <main className="flex min-h-screen items-center justify-center px-5 py-12 max-[600px]:items-start max-[600px]:pt-16">
        Carregando…
      </main>
    );
  if (!data?.user) return <Navigate to="/" replace />;
  async function signOut() {
    setError("");
    setLeaving(true);
    try {
      const result = await authClient.signOut();
      if (result.error) setError("Não foi possível sair. Tente novamente.");
      else window.location.assign("/");
    } catch {
      setError(
        "Não foi possível sair. Verifique sua conexão e tente novamente.",
      );
    } finally {
      setLeaving(false);
    }
  }
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12 max-[600px]:items-start max-[600px]:pt-16">
      <div className="flex w-full max-w-[400px] flex-col gap-8">
        <div className="[&_h1]:mb-2 [&_h1]:text-[28px] [&_h1]:leading-9 [&_h1]:font-semibold [&_h1]:tracking-[-0.56px] [&_p]:text-base [&_p]:leading-6 [&_p]:text-[#a1a1aa] [&_strong]:font-medium [&_strong]:text-[#f4f4f5]">
          <h1>Olá, {data.user.name}</h1>
          <p>Sua semana estará disponível em breve.</p>
        </div>
        {error && (
          <div
            className="rounded-xl border border-[#ef4444] p-3 text-sm leading-5 text-[#fca5a5]"
            role="alert"
          >
            {error}
          </div>
        )}
        <button
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border-0 bg-[#a3e635] text-sm font-medium text-[#09090b] no-underline disabled:cursor-wait disabled:opacity-65"
          disabled={leaving}
          onClick={signOut}
        >
          {leaving ? "Saindo…" : "Sair"}
        </button>
      </div>
    </main>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/cadastro" element={<RegisterPage />} />
        <Route path="/esqueci-senha" element={<ForgotPasswordPage />} />
        <Route path="/nova-senha" element={<ResetPasswordPage />} />
        <Route path="/semana" element={<AuthenticatedPage />} />
      </Routes>
    </BrowserRouter>
  );
}
