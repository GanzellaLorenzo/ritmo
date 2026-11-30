import { betterAuth } from "better-auth";
import { openAPI } from "better-auth/plugins";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { db } from "./db";
import * as schema from "./db/schema";
import { sendPasswordResetEmail } from "./email";
import { trustedOrigins } from "./origins";
import { and, eq, like, ne } from "drizzle-orm";

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

if (!!googleClientId !== !!googleClientSecret) {
  throw new Error("Configure GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET juntos");
}

export const auth = betterAuth({
  trustedOrigins,
  // O proxy HTTP público da Railway substitui X-Real-IP pelo IP do cliente.
  ...(process.env.RAILWAY_ENVIRONMENT_ID
    ? { advanced: { ipAddress: { ipAddressHeaders: ["x-real-ip"] } } }
    : {}),
  rateLimit: {
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/request-password-reset": { window: 60, max: 5 },
    },
  },
  plugins: [openAPI({ disableDefaultReference: true })],
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  ...(googleClientId && googleClientSecret
    ? {
        socialProviders: {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        },
      }
    : {}),
  emailAndPassword: {
    enabled: true,
    resetPasswordTokenExpiresIn: 3600,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url, token }) => {
      const shouldSend = await db.transaction(async (tx) => {
        await tx
          .select({ id: schema.user.id })
          .from(schema.user)
          .where(eq(schema.user.id, user.id))
          .for("update");
        const identifier = `reset-password:${token}`;
        const throttleId = `reset-throttle:${user.id}`;
        const [throttle] = await tx
          .select()
          .from(schema.verification)
          .where(eq(schema.verification.identifier, throttleId));
        if (throttle && throttle.expiresAt > new Date()) {
          await tx
            .delete(schema.verification)
            .where(eq(schema.verification.identifier, identifier));
          return false;
        }
        await tx
          .delete(schema.verification)
          .where(
            and(
              eq(schema.verification.value, user.id),
              like(schema.verification.identifier, "reset-password:%"),
              ne(schema.verification.identifier, identifier),
            ),
          );
        await tx
          .delete(schema.verification)
          .where(eq(schema.verification.identifier, throttleId));
        await tx.insert(schema.verification).values({
          id: crypto.randomUUID(),
          identifier: throttleId,
          value: user.id,
          expiresAt: new Date(Date.now() + 60_000),
        });
        return true;
      });
      if (shouldSend) await sendPasswordResetEmail(user.email, url);
    },
  },
});
