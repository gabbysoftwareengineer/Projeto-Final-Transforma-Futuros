
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  HelpCircle,
  Trash2,
  Edit2,
  Plus,
  Calendar,
  Check,
  X,
  Loader2,
  Award,
  Percent,
  PlusCircle,
  ThumbsUp,
  ThumbsDown,
  ChevronRight
} from 'lucide-react';
import { useStudy } from '../components/StudyContext';
import { RegistroQuestao, Disciplina } from '../types';

export default function Questoes() {
  const { refreshProgresso, disciplinas } = useStudy();
  const [registros, setRegistros] = useState<RegistroQuestao[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [selectedRegistro, setSelectedRegistro] = useState<RegistroQuestao | null>(null);

  const [disciplinaId, setDisciplinaId] = useState('');
  const [totalQuestoes, setTotalQuestoes] = useState<number>(10);
  const [acertos, setAcertos] = useState<number>(8);
  const [erros, setErros] = useState<number>(2);
  const [tempoResolucao, setTempoResolucao] = useState<number>(15);
  const [dataRegistro, setDataRegistro] = useState(new Date().toISOString().split('T')[0]);

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchRegistros = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/questoes');
      if (response.ok) {
        const data = await response.json();

        data.sort((a: RegistroQuestao, b: RegistroQuestao) => {
          return new Date(b.dataRegistro).getTime() - new Date(a.dataRegistro).getTime();
        });
        setRegistros(data);
      }
    } catch (err) {
      console.error('Erro ao buscar registros de questões:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistros();
  }, []);

  useEffect(() => {
    if (disciplinas.length > 0 && !disciplinaId) {
      setDisciplinaId(disciplinas[0].id);
    }
  }, [disciplinas]);

  const handleTotalChange = (val: number) => {
    setTotalQuestoes(val);

    if (acertos > val) {
      setAcertos(val);
      setErros(0);
    } else {
      setErros(val - acertos);
    }

    setTempoResolucao(val * 2);
  };

  const handleAcertosChange = (val: number) => {
    if (val > totalQuestoes) {
      setAcertos(totalQuestoes);
      setErros(0);
    } else {
      setAcertos(val);
      setErros(totalQuestoes - val);
    }
  };

  const handleErrosChange = (val: number) => {
    if (val > totalQuestoes) {
      setErros(totalQuestoes);
      setAcertos(0);
    } else {
      setErros(val);
      setAcertos(totalQuestoes - val);
    }
  };

  const handleOpenAdd = () => {
    setSelectedRegistro(null);
    setDisciplinaId(disciplinas.length > 0 ? disciplinas[0].id : '');
    setTotalQuestoes(10);
    setAcertos(8);
    setErros(2);
    setTempoResolucao(20);
    setDataRegistro(new Date().toISOString().split('T')[0]);
    setErrorMsg('');
    setSuccessMsg('');
    setShowModal(true);
  };

  const handleOpenEdit = (reg: RegistroQuestao) => {
    setSelectedRegistro(reg);
    setDisciplinaId(reg.disciplinaId);
    setTotalQuestoes(reg.totalQuestoes);
    setAcertos(reg.acertos);
    setErros(reg.erros);
    setTempoResolucao(reg.tempoResolucao || 0);
    setDataRegistro(reg.dataRegistro);
    setErrorMsg('');
    setSuccessMsg('');
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente deletar este registro de questões? Seu desempenho e ranking serão alterados.')) {
      return;
    }
    try {
      const response = await fetch(`/api/questoes/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        setSuccessMsg('Registro excluído com sucesso!');
        setTimeout(() => setSuccessMsg(''), 4000);

        fetchRegistros();
        if (refreshProgresso) {
          refreshProgresso();
        }
      } else {
        const errorData = await response.json();
        setErrorMsg(errorData.error || 'Erro ao excluir registro');
      }
    } catch (err) {
      setErrorMsg('Erro de conexão ao excluir.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!disciplinaId) {
      setErrorMsg('Por favor, selecione uma disciplina.');
      return;
    }

    if (totalQuestoes <= 0) {
      setErrorMsg('O total de questões deve ser maior que 0.');
      return;
    }

    if (acertos + erros !== totalQuestoes) {
      setErrorMsg('A soma de acertos e erros deve ser igual ao total de questões.');
      return;
    }

    const payload = {
      disciplinaId,
      totalQuestoes,
      acertos,
      erros,
      dataRegistro,
      tempoResolucao: Number(tempoResolucao) || 0
    };

    try {
      const url = selectedRegistro
        ? `/api/questoes/${selectedRegistro.id}`
        : '/api/questoes';
      const method = selectedRegistro ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setSuccessMsg(selectedRegistro ? 'Registro atualizado com sucesso!' : 'Registro adicionado com sucesso!');
        setShowModal(false);
        fetchRegistros();
        if (refreshProgresso) {
          refreshProgresso();
        }
        setTimeout(() => setSuccessMsg(''), 4000);
      } else {
        const errorData = await response.json();
        setErrorMsg(errorData.error || 'Erro ao registrar questões');
      }
    } catch (err) {
      setErrorMsg('Erro de conexão com o servidor.');
    }
  };

  const totalQGeral = registros.reduce((acc, curr) => acc + curr.totalQuestoes, 0);
  const totalAcertosGeral = registros.reduce((acc, curr) => acc + curr.acertos, 0);
  const totalErrosGeral = registros.reduce((acc, curr) => acc + curr.erros, 0);
  const percAcertosGeral = totalQGeral > 0 ? Math.round((totalAcertosGeral / totalQGeral) * 100) : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#1E3A8A] tracking-tight">Registro de Questões Resolvidas</h2>
          <p className="text-xs text-slate-500 mt-0.5">Cadastre suas questões, acompanhe sua porcentagem de acertos e otimize seu foco.</p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs px-4 py-2.5 rounded-lg transition duration-200 shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Cadastrar Questões</span>
        </button>
      </div>

      {successMsg && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg font-medium"
        >
          {successMsg}
        </motion.div>
      )}

      {errorMsg && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg font-medium animate-pulse"
        >
          {errorMsg}
        </motion.div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 p-4 rounded-lg flex items-center space-x-4">
          <div className="p-3 bg-blue-50 text-blue-600 rounded">
            <HelpCircle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 font-mono uppercase">Total de Questões</p>
            <p className="text-2xl font-bold text-[#1E3A8A]">{totalQGeral}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-lg flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded">
            <ThumbsUp className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 font-mono uppercase">Acertos Acumulados</p>
            <p className="text-2xl font-bold text-emerald-600">{totalAcertosGeral}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-lg flex items-center space-x-4">
          <div className="p-3 bg-red-50 text-red-500 rounded">
            <ThumbsDown className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 font-mono uppercase">Erros Registrados</p>
            <p className="text-2xl font-bold text-red-500">{totalErrosGeral}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-lg flex items-center space-x-4">
          <div className={`p-3 rounded ${
            percAcertosGeral >= 70 ? 'bg-emerald-50 text-emerald-600' : percAcertosGeral >= 50 ? 'bg-amber-50 text-amber-500' : 'bg-red-50 text-red-500'
          }`}>
            <Percent className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 font-mono uppercase">Rendimento Médio</p>
            <p className={`text-2xl font-bold ${
              percAcertosGeral >= 70 ? 'text-emerald-600' : percAcertosGeral >= 50 ? 'text-amber-500' : 'text-red-500'
            }`}>{percAcertosGeral}%</p>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-blue-900 to-[#1E3A8A] text-white p-4 rounded-lg shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h4 className="text-sm font-bold flex items-center space-x-2">
            <Award className="h-4.5 w-4.5 text-amber-400" />
            <span>Foco na Metodologia Concurseira e ODS 4</span>
          </h4>
          <p className="text-xs text-blue-200">Cada questão cadastrada acumula pontos de XP no ranking e treina seu cérebro para fixação de conceitos!</p>
        </div>
        <div className="text-xs font-mono bg-white/10 px-3 py-1.5 rounded text-blue-100 flex-shrink-0 self-start sm:self-center">
          Meta sugerida: <span className="font-bold text-emerald-400">&gt; 75% acertos</span>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-12 text-center text-slate-400 space-y-3">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600" />
            <p className="text-xs">Buscando resoluções de questões...</p>
          </div>
        ) : registros.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2 max-w-sm mx-auto">
            <HelpCircle className="h-10 w-10 text-slate-350 stroke-1 mx-auto" />
            <h4 className="font-bold text-slate-700 text-sm">Nenhum registro de questões</h4>
            <p className="text-xs leading-relaxed text-slate-400">Você ainda não possui resoluções de exercícios cadastradas. Clique em "Cadastrar Questões" acima para inaugurar sua série de conquistas!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                  <th className="py-3 px-4">Disciplina</th>
                  <th className="py-3 px-4">Qtd. Resolvidas</th>
                  <th className="py-3 px-4">Acertos</th>
                  <th className="py-3 px-4">Erros</th>
                  <th className="py-3 px-4">Tempo Gasto</th>
                  <th className="py-3 px-4">Aproveitamento</th>
                  <th className="py-3 px-4">Data Registro</th>
                  <th className="py-3 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {registros.map((reg) => {
                  const disc = disciplinas.find(d => d.id === reg.disciplinaId);
                  const rate = reg.totalQuestoes > 0 ? Math.round((reg.acertos / reg.totalQuestoes) * 100) : 0;

                  const parts = reg.dataRegistro.split('-');
                  const formattedDate = parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : reg.dataRegistro;

                  return (
                    <tr key={reg.id} className="hover:bg-slate-50/50 transition">
                      <td className="py-3.5 px-4 font-bold text-[#1E3A8A]">
                        {disc ? disc.nome : 'Matéria Excluída'}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-medium">
                        {reg.totalQuestoes}
                      </td>
                      <td className="py-3.5 px-4 text-emerald-600 font-bold font-mono">
                        {reg.acertos}
                      </td>
                      <td className="py-3.5 px-4 text-red-500 font-bold font-mono">
                        {reg.erros}
                      </td>
                      <td className="py-3.5 px-4 text-blue-600 font-bold font-mono">
                        {reg.tempoResolucao ? `${reg.tempoResolucao}m` : '0m'}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-2">
                          <span className={`font-bold font-mono px-1.5 py-0.5 rounded text-[10px] ${
                            rate >= 70 ? 'bg-emerald-50 text-emerald-700' : rate >= 50 ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'
                          }`}>
                            {rate}%
                          </span>
                          <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden hidden sm:block">
                            <div
                              className={`h-full ${
                                rate >= 70 ? 'bg-emerald-500' : rate >= 50 ? 'bg-amber-400' : 'bg-red-500'
                              }`}
                              style={{ width: `${rate}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        <span className="flex items-center text-slate-450">
                          <Calendar className="mr-1 h-3.5 w-3.5 inline text-slate-400" />
                          {formattedDate}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleOpenEdit(reg)}
                            title="Editar"
                            className="p-1 hover:bg-slate-100 text-[#1E3A8A] rounded transition"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(reg.id)}
                            title="Deletar"
                            className="p-1 hover:bg-slate-100 text-red-500 rounded transition"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-lg border border-slate-200 shadow-xl overflow-hidden max-w-md w-full"
            >
              <div className="bg-slate-50 border-b border-slate-200 px-5 py-4 flex items-center justify-between">
                <h3 className="font-display font-bold text-slate-700 text-sm flex items-center space-x-2">
                  <PlusCircle className="h-4.5 w-4.5 text-blue-600" />
                  <span>{selectedRegistro ? 'Editar Registro de Questões' : 'Cadastrar Resolução de Exercícios'}</span>
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-1 hover:bg-slate-205 rounded transition text-slate-400"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider block">Disciplina</label>
                  <select
                    value={disciplinaId}
                    onChange={(e) => setDisciplinaId(e.target.value)}
                    required
                    className="w-full text-xs border border-slate-200 outline-none rounded-lg p-2.5 bg-slate-50 focus:bg-white focus:ring-1 focus:ring-blue-500 transition"
                  >
                    <option value="" disabled>Selecione a disciplina</option>
                    {disciplinas.map(dis => (
                      <option key={dis.id} value={dis.id}>{dis.nome}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider block">Total de Questões Feitas ({totalQuestoes})</label>
                  <input
                    type="number"
                    min="1"
                    max="500"
                    value={totalQuestoes}
                    onChange={(e) => handleTotalChange(Number(e.target.value))}
                    className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-blue-500 transition"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider block text-emerald-600">Qtd. de Acertos</label>
                    <input
                      type="number"
                      min="0"
                      max={totalQuestoes}
                      value={acertos}
                      onChange={(e) => handleAcertosChange(Number(e.target.value))}
                      className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-blue-500 transition font-bold text-emerald-600 bg-emerald-50/20"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider block text-red-500">Qtd. de Erros</label>
                    <input
                      type="number"
                      min="0"
                      max={totalQuestoes}
                      value={erros}
                      onChange={(e) => handleErrosChange(Number(e.target.value))}
                      className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-blue-500 transition font-bold text-red-500 bg-red-50/20"
                    />
                  </div>
                </div>

                <div className="p-2.5 bg-slate-50 border border-slate-100 rounded text-[10px] text-slate-500 flex items-center justify-between font-mono">
                  <span>Aproveitamento Calculado:</span>
                  <span className={`font-bold px-1.5 py-0.5 rounded ${
                    (totalQuestoes > 0 ? Math.round((acertos / totalQuestoes) * 100) : 0) >= 70 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}>
                    {totalQuestoes > 0 ? Math.round((acertos / totalQuestoes) * 100) : 0}%
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider block">Tempo Gasto (Minutos)</label>
                    <input
                      type="number"
                      min="0"
                      max="480"
                      required
                      value={tempoResolucao}
                      onChange={(e) => setTempoResolucao(Number(e.target.value))}
                      className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-blue-500 transition font-mono font-medium"
                      placeholder="Ex: 20"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 font-mono uppercase tracking-wider block">Data da Resolução</label>
                    <input
                      type="date"
                      required
                      value={dataRegistro}
                      onChange={(e) => setDataRegistro(e.target.value)}
                      className="w-full text-xs border border-slate-200 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-blue-500 transition"
                    />
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3 flex items-center justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="text-slate-500 hover:bg-slate-100 text-xs font-semibold px-4 py-2 rounded transition"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-5 py-2 rounded transition shadow-sm"
                  >
                    Salvar Dados
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

