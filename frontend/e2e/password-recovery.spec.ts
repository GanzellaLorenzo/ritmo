import { expect, test } from "@playwright/test";

test("recupera a senha pelo e-mail e entra com a nova senha", async ({
  page,
  request,
}) => {
  const email = `recuperacao-${crypto.randomUUID()}@example.com`;
  const oldPassword = "Senha-antiga-123";
  const newPassword = "Senha-nova-456";

  const signup = await request.post(
    "http://localhost:3101/api/auth/sign-up/email",
    {
      headers: { Origin: "http://localhost:5174" },
      data: { name: "Pessoa Teste", email, password: oldPassword },
    },
  );
  expect(signup.ok()).toBe(true);
  await page.goto("/esqueci-senha");
  await page.getByLabel("E-mail").fill(email);
  await page.getByRole("button", { name: "Enviar link" }).click();
  await expect(
    page.getByRole("heading", { name: "Confira seu e-mail" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Reenviar em/ }),
  ).toBeDisabled();

  let messageId = "";
  await expect
    .poll(
      async () => {
        const response = await request.get(
          `http://127.0.0.1:8025/api/v1/search?query=${encodeURIComponent(email)}`,
        );
        if (!response.ok()) return false;
        const data = await response.json();
        messageId = data.messages?.[0]?.ID ?? "";
        return !!messageId;
      },
      { timeout: 10_000 },
    )
    .toBe(true);
  const message = await request.get(
    `http://127.0.0.1:8025/api/v1/message/${messageId}`,
  );
  expect(message.ok()).toBe(true);
  const body = await message.json();
  const link = body.Text.match(
    /http:\/\/localhost:3101\/api\/auth\/reset-password\/[^\s]+/,
  )?.[0];
  expect(link).toBeTruthy();

  await page.goto(link!);
  await expect(
    page.getByRole("heading", { name: "Crie uma nova senha" }),
  ).toBeVisible();
  await page.locator('input[type="password"]').nth(0).fill(newPassword);
  await page.locator('input[type="password"]').nth(1).fill(newPassword);
  await page.getByRole("button", { name: "Salvar nova senha" }).click();
  await expect(
    page.getByText("Senha alterada. Entre com sua nova senha."),
  ).toBeVisible();
  await page.getByLabel("E-mail").fill(email);
  await page
    .locator('input[autocomplete="current-password"]')
    .fill(oldPassword);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "E-mail ou senha incorretos",
  );
  await page
    .locator('input[autocomplete="current-password"]')
    .fill(newPassword);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Sua semana começa aqui" }),
  ).toBeVisible();
});
