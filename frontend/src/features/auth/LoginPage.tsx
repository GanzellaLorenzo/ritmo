import { useState, type SubmitEvent } from "react";
import { Link, useLocation } from "react-router";
import { authClient } from "../../lib/auth-client";
import googleIcon from "../../assets/design/google.svg";
import eyeIcon from "../../assets/design/eye.svg";
import logo from "../../assets/design/logo.svg";

export function LoginPage() {
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await authClient.signIn.email({ email, password });
      if (result.error)
        setError(
          result.error.status === 429
            ? "Muitas tentativas. Aguarde um minuto e tente novamente."
            : result.error.code === "INVALID_EMAIL_OR_PASSWORD"
              ? "E-mail ou senha incorretos. Confira os dados e tente novamente."
              : "Não foi possível entrar agora. Tente novamente.",
        );
      else window.location.assign("/semana");
    } catch {
      setError(
        "Não foi possível conectar. Verifique sua conexão e tente novamente.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setLoading(true);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/semana`,
      });
      if (result.error)
        setError("Não foi possível entrar com o Google. Tente novamente.");
    } catch {
      setError(
        "Não foi possível conectar. Verifique sua conexão e tente novamente.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12 max-[600px]:items-start max-[600px]:pt-16">
      <div className="flex w-full max-w-[400px] flex-col gap-8">
        <header className="flex flex-col gap-6">
          <div className="flex items-center gap-2 text-xl leading-7 font-semibold tracking-[-0.2px]">
            <img src={logo} alt="" width="28" height="28" />
            <span>ritmo</span>
          </div>
          <div className="[&_h1]:mb-2 [&_h1]:text-[28px] [&_h1]:leading-9 [&_h1]:font-semibold [&_h1]:tracking-[-0.56px] [&_p]:text-base [&_p]:leading-6 [&_p]:text-[#a1a1aa] [&_strong]:font-medium [&_strong]:text-[#f4f4f5]">
            <h1>Entrar</h1>
            <p>Que bom te ver de novo. Continue de onde parou na sua semana.</p>
          </div>
        </header>
        <div className="flex flex-col gap-4">
          <button
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#27272a] bg-[#0f0f12] text-sm font-medium text-[#f4f4f5] disabled:cursor-wait disabled:opacity-65"
            type="button"
            onClick={handleGoogle}
            disabled={loading}
          >
            <img src={googleIcon} alt="" width="18" height="18" />
            Continuar com Google
          </button>
          {error && (
            <div
              className="rounded-xl border border-[#ef4444] p-3 text-sm leading-5 text-[#fca5a5]"
              role="alert"
            >
              {error}
            </div>
          )}
          {location.state?.passwordReset && (
            <div
              className="rounded-xl border border-[#a3e635] p-3 text-sm leading-5 text-[#bef264]"
              role="status"
            >
              Senha alterada. Entre com sua nova senha.
            </div>
          )}
          <div className="flex items-center gap-3 text-xs leading-4 text-[#a1a1aa] before:h-px before:flex-1 before:bg-[#27272a] before:content-[''] after:h-px after:flex-1 after:bg-[#27272a] after:content-['']">
            <span>ou com e-mail</span>
          </div>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <label className="flex flex-col gap-2 text-sm leading-5 font-medium [&_input]:h-12 [&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:border-[#27272a] [&_input]:bg-[#0f0f12] [&_input]:px-4 [&_input]:text-base [&_input]:leading-6 [&_input]:text-[#f4f4f5] [&_input]:outline-none [&_input::placeholder]:text-[#71717a] [&_input:focus]:border-2 [&_input:focus]:border-[#a3e635] [&_input:focus]:pl-[15px] [&_span_input]:pr-12 [&_small]:text-xs [&_small]:leading-4 [&_small]:font-normal [&_small]:text-[#a1a1aa]">
              E-mail
              <input
                type="email"
                autoComplete="email"
                placeholder="voce@email.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                disabled={loading}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm leading-5 font-medium [&_input]:h-12 [&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:border-[#27272a] [&_input]:bg-[#0f0f12] [&_input]:px-4 [&_input]:text-base [&_input]:leading-6 [&_input]:text-[#f4f4f5] [&_input]:outline-none [&_input::placeholder]:text-[#71717a] [&_input:focus]:border-2 [&_input:focus]:border-[#a3e635] [&_input:focus]:pl-[15px] [&_span_input]:pr-12 [&_small]:text-xs [&_small]:leading-4 [&_small]:font-normal [&_small]:text-[#a1a1aa]">
              Senha
              <span className="relative block">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Sua senha"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  className="absolute top-1/2 right-[14px] flex -translate-y-1/2 items-center border-0 bg-transparent p-0"
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <img src={eyeIcon} alt="" width="20" height="20" />
                </button>
              </span>
            </label>
            <div className="text-right text-sm leading-5 text-[#a1a1aa]">
              <Link to="/esqueci-senha">Esqueci minha senha</Link>
            </div>
            <button
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border-0 bg-[#a3e635] text-sm font-medium text-[#09090b] no-underline disabled:cursor-wait disabled:opacity-65"
              disabled={loading}
              type="submit"
            >
              {loading ? "Entrando…" : "Entrar"}
            </button>
          </form>
        </div>
        <footer className="text-center text-sm leading-5 text-[#a1a1aa] [&_a]:ml-1 [&_a]:font-medium [&_a]:text-[#bef264]">
          Ainda não tem conta? <Link to="/cadastro">Criar conta</Link>
        </footer>
      </div>
    </main>
  );
}
