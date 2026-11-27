import express from "express";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./src/auth";

const app = express();

app.all("/api/auth/*splat", toNodeHandler(auth));
app.use(express.json());

app.listen(3001, () => {
  console.log("Servidor rodando em http://localhost:3001");
});
