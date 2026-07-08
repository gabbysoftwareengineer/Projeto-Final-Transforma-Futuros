# Aprova+ — Back-end (API)

API REST construída com **Node.js + Express**, conectada a um banco **MySQL**. Toda a lógica de acesso ao banco está em `server.ts`, usando o pool de conexões definido em `src/db/pool.ts`.

## Autenticação

O sistema usa um modelo simples de sessão por e-mail: após login/registro, o front-end guarda o e-mail no `localStorage` e o envia em todas as requisições protegidas através do header `x-user-email`. Não há tokens JWT — o middleware `resolveUser` valida se o e-mail existe na tabela `users` antes de liberar o acesso às rotas `/api/*`.

---

## Endpoints de autenticação

### `POST /api/auth/register`
Cria um novo usuário e semeia dados iniciais de exemplo (disciplinas e tópicos).

**Body:**
```json
{ "email": "usuario@email.com", "password": "senha123" }
```

**Resposta (200):**
```json
{ "success": true, "email": "usuario@email.com" }
```

### `POST /api/auth/login`
Autentica um usuário existente.

**Body:**
```json
{ "email": "usuario@email.com", "password": "senha123" }
```

**Resposta (200):**
```json
{ "success": true, "email": "usuario@email.com" }
```

### `POST /api/auth/forgot-password`
Simula o envio de e-mail de recuperação de senha.

**Body:**
```json
{ "email": "usuario@email.com" }
```

**Resposta (200):**
```json
{ "success": true, "message": "E-mail de recuperação enviado com sucesso!" }
```

---

> A partir daqui, todas as rotas exigem o header `x-user-email: usuario@email.com` (enviado automaticamente pelo front-end após o login).

## Disciplinas

### `GET /api/disciplinas`
Lista as disciplinas do usuário.

**Resposta (200):**
```json
[
  { "id": "a1b2c3...", "nome": "Português" },
  { "id": "d4e5f6...", "nome": "Direito Constitucional" }
]
```

### `POST /api/disciplinas`
Cria uma nova disciplina.

**Body:** `{ "nome": "Informática" }`

**Resposta (201):** `{ "id": "g7h8i9...", "nome": "Informática" }`

### `PUT /api/disciplinas/:id`
Atualiza o nome de uma disciplina.

**Body:** `{ "nome": "Informática Básica" }`

**Resposta (200):** `{ "id": "g7h8i9...", "nome": "Informática Básica" }`

### `DELETE /api/disciplinas/:id`
Remove uma disciplina (e em cascata seus tópicos, cronogramas, flashcards etc.).

**Resposta (200):** `{ "message": "Disciplina excluída com sucesso" }`

---

## Edital verticalizado (tópicos)

### `GET /api/topicos`
Lista os tópicos do usuário.

**Resposta (200):**
```json
[
  { "id": "t1...", "disciplinaId": "a1b2c3...", "nome": "Interpretação de Texto", "status": "CONCLUIDO" }
]
```

### `POST /api/topicos`
**Body:** `{ "disciplinaId": "a1b2c3...", "nome": "Crase", "status": "NAO_INICIADO" }`

**Resposta (201):** `{ "id": "t2...", "disciplinaId": "a1b2c3...", "nome": "Crase", "status": "NAO_INICIADO" }`

### `PUT /api/topicos/:id`
Atualiza nome, status e/ou disciplina do tópico.

**Body:** `{ "status": "EM_ANDAMENTO" }`

**Resposta (200):** `{ "id": "t2...", "status": "EM_ANDAMENTO", "nome": "Crase", "disciplinaId": "a1b2c3..." }`

### `DELETE /api/topicos/:id`
**Resposta (200):** `{ "message": "Tópico excluído" }`

---

## Cronograma

### `GET /api/cronogramas`
**Resposta (200):**
```json
[
  { "id": "c1...", "disciplinaId": "a1b2c3...", "diaSemana": "Segunda", "horaInicio": "19:00", "horaFim": "21:00" }
]
```

### `POST /api/cronogramas`
**Body:** `{ "disciplinaId": "a1b2c3...", "diaSemana": "Terça", "horaInicio": "08:00", "horaFim": "10:00" }`

**Resposta (201):** objeto do cronograma criado.

### `PUT /api/cronogramas/:id`
Atualiza campos do cronograma. **Resposta (200):** objeto atualizado.

### `DELETE /api/cronogramas/:id`
**Resposta (200):** `{ "message": "Cronograma excluído" }`

---

## Flashcards

### `GET /api/flashcards`
**Resposta (200):**
```json
[
  { "id": "f1...", "disciplinaId": "a1b2c3...", "pergunta": "O que é sujeito oculto?", "resposta": "...", "assunto": "Sintaxe" }
]
```

### `POST /api/flashcards`
**Body:** `{ "disciplinaId": "a1b2c3...", "pergunta": "...", "resposta": "...", "assunto": "..." }`

**Resposta (201):** objeto do flashcard criado.

### `POST /api/flashcards/bulk`
Importa vários flashcards de uma vez.

**Body:** `{ "cards": [ { "disciplinaId": "...", "pergunta": "...", "resposta": "..." } ] }`

**Resposta (201):** array com os flashcards importados.

