import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router";
import { authClient } from "../../lib/auth-client";
import logo from "../../assets/design/logo.svg";
import orbit from "../../assets/goals/orbit.png";
import ring from "../../assets/goals/ring.svg";
import dot from "../../assets/goals/dot.svg";
import activeDot from "../../assets/goals/dot-active.svg";
import checkCircle from "../../assets/goals/check-circle.svg";
import plus from "../../assets/goals/plus.svg";
import plusDark from "../../assets/goals/plus-dark.svg";
import checkToday from "../../assets/goals/check-today.svg";
import checkDone from "../../assets/goals/check-done.svg";
import editIcon from "../../assets/goals/edit.svg";
import deleteIcon from "../../assets/goals/delete.svg";
import backIcon from "../../assets/goals/arrow.svg";
import weekDoneIcon from "../../assets/goals/week-done.svg";
import infoIcon from "../../assets/goals/info.svg";
import { ApiError, goalsApi, type Goal, type Week } from "./goals.api";
import { GoalForm } from "./components/GoalForm";

const zone = "America/Sao_Paulo";
function dateKey(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}
function dateFromKey(key: string) {
  return new Date(`${key}T12:00:00Z`);
}
function weekLabel() {
  const date = dateFromKey(dateKey());
  const start = new Date(date);
  start.setUTCDate(date.getUTCDate() - date.getUTCDay());
  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 6);
  const day = (value: Date) => value.getUTCDate();
  const month = (value: Date) =>
    new Intl.DateTimeFormat("pt-BR", { month: "long", timeZone: "UTC" }).format(
      value,
    );
  return start.getUTCMonth() === end.getUTCMonth()
    ? `${day(start)} a ${day(end)} de ${month(end)}`
    : `${day(start)} de ${month(start)} a ${day(end)} de ${month(end)}`;
}
function nextSunday() {
  const date = dateFromKey(dateKey());
  date.setUTCDate(date.getUTCDate() + 7 - date.getUTCDay());
  return new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(date);
}
function dayLabel(key: string) {
  const today = dateFromKey(dateKey());
  const date = dateFromKey(key);
  const diff = Math.round((today.getTime() - date.getTime()) / 86400000);
  const label =
    diff === 0
      ? "Hoje"
      : diff === 1
        ? "Ontem"
        : new Intl.DateTimeFormat("pt-BR", {
            weekday: "long",
            timeZone: "UTC",
          }).format(date);
  const formatted = new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(date);
  return { label: label.charAt(0).toUpperCase() + label.slice(1), formatted };
}
const primary =
  "flex h-11 items-center justify-center gap-2 rounded-xl bg-[#a3e635] px-4 text-sm font-medium text-[#09090b] disabled:opacity-50";

