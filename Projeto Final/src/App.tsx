import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Sidebar, { ActivePage } from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Disciplinas from './pages/Disciplinas';
import Syllabus from './pages/Syllabus';
import Schedule from './pages/Schedule';
import Flashcards from './pages/Flashcards';
import ErrorLog from './pages/ErrorLog';
import Pomodoro from './pages/Pomodoro';
import PresentationSlides from './pages/Presentation';
import Historico from './pages/Historico';
import Questoes from './pages/Questoes';
import Ranking from './pages/Ranking';
import Login from './pages/Login';
import Simulados from './pages/Simulados';
import { Loader2, LayoutDashboard, FolderKanban, ListTodo, Calendar, Layers, AlertTriangle, Timer, Presentation, History, HelpCircle, Trophy, Sparkles } from 'lucide-react';
import { StudyProvider } from './components/StudyContext';

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('dashboard');
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const email = localStorage.getItem('user_email');
    if (email) {
      setUserEmail(email);
    }
    setAuthLoading(false);
  }, []);

  const renderActivePage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard />;
      case 'disciplinas':
        return <Disciplinas />;
      case 'edital':
        return <Syllabus />;
      case 'cronograma':
        return <Schedule />;
      case 'questoes':
        return <Questoes />;
      case 'ranking':
        return <Ranking />;
      case 'flashcards':
        return <Flashcards />;
      case 'erros':
        return <ErrorLog />;
      case 'simulados':
        return <Simulados />;
      case 'pomodoro':
        return <Pomodoro />;
      case 'historico':
        return <Historico />;
      case 'apresentacao':
        return <PresentationSlides />;
      default:
        return <Dashboard />;
    }
  };

  const mobileMenuItems = [
    { id: 'dashboard' as ActivePage, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'disciplinas' as ActivePage, label: 'Disciplinas', icon: FolderKanban },
    { id: 'edital' as ActivePage, label: 'Edital', icon: ListTodo },
    { id: 'cronograma' as ActivePage, label: 'Cronograma', icon: Calendar },
    { id: 'questoes' as ActivePage, label: 'Questões', icon: HelpCircle },
    { id: 'ranking' as ActivePage, label: 'Ranking', icon: Trophy },
    { id: 'simulados' as ActivePage, label: 'Simulados', icon: Sparkles },
    { id: 'flashcards' as ActivePage, label: 'Flashcards', icon: Layers },
    { id: 'erros' as ActivePage, label: 'Erros', icon: AlertTriangle },
    { id: 'pomodoro' as ActivePage, label: 'Cronômetro', icon: Timer },
    { id: 'historico' as ActivePage, label: 'Horas', icon: History },
    { id: 'apresentacao' as ActivePage, label: 'Slides', icon: Presentation },
  ];

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <Loader2 className="h-10 w-10 text-[#3B82F6] animate-spin" />
        <p className="mt-4 text-xs font-bold text-slate-500 uppercase tracking-widest font-mono">
          Carregando Aprova+...
        </p>
      </div>
    );
  }

  if (!userEmail) {
    return <Login />;
  }

  return (
    <StudyProvider>
      <div id="spro-app-root" className="min-h-screen flex flex-col bg-slate-50 font-sans antialiased text-slate-800 pb-16 md:pb-0">
        <Navbar userEmail={userEmail} />

        <div className="flex-1 flex overflow-hidden">
          <div className="hidden md:flex">
            <Sidebar activePage={activePage} onPageChange={setActivePage} />
          </div>

          <main className="flex-1 overflow-y-auto px-4 py-8 md:px-8 bg-slate-50">
            <div className="animate-fade-in">
              {renderActivePage()}
            </div>
          </main>
        </div>

        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#1E3A8A] text-white flex items-center overflow-x-auto scrollbar-none border-t border-blue-900/40 px-2 h-16 z-50">
          <div className="flex space-x-2 w-full max-w-full px-1">
            {mobileMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  className={`flex flex-col items-center justify-center px-3 py-1 rounded transition-all shrink-0 min-w-[72px] ${
                    isActive
                      ? 'bg-[#3B82F6] text-white font-bold'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5 mb-1" />
                  <span className="text-[10px] tracking-tight">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </StudyProvider>
  );
}

