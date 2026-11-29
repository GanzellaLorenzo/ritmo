import { test, expect } from "@playwright/test";

for (const viewport of [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
]) {
  test(`cadastro, sessão e metas — ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });
    const email = `e2e-${crypto.randomUUID()}@example.com`;
    const password = "Senha-local-123";
    await page.goto("/semana");
    await expect(page).toHaveURL(/\/$/);
    await page.getByRole("link", { name: "Criar conta" }).click();
    await page.getByLabel("Nome", { exact: true }).fill("Pessoa Teste");
    await page.getByLabel("E-mail").fill(email);
    await page.locator('input[autocomplete="new-password"]').fill(password);
    await page.getByRole("button", { name: "Criar conta" }).click();
    await expect(
      page.getByRole("heading", { name: "Sua semana começa aqui" }),
    ).toBeVisible();
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Sua semana começa aqui" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Cadastrar primeira meta" }).click();
    await page.getByLabel("Qual a atividade?").fill("Ler");
    await page.getByRole("button", { name: "Diminuir frequência" }).click();
    await page.getByRole("button", { name: "Diminuir frequência" }).click();
    await page.getByRole("button", { name: "Salvar", exact: true }).click();
    await page.getByRole("button", { name: "Ler 0/1" }).click();
    await expect(page.getByText("Semana fechada")).toBeVisible();
    await page.getByRole("button", { name: "Desfazer" }).first().click();
    await expect(page.getByRole("button", { name: "Ler 0/1" })).toBeEnabled();
    await page.getByRole("button", { name: "Gerenciar metas" }).click();
    await page.getByRole("button", { name: "Editar Ler" }).click();
    await page.getByLabel("Qual a atividade?").fill("Caminhar");
    await page.getByRole("button", { name: "Salvar alterações" }).click();
    await page.getByRole("button", { name: "Excluir Caminhar" }).click();
    await page.getByRole("button", { name: "Excluir meta" }).click();
    await expect(
      page.getByRole("heading", { name: "Sua semana começa aqui" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Conta" }).click();
    await page.getByRole("button", { name: "Sair", exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.getByLabel("E-mail").fill(email);
    await page.locator('input[autocomplete="current-password"]').fill(password);
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Sua semana começa aqui" }),
    ).toBeVisible();
  });
}
