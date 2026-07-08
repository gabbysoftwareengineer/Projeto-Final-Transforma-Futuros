
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  FolderOpen,
  CalendarCheck,
} from 'lucide-react';
import { Disciplina, Cronograma } from '../types';

export default function Schedule() {
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [cronogramas, setCronogramas] = useState<Cronograma[]>([]);
  const [loading, setLoading] = useState(true);

  const [disciplinaId, setDisciplinaId] = useState('');
  const [diaSemana, setDiaSemana] = useState('Segunda');
  const [horaInicio, setHoraInicio] = useState('08:00');
  const [horaFim, setHoraFim] = useState('10:00');

  const diasOrdenados = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

  const fetchData = async () => {
    try {
      setLoading(true);
      const [resDis, resCron] = await Promise.all([
        fetch('/api/disciplinas'),
        fetch('/api/cronogramas'),
      ]);

      if (resDis.ok && resCron.ok) {
        const dJson = await resDis.json();
        const cJson = await resCron.json();
        setDisciplinas(dJson);
        setCronogramas(cJson);

        if (dJson.length > 0 && !disciplinaId) {
          setDisciplinaId(dJson[0].id);
        }
      }
    } catch (e) {
      console.error('Error fetching schedule data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disciplinaId) return;

    try {
      const response = await fetch('/api/cronogramas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          disciplinaId,
          diaSemana,
          horaInicio,
          horaFim,
        }),
      });

      if (response.ok) {
        fetchData();
      }
    } catch (e) {
      console.error('Error creating schedule entry:', e);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/cronogramas/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        fetchData();
      }
    } catch (e) {
      console.error('Error deleting schedule entry:', e);
    }
  };

  const getDisName = (id: string) => {
    return disciplinas.find(d => d.id === id)?.nome || 'Disciplina Excluída';
  };

  const colors = [
    'border-blue-200 bg-blue-50/50 text-blue-700 hover:bg-blue-50',
    'border-pink-200 bg-pink-50/50 text-pink-700 hover:bg-pink-50',
    'border-purple-200 bg-purple-50/50 text-purple-700 hover:bg-purple-50',
    'border-teal-200 bg-teal-50/50 text-teal-700 hover:bg-teal-50',
    'border-amber-200 bg-amber-50/50 text-amber-700 hover:bg-amber-50',
    'border-rose-200 bg-rose-50/50 text-rose-700 hover:bg-rose-50',
  ];

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      <div className="pb-4 border-b border-slate-200">
        <h2 className="text-2xl font-display font-bold text-[#1E3A8A] tracking-tight">Cronograma de Estudos</h2>
        <p className="text-xs text-slate-500 mt-0.5">Organize sua rotina semanal de estudos de forma eficiente e estruturada.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm h-fit">
          <div className="flex items-center space-x-2 mb-3">
            <Plus className="h-4.5 w-4.5 text-[#3B82F6]" />
            <h3 className="text-sm font-bold text-[#1E3A8A] uppercase tracking-wide">Novo Horário</h3>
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
                  Dia de Estudo
                </label>
                <select
                  value={diaSemana}
                  onChange={(e) => setDiaSemana(e.target.value)}
                  className="w-full text-xs border border-slate-200 px-2.5 py-2 rounded-md bg-slate-50 focus:outline-none text-slate-700 font-bold"
                >
                  {diasOrdenados.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Início
                  </label>
                  <input
                    type="time"
                    value={horaInicio}
                    onChange={(e) => setHoraInicio(e.target.value)}
                    className="w-full text-xs border border-slate-200 px-2 py-1.5 rounded-md bg-slate-50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Término
                  </label>
                  <input
                    type="time"
                    value={horaFim}
                    onChange={(e) => setHoraFim(e.target.value)}
                    className="w-full text-xs border border-slate-200 px-2 py-1.5 rounded-md bg-slate-50 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white font-bold text-xs py-2 px-3 rounded-md shadow-sm transition duration-150 flex items-center justify-center space-x-1.5 cursor-pointer uppercase tracking-wider"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Salvar Horário</span>
              </button>
            </form>
          ) : (
            <p className="text-xs text-slate-400 py-4 leading-relaxed font-sans font-normal">
              Você precisa cadastrar pelo menos uma <strong className="font-bold text-[#1E3A8A]">Disciplina</strong> no painel de disciplinas antes de poder criar o cronograma semanal.
            </p>
          )}
        </div>

        <div className="lg:col-span-3">
          {loading ? (
            <div className="flex bg-white items-center justify-center p-16 border border-slate-200 rounded-lg shadow-sm">
              <Calendar className="h-6 w-6 animate-spin text-[#3B82F6]" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-7 gap-2">
              {diasOrdenados.map((dia, idxDay) => {
                const slots = cronogramas
                  .filter(c => c.diaSemana === dia)

                  .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));

                return (
                  <div
                    key={dia}
                    className="bg-white border border-slate-200 rounded-lg p-3 shadow-sm space-y-2 min-h-[300px] flex flex-col"
                  >
                    <div className="pb-1.5 border-b border-slate-100 flex items-center justify-between">
                      <span className="font-bold text-[10px] uppercase tracking-wider text-[#1E3A8A]">
                        {dia.slice(0, 3)}
                      </span>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-50 text-slate-450 border border-slate-205">
                        {slots.length}
                      </span>
                    </div>

                    <div className="space-y-2 flex-1 select-none overflow-y-auto">
                      {slots.length > 0 ? (
                        slots.map((c, indexSlot) => (
                          <div
                            key={c.id}
                            className={`group relative p-2 rounded border transition flex flex-col justify-between ${
                              colors[(c.disciplinaId.charCodeAt(0) || 0) % colors.length]
                            }`}
                          >
                            <button
                              onClick={() => handleDelete(c.id)}
                              className="absolute top-1 right-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 p-1 md:p-0.5 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded shadow border border-slate-200 transition cursor-pointer"
                              title="Excluir do cronograma"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>

                            <h5 className="font-bold text-[10px] leading-snug pr-3 truncate text-slate-800">
                              {getDisName(c.disciplinaId)}
                            </h5>

                            <div className="flex items-center space-x-1 text-[8px] font-mono mt-1 pt-1 opacity-75">
                              <Clock className="h-2.5 w-2.5" />
                              <span>
                                {c.horaInicio} - {c.horaFim}
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center border border-dashed border-slate-100 bg-slate-50/25 rounded py-6">
                          <p className="text-[10px] text-slate-400 text-center uppercase tracking-wider font-mono font-bold">LIVRE</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

