import express from "express";
import { apiReference } from "@scalar/express-api-reference";
import { goalsOpenApi } from "./src/docs/openapi";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./src/auth";
import { goalsRouter } from "./src/goals/goals.routes";
import { fileURLToPath } from "node:url";

export const app = express();

app.get("/openapi.json", (_req, res) => res.json(goalsOpenApi));
app.use(
  "/docs",
  apiReference({
    sources: [
      { url: "/openapi.json", title: "Metas" },
      { url: "/api/auth/open-api/generate-schema", title: "Autenticação" },
    ],
  }),
);

app.all("/api/auth/*splat", toNodeHandler(auth));
app.use(express.json());
app.use("/api/goals", goalsRouter);

if (process.env.NODE_ENV === "production") {
  const frontendDir = fileURLToPath(
    new URL("../frontend/dist/", import.meta.url),
  );
  app.use(express.static(frontendDir));
  app.get(
    ["/", "/cadastro", "/esqueci-senha", "/nova-senha", "/semana"],
    (_req, res) => {
      res.sendFile("index.html", { root: frontendDir });
    },
  );
}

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
      return res.status(error.status).json({
        message:
          error.status === 413 ? "Requisição muito grande" : "JSON inválido",
      });
    }
    console.error(error);
    return res.status(500).json({ message: "Erro interno do servidor" });
  },
);

if (import.meta.main) {
  const port = Number(process.env.PORT ?? 3001);
  app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
  });
}