### `PUT /api/flashcards/:id`
Atualiza um flashcard. **Resposta (200):** objeto atualizado.

### `DELETE /api/flashcards/:id`
**Resposta (200):** `{ "message": "Flashcard excluído" }`

---

## Caderno de erros

### `GET /api/caderno_erros`
**Resposta (200):**
```json
[
  { "id": "e1...", "disciplinaId": "a1b2c3...", "assunto": "Crase", "erro": "...", "correcao": "..." }
]
```

### `POST /api/caderno_erros`
**Body:** `{ "disciplinaId": "a1b2c3...", "assunto": "...", "erro": "...", "correcao": "..." }`

**Resposta (201):** objeto criado.

### `PUT /api/caderno_erros/:id`
Atualiza um registro. **Resposta (200):** objeto atualizado.

### `DELETE /api/caderno_erros/:id`
**Resposta (200):** `{ "message": "Erro excluído" }`

---

## Sessões de estudo

### `GET /api/sessoes`
**Resposta (200):**
```json
[
  { "id": "s1...", "disciplinaId": "a1b2c3...", "dataEstudo": "2026-07-01", "minutosEstudados": 50 }
]
```

### `POST /api/sessoes`
Registra uma sessão de estudo (ex.: ao finalizar um Pomodoro).

**Body:** `{ "disciplinaId": "a1b2c3...", "minutosEstudados": 25 }`

**Resposta (201):** `{ "id": "s2...", "disciplinaId": "a1b2c3...", "dataEstudo": "2026-07-07", "minutosEstudados": 25 }`

### `PUT /api/sessoes/:id`
Atualiza uma sessão. **Resposta (200):** objeto atualizado.

### `DELETE /api/sessoes/:id`
**Resposta (200):** `{ "message": "Sessão excluída com sucesso" }`

---

## Questões resolvidas

### `GET /api/questoes`
**Resposta (200):**
```json
[
  { "id": "q1...", "disciplinaId": "a1b2c3...", "totalQuestoes": 20, "acertos": 16, "erros": 4, "dataRegistro": "2026-07-01", "tempoResolucao": 40 }
]
```

### `POST /api/questoes`
**Body:** `{ "disciplinaId": "a1b2c3...", "totalQuestoes": 10, "acertos": 8, "erros": 2, "tempoResolucao": 20 }`

**Resposta (201):** objeto criado.

### `PUT /api/questoes/:id`
Atualiza um registro de questões. **Resposta (200):** objeto atualizado.

### `DELETE /api/questoes/:id`
**Resposta (200):** `{ "message": "Registro de questões excluído com sucesso" }`

---

## Simulados

### `GET /api/simulados`
**Resposta (200):**
```json
[
  {
    "id": "sim1...",
    "dataRealizacao": "2026-07-05",
    "totalQuestoes": 30,
    "acertos": 24,
    "erros": 6,
    "tempoGasto": 3600,
    "tempoMaximo": 5400,
    "nivelSimulado": 2,
    "score": 80.00,
    "gabarito": [ { "questao": 1, "correta": true } ]
  }
]
```

### `POST /api/simulados`
Registra um simulado finalizado (também gera automaticamente um registro em `questoes`).

**Body:** `{ "totalQuestoes": 30, "acertos": 24, "erros": 6, "tempoGasto": 3600, "tempoMaximo": 5400, "nivelSimulado": 2, "score": 80, "gabarito": [] }`

**Resposta (201):** objeto do simulado criado.

---

## Ranking

### `GET /api/ranking`
Lista o ranking geral de usuários (XP calculado a partir de minutos estudados, tópicos concluídos, questões e simulados), incluindo alguns concorrentes fictícios para gamificação.

**Resposta (200):**
```json
[
  { "email": "usuario@email.com", "name": "Usuario (Você) 👑", "minutos": 500, "totalQ": 120, "acertos": 90, "xp": 3450, "isCurrentUser": true, "position": 1 }
]
```

---

## Dashboard

### `GET /api/dashboard`
Retorna métricas agregadas para os gráficos e cards do painel principal.

**Resposta (200):**
```json
{
  "stats": {
    "horasEstudadas": 42.5,
    "percentualEdital": 60,
    "flashcards": 35,
    "erros": 12,
    "totalQuestoes": 300,
    "acertosQuestoes": 240,
    "errosQuestoes": 60,
    "percentualAcertos": 80
  },
  "horasPorDisciplina": [ { "name": "Português", "hours": 12.5 } ],
  "progressoEdital": [ { "name": "Português", "total": 10, "concluido": 6, "percentage": 60 } ],
  "questoesPorDisciplina": [ { "name": "Português", "total": 100, "acertos": 80, "erros": 20, "percentage": 80 } ],
  "sessoesPorDia": [ { "date": "01/07", "hours": 2.5 } ]
}
```

---

## Como rodar o back-end

1. Instale as dependências: `npm install`
2. Configure o `.env` com os dados do MySQL.
3. Rode o script `database.sql` no seu MySQL (ou use `npm run db:migrate`, que faz isso automaticamente).
4. Inicie o servidor: `npm run dev`

O back-end (Express) fica disponível em `http://localhost:3000` e serve tanto a API (`/api/*`) quanto o front-end (via Vite em modo de desenvolvimento).
