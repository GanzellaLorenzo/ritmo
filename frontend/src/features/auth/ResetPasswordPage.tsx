import { useState, type SubmitEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { authClient } from "../../lib/auth-client";
import alert from "../../assets/design/alert.svg";
import logo from "../../assets/design/logo.svg";
import { PasswordField } from "./components/PasswordField";

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get("token");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [expired, setExpired] = useState(!token || !!params.get("error"));
  const [loading, setLoading] = useState(false);
  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirmation) {
      setError("As senhas não coincidem.");
      return;
    }
    setLoading(true);
    try {
      const result = await authClient.resetPassword({
        newPassword: password,
        token: token!,
      });
      if (result.error) {
        if (result.error.code === "INVALID_TOKEN") setExpired(true);
        else setError("Não foi possível alterar a senha. Tente novamente.");
      } else navigate("/", { state: { passwordReset: true } });
    } catch {
      setError("Não foi possível conectar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }
  if (expired)
    return (
      <main className="flex min-h-screen items-center justify-center px-5 py-12 max-[600px]:items-start max-[600px]:pt-16">
        <div className="flex w-full max-w-[400px] flex-col gap-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#2a1011]">
            <img src={alert} alt="" width="24" height="24" />
          </div>
          <div className="[&_h1]:mb-2 [&_h1]:text-[28px] [&_h1]:leading-9 [&_h1]:font-semibold [&_h1]:tracking-[-0.56px] [&_p]:text-base [&_p]:leading-6 [&_p]:text-[#a1a1aa] [&_strong]:font-medium [&_strong]:text-[#f4f4f5]">
            <h1>Esse link expirou</h1>
            <p>
              Links de troca de senha valem por 1 hora. Peça um novo e use o
              mais recente que chegar.
            </p>
          </div>
          <Link
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border-0 bg-[#a3e635] text-sm font-medium text-[#09090b] no-underline disabled:cursor-wait disabled:opacity-65"
            to="/esqueci-senha"
          >
            Pedir novo link
          </Link>
          <footer className="text-center text-sm leading-5 text-[#a1a1aa] [&_a]:ml-1 [&_a]:font-medium [&_a]:text-[#bef264]">
            Ou <Link to="/">voltar para entrar</Link>
          </footer>
        </div>
      </main>
    );
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12 max-[600px]:items-start max-[600px]:pt-16">
      <div className="flex w-full max-w-[400px] flex-col gap-8">
        <header className="flex flex-col gap-6">
          <div className="flex items-center gap-2 text-xl leading-7 font-semibold tracking-[-0.2px]">
            <img src={logo} alt="" width="28" height="28" />
            <span>ritmo</span>
          </div>
          <div className="[&_h1]:mb-2 [&_h1]:text-[28px] [&_h1]:leading-9 [&_h1]:font-semibold [&_h1]:tracking-[-0.56px] [&_p]:text-base [&_p]:leading-6 [&_p]:text-[#a1a1aa] [&_strong]:font-medium [&_strong]:text-[#f4f4f5]">
            <h1>Crie uma nova senha</h1>
            <p>Escolha uma nova senha para sua conta.</p>
          </div>
        </header>
        {error && (
          <div
            className="rounded-xl border border-[#ef4444] p-3 text-sm leading-5 text-[#fca5a5]"
            role="alert"
          >
            {error}
          </div>
        )}
        <form className="flex flex-col gap-4" onSubmit={submit}>
          <PasswordField
            label="Nova senha"
            value={password}
            onChange={setPassword}
            placeholder="Mínimo de 8 caracteres"
            minLength={8}
            disabled={loading}
          />
          <PasswordField
            label="Repita a nova senha"
            value={confirmation}
            onChange={setConfirmation}
            placeholder="Digite de novo"
            minLength={8}
            disabled={loading}
            confirmation
          />
          <button
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border-0 bg-[#a3e635] text-sm font-medium text-[#09090b] no-underline disabled:cursor-wait disabled:opacity-65"
            disabled={loading}
          >
            {loading ? "Salvando…" : "Salvar nova senha"}
          </button>
        </form>
      </div>
    </main>
  );
}
