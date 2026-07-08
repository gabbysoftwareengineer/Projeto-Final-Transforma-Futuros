
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Layers,
  Plus,
  Trash2,
  FolderOpen,
  ArrowRight,
  RotateCw,
  HelpCircle,
  Check,
  X,
  Sparkles,
  Upload,
  Download,
  FileText,
  Filter,
  Tag,
} from 'lucide-react';
import { Disciplina, Flashcard } from '../types';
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

export default function Flashcards() {
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(true);

  const [disciplinaId, setDisciplinaId] = useState('');
  const [pergunta, setPergunta] = useState('');
  const [resposta, setResposta] = useState('');
  const [assunto, setAssunto] = useState('');

  const [filterDisciplinaId, setFilterDisciplinaId] = useState('ALL');
  const [filterAssunto, setFilterAssunto] = useState('ALL');

  const [isImportingOpen, setIsImportingOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [importFormat, setImportFormat] = useState<'csv' | 'json'>('csv');
  const [importDisciplinaId, setImportDisciplinaId] = useState('');
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const [spacedStates, setSpacedStates] = useState<Record<string, SpacedItemState>>({});
  const [isSpacedMode, setIsSpacedMode] = useState(false);
  const [reviewQueue, setReviewQueue] = useState<Flashcard[]>([]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [resDis, resFlash] = await Promise.all([
        fetch('/api/disciplinas'),
        fetch('/api/flashcards'),
      ]);

      if (resDis.ok && resFlash.ok) {
        const dJson = await resDis.json();
        const fJson = await resFlash.json();
        setDisciplinas(dJson);
        setFlashcards(fJson);

        if (dJson.length > 0) {
          if (!disciplinaId) setDisciplinaId(dJson[0].id);
          if (!importDisciplinaId) setImportDisciplinaId(dJson[0].id);
        }
      }
    } catch (e) {
      console.error('Error fetching flashcards:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    setSpacedStates(loadSpacedStates('aprova_flashcards_spaced'));
  }, [flashcards]);

  const filteredFlashcards = flashcards.filter(fc => {
    const matchDis = filterDisciplinaId === 'ALL' || fc.disciplinaId === filterDisciplinaId;
    const matchAssunto = filterAssunto === 'ALL' || (fc.assunto || '').trim().toLowerCase() === filterAssunto.toLowerCase();
    return matchDis && matchAssunto;
  });

  const availableAssuntos = Array.from(
    new Set(
      flashcards
        .filter(fc => filterDisciplinaId === 'ALL' || fc.disciplinaId === filterDisciplinaId)
        .map(fc => (fc.assunto || '').trim())
        .filter(a => a !== '')
    )
  ).sort();

  const cardsDue = filteredFlashcards.filter(fc => {
    const state = spacedStates[fc.id];
    if (!state) return true;
    const today = new Date().toISOString().split('T')[0];
    return state.nextReview <= today;
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disciplinaId || !pergunta.trim() || !resposta.trim()) return;

    try {
      const response = await fetch('/api/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          disciplinaId,
          pergunta: pergunta.trim(),
          resposta: resposta.trim(),
          assunto: assunto.trim(),
        }),
      });

      if (response.ok) {
        setPergunta('');
        setResposta('');
        setAssunto('');
        fetchData();
      }
    } catch (e) {
      console.error('Error creating flashcard:', e);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/flashcards/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        fetchData();
      }
    } catch (e) {
      console.error('Error deleting flashcard:', e);
    }
  };

  const handleStartReview = () => {
    if (filteredFlashcards.length === 0) return;
    setIsSpacedMode(false);
    setReviewQueue(filteredFlashcards);
    setReviewIndex(0);
    setIsFlipped(false);
    setIsReviewOpen(true);
  };

  const handleStartSpacedReview = (forceAll = false) => {
    if (filteredFlashcards.length === 0) return;
    setIsSpacedMode(true);

    const queue = !forceAll && cardsDue.length > 0 ? cardsDue : filteredFlashcards;
    setReviewQueue(queue);
    setReviewIndex(0);
    setIsFlipped(false);
    setIsReviewOpen(true);
  };

  const handleSpacedAnswer = (feedback: 'forgot' | 'hard' | 'easy') => {
    const currentCard = reviewQueue[reviewIndex];
    if (!currentCard) return;

    const currentState = spacedStates[currentCard.id] || {
      id: currentCard.id,
      level: 0,
      lastReviewed: new Date().toISOString().split('T')[0],
      nextReview: new Date().toISOString().split('T')[0]
    };

    const newState = processReview(currentCard.id, currentState.level, feedback);

    const updatedStates = { ...spacedStates, [currentCard.id]: newState };
    setSpacedStates(updatedStates);
    saveSpacedStates('aprova_flashcards_spaced', updatedStates);

    setIsFlipped(false);
    setTimeout(() => {
      if (reviewIndex + 1 < reviewQueue.length) {
        setReviewIndex(prev => prev + 1);
      } else {
        setIsReviewOpen(false);
      }
    }, 150);
  };

  const parseCSV = (text: string, targetDisId: string): Partial<Flashcard>[] => {
    const lines = text.split('\n');
    const cards: Partial<Flashcard>[] = [];
    for (const line of lines) {
      if (!line.trim()) continue;

      let parts = line.split(';');
      if (parts.length < 2) parts = line.split('\t');
      if (parts.length < 2) parts = line.split('|');
      if (parts.length < 2) parts = line.split(',');

      if (parts.length >= 2) {
        cards.push({
          disciplinaId: targetDisId,
          pergunta: parts[0]?.trim() || '',
          resposta: parts[1]?.trim() || '',
          assunto: parts[2]?.trim() || '',
        });
      }
    }
    return cards;
  };

  const parseJSON = (text: string, targetDisId: string): Partial<Flashcard>[] => {
    try {
      const parsed = JSON.parse(text);
      let list = Array.isArray(parsed) ? parsed : (parsed.flashcards ? parsed.flashcards : []);
      if (!Array.isArray(list)) {
        throw new Error('O formato JSON deve conter um array de flashcards.');
      }
      return list.map((item: any) => ({
        disciplinaId: item.disciplinaId || targetDisId,
        pergunta: item.pergunta || item.question || '',
        resposta: item.resposta || item.answer || '',
        assunto: item.assunto || item.topic || '',
      }));
    } catch (err: any) {
      throw new Error('Erro de parsing JSON: ' + err.message);
    }
  };

  const readFileContent = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setImportText(text);
      if (file.name.endsWith('.json')) {
        setImportFormat('json');
      } else {
        setImportFormat('csv');
      }
    };
    reader.readAsText(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      readFileContent(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      readFileContent(file);
    }
  };

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setImportError('');
    setImportSuccess('');

    if (!importText.trim()) {
      setImportError('Por favor, cole os dados ou carregue um arquivo para importar.');
      return;
    }

    const destDisId = importDisciplinaId || (disciplinas.length > 0 ? disciplinas[0].id : '');
    if (!destDisId) {
      setImportError('Cadastre uma matéria/disciplina antes para poder importar.');
      return;
    }

    let parsed: Partial<Flashcard>[] = [];
    try {
      if (importFormat === 'csv') {
        parsed = parseCSV(importText, destDisId);
      } else {
        parsed = parseJSON(importText, destDisId);
      }
    } catch (err: any) {
      setImportError(err.message);
      return;
    }

    const valid = parsed.filter(c => c.pergunta && c.resposta);
    if (valid.length === 0) {
      setImportError('Nenhum flashcard válido foi encontrado nos dados fornecidos (Frente e Verso são obrigatórios).');
      return;
    }

    try {
      const response = await fetch('/api/flashcards/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cards: valid }),
      });

      if (response.ok) {
        const data = await response.json();
        setImportSuccess(`Sucesso! ${data.length} flashcards importados com êxito.`);
        setImportText('');
        fetchData();
        setTimeout(() => {
          setIsImportingOpen(false);
          setImportSuccess('');
        }, 2200);
      } else {
        const errObj = await response.json();
        setImportError(errObj.error || 'Erro ao realizar a importação em lote.');
      }
    } catch (err) {
      setImportError('Erro ao comunicar-se com o servidor.');
    }
  };

  const getDisName = (id: string) => {
    return disciplinas.find(d => d.id === id)?.nome || 'Outras';
  };

  const totalCards = filteredFlashcards.length;
  const averageRetention = totalCards > 0
    ? Math.round(filteredFlashcards.reduce((acc, curr) => {
        const state = spacedStates[curr.id];
        return acc + (state ? calculateRetention(state.level, state.lastReviewed) : 100);
      }, 0) / totalCards)
    : 100;

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-200 animate-fade-in">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#1E3A8A] tracking-tight">Estudo por Flashcards</h2>
          <p className="text-xs text-slate-500 mt-0.5 font-normal leading-relaxed">
            Utilize cartões de memorização e estimule a recuperação ativa de conceitos de forma prática de acordo com a curva do esquecimento de Ebbinghaus.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {disciplinas.length > 0 && (
            <button
              onClick={() => setIsImportingOpen(!isImportingOpen)}
              className={`font-sans font-bold text-xs px-3.5 py-2 rounded-md shadow-sm flex items-center space-x-1.5 transition duration-150 cursor-pointer uppercase tracking-wider ${
                isImportingOpen
                  ? 'bg-amber-100 border border-amber-300 text-amber-800'
                  : 'bg-blue-50 hover:bg-blue-100 text-[#1E3A8A] border border-blue-200'
              }`}
              title="Importar baralhos de flashcards prontos ou em lote"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{isImportingOpen ? 'Fechar Importador' : 'Importar Baralho'}</span>
            </button>
          )}

          {filteredFlashcards.length > 0 && (
            <>
              <button
                onClick={handleStartReview}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-bold text-xs px-3.5 py-2 rounded-md shadow-sm flex items-center space-x-1.5 transition duration-150 cursor-pointer uppercase tracking-wider"
                title="Revisar os flashcards filtrados do seu deck atual em sequência padrão"
              >
                <Layers className="h-3.5 w-3.5 text-slate-500" />
                <span>Revisar Filtrados ({filteredFlashcards.length})</span>
              </button>

              <button
                onClick={() => handleStartSpacedReview(false)}
                className="bg-[#10B981] hover:bg-[#0D9488] text-white font-bold text-xs px-4 py-2 rounded-md shadow-sm flex items-center space-x-1.5 transition duration-150 cursor-pointer uppercase tracking-wider"
                title="Estudar focado na Curva do Esquecimento para os itens do filtro ativo"
              >
                <Sparkles className="h-3.5 w-3.5 text-yellow-300 animate-pulse" />
                <span>Estudo Espaçado ({cardsDue.length} pendentes)</span>
              </button>
            </>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isImportingOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 rounded-lg p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div className="flex items-center space-x-2">
                  <Upload className="h-4.5 w-4.5 text-[#3B82F6]" />
                  <h3 className="text-sm font-bold text-[#1E3A8A] uppercase tracking-wide">Importador de Baralhos em Lote</h3>
                </div>
                <div className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-mono font-bold">
                  JSON / CSV / TXT
                </div>
              </div>

              <form onSubmit={handleImportSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Matéria / Disciplina Destino
                    </label>
                    <select
                      value={importDisciplinaId}
                      onChange={(e) => setImportDisciplinaId(e.target.value)}
                      className="w-full text-xs border border-slate-200 px-2.5 py-2.5 rounded-md bg-white focus:outline-none text-slate-705 font-bold shadow-sm"
                    >
                      {disciplinas.map(d => (
                        <option key={d.id} value={d.id}>{d.nome}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Formato dos Dados
                    </label>
                    <div className="grid grid-cols-2 gap-1 bg-white border border-slate-200 p-0.5 rounded-md shadow-sm">
                      <button
                        type="button"
                        onClick={() => setImportFormat('csv')}
                        className={`py-1.5 text-center rounded text-xs font-bold uppercase transition ${
                          importFormat === 'csv' ? 'bg-[#3B82F6] text-white' : 'text-slate-500 hover:text-slate-700'
                        }`}
                      >
                        Formato Texto / CSV
                      </button>
                      <button
                        type="button"
                        onClick={() => setImportFormat('json')}
                        className={`py-1.5 text-center rounded text-xs font-bold uppercase transition ${
                          importFormat === 'json' ? 'bg-[#3B82F6] text-white' : 'text-slate-500 hover:text-slate-700'
                        }`}
                      >
                        Formato JSON
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Upload de Arquivo local
                    </label>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full text-center py-2.5 px-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-md text-xs text-[#3B82F6] font-bold flex items-center justify-center space-x-1.5 shadow-sm transition"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Selecionar Arquivo .csv, .txt, .json</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv,.txt,.json"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>
                </div>

                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-lg p-3 transition flex flex-col items-center justify-center space-y-1.5 text-center ${
                    dragOver
                      ? 'border-[#3B82F6] bg-blue-50/20'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Ou arraste seu arquivo aqui
                  </label>
                  <p className="text-[10px] text-slate-400 font-sans">
                    {importFormat === 'csv'
                      ? 'Aceita padrão: Pergunta ; Resposta ; Assunto (um por linha)'
                      : 'Aceita JSON: [{"pergunta":"...","resposta":"...","assunto":"..."}]'}
                  </p>

                  <textarea
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                    rows={4}
                    placeholder={
                      importFormat === 'csv'
                        ? "Cole suas linhas aqui ou arraste o arquivo. Exemplo:\nO que é ato administrativo?; Manifestação unilateral de vontade da Administração...; Atos Administrativos\nQuais são os elementos do ato?; Competência, Finalidade, Forma, Motivo e Objeto; Atos Administrativos"
                        : '[\n  {\n    "pergunta": "O que é ato administrativo?",\n    "resposta": "Manifestação unilateral de vontade da Administração...",\n    "assunto": "Atos Administrativos"\n  }\n]'
                    }
                    className="w-full text-xs font-mono border border-slate-200 p-2.5 rounded bg-slate-5 font-normal text-slate-700 mt-2 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                {importError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-3 rounded font-medium flex items-center space-x-2">
                    <X className="h-4 w-4 shrink-0" />
                    <span>{importError}</span>
                  </div>
                )}

                {importSuccess && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs p-3 rounded font-medium flex items-center space-x-2">
                    <Check className="h-4 w-4 shrink-0" />
                    <span>{importSuccess}</span>
                  </div>
                )}

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setImportText('');
                      setImportError('');
                      setImportSuccess('');
                    }}
                    className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-700 transition uppercase tracking-wider"
                  >
                    Limpar
                  </button>
                  <button
                    type="submit"
                    className="bg-[#3B82F6] hover:bg-[#2563EB] text-white font-bold text-xs px-5 py-2 rounded-md shadow-sm transition uppercase tracking-wider cursor-pointer font-sans"
                  >
                    Confirmar Importação
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {flashcards.length > 0 && (
        <div className="bg-gradient-to-r from-[#1E3A8A] to-[#3B82F6] text-white p-4 rounded-lg shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="space-y-1">
            <h3 className="text-xs font-bold tracking-wider uppercase opacity-85">Retenção de Memória</h3>
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl font-bold font-mono">{averageRetention}%</span>
              <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded font-bold uppercase">Meta Concurso: &gt;85%</span>
            </div>
            <p className="text-[10px] text-blue-100 font-sans">
              Calculado com base {filterDisciplinaId !== 'ALL' || filterAssunto !== 'ALL' ? 'no filtro atual' : 'no seu deck geral'} de fixação.
            </p>
          </div>

          <div className="space-y-1 border-t md:border-t-0 md:border-l border-white/10 md:pl-4">
            <h3 className="text-xs font-bold tracking-wider uppercase opacity-85">Revisões Agendadas</h3>
            <p className="text-xs font-bold text-white leading-tight">
              {cardsDue.length} cartões pendentes de revisão {filterDisciplinaId !== 'ALL' || filterAssunto !== 'ALL' ? 'neste filtro' : 'hoje'}.
            </p>
            <p className="text-[10px] text-blue-100 font-sans">
              O estudo espaçado impede o declínio natural do conhecimento absorvido.
            </p>
          </div>

          <div className="flex md:justify-end">
            <button
              onClick={() => handleStartSpacedReview(false)}
              disabled={filteredFlashcards.length === 0}
              className="w-full md:w-auto bg-amber-400 hover:bg-amber-500 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-[#1E3A8A] font-bold text-xs px-5 py-2.5 rounded-md shadow-md transition flex items-center justify-center space-x-1.5 uppercase tracking-wider cursor-pointer font-sans"
            >
              <Sparkles className="h-4 w-4" />
              <span>Estudo Espaçado Filtrado</span>
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm h-fit">
          <div className="flex items-center space-x-2 mb-3">
            <Plus className="h-4.5 w-4.5 text-[#3B82F6]" />
            <h3 className="text-sm font-bold text-[#1E3A8A] uppercase tracking-wide">Novo Flashcard</h3>
          </div>

          {disciplinas.length > 0 ? (
            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Matéria / Disciplina
                </label>
                <select
                  value={disciplinaId}
                  onChange={(e) => setDisciplinaId(e.target.value)}
                  className="w-full text-xs border border-slate-200 px-2.5 py-2 rounded-md bg-slate-50 focus:outline-none text-slate-700 font-bold"
                >
                  {disciplinas.map(d => (
                    <option key={d.id} value={d.id}>{d.nome}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Assunto / Tópico (Opcional)
                </label>
                <input
                  type="text"
                  value={assunto}
                  onChange={(e) => setAssunto(e.target.value)}
                  placeholder="Ex: Direito Constitucional, Atos Administrativos"
                  className="w-full text-xs border border-slate-200 px-3 py-2 rounded-md bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/10"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Pergunta (Frente)
                </label>
                <textarea
                  value={pergunta}
                  onChange={(e) => setPergunta(e.target.value)}
                  placeholder="Ex: O que é o princípio da impessoalidade?"
                  rows={2}
                  className="w-full text-xs border border-slate-200 px-3 py-2 rounded-md bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/10"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Resposta (Verso)
                </label>
                <textarea
                  value={resposta}
                  onChange={(e) => setResposta(e.target.value)}
                  placeholder="Ex: Exige que a Administração Pública trate todos os cidadãos sem discriminações ou privilégios..."
                  rows={3}
                  className="w-full text-xs border border-slate-200 px-3 py-2 rounded-md bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/10"
                />
              </div>

              <button
                type="submit"
                disabled={!pergunta.trim() || !resposta.trim()}
                className="w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white font-bold text-xs py-2 px-3 rounded-md shadow-sm disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none transition duration-150 flex items-center justify-center space-x-1.5 cursor-pointer uppercase tracking-wider"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Salvar Flashcard</span>
              </button>
            </form>
          ) : (
            <p className="text-xs text-slate-400 py-4 leading-relaxed font-sans font-normal">
              Você precisa primeiro registrar uma <strong className="font-bold text-[#1E3A8A]">Disciplina</strong> antes de poder criar flashcards vinculativos.
            </p>
          )}
        </div>

        <div className="lg:col-span-2 bg-white border border-slate-200 p-4 rounded-lg shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4 pb-2.5 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <Layers className="h-4.5 w-4.5 text-slate-400" />
              <h3 className="text-sm font-bold text-[#1E3A8A] uppercase tracking-wide">Meus Flashcards</h3>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] bg-slate-100 text-slate-600 font-bold font-mono px-2 py-0.5 rounded uppercase tracking-wider border border-slate-200">
                FILTRADOS: {filteredFlashcards.length}
              </span>
              <span className="text-[10px] bg-[#1E3A8A] text-white font-bold font-mono px-2 py-0.5 rounded uppercase tracking-wider">
                TOTAL: {flashcards.length}
              </span>
            </div>
          </div>

          {flashcards.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 bg-slate-50 p-3 rounded-lg border border-slate-200 animate-slide-in">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1">
                  <Filter className="h-3 w-3 text-slate-450" />
                  <span>Filtrar por Matéria / Disciplina</span>
                </label>
                <select
                  value={filterDisciplinaId}
                  onChange={(e) => {
                    setFilterDisciplinaId(e.target.value);
                    setFilterAssunto('ALL');
                  }}
                  className="w-full text-xs border border-slate-200 px-2.5 py-1.5 rounded-md bg-white text-slate-700 font-bold"
                >
                  <option value="ALL">Todas as Matérias</option>
                  {disciplinas.map(d => (
                    <option key={d.id} value={d.id}>{d.nome}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1">
                  <Tag className="h-3 w-3 text-slate-450" />
                  <span>Filtrar por Assunto / Tópico</span>
                </label>
                <select
                  value={filterAssunto}
                  onChange={(e) => setFilterAssunto(e.target.value)}
                  className="w-full text-xs border border-slate-200 px-2.5 py-1.5 rounded-md bg-white text-slate-700 font-bold"
                >
                  <option value="ALL">Todos os Assuntos ({availableAssuntos.length})</option>
                  {availableAssuntos.map(a => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center p-12">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#1E3A8A]"></div>
            </div>
          ) : filteredFlashcards.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-1">
              {filteredFlashcards.map((fc) => (
                <div
                  key={fc.id}
                  className="bg-slate-50/50 border border-slate-200 rounded-lg p-3 flex flex-col justify-between hover:border-[#3B82F6] hover:bg-blue-50/5 transition group"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="text-[8px] font-extrabold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded uppercase font-mono tracking-wider">
                        {getDisName(fc.disciplinaId)}
                      </span>
                      {fc.assunto && (
                        <span className="text-[8px] font-extrabold text-brand-700 bg-emerald-50 border border-emerald-250 text-emerald-700 px-1.5 py-0.5 rounded uppercase font-mono tracking-wider" title={`Assunto: ${fc.assunto}`}>
                          🏷️ {fc.assunto}
                        </span>
                      )}
                    </div>
                    <h4 className="text-xs font-bold text-slate-800 transition line-clamp-2">
                      {fc.pergunta}
                    </h4>
                    <p className="text-[11px] text-slate-500 line-clamp-3 italic leading-relaxed">
                      {fc.resposta}
                    </p>
                  </div>

                  {(() => {
                    const state = spacedStates[fc.id];
                    const level = state?.level ?? 0;
                    const retention = state ? calculateRetention(state.level, state.lastReviewed) : 100;
                    const levName = getLevelName(level);
                    const levBgColor = getLevelColor(level);
                    return (
                      <div className="border-t border-slate-200/55 mt-2.5 pt-2 flex flex-col space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded border uppercase font-mono tracking-wider ${levBgColor}`}>
                            {levName}
                          </span>
                          <span className={`text-[8px] font-bold border px-1 py-0.5 rounded uppercase font-mono ${retention < 50 ? 'bg-rose-50 text-rose-700 border-rose-200' : retention < 80 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
                            🧠 {retention}% Retido
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-[9.5px] text-slate-455">
                          <span>
                            Próxima: {state ? state.nextReview : 'Estudar Hoje'}
                          </span>
                          <button
                            onClick={() => handleDelete(fc.id)}
                            className="p-1 rounded text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            title="Excluir"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-slate-400 space-y-2 py-12 bg-slate-50/50 rounded-lg border border-dashed border-slate-200">
              <HelpCircle className="h-8 w-8 text-slate-300 stroke-1" />
              <div className="text-center space-y-0.5">
                <p className="text-xs font-bold text-slate-700">Tabela de cartões vazia</p>
                <p className="text-[11px] text-slate-500">Cadastre seu primeiro flashcard para iniciar a memorização.</p>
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
                  {isSpacedMode ? 'REVISÃO CURVA DO ESQUECIMENTO' : 'REVISÃO ATIVA COMUM'}
                </span>
                <span className="text-[9px] bg-white/20 text-white font-bold px-1.5 py-0.5 rounded">
                  EBBINGHAUS ESPAÇADO
                </span>
              </div>
              <span className="text-xs font-semibold">
                CARTÃO {reviewIndex + 1} DE {reviewQueue.length}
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
                className="w-full relative h-56 sm:h-64 md:h-72 cursor-pointer preserve-3d"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div
                  className="absolute inset-0 w-full h-full bg-slate-900 rounded-lg border border-slate-800 p-6 flex flex-col justify-between shadow-2xl overflow-y-auto"
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-bold tracking-widest text-[#3B82F6] bg-blue-950/45 border border-blue-900 px-2.5 py-0.5 rounded uppercase font-mono">
                      {getDisName(reviewQueue[reviewIndex].disciplinaId)}
                    </span>
                    <HelpCircle className="h-4.5 w-4.5 text-[#3B82F6]" />
                  </div>

                  <div className="my-auto">
                    <h3 className="text-base font-display font-bold text-white text-center leading-relaxed">
                      {reviewQueue[reviewIndex].pergunta}
                    </h3>
                  </div>

                  <div className="flex items-center justify-center text-[10px] text-slate-400 space-x-1 uppercase font-mono animate-bounce mt-4">
                    <RotateCw className="h-3 w-3" />
                    <span>Toque para revelar resposta</span>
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
                    <span className="text-[9px] font-bold tracking-widest text-emerald-450 bg-emerald-950/45 border border-emerald-900 px-2.5 py-0.5 rounded uppercase font-mono">
                      VERSO / GABARITO
                    </span>
                    <Check className="h-4.5 w-4.5 text-emerald-500" />
                  </div>

                  <div className="my-auto px-4">
                    <p className="text-xs text-slate-200 text-center leading-relaxed">
                      {reviewQueue[reviewIndex].resposta}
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
                    Como foi a sua lembrança deste conceito?
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => handleSpacedAnswer('forgot')}
                      className="bg-rose-700 hover:bg-rose-800 text-white font-bold text-[10px] py-3 rounded-md shadow flex flex-col items-center justify-center space-y-0.5 cursor-pointer transition uppercase"
                      title="Reinicia o ciclo de revisão deste cartão para amanhã"
                    >
                      <X className="h-4.5 w-4.5 stroke-[2.5]" />
                      <span>Errei / Esqueci</span>
                    </button>
                    <button
                      onClick={() => handleSpacedAnswer('hard')}
                      className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] py-3 rounded-md shadow flex flex-col items-center justify-center space-y-0.5 cursor-pointer transition uppercase"
                      title="Lembrei após esforço. Mantém revisão recente"
                    >
                      <HelpCircle className="h-4.5 w-4.5 stroke-[2.5]" />
                      <span>Difícil / Quase</span>
                    </button>
                    <button
                      onClick={() => handleSpacedAnswer('easy')}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] py-3 rounded-md shadow flex flex-col items-center justify-center space-y-0.5 cursor-pointer transition uppercase"
                      title="Assunto dominado! Próxima revisão agendada mais adiante"
                    >
                      <Check className="h-4.5 w-4.5 stroke-[2.5]" />
                      <span>Fácil / Acertei</span>
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setIsFlipped(true)}
                  className="w-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs py-3.5 rounded-md transition flex items-center justify-center space-x-1.5 cursor-pointer uppercase tracking-wider"
                >
                  <RotateCw className="h-4 w-4 text-emerald-400" />
                  <span>REVELAR RESPOSTA</span>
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
}

