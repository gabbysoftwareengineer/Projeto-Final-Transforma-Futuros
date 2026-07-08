import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Clock,
  CheckCircle,
  Layers,
  AlertTriangle,
  Flame,
  ArrowUpRight,
  TrendingUp,
  Award,
  HelpCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Cell,
} from 'recharts';
import { DashboardStats } from '../types';

interface DashboardData {
  stats: DashboardStats;
  horasPorDisciplina: { name: string; hours: number }[];
  progressoEdital: { name: string; total: number; concluido: number; percentage: number }[];
  questoesPorDisciplina: { name: string; total: number; acertos: number; erros: number; percentage: number }[];
  sessoesPorDia: { date: string; hours: number }[];
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/dashboard');
      if (response.ok) {
        const json = await response.json();
        setData(json);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-sm text-slate-500 font-medium">Carregando métricas de desempenho...</p>
        </div>
      </div>
    );
  }

  const stats = data?.stats || {
    horasEstudadas: 0,
    percentualEdital: 0,
    flashcards: 0,
    erros: 0,
    totalQuestoes: 0,
    acertosQuestoes: 0,
    errosQuestoes: 0,
    percentualAcertos: 0
  };
  const horasPorDisciplina = data?.horasPorDisciplina || [];
  const progressoEdital = data?.progressoEdital || [];
  const sessoesPorDia = data?.sessoesPorDia || [];
  const questoesPorDisciplina = data?.questoesPorDisciplina || [];

  const BAR_COLORS = ['#3B82F6', '#1E3A8A', '#10B981', '#F59E0B', '#EF4444', '#6366F1'];

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#1E3A8A] tracking-tight">Dashboard de Desempenho</h2>
          <p className="text-xs text-slate-500 mt-0.5">Gere metas de excelência e acompanhe sua evolução para aprovação.</p>
        </div>
        <div className="flex items-center space-x-3 bg-white border border-slate-200 rounded-lg p-3 max-w-md">
          <Award className="h-6 w-6 text-[#3B82F6] flex-shrink-0" />
          <div className="text-xs">
            <h5 className="font-bold text-[#1E3A8A]">Educação de Qualidade (ODS 4)</h5>
            <p className="text-slate-500 leading-relaxed mt-0.5">Ferramentas estruturadas democratizam o acesso e a alta performance no aprendizado.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.05 }}
          className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm hover:shadow-md transition flex items-center justify-between"
        >
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-500 font-mono tracking-wider uppercase">HORAS ESTUDADAS</p>
            <div className="flex items-baseline space-x-1">
              <span className="text-2xl font-bold text-[#1E3A8A] tracking-tight">{stats.horasEstudadas}h</span>
            </div>
            <div className="w-20 bg-slate-100 h-1 rounded-full overflow-hidden mt-1.5">
              <div className="bg-[#3B82F6] h-full" style={{ width: '75%' }}></div>
            </div>
          </div>
          <div className="p-2 bg-blue-50 text-[#3B82F6] rounded border border-blue-100">
            <Clock className="h-5 w-5" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.1 }}
          className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm hover:shadow-md transition flex items-center justify-between"
        >
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-500 font-mono tracking-wider uppercase">PROGRESSO EDITAL</p>
            <div className="flex items-baseline space-x-1">
              <span className="text-2xl font-bold text-emerald-600 tracking-tight">{stats.percentualEdital}%</span>
            </div>
            <div className="w-20 bg-slate-100 h-1 rounded-full overflow-hidden mt-1.5">
              <div
                className="bg-emerald-500 h-full transition-all duration-500"
                style={{ width: `${stats.percentualEdital}%` }}
              ></div>
            </div>
          </div>
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded border border-emerald-100">
            <CheckCircle className="h-5 w-5" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.12 }}
          className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm hover:shadow-md transition flex items-center justify-between"
        >
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-500 font-mono tracking-wider uppercase">QUESTÕES FEITAS</p>
            <div className="flex items-baseline space-x-1">
              <span className="text-2xl font-bold text-indigo-650 tracking-tight text-indigo-600">{stats.totalQuestoes}</span>
            </div>
            <p className="text-[9px] text-slate-400 font-mono mt-0.5">{stats.acertosQuestoes} acertos / {stats.errosQuestoes} erros</p>
          </div>
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded border border-indigo-100">
            <HelpCircle className="h-5 w-5" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.14 }}
          className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm hover:shadow-md transition flex items-center justify-between"
        >
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-500 font-mono tracking-wider uppercase">TAXA DE ACERTO</p>
            <div className="flex items-baseline space-x-1">
              <span className={`text-2xl font-bold tracking-tight ${
                stats.percentualAcertos >= 70 ? 'text-emerald-600' : stats.percentualAcertos >= 50 ? 'text-amber-500' : 'text-red-500'
              }`}>{stats.percentualAcertos}%</span>
            </div>
            <div className="w-20 bg-slate-100 h-1 rounded-full overflow-hidden mt-1.5">
              <div
                className={`h-full transition-all duration-500 ${
                  stats.percentualAcertos >= 70 ? 'bg-emerald-500' : stats.percentualAcertos >= 50 ? 'bg-amber-400' : 'bg-red-400'
                }`}
                style={{ width: `${stats.percentualAcertos}%` }}
              ></div>
            </div>
          </div>
          <div className={`p-2 rounded border ${
            stats.percentualAcertos >= 70 ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : stats.percentualAcertos >= 50 ? 'bg-amber-50 text-amber-500 border-amber-100' : 'bg-red-50 text-red-500 border-red-100'
          }`}>
            <TrendingUp className="h-5 w-5" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.16 }}
          className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm hover:shadow-md transition flex items-center justify-between"
        >
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-500 font-mono tracking-wider uppercase">FLASHCARDS</p>
            <div className="flex items-baseline space-x-1">
              <span className="text-2xl font-bold text-[#3B82F6] tracking-tight">{stats.flashcards}</span>
            </div>
            <div className="w-20 bg-slate-100 h-1 rounded-full overflow-hidden mt-1.5">
              <div className="bg-[#3B82F6] h-full" style={{ width: '85%' }}></div>
            </div>
          </div>
          <div className="p-2 bg-blue-50 text-[#3B82F6] rounded border border-blue-150">
            <Layers className="h-5 w-5" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.18 }}
          className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm hover:shadow-md transition flex items-center justify-between"
        >
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-500 font-mono tracking-wider uppercase">CADERNO ERROS</p>
            <div className="flex items-baseline space-x-1">
              <span className="text-2xl font-bold text-red-500 tracking-tight">{stats.erros}</span>
            </div>
            <div className="w-20 bg-slate-100 h-1 rounded-full overflow-hidden mt-1.5">
              <div className="bg-red-400 h-full" style={{ width: '40%' }}></div>
            </div>
          </div>
          <div className="p-2 bg-red-50 text-red-500 rounded border border-red-150">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25, delay: 0.25 }}
          className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm space-y-3"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-850">Evolução Semanal</h3>
              <p className="text-[11px] text-slate-400">Tempo de estudo diário registrado na última semana.</p>
            </div>
            <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded uppercase tracking-wider font-mono">Últimos 7 Dias</span>
          </div>

          <div className="h-64 w-full">
            {sessoesPorDia.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sessoesPorDia} margin={{ top: 10, right: 15, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                    formatter={(value: any) => [`${value} horas`, 'Tempo Estudado']}
                  />
                  <Line
                    type="monotone"
                    dataKey="hours"
                    stroke="#3B82F6"
                    strokeWidth={2.5}
                    dot={{ r: 3, strokeWidth: 1 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-1.5 py-6 bg-slate-50/50 rounded border border-dashed border-slate-200">
                <Clock className="h-6 w-6 stroke-1 text-slate-300" />
                <p className="text-xs font-semibold">Nenhuma sessão completada recentemente.</p>
                <p className="text-[10px]">As horas serão preenchidas ao concluir estudos no Pomodoro!</p>
              </div>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25, delay: 0.3 }}
          className="bg-white border border-slate-200 p-4 rounded-lg shadow-sm space-y-3"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-850">Horas por Disciplina</h3>
              <p className="text-[11px] text-slate-400">Total acumulado de carga horária por matéria.</p>
            </div>
            <ArrowUpRight className="h-4.5 w-4.5 text-slate-450" />
          </div>

          <div className="h-64 w-full">
            {horasPorDisciplina.length > 0 && horasPorDisciplina.some(h => h.hours > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={horasPorDisciplina} margin={{ top: 10, right: 15, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                    formatter={(value: any) => [`${value} horas`, 'Tempo Estudado']}
                  />
                  <Bar dataKey="hours" radius={[3, 3, 0, 0]}>
                    {horasPorDisciplina.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-1.5 py-6 bg-slate-50/50 rounded border border-dashed border-slate-200">
                <Layers className="h-6 w-6 stroke-1 text-slate-300" />
                <p className="text-xs font-semibold">Nenhum tempo registrado para as disciplinas existentes.</p>
                <p className="text-[10px]">Experimente usar o Pomodoro para registrar seus estudos!</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white border border-slate-200 p-4 rounded-lg shadow-sm space-y-3">
          <div>
            <h3 className="text-base font-bold text-slate-850">Status dos Editais Verticalizados</h3>
            <p className="text-[11px] text-slate-400">Progresso de conclusão dos tópicos em todas as disciplinas registradas.</p>
          </div>

          <div className="space-y-2.5">
            {progressoEdital.length > 0 ? (
              progressoEdital.map((dis, index) => (
                <div key={dis.name} className="flex flex-col space-y-1 p-2.5 rounded hover:bg-slate-50 transition border border-slate-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: BAR_COLORS[index % BAR_COLORS.length] }}
                      ></span>
                      <h4 className="text-xs font-bold text-slate-700">{dis.name}</h4>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                      {dis.concluido}/{dis.total} tópicos ({dis.percentage}%)
                    </span>
                  </div>

                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${dis.percentage}%`,
                        backgroundColor: BAR_COLORS[index % BAR_COLORS.length],
                      }}
                    ></div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 py-4 text-center">Nenhuma disciplina registrada no sistema. Crie sua primeira disciplina para mapear o edital!</p>
            )}
          </div>
        </div>

        <div className="bg-[#1E3A8A] text-white p-5 rounded-lg shadow-lg flex flex-col justify-between">
          <div className="space-y-3">
            <span className="text-[9px] bg-white/20 text-white font-mono font-bold px-2 py-0.5 rounded uppercase tracking-wider">DICA DE ESTUDO ODS 4</span>
            <h4 className="text-base font-bold tracking-tight leading-snug">Metodologia Científica e Estudo Ativo</h4>
            <p className="text-xs text-slate-200 leading-relaxed font-normal">
              Mapear erros no <strong className="font-bold text-[#3B82F6]">Caderno de Erros</strong> e rotacionar disciplinas com o <strong className="font-bold text-[#3B82F6]">Cronograma</strong> evita a curva de esquecimento, fortalecendo a rede de conexões neurais. O método <strong className="font-bold text-[#3B82F6]">Pomodoro</strong> assegura vigor físico e mental.
            </p>
          </div>
          <div className="border-t border-blue-900 mt-4 pt-2.5 flex items-center justify-between text-[10px] text-white/60 font-mono">
            <span>Planejamento Concurseiro</span>
            <span className="text-emerald-400 font-bold">100% Organizado</span>
          </div>
        </div>
      </div>
    </div>
  );
}

