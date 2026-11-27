import { z } from "zod";

export const goalSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome da meta"),
  weeklyTarget: z.number().int().min(1).max(7),
});
