import React from 'react';
import { LayoutDashboard, CheckSquare, Target, Trophy, PenTool, MessageSquare, Mic, Settings, Calendar as CalendarIcon } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userPoints: number;
  userLevel: number;
  onOpenLive: () => void;
  onOpenChat: () => void;
}

const NavItem = ({ id, label, icon: Icon, active, onClick }: any) => (
  <button
    onClick={() => onClick(id)}
    className={`flex items-center space-x-3 w-full p-3 rounded-xl transition-all font-medium ${
      active 
      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' 
      : 'text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-slate-800'
    }`}
  >
    <Icon size={20} />
    <span>{label}</span>
  </button>
);

const Logo = () => (
  <div className="flex items-center gap-3">
    <div className="w-10 h-10 relative flex-shrink-0">
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-sm">
            <defs>
                <linearGradient id="flowGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#2563EB" />
                    <stop offset="100%" stopColor="#06B6D4" />
                </linearGradient>
            </defs>
            <path d="M30 35C30 23.9543 38.9543 15 50 15C61.0457 15 70 23.9543 70 35V45" stroke="url(#flowGradient)" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M30 55C30 55 42 65 50 75L80 35" stroke="url(#flowGradient)" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
    </div>
    <div className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Focus<span className="text-blue-600">Flow</span>
    </div>
  </div>
);

export const Layout: React.FC<LayoutProps> = ({ 
  children, activeTab, setActiveTab, userPoints, userLevel, onOpenLive, onOpenChat 
}) => {
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-900 overflow-hidden font-sans text-slate-900 dark:text-slate-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-slate-800 border-r border-gray-200 dark:border-slate-700 flex flex-col hidden md:flex z-10">
        <div className="p-6">
          <Logo />
          <div className="mt-6 bg-gray-50 dark:bg-slate-700/50 rounded-xl p-4 border border-gray-100 dark:border-slate-600">
            <div className="flex justify-between items-center mb-2">
                 <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">Nivel {userLevel}</div>
                 <span className="font-bold text-slate-800 dark:text-white text-sm">{userPoints} XP</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-slate-600 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-blue-600 to-cyan-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${(userPoints % 1000) / 10}%` }}
              ></div>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <NavItem id="dashboard" label="Inicio" icon={LayoutDashboard} active={activeTab === 'dashboard'} onClick={setActiveTab} />
          <NavItem id="calendar" label="Calendario" icon={CalendarIcon} active={activeTab === 'calendar'} onClick={setActiveTab} />
          <NavItem id="tasks" label="Mis Tareas" icon={CheckSquare} active={activeTab === 'tasks'} onClick={setActiveTab} />
          <NavItem id="habits" label="Hábitos" icon={Target} active={activeTab === 'habits'} onClick={setActiveTab} />
          <NavItem id="rewards" label="Recompensas" icon={Trophy} active={activeTab === 'rewards'} onClick={setActiveTab} />
          <NavItem id="reflection" label="Reflexión" icon={PenTool} active={activeTab === 'reflection'} onClick={setActiveTab} />
        </nav>

        <div className="px-4 pb-2">
           <NavItem id="settings" label="Ajustes" icon={Settings} active={activeTab === 'settings'} onClick={setActiveTab} />
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-slate-700 space-y-3">
            <button 
              onClick={onOpenChat}
              className="w-full flex items-center justify-center space-x-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 p-3 rounded-xl transition-colors font-medium"
            >
              <MessageSquare size={18} />
              <span>Coach IA</span>
            </button>
            <button 
              onClick={onOpenLive}
              className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white p-3 rounded-xl shadow-lg shadow-blue-500/20 transition-all font-bold"
            >
              <Mic size={18} />
              <span>Modo En Vivo</span>
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <header className="md:hidden h-16 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between px-4">
           <Logo />
           <div className="flex gap-2">
             <button onClick={onOpenChat} className="p-2 text-gray-600 dark:text-gray-300"><MessageSquare size={20}/></button>
             <button onClick={onOpenLive} className="p-2 text-blue-600"><Mic size={20}/></button>
             <button onClick={() => setActiveTab('settings')} className="p-2 text-gray-500"><Settings size={20}/></button>
           </div>
        </header>
        
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-5xl mx-auto h-full">
            {children}
          </div>
        </div>

        {/* Mobile Bottom Nav */}
        <div className="md:hidden bg-white dark:bg-slate-800 border-t border-gray-200 dark:border-slate-700 flex justify-around p-2">
            <button onClick={() => setActiveTab('dashboard')} className={`p-2 rounded-lg ${activeTab === 'dashboard' ? 'text-blue-600' : 'text-gray-400'}`}><LayoutDashboard/></button>
            <button onClick={() => setActiveTab('calendar')} className={`p-2 rounded-lg ${activeTab === 'calendar' ? 'text-blue-600' : 'text-gray-400'}`}><CalendarIcon/></button>
            <button onClick={() => setActiveTab('tasks')} className={`p-2 rounded-lg ${activeTab === 'tasks' ? 'text-blue-600' : 'text-gray-400'}`}><CheckSquare/></button>
            <button onClick={() => setActiveTab('habits')} className={`p-2 rounded-lg ${activeTab === 'habits' ? 'text-blue-600' : 'text-gray-400'}`}><Target/></button>
        </div>
      </main>
    </div>
  );
};