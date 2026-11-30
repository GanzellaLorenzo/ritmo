import { afterEach, describe, expect, mock, test } from "bun:test";
import { sendPasswordResetEmail } from "../src/email";

const originalFetch = globalThis.fetch;
const originalEnv = {
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  EMAIL_FROM: process.env.EMAIL_FROM,
  NODE_ENV: process.env.NODE_ENV,
};

afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe("envio de e-mail com Resend", () => {
  test("envia destinatário e link à API", async () => {
    process.env.RESEND_API_KEY = "teste-local";
    process.env.EMAIL_FROM = "Ritmo <teste@example.com>";
    const send = mock(
      async (_input: Parameters<typeof fetch>[0], _init?: RequestInit) =>
        new Response(null, { status: 200 }),
    );
    globalThis.fetch = send as unknown as typeof fetch;

    await sendPasswordResetEmail(
      "pessoa@example.com",
      "https://example.com/reset",
    );

    expect(send).toHaveBeenCalledTimes(1);
    const [url, options] = send.mock.calls[0]!;
    expect(url).toBe("https://api.resend.com/emails");
    expect(options!.headers).toEqual({
      Authorization: "Bearer teste-local",
      "Content-Type": "application/json",
    });
    const payload = JSON.parse(options!.body as string);
    expect(payload).toMatchObject({
      from: "Ritmo <teste@example.com>",
      to: "pessoa@example.com",
      subject: "Redefina sua senha no Ritmo",
      text: "Para criar uma nova senha, acesse: https://example.com/reset\n\nO link é válido por 1 hora.",
    });
    expect(payload.html).toContain('href="https://example.com/reset"');
    expect(payload.html).toContain("Crie uma nova senha");
  });

  test("escapa caracteres especiais do link no HTML", async () => {
    process.env.RESEND_API_KEY = "teste-local";
    process.env.EMAIL_FROM = "teste@example.com";
    const send = mock(
      async (_input: Parameters<typeof fetch>[0], _init?: RequestInit) =>
        new Response(null, { status: 200 }),
    );
    globalThis.fetch = send as unknown as typeof fetch;

    await sendPasswordResetEmail(
      "pessoa@example.com",
      'https://example.com/reset?a=1&b="teste"',
    );

    const payload = JSON.parse(send.mock.calls[0]![1]!.body as string);
    expect(payload.html).toContain('a=1&amp;b=&quot;teste&quot;');
    expect(payload.text).toContain('a=1&b="teste"');
  });

  test("informa erro quando o provedor recusa o envio", async () => {
    process.env.RESEND_API_KEY = "teste-local";
    process.env.EMAIL_FROM = "teste@example.com";
    globalThis.fetch = mock(
      async () => new Response(null, { status: 403 }),
    ) as unknown as typeof fetch;
    await expect(
      sendPasswordResetEmail("pessoa@example.com", "https://example.com/reset"),
    ).rejects.toThrow("Não foi possível enviar o e-mail");
  });

  test("exige configuração de envio em produção", async () => {
    delete process.env.RESEND_API_KEY;
    process.env.NODE_ENV = "production";
    await expect(
      sendPasswordResetEmail("pessoa@example.com", "https://example.com/reset"),
    ).rejects.toThrow("RESEND_API_KEY não configurada");
  });
});
