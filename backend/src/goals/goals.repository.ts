import { and, eq, sql } from "drizzle-orm";
import { db } from "../db";
import { goals, goalCompletions } from "../db/schema";

export async function listGoals(userId: string) {
  return db.select().from(goals).where(eq(goals.userId, userId));
}

export async function createGoal(
  userId: string,
  name: string,
  weeklyTarget: number,
) {
  const [goal] = await db
    .insert(goals)
    .values({ userId, name, weeklyTarget })
    .onConflictDoNothing()
    .returning();

  return goal;
}

export async function updateGoal(
  userId: string,
  id: string,
  name: string,
  weeklyTarget: number,
) {
  const [goal] = await db
    .update(goals)
    .set({ name, weeklyTarget })
    .where(and(eq(goals.id, id), eq(goals.userId, userId)))
    .returning();
  return goal;
}

export async function deleteGoal(userId: string, id: string) {
  return db.transaction(async (tx) => {
    const [goal] = await tx
      .select({ id: goals.id })
      .from(goals)
      .where(and(eq(goals.id, id), eq(goals.userId, userId)))
      .for("update");
    if (!goal) return false;
    await tx.delete(goalCompletions).where(eq(goalCompletions.goalId, id));
    await tx
      .delete(goals)
      .where(and(eq(goals.id, id), eq(goals.userId, userId)));
    return true;
  });
}

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

export async function withLockedGoal<T>(
  userId: string,
  id: string,
  action: (tx: Transaction, goal: typeof goals.$inferSelect) => Promise<T>,
) {
  return db.transaction(async (tx) => {
    const [goal] = await tx
      .select()
      .from(goals)
      .where(and(eq(goals.id, id), eq(goals.userId, userId)))
      .for("update");
    if (!goal) return undefined;
    return action(tx, goal);
  });
}

const today = sql<string>`(now() AT TIME ZONE 'America/Sao_Paulo')::date`;
const weekStart = sql<string>`(${today} - extract(dow from ${today})::int)`;

export async function getWeekData(userId: string) {
  return db.transaction(
    async (tx) => {
      const items = await tx
        .select()
        .from(goals)
        .where(eq(goals.userId, userId));
      const completions = await tx
        .select({
          id: goalCompletions.id,
          goalId: goalCompletions.goalId,
          completedAt: goalCompletions.completedAt,
          completionDate: goalCompletions.completionDate,
        })
        .from(goalCompletions)
        .innerJoin(goals, eq(goalCompletions.goalId, goals.id))
        .where(
          and(
            eq(goals.userId, userId),
            sql`${goalCompletions.completionDate} >= ${weekStart}`,
            sql`${goalCompletions.completionDate} <= ${today}`,
          ),
        );
      return { goals: items, completions };
    },
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );
}

export async function getCompletionCounts(tx: Transaction, goalId: string) {
  const [counts] = await tx
    .select({
      week: sql<number>`count(*)::int`,
      today: sql<number>`count(*) filter (where ${goalCompletions.completionDate} = ${today})::int`,
    })
    .from(goalCompletions)
    .where(
      and(
        eq(goalCompletions.goalId, goalId),
        sql`${goalCompletions.completionDate} >= ${weekStart}`,
        sql`${goalCompletions.completionDate} <= ${today}`,
      ),
    );
  return counts!;
}

export async function insertCompletion(tx: Transaction, goalId: string) {
  const [completion] = await tx
    .insert(goalCompletions)
    .values({ goalId, completionDate: today })
    .returning();
  return completion;
}

export async function removeCompletion(
  tx: Transaction,
  goalId: string,
  id: string,
) {
  const removed = await tx
    .delete(goalCompletions)
    .where(
      and(
        eq(goalCompletions.id, id),
        eq(goalCompletions.goalId, goalId),
        sql`${goalCompletions.completionDate} >= ${weekStart}`,
        sql`${goalCompletions.completionDate} <= ${today}`,
      ),
    )
    .returning({ id: goalCompletions.id });
  return removed.length > 0;
}
