# API do Ritmo

Guia para executar e experimentar a API localmente. A URL padrão é `http://localhost:3001`. A referência interativa fica em [http://localhost:3001/docs](http://localhost:3001/docs), com as rotas de metas e autenticação.

## Preparação

Na raiz do projeto, inicie o PostgreSQL e o Mailpit:

```bash
colima start # se ainda não estiver em execução
docker compose up -d
```

No diretório `backend`, instale as dependências e configure o ambiente:

```bash
cd backend
bun install
cp .env.example .env
```

Gere uma chave com `openssl rand -base64 32` e coloque o resultado em `BETTER_AUTH_SECRET` no `.env`. Ajuste as demais variáveis se necessário. O `.env` contém segredos e não deve ser commitado.

Aplique as migrations e inicie o servidor:

```bash
bunx drizzle-kit migrate
bun --watch index.ts
```

O Mailpit fica em `http://localhost:8025` e captura e-mails localmente. No ambiente publicado, o envio usa a API do Resend, com `RESEND_API_KEY` e `EMAIL_FROM` configurados no serviço. Para login com Google, configure as credenciais OAuth e o callback `http://localhost:3001/api/auth/callback/google` no Google Cloud.

## Autenticação

O Better Auth disponibiliza as rotas abaixo. O login retorna um cookie de sessão; as rotas de metas usam esse cookie para identificar o usuário.

| Método | Rota | Finalidade |
| --- | --- | --- |
| POST | `/api/auth/sign-up/email` | Criar conta com `name`, `email` e `password`. |
| POST | `/api/auth/sign-in/email` | Entrar com `email` e `password`. |
| GET | `/api/auth/get-session` | Consultar a sessão atual; retorna `null` sem sessão. |
| POST | `/api/auth/sign-out` | Encerrar a sessão. |
| POST | `/api/auth/request-password-reset` | Solicitar link com `email` e `redirectTo`. |
| POST | `/api/auth/reset-password` | Redefinir senha com `token` e `newPassword`. |

A senha deve ter pelo menos 8 caracteres. O link de recuperação vale uma hora; um novo link enviado após o intervalo de 60 segundos invalida o anterior. A resposta da solicitação é genérica para não revelar se o e-mail existe.

Em produção, login por e-mail e solicitação de recuperação têm limite de 5 requisições por IP a cada 60 segundos. Na Railway, o Better Auth usa o cabeçalho `X-Real-IP` definido pelo proxy HTTP público. Os contadores ficam em memória e são reiniciados quando o processo reinicia; acessos privados diretos não passam pela proteção do proxy.

Exemplo com `curl`: crie uma conta de teste local e salve o cookie em um arquivo temporário. Use dados fictícios e não compartilhe o arquivo de cookies.

```bash
curl -i -c /tmp/ritmo-cookies.txt \
  -X POST http://localhost:3001/api/auth/sign-up/email \
  -H 'Content-Type: application/json' \
  -H 'Origin: http://localhost:3001' \
  -d '{"name":"Pessoa Teste","email":"pessoa@example.com","password":"senha-local-123"}'
```

Para uma conta já criada, use a rota `sign-in/email` com e-mail e senha e a mesma opção `-c`. No Bruno, o gerenciador de cookies pode armazenar e enviar o cookie automaticamente.

## Metas

Todas as rotas de metas exigem sessão. Nas operações de escrita, envie `Origin` com uma origem autorizada em `TRUSTED_ORIGINS`; sem uma origem permitida, a API retorna `403`. O dono da meta é obtido da sessão.

| Método | Rota | Sucesso | Finalidade |
| --- | --- | --- | --- |
| GET | `/api/goals` | `200` | Listar as metas do usuário. |
| POST | `/api/goals` | `201` | Criar uma meta. |
| PUT | `/api/goals/:id` | `200` | Alterar nome e frequência. |
| DELETE | `/api/goals/:id` | `204` | Excluir meta e todas as suas marcações. |
| GET | `/api/goals/week` | `200` | Consultar metas, marcações e totais da semana. |
| POST | `/api/goals/:id/completions` | `201` | Marcar uma realização. |
| DELETE | `/api/goals/:id/completions/:completionId` | `204` | Desfazer uma marcação da semana atual. |

Criação e edição recebem este corpo JSON:

```json
{
  "name": "Ler",
  "weeklyTarget": 3
}
```

O nome não pode ser vazio; para o mesmo usuário, nomes são comparados sem diferenciar maiúsculas e espaços nas extremidades. `weeklyTarget` deve ser um inteiro de 1 a 7. Cada meta pode ser marcada uma vez por dia, até alcançar a frequência semanal.

Exemplo de criação com o cookie salvo anteriormente:

```bash
curl -i -b /tmp/ritmo-cookies.txt \
  -X POST http://localhost:3001/api/goals \
  -H 'Content-Type: application/json' \
  -H 'Origin: http://localhost:3001' \
  -d '{"name":"Ler","weeklyTarget":3}'
```

A consulta semanal considera **domingo a sábado**, no fuso `America/Sao_Paulo`. Ela retorna `goals`, `completions`, `planned`, `completed` e `percentage`. O total `completed` preserva as marcações reais; para calcular o percentual, cada meta contribui no máximo com sua frequência atual.

Erros comuns: `400` para dados ou IDs inválidos, `401` sem sessão, `403` para origem não permitida, `404` para recurso não encontrado ou de outro usuário, e `409` para nome repetido ou marcação já feita/objetivo alcançado. Respostas `204` não têm corpo.

Ao terminar, remova o arquivo de cookie de teste:

```bash
rm -f /tmp/ritmo-cookies.txt
```

## Testes

Os testes de integração exigem um **banco de testes separado**. Configure `DATABASE_URL` e `TEST_DATABASE_URL` com a mesma URL desse banco, aplique as migrations nele e execute `bun test` dentro de `backend`. A GitHub Action cria um PostgreSQL temporário, aplica as migrations e executa os testes automaticamente.
