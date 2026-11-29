import type { Goal, Completion } from "../goals.types";
import { dateKey } from "../week-date";
import plus from "../../../assets/goals/plus.svg";
import checkToday from "../../../assets/goals/check-today.svg";
import checkDone from "../../../assets/goals/check-done.svg";

export function GoalList({
  goals,
  completions,
  working,
  online,
  count,
  mark,
}: {
  goals: Goal[];
  completions: Completion[];
  working: boolean;
  online: boolean;
  count: (id: string) => number;
  mark: (goal: Goal) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {goals.map((goal) => {
        const n = count(goal.id);
        const done = n >= goal.weeklyTarget;
        const today = completions.some(
          (item) =>
            item.goalId === goal.id && item.completionDate === dateKey(),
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
            <span className="max-w-[200px] truncate">{goal.name}</span>
            <span
              className={
                done ? "text-xs text-[#bef264]" : "text-xs text-[#a1a1aa]"
              }
            >
              {n}/{goal.weeklyTarget}
            </span>
          </button>
        );
      })}
    </div>
  );
}
