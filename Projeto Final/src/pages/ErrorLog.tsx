
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertTriangle,
  Plus,
  Trash2,
  Filter,
  CheckCircle2,
  FolderOpen,
  Sparkles,
  RotateCw,
  HelpCircle,
  Check,
  X,
  Layers,
} from 'lucide-react';
import { Disciplina, CadernoErro } from '../types';
import {
  loadSpacedStates,
  saveSpacedStates,
  processReview,
  calculateRetention,
  getLevelName,
  getLevelColor,
  getIntervalDays,
  SpacedItemState,
} from '../utils/forgettingCurve';

export default function ErrorLog() {
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [erros, setErros] = useState<CadernoErro[]>([]);
  const [loading, setLoading] = useState(true);

  const [disciplinaId, setDisciplinaId] = useState('');
  const [assunto, setAssunto] = useState('');
  const [erroText, setErroText] = useState('');
  const [correcaoText, setCorrecaoText] = useState('');

  const [filterDisId, setFilterDisId] = useState('all');

  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const [spacedStates, setSpacedStates] = useState<Record<string, SpacedItemState>>({});
  const [isSpacedMode, setIsSpacedMode] = useState(false);
  const [reviewQueue, setReviewQueue] = useState<CadernoErro[]>([]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [resDis, resErr] = await Promise.all([
        fetch('/api/disciplinas'),
        fetch('/api/caderno_erros'),
      ]);

      if (resDis.ok && resErr.ok) {
        const dJson = await resDis.json();
        const eJson = await resErr.json();
        setDisciplinas(dJson);
        setErros(eJson);

        if (dJson.length > 0 && !disciplinaId) {
          setDisciplinaId(dJson[0].id);
        }
      }
    } catch (e) {
      console.error('Error fetching error log data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disciplinaId || !assunto.trim() || !erroText.trim() || !correcaoText.trim()) return;

    try {
      const response = await fetch('/api/caderno_erros', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          disciplinaId,
          assunto: assunto.trim(),
          erro: erroText.trim(),
          correcao: correcaoText.trim(),
        }),
      });

      if (response.ok) {
        setAssunto('');
        setErroText('');
        setCorrecaoText('');
        fetchData();
      }
    } catch (e) {
      console.error('Error recording error log:', e);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/caderno_erros/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        fetchData();
      }
    } catch (e) {
      console.error('Error deleting error log entry:', e);
    }
  };

  useEffect(() => {
    setSpacedStates(loadSpacedStates('aprova_erros_spaced'));
  }, [erros]);

  const errosDue = erros.filter(e => {
    const state = spacedStates[e.id];
    if (!state) return true;
    const today = new Date().toISOString().split('T')[0];
    return state.nextReview <= today;
  });

  const handleStartReview = () => {
    if (erros.length === 0) return;
    setIsSpacedMode(false);
    setReviewQueue(erros);
    setReviewIndex(0);
    setIsFlipped(false);
    setIsReviewOpen(true);
  };

  const handleStartSpacedReview = (forceAll = false) => {
    if (erros.length === 0) return;
    setIsSpacedMode(true);

    const queue = !forceAll && errosDue.length > 0 ? errosDue : erros;
    setReviewQueue(queue);
    setReviewIndex(0);
    setIsFlipped(false);
    setIsReviewOpen(true);
  };

  const handleSpacedAnswer = (feedback: 'forgot' | 'hard' | 'easy') => {
    const currentError = reviewQueue[reviewIndex];
    if (!currentError) return;

    const currentState = spacedStates[currentError.id] || {
      id: currentError.id,
      level: 0,
      lastReviewed: new Date().toISOString().split('T')[0],
      nextReview: new Date().toISOString().split('T')[0]
    };

    const newState = processReview(currentError.id, currentState.level, feedback);

    const updatedStates = { ...spacedStates, [currentError.id]: newState };
    setSpacedStates(updatedStates);
    saveSpacedStates('aprova_erros_spaced', updatedStates);

    setIsFlipped(false);
    setTimeout(() => {
      if (reviewIndex + 1 < reviewQueue.length) {
        setReviewIndex(prev => prev + 1);
      } else {
        setIsReviewOpen(false);
      }
    }, 150);
  };

  const getDisName = (id: string) => {
    return disciplinas.find(d => d.id === id)?.nome || 'Disciplina Excluída';
  };

  const filteredErros = filterDisId === 'all'
    ? erros
    : erros.filter(e => e.disciplinaId === filterDisId);

  const totalErrosCount = erros.length;
  const averageErrorRetention = totalErrosCount > 0
    ? Math.round(erros.reduce((acc, curr) => {
        const state = spacedStates[curr.id];
        return acc + (state ? calculateRetention(state.level, state.lastReviewed) : 100);
      }, 0) / totalErrosCount)
    : 100;

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#1E3A8A] tracking-tight">Caderno de Erros</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            "Errar ativamente e registrar a correção correta é o pilar mais ágil para fixação de matérias complexas de acordo com a curva do esquecimento."
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {erros.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mr-2">
              <button
                onClick={handleStartReview}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-350 font-bold text-xs px-3.5 py-1.5 rounded-md shadow-sm flex items-center space-x-1.5 transition duration-150 cursor-pointer uppercase tracking-wider font-sans"
                title="Revisar todos os erros cadastrados na sequência do histórico"
              >
                <Layers className="h-3.5 w-3.5 text-slate-500" />
                <span>Revisar Tudo ({erros.length})</span>
              </button>

              <button
                onClick={() => handleStartSpacedReview(false)}
                className="bg-[#10B981] hover:bg-[#0D9488] text-white font-bold text-xs px-3.5 py-1.5 rounded-md shadow-sm flex items-center space-x-1.5 transition duration-150 cursor-pointer uppercase tracking-wider font-sans"
                title="Estudar os erros pendentes com base na periodicidade da curva do esquecimento"
              >
                <Sparkles className="h-3.5 w-3.5 text-yellow-300 animate-pulse" />
                <span>Estudo Espaçado {errosDue.length > 0 ? `(${errosDue.length} pendentes)` : '(Em dia! 🧠)'}</span>
              </button>
            </div>
          )}

          <div className="flex items-center space-x-1.5 bg-slate-50 border border-slate-200 px-2 py-1 rounded">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Filtro:</span>
            <select
              value={filterDisId}
              onChange={(e) => setFilterDisId(e.target.value)}
              className="text-xs bg-transparent focus:outline-none text-slate-705 font-bold cursor-pointer"
            >
              <option value="all">Todas as Disciplinas</option>
              {disciplinas.map(dis => (
                <option key={dis.id} value={dis.id}>{dis.nome}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {erros.length > 0 && (
        <div className="bg-gradient-to-r from-rose-950 via-[#1E3A8A] to-[#3B82F6] text-white p-4 rounded-lg shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="space-y-0.5">
            <h3 className="text-xs font-bold tracking-wider uppercase opacity-85">Retenção de Correções</h3>
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl font-bold font-mono">{averageErrorRetention}%</span>
              <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded font-bold uppercase">Meta Concurso: &gt;90%</span>
            </div>
            <p className="text-[10px] text-blue-100 font-sans">Força mental na fundamentação correta das suas falhas.</p>
          </div>

          <div className="space-y-0.5 border-t md:border-t-0 md:border-l border-white/10 md:pl-4">
            <h3 className="text-xs font-bold tracking-wider uppercase opacity-85">Revisões Agendadas</h3>
            <p className="text-xs font-bold text-white leading-tight">
              {errosDue.length} erros agendados para fixação hoje.
            </p>
            <p className="text-[10px] text-blue-100 font-sans">
              Revisar erros de modo intervalado reverte pensamentos errôneos recorrentes.
            </p>
          </div>

          <div className="flex md:justify-end">
            <button
              onClick={() => handleStartSpacedReview(false)}
              className="w-full md:w-auto bg-amber-400 hover:bg-amber-500 text-[#1E3A8A] font-bold text-xs px-5 py-2.5 rounded-md shadow-md transition flex items-center justify-center space-x-1.5 uppercase tracking-wider cursor-pointer font-sans"
            >
              <Sparkles className="h-4 w-4 animate-bounce" />
              <span>Fixar Erros Pendentes</span>
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm h-fit space-y-3">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-4.5 w-4.5 text-[#3B82F6]" />
            <h3 className="text-sm font-bold text-[#1E3A8A] uppercase tracking-wide">Registrar Falha</h3>
          </div>

          {disciplinas.length > 0 ? (
            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Matéria / Disciplina
                </label>
                <select
                  value={disciplinaId}
                  onChange={(e) => setAdjustmentSelector(e.target.value)}
                  className="w-full text-xs border border-slate-200 px-2.5 py-2 rounded-md bg-slate-50 focus:outline-none text-slate-700 font-bold"
                >
                  {disciplinas.map(d => (
                    <option key={d.id} value={d.id}>{d.nome}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Assunto Específico
                </label>
                <input
                  type="text"
                  value={assunto}
                  onChange={(e) => setAssunto(e.target.value)}
                  placeholder="Ex: Concordância Nominal, Redes..."
                  className="w-full text-xs border border-slate-200 px-3 py-2 rounded-md bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/15"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Qual foi o erro cometido?
                </label>
                <textarea
                  value={erroText}
                  onChange={(e) => setErroText(e.target.value)}
                  placeholder="Descreva o equívoco ou pegadinha em que caiu..."
                  rows={2}
                  className="w-full text-xs border border-slate-200 px-3 py-2 rounded-md bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/15"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Correção Correta (Fundamentação)
                </label>
                <textarea
                  value={correcaoText}
                  onChange={(e) => setCorrecaoText(e.target.value)}
                  placeholder="A solução correta detalhada para nunca mais esquecer..."
                  rows={3}
                  className="w-full text-xs border border-slate-200 px-3 py-2 rounded-md bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/15"
                />
              </div>

              <button
                type="submit"
                disabled={!assunto.trim() || !erroText.trim() || !correcaoText.trim()}
                className="w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white font-bold text-xs py-2 px-3 rounded-md shadow-sm disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none transition duration-150 flex items-center justify-center space-x-1.5 cursor-pointer uppercase tracking-wider"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Salvar Registro</span>
              </button>
            </form>
          ) : (
            <p className="text-xs text-slate-400 py-4 leading-relaxed font-sans font-normal">
              Você precisa primeiro registrar uma <strong className="font-bold text-[#1E3A8A]">Disciplina</strong> antes de poder criar registros de caderno de erros.
            </p>
          )}
        </div>

        <div className="xl:col-span-3 bg-white border border-slate-200 p-4 rounded-lg shadow-sm">
          <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-105">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="h-4.5 w-4.5 text-slate-400" />
              <h3 className="text-sm font-bold text-[#1E3A8A] uppercase tracking-wide font-display">Histórico de Erros Detalhados</h3>
            </div>
            <span className="text-[10px] bg-slate-100 text-slate-600 font-bold font-mono px-2 py-0.5 rounded border border-slate-200 uppercase tracking-wider">
              REGISTROS: {filteredErros.length}
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#1E3A8A]"></div>
            </div>
          ) : filteredErros.length > 0 ? (
            <div className="space-y-3">
              {filteredErros.map((e) => (
                <div
                  key={e.id}
                  className="p-3 border border-slate-205 rounded-lg bg-white hover:border-[#3B82F6] transition"
                >
                  <div className="flex items-start justify-between pb-2 border-b border-slate-100 mb-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[9px] font-bold text-rose-700 bg-rose-50 border border-rose-250 px-2 py-0.5 rounded uppercase font-mono tracking-wider">
                        {getDisName(e.disciplinaId)}
                      </span>
                      <span className="text-[11px] font-bold text-slate-800">
                        Assunto: {e.assunto}
                      </span>
                    </div>

                    <button
                      onClick={() => handleDelete(e.id)}
                      className="p-1 rounded text-slate-350 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      title="Excluir erro"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-2">
                    <div className="p-2.5 bg-rose-50/40 rounded border border-rose-200/50">
                      <h5 className="text-[9px] font-bold text-rose-750 uppercase tracking-wider font-mono">Meu Equívoco / Pegadinha</h5>
                      <p className="text-[11px] text-slate-600 leading-relaxed italic mt-0.5 font-sans">
                        "{e.erro}"
                      </p>
                    </div>

                    <div className="p-2.5 bg-emerald-50/40 rounded border border-emerald-200/50">
                      <h5 className="text-[9px] font-bold text-emerald-750 uppercase tracking-wider font-mono">Como é o Correto (Correção)</h5>
                      <p className="text-[11px] text-slate-700 leading-relaxed mt-0.5 font-sans">
                        {e.correcao}
                      </p>
                    </div>
                  </div>

                  {(() => {
                    const state = spacedStates[e.id];
                    const level = state?.level ?? 0;
                    const retention = state ? calculateRetention(state.level, state.lastReviewed) : 100;
                    const levName = getLevelName(level);
                    const levBgColor = getLevelColor(level);
                    return (
                      <div className="border-t border-slate-100 mt-2.5 pt-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center space-x-1.5">
                          <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded border uppercase font-mono tracking-wider ${levBgColor}`}>
                            {levName}
                          </span>
                          <span className={`text-[8px] font-bold border px-1.5 py-0.5 rounded uppercase font-mono ${retention < 50 ? 'bg-rose-50 text-rose-700 border-rose-200' : retention < 80 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
                            🧠 {retention}% Retido
                          </span>
                        </div>
                        <span className="text-[9.5px] text-slate-400 font-mono">
                          Próxima verificação: {state ? state.nextReview : 'Revisar agora!'}
                        </span>
                      </div>
                    );
                  })()}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-slate-400 space-y-2 py-12 bg-slate-50/50 rounded-lg border border-dashed border-slate-200">
              <FolderOpen className="h-8 w-8 text-slate-300 stroke-1" />
              <div className="text-center space-y-0.5">
                <p className="text-xs font-bold text-slate-755">Sem registros encontrados</p>
                <p className="text-[11px] text-slate-500">Registre as falhas cometidas em simulados para fortalecer seu aprendizado.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isReviewOpen && reviewQueue.length > 0 && (
          <div className="fixed inset-0 z-50 bg-[#1E3A8A]/95 overflow-y-auto p-4 md:p-6 flex flex-col items-center justify-between min-h-screen gap-4">
            <div className="w-full max-w-2xl flex items-center justify-between text-slate-300 font-mono pb-3 border-b border-white/10 shrink-0">
              <div className="flex items-center space-x-1.5">
                <span className="text-xs font-bold text-yellow-400 tracking-widest uppercase">
                  {isSpacedMode ? 'REAVALIAÇÃO CURVA DE ERROS' : 'REVISÃO GERAL DO CADERNO'}
                </span>
                <span className="text-[9px] bg-rose-500/25 text-rose-300 border border-rose-500/50 font-bold px-1.5 py-0.5 rounded">
                  EBBINGHAUS CORREÇÕES
                </span>
              </div>
              <span className="text-xs font-semibold">
                REGISTRO {reviewIndex + 1} DE {reviewQueue.length}
              </span>
              <button
                onClick={() => setIsReviewOpen(false)}
                className="text-[10px] bg-slate-900/60 border border-white/20 hover:bg-white hover:text-[#1E3A8A] px-3 py-1 rounded cursor-pointer transition font-bold uppercase tracking-wider"
              >
                SAIR
              </button>
            </div>

            <div className="w-full max-w-lg my-auto perspective-1000">
              <motion.div
                onClick={() => setIsFlipped(!isFlipped)}
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.4 }}
                className="w-full relative h-60 sm:h-72 md:h-80 cursor-pointer preserve-3d"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div
                  className="absolute inset-0 w-full h-full bg-slate-900 rounded-lg border border-red-950/70 p-6 flex flex-col justify-between shadow-2xl overflow-y-auto"
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-bold tracking-widest text-[#3B82F6] bg-blue-950/45 border border-blue-900 px-2.5 py-0.5 rounded uppercase font-mono">
                      {getDisName(reviewQueue[reviewIndex].disciplinaId)}
                    </span>
                    <span className="text-[9px] font-bold tracking-widest text-slate-400 font-mono">
                      Tópico: {reviewQueue[reviewIndex].assunto}
                    </span>
                  </div>

                  <div className="my-auto space-y-2">
                    <p className="text-[10px] font-bold text-rose-500 uppercase tracking-widest text-center font-mono">O Meu Equívoco cometido:</p>
                    <h3 className="text-sm font-sans font-medium text-slate-200 text-center italic leading-relaxed">
                      "{reviewQueue[reviewIndex].erro}"
                    </h3>
                  </div>

                  <div className="flex items-center justify-center text-[10px] text-slate-400 space-x-1 uppercase font-mono animate-bounce mt-4">
                    <RotateCw className="h-3 w-3 text-emerald-450" />
                    <span>Revelar Fundamentação / Correção</span>
                  </div>
                </div>

                <div
                  className="absolute inset-0 w-full h-full bg-slate-900 rounded-lg border border-emerald-950 p-6 flex flex-col justify-between shadow-2xl overflow-y-auto"
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-bold tracking-widest text-emerald-400 bg-emerald-950/45 border border-emerald-900 px-2.5 py-0.5 rounded uppercase font-mono">
                      REGRA CORRETA / GABARITO
                    </span>
                    <Check className="h-4.5 w-4.5 text-emerald-500" />
                  </div>

                  <div className="my-auto px-2 space-y-1.5">
                    <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest text-center font-mono">A Solução Correta:</p>
                    <p className="text-xs text-white text-center leading-relaxed font-sans">
                      {reviewQueue[reviewIndex].correcao}
                    </p>
                  </div>

                  <div className="text-center text-[9px] text-slate-500 uppercase tracking-widest font-mono">
                    Toque para rotacionar à pergunta
                  </div>
                </div>
              </motion.div>
            </div>

            <div className="w-full max-w-lg flex flex-col space-y-3">
              {isFlipped ? (
                <div className="space-y-2">
                  <div className="text-center text-[10px] font-bold text-slate-300 uppercase tracking-wide">
                    Você conseguiu fixar e assimilar a correção correta?
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => handleSpacedAnswer('forgot')}
                      className="bg-rose-700 hover:bg-rose-800 text-white font-bold text-[10px] py-3 rounded-md shadow flex flex-col items-center justify-center space-y-0.5 cursor-pointer transition uppercase"
                      title="Reinicia o ciclo de revisão deste erro para amanhã"
                    >
                      <X className="h-4.5 w-4.5 stroke-[2.5]" />
                      <span>Errei de Novo</span>
                    </button>
                    <button
                      onClick={() => handleSpacedAnswer('hard')}
                      className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] py-3 rounded-md shadow flex flex-col items-center justify-center space-y-0.5 cursor-pointer transition uppercase"
                      title="Lembrei, mas exige cuidados adicionais de fixação"
                    >
                      <HelpCircle className="h-4.5 w-4.5 stroke-[2.5]" />
                      <span>Foi Difícil</span>
                    </button>
                    <button
                      onClick={() => handleSpacedAnswer('easy')}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] py-3 rounded-md shadow flex flex-col items-center justify-center space-y-0.5 cursor-pointer transition uppercase"
                      title="Regra dominada perfeitamente!"
                    >
                      <Check className="h-4.5 w-4.5 stroke-[2.5]" />
                      <span>Já Dominei</span>
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setIsFlipped(true)}
                  className="w-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs py-3.5 rounded-md transition flex items-center justify-center space-x-1.5 cursor-pointer uppercase tracking-wider"
                >
                  <RotateCw className="h-4 w-4 text-emerald-405" />
                  <span>REVELAR SOLUÇÃO CORRETA</span>
                </button>
              )}

              <div className="flex items-center justify-center space-x-1 py-1">
                {reviewQueue.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1 rounded-full transition-all duration-300 ${
                      i === reviewIndex ? 'w-5 bg-yellow-400' : 'w-1.5 bg-white/25'
                    }`}
                  ></div>
                ))}
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );

  function setAdjustmentSelector(val: string) {
    setDisciplinaId(val);
  }
}

