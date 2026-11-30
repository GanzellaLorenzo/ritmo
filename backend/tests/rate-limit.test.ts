import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { createServer } from "node:net";

if (
  !process.env.TEST_DATABASE_URL ||
  process.env.DATABASE_URL !== process.env.TEST_DATABASE_URL
) {
  throw new Error(
    "Use um banco isolado: DATABASE_URL deve ser igual a TEST_DATABASE_URL",
  );
}

let server: ReturnType<typeof Bun.spawn>;
let base = "";

async function post(path: string, ip: string) {
  return fetch(`${base}/api/auth/${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: base,
      "X-Real-IP": ip,
    },
    body: JSON.stringify({
      email: "ausente@example.com",
      password: "senha-invalida",
    }),
  });
}

beforeAll(async () => {
  const socket = createServer();
  await new Promise<void>((resolve) =>
    socket.listen(0, "127.0.0.1", resolve),
  );
  const address = socket.address();
  if (!address || typeof address === "string")
    throw new Error("Porta indisponível");
  const port = address.port;
  await new Promise<void>((resolve, reject) =>
    socket.close((error) => (error ? reject(error) : resolve())),
  );
  base = `http://localhost:${port}`;
  server = Bun.spawn(["bun", "index.ts"], {
    env: {
      ...process.env,
      NODE_ENV: "production",
      RAILWAY_ENVIRONMENT_ID: "test",
      PORT: String(port),
      BETTER_AUTH_URL: base,
      TRUSTED_ORIGINS: base,
      BETTER_AUTH_SECRET: "segredo-local-para-teste-de-limite-123",
      GOOGLE_CLIENT_ID: "",
      GOOGLE_CLIENT_SECRET: "",
    },
    stdout: "ignore",
    stderr: "ignore",
  });
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      if ((await fetch(`${base}/api/auth/ok`)).ok) return;
    } catch {}
    await Bun.sleep(100);
  }
  throw new Error("Servidor de teste não iniciou");
}, 15_000);

afterAll(async () => {
  server?.kill();
  await server?.exited;
});

describe("limite de autenticação", () => {
  test("limita login por IP sem bloquear outro IP", async () => {
    for (let i = 0; i < 5; i++) {
      expect((await post("sign-in/email", "203.0.113.10")).status).toBe(401);
    }
    expect((await post("sign-in/email", "203.0.113.10")).status).toBe(429);
    expect((await post("sign-in/email", "203.0.113.11")).status).toBe(401);
  });

  test("limita solicitações de recuperação por IP", async () => {
    for (let i = 0; i < 5; i++) {
      expect((await post("request-password-reset", "203.0.113.12")).status).toBe(
        200,
      );
    }
    expect((await post("request-password-reset", "203.0.113.12")).status).toBe(
      429,
    );
    expect((await post("request-password-reset", "203.0.113.13")).status).toBe(
      200,
    );
  });
});
