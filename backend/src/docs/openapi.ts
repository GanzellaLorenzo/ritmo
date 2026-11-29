const errorResponse = {
  description: "Erro na requisição",
  content: {
    "application/json": { schema: { $ref: "#/components/schemas/Error" } },
  },
};
const goalResponse = {
  description: "Meta",
  content: {
    "application/json": { schema: { $ref: "#/components/schemas/Goal" } },
  },
};
const idParameter = {
  name: "id",
  in: "path",
  required: true,
  description: "ID da meta",
  schema: { type: "string", format: "uuid" },
};
const goalInput = {
  required: true,
  content: {
    "application/json": { schema: { $ref: "#/components/schemas/GoalInput" } },
  },
};
const errors = {
  "400": errorResponse,
  "401": errorResponse,
  "403": errorResponse,
  "404": errorResponse,
  "409": errorResponse,
  "500": errorResponse,
};

export const goalsOpenApi = {
  openapi: "3.1.0",
  info: {
    title: "Ritmo — Metas",
    version: "1.0.0",
    description:
      "API de metas semanais. Faça login na referência de autenticação antes de usar as rotas protegidas. Escritas exigem uma origem confiável.",
  },
  servers: [{ url: "/" }],
  security: [{ sessionCookie: [] }],
  tags: [{ name: "Metas" }, { name: "Semana" }],
  paths: {
    "/api/goals": {
      get: {
        tags: ["Metas"],
        summary: "Listar metas",
        responses: {
          "200": {
            description: "Metas do usuário",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Goal" },
                },
              },
            },
          },
          ...errors,
        },
      },
      post: {
        tags: ["Metas"],
        summary: "Criar meta",
        description: "Nome único por usuário; frequência entre 1 e 7.",
        requestBody: goalInput,
        responses: { "201": goalResponse, ...errors },
      },
    },
    "/api/goals/{id}": {
      put: {
        tags: ["Metas"],
        summary: "Editar meta",
        parameters: [idParameter],
        requestBody: goalInput,
        responses: { "200": goalResponse, ...errors },
      },
      delete: {
        tags: ["Metas"],
        summary: "Excluir meta",
        description: "Exclui também todas as suas marcações.",
        parameters: [idParameter],
        responses: { "204": { description: "Meta excluída" }, ...errors },
      },
    },
    "/api/goals/week": {
      get: {
        tags: ["Semana"],
        summary: "Consultar semana atual",
        description: "Semana de domingo a sábado, no fuso America/Sao_Paulo.",
        responses: {
          "200": {
            description: "Metas, marcações e progresso",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Week" },
              },
            },
          },
          ...errors,
        },
      },
    },
    "/api/goals/{id}/completions": {
      post: {
        tags: ["Semana"],
        summary: "Marcar realização",
        description: "Uma marcação por dia até atingir a frequência semanal.",
        parameters: [idParameter],
        responses: {
          "201": {
            description: "Marcação criada",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Completion" },
              },
            },
          },
          ...errors,
        },
      },
    },
    "/api/goals/{id}/completions/{completionId}": {
      delete: {
        tags: ["Semana"],
        summary: "Desfazer marcação",
        parameters: [
          idParameter,
          {
            name: "completionId",
            in: "path",
            required: true,
            description: "ID da marcação",
            schema: { type: "string", format: "uuid" },
          },
        ],
        responses: { "204": { description: "Marcação desfeita" }, ...errors },
      },
    },
  },
  components: {
    securitySchemes: {
      sessionCookie: {
        type: "apiKey",
        in: "cookie",
        name: "better-auth.session_token",
      },
    },
    schemas: {
      GoalInput: {
        type: "object",
        required: ["name", "weeklyTarget"],
        properties: {
          name: { type: "string", minLength: 1, example: "Ler" },
          weeklyTarget: { type: "integer", minimum: 1, maximum: 7, example: 3 },
        },
      },
      Goal: {
        type: "object",
        required: ["id", "userId", "name", "weeklyTarget", "createdAt"],
        properties: {
          id: { type: "string", format: "uuid" },
          userId: { type: "string" },
          name: { type: "string" },
          weeklyTarget: { type: "integer" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      Completion: {
        type: "object",
        required: ["id", "goalId", "completedAt", "completionDate"],
        properties: {
          id: { type: "string", format: "uuid" },
          goalId: { type: "string", format: "uuid" },
          completedAt: { type: "string", format: "date-time" },
          completionDate: { type: "string", format: "date" },
        },
      },
      Week: {
        type: "object",
        required: [
          "goals",
          "completions",
          "planned",
          "completed",
          "percentage",
        ],
        properties: {
          goals: {
            type: "array",
            items: { $ref: "#/components/schemas/Goal" },
          },
          completions: {
            type: "array",
            items: { $ref: "#/components/schemas/Completion" },
          },
          planned: { type: "integer" },
          completed: { type: "integer" },
          percentage: { type: "integer", minimum: 0, maximum: 100 },
        },
      },
      Error: {
        type: "object",
        required: ["message"],
        properties: {
          message: { type: "string" },
          errors: {
            type: "object",
            description: "Detalhes de validação, quando disponíveis",
          },
        },
      },
    },
  },
};
