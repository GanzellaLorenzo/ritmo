import express from "express";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./src/auth";
import { goalsRouter } from "./src/goals/goals.routes";

export const app = express();

app.all("/api/auth/*splat", toNodeHandler(auth));
app.use(express.json());
app.use("/api/goals", goalsRouter);

app.use(
  (
    error: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    if (
      error &&
      typeof error === "object" &&
      "status" in error &&
      (error.status === 400 || error.status === 413)
    ) {
      return res
        .status(error.status)
        .json({
          message:
            error.status === 413 ? "Requisição muito grande" : "JSON inválido",
        });
    }
    console.error(error);
    return res.status(500).json({ message: "Erro interno do servidor" });
  },
);

if (import.meta.main) {
  app.listen(3001, () => {
    console.log("Servidor rodando em http://localhost:3001");
  });
}
