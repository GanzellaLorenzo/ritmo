import { useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router";
import { authClient } from "../../lib/auth-client";
import logo from "../../assets/design/logo.svg";
import google from "../../assets/design/google.svg";
import eye from "../../assets/design/eye.svg";

export function RegisterPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [duplicateEmail, setDuplicateEmail] = useState(false);
  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setDuplicateEmail(false);
    setLoading(true);
    try {
      const result = await authClient.signUp.email({
        name: name.trim(),
        email,
        password,
      });
      if (result.error) {
        setDuplicateEmail(
          result.error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL",
        );
        setError(
          result.error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"
            ? "Este e-mail já está cadastrado."
            : "Não foi possível criar a conta. Tente novamente.",
        );
      } else navigate("/semana");
    } catch {
      setError("Não foi possível conectar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }
  async function googleLogin() {
    setError("");
    setLoading(true);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/semana`,
      });
      if (result.error) setError("Não foi possível entrar com o Google.");
    } catch {
      setError("Não foi possível conectar. Tente novamente.");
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
            <h1>Criar conta</h1>
            <p>
              Leva menos de um minuto. Depois é só cadastrar a primeira meta.
            </p>
          </div>
        </header>
        <div className="flex flex-col gap-4">
          <button
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#27272a] bg-[#0f0f12] text-sm font-medium text-[#f4f4f5] disabled:cursor-wait disabled:opacity-65"
            onClick={googleLogin}
            disabled={loading}
          >
            <img src={google} alt="" width="18" height="18" />
            Continuar com Google
          </button>
          {error && (
            <div
              className="rounded-xl border border-[#ef4444] p-3 text-sm leading-5 text-[#fca5a5]"
              role="alert"
            >
              {error}
              {duplicateEmail && (
                <>
                  {" "}
                  <Link to="/">Entrar</Link>
                </>
              )}
            </div>
          )}
          <div className="flex items-center gap-3 text-xs leading-4 text-[#a1a1aa] before:h-px before:flex-1 before:bg-[#27272a] before:content-[''] after:h-px after:flex-1 after:bg-[#27272a] after:content-['']">
            <span>ou com e-mail</span>
          </div>
          <form className="flex flex-col gap-4" onSubmit={submit}>
            <label className="flex flex-col gap-2 text-sm leading-5 font-medium [&_input]:h-12 [&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:border-[#27272a] [&_input]:bg-[#0f0f12] [&_input]:px-4 [&_input]:text-base [&_input]:leading-6 [&_input]:text-[#f4f4f5] [&_input]:outline-none [&_input::placeholder]:text-[#71717a] [&_input:focus]:border-2 [&_input:focus]:border-[#a3e635] [&_input:focus]:pl-[15px] [&_span_input]:pr-12 [&_small]:text-xs [&_small]:leading-4 [&_small]:font-normal [&_small]:text-[#a1a1aa]">
              Nome
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Como podemos te chamar?"
                autoComplete="name"
                required
                disabled={loading}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm leading-5 font-medium [&_input]:h-12 [&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:border-[#27272a] [&_input]:bg-[#0f0f12] [&_input]:px-4 [&_input]:text-base [&_input]:leading-6 [&_input]:text-[#f4f4f5] [&_input]:outline-none [&_input::placeholder]:text-[#71717a] [&_input:focus]:border-2 [&_input:focus]:border-[#a3e635] [&_input:focus]:pl-[15px] [&_span_input]:pr-12 [&_small]:text-xs [&_small]:leading-4 [&_small]:font-normal [&_small]:text-[#a1a1aa]">
              E-mail
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@email.com"
                autoComplete="email"
                required
                disabled={loading}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm leading-5 font-medium [&_input]:h-12 [&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:border-[#27272a] [&_input]:bg-[#0f0f12] [&_input]:px-4 [&_input]:text-base [&_input]:leading-6 [&_input]:text-[#f4f4f5] [&_input]:outline-none [&_input::placeholder]:text-[#71717a] [&_input:focus]:border-2 [&_input:focus]:border-[#a3e635] [&_input:focus]:pl-[15px] [&_span_input]:pr-12 [&_small]:text-xs [&_small]:leading-4 [&_small]:font-normal [&_small]:text-[#a1a1aa]">
              Senha
              <span className="relative block">
                <input
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Crie uma senha"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  className="absolute top-1/2 right-[14px] flex -translate-y-1/2 items-center border-0 bg-transparent p-0"
                  onClick={() => setShow(!show)}
                  aria-label={show ? "Ocultar senha" : "Mostrar senha"}
                >
                  <img src={eye} width="20" height="20" alt="" />
                </button>
              </span>
              <small>Mínimo de 8 caracteres.</small>
            </label>
            <button
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border-0 bg-[#a3e635] text-sm font-medium text-[#09090b] no-underline disabled:cursor-wait disabled:opacity-65"
              disabled={loading}
            >
              {loading ? "Criando conta…" : "Criar conta"}
            </button>
          </form>
        </div>
        <footer className="text-center text-sm leading-5 text-[#a1a1aa] [&_a]:ml-1 [&_a]:font-medium [&_a]:text-[#bef264]">
          Já tem conta? <Link to="/">Entrar</Link>
        </footer>
      </div>
    </main>
  );
}
