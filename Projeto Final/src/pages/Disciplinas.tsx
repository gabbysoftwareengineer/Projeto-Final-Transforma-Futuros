
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FolderKanban,
  Plus,
  Trash2,
  Edit3,
  AlertTriangle,
  X,
  PlusCircle,
  FolderOpen,
} from 'lucide-react';
import { Disciplina } from '../types';
import { useStudy } from '../components/StudyContext';

export default function Disciplinas() {
  const { refreshProgresso } = useStudy();
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [loading, setLoading] = useState(true);
  const [nome, setNome] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNome, setEditNome] = useState('');

  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchDisciplinas = async () => {
    try {
      const response = await fetch('/api/disciplinas');
      if (response.ok) {
        const data = await response.json();
        setDisciplinas(data);
      }
    } catch (e) {
      console.error('Error fetching disciplinas:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDisciplinas();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return;

    try {
      const response = await fetch('/api/disciplinas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: nome.trim() }),
      });
      if (response.ok) {
        setNome('');
        await fetchDisciplinas();
        await refreshProgresso();
      }
    } catch (e) {
      console.error('Error creating disciplina:', e);
    }
  };

  const handleEditInit = (dis: Disciplina) => {
    setEditingId(dis.id);
    setEditNome(dis.nome);
  };

  const handleEditSave = async (id: string) => {
    if (!editNome.trim()) return;
    try {
      const response = await fetch(`/api/disciplinas/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: editNome.trim() }),
      });
      if (response.ok) {
        setEditingId(null);
        await fetchDisciplinas();
        await refreshProgresso();
      }
    } catch (e) {
      console.error('Error updating dsciplina:', e);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/disciplinas/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setDeleteId(null);
        await fetchDisciplinas();
        await refreshProgresso();
      }
    } catch (e) {
      console.error('Error deleting disciplina:', e);
    }
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      <div className="pb-4 border-b border-slate-200">
        <h2 className="text-2xl font-display font-bold text-[#1E3A8A] tracking-tight">Gestão de Disciplinas</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Registre e gerencie as matérias cobradas em seu concurso. Excluir uma disciplina apaga todos os tópicos, flashcards, cronograma e caderno de erros relacionados.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm h-fit">
          <div className="flex items-center space-x-2.5 mb-3.5">
            <PlusCircle className="h-4.5 w-4.5 text-[#3B82F6]" />
            <h3 className="text-sm font-bold text-[#1E3A8A] uppercase tracking-wide">Nova Disciplina</h3>
          </div>

          <form onSubmit={handleCreate} className="space-y-3.5">
            <div>
              <label htmlFor="nome" className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Nome da Disciplina
              </label>
              <input
                id="nome"
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: Direito Administrativo, RLM..."
                className="w-full text-sm border border-slate-200 px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6] bg-slate-50"
              />
            </div>
            <button
              type="submit"
              disabled={!nome.trim()}
              className="w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white font-bold text-xs py-2 px-3 rounded-md shadow-sm disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none transition duration-150 flex items-center justify-center space-x-1.5 cursor-pointer uppercase tracking-wider"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Adicionar Disciplina</span>
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center space-x-2.5">
              <FolderKanban className="h-4.5 w-4.5 text-slate-400" />
              <h3 className="text-sm font-bold text-[#1E3A8A] uppercase tracking-wide">Disciplinas Cadastradas</h3>
            </div>
            <span className="text-[10px] bg-slate-100 font-bold font-mono text-slate-700 px-2 py-0.5 rounded">
              TOTAL: {disciplinas.length}
            </span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#3B82F6]"></div>
            </div>
          ) : disciplinas.length > 0 ? (
            <div className="overflow-x-auto border border-slate-200 rounded">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-mono text-[10px] uppercase tracking-wider border-b border-slate-200">
                    <th className="px-4 py-2.5">Nome da Disciplina</th>
                    <th className="px-4 py-2.5 text-center w-24">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {disciplinas.map((dis) => (
                    <tr key={dis.id} className="hover:bg-slate-50/50 transition">
                      <td className="px-4 py-2.5">
                        {editingId === dis.id ? (
                          <div className="flex items-center space-x-2">
                            <input
                              type="text"
                              value={editNome}
                              onChange={(e) => setEditNome(e.target.value)}
                              className="border border-slate-200 rounded px-2 py-1 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20"
                            />
                            <button
                              onClick={() => handleEditSave(dis.id)}
                              className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] px-2 py-1 rounded font-bold cursor-pointer uppercase tracking-wider"
                            >
                              Salvar
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="bg-slate-100 text-slate-600 border border-slate-200 text-[10px] px-2 py-1 rounded cursor-pointer uppercase tracking-wider"
                            >
                              Cancelar
                            </button>
                          </div>
                        ) : (
                          <div className="font-bold text-slate-800">{dis.nome}</div>
                        )}
                      </td>
                      <td className="px-4 py-2 text-center w-24">
                        <div className="flex items-center justify-center space-x-1.5">
                          <button
                            onClick={() => handleEditInit(dis)}
                            className="p-1 rounded text-slate-400 hover:text-[#3B82F6] hover:bg-blue-50 transition"
                            title="Editar nome"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeleteId(dis.id)}
                            className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                            title="Excluir"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-slate-400 space-y-2 py-12 bg-slate-50/50 rounded-lg border border-dashed border-slate-200">
              <FolderOpen className="h-8 w-8 text-slate-300 stroke-1" />
              <div className="text-center">
                <p className="text-xs font-bold text-slate-700">Nenhuma disciplina cadastrada</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Utilize o painel lateral para registrar suas matérias.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {deleteId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="bg-white rounded-lg max-w-sm w-full border border-slate-200 shadow-xl p-5 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-red-500"></div>

              <div className="flex items-start justify-between">
                <div className="p-2 bg-red-50 text-red-500 rounded border border-red-100">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <button
                  onClick={() => setDeleteId(null)}
                  className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-50 transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 space-y-1.5">
                <h3 className="text-base font-bold text-slate-900 leading-tight">Confirmar exclusão?</h3>
                <p className="text-xs text-slate-500 leading-relaxed font-normal">
                  Atenção: ao excluir esta disciplina, <strong className="font-bold text-slate-700">todos os dados vinculados</strong> (tópicos do edital verticalizado, flashcards, caderno de erros, cronograma semanal e sessões estudadas) serão <strong className="font-bold text-rose-600">excluídos permanentemente</strong>. Esta mudança não pode ser desfeita.
                </p>
              </div>

              <div className="flex items-center space-x-2 mt-5">
                <button
                  onClick={() => setDeleteId(null)}
                  className="flex-1 border border-slate-200 text-slate-600 font-bold text-xs py-2 rounded-md hover:bg-slate-50 transition uppercase tracking-wider cursor-pointer"
                >
                  Voltar
                </button>
                <button
                  onClick={() => deleteId && handleDelete(deleteId)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-2 rounded-md shadow-sm transition uppercase tracking-wider cursor-pointer"
                >
                  Excluir tudo
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

