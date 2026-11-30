import { useEffect, useState, type SubmitEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { authClient } from "../../lib/auth-client";
import arrow from "../../assets/design/arrow.svg";
import mail from "../../assets/design/mail.svg";
import alert from "../../assets/design/alert.svg";
import logo from "../../assets/design/logo.svg";
import eye from "../../assets/design/eye.svg";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [until, setUntil] = useState(0);
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const timer = setInterval(
      () => setSeconds(Math.max(0, Math.ceil((until - Date.now()) / 1000))),
      1000,
    );
    return () => clearInterval(timer);
  }, [until]);
  async function send(event?: SubmitEvent<HTMLFormElement>) {
    event?.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await authClient.requestPasswordReset({
        email,
        redirectTo: `${window.location.origin}/nova-senha`,
      });
      if (result.error)
        setError(
          result.error.status === 429
            ? "Muitas tentativas. Aguarde um minuto e tente novamente."
            : "Não foi possível enviar o link. Tente novamente.",
        );
      else {
        setSent(true);
        setUntil(Date.now() + 60000);
        setSeconds(60);
      }
    } catch {
      setError("Não foi possível conectar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }
  if (sent)
    return (
      <main className="flex min-h-screen items-center justify-center px-5 py-12 max-[600px]:items-start max-[600px]:pt-16">
        <div className="flex w-full max-w-[400px] flex-col gap-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#a3e635]/12">
            <img src={mail} alt="" width="24" height="24" />
          </div>
          <div className="[&_h1]:mb-2 [&_h1]:text-[28px] [&_h1]:leading-9 [&_h1]:font-semibold [&_h1]:tracking-[-0.56px] [&_p]:text-base [&_p]:leading-6 [&_p]:text-[#a1a1aa] [&_strong]:font-medium [&_strong]:text-[#f4f4f5]">
            <h1>Confira seu e-mail</h1>
            <p>
              Se existir uma conta com <strong>{email}</strong>, você vai
              receber um link em alguns minutos. Ele vale por 1 hora.
            </p>
          </div>
          {error && (
            <div
              className="rounded-xl border border-[#ef4444] p-3 text-sm leading-5 text-[#fca5a5]"
              role="alert"
            >
              {error}
            </div>
          )}
          <div>
            <button
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border-0 bg-[#18181b] text-sm font-medium text-[#f4f4f5] disabled:cursor-wait disabled:opacity-65"
              type="button"
              disabled={loading || seconds > 0}
              onClick={() => send()}
            >
              {seconds > 0 ? `Reenviar em ${seconds}s` : "Reenviar link"}
            </button>
            <p className="mt-3 text-center text-xs leading-4 font-normal text-[#a1a1aa]">
              Não chegou? Olhe a caixa de spam ou promoções.
            </p>
          </div>
          <footer className="text-center text-sm leading-5 text-[#a1a1aa] [&_a]:ml-1 [&_a]:font-medium [&_a]:text-[#bef264]">
            Lembrou a senha? <Link to="/">Voltar para entrar</Link>
          </footer>
        </div>
      </main>
    );
  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12 max-[600px]:items-start max-[600px]:pt-16">
      <div className="flex w-full max-w-[400px] flex-col gap-8">
        <header className="flex flex-col gap-6">
          <Link
            className="flex items-center gap-2 text-sm leading-5 text-[#a1a1aa] no-underline"
            to="/"
          >
            <img src={arrow} alt="" width="16" height="16" />
            Voltar para entrar
          </Link>
          <div className="[&_h1]:mb-2 [&_h1]:text-[28px] [&_h1]:leading-9 [&_h1]:font-semibold [&_h1]:tracking-[-0.56px] [&_p]:text-base [&_p]:leading-6 [&_p]:text-[#a1a1aa] [&_strong]:font-medium [&_strong]:text-[#f4f4f5]">
            <h1>Esqueceu a senha?</h1>
            <p>
              Digite o e-mail da sua conta e mandamos um link para criar uma
              nova.
            </p>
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
        <form className="flex flex-col gap-4" onSubmit={send}>
          <label className="flex flex-col gap-2 text-sm leading-5 font-medium [&_input]:h-12 [&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:border-[#27272a] [&_input]:bg-[#0f0f12] [&_input]:px-4 [&_input]:text-base [&_input]:leading-6 [&_input]:text-[#f4f4f5] [&_input]:outline-none [&_input::placeholder]:text-[#71717a] [&_input:focus]:border-2 [&_input:focus]:border-[#a3e635] [&_input:focus]:pl-[15px] [&_span_input]:pr-12 [&_small]:text-xs [&_small]:leading-4 [&_small]:font-normal [&_small]:text-[#a1a1aa]">
            E-mail
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@email.com"
              required
              disabled={loading}
            />
          </label>
          <button
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border-0 bg-[#a3e635] text-sm font-medium text-[#09090b] no-underline disabled:cursor-wait disabled:opacity-65"
            disabled={loading}
          >
            {loading ? "Enviando…" : "Enviar link"}
          </button>
        </form>
      </div>
    </main>
  );
}

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get("token");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [expired, setExpired] = useState(!token || !!params.get("error"));
  const [show, setShow] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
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
          <label className="flex flex-col gap-2 text-sm leading-5 font-medium [&_input]:h-12 [&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:border-[#27272a] [&_input]:bg-[#0f0f12] [&_input]:px-4 [&_input]:text-base [&_input]:leading-6 [&_input]:text-[#f4f4f5] [&_input]:outline-none [&_input::placeholder]:text-[#71717a] [&_input:focus]:border-2 [&_input:focus]:border-[#a3e635] [&_input:focus]:pl-[15px] [&_span_input]:pr-12 [&_small]:text-xs [&_small]:leading-4 [&_small]:font-normal [&_small]:text-[#a1a1aa]">
            Nova senha
            <span className="relative block">
              <input
                type={show ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo de 8 caracteres"
                minLength={8}
                required
                disabled={loading}
              />
              <button
                type="button"
                className="absolute top-1/2 right-[14px] flex -translate-y-1/2 items-center border-0 bg-transparent p-0"
                aria-label={show ? "Ocultar senha" : "Mostrar senha"}
                onClick={() => setShow(!show)}
              >
                <img src={eye} width="20" height="20" alt="" />
              </button>
            </span>
          </label>
          <label className="flex flex-col gap-2 text-sm leading-5 font-medium [&_input]:h-12 [&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:border-[#27272a] [&_input]:bg-[#0f0f12] [&_input]:px-4 [&_input]:text-base [&_input]:leading-6 [&_input]:text-[#f4f4f5] [&_input]:outline-none [&_input::placeholder]:text-[#71717a] [&_input:focus]:border-2 [&_input:focus]:border-[#a3e635] [&_input:focus]:pl-[15px] [&_span_input]:pr-12 [&_small]:text-xs [&_small]:leading-4 [&_small]:font-normal [&_small]:text-[#a1a1aa]">
            Repita a nova senha
            <span className="relative block">
              <input
                type={showConfirmation ? "text" : "password"}
                value={confirmation}
                onChange={(e) => setConfirmation(e.target.value)}
                placeholder="Digite de novo"
                minLength={8}
                required
                disabled={loading}
              />
              <button
                type="button"
                className="absolute top-1/2 right-[14px] flex -translate-y-1/2 items-center border-0 bg-transparent p-0"
                aria-label={
                  showConfirmation
                    ? "Ocultar confirmação"
                    : "Mostrar confirmação"
                }
                onClick={() => setShowConfirmation(!showConfirmation)}
              >
                <img src={eye} width="20" height="20" alt="" />
              </button>
            </span>
          </label>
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
