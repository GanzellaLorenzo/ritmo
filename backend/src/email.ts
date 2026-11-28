import nodemailer from "nodemailer";

export async function sendPasswordResetEmail(to: string, url: string) {
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  if (!!user !== !!password)
    throw new Error("Configure SMTP_USER e SMTP_PASSWORD juntos");

  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? "127.0.0.1",
    port: Number(process.env.SMTP_PORT ?? 1025),
    secure: process.env.SMTP_SECURE === "true",
    ...(user && password ? { auth: { user, pass: password } } : {}),
  });

  await transport.sendMail({
    from: process.env.SMTP_FROM ?? "Ritmo <nao-responda@ritmo.local>",
    to,
    subject: "Redefina sua senha no Ritmo",
    text: `Para criar uma nova senha, acesse: ${url}\n\nO link é válido por 1 hora.`,
  });
}
