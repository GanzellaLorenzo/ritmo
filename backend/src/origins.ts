export const trustedOrigins = (
  process.env.TRUSTED_ORIGINS ?? "http://localhost:5173,http://localhost:3001"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
