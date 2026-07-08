
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Award,
  Flame,
  Share2,
  Trophy,
  TrendingUp,
  HelpCircle,
  Clock,
  Sparkles,
  User,
  Copy,
  Check,
  Star,
  Zap,
  Info,
  ChevronRight
} from 'lucide-react';
import { useStudy } from '../components/StudyContext';

interface RankingUser {
  email: string;
  name: string;
  minutos: number;
  totalQ: number;
  acertos: number;
  xp: number;
  isCurrentUser: boolean;
  position: number;
}

export default function Ranking() {
  const { disciplinas } = useStudy();
  const [rankingList, setRankingList] = useState<RankingUser[]>([]);
  const [loading, setLoading] = useState(true);

  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchRanking = async () => {
    setLoading(true);
    try {
      const email = localStorage.getItem('user_email') || 'default';
      const response = await fetch('/api/ranking', {
        headers: {
          'x-user-email': email
        }
      });
      if (response.ok) {
        const data = await response.json();
        setRankingList(data);
      }
    } catch (err) {
      console.error('Erro ao buscar ranking:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRanking();
  }, []);

  const currentUser = rankingList.find(u => u.isCurrentUser) || {
    name: 'Estudante Concurseiro (Você)',
    minutos: 0,
    totalQ: 0,
    acertos: 0,
    xp: 0,
    position: rankingList.length + 1
  };

  const calcLevel = (xp: number) => Math.floor(xp / 1000) + 1;
  const calcNextXp = (level: number) => level * 1000;
  const calcXpRangeProgress = (xp: number) => {
    const lvl = calcLevel(xp);
    const prevLvlXp = (lvl - 1) * 1000;
    const currentLvlProgress = xp - prevLvlXp;
    return Math.min(Math.round((currentLvlProgress / 1000) * 100), 100);
  };
  const getRankTitle = (xp: number) => {
    if (xp < 1000) return 'Concurseiro Aspirante 🌱';
    if (xp < 3000) return 'Mestre do Cronômetro ⏱️';
    if (xp < 6000) return 'Guerreiro do Edital ⚔️';
    if (xp < 10000) return 'Titã dos Concursos 👑';
    return 'Lenda da Aprovação 🚀';
  };

  const level = calcLevel(currentUser.xp);
  const nextLevelXpNeeded = calcNextXp(level);
  const progressPercent = calcXpRangeProgress(currentUser.xp);
  const accuracyRate = currentUser.totalQ > 0 ? Math.round((currentUser.acertos / currentUser.totalQ) * 100) : 0;

  const shareText = `🔥 MEU DESEMPENHO NO PLANEJAMENTO CONCURSEIRO 🔥

🏆 Ranking Geral: #${currentUser.position}ª Posição
📚 Nível de Estudo: Nível ${level} (${getRankTitle(currentUser.xp)})
⚡ Pontuação XP Acumulado: ${currentUser.xp} XP

📊 Estatísticas de Estudo:
⏱️ Horas Focadas: ${(currentUser.minutos / 60).toFixed(1)} horas
📝 Questões Resolvidas: ${currentUser.totalQ} questões
🎯 Taxa de Acerto Geral: ${accuracyRate}% de aproveitamento!

🎯 Educação de Qualidade e Organização Verticalizada! Bora aprovar! 💻🎓`;

  const copyShareText = () => {
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#1E3A8A] tracking-tight">Arena de Desempenho e Ranking</h2>
          <p className="text-xs text-slate-500 mt-0.5">Estude de forma ativa, acumule pontos de experiência (XP), e compartilhe suas conquistas!</p>
        </div>
        <button
          onClick={() => setShowShareModal(true)}
          className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-[#1E3A8A] hover:opacity-90 text-white font-medium text-xs px-4.5 py-2.5 rounded-lg transition duration-200 shadow-sm"
        >
          <Share2 className="h-4 w-4" />
          <span>Compartilhar Meu Desempenho</span>
        </button>
      </div>

      <div className="bg-gradient-to-br from-slate-900 via-[#1E3A8A] to-blue-900 text-white rounded-xl p-5 shadow-lg relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none">
          <Trophy className="h-48 w-48 text-white rotate-12" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center relative z-10">
          <div className="flex items-center space-x-4">
            <div className="h-16 w-16 rounded-full bg-white/15 border border-white/20 flex items-center justify-center relative">
              <User className="h-8 w-8 text-white" />
              <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-amber-400 border-2 border-[#1E3A8A] flex items-center justify-center text-xs text-slate-950 font-bold font-mono">
                {level}
              </div>
            </div>
            <div>
              <h3 className="font-display font-bold text-base tracking-tight">{currentUser.name}</h3>
              <p className="text-xs text-cyan-300 font-medium">{getRankTitle(currentUser.xp)}</p>
              <p className="text-[10px] text-slate-350 font-mono mt-0.5 font-bold uppercase tracking-wider">RECURSIVO COMPARTILHÁVEL</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-300 font-medium">Progresso para o Nível {level + 1}</span>
              <span className="font-mono font-bold text-cyan-300">{currentUser.xp} / {nextLevelXpNeeded} XP</span>
            </div>
            <div className="w-full bg-white/10 h-2.5 rounded-full overflow-hidden border border-white/5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full"
              />
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span>{level * 1000 - 1000} XP</span>
              <span>{progressPercent}% completado</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-white/5 border border-white/10 rounded-lg p-2.5 hover:bg-white/10 transition">
              <Clock className="h-4 w-4 mx-auto text-cyan-405 text-cyan-300 mb-0.5" />
              <p className="text-[9px] text-slate-300 font-mono uppercase tracking-wider">Horas</p>
              <p className="text-xs font-bold font-mono text-white">{(currentUser.minutos / 60).toFixed(1)}h</p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-lg p-2.5 hover:bg-white/10 transition">
              <HelpCircle className="h-4 w-4 mx-auto text-amber-305 text-amber-400 mb-0.5" />
              <p className="text-[9px] text-slate-300 font-mono uppercase tracking-wider">Questões</p>
              <p className="text-xs font-bold font-mono text-white">{currentUser.totalQ}</p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-lg p-2.5 hover:bg-white/10 transition">
              <Star className="h-4 w-4 mx-auto text-emerald-305 text-emerald-400 mb-0.5" />
              <p className="text-[9px] text-slate-300 font-mono uppercase tracking-wider">Rendimento</p>
              <p className="text-xs font-bold font-mono text-white">{accuracyRate}%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-205 p-4 rounded-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start space-x-3">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded flex-shrink-0">
            <Info className="h-5 w-5" />
          </div>
          <div className="text-xs">
            <h5 className="font-bold text-slate-755 font-display text-slate-700">Como funciona o cálculo de pontos de XP?</h5>
            <p className="text-slate-500 leading-relaxed mt-0.5">
              Sua pontuação de aprendizado é baseada no estudo ativo realizado no sistema:
              Sendo <strong className="text-blue-600">4 XP por Minuto Estudado</strong> no Pomodoro, <strong className="text-emerald-600">10 XP por Questão Feita</strong>, <strong className="font-bold text-[#1E3A8A]">15 XP Adicionais por Acerto</strong> e <strong className="text-indigo-650">50 XP por Tópico Concluído</strong> do Edital Verticalizado!
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-600 font-mono uppercase tracking-wider flex items-center space-x-2">
            <Trophy className="h-4.5 w-4.5 text-amber-500" />
            <span>Leaderboard Geral de Concurseiros</span>
          </h3>
          <span className="text-[10px] bg-blue-100 text-[#1E3A8A] font-bold px-2 py-0.5 rounded font-mono">
            Ambiente Compartilhado
          </span>
        </div>

        {loading ? (
          <div className="p-16 text-center text-slate-400 space-y-3">
            <svg className="animate-spin h-8 w-8 mx-auto text-blue-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <p className="text-xs font-medium">Compilando posições do ranking de usuários...</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {rankingList.map((user) => {
              const userLevel = calcLevel(user.xp);
              const userAccRate = user.totalQ > 0 ? Math.round((user.acertos / user.totalQ) * 100) : 0;

              return (
                <div
                  key={user.email}
                  className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 transition ${
                    user.isCurrentUser ? 'bg-blue-50/50 border-l-4 border-blue-600' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center space-x-4 w-full sm:w-auto">
                    <div className="flex-shrink-0 w-8 text-center font-mono font-bold text-sm">
                      {user.position === 1 ? (
                        <span className="text-2xl" title="1º Lugar 🥇">🥇</span>
                      ) : user.position === 2 ? (
                        <span className="text-2xl" title="2º Lugar 🥈">🥈</span>
                      ) : user.position === 3 ? (
                        <span className="text-2xl" title="3º Lugar 🥉">🥉</span>
                      ) : (
                        <span className="text-slate-400 font-mono font-bold">#{user.position}</span>
                      )}
                    </div>

                    <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-[#1E3A8A] font-bold text-xs relative">
                      {user.isCurrentUser ? (
                        <Zap className="h-5 w-5 text-blue-600" />
                      ) : (
                        <User className="h-5 w-5 text-slate-400" />
                      )}
                      <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-[#1E3A8A] text-white flex items-center justify-center text-[8px] font-bold font-mono">
                        {userLevel}
                      </span>
                    </div>

                    <div className="truncate">
                      <h4 className={`text-xs font-bold leading-none ${user.isCurrentUser ? 'text-blue-700' : 'text-slate-800'}`}>
                        {user.name}
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-1 font-mono">{getRankTitle(user.xp)}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto mt-3.5 sm:mt-0 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    <div className="flex items-center space-x-4 text-[10px] font-mono text-slate-500">
                      <div className="text-center" title="Total de minutos estudados">
                        <p className="text-slate-400 uppercase tracking-widest text-[8px]">Estudo</p>
                        <p className="font-bold text-slate-700">{(user.minutos / 60).toFixed(1)}h</p>
                      </div>

                      <div className="text-center" title="Questões respondidas e acertos">
                        <p className="text-slate-400 uppercase tracking-widest text-[8px]">Questões</p>
                        <p className="font-bold text-slate-700">{user.totalQ}q ({userAccRate}%)</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="inline-flex items-center space-x-1 font-mono font-bold text-xs bg-[#1E3A8A] text-white px-2.5 py-1 rounded-full">
                        <Flame className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
                        <span>{user.xp} XP</span>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-lg border border-slate-200 shadow-xl overflow-hidden max-w-md w-full"
            >
              <div className="bg-slate-50 border-b border-slate-200 px-5 py-4 flex items-center justify-between">
                <h3 className="font-display font-bold text-slate-700 text-sm flex items-center space-x-2">
                  <Sparkles className="h-4.5 w-4.5 text-blue-600" />
                  <span>Compartilhar Desempenho 🚀</span>
                </h3>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="p-1 hover:bg-slate-100 rounded transition text-slate-400"
                >
                  <Copy className="h-4 w-4" opacity={0} />
                  <span className="text-xs font-bold select-none cursor-pointer">X</span>
                </button>
              </div>

              <div className="p-5 space-y-4">
                <p className="text-xs text-slate-500 leading-relaxed">
                  Copie o texto de status formatado abaixo para compartilhar seu progresso de estudos e metas ODS 4 no WhatsApp, grupos de estudo ou redes sociais!
                </p>

                <div className="relative">
                  <textarea
                    readOnly
                    rows={8}
                    value={shareText}
                    className="w-full text-[11px] font-mono p-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none leading-relaxed text-slate-750"
                  />
                  <button
                    onClick={copyShareText}
                    className="absolute right-2.5 bottom-2.5 p-2 bg-[#1E3A8A] hover:opacity-90 text-white rounded transition shadow-md"
                    title="Copiar texto"
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {copied && (
                  <p className="text-center text-[10px] text-emerald-600 font-bold font-mono">
                    ✓ Texto copiado para a área de transferência!
                  </p>
                )}

                <div className="border border-dashed border-slate-250 p-4 rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 text-center space-y-2">
                  <Award className="h-8 w-8 text-amber-500 mx-auto" />
                  <h4 className="text-xs font-bold text-slate-750">{getRankTitle(currentUser.xp)}</h4>
                  <p className="text-[10px] text-slate-500">Nível {level} de Estudo • {currentUser.xp} XP • {accuracyRate}% Rendimento</p>
                </div>

                <div className="border-t border-slate-100 pt-3 flex items-center justify-end">
                  <button
                    onClick={() => setShowShareModal(false)}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-5 py-2.5 rounded transition shadow-sm"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

