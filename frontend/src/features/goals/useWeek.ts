import { useCallback, useEffect, useState } from "react";
import { authClient } from "../../lib/auth-client";
import { ApiError, goalsApi } from "./goals.service";
import type { Goal, Week } from "./goals.types";
import { dateKey } from "./week-date";

export function useWeek() {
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
    let currentDay = dateKey();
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
    const checkDay = () => {
      const nextDay = dateKey();
      if (navigator.onLine && nextDay !== currentDay) {
        currentDay = nextDay;
        void load();
      }
    };
    const up = () => {
      setOnline(true);
      currentDay = dateKey();
      void load();
    };
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    window.addEventListener("focus", checkDay);
    document.addEventListener("visibilitychange", checkDay);
    const dayTimer = window.setInterval(checkDay, 60_000);
    return () => {
      active = false;
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
      window.removeEventListener("focus", checkDay);
      document.removeEventListener("visibilitychange", checkDay);
      window.clearInterval(dayTimer);
    };
  }, [load]);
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
      if (week?.goals.length === 1) setManager(false);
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
  return {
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
  };
}
