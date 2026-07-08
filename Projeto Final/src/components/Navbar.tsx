import {
  GraduationCap,
  Trophy,
  Clock,
  User,
  LogOut,
  Timer,
  Play,
  Pause,
  RotateCcw,
  ListTodo
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useStudy, Mode } from './StudyContext';

interface NavbarProps {
  userEmail: string;
}

export default function Navbar({ userEmail }: NavbarProps) {
  const [time, setTime] = useState(new Date());

  const {
    secondsLeft,
    isPlaying,
    mode,
    togglePlay,
    resetTimer,
    percentualEdital,
    totalTopicos,
    topicosConcluidos
  } = useStudy();

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatSecondsLeft = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getModeLabel = (currentMode: Mode) => {
    if (currentMode === Mode.ESTUDO) return 'Foco';
    if (currentMode === Mode.PAUSA_CURTA) return 'Pausa';
    return 'Descanso';
  };

  const getModeBgColor = (currentMode: Mode) => {
    if (currentMode === Mode.ESTUDO) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (currentMode === Mode.PAUSA_CURTA) return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-blue-50 text-blue-700 border-blue-200';
  };

  return (
    <header id="app-navbar" className="h-16 border-b border-slate-200 bg-white sticky top-0 z-40 px-4 md:px-6 flex items-center justify-between shrink-0">
      <div className="flex items-center space-x-2 md:space-x-3">
        <div className="bg-[#3B82F6] text-white p-1.5 rounded flex items-center justify-center font-bold text-sm md:text-base shadow-sm">
          A+
        </div>
        <div className="leading-tight">
          <h1 className="font-display font-bold text-base md:text-lg text-slate-800 tracking-tight flex items-center gap-0.5">
            Aprova<span className="text-[#3B82F6]">+</span>
          </h1>
          <p className="text-[8px] md:text-[9px] text-slate-400 font-mono tracking-wider">Métricas de Sucesso</p>
        </div>

        <div className="hidden lg:flex items-center space-x-1.5 px-2 py-0.5 bg-green-50 text-green-700 text-[10px] font-semibold rounded border border-green-200 ml-4 font-mono uppercase tracking-wide">
          <span>ODS 4: Educação</span>
        </div>
      </div>

      <div className="flex items-center space-x-3 md:space-x-6 mx-2 max-w-[50%] md:max-w-xl flex-1 justify-end md:justify-center">
        <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200/80 rounded-lg px-2.5 py-1.5 shrink-0 max-w-full">
          <ListTodo className="h-3.5 w-3.5 text-slate-500 shrink-0" />
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] text-slate-500 font-mono leading-none hidden sm:inline uppercase font-bold">
              Progresso do Edital
            </span>
            <div className="flex items-center space-x-1.5 md:space-x-2 font-semibold">
              <span className="text-[11px] md:text-xs text-slate-700 tracking-tight whitespace-nowrap">
                {percentualEdital}% <span className="text-[9px] text-slate-400 font-normal hidden md:inline">({topicosConcluidos}/{totalTopicos || 0})</span>
              </span>
              <div className="w-12 md:w-20 bg-slate-200 h-1.5 rounded-full overflow-hidden mt-0.5 shrink-0">
                <div
                  className="bg-[#3B82F6] h-full transition-all duration-300"
                  style={{ width: `${percentualEdital}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className={`flex items-center space-x-1.5 md:space-x-2 px-2.5 py-1 rounded-lg border text-xs font-semibold ${getModeBgColor(mode)}`}>
          <Timer className="h-3.5 w-3.5 shrink-0 animate-pulse" />
          <div className="flex flex-col leading-none">
            <span className="text-[8px] font-bold text-slate-400 uppercase hidden md:inline">
              Pomodoro ({getModeLabel(mode)})
            </span>
            <span className="font-mono text-xs md:text-sm font-bold tracking-tight">
              {formatSecondsLeft(secondsLeft)}
            </span>
          </div>

          <div className="hidden sm:flex items-center space-x-1 border-l border-slate-200/50 pl-1.5 ml-1">
            <button
              onClick={togglePlay}
              className="p-1 hover:bg-slate-200/40 rounded transition cursor-pointer"
              title={isPlaying ? 'Pausar' : 'Iniciar'}
            >
              {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            </button>
            <button
              onClick={resetTimer}
              className="p-1 hover:bg-slate-200/40 rounded transition cursor-pointer"
              title="Reiniciar"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-1.5 md:space-x-3 flex-shrink-0">
        <div className="hidden md:flex items-center space-x-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded text-slate-755 text-xs font-mono">
          <Clock className="h-3.5 w-3.5 text-slate-400" />
          <span>{formatTime(time)}</span>
        </div>

        <div className="flex items-center space-x-2 px-1.5 py-1 md:px-2 bg-slate-50 border border-slate-200 rounded">
          <div className="h-6 w-6 md:h-7 md:w-7 bg-slate-200 text-[#3B82F6] flex items-center justify-center rounded font-bold text-xs uppercase shrink-0">
            {userEmail ? userEmail.slice(0, 2).toUpperCase() : 'U'}
          </div>
          <div className="hidden md:block text-left">
            <h4 className="text-[10px] md:text-xs font-bold text-slate-800 leading-tight">Estudante</h4>
            <p className="text-[9px] text-slate-500 font-mono tracking-tight leading-none truncate max-w-[80px]">{userEmail}</p>
          </div>
        </div>

        <button
          onClick={() => {
            if (confirm('Tem certeza que deseja sair do Aprova+?')) {
              localStorage.removeItem('user_email');
              window.location.reload();
            }
          }}
          className="p-1.5 md:p-2 border border-slate-200 bg-slate-50 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded transition duration-150 cursor-pointer"
          title="Sair do Sistema"
        >
          <LogOut className="h-3.5 w-3.5 md:h-4 md:w-4" />
        </button>
      </div>
    </header>
  );
}

