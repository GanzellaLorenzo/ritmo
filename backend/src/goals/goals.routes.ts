import { Router } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { z } from "zod";
import { auth } from "../auth";
import { trustedOrigins } from "../origins";
import { goalSchema } from "./goals.validation";
import * as goalsService from "./goals.service";

export const goalsRouter = Router();

goalsRouter.use((req, res, next) => {
  if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    if (!req.headers.origin || !trustedOrigins.includes(req.headers.origin))
      return res.status(403).json({ message: "Origem não permitida" });
  }
  next();
});

goalsRouter.use(async (req, res, next) => {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });
  if (!session) return res.status(401).json({ message: "Não autenticado" });
  res.locals.userId = session.user.id;
  next();
});

goalsRouter.put("/:id", async (req, res) => {
  const id = z.uuid().safeParse(req.params.id);
  const input = goalSchema.safeParse(req.body);
  if (!id.success || !input.success)
    return res
      .status(400)
      .json({
        message: "Dados inválidos",
        errors: input.success ? undefined : input.error.flatten(),
      });
  const result = await goalsService.updateGoal(
    res.locals.userId,
    id.data,
    input.data.name,
    input.data.weeklyTarget,
  );
  if (result.status === "not_found")
    return res.status(404).json({ message: "Meta não encontrada" });
  if (result.status === "duplicate")
    return res
      .status(409)
      .json({ message: "Já existe uma meta com esse nome" });
  return res.json(result.goal);
});

goalsRouter.delete("/:id", async (req, res) => {
  const id = z.uuid().safeParse(req.params.id);
  if (!id.success) return res.status(400).json({ message: "ID inválido" });
  if (!(await goalsService.deleteGoal(res.locals.userId, id.data)))
    return res.status(404).json({ message: "Meta não encontrada" });
  return res.status(204).end();
});

goalsRouter.get("/", async (_req, res) => {
  const goals = await goalsService.listGoals(res.locals.userId);
  return res.json(goals);
});

goalsRouter.post("/", async (req, res) => {
  const input = goalSchema.safeParse(req.body);
  if (!input.success) {
    return res
      .status(400)
      .json({ message: "Dados inválidos", errors: input.error.flatten() });
  }

  const result = await goalsService.createGoal(
    res.locals.userId,
    input.data.name,
    input.data.weeklyTarget,
  );
  if (result.status === "duplicate") {
    return res
      .status(409)
      .json({ message: "Já existe uma meta com esse nome" });
  }
  return res.status(201).json(result.goal);
});

goalsRouter.get("/week", async (_req, res) => {
  return res.json(await goalsService.getWeek(res.locals.userId));
});

goalsRouter.post("/:id/completions", async (req, res) => {
  const id = z.uuid().safeParse(req.params.id);
  if (!id.success) return res.status(400).json({ message: "ID inválido" });
  const result = await goalsService.completeGoal(res.locals.userId, id.data);
  if (result.status === "not_found")
    return res.status(404).json({ message: "Meta não encontrada" });
  if (result.status === "closed")
    return res
      .status(409)
      .json({ message: "Meta já marcada hoje ou concluída na semana" });
  return res.status(201).json(result.completion);
});

goalsRouter.delete("/:id/completions/:completionId", async (req, res) => {
  const id = z.uuid().safeParse(req.params.id);
  const completionId = z.uuid().safeParse(req.params.completionId);
  if (!id.success || !completionId.success)
    return res.status(400).json({ message: "ID inválido" });
  if (
    !(await goalsService.undoCompletion(
      res.locals.userId,
      id.data,
      completionId.data,
    ))
  )
    return res
      .status(404)
      .json({ message: "Marcação não encontrada nesta semana" });
  return res.status(204).end();
});
