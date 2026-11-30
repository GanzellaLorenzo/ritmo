import { expect, test } from "@playwright/test";

for (const path of ["/", "/cadastro"]) {
  test(`campo de senha em ${path}`, async ({ page }) => {
    await page.goto(path);
    const password = page.locator('input[autocomplete$="password"]');
    await expect(password).toHaveAttribute("autocomplete", path === "/" ? "current-password" : "new-password");
    if (path === "/cadastro") await expect(password).toHaveAttribute("minlength", "8");
    await page.getByRole("button", { name: "Mostrar senha" }).click();
    await expect(password).toHaveAttribute("type", "text");
    await page.getByRole("button", { name: "Ocultar senha" }).click();
    await expect(password).toHaveAttribute("type", "password");
  });
  test(`botão Google trata erro em ${path}`, async ({ page }) => {
    let body: { provider?: string; callbackURL?: string } | undefined;
    await page.route("**/api/auth/sign-in/social", async (route) => {
      body = route.request().postDataJSON();
      await route.fulfill({ status: 400, json: { message: "Erro" } });
    });
    await page.goto(path);
    await page.getByRole("button", { name: "Continuar com Google" }).click();
    await expect(page.getByRole("alert")).toContainText("Não foi possível entrar com o Google");
    expect(body?.provider).toBe("google");
    expect(body?.callbackURL).toBe("http://localhost:5174/semana");
  });
}

test("link de recuperação ausente mostra estado expirado", async ({ page }) => {
  await page.goto("/nova-senha");
  await expect(page.getByRole("heading", { name: "Esse link expirou" })).toBeVisible();
});
