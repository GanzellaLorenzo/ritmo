import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL não configurada");

const transientCodes = new Set([
  "CONNECT_TIMEOUT",
  "CONNECTION_CLOSED",
  "CONNECTION_DESTROYED",
  "QUERY_TIMEOUT",
  "ECONNREFUSED",
  "ECONNRESET",
  "ETIMEDOUT",
  "EAI_AGAIN",
  "ENOTFOUND",
  "57P01",
  "57P03",
]);

function errorCodes(error: unknown): string[] {
  if (!error || typeof error !== "object") return [];
  const value = error as { code?: unknown; errors?: unknown[]; cause?: unknown };
  return [
    ...(typeof value.code === "string" ? [value.code] : []),
    ...(Array.isArray(value.errors) ? value.errors.flatMap(errorCodes) : []),
    ...errorCodes(value.cause),
  ];
}

const maxAttempts = 10;
for (let attempt = 1; attempt <= maxAttempts; attempt++) {
  const sql = postgres(url, { max: 1, connect_timeout: 3, query_timeout: 3 });
  try {
    await sql`select 1`;
    console.log("Banco de dados disponível.");
    break;
  } catch (error) {
    const codes = errorCodes(error);
    console.error(
      `Conexão com o banco falhou (${attempt}/${maxAttempts}): ${codes.join(", ") || "erro desconhecido"}.`,
    );
    if (
      attempt === maxAttempts ||
      !codes.some((code) => transientCodes.has(code))
    ) {
      throw new Error("Não foi possível conectar ao banco antes da migration.");
    }
    await Bun.sleep(2000);
  } finally {
    await sql.end({ timeout: 1 });
  }
}
