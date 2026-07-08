import 'dotenv/config';
import express, { NextFunction, Request, Response } from 'express';
import path from 'path';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { createServer as createViteServer } from 'vite';
import { pool, testConnection } from './src/db/pool';
import { seedInitialDataForUser } from './src/db/seed';
import { StatusTopico } from './src/types';
import type { RowDataPacket } from 'mysql2/promise';

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

function ah(fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function normalizeEmail(email: unknown): string {
  return typeof email === 'string' ? email.toLowerCase().trim() : '';
}

function toFiniteNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

declare global {

  namespace Express {
    interface Request {
      userEmail: string;
    }
  }
}

async function resolveUser(req: Request, res: Response, next: NextFunction) {
  try {
    const rawEmail = (req.headers['x-user-email'] as string) || 'default';
    const email = normalizeEmail(rawEmail) || 'default';

    const [rows] = await pool.query<RowDataPacket[]>('SELECT email FROM users WHERE email = ?', [email]);
    if (rows.length === 0) {
      if (email !== 'default') {
        return res.status(401).json({ error: 'Usuário não encontrado. Faça login novamente.' });
      }

      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        const passwordHash = await bcrypt.hash(randomUUID(), 10);
        await conn.query('INSERT IGNORE INTO users (email, password_hash) VALUES (?, ?)', [email, passwordHash]);
        const [check] = await conn.query<RowDataPacket[]>('SELECT COUNT(*) AS total FROM disciplinas WHERE user_email = ?', [email]);
        if ((check[0] as any).total === 0) {
          await seedInitialDataForUser(conn, email);
        }
        await conn.commit();
      } catch (err) {
        await conn.rollback();
        throw err;
      } finally {
        conn.release();
      }
    }

    req.userEmail = email;
    next();
  } catch (err) {
    next(err);
  }
}

async function assertDisciplinaOwnership(userEmail: string, disciplinaId: string): Promise<void> {
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id FROM disciplinas WHERE id = ? AND user_email = ?',
    [disciplinaId, userEmail]
  );
  if (rows.length === 0) {
    throw new HttpError(404, 'Disciplina não encontrada');
  }
}

app.use(express.json());

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON inválido no corpo da requisição.' });
  }
  next(err);
});

app.post(
  '/api/auth/register',
  ah(async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'A senha deve ter pelo menos 6 caracteres.' });
    }
    const key = normalizeEmail(email);
    if (!key.includes('@')) {
      return res.status(400).json({ error: 'E-mail inválido.' });
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [existing] = await conn.query<RowDataPacket[]>('SELECT email FROM users WHERE email = ?', [key]);
      if (existing.length > 0) {
        await conn.rollback();
        return res.status(400).json({ error: 'Este e-mail já está em uso.' });
      }
      const passwordHash = await bcrypt.hash(password, 10);
      await conn.query('INSERT INTO users (email, password_hash) VALUES (?, ?)', [key, passwordHash]);
      await seedInitialDataForUser(conn, key);
      await conn.commit();
      res.json({ success: true, email: key });
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  })
);

app.post(
  '/api/auth/login',
  ah(async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
    }
    const key = normalizeEmail(email);
    const [rows] = await pool.query<RowDataPacket[]>('SELECT password_hash FROM users WHERE email = ?', [key]);
    if (rows.length === 0) {
      return res.status(400).json({ error: 'E-mail ou senha incorretos.' });
    }
    const valid = await bcrypt.compare(password, (rows[0] as any).password_hash);
    if (!valid) {
      return res.status(400).json({ error: 'E-mail ou senha incorretos.' });
    }
    res.json({ success: true, email: key });
  })
);

app.post(
  '/api/auth/forgot-password',
  ah(async (req, res) => {
    const { email } = req.body || {};
    if (!email) {
      return res.status(400).json({ error: 'E-mail é obrigatório.' });
    }
    const key = normalizeEmail(email);
    const [rows] = await pool.query<RowDataPacket[]>('SELECT email FROM users WHERE email = ?', [key]);
    if (rows.length === 0) {
      return res.status(400).json({ error: 'Nenhum usuário cadastrado com este e-mail.' });
    }
    res.json({ success: true, message: 'E-mail de recuperação enviado com sucesso!' });
  })
);

app.use('/api', resolveUser);

app.get(
  '/api/disciplinas',
  ah(async (req, res) => {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, nome FROM disciplinas WHERE user_email = ? ORDER BY created_at ASC',
      [req.userEmail]
    );
    res.json(rows);
  })
);

app.post(
  '/api/disciplinas',
  ah(async (req, res) => {
    const { nome } = req.body || {};
    if (!nome || typeof nome !== 'string' || !nome.trim()) {
      return res.status(400).json({ error: 'Nome da disciplina é obrigatório' });
    }
    const id = randomUUID();
    await pool.query('INSERT INTO disciplinas (id, user_email, nome) VALUES (?, ?, ?)', [id, req.userEmail, nome.trim()]);
    res.status(201).json({ id, nome: nome.trim() });
  })
);

