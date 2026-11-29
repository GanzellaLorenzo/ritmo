import { useOutletContext } from "react-router";
import logo from "../../assets/design/logo.svg";
import plusDark from "../../assets/goals/plus-dark.svg";
import editIcon from "../../assets/goals/edit.svg";
import deleteIcon from "../../assets/goals/delete.svg";
import backIcon from "../../assets/goals/arrow.svg";
import weekDoneIcon from "../../assets/goals/week-done.svg";
import infoIcon from "../../assets/goals/info.svg";
import { useWeek } from "./useWeek";
import { EmptyWeek } from "./components/EmptyWeek";
import { weekLabel, nextSunday, zone } from "./week-date";
import { GoalList } from "./components/GoalList";
import { WeekHistory } from "./components/WeekHistory";
import { GoalForm } from "./components/GoalForm";

const primary =
  "flex h-11 items-center justify-center gap-2 rounded-xl bg-[#a3e635] px-4 text-sm font-medium text-[#09090b] disabled:opacity-50";

export function WeekPage() {
  const { name } = useOutletContext<{ name: string }>();
  const {
    week,
    loading,
    setLoading,
    error,
    online,
    lastSaved,
    working,
    manager,
    setManager,
    form,
    setForm,
    deleting,
    setDeleting,
    menu,
    setMenu,
    toast,
    load,
    save,
    mark,
    undo,
    remove,
    signOut,
    completions,
    goals,
    count,
    history,
  } = useWeek();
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
          <img
            src={infoIcon}
            width="20"
            height="20"
            className="shrink-0 self-start"
            alt=""
          />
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
        <EmptyWeek online={online} onCreate={() => setForm("create")} />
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
                    <img
                      src={weekDoneIcon}
                      width="20"
                      height="20"
                      className="shrink-0 self-start"
                      alt=""
                    />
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
              <GoalList
                goals={goals}
                completions={completions}
                working={working}
                online={online}
                count={count}
                mark={mark}
              />
              <button
                className="mt-6 text-sm text-[#a1a1aa] underline"
                onClick={() => setManager(true)}
              >
                Gerenciar metas
              </button>
            </section>
            <WeekHistory
              goals={goals}
              completions={completions}
              history={history}
              online={online}
              working={working}
              undo={undo}
            />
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
