import nodemailer from "nodemailer";

export async function sendPasswordResetEmail(to: string, url: string) {
  const text = `Para criar uma nova senha, acesse: ${url}\n\nO link é válido por 1 hora.`;
  const safeUrl = url.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character]!;
  });
  const html = `<!doctype html>
<html lang="pt-BR">
  <body style="margin:0;padding:32px 20px;background:#09090b;color:#f4f4f5;font-family:Arial,sans-serif;">
    <div style="max-width:400px;margin:0 auto;">
      <p style="margin:0 0 32px;color:#a3e635;font-size:22px;font-weight:bold;">● ritmo</p>
      <h1 style="margin:0 0 16px;font-size:28px;line-height:36px;">Crie uma nova senha</h1>
      <p style="color:#a1a1aa;font-size:16px;line-height:24px;">Recebemos um pedido para redefinir sua senha. Clique no botão abaixo para criar uma nova.</p>
      <a href="${safeUrl}" style="display:block;margin:32px 0;padding:14px 20px;border-radius:12px;background:#a3e635;color:#09090b;font-size:14px;font-weight:bold;text-align:center;text-decoration:none;">Criar nova senha</a>
      <p style="color:#a1a1aa;font-size:14px;line-height:20px;">Este link vale por 1 hora.</p>
      <p style="margin-top:24px;border-top:1px solid #27272a;padding-top:24px;color:#a1a1aa;font-size:12px;line-height:16px;">Se você não solicitou essa alteração, ignore este e-mail.</p>
    </div>
  </body>
</html>`;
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
        html,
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
    html,
  });
}