function EmptyIllustration() {
  return (
    <div className="relative h-[200px] w-[200px]" aria-hidden="true">
      <img
        src={orbit}
        alt=""
        className="absolute top-4 left-4"
        width="168"
        height="168"
      />
      <img src={ring} alt="" className="absolute top-[52px] left-[52px]" />
      <img src={activeDot} alt="" className="absolute top-2 left-[92px]" />
      {[
        [159.67, 41.63],
        [175.89, 112.69],
        [130.45, 169.68],
        [57.55, 169.68],
        [12.11, 112.69],
        [28.33, 41.63],
      ].map(([x, y]) => (
        <img
          key={`${x}-${y}`}
          src={dot}
          alt=""
          className="absolute"
          style={{ left: x, top: y }}
        />
      ))}
      <img
        src={logo}
        alt=""
        width="28"
        height="28"
        className="absolute top-[86px] left-[86px]"
      />
    </div>
  );
}
export function WeekPage() {
  const { name } = useOutletContext<{ name: string }>();
  const [week, setWeek] = useState<Week | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [online, setOnline] = useState(navigator.onLine);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [working, setWorking] = useState(false);
  const [manager, setManager] = useState(false);
  const [form, setForm] = useState<"create" | Goal | null>(null);
  const [deleting, setDeleting] = useState<Goal | null>(null);
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    goalId?: string;
    completionId?: string;
  } | null>(null);
  const load = useCallback(async () => {
    try {
      const result = await goalsApi.week();
      setWeek(result);
      setLastSaved(new Date());
      setError("");
    } catch {
      setError("Não deu pra carregar sua semana. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    let active = true;
    goalsApi
      .week()
      .then((result) => {
        if (active) {
          setWeek(result);
          setLastSaved(new Date());
          setError("");
        }
      })
      .catch(() => {
        if (active)
          setError("Não deu pra carregar sua semana. Tente novamente.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => {
      active = false;
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
    };
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timer);
  }, [toast]);
  async function save(name: string, target: number) {
    if (typeof form === "object" && form)
      await goalsApi.update(form.id, name, target);
    else await goalsApi.create(name, target);
    setForm(null);
    setToast({
      message: form === "create" ? "Meta cadastrada." : "Meta atualizada.",
    });
    await load();
  }
  async function mark(goal: Goal) {
    setWorking(true);
    try {
      const completion = await goalsApi.complete(goal.id);
      setToast({
        message: "Meta marcada.",
        goalId: goal.id,
        completionId: completion.id,
      });
      await load();
    } catch (cause) {
      await load();
      if (cause instanceof ApiError && cause.status === 409) {
        setToast({
          message:
            "Esta meta já foi marcada ou concluída. Sua semana foi atualizada.",
        });
      } else setError("Não foi possível marcar a meta. Tente novamente.");
    } finally {
      setWorking(false);
    }
  }
  async function undo(goalId: string, completionId: string) {
    setWorking(true);
    try {
      await goalsApi.undo(goalId, completionId);
      setToast(null);
      await load();
    } catch {
      setError("Não foi possível desfazer. Tente novamente.");
    } finally {
      setWorking(false);
    }
  }
  async function remove() {
    if (!deleting) return;
    setWorking(true);
    try {
      await goalsApi.remove(deleting.id);
      setDeleting(null);
      setToast({ message: "Meta excluída." });
      await load();
    } catch {
      setError("Não foi possível excluir a meta. Tente novamente.");
      setDeleting(null);
    } finally {
      setWorking(false);
    }
  }
  async function signOut() {
    setWorking(true);
    try {
      const result = await authClient.signOut();
      if (result.error) throw result.error;
      window.location.assign("/");
    } catch {
      setError("Não foi possível sair. Tente novamente.");
      setWorking(false);
    }
  }
  const completions = week?.completions ?? [];
  const goals = week?.goals ?? [];
  const count = (id: string) =>
    completions.filter((item) => item.goalId === id).length;
  const history = [...completions]
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
    .reduce<Record<string, typeof completions>>((acc, item) => {
      (acc[item.completionDate] ??= []).push(item);
      return acc;
    }, {});
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  return (
    <main className="mx-auto min-h-screen max-w-[1080px] px-5 pt-10 pb-24 max-[600px]:pt-6">
      <header
        className={`flex items-center justify-between gap-3 ${manager ? "max-[600px]:hidden" : ""}`}
      >
        <div className="flex items-center gap-3">
          <img src={logo} width="28" height="28" alt="" />
          {loading ? (
            <div
              className="h-6 w-[180px] rounded-xl bg-[#18181b]"
              aria-hidden="true"
            />
          ) : goals.length ? (
            <h1 className="text-xl leading-7 font-semibold">{weekLabel()}</h1>
          ) : (
            <span className="text-xl font-semibold">ritmo</span>
          )}
        </div>
        <div className="relative flex items-center gap-3">
          {goals.length > 0 && (
            <button
              className={`${primary} max-[600px]:hidden`}
              onClick={() => setForm("create")}
              disabled={!online}
            >
              <img src={plusDark} alt="" width="16" height="16" />
              Cadastrar meta
            </button>
          )}
          <button
            onClick={() => setMenu(!menu)}
            className="h-9 w-9 rounded-full border border-[#27272a] bg-[#1f1f23] text-xs"
            aria-label="Conta"
            aria-expanded={menu}
          >
            {loading ? "" : initials}
          </button>
          {menu && (
            <div className="absolute top-11 right-0 z-20 rounded-xl border border-[#27272a] bg-[#18181b] p-2">
              <button
                onClick={signOut}
                disabled={working}
                className="px-4 py-2 text-sm"
              >
                Sair
              </button>
            </div>
          )}
        </div>
      </header>
      {!online && (
        <div
          className="mt-6 flex gap-3 rounded-xl bg-[#18181b] px-4 py-3 text-sm leading-5 text-[#f4f4f5]"
          role="status"
        >
          <img src={infoIcon} width="20" height="20" className="shrink-0 self-start" alt="" />
          <span>
            Você está sem conexão.
            {lastSaved
              ? ` Mostrando o que foi salvo às ${new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: zone }).format(lastSaved)}.`
              : ""}{" "}
            Dá pra marcar metas de novo quando a conexão voltar.
          </span>
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-[#7f1d1d] bg-[#2a1011] p-4 text-sm text-[#fca5a5]"
        >
          <span>{error}</span>
          <button
            className="underline"
            onClick={() => {
              setLoading(true);
              void load();
            }}
          >
            Tentar novamente
          </button>
        </div>
      )}
      {loading ? (
        <div
          className="mt-8 grid gap-16 md:grid-cols-[400px_1fr] max-[600px]:gap-8"
          role="status"
          aria-label="Carregando sua semana"
        >
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <div className="h-2 w-full rounded-full bg-[#18181b]" />
              <div className="h-4 w-60 max-w-full rounded-md bg-[#18181b]" />
            </div>
            <div className="h-px w-full bg-[#18181b]" />
            <div className="flex flex-wrap gap-2">
              {[96, 150, 200, 120, 170, 90].map((width) => (
                <div
                  key={width}
                  style={{ width }}
                  className="h-9 rounded-full bg-[#18181b]"
                />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-4 md:border-l md:border-[#18181b] md:pl-16">
            <div className="h-6 w-[140px] rounded-md bg-[#18181b]" />
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <div key={item} className="h-5 w-full rounded-md bg-[#18181b]" />
            ))}
          </div>
        </div>
      ) : week && !goals.length ? (
        <section className="mx-auto flex max-w-[480px] flex-col items-center gap-6 pt-24 text-center">
          <EmptyIllustration />
          <div>
            <h2 className="text-xl leading-7 font-semibold">
              Sua semana começa aqui
            </h2>
            <p className="mt-2 leading-6 text-[#a1a1aa]">
              Cadastre uma atividade que te faz bem e quantas vezes por semana
              você quer fazer.
            </p>
          </div>
          <button
            className={primary}
            onClick={() => setForm("create")}
            disabled={!online}
          >
            <img src={plusDark} alt="" width="16" height="16" />
            Cadastrar primeira meta
          </button>
        </section>
      ) : week && manager ? (
        <section className="mt-8 grid gap-16 md:grid-cols-[400px_1fr] max-[600px]:mt-0 max-[600px]:gap-8">
          <div>
            <button
              className="flex items-center gap-2 text-sm text-[#a1a1aa] max-[600px]:h-11 max-[600px]:w-11 max-[600px]:justify-center max-[600px]:rounded-xl max-[600px]:bg-[#18181b]"
              aria-label="Voltar pra semana"
              onClick={() => setManager(false)}
            >
              <img src={backIcon} width="20" height="20" alt="" />{" "}
              <span className="max-[600px]:hidden">Voltar pra semana</span>
            </button>
            <h2 className="mt-4 text-[28px] font-semibold max-[600px]:absolute max-[600px]:top-[32px] max-[600px]:left-[76px] max-[600px]:mt-0 max-[600px]:text-xl">
              Suas metas
            </h2>
            <p className="mt-4 text-[#a1a1aa]">
              {goals.length} metas, {week.planned} vezes por semana no total.
            </p>
            <p className="mt-4 text-sm text-[#a1a1aa] max-[600px]:hidden">
              O lápis muda o nome ou quantas vezes por semana. A lixeira apaga a
              meta e o que você marcou nela nesta semana.
            </p>
          </div>
          <div>
            {goals.map((goal) => (
              <div
                key={goal.id}
                className="flex min-h-[76px] items-center justify-between gap-3 border-b border-[#18181b]"
              >
                <div>
                  <p>{goal.name}</p>
                  <p className="mt-1 text-sm text-[#a1a1aa]">
                    {count(goal.id)} de {goal.weeklyTarget} vezes nesta semana
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#18181b]"
                    aria-label={`Editar ${goal.name}`}
                    onClick={() => setForm(goal)}
                    disabled={!online}
                  >
                    <img src={editIcon} width="20" height="20" alt="" />
                  </button>
                  <button
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#18181b]"
                    aria-label={`Excluir ${goal.name}`}
                    onClick={() => setDeleting(goal)}
                    disabled={!online}
                  >
                    <img src={deleteIcon} width="20" height="20" alt="" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        week && (
          <div className="mt-8 grid gap-16 md:grid-cols-[400px_1fr] max-[600px]:gap-8">
            <section>
              <div className="h-2 overflow-hidden rounded-full bg-[#18181b]">
                <div
                  className="h-full rounded-full bg-[#a3e635]"
                  style={{ width: `${week.percentage}%` }}
                />
              </div>
              <div className="mt-3 flex justify-between gap-2 text-sm">
                <span className="text-[#a1a1aa]">
                  Você completou {week.completed} de {week.planned} vezes nesta
                  semana.
                </span>
                <span>{week.percentage}%</span>
              </div>
              {goals.length > 0 &&
                goals.every((goal) => count(goal.id) >= goal.weeklyTarget) && (
                  <div className="mt-6 flex gap-3 rounded-xl bg-[#a3e635]/12 p-4">
                    <img src={weekDoneIcon} width="20" height="20" className="shrink-0 self-start" alt="" />
                    <div>
                      <p className="font-medium">Semana fechada</p>
                      <p className="mt-1 text-sm leading-5 text-[#a1a1aa]">
                        Você completou as {week.planned} vezes que planejou. A
                        próxima semana começa domingo, {nextSunday()}.
                      </p>
                    </div>
                  </div>
                )}
              <hr className="my-6 border-[#18181b]" />
              <div className="flex flex-wrap gap-2">
                {goals.map((goal) => {
                  const n = count(goal.id);
                  const done = n >= goal.weeklyTarget;
                  const today = completions.some(
                    (item) =>
                      item.goalId === goal.id &&
                      item.completionDate === dateKey(),
                  );
                  return (
                    <button
                      key={goal.id}
                      title={goal.name}
                      disabled={working || !online || done || today}
                      onClick={() => mark(goal)}
                      className={`flex h-9 max-w-full items-center gap-2 rounded-full border px-3 text-sm ${done ? "border-transparent bg-[#18181b] text-[#a1a1aa]" : today ? "border-[#27272a] text-[#a1a1aa]" : "border-dashed border-[#27272a] bg-[#0f0f12]"}`}
                    >
                      <img
                        src={done ? checkDone : today ? checkToday : plus}
                        alt=""
                        width="16"
                        height="16"
                      />
                      <span className="max-w-[200px] truncate">
                        {goal.name}
                      </span>
                      <span
                        className={
                          done
                            ? "text-xs text-[#bef264]"
                            : "text-xs text-[#a1a1aa]"
                        }
                      >
                        {n}/{goal.weeklyTarget}
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                className="mt-6 text-sm text-[#a1a1aa] underline"
                onClick={() => setManager(true)}
              >
                Gerenciar metas
              </button>
            </section>
            <section className="md:border-l md:border-[#18181b] md:pl-16">
              <h2 className="mb-6 text-xl font-semibold">Sua semana</h2>
              {!completions.length ? (
                <p className="text-[#a1a1aa]">
                  Você ainda não completou nenhuma meta nesta semana. Quando
                  fizer uma, toque nela aqui em cima.
                </p>
              ) : (
                Object.entries(history).map(([key, items]) => {
                  const day = dayLabel(key);
                  return (
                    <div className="mb-8" key={key}>
                      <h3 className="mb-4 text-lg font-medium">
                        {day.label}{" "}
                        <span className="ml-1 text-xs font-normal text-[#a1a1aa]">
                          ({day.formatted})
                        </span>
                      </h3>
                      <ul className="flex flex-col gap-3">
                        {items.map((item) => {
                          const goal = goals.find((g) => g.id === item.goalId);
                          return (
                            <li
                              key={item.id}
                              className="flex items-center gap-2 text-sm"
                            >
                              <img
                                src={checkCircle}
                                alt=""
                                width="16"
                                height="16"
                              />
                              <span className="hidden text-[#a1a1aa] md:inline">
                                Você completou
                              </span>
                              <span
                                className="min-w-0 flex-1 truncate font-medium"
                                title={goal?.name}
                              >
                                {goal?.name}
                              </span>
                              <span className="text-[#a1a1aa]">
                                {new Intl.DateTimeFormat("pt-BR", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  timeZone: zone,
                                }).format(new Date(item.completedAt))}
                              </span>
                              <button
                                disabled={!online || working}
                                className="text-xs text-[#a1a1aa] underline disabled:opacity-50"
                                onClick={() => undo(item.goalId, item.id)}
                              >
                                Desfazer
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })
              )}
            </section>
          </div>
        )
      )}
      {week && goals.length > 0 && (
        <div className="fixed right-0 bottom-0 left-0 border-t border-[#18181b] bg-[#09090b] p-5 min-[601px]:hidden">
          <button
            className={`${primary} w-full`}
            onClick={() => setForm("create")}
            disabled={!online}
          >
            <img src={plusDark} width="16" height="16" alt="" />
            Cadastrar meta
          </button>
        </div>
      )}
      {form && (
        <GoalForm
          key={form === "create" ? "create" : form.id}
          goal={form === "create" ? undefined : form}
          completed={form === "create" ? 0 : count(form.id)}
          onClose={() => setForm(null)}
          onSave={save}
        />
      )}
      {deleting && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-5 max-[600px]:items-end max-[600px]:p-0"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !working) setDeleting(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            className="w-full max-w-[400px] rounded-2xl border border-[#27272a] bg-[#0f0f12] p-6 max-[600px]:max-w-none max-[600px]:rounded-b-none max-[600px]:px-5 max-[600px]:pt-3 max-[600px]:pb-8"
          >
            <div
              className="mx-auto mb-6 hidden h-1 w-10 rounded-full bg-[#3f3f46] max-[600px]:block"
              aria-hidden="true"
            />
            <h2 id="delete-title" className="text-xl font-semibold">
              Excluir “{deleting.name}”?
            </h2>
            <p className="mt-3 text-sm text-[#a1a1aa] max-[600px]:mt-6">
              As {count(deleting.id)} vezes que você marcou nesta semana também
              saem do histórico. Não dá pra desfazer.
            </p>
            <div className="mt-8 flex justify-end gap-3 max-[600px]:mt-9 max-[600px]:flex-col-reverse">
              <button
                onClick={() => setDeleting(null)}
                disabled={working}
                className="h-11 rounded-xl bg-[#18181b] px-4 text-sm"
              >
                Cancelar
              </button>
              <button
                onClick={remove}
                disabled={working}
                className="h-11 rounded-xl bg-[#f87171] px-4 text-sm text-[#09090b]"
              >
                {working ? "Excluindo…" : "Excluir meta"}
              </button>
            </div>
          </section>
        </div>
      )}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-xl border border-[#27272a] bg-[#18181b] px-4 py-3 text-sm max-[600px]:bottom-24"
        >
          <span>{toast.message}</span>
          {toast.goalId && toast.completionId && (
            <button
              className="text-[#bef264] underline"
              disabled={working || !online}
              onClick={() => undo(toast.goalId!, toast.completionId!)}
            >
              Desfazer
            </button>
          )}
        </div>
      )}
    </main>
  );
}
