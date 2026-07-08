-- =========================================================
-- Aprova+ — Script de criação do banco de dados (MySQL)
-- Cria o banco "aprova_plus" e todas as tabelas do sistema.
-- Execução: mysql -u root -p < database.sql
-- (ou use "npm run db:migrate", que aplica este mesmo schema
--  automaticamente a partir das variáveis do .env)
-- =========================================================

CREATE DATABASE IF NOT EXISTS aprova_plus CHARACTER SET utf8mb4;
USE aprova_plus;

-- Usuários do sistema (login por e-mail)
CREATE TABLE IF NOT EXISTS users (
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Disciplinas cadastradas por cada usuário
CREATE TABLE IF NOT EXISTS disciplinas (
  id CHAR(36) NOT NULL,
  user_email VARCHAR(255) NOT NULL,
  nome VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_disciplinas_user (user_email),
  CONSTRAINT fk_disciplinas_user FOREIGN KEY (user_email) REFERENCES users (email) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Tópicos do edital verticalizado, por disciplina
CREATE TABLE IF NOT EXISTS topicos (
  id CHAR(36) NOT NULL,
  user_email VARCHAR(255) NOT NULL,
  disciplina_id CHAR(36) NOT NULL,
  nome VARCHAR(500) NOT NULL,
  status ENUM('NAO_INICIADO', 'EM_ANDAMENTO', 'CONCLUIDO') NOT NULL DEFAULT 'NAO_INICIADO',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_topicos_user (user_email),
  KEY idx_topicos_disciplina (disciplina_id),
  CONSTRAINT fk_topicos_user FOREIGN KEY (user_email) REFERENCES users (email) ON DELETE CASCADE,
  CONSTRAINT fk_topicos_disciplina FOREIGN KEY (disciplina_id) REFERENCES disciplinas (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Cronograma semanal de estudos
CREATE TABLE IF NOT EXISTS cronogramas (
  id CHAR(36) NOT NULL,
  user_email VARCHAR(255) NOT NULL,
  disciplina_id CHAR(36) NOT NULL,
  dia_semana VARCHAR(20) NOT NULL,
  hora_inicio VARCHAR(5) NOT NULL,
  hora_fim VARCHAR(5) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_cronogramas_user (user_email),
  KEY idx_cronogramas_disciplina (disciplina_id),
  CONSTRAINT fk_cronogramas_user FOREIGN KEY (user_email) REFERENCES users (email) ON DELETE CASCADE,
  CONSTRAINT fk_cronogramas_disciplina FOREIGN KEY (disciplina_id) REFERENCES disciplinas (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Flashcards de revisão (curva de esquecimento)
CREATE TABLE IF NOT EXISTS flashcards (
  id CHAR(36) NOT NULL,
  user_email VARCHAR(255) NOT NULL,
  disciplina_id CHAR(36) NOT NULL,
  pergunta TEXT NOT NULL,
  resposta TEXT NOT NULL,
  assunto VARCHAR(500) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_flashcards_user (user_email),
  KEY idx_flashcards_disciplina (disciplina_id),
  CONSTRAINT fk_flashcards_user FOREIGN KEY (user_email) REFERENCES users (email) ON DELETE CASCADE,
  CONSTRAINT fk_flashcards_disciplina FOREIGN KEY (disciplina_id) REFERENCES disciplinas (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Caderno de erros
CREATE TABLE IF NOT EXISTS caderno_erros (
  id CHAR(36) NOT NULL,
  user_email VARCHAR(255) NOT NULL,
  disciplina_id CHAR(36) NOT NULL,
  assunto VARCHAR(500) NOT NULL,
  erro TEXT NOT NULL,
  correcao TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_caderno_erros_user (user_email),
  KEY idx_caderno_erros_disciplina (disciplina_id),
  CONSTRAINT fk_caderno_erros_user FOREIGN KEY (user_email) REFERENCES users (email) ON DELETE CASCADE,
  CONSTRAINT fk_caderno_erros_disciplina FOREIGN KEY (disciplina_id) REFERENCES disciplinas (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Sessões de estudo (Pomodoro / registro manual de tempo)
CREATE TABLE IF NOT EXISTS sessoes (
  id CHAR(36) NOT NULL,
  user_email VARCHAR(255) NOT NULL,
  disciplina_id CHAR(36) NOT NULL,
  data_estudo DATE NOT NULL,
  minutos_estudados INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_sessoes_user (user_email),
  KEY idx_sessoes_disciplina (disciplina_id),
  CONSTRAINT fk_sessoes_user FOREIGN KEY (user_email) REFERENCES users (email) ON DELETE CASCADE,
  CONSTRAINT fk_sessoes_disciplina FOREIGN KEY (disciplina_id) REFERENCES disciplinas (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Registro de questões resolvidas
CREATE TABLE IF NOT EXISTS questoes (
  id CHAR(36) NOT NULL,
  user_email VARCHAR(255) NOT NULL,
  disciplina_id CHAR(36) NOT NULL,
  total_questoes INT NOT NULL,
  acertos INT NOT NULL,
  erros INT NOT NULL,
  data_registro DATE NOT NULL,
  tempo_resolucao INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_questoes_user (user_email),
  KEY idx_questoes_disciplina (disciplina_id),
  CONSTRAINT fk_questoes_user FOREIGN KEY (user_email) REFERENCES users (email) ON DELETE CASCADE,
  CONSTRAINT fk_questoes_disciplina FOREIGN KEY (disciplina_id) REFERENCES disciplinas (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Simulados realizados
CREATE TABLE IF NOT EXISTS simulados (
  id CHAR(36) NOT NULL,
  user_email VARCHAR(255) NOT NULL,
  data_realizacao DATE NOT NULL,
  total_questoes INT NOT NULL,
  acertos INT NOT NULL,
  erros INT NOT NULL,
  tempo_gasto INT NOT NULL,
  tempo_maximo INT NOT NULL,
  nivel_simulado INT NOT NULL,
  score DECIMAL(6,2) NOT NULL,
  gabarito JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_simulados_user (user_email),
  CONSTRAINT fk_simulados_user FOREIGN KEY (user_email) REFERENCES users (email) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
