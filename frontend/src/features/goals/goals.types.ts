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
