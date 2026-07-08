import { randomUUID } from 'crypto';
import type { PoolConnection } from 'mysql2/promise';
import { StatusTopico } from '../types';

export async function seedInitialDataForUser(conn: PoolConnection, email: string): Promise<void> {
  const disciplinaIds = {
    portugues: randomUUID(),
    informatica: randomUUID(),
    direitoConstitucional: randomUUID(),
  };

  await conn.query(
    'INSERT INTO disciplinas (id, user_email, nome) VALUES (:id1, :email, :nome1), (:id2, :email, :nome2), (:id3, :email, :nome3)',
    {
      id1: disciplinaIds.portugues,
      nome1: 'Português',
      id2: disciplinaIds.informatica,
      nome2: 'Informática',
      id3: disciplinaIds.direitoConstitucional,
      nome3: 'Direito Constitucional',
      email,
    }
  );

  const topicos: Array<[string, string, string]> = [
    [disciplinaIds.portugues, 'Interpretação de Texto', StatusTopico.CONCLUIDO],
    [disciplinaIds.portugues, 'Sintaxe da Oração e do Período', StatusTopico.EM_ANDAMENTO],
    [disciplinaIds.portugues, 'Pontuação e Crase', StatusTopico.NAO_INICIADO],
    [disciplinaIds.portugues, 'Ortografia Oficial', StatusTopico.CONCLUIDO],
    [disciplinaIds.informatica, 'Conceitos de Internet e Intranet', StatusTopico.CONCLUIDO],
    [disciplinaIds.informatica, 'Segurança da Informação', StatusTopico.EM_ANDAMENTO],
    [disciplinaIds.informatica, 'Banco de Dados e SQL', StatusTopico.NAO_INICIADO],
    [disciplinaIds.direitoConstitucional, 'Direitos e Garantias Fundamentais', StatusTopico.CONCLUIDO],
    [disciplinaIds.direitoConstitucional, 'Organização do Estado', StatusTopico.EM_ANDAMENTO],
    [disciplinaIds.direitoConstitucional, 'Poder Executivo e Judiciário', StatusTopico.NAO_INICIADO],
  ];
  for (const [disciplinaId, nome, status] of topicos) {
    await conn.query(
      'INSERT INTO topicos (id, user_email, disciplina_id, nome, status) VALUES (:id, :email, :disciplinaId, :nome, :status)',
      { id: randomUUID(), email, disciplinaId, nome, status }
    );
  }

  const cronogramas: Array<[string, string, string, string]> = [
    [disciplinaIds.portugues, 'Segunda', '08:00', '10:00'],
    [disciplinaIds.informatica, 'Terça', '08:00', '10:00'],
    [disciplinaIds.direitoConstitucional, 'Quarta', '09:00', '11:00'],
    [disciplinaIds.portugues, 'Quinta', '14:00', '16:00'],
    [disciplinaIds.informatica, 'Sexta', '10:00', '12:00'],
  ];
  for (const [disciplinaId, diaSemana, horaInicio, horaFim] of cronogramas) {
    await conn.query(
      'INSERT INTO cronogramas (id, user_email, disciplina_id, dia_semana, hora_inicio, hora_fim) VALUES (:id, :email, :disciplinaId, :diaSemana, :horaInicio, :horaFim)',
      { id: randomUUID(), email, disciplinaId, diaSemana, horaInicio, horaFim }
    );
  }

  const flashcards: Array<[string, string, string]> = [
    [
      disciplinaIds.informatica,
      'O que é SQL?',
      'Linguagem estruturada de consulta (Structured Query Language) recomendada para manipulação de bancos de dados relacionais.',
    ],
    [
      disciplinaIds.informatica,
      'Como se define Ransomware?',
      'Um tipo de malware que sequestra dados através de criptografia e exige resgate (normalmente em criptomoedas).',
    ],
    [
      disciplinaIds.portugues,
      'Quando ocorre o caso obrigatório de Crase?',
      'Diante de palavras femininas que exigem a preposição "a" e admitem o artigo definido feminino "a" ou pronome demonstrativo.',
    ],
    [
      disciplinaIds.direitoConstitucional,
      'Quais são os remédios constitucionais fundamentais?',
      'Habeas corpus, habeas data, mandado de segurança (individual ou coletivo), mandado de injunção e ação popular.',
    ],
  ];
  for (const [disciplinaId, pergunta, resposta] of flashcards) {
    await conn.query(
      'INSERT INTO flashcards (id, user_email, disciplina_id, pergunta, resposta, assunto) VALUES (:id, :email, :disciplinaId, :pergunta, :resposta, :assunto)',
      { id: randomUUID(), email, disciplinaId, pergunta, resposta, assunto: '' }
    );
  }

  const cadernoErros: Array<[string, string, string, string]> = [
    [
      disciplinaIds.informatica,
      'Modelagem Conceitual',
      'Confundiu relacionamento N:N em banco de dados e esqueceu da tabela intermediária.',
      'Para mapear um relacionamento N:N físico, é obrigatória a criação de uma tabela de junção contendo as chaves estrangeiras.',
    ],
    [
      disciplinaIds.portugues,
      'Regência Verbal',
      'Empregou o verbo "assistir" com sentido de presenciar de forma direta: "Assisti o filme".',
      'O verbo assistir no sentido de ver/presenciar exige preposição "a": "Assisti ao filme", de forma transitiva indireta.',
    ],
  ];
  for (const [disciplinaId, assunto, erro, correcao] of cadernoErros) {
    await conn.query(
      'INSERT INTO caderno_erros (id, user_email, disciplina_id, assunto, erro, correcao) VALUES (:id, :email, :disciplinaId, :assunto, :erro, :correcao)',
      { id: randomUUID(), email, disciplinaId, assunto, erro, correcao }
    );
  }

  const sessoes: Array<[string, string, number]> = [
    [disciplinaIds.portugues, '2026-06-12', 50],
    [disciplinaIds.informatica, '2026-06-13', 75],
    [disciplinaIds.direitoConstitucional, '2026-06-14', 60],
    [disciplinaIds.portugues, '2026-06-15', 25],
    [disciplinaIds.informatica, '2026-06-16', 50],
    [disciplinaIds.direitoConstitucional, '2026-06-17', 100],
  ];
  for (const [disciplinaId, dataEstudo, minutosEstudados] of sessoes) {
    await conn.query(
      'INSERT INTO sessoes (id, user_email, disciplina_id, data_estudo, minutos_estudados) VALUES (:id, :email, :disciplinaId, :dataEstudo, :minutosEstudados)',
      { id: randomUUID(), email, disciplinaId, dataEstudo, minutosEstudados }
    );
  }

  const questoes: Array<[string, number, number, number, string]> = [
    [disciplinaIds.portugues, 20, 15, 5, '2026-06-15'],
    [disciplinaIds.informatica, 15, 12, 3, '2026-06-16'],
    [disciplinaIds.direitoConstitucional, 30, 21, 9, '2026-06-17'],
  ];
  for (const [disciplinaId, totalQuestoes, acertos, erros, dataRegistro] of questoes) {
    await conn.query(
      'INSERT INTO questoes (id, user_email, disciplina_id, total_questoes, acertos, erros, data_registro) VALUES (:id, :email, :disciplinaId, :totalQuestoes, :acertos, :erros, :dataRegistro)',
      { id: randomUUID(), email, disciplinaId, totalQuestoes, acertos, erros, dataRegistro }
    );
  }
}

