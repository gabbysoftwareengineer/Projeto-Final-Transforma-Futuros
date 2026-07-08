import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Disciplina } from '../types';

export enum Mode {
  ESTUDO = 'ESTUDO',
  PAUSA_CURTA = 'PAUSA_CURTA',
  PAUSA_LONGA = 'PAUSA_LONGA',
}

export const DURATIONS = {
  [Mode.ESTUDO]: 1500,
  [Mode.PAUSA_CURTA]: 300,
  [Mode.PAUSA_LONGA]: 900,
};

interface StudyContextType {

  secondsLeft: number;
  isPlaying: boolean;
  mode: Mode;
  selectedDisId: string;
  disciplinas: Disciplina[];
  completedMinutes: number;
  showSuccessModal: boolean;
  togglePlay: () => void;
  resetTimer: () => void;
  changeMode: (newMode: Mode) => void;
  setSelectedDisId: (id: string) => void;
  setShowSuccessModal: (show: boolean) => void;
  completeSession: () => Promise<void>;
  simulateCompleteNow: () => Promise<void>;

  durations: Record<Mode, number>;
  setCustomDuration: (mode: Mode, minutes: number) => void;

  percentualEdital: number;
  totalTopicos: number;
  topicosConcluidos: number;
  refreshProgresso: () => Promise<void>;
}

const StudyContext = createContext<StudyContextType | undefined>(undefined);

export function useStudy() {
  const context = useContext(StudyContext);
  if (!context) {
    throw new Error('useStudy deve ser usado dentro de um StudyProvider');
  }
  return context;
}

