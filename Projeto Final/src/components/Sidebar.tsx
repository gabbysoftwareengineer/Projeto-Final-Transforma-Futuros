import {
  LayoutDashboard,
  FolderKanban,
  ListTodo,
  Calendar,
  Layers,
  AlertTriangle,
  Timer,
  Presentation,
  BookOpen,
  History,
  HelpCircle,
  Trophy,
  Sparkles,
} from 'lucide-react';

export type ActivePage =
  | 'dashboard'
  | 'disciplinas'
  | 'edital'
  | 'cronograma'
  | 'questoes'
  | 'ranking'
  | 'flashcards'
  | 'erros'
  | 'pomodoro'
  | 'apresentacao'
  | 'simulados'
  | 'historico';

interface SidebarProps {
  activePage: ActivePage;
  onPageChange: (page: ActivePage) => void;
}

export default function Sidebar({ activePage, onPageChange }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard' as ActivePage, label: 'Dashboard', icon: LayoutDashboard, color: 'text-blue-500' },
    { id: 'disciplinas' as ActivePage, label: 'Disciplinas', icon: FolderKanban, color: 'text-pink-500' },
    { id: 'edital' as ActivePage, label: 'Edital Verticalizado', icon: ListTodo, color: 'text-teal-500' },
    { id: 'cronograma' as ActivePage, label: 'Cronograma', icon: Calendar, color: 'text-violet-500' },
    { id: 'questoes' as ActivePage, label: 'Questões Resolvidas', icon: HelpCircle, color: 'text-indigo-405' },
    { id: 'ranking' as ActivePage, label: 'Ranking e Gamificação', icon: Trophy, color: 'text-amber-505' },
    { id: 'flashcards' as ActivePage, label: 'Flashcards', icon: Layers, color: 'text-amber-500' },
    { id: 'erros' as ActivePage, label: 'Caderno de Erros', icon: AlertTriangle, color: 'text-rose-500' },
    { id: 'simulados' as ActivePage, label: 'Simulados Inteligentes', icon: Sparkles, color: 'text-yellow-400' },
    { id: 'pomodoro' as ActivePage, label: 'Cronômetro Pomodoro', icon: Timer, color: 'text-emerald-500' },
    { id: 'historico' as ActivePage, label: 'Histórico de Horas', icon: History, color: 'text-amber-400' },
    { id: 'apresentacao' as ActivePage, label: 'Apresentação (Slides)', icon: Presentation, color: 'text-indigo-500' },
  ];

  return (
    <aside id="app-sidebar" className="w-60 bg-[#1E3A8A] text-white flex flex-col h-[calc(100vh-64px)] shrink-0 border-r border-blue-900/40">
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-[#3B82F6] text-white shadow-md font-semibold'
                  : 'text-white/80 hover:bg-[#2563EB]/20 hover:text-white'
              }`}
            >
              <Icon className="h-4.5 w-4.5 flex-shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-blue-900">
        <div className="flex items-center space-x-2.5 bg-[#2563EB]/20 p-2.5 rounded-lg border border-blue-600/20">
          <BookOpen className="h-4.5 w-4.5 text-[#3B82F6] flex-shrink-0" />
          <div>
            <p className="font-semibold text-xs text-white">Educação Inclusiva</p>
            <p className="font-mono text-[9px] text-white/60">Apoio integral ao Concurseiro</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

