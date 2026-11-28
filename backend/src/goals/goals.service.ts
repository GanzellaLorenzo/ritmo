import * as goalsRepository from "./goals.repository";

export async function listGoals(userId: string) {
  return goalsRepository.listGoals(userId);
}

export async function createGoal(
  userId: string,
  name: string,
  weeklyTarget: number,
) {
  const goal = await goalsRepository.createGoal(userId, name, weeklyTarget);
  if (!goal) return { status: "duplicate" as const };
  return { status: "created" as const, goal };
}

export async function updateGoal(
  userId: string,
  id: string,
  name: string,
  weeklyTarget: number,
) {
  try {
    const goal = await goalsRepository.updateGoal(
      userId,
      id,
      name,
      weeklyTarget,
    );
    if (!goal) return { status: "not_found" as const };
    return { status: "updated" as const, goal };
  } catch (error) {
    const cause = error instanceof Error ? error.cause : undefined;
    if (
      cause &&
      typeof cause === "object" &&
      "code" in cause &&
      cause.code === "23505" &&
      "constraint_name" in cause &&
      cause.constraint_name === "goals_user_name_unique"
    ) {
      return { status: "duplicate" as const };
    }
    throw error;
  }
}

export async function deleteGoal(userId: string, id: string) {
  return goalsRepository.deleteGoal(userId, id);
}

export async function getWeek(userId: string) {
  const { goals, completions } = await goalsRepository.getWeekData(userId);
  const planned = goals.reduce((sum, goal) => sum + goal.weeklyTarget, 0);
  const progress = goals.reduce(
    (sum, goal) =>
      sum +
      Math.min(
        goal.weeklyTarget,
        completions.filter((item) => item.goalId === goal.id).length,
      ),
    0,
  );
  return {
    goals,
    completions,
    planned,
    completed: completions.length,
    percentage: planned ? Math.round((progress / planned) * 100) : 0,
  };
}

export async function completeGoal(userId: string, id: string) {
  return (
    (await goalsRepository.withLockedGoal(userId, id, async (tx, goal) => {
      const counts = await goalsRepository.getCompletionCounts(tx, id);
      if (counts.today > 0 || counts.week >= goal.weeklyTarget)
        return { status: "closed" as const };
      const completion = await goalsRepository.insertCompletion(tx, id);
      return { status: "created" as const, completion };
    })) ?? { status: "not_found" as const }
  );
}

export async function undoCompletion(
  userId: string,
  goalId: string,
  completionId: string,
) {
  return (
    (await goalsRepository.withLockedGoal(userId, goalId, async (tx) => {
      return goalsRepository.removeCompletion(tx, goalId, completionId);
    })) ?? false
  );
}
