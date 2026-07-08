# Aprova+ — Front-end

Front-end construído com **React 19 + TypeScript**, **Vite**, **Tailwind CSS**, **Recharts** e **Motion**. Toda a navegação é feita por troca de componente dentro de `src/App.tsx` (SPA de página única, sem roteador de URL), controlada pelo estado `activePage` e pelo menu em `src/components/Sidebar.tsx`.

## Páginas / telas do sistema

| Página | Arquivo | Endpoints consumidos |
|---|---|---|
| **Login / Cadastro** | `src/pages/Login.tsx` | `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/forgot-password` |
| **Dashboard** | `src/pages/Dashboard.tsx` | `GET /api/dashboard` |
| **Disciplinas** | `src/pages/Disciplinas.tsx` | `GET/POST/PUT/DELETE /api/disciplinas` |
| **Edital Verticalizado** | `src/pages/Syllabus.tsx` | `GET /api/disciplinas`, `GET/POST/PUT/DELETE /api/topicos` |
| **Cronograma** | `src/pages/Schedule.tsx` | `GET /api/disciplinas`, `GET/POST/PUT/DELETE /api/cronogramas` |
| **Questões Resolvidas** | `src/pages/Questoes.tsx` | `GET/POST/PUT/DELETE /api/questoes` |
| **Ranking** | `src/pages/Ranking.tsx` | `GET /api/ranking` |
| **Simulados** | `src/pages/Simulados.tsx` | `GET /api/disciplinas`, `GET /api/flashcards`, `GET /api/caderno_erros`, `GET/POST /api/simulados` |
| **Flashcards** | `src/pages/Flashcards.tsx` | `GET /api/disciplinas`, `GET/POST/PUT/DELETE /api/flashcards`, `POST /api/flashcards/bulk` |
| **Caderno de Erros** | `src/pages/ErrorLog.tsx` | `GET /api/disciplinas`, `GET/POST/PUT/DELETE /api/caderno_erros` |
| **Pomodoro** | `src/pages/Pomodoro.tsx` | Usa o contexto global (`StudyContext`), que chama `POST /api/sessoes` ao concluir um ciclo |
| **Histórico** | `src/pages/Historico.tsx` | `GET /api/sessoes` |
| **Apresentação (Slides)** | `src/pages/Presentation.tsx` | Não consome API — conteúdo estático de apresentação do projeto |

### Componentes de apoio

- `src/components/Navbar.tsx` — barra superior (usuário logado, logout).
- `src/components/Sidebar.tsx` — menu lateral (desktop) com a navegação entre páginas.
- `src/components/StudyContext.tsx` — contexto global que centraliza chamadas a `GET /api/disciplinas`, `GET /api/dashboard` e `POST /api/sessoes`, compartilhando esses dados entre várias páginas (evita chamadas repetidas).

## Autenticação no front

Após login/cadastro bem-sucedido, o e-mail do usuário é salvo em `localStorage` (`user_email`) e passado em todas as chamadas subsequentes à API através do header `x-user-email`.

## Como rodar o front-end

O front-end (Vite) roda integrado ao back-end (Express) através do mesmo comando, em modo de desenvolvimento:

1. Instale as dependências: `npm install`
2. Configure o `.env` (veja o README do back-end).
3. Inicie tudo com: `npm run dev`
4. Acesse `http://localhost:3000` — o Express serve o front-end via middleware do Vite (hot reload ativo).

Para gerar a versão de produção do front-end:
```bash
npm run build   # gera dist/ (assets do front-end + bundle do servidor)
npm start       # serve os arquivos estáticos de dist/
```
