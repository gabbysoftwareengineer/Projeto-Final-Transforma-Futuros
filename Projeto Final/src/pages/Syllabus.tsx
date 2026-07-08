
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ListTodo,
  CheckCircle,
  Plus,
  Trash2,
  FolderOpen,
  ClipboardList,
  Check,
  Loader2,
} from 'lucide-react';
import { Disciplina, TopicoEdital, StatusTopico } from '../types';
import { useStudy } from '../components/StudyContext';

export default function Syllabus() {
  const { refreshProgresso } = useStudy();
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [topicos, setTopicos] = useState<TopicoEdital[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedDisId, setSelectedDisId] = useState<string>('all');
  const [novoNome, setNovoNome] = useState('');
  const [novoDisId, setNovoDisId] = useState('');
  const [novoStatus, setNovoStatus] = useState<StatusTopico>(StatusTopico.NAO_INICIADO);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [resDis, resTop] = await Promise.all([
        fetch('/api/disciplinas'),
        fetch('/api/topicos'),
      ]);

      if (resDis.ok && resTop.ok) {
        const dJson = await resDis.json();
        const tJson = await resTop.json();
        setDisciplinas(dJson);
        setTopicos(tJson);

        if (dJson.length > 0 && !novoDisId) {
          setNovoDisId(dJson[0].id);
        }
      }
    } catch (e) {
      console.error('Error fetching syllabus data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novoNome.trim() || !novoDisId) return;

    try {
      const response = await fetch('/api/topicos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          disciplinaId: novoDisId,
          nome: novoNome.trim(),
          status: novoStatus,
        }),
      });

      if (response.ok) {
        setNovoNome('');
        await fetchData();

        await refreshProgresso();
      }
    } catch (e) {
      console.error('Error creating topic:', e);
    }
  };

  const handleToggleStatus = async (topico: TopicoEdital) => {

    let nextStatus = StatusTopico.NAO_INICIADO;
    if (topico.status === StatusTopico.NAO_INICIADO) {
      nextStatus = StatusTopico.EM_ANDAMENTO;
    } else if (topico.status === StatusTopico.EM_ANDAMENTO) {
      nextStatus = StatusTopico.CONCLUIDO;
    }

    try {

      setTopicos(prev => prev.map(t => t.id === topico.id ? { ...t, status: nextStatus } : t));

      const response = await fetch(`/api/topicos/${topico.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (response.ok) {

        await refreshProgresso();
      } else {

        await fetchData();
      }
    } catch (e) {
      console.error('Error toggling topic status:', e);
      await fetchData();
    }
  };

  const handleDeleteTopic = async (id: string) => {
    try {
      const response = await fetch(`/api/topicos/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        await fetchData();

        await refreshProgresso();
      }
    } catch (e) {
      console.error('Error deleting topic:', e);
    }
  };

  const mappedDisciplinas = selectedDisId === 'all'
    ? disciplinas
    : disciplinas.filter(d => d.id === selectedDisId);

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#1E3A8A] tracking-tight">Edital Verticalizado</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Planeje, acompanhe e evolua através do rastreamento detalhado de cada assunto. Toque no status para atualizá-lo.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Filtrar:</span>
          <select
            value={selectedDisId}
            onChange={(e) => setSelectedDisId(e.target.value)}
            className="text-xs bg-white border border-slate-200 px-3 py-1.5 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/10 cursor-pointer text-slate-700 font-bold"
          >
            <option value="all">Todas as Disciplinas</option>
            {disciplinas.map(d => (
              <option key={d.id} value={d.id}>{d.nome}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-1 bg-white border border-slate-200 p-4 rounded-lg shadow-sm h-fit">
          <div className="flex items-center space-x-2 mb-3">
            <Plus className="h-4.5 w-4.5 text-[#3B82F6]" />
            <h3 className="text-sm font-bold text-[#1E3A8A] uppercase tracking-wide">Novo Assunto</h3>
          </div>

          {disciplinas.length > 0 ? (
            <form onSubmit={handleCreateTopic} className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Disciplina vinculada
                </label>
                <select
                  value={novoDisId}
                  onChange={(e) => setNovoDisId(e.target.value)}
                  className="w-full text-xs border border-slate-200 px-2.5 py-2 rounded-md bg-slate-50 focus:outline-none text-slate-700 font-bold"
                >
                  {disciplinas.map(d => (
                    <option key={d.id} value={d.id}>{d.nome}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Assunto/Tópico
                </label>
                <input
                  type="text"
                  value={novoNome}
                  onChange={(e) => setNovoNome(e.target.value)}
                  placeholder="Nome do conteúdo..."
                  className="w-full text-xs border border-slate-200 px-3 py-2 rounded-md bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Status Inicial
                </label>
                <select
                  value={novoStatus}
                  onChange={(e) => setNovoStatus(e.target.value as StatusTopico)}
                  className="w-full text-xs border border-slate-200 px-2.5 py-2 rounded-md bg-slate-50 focus:outline-none text-slate-700 font-bold whitespace-nowrap"
                >
                  <option value={StatusTopico.NAO_INICIADO}>Não Iniciado</option>
                  <option value={StatusTopico.EM_ANDAMENTO}>Em Andamento</option>
                  <option value={StatusTopico.CONCLUIDO}>Concluído</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={!novoNome.trim()}
                className="w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white font-bold text-xs py-2 px-3 rounded-md shadow-sm disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none transition duration-150 flex items-center justify-center space-x-1.5 cursor-pointer uppercase tracking-wider"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Salvar Tópico</span>
              </button>
            </form>
          ) : (
            <p className="text-xs text-slate-400 py-4 leading-relaxed font-normal">
              Você precisa primeiro registrar uma <strong className="font-bold text-[#1E3A8A]">Disciplina</strong> no painel de disciplinas antes de poder adicionar tópicos do edital.
            </p>
          )}
        </div>

        <div className="lg:col-span-3 space-y-4">
          {loading ? (
            <div className="flex bg-white items-center justify-center p-16 border border-slate-200 rounded-lg shadow-sm">
              <Loader2 className="h-6 w-6 animate-spin text-[#3B82F6]" />
            </div>
          ) : mappedDisciplinas.length > 0 ? (
            mappedDisciplinas.map((dis) => {
              const topicosDaDisc = topicos.filter(t => t.disciplinaId === dis.id);
              const total = topicosDaDisc.length;
              const concluido = topicosDaDisc.filter(t => t.status === StatusTopico.CONCLUIDO).length;
              const percentual = total > 0 ? Math.round((concluido / total) * 100) : 0;

              return (
                <div key={dis.id} className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-2.5 border-b border-slate-100">
                    <div>
                      <h4 className="text-base font-bold text-[#1E3A8A]">{dis.nome}</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Edital de tópicos mapeados</p>
                    </div>

                    <div className="flex items-center space-x-2 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded">
                      <div className="text-right">
                        <p className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest leading-none">COBERTURA</p>
                        <p className="text-[10px] font-mono font-bold text-slate-700 leading-none mt-1">{concluido}/{total} concluído</p>
                      </div>
                      <div className="h-8 w-8 border border-emerald-500 rounded flex items-center justify-center font-mono font-bold text-[11px] text-emerald-600 bg-emerald-50">
                        {percentual}%
                      </div>
                    </div>
                  </div>

                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${percentual}%` }}
                    ></div>
                  </div>

                  {total > 0 ? (
                    <div className="space-y-1 pt-1">
                      {topicosDaDisc.map((t) => (
                        <div
                          key={t.id}
                          className="flex items-center justify-between p-2 rounded border border-slate-100 hover:bg-slate-50 transition group bg-white gap-2"
                        >
                          <div className="flex items-center space-x-2.5 min-w-0">
                            <button
                              onClick={() => handleToggleStatus(t)}
                              className={`h-4.5 w-4.5 rounded flex items-center justify-center transition border shrink-0 ${
                                t.status === StatusTopico.CONCLUIDO
                                  ? 'bg-emerald-500 border-emerald-600 text-white'
                                  : t.status === StatusTopico.EM_ANDAMENTO
                                  ? 'bg-[#3B82F6] border-blue-650 text-white'
                                  : 'bg-white border-slate-350 text-transparent hover:border-blue-400'
                              } cursor-pointer`}
                            >
                              {t.status === StatusTopico.CONCLUIDO && <Check className="h-3 w-3 stroke-[3]" />}
                              {t.status === StatusTopico.EM_ANDAMENTO && (
                                <span className="h-1.5 w-1.5 bg-white rounded-full"></span>
                              )}
                            </button>

                            <span
                              className={`text-xs font-bold truncate ${t.status === StatusTopico.CONCLUIDO ? 'line-through text-slate-400' : 'text-slate-800'}`}
                              title={t.nome}
                            >
                              {t.nome}
                            </span>
                          </div>

                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleToggleStatus(t)}
                              className={`text-[9px] font-bold font-mono px-1.5 py-0.5 rounded uppercase tracking-wider border ${
                                t.status === StatusTopico.CONCLUIDO
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-250'
                                  : t.status === StatusTopico.EM_ANDAMENTO
                                  ? 'bg-blue-50 text-[#3B82F6] border-blue-200'
                                  : 'bg-slate-50 text-slate-400 border-slate-200'
                              } cursor-pointer`}
                            >
                              {t.status === StatusTopico.CONCLUIDO
                                ? 'Concluído'
                                : t.status === StatusTopico.EM_ANDAMENTO
                                ? 'Andamento'
                                : 'A Fazer'}
                            </button>

                            <button
                              onClick={() => handleDeleteTopic(t.id)}
                              className="p-1 rounded text-slate-300 hover:text-rose-600 hover:bg-rose-50 transition"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-6 bg-slate-50 border border-dashed border-slate-200 rounded space-y-1">
                      <ClipboardList className="h-5 w-5 stroke-1 text-slate-300" />
                      <p className="text-[11px] font-bold text-slate-700">Nenhum tópico cadastrado nesta disciplina</p>
                      <p className="text-[10px] text-slate-400">Adicione um assunto ao lado para começar seu controle.</p>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="bg-white border border-slate-200 rounded-lg p-12 text-center shadow-sm space-y-3">
              <FolderOpen className="h-10 w-10 text-slate-300 stroke-1 mx-auto" />
              <div className="space-y-1">
                <p className="font-bold text-slate-700 text-sm">Nenhuma disciplina cadastrada</p>
                <p className="text-xs text-slate-400">Crie disciplinas no menu ao lado para poder gerenciar seus editais verticalizados.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

