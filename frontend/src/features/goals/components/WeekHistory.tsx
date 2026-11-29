import type { Goal, Completion } from "../goals.types";
import { dayLabel, zone } from "../week-date";
import checkCircle from "../../../assets/goals/check-circle.svg";

export function WeekHistory({
  goals,
  completions,
  history,
  online,
  working,
  undo,
}: {
  goals: Goal[];
  completions: Completion[];
  history: Record<string, Completion[]>;
  online: boolean;
  working: boolean;
  undo: (goalId: string, id: string) => void;
}) {
  return (
    <section className="md:border-l md:border-[#18181b] md:pl-16">
      <h2 className="mb-6 text-xl font-semibold">Sua semana</h2>
      {!completions.length ? (
        <p className="text-[#a1a1aa]">
          Você ainda não completou nenhuma meta nesta semana. Quando fizer uma,
          toque nela aqui em cima.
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
                      <img src={checkCircle} alt="" width="16" height="16" />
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
  );
}
