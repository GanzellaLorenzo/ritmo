# Ritmo

Uma aplicação para criar metas e acompanhar o progresso ao longo da semana.

No Ritmo, você define atividades e a frequência com que deseja realizá-las. Conforme registra suas realizações, acompanha o progresso da semana em uma interface responsiva.

**[Acessar a aplicação](https://ritmo-production-4dd9a3e8.up.railway.app)**

![Tela semanal do Ritmo com uma meta concluída uma vez](docs/metas.png)

## Funcionalidades

- Criar uma conta e entrar com e-mail e senha.
- Entrar com uma conta Google, quando configurada.
- Recuperar a senha por e-mail.
- Criar, editar e excluir metas semanais.
- Registrar e desfazer realizações.
- Acompanhar o progresso e as realizações da semana.
- Atualizar as metas ao recuperar a conexão ou quando o dia muda.

As semanas são consideradas de **domingo a sábado**, no fuso horário de São Paulo.

## Tecnologias

**Frontend**

- React e TypeScript
- Vite e Tailwind CSS
- React Router
- Playwright para testes de ponta a ponta

**Backend**

- Bun e TypeScript
- Express
- PostgreSQL
- Drizzle ORM e Drizzle Kit
- Better Auth
- Zod

**Ambiente e qualidade**

- Docker Compose para PostgreSQL e Mailpit
- GitHub Actions para validações e testes
- Scalar para documentação interativa da API

## Arquitetura

```mermaid
flowchart LR
    Usuario[Navegador] --> Frontend[React + Vite]
    Frontend -->|API e cookie de sessão| Backend[Bun + Express]
    Backend --> Auth[Better Auth]
    Backend --> Metas[Metas e regras de negócio]
    Auth -->|Drizzle| Banco[(PostgreSQL)]
    Metas -->|Drizzle| Banco
    Auth --> Google[Google OAuth]
    Auth --> Email[Resend]
```

Em produção, o Express também serve o frontend, e o banco de dados é executado como um serviço separado na Railway.

## Decisões técnicas

- **Autenticação:** o Better Auth gerencia contas e sessões; a aplicação identifica o usuário pelo cookie de sessão e protege as rotas de metas.
- **Banco e migrations:** o schema é definido com Drizzle e as migrations versionadas são aplicadas ao PostgreSQL antes do deploy.
- **Organização:** o frontend agrupa telas e componentes por funcionalidade; no backend, metas são organizadas em rotas, validações, serviços e acesso a dados.
- **Dados no frontend:** um serviço concentra as chamadas de metas, e um hook gerencia o estado da semana e sua atualização ao reconectar ou mudar o dia.
- **Qualidade:** testes de integração usam um banco isolado, e testes E2E com Playwright exercitam os fluxos no navegador. O Mailpit captura os e-mails de recuperação durante os testes locais e na CI.

## Executando localmente

### Pré-requisitos

- [Bun](https://bun.sh/)
- Docker com Docker Compose
- Um ambiente de contêineres em execução, como o Colima no macOS

### 1. Clone o repositório

```bash
git clone https://github.com/GanzellaLorenzo/ritmo.git
cd ritmo
```

### 2. Inicie o PostgreSQL e o Mailpit

Na raiz do projeto:

```bash
docker compose up -d
```

Se você utiliza Colima e ele estiver parado, execute `colima start` antes desse comando.

O PostgreSQL armazena os dados da aplicação. O Mailpit captura os e-mails de recuperação de senha no ambiente local.

### 3. Configure e inicie o backend

```bash
cd backend
bun install
cp .env.example .env
```

Gere uma chave para a autenticação:

```bash
openssl rand -base64 32
```

Copie o resultado para `BETTER_AUTH_SECRET` no arquivo `backend/.env`. As demais configurações de exemplo já apontam para o PostgreSQL e o Mailpit do Compose.

Aplique as migrations e inicie o servidor:

```bash
bunx drizzle-kit migrate
bun --watch index.ts
```

### 4. Inicie o frontend

Em outro terminal:

```bash
cd frontend
bun install
bun run dev
```

### Endereços locais

| Serviço | Endereço |
| --- | --- |
| Aplicação | [localhost:5173](http://localhost:5173) |
| API | [localhost:3001](http://localhost:3001) |
| Documentação interativa da API | [localhost:3001/docs](http://localhost:3001/docs) |
| E-mails capturados pelo Mailpit | [localhost:8025](http://localhost:8025) |

### Login com Google

O login com Google é opcional. Para habilitá-lo, configure `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` no `backend/.env` e autorize a seguinte URL de callback no cliente OAuth do Google:

```text
http://localhost:3001/api/auth/callback/google
```

O Mailpit captura os e-mails de recuperação de senha no ambiente local.

### Deploy na Railway

O Ritmo está hospedado na Railway, com a aplicação e o PostgreSQL em serviços separados. Um Dockerfile na raiz gera o build do React e prepara o backend com Bun. Em produção, o Express entrega o frontend e a API pela mesma URL.

O backend se conecta ao PostgreSQL pela rede privada da Railway. No pré-deploy, a conexão é verificada antes da execução das migrations do Drizzle, com novas tentativas limitadas caso o banco esteja indisponível. As configurações de banco, autenticação e Google OAuth ficam nas variáveis de ambiente do serviço.

O Mailpit captura os e-mails no ambiente local. No ambiente publicado, o envio de recuperação de senha usa a API do Resend, configurada com `RESEND_API_KEY` e `EMAIL_FROM`.

## Testes e verificações

### Frontend

No diretório `frontend`:

```bash
bun run lint
bun run build
```

### Backend

Os testes de integração usam um banco separado do banco de desenvolvimento.

Com o PostgreSQL do Compose em execução, crie um banco de testes a partir da raiz do projeto:

```bash
docker compose exec postgres createdb -U ritmo ritmo_test
```

Depois, no diretório `backend`:

```bash
export DATABASE_URL='postgresql://ritmo:ritmo_dev@127.0.0.1:5433/ritmo_test'
export TEST_DATABASE_URL="$DATABASE_URL"

bunx drizzle-kit migrate
bun test
```

### Testes de ponta a ponta

Os testes com Playwright exercitam fluxos no navegador, incluindo cadastro, autenticação, gerenciamento de metas e recuperação de senha.

Eles usam servidores próprios e um banco exclusivo chamado `ritmo_e2e`. Com o PostgreSQL e o Mailpit do Compose em execução, crie o banco a partir da raiz:

```bash
docker compose exec postgres createdb -U ritmo ritmo_e2e
```

Aplique as migrations e execute os testes:

```bash
export E2E_DATABASE_URL='postgresql://ritmo:ritmo_dev@127.0.0.1:5433/ritmo_e2e'

cd backend
DATABASE_URL="$E2E_DATABASE_URL" bunx drizzle-kit migrate

cd ../frontend
bunx playwright install chromium
bun run test:e2e
```

Os testes iniciam o backend na porta `3101` e o frontend na porta `5174`.

Para acompanhar a execução no navegador:

```bash
bun run test:e2e -- --headed
```

## Integração contínua

As GitHub Actions executam as verificações do frontend, os testes de integração do backend e os testes E2E. Na CI, PostgreSQL e Mailpit são iniciados para a execução dos testes.

Em caso de falha nos testes E2E, os rastros de execução ficam disponíveis como artefatos da action.

## API

A API disponibiliza rotas para autenticação, gerenciamento de metas e acompanhamento semanal. As rotas de metas exigem uma sessão autenticada.

Com o backend em execução, acesse a [documentação interativa](http://localhost:3001/docs). Para exemplos de requisições e detalhes das regras de negócio, consulte o [guia da API](backend/API.md).

## Estrutura do projeto

```text
ritmo/
├── backend/
│   ├── drizzle/             # Migrations
│   ├── src/
│   │   ├── db/              # Conexão e schema do banco
│   │   ├── docs/            # Documentação OpenAPI
│   │   └── goals/           # Rotas, validações, regras e acesso a dados
│   └── tests/               # Testes de integração
├── frontend/
│   ├── e2e/                 # Testes de ponta a ponta
│   └── src/
│       ├── app/             # Rotas e proteção de acesso
│       ├── features/        # Funcionalidades de autenticação e metas
│       └── lib/             # Configurações compartilhadas
└── docker-compose.yml       # PostgreSQL e Mailpit para desenvolvimento
```
