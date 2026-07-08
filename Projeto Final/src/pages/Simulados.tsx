
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Timer,
  Award,
  BookOpen,
  CheckCircle,
  XCircle,
  Play,
  RotateCcw,
  Maximize2,
  ChevronRight,
  ChevronLeft,
  Calendar,
  Clock,
  History,
  AlertTriangle,
  Flame,
  HelpCircle,
  FileText,
  TrendingUp,
} from 'lucide-react';
import { Disciplina, Flashcard, CadernoErro, Simulado, SimuladoGabaritoItem } from '../types';
import { calculateRetention, loadSpacedStates } from '../utils/forgettingCurve';

interface QuestaoGerada {
  id: string;
  tipo: 'flashcard' | 'erro';
  disciplinaId: string;
  pergunta: string;
  respostaCorreta: string;
  assunto: string;
  priorityScore: number;
}

export default function Simulados() {
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [erros, setErros] = useState<CadernoErro[]>([]);
  const [simulados, setSimulados] = useState<Simulado[]>([]);
  const [loading, setLoading] = useState(true);

  const [flashcardStates, setFlashcardStates] = useState<Record<string, any>>({});
  const [errosStates, setErrosStates] = useState<Record<string, any>>({});

  const [emProva, setEmProva] = useState(false);
  const [gabaritoProva, setGabaritoProva] = useState<SimuladoGabaritoItem[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [tempoRestante, setTempoRestante] = useState(0);
  const [tempoMaximo, setTempoMaximo] = useState(0);
  const [nivelAtivo, setNivelAtivo] = useState(1);
  const [gabaritoRevelado, setGabaritoRevelado] = useState(false);
  const [selectedUserAnswer, setSelectedUserAnswer] = useState('');

  const [ultimoSimuladoResult, setUltimoSimuladoResult] = useState<Simulado | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const finalTimeRef = useRef<number>(0);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [rDis, rFla, rErr, rSim] = await Promise.all([
        fetch('/api/disciplinas').then((r) => r.json()),
        fetch('/api/flashcards').then((r) => r.json()),
        fetch('/api/caderno_erros').then((r) => r.json()),
        fetch('/api/simulados').then((r) => r.json()),
      ]);

      setDisciplinas(rDis);
      setFlashcards(rFla);
      setErros(rErr);
      setSimulados(rSim || []);

      setFlashcardStates(loadSpacedStates('aprova_flashcards_spaced'));
      setErrosStates(loadSpacedStates('aprova_erros_spaced'));
    } catch (err) {
      console.error('Erro ao buscar dados para simulados:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (emProva && tempoRestante > 0) {
      timerRef.current = setTimeout(() => {
        setTempoRestante((prev) => prev - 1);
        finalTimeRef.current = finalTimeRef.current + 1;
      }, 1000);
    } else if (emProva && tempoRestante === 0) {

      handleFinalizarProva(true);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [emProva, tempoRestante]);

  const getNivelMaxDeBloqueio = () => {
    if (simulados.length === 0) return 1;

    let maxNivel = 1;

    const l1Passed = simulados.some(s => s.nivelSimulado === 1 && s.score >= 85);
    if (l1Passed) maxNivel = 2;

    const l2Passed = simulados.some(s => s.nivelSimulado === 2 && s.score >= 85);
    if (l2Passed) maxNivel = 3;

    const l3Passed = simulados.some(s => s.nivelSimulado === 3 && s.score >= 85);
    if (l3Passed) maxNivel = 4;

    return maxNivel;
  };

  const getDetalhesNivel = (level: number) => {
    switch (level) {
      case 1:
        return {
          nome: 'Nível 1: Aspirante',
          questoes: 15,
          tempoMinutos: 30,
          tempoSegundos: 30 * 60,
          desc: 'Uma prova inicial focada em testar seus conhecimentos e fixar o ritmo de prova.',
          corText: 'text-sky-600',
          corBg: 'from-sky-50 to-sky-100/50 border-sky-200',
          corBadge: 'bg-sky-100 text-sky-800',
        };
      case 2:
        return {
          nome: 'Nível 2: Combatente',
          questoes: 30,
          tempoMinutos: 50,
          tempoSegundos: 50 * 60,
          desc: 'Prova de resistência intermediária com pressão de tempo reduzida por questão.',
          corText: 'text-amber-600',
          corBg: 'from-amber-50 to-amber-100/50 border-amber-200',
          corBadge: 'bg-amber-100 text-amber-850',
        };
      case 3:
        return {
          nome: 'Nível 3: Concurseiro Elite',
          questoes: 50,
          tempoMinutos: 75,
          tempoSegundos: 75 * 60,
          desc: 'Exame de alta densidade avaliando estabilidade cognitiva e gestão emocional.',
          corText: 'text-indigo-650',
          corBg: 'from-indigo-50 to-indigo-100/50 border-indigo-200',
          corBadge: 'bg-indigo-100 text-indigo-800',
        };
      case 4:
        default:
        return {
          nome: 'Nível 4: Aprovado Federal',
          questoes: 70,
          tempoMinutos: 98,
          tempoSegundos: 98 * 60,
          desc: 'O desafio supremo! 70 questões sorteadas com base nas maiores lacunas de memória e erros.',
          corText: 'text-rose-600',
          corBg: 'from-rose-50 to-rose-100/50 border-rose-200',
          corBadge: 'bg-rose-100 text-rose-800',
        };
    }
  };

  const handleIniciarProva = (nivel: number) => {
    const config = getDetalhesNivel(nivel);
    const totalDesejado = config.questoes;

    const flashList: QuestaoGerada[] = flashcards.map(fc => {
      const state = flashcardStates[fc.id];

      const retention = state ? calculateRetention(state.level, state.lastReviewed) : 15;

      const priorityScore = (100 - retention) * 1.5 + Math.random() * 20;

      return {
        id: fc.id,
        tipo: 'flashcard',
        disciplinaId: fc.disciplinaId,
        pergunta: fc.pergunta,
        respostaCorreta: fc.resposta,
        assunto: fc.assunto || 'Conceitos Gerais',
        priorityScore,
      };
    });

    const erroList: QuestaoGerada[] = erros.map(e => {
      const state = errosStates[e.id];
      const retention = state ? calculateRetention(state.level, state.lastReviewed) : 10;

      const priorityScore = (100 - retention) * 2.0 + Math.random() * 30 + 15;

      return {
        id: e.id,
        tipo: 'erro',
        disciplinaId: e.disciplinaId,
        pergunta: `[Reforço de Erro em ${e.assunto}] O que foi corrigido no erro: "${e.erro}"?`,
        respostaCorreta: e.correcao,
        assunto: e.assunto,
        priorityScore,
      };
    });

    const combinedPool = [...flashList, ...erroList];

    if (combinedPool.length === 0) {
      alert('Para gerar um Simulado Inteligente, adicione primeiro alguns flashcards ou registre erros no seu caderno!');
      return;
    }

    combinedPool.sort((a, b) => b.priorityScore - a.priorityScore);

    let questoesFinal: QuestaoGerada[] = [];
    if (combinedPool.length >= totalDesejado) {
      questoesFinal = combinedPool.slice(0, totalDesejado);
    } else {

      questoesFinal = [...combinedPool];
      while (questoesFinal.length < totalDesejado && combinedPool.length > 0) {
        const itemCopy = { ...combinedPool[Math.floor(Math.random() * combinedPool.length)] };

        itemCopy.id = `${itemCopy.id}_re_${Math.random().toString(36).substring(2, 6)}`;
        questoesFinal.push(itemCopy);
      }
    }

    const gabaritoInicial: SimuladoGabaritoItem[] = questoesFinal.map(q => ({
      id: q.id,
      tipo: q.tipo,
      disciplinaId: q.disciplinaId,
      pergunta: q.pergunta,
      respostaCorreta: q.respostaCorreta,
      respostaUsuario: '',
      acertou: false,
    }));

    setNivelAtivo(nivel);
    setGabaritoProva(gabaritoInicial);
    setCurrentIdx(0);
    setTempoMaximo(config.tempoSegundos);
    setTempoRestante(config.tempoSegundos);
    finalTimeRef.current = 0;
    setGabaritoRevelado(false);
    setSelectedUserAnswer('');
    setUltimoSimuladoResult(null);
    setEmProva(true);
  };

  const handleResponderQuestao = (gostou: boolean) => {

    const atualizado = [...gabaritoProva];
    atualizado[currentIdx].respostaUsuario = selectedUserAnswer;
    atualizado[currentIdx].acertou = gostou;
    setGabaritoProva(atualizado);

    if (currentIdx < gabaritoProva.length - 1) {
      setCurrentIdx(currentIdx + 1);

      setSelectedUserAnswer(gabaritoProva[currentIdx + 1].respostaUsuario || '');
      setGabaritoRevelado(false);
    } else {

      setGabaritoRevelado(true);
    }
  };

  const handleFinalizarProva = async (forcedByTimeout = false) => {
    if (timerRef.current) clearTimeout(timerRef.current);

    const finalGabarito = gabaritoProva.map((item, idx) => {
      if (idx === currentIdx && !item.respostaUsuario) {
        return {
          ...item,
          respostaUsuario: selectedUserAnswer || '[Não Respondida]',
          acertou: item.acertou,
        };
      }
      return {
        ...item,
        respostaUsuario: item.respostaUsuario || '[Não Respondida]',
      };
    });

    const acertosNum = finalGabarito.filter(v => v.acertou).length;
    const errosNum = finalGabarito.length - acertosNum;
    const score = Math.round((acertosNum / finalGabarito.length) * 100);

    const novoSimulado: Omit<Simulado, 'id' | 'dataRealizacao'> = {
      totalQuestoes: finalGabarito.length,
      acertos: acertosNum,
      erros: errosNum,
      tempoGasto: finalTimeRef.current,
      tempoMaximo,
      nivelSimulado: nivelAtivo,
      score,
      gabarito: finalGabarito,
    };

    try {
      const response = await fetch('/api/simulados', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(novoSimulado),
      });

      if (response.ok) {
        const saved: Simulado = await response.json();
        setUltimoSimuladoResult(saved);
        setEmProva(false);
        fetchData();
      } else {
        alert('Erro ao salvar simulado no servidor.');
      }
    } catch (err) {
      console.error('Erro de rede ao salvar simulado:', err);
      alert('Erro de rede: O simulado foi concluído localmente, mas não pôde ser persistido.');
    }
  };

  const formatTempo = (segundos: number) => {
    const m = Math.floor(segundos / 60);
    const s = segundos % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getDisNome = (id: string) => {
    return disciplinas.find(d => d.id === id)?.nome || 'Matéria Geral';
  };

  const totalSimuladosFeitos = simulados.length;
  const maximaPontuacaoObtida = totalSimuladosFeitos > 0 ? Math.max(...simulados.map(s => s.score)) : 0;
  const mediaGeralAcertos = totalSimuladosFeitos > 0
    ? Math.round(simulados.reduce((acc, curr) => acc + curr.score, 0) / totalSimuladosFeitos)
    : 0;

  const activeTopUnlockedLevel = getNivelMaxDeBloqueio();
  const metaMetaObtida = simulados.some(s => s.score >= 85);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#1E3A8A] tracking-tight">Simulados Inteligentes de Pressão</h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-2xl leading-relaxed">
            Treine sua velocidade de raciocínio, controle de ansiedade e gestão de tempo sob pressão real de temporizador.
            Suas maiores fragilidades na curva do esquecimento de Ebbinghaus e erros reincidentes são priorizados!
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <div className="bg-[#1E3A8A]/10 border border-[#1E3A8A]/20 px-3.5 py-1.5 rounded-md flex items-center space-x-2">
            <Award className="h-4.5 w-4.5 text-[#2563EB]" />
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider leading-none">Nível Atual Aberto</span>
              <span className="text-xs font-black text-[#1E3A8A] mt-0.5">Nível {activeTopUnlockedLevel}</span>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center p-20 space-y-3">
          <div className="relative flex items-center justify-center">
            <div className="animate-ping absolute inline-flex h-8 w-8 rounded-full bg-blue-400 opacity-25"></div>
            <Sparkles className="h-8 w-8 text-[#2563EB] animate-pulse" />
          </div>
          <span className="text-xs font-mono font-bold text-slate-500 uppercase tracking-widest">Sincronizando Baralhos e Provas...</span>
        </div>
      ) : emProva ? (

        <div className="bg-slate-900 text-white rounded-xl shadow-2xl border border-slate-800 overflow-hidden max-w-4xl mx-auto animate-fade-in">
          <div className="bg-[#1E3A8A] px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-800">
            <div className="flex items-center space-x-3">
              <span className="p-1 px-2.5 bg-yellow-405/20 text-yellow-350 border border-yellow-500/20 rounded font-bold font-mono text-xs uppercase">
                EM EXECUÇÃO
              </span>
              <h3 className="font-display font-black text-sm uppercase tracking-wider text-slate-100">
                {getDetalhesNivel(nivelAtivo).nome}
              </h3>
            </div>

            <div className={`px-4 py-2 rounded-lg flex items-center space-x-2 border transition duration-350 ${
              tempoRestante < (tempoMaximo * 0.2)
                ? 'bg-rose-950/40 text-rose-450 border-rose-500 animate-pulse'
                : 'bg-black/20 text-emerald-400 border-slate-700'
            }`}>
              <Timer className={`h-4.5 w-4.5 ${tempoRestante < (tempoMaximo * 0.2) ? 'text-rose-500' : 'text-emerald-450'}`} />
              <div className="flex flex-col items-end">
                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest leading-none">Tempo de Prova</span>
                <span className="font-mono text-base font-black mt-0.5">{formatTempo(tempoRestante)}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-950 px-5 py-2.5 flex items-center justify-between border-b border-slate-800 text-[10px] text-slate-400">
            <span>Questão <strong>{currentIdx + 1}</strong> de <strong>{gabaritoProva.length}</strong></span>

            <div className="flex-1 mx-4 h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-300"
                style={{ width: `${((currentIdx + 1) / gabaritoProva.length) * 100}%` }}
              ></div>
            </div>

            <span className="font-mono">{Math.round(((currentIdx + 1) / gabaritoProva.length) * 100)}% concluído</span>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-black text-blue-450 bg-blue-950 border border-blue-800 px-2.5 py-0.5 rounded uppercase tracking-wider font-mono">
                📚 {getDisNome(gabaritoProva[currentIdx].disciplinaId)}
              </span>
              <span className="text-[10px] font-black text-teal-450 bg-teal-950 border border-teal-800 px-2.5 py-0.5 rounded uppercase tracking-wider font-mono">
                🏷️ Assunto: {gabaritoProva[currentIdx].assunto}
              </span>
              <span className="text-[10px] font-bold text-slate-400 bg-slate-800 px-2.5 py-0.5 rounded font-mono">
                Origem: {gabaritoProva[currentIdx].tipo === 'erro' ? 'Caderno de Erros ⚠️' : 'Filtro Curva Memorização 🧠'}
              </span>
            </div>

            <div className="bg-slate-950/60 p-5 rounded-lg border border-slate-800 space-y-3">
              <h4 className="text-[10px] font-bold uppercase tracking-wider font-mono text-slate-500">ENUNCIADO DA QUESTÃO</h4>
              <p className="text-slate-200 text-sm md:text-base font-sans font-bold leading-relaxed">
                {gabaritoProva[currentIdx].pergunta}
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                Sua resposta teórica (mental ou escrita para autocorreção):
              </label>
              <textarea
                value={selectedUserAnswer}
                onChange={(e) => setSelectedUserAnswer(e.target.value)}
                disabled={gabaritoRevelado}
                className="w-full text-xs font-sans border border-slate-850 bg-slate-950 text-slate-200 p-3.5 rounded-lg h-24 focus:outline-none focus:border-[#3B82F6] disabled:text-slate-500 resize-none transition"
                placeholder="Escreva aqui seu raciocínio, palavras-chave ou rascunho de resposta para confrontar com o gabarito oficial..."
              />
            </div>

            <AnimatePresence mode="wait">
              {!gabaritoRevelado ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex justify-center"
                >
                  <button
                    onClick={() => setGabaritoRevelado(true)}
                    className="bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs px-6 py-3 rounded-md shadow-lg flex items-center space-x-2 transition uppercase tracking-wider cursor-pointer font-sans"
                  >
                    <FileText className="h-4 w-4" />
                    <span>Revelar Gabarito e Corrigir</span>
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="bg-slate-950 border border-slate-800 rounded-lg p-5 space-y-4"
                >
                  <div className="border-b border-slate-850 pb-2.5">
                    <h5 className="text-[10px] font-bold uppercase tracking-wider font-mono text-emerald-450 mb-1">
                      GABARITO E CORREÇÃO ESPERADA
                    </h5>
                    <p className="text-slate-200 font-sans text-xs sm:text-sm font-semibold leading-relaxed">
                      {gabaritoProva[currentIdx].respostaCorreta}
                    </p>
                  </div>

                  <div className="bg-[#1E3A8A]/10 border border-[#1E3A8A]/20 p-3.5 rounded-md flex flex-col md:flex-row items-center md:justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <p className="font-bold text-slate-300">Confronte seus argumentos com o gabarito:</p>
                      <p className="text-[10px] text-slate-400">Ao marcar Errado o item voltará mais cedo no seu ciclo de revisões.</p>
                    </div>

                    <div className="flex space-x-2 shrink-0">
                      <button
                        onClick={() => handleResponderQuestao(false)}
                        className="bg-rose-950/50 hover:bg-rose-900/60 border border-rose-800 text-rose-350 font-bold px-4 py-2 rounded text-[11px] tracking-wide flex items-center space-x-1.5 transition uppercase"
                      >
                        <XCircle className="h-4 w-4" />
                        <span>Errei a Questão</span>
                      </button>

                      <button
                        onClick={() => handleResponderQuestao(true)}
                        className="bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-850 text-emerald-350 font-bold px-4 py-2 rounded text-[11px] tracking-wide flex items-center space-x-1.5 transition uppercase"
                      >
                        <CheckCircle className="h-4 w-4" />
                        <span>Acertei!</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="bg-slate-950 px-5 py-4 border-t border-slate-800 flex items-center justify-between">
            <button
              onClick={() => {
                if (currentIdx > 0) {
                  setCurrentIdx(currentIdx - 1);
                  setSelectedUserAnswer(gabaritoProva[currentIdx - 1].respostaUsuario || '');
                  setGabaritoRevelado(false);
                }
              }}
              disabled={currentIdx === 0}
              className="text-slate-400 hover:text-white disabled:text-slate-700 disabled:cursor-not-allowed transition text-xs font-bold uppercase flex items-center space-x-1"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Anterior</span>
            </button>

            <button
              onClick={() => handleFinalizarProva(false)}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] px-3.5 py-2 rounded uppercase tracking-wider transition"
            >
              Entregar Prova (Finalizar)
            </button>
          </div>
        </div>
      ) : ultimoSimuladoResult ? (

        <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-xl shadow-xl p-6 md:p-8 text-center space-y-6">
            <div className="mx-auto w-16 h-16 bg-[#1E3A8A]/10 rounded-full flex items-center justify-center mb-2">
              <CheckCircle className="h-8 w-8 text-[#1E3A8A] animate-pulse" />
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-450 uppercase tracking-widest font-mono">Simulado Concluído com Sucesso</span>
              <h3 className="text-2xl font-display font-black text-[#1E3A8A] uppercase tracking-wide mt-1">
                Relatório de Rendimento
              </h3>
              <p className="text-xs text-slate-400 font-mono mt-1">Data da Prova: {ultimoSimuladoResult.dataRealizacao}</p>
            </div>

            <div className="flex flex-col items-center justify-center p-4">
              <div className="relative flex items-center justify-center h-32 w-32 rounded-full border-8 border-slate-100">
                <div className={`absolute inset-0 rounded-full border-8 border-transparent transition-all duration-1000 ${
                  ultimoSimuladoResult.score >= 85 ? 'border-t-emerald-500 border-r-emerald-500 border-b-emerald-500' : 'border-t-blue-500 border-r-blue-500'
                }`}></div>
                <div className="text-center">
                  <span className="text-3xl font-black font-mono text-[#1E3A8A]">{ultimoSimuladoResult.score}%</span>
                  <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">Pontuação</p>
                </div>
              </div>

              <div className="mt-4 max-w-md mx-auto">
                {ultimoSimuladoResult.score >= 85 ? (
                  <div className="bg-emerald-50 text-emerald-850 p-3 rounded-lg border border-emerald-200 text-xs font-semibold">
                    🎉 Excelente! Meta Alcançada (&ge;85%). O próximo nível de simulado foi liberado com sucesso!
                  </div>
                ) : (
                  <div className="bg-amber-50 text-amber-850 p-3 rounded-lg border border-amber-200 text-xs text-center">
                    🔒 Quase lá! Meta de 85% para passar de nível não alcançada. Reforce seus flashcards e erros e tente novamente!
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-b border-slate-100 py-4 max-w-md mx-auto text-center font-mono">
              <div>
                <dt className="text-slate-400 text-[9px] font-bold uppercase">Questões</dt>
                <dd className="text-slate-800 text-base font-bold mt-1">{ultimoSimuladoResult.totalQuestoes}</dd>
              </div>
              <div className="border-l border-r border-slate-100">
                <dt className="text-emerald-500 text-[9px] font-bold uppercase">Acertos</dt>
                <dd className="text-emerald-600 text-base font-bold mt-1">{ultimoSimuladoResult.acertos}</dd>
              </div>
              <div>
                <dt className="text-rose-500 text-[9px] font-bold uppercase">Tempo Usado</dt>
                <dd className="text-rose-600 text-base font-bold mt-1">{formatTempo(ultimoSimuladoResult.tempoGasto)}</dd>
              </div>
            </div>

            <div className="flex justify-center space-x-3 pt-2">
              <button
                onClick={() => setUltimoSimuladoResult(null)}
                className="bg-slate-100 hover:bg-slate-200 font-bold text-xs px-5 py-3 rounded-md transition uppercase tracking-wider text-slate-700 border border-slate-200 cursor-pointer"
              >
                Voltar à Tela de Simulados
              </button>

              <button
                onClick={() => handleIniciarProva(ultimoSimuladoResult.nivelSimulado)}
                className="bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs px-5 py-3 rounded-md shadow-md transition uppercase tracking-wider flex items-center space-x-1.5 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Refazer Nível {ultimoSimuladoResult.nivelSimulado}</span>
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl shadow p-5 space-y-4">
            <h4 className="text-xs font-bold text-[#1E3A8A] uppercase tracking-wider pb-2 border-b border-slate-100">
              🔍 Revisão Detalhada das Questões
            </h4>

            <div className="space-y-3.5 divide-y divide-slate-100 max-h-96 overflow-y-auto pr-1">
              {ultimoSimuladoResult.gabarito.map((item, idx) => (
                <div key={idx} className="pt-3 first:pt-0 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col space-y-1">
                      <span className="text-[8px] font-black w-max px-1.5 py-0.5 rounded uppercase tracking-wider font-mono bg-slate-100 text-slate-600">
                        Questão {idx + 1} • {item.tipo === 'erro' ? 'Erro cadastrado' : 'Flashcard'}
                      </span>
                      <p className="text-xs font-bold text-slate-800 leading-relaxed pt-0.5">
                        {item.pergunta}
                      </p>
                    </div>

                    <div className="shrink-0 pt-0.5">
                      {item.acertou ? (
                        <span className="inline-flex items-center space-x-1 text-emerald-700 bg-emerald-50 border border-emerald-250 text-[9px] font-bold px-2 py-0.5 rounded">
                          <CheckCircle className="h-3 w-3" />
                          <span>Acertou</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 text-rose-700 bg-rose-50 border border-rose-250 text-[9px] font-bold px-2 py-0.5 rounded">
                          <XCircle className="h-3 w-3" />
                          <span>Errou</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] bg-slate-50 p-2.5 rounded border border-slate-150">
                    <div>
                      <span className="font-bold text-slate-500 uppercase tracking-wider text-[8px] font-mono block">Sua Resposta:</span>
                      <p className="text-slate-700 italic mt-0.5 truncate max-w-full">
                        {item.respostaUsuario || '[Sem Resposta]'}
                      </p>
                    </div>
                    <div>
                      <span className="font-bold text-[#1E3A8A] uppercase tracking-wider text-[8px] font-mono block">Gabarito Esperado:</span>
                      <p className="text-slate-700 mt-0.5">
                        {item.respostaCorreta}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (

        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-[#1E3A8A] to-blue-900 text-white rounded-lg p-4 shadow-sm border border-blue-900 flex justify-between items-center">
              <div className="space-y-1">
                <span className="block text-[9px] font-black text-blue-200 uppercase tracking-widest font-mono">Provas Concluídas</span>
                <span className="text-2xl font-black font-mono">{totalSimuladosFeitos}</span>
              </div>
              <div className="bg-white/10 p-2.5 rounded-lg">
                <History className="h-5 w-5 text-blue-100" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-indigo-800 to-indigo-950 text-white rounded-lg p-4 shadow-sm border border-indigo-900 flex justify-between items-center">
              <div className="space-y-1">
                <span className="block text-[9px] font-black text-indigo-200 uppercase tracking-widest font-mono">Média Geral Acertos</span>
                <span className="text-2xl font-black font-mono">{mediaGeralAcertos}%</span>
              </div>
              <div className="bg-white/10 p-2.5 rounded-lg">
                <TrendingUp className="h-5 w-5 text-indigo-150" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#10B981] to-emerald-900 text-white rounded-lg p-4 shadow-sm border border-emerald-950 flex justify-between items-center">
              <div className="space-y-1">
                <span className="block text-[9px] font-black text-emerald-200 uppercase tracking-widest font-mono">Máxima Pontuação</span>
                <span className="text-2xl font-black font-mono">{maximaPontuacaoObtida}%</span>
              </div>
              <div className="bg-white/10 p-2.5 rounded-lg">
                <Award className="h-5 w-5 text-emerald-200" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center space-x-2 pb-2 border-b border-slate-200">
                <Play className="h-4.5 w-4.5 text-[#1E3A8A]" />
                <h3 className="text-sm font-bold text-[#1E3A8A] uppercase tracking-wider">
                  Níveis de Prova e Progressão
                </h3>
              </div>

              <div className="space-y-4">
                {[1, 2, 3, 4].map((level) => {
                  const unlocked = level <= activeTopUnlockedLevel;
                  const config = getDetalhesNivel(level);
                  const isCurrentSuggested = level === activeTopUnlockedLevel;

                  return (
                    <div
                      key={level}
                      className={`relative bg-gradient-to-r border rounded-xl p-5 shadow-sm transition flex flex-col md:flex-row md:items-center md:justify-between gap-4 overflow-hidden ${
                        unlocked
                          ? `${config.corBg} hover:border-[#1E3A8A]/50`
                          : 'from-slate-50 to-slate-100/50 border-slate-200 opacity-60'
                      }`}
                    >
                      {unlocked && isCurrentSuggested && (
                        <div className="absolute right-0 top-0 bg-yellow-400 text-[#1E3A8A] font-black font-mono text-[8px] uppercase tracking-widest px-3 py-1 rounded-bl shadow-sm">
                          RECOMENDADO ⭐
                        </div>
                      )}

                      <div className="space-y-2 max-w-xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-[9px] font-black px-2 py-0.5 rounded font-mono ${config.corBadge}`}>
                            {config.nome}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500 bg-slate-200/60 px-1.5 py-0.2 rounded font-bold">
                            {config.questoes} Questões • {config.tempoMinutos}m
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-slate-800 uppercase tracking-tight">
                          {config.nome.split(': ')[1]}
                        </h4>

                        <p className="text-xs text-slate-500 leading-relaxed font-sans mt-0.5">
                          {config.desc}
                        </p>
                      </div>

                      <div className="shrink-0 flex items-center">
                        {unlocked ? (
                          <button
                            onClick={() => handleIniciarProva(level)}
                            className="w-full md:w-auto bg-[#1E3A8A] hover:bg-blue-800 text-white font-bold text-[10px] sm:text-xs px-5 py-2.5 rounded-md shadow-md hover:shadow-lg transition flex items-center justify-center space-x-1.5 uppercase tracking-wider cursor-pointer font-sans"
                          >
                            <Play className="h-3.5 w-3.5" />
                            <span>Iniciar Simulado</span>
                          </button>
                        ) : (
                          <div className="w-full md:w-auto text-center px-4 py-2 text-slate-400 font-bold text-[10px] uppercase font-mono tracking-wider border border-dashed border-slate-300 bg-slate-100 rounded-md">
                            Bloqueado (Pontue &ge;85% no nível anterior)
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <Award className="h-4.5 w-4.5 text-yellow-500" />
                  <h3 className="text-xs font-bold text-[#1E3A8A] uppercase tracking-wide">
                    Quadro de Conquistas
                  </h3>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-3 rounded-md space-y-1.5 text-xs">
                <p className="font-bold text-slate-700 leading-none">Status de Memorização</p>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Suas provas priorizam flashcards que estão perto de vencer ou no começo da curva do esquecimento (Revisão de 24h a 7 dias).
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[10px] text-slate-600">
                  <div className="bg-slate-200/50 p-1 rounded text-center">
                    <span className="block font-black text-[#1E3A8A]">{flashcards.length}</span>
                    <span>Flashcards</span>
                  </div>
                  <div className="bg-slate-200/50 p-1 rounded text-center">
                    <span className="block font-black text-rose-600">{erros.length}</span>
                    <span>Erros Fixados</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-1.5 text-[#1E3A8A] border-b border-slate-200 pb-1">
                  <History className="h-3.5 w-3.5 text-slate-450" />
                  <span className="text-[10.5px] font-bold uppercase tracking-wider font-sans">Seu Histórico Recente</span>
                </div>

                {simulados.length === 0 ? (
                  <div className="text-center py-6 text-slate-400 text-xs flex flex-col items-center justify-center space-y-1.5">
                    <AlertTriangle className="h-5 w-5 text-slate-350" />
                    <span>Nenhum simulado concluído ainda nesta conta.</span>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                    {[...simulados].reverse().slice(0, 5).map((sim, i) => (
                      <div
                        key={sim.id || i}
                        className="bg-slate-50 hover:bg-slate-100 border border-slate-205 p-3 rounded-md flex justify-between items-center text-xs transition"
                      >
                        <div className="space-y-1">
                          <p className="font-bold text-slate-800 leading-tight">
                            Nível {sim.nivelSimulado} ({sim.totalQuestoes} Qs)
                          </p>
                          <div className="flex items-center space-x-2 text-[10px] text-slate-400 font-mono">
                            <span className="flex items-center space-x-0.5">
                              <Calendar className="h-3 w-3" />
                              <span>{sim.dataRealizacao}</span>
                            </span>
                            <span className="flex items-center space-x-0.5">
                              <Clock className="h-3 w-3" />
                              <span>{formatTempo(sim.tempoGasto)}</span>
                            </span>
                          </div>
                        </div>

                        <div className="text-right flex flex-col items-end">
                          <span className={`text-[11px] font-mono font-black ${sim.score >= 85 ? 'text-emerald-600' : 'text-[#1E3A8A]'}`}>
                            {sim.score}% acertos
                          </span>
                          <span className={`text-[8px] font-bold uppercase px-1 rounded mt-0.5 font-mono ${
                            sim.score >= 85 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                          }`}>
                            {sim.score >= 85 ? 'Aprovado' : 'Estudar +'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

