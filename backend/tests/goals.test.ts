import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { app } from "../index";

if (
  !process.env.TEST_DATABASE_URL ||
  process.env.DATABASE_URL !== process.env.TEST_DATABASE_URL
) {
  throw new Error(
    "Use um banco isolado: DATABASE_URL deve ser igual a TEST_DATABASE_URL",
  );
}

let server: ReturnType<typeof app.listen>;
let base: string;
let cookie = "";
let otherCookie = "";
let goalId = "";
let completionId = "";
const origin = "http://localhost:3001";
const run = crypto.randomUUID();

async function request(
  path: string,
  method = "GET",
  body?: unknown,
  session = cookie,
  source: string | null = origin,
) {
  const headers: Record<string, string> = {};
  if (source) headers.Origin = source;
  if (session) headers.Cookie = session;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const response = await fetch(base + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  return {
    status: response.status,
    body: text ? JSON.parse(text) : null,
    cookie: response.headers.get("set-cookie")?.split(";")[0] ?? "",
  };
}

beforeAll(async () => {
  server = app.listen(0);
  const address = server.address();
  if (!address || typeof address === "string")
    throw new Error("Servidor indisponível");
  base = `http://localhost:${address.port}`;
  const makeUser = async (name: string) =>
    request(
      "/api/auth/sign-up/email",
      "POST",
      {
        name,
        email: `${name}-${run}@example.com`,
        password: "senha-de-teste-123",
      },
      "",
    );
  const a = await makeUser("primeiro");
  const b = await makeUser("segundo");
  expect(a.status).toBe(200);
  expect(b.status).toBe(200);
  cookie = a.cookie;
  otherCookie = b.cookie;
});
afterAll(() => server?.close());

describe("API de metas", () => {
  test("exige sessão e origem confiável", async () => {
    expect((await request("/api/goals", "GET", undefined, "")).status).toBe(
      401,
    );
    expect((await request("/api/goals", "POST", {}, cookie, null)).status).toBe(
      403,
    );
    expect(
      (
        await request(
          "/api/goals",
          "POST",
          {},
          cookie,
          "http://nao-confiavel.example",
        )
      ).status,
    ).toBe(403);
  });
  test("valida entrada e cria meta", async () => {
    expect(
      (await request("/api/goals", "POST", { name: " ", weeklyTarget: 8 }))
        .status,
    ).toBe(400);
    const created = await request("/api/goals", "POST", {
      name: "  Ler  ",
      weeklyTarget: 2,
    });
    expect(created.status).toBe(201);
    expect(created.body.name).toBe("Ler");
    goalId = created.body.id;
    expect(
      (await request("/api/goals", "POST", { name: "ler", weeklyTarget: 2 }))
        .status,
    ).toBe(409);
    expect(
      (await request("/api/goals", "GET", undefined, otherCookie)).body,
    ).toEqual([]);
  });
  test("permite somente uma marcação concorrente por dia", async () => {
    const path = `/api/goals/${goalId}/completions`;
    expect((await request(path, "POST", {}, otherCookie)).status).toBe(404);
    const results = await Promise.all([
      request(path, "POST", {}),
      request(path, "POST", {}),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    completionId = results.find((r) => r.status === 201)!.body.id;
    const week = await request("/api/goals/week");
    expect(week.body.completed).toBe(1);
    expect(week.body.percentage).toBe(50);
  });
  test("edita, desfaz e exclui somente metas do usuário", async () => {
    const path = `/api/goals/${goalId}`;
    expect(
      (
        await request(
          path,
          "PUT",
          { name: "Ler", weeklyTarget: 1 },
          otherCookie,
        )
      ).status,
    ).toBe(404);
    expect(
      (await request(path, "PUT", { name: "Ler", weeklyTarget: 1 })).status,
    ).toBe(200);
    expect((await request("/api/goals/week")).body.percentage).toBe(100);
    expect(
      (
        await request(
          `${path}/completions/${completionId}`,
          "DELETE",
          undefined,
          otherCookie,
        )
      ).status,
    ).toBe(404);
    expect(
      (await request(`${path}/completions/${completionId}`, "DELETE")).status,
    ).toBe(204);
    expect((await request(`${path}/completions`, "POST", {})).status).toBe(201);
    expect((await request(path, "DELETE", undefined, otherCookie)).status).toBe(
      404,
    );
    expect((await request(path, "DELETE")).status).toBe(204);
    expect((await request(path, "DELETE")).status).toBe(404);
  });
});
