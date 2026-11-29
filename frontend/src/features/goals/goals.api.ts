export type Goal = {
  id: string;
  name: string;
  weeklyTarget: number;
  createdAt: string;
  userId: string;
};
export type Completion = {
  id: string;
  goalId: string;
  completionDate: string;
  completedAt: string;
};
export type Week = {
  goals: Goal[];
  completions: Completion[];
  planned: number;
  completed: number;
  percentage: number;
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`/api/goals${path}`, {
    ...options,
    headers: {
      ...(options?.body ? { "Content-Type": "application/json" } : {}),
      ...options?.headers,
    },
  });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new ApiError(
      data?.message || "Não foi possível concluir. Tente novamente.",
      response.status,
    );
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}
export const goalsApi = {
  week: () => request<Week>("/week"),
  create: (name: string, weeklyTarget: number) =>
    request<Goal>("", {
      method: "POST",
      body: JSON.stringify({ name, weeklyTarget }),
    }),
  update: (id: string, name: string, weeklyTarget: number) =>
    request<Goal>(`/${id}`, {
      method: "PUT",
      body: JSON.stringify({ name, weeklyTarget }),
    }),
  remove: (id: string) => request<void>(`/${id}`, { method: "DELETE" }),
  complete: (id: string) =>
    request<Completion>(`/${id}/completions`, { method: "POST" }),
  undo: (goalId: string, id: string) =>
    request<void>(`/${goalId}/completions/${id}`, { method: "DELETE" }),
};
