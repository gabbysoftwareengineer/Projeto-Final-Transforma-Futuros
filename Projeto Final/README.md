# Aprova+

Plataforma de gestão de estudos para concursos públicos.

## Seção 1 - Sobre o projeto

- **Nome do projeto:** Aprova+
- **ODS escolhida:** ODS 4 — Educação de Qualidade (Objetivos de Desenvolvimento Sustentável da ONU). 
- **Nome do aluno:** Gabrielly Santos Nunes
- **Objetivo do projeto:** Ajudar candidatos a concursos públicos a organizar e otimizar seus estudos, centralizando em um único lugar o controle de disciplinas e edital verticalizado, cronograma semanal, questões resolvidas, flashcards com curva de esquecimento, caderno de erros, simulados e um cronômetro Pomodoro — promovendo acesso mais democrático e eficiente à educação e à preparação para concursos, em linha com a ODS 4.

### Funcionalidades

- **Dashboard** — métricas de desempenho em tempo real
- **Disciplinas** — cadastro e gestão de matérias
- **Edital Verticalizado** — controle de tópicos por status
- **Cronograma** — planejamento semanal de estudos
- **Questões Resolvidas** — registro e estatísticas de questões
- **Flashcards** — criação e revisão com curva de esquecimento
- **Caderno de Erros** — registro e correção de erros
- **Simulados** — simulados baseados em flashcards e erros
- **Pomodoro** — cronômetro com registro automático de sessões
- **Histórico** — histórico de horas de estudo
- **Ranking** — gamificação e planejamento competitivo

### Tecnologias

- **Frontend:** React 19, TypeScript, Tailwind CSS, Recharts, Motion
- **Backend:** Node.js, Express (API REST)
- **Banco de dados:** MySQL — multiusuário por e-mail (tabelas relacionais com chaves estrangeiras)

---

## Seção 2 - Como rodar

Este projeto é full-stack integrado: o front-end (React/Vite) e o back-end (Express) rodam juntos, com **um único comando**, através do arquivo `server.ts` (o Express usa o Vite como middleware em modo desenvolvimento).

### 1. Script SQL do banco de dados

Arquivo: **`database.sql`** (na raiz do projeto). Ele contém os comandos `CREATE DATABASE` e `CREATE TABLE` de todas as tabelas do sistema.

Você pode rodá-lo de duas formas:

- Manualmente: `mysql -u root -p < database.sql`
- Ou automaticamente, via script do projeto (recomendado — também cria um usuário "default" com dados de exemplo):
  ```bash
  npm run db:migrate
  ```

### 2. Como rodar o back-end

Veja o detalhamento completo em [`README-BACKEND.md`](./README-BACKEND.md). Resumo:

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Preencha os dados de conexão do MySQL no `.env` (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`):
   ```bash
   cp .env
   ```
3. Crie o schema no banco:
   ```bash
   npm run db:migrate
   ```
4. Inicie o servidor:
   ```bash
   npm run dev
   ```

A API ficará disponível em `http://localhost:3000/api`.

### 3. Como rodar o front-end

Veja o detalhamento completo em [`README-FRONTEND.md`](./README-FRONTEND.md). Como front e back rodam juntos neste projeto, **o mesmo comando `npm run dev` do passo anterior já sobe o front-end**. Basta acessar:

```
http://localhost:3000
```

### Requisitos

- Node.js instalado
- Um servidor MySQL (5.7+ ou 8.0+) acessível a partir da máquina onde a aplicação roda

### Build para produção

```bash
npm run build
npm start
```

---

## Estrutura de documentação do projeto

- `README.md` — este arquivo (visão geral do projeto e como rodar)
- `README-BACKEND.md` — endpoints da API e exemplos de resposta
- `README-FRONTEND.md` — páginas do sistema e quais endpoints cada uma consome
- `database.sql` — script de criação do banco de dados e das tabelas
