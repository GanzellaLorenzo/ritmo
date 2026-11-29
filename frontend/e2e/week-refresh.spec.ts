import { expect, test } from "@playwright/test";
import { dateKey } from "../src/features/goals/week-date";

test("respeita a virada de domingo no fuso de São Paulo", () => {
  expect(dateKey(new Date("2026-11-29T02:59:59Z"))).toBe("2026-11-28");
  expect(dateKey(new Date("2026-11-29T03:00:00Z"))).toBe("2026-11-29");
});

test("atualiza as metas após reconexão e quando muda o dia em São Paulo", async ({
  page,
  context,
  request,
}) => {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  await page.clock.install({ time: new Date(`${today}T23:59:30-03:00`) });
  const email = `semana-${crypto.randomUUID()}@example.com`;
  await page.goto("/cadastro");
  await page.getByLabel("Nome", { exact: true }).fill("Pessoa Teste");
  await page.getByLabel("E-mail").fill(email);
  await page
    .locator('input[autocomplete="new-password"]')
    .fill("Senha-local-123");
  await page.getByRole("button", { name: "Criar conta" }).click();
  await expect(
    page.getByRole("heading", { name: "Sua semana começa aqui" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Cadastrar primeira meta" }).click();
  await page.getByLabel("Qual a atividade?").fill("Ler");
  await page.getByRole("button", { name: "Salvar", exact: true }).click();
  await page.getByRole("button", { name: "Ler 0/3" }).click();
  await expect(page.getByRole("button", { name: "Ler 1/3" })).toBeDisabled();

  const cookies = await context.cookies();
  const cookie = cookies.map((item) => `${item.name}=${item.value}`).join("; ");
  const weekResponse = await request.get(
    "http://localhost:3101/api/goals/week",
    { headers: { Cookie: cookie } },
  );
  expect(weekResponse.ok()).toBe(true);
  const week = await weekResponse.json();
  const completion = week.completions[0];
  expect(completion).toBeTruthy();

  await context.setOffline(true);
  await expect(
    page.getByRole("status").filter({ hasText: "sem conexão" }),
  ).toBeVisible();
  const undo = await request.delete(
    `http://localhost:3101/api/goals/${completion.goalId}/completions/${completion.id}`,
    { headers: { Cookie: cookie, Origin: "http://localhost:5174" } },
  );
  expect(undo.status()).toBe(204);
  const refreshed = page.waitForResponse(
    (response) =>
      response.url().includes("/api/goals/week") && response.status() === 200,
  );
  await context.setOffline(false);
  await refreshed;
  await expect(page.getByRole("button", { name: "Ler 0/3" })).toBeEnabled();

  const nextDayRefresh = page.waitForResponse(
    (response) =>
      response.url().includes("/api/goals/week") && response.status() === 200,
  );
  await page.clock.fastForward(60_000);
  await nextDayRefresh;
});
