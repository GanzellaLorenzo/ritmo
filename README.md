# Ritmo

Aplicação de metas semanais com React, Bun, Express, PostgreSQL e Drizzle.

## Executar localmente

Requisitos: Bun, Docker com Compose e um ambiente de contêineres em execução (por exemplo, Colima no macOS).

Na raiz do projeto, inicie o PostgreSQL e o Mailpit:

```bash
colima start # caso utilize Colima e ele esteja parado
docker compose up -d
```

Configure e inicie o backend:

```bash
cd backend
bun install
cp .env.example .env
```

Gere uma chave com `openssl rand -base64 32` e coloque-a em `BETTER_AUTH_SECRET` no `.env`. Em seguida:

```bash
bunx drizzle-kit migrate
bun --watch index.ts
```

Em outro terminal, inicie o frontend:

```bash
cd frontend
bun install
bun run dev
```

Acesse `http://localhost:5173`. A API roda em `http://localhost:3001`; sua documentação interativa está em `http://localhost:3001/docs`. O Mailpit, que captura e-mails locais de recuperação de senha, está em `http://localhost:8025`.

Para usar o login Google, configure `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` no `backend/.env` e autorize `http://localhost:3001/api/auth/callback/google` no cliente OAuth do Google. Para envio real de e-mails, configure um serviço SMTP; o Mailpit é apenas local.

## Verificações

No frontend, execute `bun run lint` e `bun run build`. Para os testes de integração do backend, use um banco separado, configure `DATABASE_URL` e `TEST_DATABASE_URL` com a URL desse banco, aplique as migrations e execute `bun test` no diretório `backend`.

As GitHub Actions verificam o frontend e executam os testes do backend com um PostgreSQL temporário. Mais detalhes e exemplos de requisições estão no [guia da API](backend/API.md).
