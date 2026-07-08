
import { motion, AnimatePresence } from 'motion/react';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Coffee,
  CheckCircle,
  Trophy,
} from 'lucide-react';
import { useStudy, Mode } from '../components/StudyContext';

export default function Pomodoro() {
  const {
    secondsLeft,
    isPlaying,
    mode,
    selectedDisId,
    disciplinas,
    completedMinutes,
    showSuccessModal,
    togglePlay,
    resetTimer,
    changeMode,
    setSelectedDisId,
    setShowSuccessModal,
    simulateCompleteNow,
    durations,
    setCustomDuration,
  } = useStudy();

  const formatMinSec = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const totalDuration = durations[mode] || 1500;
  const elapsed = totalDuration - secondsLeft;
  const progressPercent = Math.min((elapsed / totalDuration) * 100, 100);

  const getDisName = (id: string) => {
    return disciplinas.find((d) => d.id === id)?.nome || 'Outras';
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto flex flex-col items-center">
      <div className="text-center space-y-1 pb-2">
        <h2 className="text-2xl font-display font-bold text-[#1E3A8A] tracking-tight">Cronômetro Pomodoro</h2>
        <p className="text-sm text-slate-500">Rotacione seu tempo de foco com intervalos inteligentes para descansar a mente.</p>
      </div>

      <div className="flex flex-wrap sm:flex-nowrap justify-center gap-1 sm:gap-0 bg-slate-100 p-1 rounded-lg border border-slate-200 max-w-full">
        <button
          onClick={() => changeMode(Mode.ESTUDO)}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-bold transition uppercase tracking-wide cursor-pointer ${
            mode === Mode.ESTUDO
              ? 'bg-white text-[#1E3A8A] shadow-sm border border-slate-200 animate-fade-in'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Timer className="h-3.5 w-3.5" />
          <span>Foco Estudo</span>
        </button>
        <button
          onClick={() => changeMode(Mode.PAUSA_CURTA)}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-bold transition uppercase tracking-wide cursor-pointer ${
            mode === Mode.PAUSA_CURTA
              ? 'bg-white text-blue-700 shadow-sm border border-slate-200 animate-fade-in'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Coffee className="h-3.5 w-3.5" />
          <span>Pausa Curta</span>
        </button>
        <button
          onClick={() => changeMode(Mode.PAUSA_LONGA)}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-bold transition uppercase tracking-wide cursor-pointer ${
            mode === Mode.PAUSA_LONGA
              ? 'bg-white text-emerald-700 shadow-sm border border-slate-200 animate-fade-in'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Coffee className="h-3.5 w-3.5" />
          <span>Pausa Longa</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 p-6 rounded-lg shadow-sm w-full max-w-md flex flex-col items-center space-y-5 relative overflow-hidden">
        {mode === Mode.ESTUDO && (
          <div className="w-full space-y-1.5 text-center pb-2 border-b border-slate-100">
            <span className="text-[10px] font-bold text-slate-400 font-mono tracking-widest uppercase">DISCIPLINA ATUAL DE ESTUDO</span>
            {disciplinas.length > 0 ? (
              <select
                value={selectedDisId}
                onChange={(e) => setSelectedDisId(e.target.value)}
                className="mx-auto block text-xs bg-slate-50 hover:bg-slate-100 border border-slate-200 font-bold text-slate-700 px-3 py-1.5 rounded-md focus:outline-none cursor-pointer tracking-wide"
              >
                {disciplinas.map(d => (
                  <option key={d.id} value={d.id}>{d.nome}</option>
                ))}
              </select>
            ) : (
              <p className="text-[10px] text-rose-500 font-bold uppercase">Nenhuma disciplina registrada. Crie uma no menu ao lado.</p>
            )}
          </div>
        )}

        <div className="relative w-48 h-48 flex items-center justify-center">
          <svg className="absolute w-full h-full -rotate-90" viewBox="0 0 192 192">
            <circle
              cx="96"
              cy="96"
              r="82"
              stroke="#f1f5f9"
              strokeWidth="8"
              fill="transparent"
            />
            <motion.circle
              cx="96"
              cy="96"
              r="82"
              stroke={mode === Mode.ESTUDO ? '#3B82F6' : mode === Mode.PAUSA_CURTA ? '#2563EB' : '#10B981'}
              strokeWidth="8"
              fill="transparent"
              strokeDasharray="515"
              animate={{ strokeDashoffset: 515 - (515 * progressPercent) / 100 }}
              transition={{ ease: 'easeOut', duration: 0.5 }}
              strokeLinecap="round"
            />
          </svg>

          <div className="text-center font-mono font-bold space-y-0.5 z-10">
            <span className="text-[9px] tracking-widest uppercase text-slate-400 block font-sans">
              {mode === Mode.ESTUDO ? 'Concentração' : 'Intervalo'}
            </span>
            <span className="text-4xl tracking-tighter text-[#1E3A8A] block">
              {formatMinSec(secondsLeft)}
            </span>
            <span className="text-[9px] tracking-wide text-slate-400 uppercase block font-sans font-bold mt-1">
              {isPlaying ? 'Em Execução' : 'Pausado'}
            </span>
          </div>
        </div>

        <div className="w-full bg-slate-50 border border-slate-100 rounded-lg p-3 space-y-2.5">
          <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 font-mono tracking-widest uppercase">
            <span>DURAÇÃO DO {mode === Mode.ESTUDO ? 'FOCO' : 'INTERVALO'}</span>
            <span className="text-[#3B82F6] font-extrabold">{Math.round(totalDuration / 60)} min</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 justify-center">
            {mode === Mode.ESTUDO && [15, 25, 30, 45, 50, 60].map((mins) => (
              <button
                key={mins}
                onClick={() => setCustomDuration(Mode.ESTUDO, mins)}
                className={`px-2.5 py-1 text-[11px] font-bold rounded transition border cursor-pointer select-none ${
                  Math.round(totalDuration / 60) === mins
                    ? 'bg-[#3B82F6] border-[#3B82F6] text-white shadow-sm font-sans'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-800 font-sans'
                }`}
              >
                {mins}m
              </button>
            ))}

            {mode === Mode.PAUSA_CURTA && [3, 5, 8, 10].map((mins) => (
              <button
                key={mins}
                onClick={() => setCustomDuration(Mode.PAUSA_CURTA, mins)}
                className={`px-2.5 py-1 text-[11px] font-bold rounded transition border cursor-pointer select-none ${
                  Math.round(totalDuration / 60) === mins
                    ? 'bg-blue-600 border-blue-600 text-white shadow-sm font-sans'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-800 font-sans'
                }`}
              >
                {mins}m
              </button>
            ))}

            {mode === Mode.PAUSA_LONGA && [10, 15, 20, 30, 45].map((mins) => (
              <button
                key={mins}
                onClick={() => setCustomDuration(Mode.PAUSA_LONGA, mins)}
                className={`px-2.5 py-1 text-[11px] font-bold rounded transition border cursor-pointer select-none ${
                  Math.round(totalDuration / 60) === mins
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm font-sans'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-800 font-sans'
                }`}
              >
                {mins}m
              </button>
            ))}
          </div>

          <div className="flex items-center justify-center space-x-1.5 pt-1 border-t border-slate-200/50">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider font-sans">Personalizar:</span>
            <input
              type="number"
              min="1"
              max="240"
              value={Math.round(totalDuration / 60)}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                if (val && val > 0 && val <= 240) {
                  setCustomDuration(mode, val);
                }
              }}
              className="w-14 text-center text-xs font-bold border border-slate-200 rounded px-1.5 py-0.5 bg-white text-slate-700 outline-none focus:border-[#3B82F6]"
            />
            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-widest font-bold">minutos</span>
          </div>
        </div>

        <div className="flex items-center space-x-3 w-full justify-center">
          <button
            onClick={resetTimer}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-md border border-slate-200 shadow-sm transition cursor-pointer"
            title="Recomeçar do início"
          >
            <RotateCcw className="h-4.5 w-4.5" />
          </button>

          <button
            onClick={togglePlay}
            className={`px-6 py-2.5 rounded-md font-bold flex items-center justify-center space-x-1.5 text-white shadow-sm cursor-pointer transition uppercase tracking-wider text-xs ${
              isPlaying
                ? 'bg-amber-500 hover:bg-amber-600'
                : 'bg-[#3B82F6] hover:bg-[#2563EB]'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="h-4.5 w-4.5 stroke-[2.5]" />
                <span>Pausar</span>
              </>
            ) : (
              <>
                <Play className="h-4.5 w-4.5 stroke-[2.5]" />
                <span>Iniciar</span>
              </>
            )}
          </button>

          {mode === Mode.ESTUDO && (
            <button
              onClick={simulateCompleteNow}
              className="p-2.5 bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-250 rounded-md shadow-sm transition cursor-pointer"
              title="Registrar 25 minutos imediatamente (Simular conclusão para ver fins de dashboard)"
            >
              <CheckCircle className="h-4.5 w-4.5 text-emerald-600" />
            </button>
          )}
        </div>

        {mode === Mode.ESTUDO && (
          <p className="text-[10px] text-slate-400 text-center leading-relaxed">
            💡 Dica: Use o botão de confirmação verde ao lado do play para <strong className="text-slate-500 font-bold">simular/registrar sua sessão de {Math.round(totalDuration / 60)} minutos instantaneamente</strong> e ver as horas no Dashboard aumentar!
          </p>
        )}
      </div>

      <AnimatePresence>
        {showSuccessModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-lg border border-slate-200 shadow-2xl p-5 max-w-sm w-full relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-[#3B82F6]"></div>

              <div className="flex justify-center mb-3">
                <div className="p-3.5 bg-slate-50 text-[#3B82F6] border border-slate-200 rounded-full animate-bounce">
                  <Trophy className="h-6 w-6" />
                </div>
              </div>

              <div className="text-center space-y-1.5">
                <h3 className="text-base font-bold text-[#1E3A8A]">Sessão Salva com Sucesso!</h3>
                <p className="text-xs text-slate-500 leading-relaxed px-1">
                  Incrível trabalho! Foram registrados <strong className="font-bold text-slate-700">{completedMinutes} minutos</strong> estudados na disciplina de{' '}
                  <strong className="font-bold text-[#1E3A8A]">{getDisName(selectedDisId)}</strong>.
                </p>
              </div>

              <button
                onClick={() => setShowSuccessModal(false)}
                className="w-full bg-[#3B82F6] hover:bg-[#2563EB] text-white font-bold text-xs py-2.5 rounded-md mt-5 transition duration-150 cursor-pointer uppercase tracking-wider"
              >
                Continuar Estudando
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

