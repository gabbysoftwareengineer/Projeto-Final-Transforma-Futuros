
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Presentation,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  AlertCircle,
  Award,
  Cpu,
  Layers,
  Sparkles,
  Trophy,
} from 'lucide-react';

interface Slide {
  id: number;
  title: string;
  subtitle?: string;
  content: React.ReactNode;
}

export default function PresentationSlides() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides: Slide[] = [

    {
      id: 1,
      title: 'Aprova+',
      subtitle: 'Plataforma Integrada de Gestão de Estudos para Concursos Públicos',
      content: (
        <div className="flex flex-col items-center justify-center space-y-6 text-center my-auto h-full">
          <div className="bg-blue-600/10 text-blue-500 p-6 rounded-3xl border border-blue-500/20 shadow-lg shadow-blue-500/5 animate-pulse">
            <GraduationCap className="h-16 w-16 stroke-[1.5]" />
          </div>
          <div className="space-y-2">
            <span className="text-[10px] bg-blue-500/20 text-blue-400 font-mono tracking-widest uppercase font-bold px-3 py-1 rounded-full">
              PROJETO ACADÊMICO
            </span>
            <p className="text-sm text-slate-400 font-mono">Orientador Acadêmico • ODS 4</p>
          </div>
        </div>
      ),
    },

    {
      id: 2,
      title: 'O Problema Crítico',
      subtitle: 'A fragmentação do planejamento de estudos',
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-auto h-full items-center p-4">
          <div className="space-y-4">
            <div className="bg-rose-500/10 border border-rose-500/25 p-4.5 rounded-2xl flex items-start space-x-3.5">
              <AlertCircle className="h-6 w-6 text-rose-500 flex-shrink-0 mt-0.5" />
              <div>
                <h5 className="font-bold text-slate-200">Sobrecarga de Ferramentas</h5>
                <p className="text-xs text-slate-400 leading-relaxed mt-0.5">
                  Concurseiros utilizam agendas físicas, planners independentes, apps de cronômetro variados e planilhas Excel separadas.
                </p>
              </div>
            </div>

            <div className="bg-rose-500/10 border border-rose-500/25 p-4.5 rounded-2xl flex items-start space-x-3.5">
              <AlertCircle className="h-6 w-6 text-rose-500 flex-shrink-0 mt-0.5" />
              <div>
                <h5 className="font-bold text-slate-200">Falta de Métricas Integradas</h5>
                <p className="text-xs text-slate-400 leading-relaxed mt-0.5">
                  Não há consolidação de dados. Fica impossível analisar objetivamente a evolução percentual ou o tempo de foco diário trabalhado.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4 shadow-xl">
            <blockquote className="text-sm text-slate-300 italic leading-relaxed">
              "O concurseiro consome metade do seu tempo tentando organizar as pilhas e revisões de materiais em vez de focar no aprendizado ativo."
            </blockquote>
            <div className="h-1 bg-rose-600 rounded"></div>
          </div>
        </div>
      ),
    },

    {
      id: 3,
      title: 'Objetivos de Desenvolvimento Sustentável',
      subtitle: 'ODS 4 — Educação de Qualidade',
      content: (
        <div className="flex flex-col items-center justify-center space-y-5 text-center my-auto h-full px-4">
          <div className="bg-teal-500/10 text-teal-400 p-5 rounded-2xl border border-teal-500/20 flex items-center justify-center">
            <Award className="h-12 w-12" />
          </div>
          <h4 className="text-lg font-bold text-white max-w-lg leading-snug">
            Promover Oportunidades Iguais de Aprendizagem de Alto Rendimento
          </h4>
          <p className="text-sm text-slate-400 leading-relaxed max-w-xl">
            Ao prover ferramentas de estudo de elite, de forma gratuita e integrada (Edital vertical, Pomodoro científico, Flashcards ativos), democratizamos o acesso à capacitação avançada e à aprovação justa no serviço público.
          </p>
        </div>
      ),
    },

    {
      id: 4,
      title: 'Tecnologias de Ponta',
      subtitle: 'Stack tecnológica moderna e ágil para alta performance',
      content: (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-auto h-full items-center p-4">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl text-center shadow">
            <h4 className="font-bold text-blue-400 text-lg">React JS</h4>
            <p className="text-xs text-slate-500 mt-1">Biblioteca declarativa de estado para UI rápidas e responsivas.</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl text-center shadow">
            <h4 className="font-bold text-emerald-400 text-lg">Express</h4>
            <p className="text-xs text-slate-500 mt-1">Servidor veloz de APIs na retaguarda.</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl text-center shadow">
            <h4 className="font-bold text-indigo-400 text-lg">TypeScript</h4>
            <p className="text-xs text-slate-500 mt-1">Segurança e correção estrutural de código.</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl text-center shadow">
            <h4 className="font-bold text-amber-400 text-lg">Recharts</h4>
            <p className="text-xs text-slate-500 mt-1">Geração elegante de gráficos de desempenho.</p>
          </div>
        </div>
      ),
    },

    {
      id: 5,
      title: 'Arquitetura do Sistema',
      subtitle: 'Fluxo simplificado de dados resiliente',
      content: (
        <div className="flex flex-col items-center justify-center space-y-6 my-auto h-full w-full max-w-2xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between w-full relative">
            <div className="bg-slate-900 border border-slate-800 px-6 py-4 rounded-xl text-center shadow z-10 w-44">
              <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full font-mono">CLIENTE</span>
              <h5 className="font-bold text-white mt-2">SPA React</h5>
            </div>

            <div className="h-6 w-0.5 md:h-0.5 md:w-16 bg-slate-800 my-2 md:my-0"></div>

            <div className="bg-slate-900 border border-slate-800 px-6 py-4 rounded-xl text-center shadow z-10 w-44">
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-mono">BACKEND</span>
              <h5 className="font-bold text-white mt-2">API Express</h5>
            </div>

            <div className="h-6 w-0.5 md:h-0.5 md:w-16 bg-slate-800 my-2 md:my-0"></div>

            <div className="bg-slate-900 border border-slate-800 px-6 py-4 rounded-xl text-center shadow z-10 w-48">
              <span className="text-[10px] bg-pink-500/20 text-pink-400 px-2 py-0.5 rounded-full font-mono"> PERSISTÊNCIA</span>
              <h5 className="font-bold text-white mt-2">JSON Store File</h5>
            </div>
          </div>

          <p className="text-xs text-slate-500 font-sans leading-relaxed text-center">
            As sessões de estudo registradas no cronograma e Pomodoro chegam ao repositório central e recalculam instantaneamente os gráficos do dashboard.
          </p>
        </div>
      ),
    },

    {
      id: 6,
      title: 'Modos de Estudo Integrados',
      subtitle: 'Demonstração Prática do Aprova+',
      content: (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 my-auto h-full p-4">
          <div className="bg-slate-900/60 p-3.5 border border-slate-800 rounded-xl space-y-1">
            <h5 className="font-bold text-white text-xs">📊 Dashboard</h5>
            <p className="text-[11px] text-slate-500 leading-relaxed">Centraliza estatísticas de horas e editais.</p>
          </div>
          <div className="bg-slate-900/60 p-3.5 border border-slate-800 rounded-xl space-y-1">
            <h5 className="font-bold text-white text-xs">📂 Disciplinas</h5>
            <p className="text-[11px] text-slate-500 leading-relaxed">Configurador global de matérias do concurso.</p>
          </div>
          <div className="bg-slate-900/60 p-3.5 border border-slate-800 rounded-xl space-y-1">
            <h5 className="font-bold text-white text-xs">📝 Edital Verticalizado</h5>
            <p className="text-[11px] text-slate-500 leading-relaxed">Marque tópicos concluídos ou em andamento.</p>
          </div>
          <div className="bg-slate-900/60 p-3.5 border border-slate-800 rounded-xl space-y-1">
            <h5 className="font-bold text-white text-xs">🗂️ Flashcards</h5>
            <p className="text-[11px] text-slate-500 leading-relaxed">Gire fisicamente e treine memorização ativa.</p>
          </div>
          <div className="bg-slate-900/60 p-3.5 border border-slate-800 rounded-xl space-y-1">
            <h5 className="font-bold text-white text-xs">⚠️ Caderno de Erros</h5>
            <p className="text-[11px] text-slate-500 leading-relaxed">Registre pegadinhas e correções comentadas.</p>
          </div>
          <div className="bg-slate-900/60 p-3.5 border border-slate-800 rounded-xl space-y-1">
            <h5 className="font-bold text-white text-xs">⏱️ Pomodoro</h5>
            <p className="text-[11px] text-slate-500 leading-relaxed">Temporizador que atualiza e salva de forma automática.</p>
          </div>
        </div>
      ),
    },

    {
      id: 7,
      title: 'O Impacto Desejado',
      subtitle: 'Centralizar, democratizar e otimizar',
      content: (
        <div className="flex flex-col items-center justify-center space-y-6 text-center my-auto h-full px-4">
          <div className="bg-amber-500/10 text-amber-500 p-5 rounded-3xl border border-amber-500/20 shadow-lg shadow-amber-500/5">
            <Trophy className="h-14 w-14 animate-bounce" />
          </div>
          <div className="space-y-3 max-w-xl">
            <blockquote className="text-base md:text-lg font-display text-slate-200 font-bold leading-relaxed">
              "Centralizar e otimizar a preparação para concursos públicos, promovendo educação de qualidade e organização inteligente dos estudos."
            </blockquote>
            <p className="text-xs text-slate-500 font-mono">Aprova+ • Desempenho Garantido</p>
          </div>
        </div>
      ),
    },
  ];

  const handleNext = () => {
    if (currentSlide + 1 < slides.length) {
      setCurrentSlide(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentSlide > 0) {
      setCurrentSlide(prev => prev - 1);
    }
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto flex flex-col h-full min-h-[580px]">
      <div className="flex items-center space-x-2.5 pb-2 border-b border-slate-200">
        <Presentation className="h-5 w-5 text-[#3B82F6]" />
        <div>
          <h2 className="text-2xl font-display font-bold text-[#1E3A8A] tracking-tight">Painel de Slides Integrado</h2>
          <p className="text-xs text-slate-500">Desenvolvimento Acadêmico, soluções integradas e fundamentações metodológicas da ODS 4.</p>
        </div>
      </div>

      <div className="flex-1 bg-[#1E3A8A] border border-[#1E3A8A]/30 rounded-lg p-6 shadow-md flex flex-col justify-between min-h-[440px] relative overflow-hidden text-white">
        <div className="absolute top-1/4 left-1/4 h-48 w-48 rounded-full bg-blue-400/10 blur-[80px]"></div>
        <div className="absolute bottom-1/4 right-1/4 h-48 w-48 rounded-full bg-emerald-400/10 blur-[80px]"></div>

        <div className="flex justify-between items-center text-blue-200 font-mono text-[9px] tracking-widest z-10 pb-3 border-b border-white/10">
          <span className="font-bold">APROVA+ PRESENTATION DECK</span>
          <span className="text-yellow-400 font-bold">SLIDE {currentSlide + 1} / {slides.length}</span>
        </div>

        <div className="flex-1 my-auto flex flex-col justify-center items-center z-10 py-4 min-h-[250px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="w-full text-center space-y-3"
            >
              <div>
                <h1 className="text-2xl font-display font-bold text-white tracking-tight">
                  {slides[currentSlide].title}
                </h1>
                {slides[currentSlide].subtitle && (
                  <p className="text-xs text-blue-100 font-medium">
                    {slides[currentSlide].subtitle}
                  </p>
                )}
              </div>

              <div className="w-full pt-2">
                {slides[currentSlide].content}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/10 z-10">
          <button
            onClick={handlePrev}
            disabled={currentSlide === 0}
            className="p-1.5 px-3 rounded text-[10px] font-bold font-mono tracking-wider border border-white/10 text-blue-100 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition cursor-pointer flex items-center space-x-1"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>ANTERIOR</span>
          </button>

          <div className="flex items-center space-x-1.5">
            {slides.map((_, idx) => (
              <div
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === currentSlide ? 'w-4.5 bg-yellow-400' : 'w-1.5 bg-white/20'
                }`}
              ></div>
            ))}
          </div>

          <button
            onClick={handleNext}
            disabled={currentSlide + 1 === slides.length}
            className="p-1.5 px-3 rounded text-[10px] font-bold font-mono tracking-wider bg-[#3B82F6] hover:bg-[#2563EB] text-white disabled:opacity-35 disabled:hover:bg-[#3B82F6] transition cursor-pointer flex items-center space-x-1"
          >
            <span>PRÓXIMO</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

