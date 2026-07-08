export enum StatusTopico {
  NAO_INICIADO = 'NAO_INICIADO',
  EM_ANDAMENTO = 'EM_ANDAMENTO',
  CONCLUIDO = 'CONCLUIDO',
}

export interface Disciplina {
  id: string;
  nome: string;
}

export interface TopicoEdital {
  id: string;
  disciplinaId: string;
  nome: string;
  status: StatusTopico;
}

export interface Cronograma {
  id: string;
  disciplinaId: string;
  diaSemana: string;
  horaInicio: string;
  horaFim: string;
}

export interface Flashcard {
  id: string;
  disciplinaId: string;
  pergunta: string;
  resposta: string;
  assunto?: string;
}

export interface CadernoErro {
  id: string;
  disciplinaId: string;
  assunto: string;
  erro: string;
  correcao: string;
}

export interface SessaoEstudo {
  id: string;
  disciplinaId: string;
  dataEstudo: string;
  minutosEstudados: number;
}

export interface RegistroQuestao {
  id: string;
  disciplinaId: string;
  totalQuestoes: number;
  acertos: number;
  erros: number;
  dataRegistro: string;
  tempoResolucao?: number;
}

export interface DashboardStats {
  horasEstudadas: number;
  percentualEdital: number;
  flashcards: number;
  erros: number;
  totalQuestoes: number;
  acertosQuestoes: number;
  errosQuestoes: number;
  percentualAcertos: number;
}

export interface SimuladoGabaritoItem {
  id: string;
  tipo: 'flashcard' | 'erro';
  disciplinaId: string;
  pergunta: string;
  respostaCorreta: string;
  respostaUsuario: string;
  acertou: boolean;
}

export interface Simulado {
  id: string;
  dataRealizacao: string;
  totalQuestoes: number;
  acertos: number;
  erros: number;
  tempoGasto: number;
  tempoMaximo: number;
  nivelSimulado: number;
  score: number;
  gabarito: SimuladoGabaritoItem[];
}

