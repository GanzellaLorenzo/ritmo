import nodemailer from "nodemailer";

export async function sendPasswordResetEmail(to: string, url: string) {
  const text = `Para criar uma nova senha, acesse: ${url}\n\nO link é válido por 1 hora.`;
  const apiKey = process.env.RESEND_API_KEY;
  if (apiKey) {
    const from = process.env.EMAIL_FROM;
    if (!from) throw new Error("EMAIL_FROM não configurado");

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        subject: "Redefina sua senha no Ritmo",
        text,
      }),
    });
    if (!response.ok) throw new Error("Não foi possível enviar o e-mail");
    return;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("RESEND_API_KEY não configurada");
  }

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
    text,
  });
}
