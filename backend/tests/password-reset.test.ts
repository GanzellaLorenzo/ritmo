import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { SMTPServer } from "smtp-server";
import { eq } from "drizzle-orm";

if (
  !process.env.TEST_DATABASE_URL ||
  process.env.DATABASE_URL !== process.env.TEST_DATABASE_URL
) {
  throw new Error(
    "Use um banco isolado: DATABASE_URL deve ser igual a TEST_DATABASE_URL",
  );
}

let smtp: SMTPServer;
let appServer: ReturnType<typeof import("../index").app.listen>;
let base: string;
let messages: string[] = [];
let userId = "";
const originalResendKey = process.env.RESEND_API_KEY;
const email = `reset-${crypto.randomUUID()}@example.com`;
const origin = "http://localhost:3001";

async function post(path: string, body: object) {
  const response = await fetch(`${base}/api/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin },
    body: JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

function latestToken() {
  const match = messages
    .at(-1)
    ?.replace(/=\r?\n/g, "")
    .match(/\/reset-password\/([^?\s]+)/);
  if (!match) throw new Error("Link de redefinição não recebido");
  return match[1]!;
}

beforeAll(async () => {
  process.env.RESEND_API_KEY = "";
  smtp = new SMTPServer({
    authOptional: true,
    disabledCommands: ["STARTTLS"],
    onData(stream, _session, callback) {
      let message = "";
      stream.on("data", (chunk) => {
        message += chunk.toString();
      });
      stream.on("end", () => {
        messages.push(message);
        callback();
      });
    },
  });
  await new Promise<void>((resolve) => smtp.listen(0, "127.0.0.1", resolve));
  const address = smtp.server.address();
  if (!address || typeof address === "string")
    throw new Error("SMTP indisponível");
  process.env.SMTP_PORT = String(address.port);
  const { app } = await import("../index");
  appServer = app.listen(0);
  const appAddress = appServer.address();
  if (!appAddress || typeof appAddress === "string")
    throw new Error("Servidor indisponível");
  base = `http://localhost:${appAddress.port}`;
  const signup = await post("sign-up/email", {
    name: "Teste",
    email,
    password: "senha-antiga-123",
  });
  expect(signup.status).toBe(200);
  userId = (signup.body as any).user.id;
});

afterAll(async () => {
  appServer?.close();
  if (smtp) await new Promise<void>((resolve) => smtp.close(resolve));
  if (originalResendKey === undefined) delete process.env.RESEND_API_KEY;
  else process.env.RESEND_API_KEY = originalResendKey;
});

describe("recuperação de senha", () => {
  test("envia link e permite trocar a senha uma única vez", async () => {
    expect(
      (
        await post("request-password-reset", {
          email,
          redirectTo: "http://localhost:3001/nova-senha",
        })
      ).status,
    ).toBe(200);
    const token = latestToken();
    expect(
      (await post("reset-password", { token, newPassword: "senha-nova-123" }))
        .status,
    ).toBe(200);
    expect(
      (await post("reset-password", { token, newPassword: "senha-outra-123" }))
        .status,
    ).toBe(400);
    expect(
      (await post("sign-in/email", { email, password: "senha-antiga-123" }))
        .status,
    ).toBe(401);
    expect(
      (await post("sign-in/email", { email, password: "senha-nova-123" }))
        .status,
    ).toBe(200);
  });
  test("aguarda 60 segundos e invalida o link anterior após reenvio", async () => {
    const { db } = await import("../src/db");
    const { verification } = await import("../src/db/schema");
    await db
      .update(verification)
      .set({ expiresAt: new Date(0) })
      .where(eq(verification.identifier, `reset-throttle:${userId}`));
    expect((await post("request-password-reset", { email })).status).toBe(200);
    const oldToken = latestToken();
    const count = messages.length;
    expect((await post("request-password-reset", { email })).status).toBe(200);
    expect(messages.length).toBe(count);
    await db
      .update(verification)
      .set({ expiresAt: new Date(0) })
      .where(eq(verification.identifier, `reset-throttle:${userId}`));
    expect((await post("request-password-reset", { email })).status).toBe(200);
    expect(messages.length).toBe(count + 1);
    expect(
      (
        await post("reset-password", {
          token: oldToken,
          newPassword: "senha-outra-123",
        })
      ).status,
    ).toBe(400);
  });
  test("rejeita link expirado e token inválido", async () => {
    const { db } = await import("../src/db");
    const { verification } = await import("../src/db/schema");
    await db
      .update(verification)
      .set({ expiresAt: new Date(0) })
      .where(eq(verification.identifier, `reset-throttle:${userId}`));
    expect(
      (
        await post("request-password-reset", {
          email,
          redirectTo: "http://localhost:3001/nova-senha",
        })
      ).status,
    ).toBe(200);
    const token = latestToken();
    await db
      .update(verification)
      .set({ expiresAt: new Date(0) })
      .where(eq(verification.identifier, `reset-password:${token}`));
    expect(
      (await post("reset-password", { token, newPassword: "senha-nova-456" }))
        .status,
    ).toBe(400);
    expect(
      (
        await post("reset-password", {
          token: "invalido",
          newPassword: "senha-nova-456",
        })
      ).status,
    ).toBe(400);
  });
  test("responde da mesma forma para e-mail inexistente", async () => {
    const count = messages.length;
    expect(
      (
        await post("request-password-reset", {
          email: `ausente-${crypto.randomUUID()}@example.com`,
        })
      ).status,
    ).toBe(200);
    expect(messages.length).toBe(count);
  });
});
