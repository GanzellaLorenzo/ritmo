import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { ApiError } from "../goals.service";
import type { Goal } from "../goals.types";
import minusIcon from "../../../assets/goals/minus.svg";
import plusIcon from "../../../assets/goals/plus-step.svg";

type Props = {
  goal?: Goal;
  completed: number;
  onClose: () => void;
  onSave: (name: string, target: number) => Promise<void>;
};
export function GoalForm({ goal, completed, onClose, onSave }: Props) {
  const [name, setName] = useState(goal?.name ?? "");
  const [target, setTarget] = useState(goal?.weeklyTarget ?? 3);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    input.current?.focus();
  }, []);
  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Informe o nome da atividade.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await onSave(name.trim(), target);
    } catch (e) {
      setError(
        e instanceof ApiError && e.status === 409
          ? "Você já tem uma meta com esse nome. Use outro nome."
          : "Não foi possível salvar. Tente novamente.",
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-black/70 max-[600px]:items-end"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="goal-form-title"
        className="flex h-full w-full max-w-[400px] flex-col bg-[#0f0f12] px-6 py-8 max-[600px]:h-auto max-[600px]:max-w-none max-[600px]:rounded-t-2xl max-[600px]:px-5 max-[600px]:pt-[13px]"
      >
        <div
          className="mx-auto mb-6 hidden h-1 w-10 rounded-full bg-[#3f3f46] max-[600px]:block"
          aria-hidden="true"
        />
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="goal-form-title"
              className="text-xl leading-7 font-semibold"
            >
              {goal ? "Editar meta" : "Cadastrar meta"}
            </h2>
            <p className="mt-2 text-sm leading-5 text-[#a1a1aa]">
              {goal
                ? "Mude o nome ou quantas vezes por semana. O que você já marcou continua contando."
                : "Uma atividade que te faz bem e quantas vezes por semana você quer fazer."}
            </p>
          </div>
          <button
            type="button"
            aria-label="Fechar"
            className="text-xl text-[#a1a1aa]"
            onClick={onClose}
            disabled={saving}
          >
            ×
          </button>
        </div>
        <form
          onSubmit={submit}
          className="mt-8 flex flex-1 flex-col gap-6 max-[600px]:mt-6"
        >
          <label className="flex flex-col gap-2 text-sm font-medium">
            Qual a atividade?
            <input
              ref={input}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Meditar, nadar, ler..."
              className="h-12 rounded-xl border border-[#27272a] bg-[#0f0f12] px-4 text-base outline-none focus:border-2 focus:border-[#a3e635] focus:pl-[15px]"
              disabled={saving}
            />
            {error && (
              <span role="alert" className="text-xs font-normal text-[#f87171]">
                {error}
              </span>
            )}
          </label>
          <div>
            <p className="mb-2 text-sm font-medium">
              Quantas vezes por semana?
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Diminuir frequência"
                className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#18181b] disabled:opacity-40"
                onClick={() => setTarget(target - 1)}
                disabled={saving || target <= 1}
              >
                <img src={minusIcon} width="20" height="20" alt="" />
              </button>
              <div className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[#27272a] bg-[#0f0f12]">
                <strong className="text-xl">{target}</strong>
                <span className="text-[#a1a1aa]">x na semana</span>
              </div>
              <button
                type="button"
                aria-label="Aumentar frequência"
                className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#18181b] disabled:opacity-40"
                onClick={() => setTarget(target + 1)}
                disabled={saving || target >= 7}
              >
                <img src={plusIcon} width="20" height="20" alt="" />
              </button>
            </div>
            <p className="mt-2 text-xs text-[#a1a1aa]">
              De 1 a 7 vezes por semana.
            </p>
          </div>
          {goal && completed > target && (
            <p className="rounded-xl bg-[#18181b] p-4 text-sm text-[#a1a1aa]">
              Você já marcou {completed} vezes nesta semana. Com {target}, a
              meta fica fechada até domingo.
            </p>
          )}
          <div className="mt-auto flex gap-3 pt-6 max-[600px]:pt-0">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="h-11 flex-1 rounded-xl bg-[#18181b] text-sm font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || !name.trim()}
              className="h-11 flex-1 rounded-xl bg-[#a3e635] text-sm font-medium text-[#09090b] disabled:bg-[#18181b] disabled:text-[#52525b]"
            >
              {saving ? "Salvando…" : goal ? "Salvar alterações" : "Salvar"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
