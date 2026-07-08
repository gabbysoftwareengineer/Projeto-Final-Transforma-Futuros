
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  History,
  Trash2,
  Edit2,
  Plus,
  Calendar,
  Clock,
  GraduationCap,
  Loader2,
  X,
  Check,
  AlertTriangle
} from 'lucide-react';
import { useStudy } from '../components/StudyContext';
import { SessaoEstudo, Disciplina } from '../types';

export default function Historico() {
  const { refreshProgresso, disciplinas } = useStudy();
  const [sessoes, setSessoes] = useState<SessaoEstudo[]>([]);
  const [loading, setLoading] = useState(true);

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState<SessaoEstudo | null>(null);

  const [disciplinaId, setDisciplinaId] = useState('');
  const [minutos, setMinutos] = useState(25);
  const [dataEstudo, setDataEstudo] = useState(new Date().toISOString().split('T')[0]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchSessoes = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/sessoes');
      if (response.ok) {
        const data = await response.json();

        data.sort((a: SessaoEstudo, b: SessaoEstudo) => {
          return new Date(b.dataEstudo).getTime() - new Date(a.dataEstudo).getTime();
        });
        setSessoes(data);
      }
    } catch (e) {
      console.error('Erro ao buscar histórico de horas:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessoes();
  }, []);

  useEffect(() => {
    if (disciplinas.length > 0 && !disciplinaId) {
      setDisciplinaId(disciplinas[0].id);
    }
  }, [disciplinas]);

  const handleOpenAdd = () => {
    setSelectedSession(null);
    setDisciplinaId(disciplinas.length > 0 ? disciplinas[0].id : '');
    setMinutos(25);
    setDataEstudo(new Date().toISOString().split('T')[0]);
    setError('');
    setSuccess('');
    setShowAddModal(true);
  };

  const handleOpenEdit = (session: SessaoEstudo) => {
    setSelectedSession(session);
    setDisciplinaId(session.disciplinaId);
    setMinutos(session.minutosEstudados);
    setDataEstudo(session.dataEstudo);
    setError('');
    setSuccess('');
    setShowAddModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente excluir essa sessão de estudo? Suas horas do Dashboard serão atualizadas.')) {
      return;
    }

    try {
      const response = await fetch(`/api/sessoes/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setSuccess('Sessão de estudos excluída com sucesso!');
        await fetchSessoes();
        await refreshProgresso();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError('Ocorreu um erro ao excluir a sessão.');
      }
    } catch (e) {
      console.error(e);
      setError('Erro de conexão ao excluir.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disciplinaId) {
      setError('Selecione uma disciplina.');
      return;
    }
    if (minutos <= 0) {
      setError('Insira um tempo de estudos válido (maior que 0 minutos).');
      return;
    }

    const payload = {
      disciplinaId,
      minutosEstudados: Number(minutos),
      dataEstudo,
    };

    try {
      let response;
      if (selectedSession) {

        response = await fetch(`/api/sessoes/${selectedSession.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {

        response = await fetch('/api/sessoes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (response.ok) {
        setSuccess(selectedSession ? 'Sessão atualizada!' : 'Sessão registrada com sucesso!');
        setShowAddModal(false);
        await fetchSessoes();
        await refreshProgresso();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const errData = await response.json();
        setError(errData.error || 'Erro ao salvar histórico de horas.');
      }
    } catch (err) {
      console.error(err);
      setError('Erro de conexão com o servidor.');
    }
  };

  const getDisciplinaNome = (id: string) => {
    return disciplinas.find(d => d.id === id)?.nome || 'Disciplina Removida';
  };

  const formatDataBr = (dateStr: string) => {
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
      }
      return dateStr;
    } catch (e) {
      return dateStr;
    }
  };

  const calculateTotalMinutes = () => {
    return sessoes.reduce((acc, curr) => acc + curr.minutosEstudados, 0);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold text-[#1E3A8A] tracking-tight flex items-center gap-2">
            <History className="h-6 w-6 text-[#3B82F6]" />
            Histórico das Horas Estudadas
          </h2>
          <p className="text-sm text-slate-500">
            Acompanhe em detalhes cada sessão realizada, edite lançamentos imprecisos ou registre horas de foco manuais.
          </p>
        </div>
        <div>
          <button
            onClick={handleOpenAdd}
            className="w-full sm:w-auto bg-[#3B82F6] hover:bg-[#2563EB] text-white font-bold text-xs py-2.5 px-4 rounded-md transition duration-150 inline-flex items-center justify-center gap-1.5 shadow-sm uppercase tracking-wider cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Lançar Horas Estudadas
          </button>
        </div>
      </div>

      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-md shadow-sm font-semibold flex items-center gap-2"
          >
            <Check className="h-4 w-4" />
            <span>{success}</span>
          </motion.div>
        )}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-md shadow-sm font-semibold flex items-center gap-2"
          >
            <AlertTriangle className="h-4 w-4" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm flex items-center space-x-3.5">
          <div className="p-3 rounded-full bg-blue-50 text-[#3B82F6] border border-blue-100">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total de Tempo Acumulado</p>
            <h3 className="text-xl font-bold text-slate-800 font-mono">
              {calculateTotalMinutes()} <span className="text-xs text-slate-500 font-sans font-normal">minutos</span>
            </h3>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm flex items-center space-x-3.5">
          <div className="p-3 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">
            <History className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Tempo Equivalente (Horas)</p>
            <h3 className="text-xl font-bold text-slate-800 font-mono">
              {(calculateTotalMinutes() / 60).toFixed(1)} <span className="text-xs text-slate-500 font-sans font-normal">horas</span>
            </h3>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm flex items-center space-x-3.5">
          <div className="p-3 rounded-full bg-pink-50 text-pink-600 border border-pink-100">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total de Lançamentos</p>
            <h3 className="text-xl font-bold text-slate-800 font-mono">
              {sessoes.length} <span className="text-xs text-slate-500 font-sans font-normal">focos</span>
            </h3>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500 flex flex-col items-center justify-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-[#3B82F6]" />
            <span className="text-xs font-semibold">Carregando painel de horas estudo...</span>
          </div>
        ) : sessoes.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-3">
            <div className="mx-auto h-12 w-12 bg-slate-100 border border-slate-200 text-slate-400 rounded-full flex items-center justify-center text-xl">
              🕒
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-slate-700">Nenhum estudo registrado ainda</h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Registre uma sessão de estudos usando o cronômetro Pomodoro integrado ou faça um lançamento manual tocando no botão acima.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-mono text-[10px] uppercase font-bold tracking-wider">
                  <th className="py-3 px-4">Disciplina</th>
                  <th className="py-3 px-4 text-center">Data do Estudo</th>
                  <th className="py-3 px-4 text-center">Tempo Focado (m)</th>
                  <th className="py-3 px-4 text-center">Tempo Focado (h)</th>
                  <th className="py-3 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-xs font-medium">
                {sessoes.map((sessao) => (
                  <tr key={sessao.id} className="hover:bg-slate-50/50 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800 text-[13px]">
                        {getDisciplinaNome(sessao.disciplinaId)}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[11px] font-mono font-semibold">
                        <Calendar className="h-3 w-3 text-slate-400" />
                        {formatDataBr(sessao.dataEstudo)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono text-slate-800 font-bold">
                      {sessao.minutosEstudados} min
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono text-[#3B82F6] font-bold">
                      {(sessao.minutosEstudados / 60).toFixed(2)} h
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleOpenEdit(sessao)}
                          className="p-1.5 hover:bg-amber-50 text-amber-600 hover:border-amber-250 border border-transparent rounded transition cursor-pointer"
                          title="Editar tempo de estudos"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(sessao.id)}
                          className="p-1.5 hover:bg-[#FEE2E2] text-[#DC2626] hover:border-red-200 border border-transparent rounded transition cursor-pointer"
                          title="Excluir lançamento"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-lg border border-slate-200 shadow-2xl p-5 max-w-md w-full relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-[#3B82F6]"></div>

              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <h3 className="font-display font-bold text-sm md:text-base text-[#1E3A8A] flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-[#3B82F6]" />
                  {selectedSession ? 'Editar Lançamento de Estudo' : 'Registrar Novo Tempo Estudado'}
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1 bg-slate-50 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold text-slate-700">
                <div className="space-y-1">
                  <label className="block text-slate-500 font-mono uppercase tracking-wider text-[9px]">Disciplina Estuda</label>
                  {disciplinas.length > 0 ? (
                    <select
                      value={disciplinaId}
                      onChange={(e) => setDisciplinaId(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded p-2 focus:outline-none focus:border-[#3B82F6] font-semibold text-slate-800"
                    >
                      {disciplinas.map(d => (
                        <option key={d.id} value={d.id}>{d.nome}</option>
                      ))}
                    </select>
                  ) : (
                    <p className="text-[10px] text-rose-500">Atenção: Nenhuma disciplina cadastrada. Por favor, crie uma disciplina primeiro.</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-500 font-mono uppercase tracking-wider text-[9px]">Tempo Estudado (Em minutos)</label>
                  <input
                    type="number"
                    value={minutos}
                    onChange={(e) => setMinutos(Math.max(1, Number(e.target.value)))}
                    className="w-full bg-slate-50 border border-slate-200 rounded p-2 focus:outline-none focus:border-[#3B82F6] font-mono text-slate-800"
                    placeholder="Ex: 25, 50, 90"
                    required
                  />
                  <p className="text-[10px] text-slate-400 font-normal">
                    Nota: {(minutos / 60).toFixed(2)} horas serão adicionadas no Dashboard.
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-500 font-mono uppercase tracking-wider text-[9px]">Data Realizada</label>
                  <input
                    type="date"
                    value={dataEstudo}
                    onChange={(e) => setDataEstudo(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded p-2 focus:outline-none focus:border-[#3B82F6] font-mono text-slate-800"
                    required
                  />
                </div>

                {error && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-[11px] rounded flex items-center gap-1.5 font-bold">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="flex space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 rounded font-bold py-2.5 uppercase tracking-wide cursor-pointer transition text-center"
                  >
                    Calcelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-[#3B82F6] hover:bg-[#2563EB] text-white rounded font-bold py-2.5 uppercase tracking-wide cursor-pointer transition text-center"
                  >
                    Salvar Registro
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