export function StudyProvider({ children }: { children: React.ReactNode }) {

  const [durations, setDurationsState] = useState<Record<Mode, number>>(() => {
    const savedEstudo = localStorage.getItem('pomodoro_duration_estudo');
    const savedPausaCurta = localStorage.getItem('pomodoro_duration_pausa_curta');
    const savedPausaLonga = localStorage.getItem('pomodoro_duration_pausa_longa');
    return {
      [Mode.ESTUDO]: savedEstudo ? parseInt(savedEstudo, 10) : 1500,
      [Mode.PAUSA_CURTA]: savedPausaCurta ? parseInt(savedPausaCurta, 10) : 300,
      [Mode.PAUSA_LONGA]: savedPausaLonga ? parseInt(savedPausaLonga, 10) : 900,
    };
  });

  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    const saved = localStorage.getItem('pomodoro_seconds_left');
    if (saved) return parseInt(saved, 10);

    const savedEstudo = localStorage.getItem('pomodoro_duration_estudo');
    const savedPausaCurta = localStorage.getItem('pomodoro_duration_pausa_curta');
    const savedPausaLonga = localStorage.getItem('pomodoro_duration_pausa_longa');
    const activeMode = (localStorage.getItem('pomodoro_mode') as Mode) || Mode.ESTUDO;
    if (activeMode === Mode.ESTUDO) return savedEstudo ? parseInt(savedEstudo, 10) : 1500;
    if (activeMode === Mode.PAUSA_CURTA) return savedPausaCurta ? parseInt(savedPausaCurta, 10) : 300;
    return savedPausaLonga ? parseInt(savedPausaLonga, 10) : 900;
  });

  const [isPlaying, setIsPlaying] = useState<boolean>(() => {
    const saved = localStorage.getItem('pomodoro_is_playing');
    return saved === 'true';
  });

  const [mode, setMode] = useState<Mode>(() => {
    const saved = localStorage.getItem('pomodoro_mode');
    return (saved as Mode) || Mode.ESTUDO;
  });

  const setCustomDuration = (targetMode: Mode, minutes: number) => {
    const seconds = minutes * 60;
    setDurationsState((prev) => {
      const updated = {
        ...prev,
        [targetMode]: seconds,
      };
      if (targetMode === Mode.ESTUDO) localStorage.setItem('pomodoro_duration_estudo', seconds.toString());
      if (targetMode === Mode.PAUSA_CURTA) localStorage.setItem('pomodoro_duration_pausa_curta', seconds.toString());
      if (targetMode === Mode.PAUSA_LONGA) localStorage.setItem('pomodoro_duration_pausa_longa', seconds.toString());
      return updated;
    });

    setIsPlaying(false);
    setMode(targetMode);
    setSecondsLeft(seconds);
  };

  const [selectedDisId, setSelectedDisId] = useState<string>(() => {
    return localStorage.getItem('pomodoro_selected_dis_id') || '';
  });

  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [completedMinutes, setCompletedMinutes] = useState(25);

  const [percentualEdital, setPercentualEdital] = useState(0);
  const [totalTopicos, setTotalTopicos] = useState(0);
  const [topicosConcluidos, setTopicosConcluidos] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const fetchDisciplinas = async () => {
    try {
      const response = await fetch('/api/disciplinas');
      if (response.ok) {
        const data = await response.json();
        setDisciplinas(data);
        if (data.length > 0 && !selectedDisId) {
          setSelectedDisId(data[0].id);
          localStorage.setItem('pomodoro_selected_dis_id', data[0].id);
        }
      }
    } catch (e) {
      console.error('Erro ao buscar disciplinas no context:', e);
    }
  };

  const refreshProgresso = async () => {
    try {
      const response = await fetch('/api/dashboard');
      if (response.ok) {
        const data = await response.json();
        if (data.stats) {
          setPercentualEdital(data.stats.percentualEdital);
          const total = data.progressoEdital?.reduce((acc: number, curr: any) => acc + curr.total, 0) || 0;
          const concluidos = data.progressoEdital?.reduce((acc: number, curr: any) => acc + curr.concluido, 0) || 0;
          setTotalTopicos(total);
          setTopicosConcluidos(concluidos);
        }
      }
    } catch (e) {
      console.error('Erro ao buscar progresso do edital:', e);
    }
  };

  useEffect(() => {
    fetchDisciplinas();
    refreshProgresso();
  }, []);

  useEffect(() => {
    localStorage.setItem('pomodoro_seconds_left', secondsLeft.toString());
    localStorage.setItem('pomodoro_is_playing', isPlaying.toString());
    localStorage.setItem('pomodoro_mode', mode);
    if (selectedDisId) {
      localStorage.setItem('pomodoro_selected_dis_id', selectedDisId);
    }
  }, [secondsLeft, isPlaying, mode, selectedDisId]);

  useEffect(() => {
    if (isPlaying) {
      localStorage.setItem('pomodoro_exit_timestamp', Date.now().toString());
    } else {
      localStorage.removeItem('pomodoro_exit_timestamp');
    }
  }, [isPlaying, secondsLeft]);

  useEffect(() => {
    const handleVisibilityOrFocus = () => {
      if (isPlaying) {
        const exitTimestampStr = localStorage.getItem('pomodoro_exit_timestamp');
        if (exitTimestampStr) {
          const exitTime = parseInt(exitTimestampStr, 10);
          const elapsedSeconds = Math.floor((Date.now() - exitTime) / 1000);
          if (elapsedSeconds > 0) {
            setSecondsLeft((prev) => {
              const res = prev - elapsedSeconds;
              if (res <= 0) {

                setTimeout(() => handleSessionComplete(), 0);
                return 0;
              }
              return res;
            });
          }
        }
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    const focusInterval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        handleVisibilityOrFocus();
      }
    }, 2000);

    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      clearInterval(focusInterval);
    };
  }, [isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          localStorage.setItem('pomodoro_exit_timestamp', Date.now().toString());
          if (prev <= 1) {
            handleSessionComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying]);

  const handleSessionComplete = async () => {
    setIsPlaying(false);
    const minutesRecorded = Math.round(durations[mode] / 60);

    if (mode === Mode.ESTUDO && selectedDisId) {
      setCompletedMinutes(minutesRecorded);
      try {
        const response = await fetch('/api/sessoes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            disciplinaId: selectedDisId,
            minutosEstudados: minutesRecorded,
          }),
        });

        if (response.ok) {
          setShowSuccessModal(true);
        }
      } catch (error) {
        console.error('Error saving study session:', error);
      }
    } else {
      alert('Sua pausa terminou! Pronto para retornar ao foco?');
    }

    const nextMode = mode === Mode.ESTUDO ? Mode.PAUSA_CURTA : Mode.ESTUDO;
    changeMode(nextMode);
  };

  const completeSession = async () => {
    await handleSessionComplete();
  };

  const simulateCompleteNow = async () => {
    setIsPlaying(false);
    const minutesRecorded = Math.round(durations[Mode.ESTUDO] / 60) || 25;

    if (!selectedDisId) {
      alert('Selecione uma disciplina primeiro!');
      return;
    }

    setCompletedMinutes(minutesRecorded);
    try {
      const response = await fetch('/api/sessoes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          disciplinaId: selectedDisId,
          minutosEstudados: minutesRecorded,
        }),
      });

      if (response.ok) {
        setShowSuccessModal(true);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const resetTimer = () => {
    setIsPlaying(false);
    setSecondsLeft(durations[mode]);
  };

  const changeMode = (newMode: Mode) => {
    setIsPlaying(false);
    setMode(newMode);
    setSecondsLeft(durations[newMode]);
  };

  return (
    <StudyContext.Provider
      value={{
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
        completeSession,
        simulateCompleteNow,
        durations,
        setCustomDuration,
        percentualEdital,
        totalTopicos,
        topicosConcluidos,
        refreshProgresso,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