app.put(
  '/api/disciplinas/:id',
  ah(async (req, res) => {
    const { nome } = req.body || {};
    if (!nome || typeof nome !== 'string' || !nome.trim()) {
      return res.status(400).json({ error: 'Nome é obrigatório' });
    }
    const [result]: any = await pool.query('UPDATE disciplinas SET nome = ? WHERE id = ? AND user_email = ?', [
      nome.trim(),
      req.params.id,
      req.userEmail,
    ]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Disciplina não encontrada' });
    res.json({ id: req.params.id, nome: nome.trim() });
  })
);

app.delete(
  '/api/disciplinas/:id',
  ah(async (req, res) => {

    const [result]: any = await pool.query('DELETE FROM disciplinas WHERE id = ? AND user_email = ?', [
      req.params.id,
      req.userEmail,
    ]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Disciplina não encontrada' });
    res.json({ message: 'Disciplina excluída com sucesso' });
  })
);

app.get(
  '/api/topicos',
  ah(async (req, res) => {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, disciplina_id AS disciplinaId, nome, status FROM topicos WHERE user_email = ? ORDER BY created_at ASC',
      [req.userEmail]
    );
    res.json(rows);
  })
);

app.post(
  '/api/topicos',
  ah(async (req, res) => {
    const { disciplinaId, nome, status } = req.body || {};
    if (!disciplinaId || !nome) {
      return res.status(400).json({ error: 'disciplinaId e nome são obrigatórios' });
    }
    await assertDisciplinaOwnership(req.userEmail, disciplinaId);
    const validStatus = Object.values(StatusTopico).includes(status) ? status : StatusTopico.NAO_INICIADO;
    const id = randomUUID();
    await pool.query(
      'INSERT INTO topicos (id, user_email, disciplina_id, nome, status) VALUES (?, ?, ?, ?, ?)',
      [id, req.userEmail, disciplinaId, String(nome).trim(), validStatus]
    );
    res.status(201).json({ id, disciplinaId, nome: String(nome).trim(), status: validStatus });
  })
);

app.put(
  '/api/topicos/:id',
  ah(async (req, res) => {
    const { status, nome, disciplinaId } = req.body || {};
    if (status !== undefined && !Object.values(StatusTopico).includes(status)) {
      return res.status(400).json({ error: 'Status inválido' });
    }
    if (disciplinaId !== undefined) {
      await assertDisciplinaOwnership(req.userEmail, disciplinaId);
    }

    const [existingRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, disciplina_id AS disciplinaId, nome, status FROM topicos WHERE id = ? AND user_email = ?',
      [req.params.id, req.userEmail]
    );
    if (existingRows.length === 0) return res.status(404).json({ error: 'Tópico não encontrado' });
    const current = existingRows[0] as any;

    const updated = {
      status: status !== undefined ? status : current.status,
      nome: nome !== undefined ? String(nome).trim() : current.nome,
      disciplinaId: disciplinaId !== undefined ? disciplinaId : current.disciplinaId,
    };

    await pool.query('UPDATE topicos SET status = ?, nome = ?, disciplina_id = ? WHERE id = ? AND user_email = ?', [
      updated.status,
      updated.nome,
      updated.disciplinaId,
      req.params.id,
      req.userEmail,
    ]);
    res.json({ id: req.params.id, ...updated });
  })
);

app.delete(
  '/api/topicos/:id',
  ah(async (req, res) => {
    const [result]: any = await pool.query('DELETE FROM topicos WHERE id = ? AND user_email = ?', [
      req.params.id,
      req.userEmail,
    ]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Tópico não encontrado' });
    res.json({ message: 'Tópico excluído' });
  })
);

app.get(
  '/api/cronogramas',
  ah(async (req, res) => {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, disciplina_id AS disciplinaId, dia_semana AS diaSemana, hora_inicio AS horaInicio, hora_fim AS horaFim FROM cronogramas WHERE user_email = ? ORDER BY created_at ASC',
      [req.userEmail]
    );
    res.json(rows);
  })
);

app.post(
  '/api/cronogramas',
  ah(async (req, res) => {
    const { disciplinaId, diaSemana, horaInicio, horaFim } = req.body || {};
    if (!disciplinaId || !diaSemana || !horaInicio || !horaFim) {
      return res.status(400).json({ error: 'Campos obrigatórios ausentes' });
    }
    await assertDisciplinaOwnership(req.userEmail, disciplinaId);
    const id = randomUUID();
    await pool.query(
      'INSERT INTO cronogramas (id, user_email, disciplina_id, dia_semana, hora_inicio, hora_fim) VALUES (?, ?, ?, ?, ?, ?)',
      [id, req.userEmail, disciplinaId, diaSemana, horaInicio, horaFim]
    );
    res.status(201).json({ id, disciplinaId, diaSemana, horaInicio, horaFim });
  })
);

app.put(
  '/api/cronogramas/:id',
  ah(async (req, res) => {
    const { disciplinaId, diaSemana, horaInicio, horaFim } = req.body || {};
    if (disciplinaId !== undefined) {
      await assertDisciplinaOwnership(req.userEmail, disciplinaId);
    }
    const [existingRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, disciplina_id AS disciplinaId, dia_semana AS diaSemana, hora_inicio AS horaInicio, hora_fim AS horaFim FROM cronogramas WHERE id = ? AND user_email = ?',
      [req.params.id, req.userEmail]
    );
    if (existingRows.length === 0) return res.status(404).json({ error: 'Cronograma não encontrado' });
    const current = existingRows[0] as any;
    const updated = {
      disciplinaId: disciplinaId !== undefined ? disciplinaId : current.disciplinaId,
      diaSemana: diaSemana !== undefined ? diaSemana : current.diaSemana,
      horaInicio: horaInicio !== undefined ? horaInicio : current.horaInicio,
      horaFim: horaFim !== undefined ? horaFim : current.horaFim,
    };
    await pool.query(
      'UPDATE cronogramas SET disciplina_id = ?, dia_semana = ?, hora_inicio = ?, hora_fim = ? WHERE id = ? AND user_email = ?',
      [updated.disciplinaId, updated.diaSemana, updated.horaInicio, updated.horaFim, req.params.id, req.userEmail]
    );
    res.json({ id: req.params.id, ...updated });
  })
);

app.delete(
  '/api/cronogramas/:id',
  ah(async (req, res) => {
    const [result]: any = await pool.query('DELETE FROM cronogramas WHERE id = ? AND user_email = ?', [
      req.params.id,
      req.userEmail,
    ]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Cronograma não encontrado' });
    res.json({ message: 'Cronograma excluído' });
  })
);

app.get(
  '/api/flashcards',
  ah(async (req, res) => {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, disciplina_id AS disciplinaId, pergunta, resposta, assunto FROM flashcards WHERE user_email = ? ORDER BY created_at ASC',
      [req.userEmail]
    );
    res.json(rows);
  })
);

app.post(
  '/api/flashcards',
  ah(async (req, res) => {
    const { disciplinaId, pergunta, resposta, assunto } = req.body || {};
    if (!disciplinaId || !pergunta || !resposta) {
      return res.status(400).json({ error: 'Campos obrigatórios ausentes' });
    }
    await assertDisciplinaOwnership(req.userEmail, disciplinaId);
    const id = randomUUID();
    const assuntoTrim = assunto ? String(assunto).trim() : '';
    await pool.query(
      'INSERT INTO flashcards (id, user_email, disciplina_id, pergunta, resposta, assunto) VALUES (?, ?, ?, ?, ?, ?)',
      [id, req.userEmail, disciplinaId, String(pergunta).trim(), String(resposta).trim(), assuntoTrim]
    );
    res.status(201).json({ id, disciplinaId, pergunta: String(pergunta).trim(), resposta: String(resposta).trim(), assunto: assuntoTrim });
  })
);

app.post(
  '/api/flashcards/bulk',
  ah(async (req, res) => {
    const { cards } = req.body || {};
    if (!Array.isArray(cards) || cards.length === 0) {
      return res.status(400).json({ error: 'Nenhum flashcard enviado ou formato inválido' });
    }

    const disciplinaIds = Array.from(
      new Set(cards.map((c) => c?.disciplinaId).filter((v): v is string => typeof v === 'string'))
    );
    let ownedDisciplinaIds = new Set<string>();
    if (disciplinaIds.length > 0) {
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT id FROM disciplinas WHERE user_email = ? AND id IN (${disciplinaIds.map(() => '?').join(',')})`,
        [req.userEmail, ...disciplinaIds]
      );
      ownedDisciplinaIds = new Set(rows.map((r: any) => r.id));
    }

    const importados: any[] = [];
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      for (const c of cards) {
        const { disciplinaId, pergunta, resposta, assunto } = c || {};
        if (!disciplinaId || !pergunta || !resposta) continue;
        if (!ownedDisciplinaIds.has(disciplinaId)) continue;
        const id = randomUUID();
        const assuntoTrim = assunto ? String(assunto).trim() : '';
        await conn.query(
          'INSERT INTO flashcards (id, user_email, disciplina_id, pergunta, resposta, assunto) VALUES (?, ?, ?, ?, ?, ?)',
          [id, req.userEmail, disciplinaId, String(pergunta).trim(), String(resposta).trim(), assuntoTrim]
        );
        importados.push({ id, disciplinaId, pergunta: String(pergunta).trim(), resposta: String(resposta).trim(), assunto: assuntoTrim });
      }
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
    res.status(201).json(importados);
  })
);

app.put(
  '/api/flashcards/:id',
  ah(async (req, res) => {
    const { disciplinaId, pergunta, resposta, assunto } = req.body || {};
    if (disciplinaId !== undefined) {
      await assertDisciplinaOwnership(req.userEmail, disciplinaId);
    }
    const [existingRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, disciplina_id AS disciplinaId, pergunta, resposta, assunto FROM flashcards WHERE id = ? AND user_email = ?',
      [req.params.id, req.userEmail]
    );
    if (existingRows.length === 0) return res.status(404).json({ error: 'Flashcard não encontrado' });
    const current = existingRows[0] as any;
    const updated = {
      disciplinaId: disciplinaId !== undefined ? disciplinaId : current.disciplinaId,
      pergunta: pergunta !== undefined ? String(pergunta).trim() : current.pergunta,
      resposta: resposta !== undefined ? String(resposta).trim() : current.resposta,
      assunto: assunto !== undefined ? String(assunto).trim() : current.assunto,
    };
    await pool.query(
      'UPDATE flashcards SET disciplina_id = ?, pergunta = ?, resposta = ?, assunto = ? WHERE id = ? AND user_email = ?',
      [updated.disciplinaId, updated.pergunta, updated.resposta, updated.assunto, req.params.id, req.userEmail]
    );
    res.json({ id: req.params.id, ...updated });
  })
);

app.delete(
  '/api/flashcards/:id',
  ah(async (req, res) => {
    const [result]: any = await pool.query('DELETE FROM flashcards WHERE id = ? AND user_email = ?', [
      req.params.id,
      req.userEmail,
    ]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Flashcard não encontrado' });
    res.json({ message: 'Flashcard excluído' });
  })
);

app.get(
  '/api/caderno_erros',
  ah(async (req, res) => {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, disciplina_id AS disciplinaId, assunto, erro, correcao FROM caderno_erros WHERE user_email = ? ORDER BY created_at ASC',
      [req.userEmail]
    );
    res.json(rows);
  })
);

app.post(
  '/api/caderno_erros',
  ah(async (req, res) => {
    const { disciplinaId, assunto, erro, correcao } = req.body || {};
    if (!disciplinaId || !assunto || !erro || !correcao) {
      return res.status(400).json({ error: 'Campos obrigatórios ausentes' });
    }
    await assertDisciplinaOwnership(req.userEmail, disciplinaId);
    const id = randomUUID();
    await pool.query(
      'INSERT INTO caderno_erros (id, user_email, disciplina_id, assunto, erro, correcao) VALUES (?, ?, ?, ?, ?, ?)',
      [id, req.userEmail, disciplinaId, String(assunto).trim(), String(erro).trim(), String(correcao).trim()]
    );
    res.status(201).json({ id, disciplinaId, assunto: String(assunto).trim(), erro: String(erro).trim(), correcao: String(correcao).trim() });
  })
);

app.put(
  '/api/caderno_erros/:id',
  ah(async (req, res) => {
    const { disciplinaId, assunto, erro, correcao } = req.body || {};
    if (disciplinaId !== undefined) {
      await assertDisciplinaOwnership(req.userEmail, disciplinaId);
    }
    const [existingRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, disciplina_id AS disciplinaId, assunto, erro, correcao FROM caderno_erros WHERE id = ? AND user_email = ?',
      [req.params.id, req.userEmail]
    );
    if (existingRows.length === 0) return res.status(404).json({ error: 'Registro de erro não encontrado' });
    const current = existingRows[0] as any;
    const updated = {
      disciplinaId: disciplinaId !== undefined ? disciplinaId : current.disciplinaId,
      assunto: assunto !== undefined ? String(assunto).trim() : current.assunto,
      erro: erro !== undefined ? String(erro).trim() : current.erro,
      correcao: correcao !== undefined ? String(correcao).trim() : current.correcao,
    };
    await pool.query(
      'UPDATE caderno_erros SET disciplina_id = ?, assunto = ?, erro = ?, correcao = ? WHERE id = ? AND user_email = ?',
      [updated.disciplinaId, updated.assunto, updated.erro, updated.correcao, req.params.id, req.userEmail]
    );
    res.json({ id: req.params.id, ...updated });
  })
);

app.delete(
  '/api/caderno_erros/:id',
  ah(async (req, res) => {
    const [result]: any = await pool.query('DELETE FROM caderno_erros WHERE id = ? AND user_email = ?', [
      req.params.id,
      req.userEmail,
    ]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Erro não encontrado' });
    res.json({ message: 'Erro excluído' });
  })
);

app.get(
  '/api/sessoes',
  ah(async (req, res) => {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, disciplina_id AS disciplinaId, data_estudo AS dataEstudo, minutos_estudados AS minutosEstudados FROM sessoes WHERE user_email = ? ORDER BY created_at ASC',
      [req.userEmail]
    );
    res.json(rows);
  })
);

app.post(
  '/api/sessoes',
  ah(async (req, res) => {
    const { disciplinaId } = req.body || {};
    const minutosEstudados = toFiniteNumber(req.body?.minutosEstudados);

    if (!disciplinaId || minutosEstudados === undefined || minutosEstudados < 0) {
      return res.status(400).json({ error: 'disciplinaId e minutosEstudados são obrigatórios' });
    }
    await assertDisciplinaOwnership(req.userEmail, disciplinaId);
    const id = randomUUID();
    const dataEstudo = new Date().toISOString().split('T')[0];
    await pool.query(
      'INSERT INTO sessoes (id, user_email, disciplina_id, data_estudo, minutos_estudados) VALUES (?, ?, ?, ?, ?)',
      [id, req.userEmail, disciplinaId, dataEstudo, minutosEstudados]
    );
    res.status(201).json({ id, disciplinaId, dataEstudo, minutosEstudados });
  })
);

app.put(
  '/api/sessoes/:id',
  ah(async (req, res) => {
    const { disciplinaId, dataEstudo } = req.body || {};
    const minutosEstudados = toFiniteNumber(req.body?.minutosEstudados);
    if (!disciplinaId || minutosEstudados === undefined || minutosEstudados < 0) {
      return res.status(400).json({ error: 'disciplinaId e minutosEstudados são obrigatórios' });
    }
    await assertDisciplinaOwnership(req.userEmail, disciplinaId);
    const [existingRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, disciplina_id AS disciplinaId, data_estudo AS dataEstudo, minutos_estudados AS minutosEstudados FROM sessoes WHERE id = ? AND user_email = ?',
      [req.params.id, req.userEmail]
    );
    if (existingRows.length === 0) return res.status(404).json({ error: 'Sessão de estudo não encontrada' });
    const current = existingRows[0] as any;
    const updated = {
      disciplinaId,
      minutosEstudados,
      dataEstudo: dataEstudo || current.dataEstudo,
    };
    await pool.query('UPDATE sessoes SET disciplina_id = ?, minutos_estudados = ?, data_estudo = ? WHERE id = ? AND user_email = ?', [
      updated.disciplinaId,
      updated.minutosEstudados,
      updated.dataEstudo,
      req.params.id,
      req.userEmail,
    ]);
    res.json({ id: req.params.id, ...updated });
  })
);

app.delete(
  '/api/sessoes/:id',
  ah(async (req, res) => {
    const [result]: any = await pool.query('DELETE FROM sessoes WHERE id = ? AND user_email = ?', [
      req.params.id,
      req.userEmail,
    ]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Sessão de estudo não encontrada' });
    res.json({ message: 'Sessão excluída com sucesso' });
  })
);

app.get(
  '/api/questoes',
  ah(async (req, res) => {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, disciplina_id AS disciplinaId, total_questoes AS totalQuestoes, acertos, erros, data_registro AS dataRegistro, tempo_resolucao AS tempoResolucao FROM questoes WHERE user_email = ? ORDER BY created_at ASC',
      [req.userEmail]
    );
    res.json(rows);
  })
);

app.post(
  '/api/questoes',
  ah(async (req, res) => {
    const { disciplinaId, dataRegistro } = req.body || {};
    const totalQuestoes = toFiniteNumber(req.body?.totalQuestoes);
    const acertos = toFiniteNumber(req.body?.acertos);
    const erros = toFiniteNumber(req.body?.erros);
    const tempoResolucao = toFiniteNumber(req.body?.tempoResolucao) ?? 0;
    if (!disciplinaId || totalQuestoes === undefined || acertos === undefined || erros === undefined) {
      return res.status(400).json({ error: 'Campos disciplinaId, totalQuestoes, acertos e erros são obrigatórios' });
    }
    await assertDisciplinaOwnership(req.userEmail, disciplinaId);
    const id = randomUUID();
    const data = dataRegistro || new Date().toISOString().split('T')[0];
    await pool.query(
      'INSERT INTO questoes (id, user_email, disciplina_id, total_questoes, acertos, erros, data_registro, tempo_resolucao) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, req.userEmail, disciplinaId, totalQuestoes, acertos, erros, data, tempoResolucao]
    );
    res.status(201).json({ id, disciplinaId, totalQuestoes, acertos, erros, dataRegistro: data, tempoResolucao });
  })
);

app.put(
  '/api/questoes/:id',
  ah(async (req, res) => {
    const { disciplinaId, dataRegistro } = req.body || {};
    const totalQuestoes = toFiniteNumber(req.body?.totalQuestoes);
    const acertos = toFiniteNumber(req.body?.acertos);
    const erros = toFiniteNumber(req.body?.erros);
    const tempoResolucao = toFiniteNumber(req.body?.tempoResolucao);
    if (!disciplinaId || totalQuestoes === undefined || acertos === undefined || erros === undefined) {
      return res.status(400).json({ error: 'Campos disciplinaId, totalQuestoes, acertos e erros são obrigatórios' });
    }
    await assertDisciplinaOwnership(req.userEmail, disciplinaId);
    const [existingRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, disciplina_id AS disciplinaId, total_questoes AS totalQuestoes, acertos, erros, data_registro AS dataRegistro, tempo_resolucao AS tempoResolucao FROM questoes WHERE id = ? AND user_email = ?',
      [req.params.id, req.userEmail]
    );
    if (existingRows.length === 0) return res.status(404).json({ error: 'Registro de questões não encontrado' });
    const current = existingRows[0] as any;
    const updated = {
      disciplinaId,
      totalQuestoes,
      acertos,
      erros,
      dataRegistro: dataRegistro || current.dataRegistro,
      tempoResolucao: tempoResolucao !== undefined ? tempoResolucao : current.tempoResolucao,
    };
    await pool.query(
      'UPDATE questoes SET disciplina_id = ?, total_questoes = ?, acertos = ?, erros = ?, data_registro = ?, tempo_resolucao = ? WHERE id = ? AND user_email = ?',
      [
        updated.disciplinaId,
        updated.totalQuestoes,
        updated.acertos,
        updated.erros,
        updated.dataRegistro,
        updated.tempoResolucao,
        req.params.id,
        req.userEmail,
      ]
    );
    res.json({ id: req.params.id, ...updated });
  })
);

app.delete(
  '/api/questoes/:id',
  ah(async (req, res) => {
    const [result]: any = await pool.query('DELETE FROM questoes WHERE id = ? AND user_email = ?', [
      req.params.id,
      req.userEmail,
    ]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Registro não encontrado' });
    res.json({ message: 'Registro de questões excluído com sucesso' });
  })
);

app.get(
  '/api/simulados',
  ah(async (req, res) => {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, data_realizacao AS dataRealizacao, total_questoes AS totalQuestoes, acertos, erros, tempo_gasto AS tempoGasto, tempo_maximo AS tempoMaximo, nivel_simulado AS nivelSimulado, score, gabarito FROM simulados WHERE user_email = ? ORDER BY created_at ASC',
      [req.userEmail]
    );
    res.json(rows);
  })
);

app.post(
  '/api/simulados',
  ah(async (req, res) => {
    const totalQuestoes = toFiniteNumber(req.body?.totalQuestoes);
    const acertos = toFiniteNumber(req.body?.acertos);
    const erros = toFiniteNumber(req.body?.erros);
    const tempoGasto = toFiniteNumber(req.body?.tempoGasto) ?? 0;
    const tempoMaximo = toFiniteNumber(req.body?.tempoMaximo) ?? 0;
    const nivelSimulado = toFiniteNumber(req.body?.nivelSimulado) ?? 1;
    const score = toFiniteNumber(req.body?.score) ?? 0;
    const gabarito = Array.isArray(req.body?.gabarito) ? req.body.gabarito : [];

    if (totalQuestoes === undefined || acertos === undefined || erros === undefined) {
      return res.status(400).json({ error: 'Campos obrigatórios ausentes.' });
    }

    const [disciplinaRows] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM disciplinas WHERE user_email = ? ORDER BY created_at ASC LIMIT 1',
      [req.userEmail]
    );
    const disciplinaId = disciplinaRows[0]?.id;

    const id = randomUUID();
    const dataRealizacao = new Date().toISOString().split('T')[0];

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query(
        'INSERT INTO simulados (id, user_email, data_realizacao, total_questoes, acertos, erros, tempo_gasto, tempo_maximo, nivel_simulado, score, gabarito) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [id, req.userEmail, dataRealizacao, totalQuestoes, acertos, erros, tempoGasto, tempoMaximo, nivelSimulado, score, JSON.stringify(gabarito)]
      );

      if (disciplinaId) {
        await conn.query(
          'INSERT INTO questoes (id, user_email, disciplina_id, total_questoes, acertos, erros, data_registro, tempo_resolucao) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [randomUUID(), req.userEmail, disciplinaId, totalQuestoes, acertos, erros, dataRealizacao, Math.round(tempoGasto / 60)]
        );
      }
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    res.status(201).json({ id, dataRealizacao, totalQuestoes, acertos, erros, tempoGasto, tempoMaximo, nivelSimulado, score, gabarito });
  })
);

app.get(
  '/api/ranking',
  ah(async (req, res) => {
    const currentUserEmail = req.userEmail;

    const [users] = await pool.query<RowDataPacket[]>('SELECT email FROM users');
    const [minutosSessaoRows] = await pool.query<RowDataPacket[]>(
      'SELECT user_email AS email, COALESCE(SUM(minutos_estudados), 0) AS minutos FROM sessoes GROUP BY user_email'
    );
    const [questoesAggRows] = await pool.query<RowDataPacket[]>(
      'SELECT user_email AS email, COALESCE(SUM(total_questoes), 0) AS totalQ, COALESCE(SUM(acertos), 0) AS acertos, COALESCE(SUM(tempo_resolucao), 0) AS minutosQuestoes FROM questoes GROUP BY user_email'
    );
    const [topicosRows] = await pool.query<RowDataPacket[]>(
      "SELECT user_email AS email, COUNT(*) AS total FROM topicos WHERE status = 'CONCLUIDO' GROUP BY user_email"
    );
    const [simuladosRows] = await pool.query<RowDataPacket[]>(
      'SELECT user_email AS email, COUNT(*) AS total FROM simulados GROUP BY user_email'
    );

    const minutosSessaoMap = new Map<string, number>(minutosSessaoRows.map((r: any) => [r.email, Number(r.minutos)]));
    const questoesAggMap = new Map<string, { totalQ: number; acertos: number; minutosQuestoes: number }>(
      questoesAggRows.map((r: any) => [r.email, { totalQ: Number(r.totalQ), acertos: Number(r.acertos), minutosQuestoes: Number(r.minutosQuestoes) }])
    );
    const topicosMap = new Map<string, number>(topicosRows.map((r: any) => [r.email, Number(r.total)]));
    const simuladosMap = new Map<string, number>(simuladosRows.map((r: any) => [r.email, Number(r.total)]));

    const defaultCompetitors = [
      { email: 'marcos_futuro_auditor@gmail.com', name: 'Marcos (Futuro Auditor)', minutos: 950, totalQ: 420, acertos: 345, topicos: 12 },
      { email: 'aline_estudante_foco@gmail.com', name: 'Aline Estudante Foco', minutos: 720, totalQ: 280, acertos: 210, topicos: 8 },
      { email: 'felipe_aprovado@gmail.com', name: 'Felipe Aprovado 🚀', minutos: 1100, totalQ: 550, acertos: 462, topicos: 15 },
    ];

    const rankingList: any[] = [];

    for (const { email: userKey } of users as any[]) {
      const minutosSessao = minutosSessaoMap.get(userKey) || 0;
      const questoesAgg = questoesAggMap.get(userKey);
      const totalQ = questoesAgg ? questoesAgg.totalQ : 0;
      const acertos = questoesAgg ? questoesAgg.acertos : 0;
      const minutosQuestoes = questoesAgg ? questoesAgg.minutosQuestoes : 0;
      const totalMinutos = minutosSessao + minutosQuestoes;
      const topicosConcluidos = topicosMap.get(userKey) || 0;
      const simuladosCount = simuladosMap.get(userKey) || 0;

      let displayName = userKey === 'default' ? 'Estudante Concurseiro' : userKey.split('@')[0];
      displayName = displayName
        .split('_')
        .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');

      const isCurrentUser = userKey === currentUserEmail;
      if (isCurrentUser) {
        displayName = `${displayName} (Você) 👑`;
      }

      const xp = totalMinutos * 4 + topicosConcluidos * 50 + totalQ * 10 + acertos * 15 + simuladosCount * 150;
      rankingList.push({ email: userKey, name: displayName, minutos: totalMinutos, totalQ, acertos, xp, isCurrentUser });
    }

    defaultCompetitors.forEach((comp) => {
      if (!rankingList.some((r) => r.email === comp.email)) {
        const compXp = comp.minutos * 4 + comp.topicos * 50 + comp.totalQ * 10 + comp.acertos * 15;
        rankingList.push({ email: comp.email, name: comp.name, minutos: comp.minutos, totalQ: comp.totalQ, acertos: comp.acertos, xp: compXp, isCurrentUser: false });
      }
    });

    rankingList.sort((a, b) => b.xp - a.xp);
    rankingList.forEach((item, idx) => {
      item.position = idx + 1;
    });

    res.json(rankingList);
  })
);

app.get(
  '/api/dashboard',
  ah(async (req, res) => {
    const userEmail = req.userEmail;

    const [disciplinas] = await pool.query<RowDataPacket[]>('SELECT id, nome FROM disciplinas WHERE user_email = ?', [userEmail]);
    const [topicos] = await pool.query<RowDataPacket[]>(
      'SELECT id, disciplina_id AS disciplinaId, status FROM topicos WHERE user_email = ?',
      [userEmail]
    );
    const [sessoes] = await pool.query<RowDataPacket[]>(
      'SELECT disciplina_id AS disciplinaId, data_estudo AS dataEstudo, minutos_estudados AS minutosEstudados FROM sessoes WHERE user_email = ?',
      [userEmail]
    );
    const [questoes] = await pool.query<RowDataPacket[]>(
      'SELECT disciplina_id AS disciplinaId, total_questoes AS totalQuestoes, acertos, erros, data_registro AS dataRegistro, tempo_resolucao AS tempoResolucao FROM questoes WHERE user_email = ?',
      [userEmail]
    );
    const [[flashcardsCountRow]] = await pool.query<RowDataPacket[]>(
      'SELECT COUNT(*) AS total FROM flashcards WHERE user_email = ?',
      [userEmail]
    );
    const [[errosCountRow]] = await pool.query<RowDataPacket[]>(
      'SELECT COUNT(*) AS total FROM caderno_erros WHERE user_email = ?',
      [userEmail]
    );

    const listQuestoes = questoes as any[];
    const listSessoes = sessoes as any[];
    const listTopicos = topicos as any[];
    const listDisciplinas = disciplinas as any[];

    const minutosSessao = listSessoes.reduce((acc, curr) => acc + curr.minutosEstudados, 0);
    const minutosQuestoes = listQuestoes.reduce((acc, curr) => acc + (curr.tempoResolucao || 0), 0);
    const horasEstudadas = parseFloat(((minutosSessao + minutosQuestoes) / 60).toFixed(1));

    const totalTopicos = listTopicos.length;
    const topicosConcluidos = listTopicos.filter((t) => t.status === StatusTopico.CONCLUIDO).length;
    const percentualEdital = totalTopicos > 0 ? Math.round((topicosConcluidos / totalTopicos) * 100) : 0;

    const totalQuestoes = listQuestoes.reduce((sum, curr) => sum + curr.totalQuestoes, 0);
    const acertosQuestoes = listQuestoes.reduce((sum, curr) => sum + curr.acertos, 0);
    const errosQuestoes = listQuestoes.reduce((sum, curr) => sum + curr.erros, 0);
    const percentualAcertos = totalQuestoes > 0 ? Math.round((acertosQuestoes / totalQuestoes) * 100) : 0;

    const horasPorDisciplina = listDisciplinas.map((dis) => {
      const minutos = listSessoes.filter((s) => s.disciplinaId === dis.id).reduce((sum, curr) => sum + curr.minutosEstudados, 0);
      const minutosQ = listQuestoes.filter((q) => q.disciplinaId === dis.id).reduce((sum, curr) => sum + (curr.tempoResolucao || 0), 0);
      return { name: dis.nome, hours: parseFloat(((minutos + minutosQ) / 60).toFixed(1)) };
    });

    const progressoEdital = listDisciplinas.map((dis) => {
      const topicosDaDisc = listTopicos.filter((t) => t.disciplinaId === dis.id);
      const total = topicosDaDisc.length;
      const concluido = topicosDaDisc.filter((t) => t.status === StatusTopico.CONCLUIDO).length;
      return { name: dis.nome, total, concluido, percentage: total > 0 ? Math.round((concluido / total) * 100) : 0 };
    });

    const questoesPorDisciplina = listDisciplinas.map((dis) => {
      const questoesDaDisc = listQuestoes.filter((q) => q.disciplinaId === dis.id);
      const total = questoesDaDisc.reduce((sum, curr) => sum + curr.totalQuestoes, 0);
      const acertos = questoesDaDisc.reduce((sum, curr) => sum + curr.acertos, 0);
      const erros = questoesDaDisc.reduce((sum, curr) => sum + curr.erros, 0);
      return { name: dis.nome, total, acertos, erros, percentage: total > 0 ? Math.round((acertos / total) * 100) : 0 };
    });

    const sessoesPorDiaObj: { [key: string]: number } = {};
    listSessoes.forEach((s) => {
      sessoesPorDiaObj[s.dataEstudo] = (sessoesPorDiaObj[s.dataEstudo] || 0) + s.minutosEstudados;
    });
    listQuestoes.forEach((q) => {
      if (q.tempoResolucao && q.dataRegistro) {
        sessoesPorDiaObj[q.dataRegistro] = (sessoesPorDiaObj[q.dataRegistro] || 0) + q.tempoResolucao;
      }
    });

    const sessoesPorDia = Object.keys(sessoesPorDiaObj)
      .sort()
      .slice(-7)
      .map((dateStr) => {
        const parts = dateStr.split('-');
        return { date: parts.length === 3 ? `${parts[2]}/${parts[1]}` : dateStr, hours: parseFloat((sessoesPorDiaObj[dateStr] / 60).toFixed(1)) };
      });

    res.json({
      stats: {
        horasEstudadas,
        percentualEdital,
        flashcards: (flashcardsCountRow as any).total,
        erros: (errosCountRow as any).total,
        totalQuestoes,
        acertosQuestoes,
        errosQuestoes,
        percentualAcertos,
      },
      horasPorDisciplina,
      progressoEdital,
      questoesPorDisciplina,
      sessoesPorDia,
    });
  })
);

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error('Erro não tratado:', err);
  res.status(500).json({ error: 'Erro interno do servidor.' });
});

async function startServer() {
  try {
    await testConnection();
    console.log('Conectado ao MySQL com sucesso.');
  } catch (err) {
    console.error(
      'Não foi possível conectar ao MySQL. Verifique as variáveis DB_HOST, DB_PORT, DB_USER, DB_PASSWORD e DB_NAME no seu .env, ' +
        'e rode "npm run db:migrate" para criar o schema.'
    );
    console.error(err);
    process.exit(1);
  }

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => res.sendFile(path.join(distPath, 'index.html')));
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });

  const shutdown = async () => {
    console.log('Encerrando servidor...');
    server.close();
    await pool.end();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer();

