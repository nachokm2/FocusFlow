import React, { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle2, Circle, Calendar, Clock, Flame, Tag, RefreshCw, PenTool, Sparkles, Bell, ToggleRight, ToggleLeft, Briefcase, Home, User, Dumbbell, Layers, Zap, BrainCircuit, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, PlugZap, AlertCircle, AlertTriangle, Moon, Sun } from 'lucide-react';
import { Task, Habit, Reward, Reflection, Priority, TaskType, TaskStatus, AppState, NotificationPreferences } from '../types';
import { geminiService } from '../services/geminiService';
import { NotificationService } from '../services/notificationService';

// Maps for translations
const PriorityLabels: Record<Priority, string> = {
  [Priority.HIGH]: 'Alta',
  [Priority.MEDIUM]: 'Media',
  [Priority.LOW]: 'Baja'
};

const TaskTypeLabels: Record<TaskType, string> = {
  [TaskType.ONE_TIME]: 'Única',
  [TaskType.DAILY]: 'Diaria',
  [TaskType.WEEKLY]: 'Semanal',
  [TaskType.HABIT]: 'Hábito'
};

// Helper for Multiplier Logic Display
const getMultiplier = (streak: number) => {
  if (streak < 10) return 1;
  return 1 + Math.floor(streak / 10);
};

// Category Configuration (Updated colors to match palette slightly better)
const CATEGORIES: Record<string, { label: string, color: string, icon: any }> = {
  work: { label: 'Trabajo', color: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300', icon: Briefcase },
  home: { label: 'Casa', color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300', icon: Home },
  personal: { label: 'Personal', color: 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300', icon: User },
  sports: { label: 'Deportes', color: 'bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300', icon: Dumbbell },
  general: { label: 'General', color: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300', icon: Layers },
};

// --- DASHBOARD ---
export const DashboardView = ({ state, toggleTask }: { state: AppState, toggleTask: (id: string) => void }) => {
  const today = new Date().toISOString().split('T')[0];
  
  // Filters
  const pendingTasksToday = state.tasks.filter(t => t.status === TaskStatus.PENDING && t.date === today);
  const overdueTasks = state.tasks.filter(t => t.status === TaskStatus.PENDING && t.date < today);
  
  const completedToday = state.tasks.filter(t => t.status === TaskStatus.COMPLETED && t.date === today).length;
  const totalToday = state.tasks.filter(t => t.date === today).length;
  const progress = totalToday === 0 ? 0 : Math.round((completedToday / totalToday) * 100);
  const multiplier = getMultiplier(state.user.currentStreak);

  // SVG Config
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Progress Card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-slate-700">
           <h3 className="text-lg font-bold mb-4 text-slate-900 dark:text-white">Progreso Diario</h3>
           <div className="flex items-center justify-center">
             <div className="relative w-32 h-32 flex items-center justify-center">
               <svg className="w-full h-full transform -rotate-90" viewBox="0 0 128 128">
                 <circle cx="64" cy="64" r={radius} stroke="currentColor" strokeWidth="10" fill="transparent" className="text-gray-100 dark:text-slate-700" />
                 <circle cx="64" cy="64" r={radius} stroke="currentColor" strokeWidth="10" fill="transparent" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round" className="text-blue-600 transition-all duration-1000 ease-out" />
               </svg>
               <span className="absolute text-2xl font-bold text-slate-800 dark:text-white">{progress}%</span>
             </div>
           </div>
        </div>

        {/* Stats Card (Branding Gradient) */}
        <div className="bg-gradient-to-br from-blue-600 to-cyan-500 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
          <div className="flex items-center space-x-2 opacity-90 mb-6 relative z-10">
            <Flame className="text-yellow-300" />
            <span className="font-semibold tracking-wider text-sm uppercase">Racha Actual</span>
          </div>
          <div className="relative z-10">
            <div className="text-5xl font-extrabold mb-2 flex items-baseline gap-2">
                {state.user.currentStreak} 
                <span className="text-lg font-normal opacity-80">días</span>
            </div>
            {multiplier > 1 && (
                <div className="inline-flex items-center bg-white/20 backdrop-blur-md text-white px-3 py-1 rounded-full font-bold text-sm mt-2 shadow-sm animate-pulse border border-white/30">
                    <Zap size={14} className="mr-1 fill-current text-yellow-300" />
                    Multiplicador x{multiplier} Activo
                </div>
            )}
            <p className="text-white/80 text-sm mt-4 font-medium">
               {multiplier > 1 
                ? "¡Tus tareas valen el doble o más!" 
                : "Llega a 10 días para activar el multiplicador x2."}
            </p>
          </div>
          {/* Decorative BG */}
          <div className="absolute -right-6 -bottom-6 text-white opacity-10 transform rotate-12">
              <Flame size={150} />
          </div>
        </div>

        {/* Habits Snapshot */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
          <h3 className="text-lg font-bold mb-4 text-slate-900 dark:text-white">Hábitos de Hoy</h3>
          <div className="space-y-3">
            {state.habits.slice(0, 3).map(habit => {
              const doneToday = habit.lastCompletedDate === today;
              return (
                <div key={habit.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-700/50 rounded-xl">
                  <span className={`font-medium ${doneToday ? 'line-through text-gray-400' : 'text-slate-700 dark:text-slate-200'}`}>{habit.name}</span>
                  {doneToday 
                    ? <CheckCircle2 size={22} className="text-emerald-500" />
                    : <Circle size={22} className="text-gray-300" />
                  }
                </div>
              );
            })}
            {state.habits.length === 0 && <p className="text-gray-400 text-sm">Sin hábitos.</p>}
          </div>
        </div>
      </div>

      {/* OVERDUE TASKS SECTION */}
      {overdueTasks.length > 0 && (
          <div className="bg-red-50 dark:bg-red-900/10 rounded-2xl p-6 shadow-sm border border-red-100 dark:border-red-900/30 animate-in slide-in-from-top-4">
              <h3 className="text-lg font-bold mb-4 text-red-700 dark:text-red-400 flex items-center gap-2">
                  <AlertTriangle className="animate-pulse" /> Tareas Atrasadas ({overdueTasks.length})
              </h3>
              <div className="space-y-3">
                  {overdueTasks.map(task => (
                      <TaskItem key={task.id} task={task} userStreak={state.user.currentStreak} onToggle={() => toggleTask(task.id)} />
                  ))}
              </div>
          </div>
      )}

      {/* TODAY'S TASKS SECTION */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-slate-700">
        <h3 className="text-lg font-bold mb-4 text-slate-900 dark:text-white">Tareas para Hoy</h3>
        {pendingTasksToday.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
              {overdueTasks.length > 0 
                ? "¡Hoy está limpio! Pero revisa las tareas atrasadas arriba. 👆" 
                : "¡Todas las tareas completadas! ¡Gran trabajo! 🎉"
              }
          </div>
        ) : (
          <div className="space-y-3">
            {pendingTasksToday.map(task => (
              <TaskItem key={task.id} task={task} userStreak={state.user.currentStreak} onToggle={() => toggleTask(task.id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// --- CALENDAR VIEW ---
export const CalendarView = ({ state, onConnectCalendar }: { state: AppState, onConnectCalendar: () => void }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [viewMode, setViewMode] = useState<'day' | 'week'>('day');

    const formattedDate = currentDate.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    
    // Helpers
    const changeDate = (days: number) => {
        const newDate = new Date(currentDate);
        newDate.setDate(currentDate.getDate() + days);
        setCurrentDate(newDate);
    };

    const isSameDate = (d1: Date, d2Str: string) => {
        return d1.toISOString().split('T')[0] === d2Str;
    };

    // Combine Internal Tasks and External Events (Google Calendar)
    const getEventsForDate = (date: Date) => {
        const dateStr = date.toISOString().split('T')[0];
        
        const internal = state.tasks
            .filter(t => t.date === dateStr && t.timeStart)
            .map(t => ({
                id: t.id,
                title: t.title,
                timeStart: t.timeStart!,
                duration: t.duration || 60,
                type: 'internal',
                status: t.status,
                category: t.categoryId,
                difficulty: t.difficulty
            }));
        
        const external = state.externalEvents
            .filter(e => e.date === dateStr)
            .map(e => ({
                id: e.id,
                title: e.title,
                timeStart: e.timeStart,
                duration: e.duration,
                type: 'external',
                color: e.color || '#4285F4' // Default Google Blue
            }));

        return [...internal, ...external];
    };

    // --- DAY VIEW RENDER ---
    const renderDayView = () => {
        const eventsToday = getEventsForDate(currentDate);
        
        // Time slots (06:00 - 23:00)
        const hours = Array.from({ length: 18 }, (_, i) => i + 6); 

        return (
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden relative min-h-[600px] flex">
                {/* Time Column */}
                <div className="w-16 flex-shrink-0 border-r border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50">
                    {hours.map(h => (
                        <div key={h} className="h-16 text-xs text-gray-400 text-center pt-2 border-b border-dashed border-gray-200 dark:border-slate-800">
                            {h}:00
                        </div>
                    ))}
                </div>

                {/* Content Area */}
                <div className="flex-1 relative bg-white dark:bg-slate-800">
                    {/* Grid Lines */}
                    {hours.map(h => (
                        <div key={h} className="h-16 border-b border-dashed border-gray-100 dark:border-slate-800 w-full" />
                    ))}

                    {/* Events Blocks */}
                    {eventsToday.map((event: any) => {
                        const [h, m] = event.timeStart.split(':').map(Number);
                        if (h < 6) return null;

                        const startMinutesFrom6AM = (h - 6) * 60 + m;
                        // 1 hour = 64px
                        const PIXELS_PER_MIN = 64 / 60;
                        const top = startMinutesFrom6AM * PIXELS_PER_MIN;
                        const height = event.duration * PIXELS_PER_MIN;
                        
                        // Styling based on type
                        let styleClass = '';
                        let styleObj: any = { top: `${top}px`, height: `${height}px`, minHeight: '30px' };

                        if (event.type === 'internal') {
                            const category = CATEGORIES[event.category] || CATEGORIES.general;
                            styleClass = `${category.color} border-l-4 opacity-90`;
                            styleObj.borderColor = 'currentColor';
                            if (event.status === TaskStatus.COMPLETED) styleClass += ' grayscale opacity-60';
                        } else {
                            // Google Calendar Style
                            styleClass = `text-white opacity-90 border border-white/20 shadow-sm`;
                            styleObj.backgroundColor = event.color;
                        }

                        return (
                            <div 
                                key={event.id}
                                className={`absolute left-2 right-2 rounded-lg p-2 text-xs hover:z-10 hover:opacity-100 transition-all overflow-hidden cursor-pointer flex flex-col justify-center ${styleClass}`}
                                style={styleObj}
                            >
                                <div className="font-bold truncate flex items-center gap-1">
                                    {event.timeStart} - {event.title}
                                    {event.type === 'external' && <img src="https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg" className="w-3 h-3 ml-1" alt="GCal"/>}
                                </div>
                                <div className="truncate opacity-80">
                                    {event.duration} min {event.difficulty && `• ${event.difficulty}`}
                                </div>
                                {event.status === TaskStatus.COMPLETED && <div className="absolute top-1 right-1"><CheckCircle2 size={14}/></div>}
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    // --- WEEK VIEW RENDER ---
    const renderWeekView = () => {
        // Get start of week (Sunday)
        const startOfWeek = new Date(currentDate);
        startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
        
        const weekDays = Array.from({ length: 7 }, (_, i) => {
            const d = new Date(startOfWeek);
            d.setDate(startOfWeek.getDate() + i);
            return d;
        });

        return (
            <div className="grid grid-cols-1 md:grid-cols-7 gap-2">
                {weekDays.map((day, idx) => {
                    const isToday = isSameDate(new Date(), day.toISOString().split('T')[0]);
                    const dayEvents = getEventsForDate(day)
                        .sort((a, b) => a.timeStart.localeCompare(b.timeStart));

                    return (
                        <div key={idx} className={`min-h-[200px] bg-white dark:bg-slate-800 rounded-xl border ${isToday ? 'border-blue-500 shadow-md ring-1 ring-blue-500' : 'border-gray-200 dark:border-slate-700'} p-2 flex flex-col`}>
                            <div className={`text-center mb-2 pb-2 border-b border-gray-100 dark:border-slate-700 ${isToday ? 'text-blue-600 font-bold' : ''}`}>
                                <div className="text-xs uppercase text-gray-500">{day.toLocaleDateString('es-ES', { weekday: 'short' })}</div>
                                <div className="text-lg">{day.getDate()}</div>
                            </div>
                            
                            <div className="space-y-1.5 flex-1">
                                {dayEvents.map((e: any) => {
                                    let itemClass = '';
                                    let style: any = {};

                                    if (e.type === 'internal') {
                                        const cat = CATEGORIES[e.category] || CATEGORIES.general;
                                        itemClass = `${cat.color} border-l-2`;
                                        style.borderColor = 'currentColor';
                                        if (e.status === TaskStatus.COMPLETED) itemClass += ' opacity-50 line-through';
                                    } else {
                                        itemClass = 'text-white rounded-md';
                                        style.backgroundColor = e.color;
                                    }

                                    return (
                                        <div key={e.id} className={`text-[10px] p-1.5 rounded truncate ${itemClass}`} style={style}>
                                            <span className="font-bold mr-1">{e.timeStart}</span>
                                            {e.title}
                                        </div>
                                    )
                                })}
                                {dayEvents.length === 0 && <div className="text-center text-gray-300 text-xs mt-4">-</div>}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700">
                <div className="flex items-center space-x-4">
                    <button onClick={() => changeDate(viewMode === 'day' ? -1 : -7)} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-full"><ChevronLeft/></button>
                    <h2 className="text-xl font-bold capitalize w-48 text-center">{formattedDate}</h2>
                    <button onClick={() => changeDate(viewMode === 'day' ? 1 : 7)} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-full"><ChevronRight/></button>
                </div>
                
                <div className="flex items-center gap-4">
                     <button
                        onClick={onConnectCalendar}
                        className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg transition-all ${
                            state.user.googleCalendarConnected 
                            ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                            : 'bg-white border border-gray-300 hover:bg-gray-50'
                        }`}
                     >
                        {state.user.googleCalendarConnected ? (
                            <><CheckCircle2 size={16}/> Calendar Conectado</>
                        ) : (
                            <><PlugZap size={16}/> Conectar Google Calendar</>
                        )}
                     </button>

                    <div className="flex bg-gray-100 dark:bg-slate-700 p-1 rounded-lg">
                        <button 
                            onClick={() => setViewMode('day')}
                            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'day' ? 'bg-white dark:bg-slate-600 shadow-sm text-blue-600 dark:text-blue-300' : 'text-gray-500'}`}
                        >
                            Día
                        </button>
                        <button 
                            onClick={() => setViewMode('week')}
                            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'week' ? 'bg-white dark:bg-slate-600 shadow-sm text-blue-600 dark:text-blue-300' : 'text-gray-500'}`}
                        >
                            Semana
                        </button>
                    </div>
                </div>
            </div>

            {/* View Content */}
            {viewMode === 'day' ? renderDayView() : renderWeekView()}
        </div>
    );
};

// --- TASKS ---
const TaskItem: React.FC<{ 
    task: Task, 
    userStreak: number, 
    onToggle: () => void,
    onToggleSubtask?: (taskId: string, subtaskId: string) => void 
}> = ({ task, userStreak, onToggle, onToggleSubtask }) => {
  const [expanded, setExpanded] = useState(false);
  const [isCelebrating, setIsCelebrating] = useState(false);
  
  const category = CATEGORIES[task.categoryId] || CATEGORIES.general;
  const CatIcon = category.icon;
  const multiplier = getMultiplier(userStreak);
  const finalPoints = task.points * multiplier;

  // Celebration trigger wrapper
  const handleToggle = () => {
    // If completing (going from PENDING to COMPLETED), trigger celebration
    if (task.status === TaskStatus.PENDING) {
        setIsCelebrating(true);
        setTimeout(() => setIsCelebrating(false), 800);
    }
    onToggle();
  };

  // Overdue Logic
  const today = new Date().toISOString().split('T')[0];
  const isOverdue = task.status === TaskStatus.PENDING && task.date < today;

  const priorityColor = {
    [Priority.HIGH]: 'border-l-4 border-red-500',
    [Priority.MEDIUM]: 'border-l-4 border-yellow-500',
    [Priority.LOW]: 'border-l-4 border-blue-500',
  }[task.priority];
  
  // Overdue overrides normal border
  const borderColor = isOverdue ? 'border-2 border-red-500' : priorityColor;
  const bgColor = isOverdue ? 'bg-red-50 dark:bg-red-900/10' : 'bg-white dark:bg-slate-800';

  // Subtask logic
  const subtasks = task.subtasks || [];
  const completedSubtasks = subtasks.filter(s => s.completed).length;
  const hasSubtasks = subtasks.length > 0;

  return (
    <div className={`${bgColor} rounded-xl shadow-sm hover:shadow-md transition-all ${borderColor} overflow-hidden relative`}>
      <div className="p-4 flex items-start justify-between">
        <div className="flex items-start space-x-4 flex-1">
            <div className="relative">
                <button onClick={handleToggle} className="mt-1 text-gray-400 hover:text-blue-600 transition-colors relative z-10">
                    {task.status === TaskStatus.COMPLETED ? <CheckCircle2 className="text-emerald-500 scale-110 transition-transform" /> : <Circle />}
                </button>
                {/* Subtle Confetti Particles */}
                {isCelebrating && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
                            // Calculate simple x/y based on angle
                            const rad = (angle * Math.PI) / 180;
                            const x = Math.cos(rad) * 20; // Distance
                            const y = Math.sin(rad) * 20;
                            const colors = ['bg-blue-500', 'bg-yellow-400', 'bg-emerald-500', 'bg-cyan-500'];
                            const color = colors[i % colors.length];
                            
                            return (
                                <div 
                                    key={i}
                                    className={`absolute w-1.5 h-1.5 rounded-full ${color}`}
                                    style={{
                                        transform: `translate(${x}px, ${y}px) scale(0)`,
                                        animation: `particle-burst 0.6s ease-out forwards`
                                    }}
                                />
                            )
                        })}
                        <style>{`
                            @keyframes particle-burst {
                                0% { transform: translate(0, 0) scale(1); opacity: 1; }
                                100% { transform: translate(var(--x), var(--y)) scale(0); opacity: 0; }
                            }
                        `}</style>
                    </div>
                )}
            </div>

            <div className="flex-1">
                <div className="flex justify-between items-start">
                    <h4 className={`font-semibold ${task.status === TaskStatus.COMPLETED ? 'line-through text-gray-400' : 'text-slate-800 dark:text-white'} ${isOverdue ? 'text-red-700 dark:text-red-400' : ''}`}>
                      {task.title}
                    </h4>
                    {hasSubtasks && (
                        <button onClick={() => setExpanded(!expanded)} className="text-gray-400 hover:text-blue-600 ml-2">
                            {expanded ? <ChevronUp size={20}/> : <ChevronDown size={20}/>}
                        </button>
                    )}
                </div>
            
                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                    {/* Category Badge */}
                    <span className={`flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${category.color}`}>
                        <CatIcon size={10} className="mr-1" />
                        {category.label}
                    </span>

                    {/* Overdue Badge */}
                    {isOverdue && (
                      <span className="flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300 animate-pulse">
                         <AlertCircle size={10} className="mr-1" />
                         Venció: {task.date}
                      </span>
                    )}

                    {/* Time Badge */}
                    {task.timeStart && (
                        <span className="flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-gray-300">
                            <Clock size={10} className="mr-1" />
                            {task.timeStart} ({task.duration || 60}m)
                        </span>
                    )}

                    {/* AI Difficulty Badge */}
                    {task.difficulty && (
                        <span className="flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
                            <BrainCircuit size={10} className="mr-1" />
                            {task.difficulty}
                        </span>
                    )}

                    {/* Meta Info */}
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                        {task.type !== TaskType.ONE_TIME && <span className="flex items-center"><RefreshCw size={10} className="mr-1"/> {TaskTypeLabels[task.type]}</span>}
                        
                        {/* Points Display with Multiplier */}
                        <div className={`flex items-center font-bold ${multiplier > 1 ? 'text-yellow-600 dark:text-yellow-400' : 'text-blue-600 dark:text-blue-400'}`}>
                            {multiplier > 1 && <Zap size={10} className="mr-0.5 fill-current" />}
                            <span>+{finalPoints} XP</span>
                        </div>
                    </div>
                </div>

                {/* Subtasks Summary Line */}
                {hasSubtasks && !expanded && (
                    <div className="mt-2 text-xs text-gray-400 flex items-center">
                        <Layers size={12} className="mr-1"/>
                        {completedSubtasks}/{subtasks.length} subtareas
                        <div className="w-16 h-1 bg-gray-200 dark:bg-slate-700 rounded-full ml-2">
                            <div 
                                className="bg-blue-600 h-1 rounded-full" 
                                style={{ width: `${(completedSubtasks/subtasks.length)*100}%` }}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
      </div>

      {/* Subtasks List */}
      {expanded && hasSubtasks && (
          <div className="bg-gray-50 dark:bg-slate-900/50 p-4 border-t border-gray-100 dark:border-slate-700 space-y-2">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Pasos para completar (+XP extra)</p>
              {subtasks.map(subtask => {
                   const stPoints = subtask.points * multiplier;
                   return (
                      <div key={subtask.id} className="flex items-center justify-between group">
                          <div className="flex items-center space-x-3">
                              <button 
                                onClick={() => onToggleSubtask && onToggleSubtask(task.id, subtask.id)}
                                className="text-gray-400 hover:text-blue-600 transition-colors"
                              >
                                  {subtask.completed ? <CheckCircle2 size={16} className="text-emerald-500"/> : <Circle size={16}/>}
                              </button>
                              <span className={`text-sm ${subtask.completed ? 'line-through text-gray-400' : 'text-slate-700 dark:text-slate-300'}`}>
                                  {subtask.title}
                              </span>
                          </div>
                          <span className={`text-xs font-bold ${subtask.completed ? 'text-emerald-600' : 'text-gray-400 group-hover:text-blue-600'}`}>
                              +{stPoints} XP
                          </span>
                      </div>
                   )
              })}
          </div>
      )}
    </div>
  );
};

export const TasksView = ({ state, addTask, toggleTask, toggleSubtask }: any) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const filteredTasks = state.tasks.filter((t: Task) => {
    const matchesStatus = 
        statusFilter === 'all' ? true :
        statusFilter === 'pending' ? t.status === TaskStatus.PENDING :
        t.status === TaskStatus.COMPLETED;
    
    const matchesCategory = categoryFilter === 'all' ? true : t.categoryId === categoryFilter;

    return matchesStatus && matchesCategory;
  });

  const filterLabels: Record<string, string> = {
      'all': 'Todas',
      'pending': 'Pendientes',
      'completed': 'Completadas'
  };

  return (
    <div className="space-y-6">
      {/* Filters Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
            {/* Status Tabs */}
            <div className="flex space-x-2 bg-gray-200 dark:bg-slate-700 p-1 rounded-lg self-start">
            {['all', 'pending', 'completed'].map((f) => (
                <button 
                key={f}
                onClick={() => setStatusFilter(f as any)} 
                className={`px-4 py-1.5 rounded-md text-sm capitalize transition-all ${statusFilter === f ? 'bg-white dark:bg-slate-600 shadow-sm font-bold text-blue-600 dark:text-blue-300' : 'text-gray-500 dark:text-gray-400 font-medium'}`}
                >
                {filterLabels[f]}
                </button>
            ))}
            </div>
            
            {/* Category Chips */}
            <div className="flex flex-wrap gap-2">
                <button 
                    onClick={() => setCategoryFilter('all')}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${categoryFilter === 'all' ? 'bg-slate-800 text-white border-slate-800 dark:bg-white dark:text-slate-900' : 'bg-transparent border-gray-300 dark:border-slate-600 text-gray-500'}`}
                >
                    Todas
                </button>
                {Object.entries(CATEGORIES).map(([key, config]) => (
                    <button 
                        key={key}
                        onClick={() => setCategoryFilter(key)}
                        className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${categoryFilter === key ? 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/40 dark:border-blue-700 dark:text-blue-200' : 'bg-transparent border-gray-300 dark:border-slate-600 text-gray-500'}`}
                    >
                        {config.label}
                    </button>
                ))}
            </div>
        </div>

        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors shadow-lg shadow-blue-500/30 font-bold"
        >
          <Plus size={18} /> <span>Nueva Tarea</span>
        </button>
      </div>

      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
                <Sparkles className="mx-auto mb-2 opacity-50" size={32}/>
                <p>No hay tareas en esta sección.</p>
            </div>
        ) : (
            filteredTasks.map((task: Task) => (
            <TaskItem 
                key={task.id} 
                task={task} 
                userStreak={state.user.currentStreak} 
                onToggle={() => toggleTask(task.id)} 
                onToggleSubtask={toggleSubtask}
            />
            ))
        )}
      </div>

      {isModalOpen && <CreateTaskModal onClose={() => setIsModalOpen(false)} onSave={addTask} />}
    </div>
  );
};

const CreateTaskModal = ({ onClose, onSave }: any) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState(TaskType.ONE_TIME);
  const [priority, setPriority] = useState(Priority.MEDIUM);
  const [categoryId, setCategoryId] = useState('work');
  const [tagsInput, setTagsInput] = useState('');
  // Time blocking fields
  const [timeStart, setTimeStart] = useState('');
  const [duration, setDuration] = useState<number>(60);
  
  const [aiSuggestions, setAiSuggestions] = useState<{title: string, points: number}[]>([]);
  const [aiPoints, setAiPoints] = useState<number | null>(null);
  const [aiDifficulty, setAiDifficulty] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const handleAiAnalysis = async () => {
    if (!title) return;
    setLoadingAi(true);
    const result = await geminiService.analyzeTask(title);
    
    setAiSuggestions(result.subtasks || []);
    setAiPoints(result.points);
    setAiDifficulty(result.difficulty);
    setLoadingAi(false);
  };

  const handleSave = () => {
    if (!title) return;
    
    const tags = tagsInput.split(',').map(t => t.trim()).filter(t => t.length > 0);
    
    let points = 20;
    if (priority === Priority.HIGH) points = 50;
    if (priority === Priority.MEDIUM) points = 30;
    if (priority === Priority.LOW) points = 10;

    if (aiPoints) {
        points = aiPoints;
    }

    // Convert AI suggestions to real subtask objects
    const subtasks = aiSuggestions.map(s => ({
        id: Math.random().toString(36).substr(2, 9),
        title: s.title,
        completed: false,
        points: s.points
    }));

    onSave({
       title,
       type,
       priority,
       categoryId,
       tags,
       points,
       timeStart: timeStart || undefined,
       duration: timeStart ? duration : undefined,
       difficulty: aiDifficulty || undefined,
       subtasks
    });

    onClose();
  };

  const removeSubtaskSuggestion = (index: number) => {
      setAiSuggestions(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-2xl p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">Crear Nueva Tarea</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Título</label>
            <div className="flex gap-2">
                <input 
                  value={title} 
                  onChange={e => setTitle(e.target.value)} 
                  className="w-full bg-gray-50 dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-900 dark:text-white"
                  placeholder="¿Qué hay que hacer?"
                  autoFocus
                />
                <button 
                  onClick={handleAiAnalysis} 
                  disabled={!title || loadingAi}
                  className="bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300 p-2 rounded-lg hover:bg-blue-100 transition-colors"
                  title="Analizar con IA (Dificultad + Subtareas)"
                >
                    {loadingAi ? <div className="animate-spin w-5 h-5 border-2 border-current border-t-transparent rounded-full"/> : <Sparkles size={20}/>}
                </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">Usa la varita mágica para detectar dificultad y subtareas.</p>
          </div>

          {/* AI Analysis Result Panel */}
          {(aiDifficulty || aiSuggestions.length > 0) && (
             <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-xl text-sm border border-indigo-100 dark:border-indigo-800 animate-in slide-in-from-top-2">
                
                {aiDifficulty && (
                    <div className="flex items-center justify-between mb-3 border-b border-indigo-200 dark:border-indigo-700 pb-2">
                        <div className="flex items-center text-indigo-800 dark:text-indigo-200 font-bold">
                            <BrainCircuit size={16} className="mr-2"/>
                            Dificultad: {aiDifficulty}
                        </div>
                        <div className="bg-indigo-200 dark:bg-indigo-700 text-indigo-900 dark:text-indigo-100 px-2 py-1 rounded text-xs font-bold">
                            {aiPoints} XP Base
                        </div>
                    </div>
                )}

                {aiSuggestions.length > 0 && (
                    <>
                        <p className="font-semibold text-indigo-700 dark:text-indigo-300 mb-2">Desglose Sugerido (Se añadirán a la tarea):</p>
                        <div className="space-y-2">
                            {aiSuggestions.map((s, i) => (
                                <div key={i} className="flex justify-between items-center bg-white dark:bg-slate-800 p-2 rounded border border-gray-100 dark:border-slate-700">
                                    <span className="text-slate-700 dark:text-slate-300">{s.title}</span>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-1.5 py-0.5 rounded">+{s.points}XP</span>
                                        <button onClick={() => removeSubtaskSuggestion(i)} className="text-gray-400 hover:text-red-500">
                                            <Trash2 size={14}/>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
             </div>
          )}
          
          {/* Time Blocking Section */}
          <div className="grid grid-cols-2 gap-4 bg-gray-50 dark:bg-slate-700/50 p-3 rounded-xl border border-dashed border-gray-200 dark:border-slate-700">
             <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Hora Inicio</label>
                <input 
                   type="time" 
                   value={timeStart}
                   onChange={e => setTimeStart(e.target.value)}
                   className="w-full bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg px-2 py-1.5 text-sm"
                />
             </div>
             <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Duración (min)</label>
                <input 
                   type="number"
                   min="15"
                   step="15"
                   value={duration}
                   onChange={e => setDuration(parseInt(e.target.value))}
                   className="w-full bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg px-2 py-1.5 text-sm"
                />
             </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Categoría</label>
            <div className="grid grid-cols-2 gap-2">
                {Object.entries(CATEGORIES).map(([key, config]) => {
                    const Icon = config.icon;
                    return (
                        <button
                            key={key}
                            onClick={() => setCategoryId(key)}
                            className={`flex items-center p-2 rounded-lg border text-sm transition-all ${
                                categoryId === key 
                                ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' 
                                : 'border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700'
                            }`}
                        >
                            <Icon size={16} className="mr-2"/>
                            {config.label}
                        </button>
                    )
                })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Tipo</label>
                <select 
                    value={type} 
                    onChange={e => setType(e.target.value as TaskType)}
                    className="w-full bg-gray-50 dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-900 dark:text-white"
                >
                    {Object.values(TaskType).map(t => <option key={t} value={t}>{TaskTypeLabels[t]}</option>)}
                </select>
             </div>
             <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
                   Prioridad 
                   {!aiPoints && <span className="ml-2 text-gray-400 font-normal text-xs">(Por defecto)</span>}
                </label>
                <select 
                    value={priority} 
                    onChange={e => setPriority(e.target.value as Priority)}
                    className="w-full bg-gray-50 dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-900 dark:text-white"
                >
                    {Object.values(Priority).map(p => <option key={p} value={p}>{PriorityLabels[p]}</option>)}
                </select>
             </div>
          </div>

          <div>
             <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Etiquetas (opcional)</label>
             <input 
                value={tagsInput} 
                onChange={e => setTagsInput(e.target.value)} 
                className="w-full bg-gray-50 dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white"
                placeholder="urgente, reuniones, compras (separadas por comas)"
             />
          </div>
        </div>

        <div className="mt-8 flex justify-end space-x-3">
          <button onClick={onClose} className="px-4 py-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">Cancelar</button>
          <button onClick={handleSave} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold">
              {aiPoints ? `Crear (${aiPoints} XP + Subtareas)` : 'Crear'}
          </button>
        </div>
      </div>
    </div>
  );
};

// --- HABITS ---
export const HabitsView = ({ state, toggleHabit, addHabit }: any) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
         <h2 className="text-xl font-bold text-slate-900 dark:text-white">Mis Hábitos</h2>
         <button 
           onClick={() => setIsModalOpen(true)}
           className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors font-bold shadow-lg shadow-blue-500/30"
         >
           <Plus size={18} /> <span>Nuevo Hábito</span>
         </button>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
         {state.habits.map((habit: Habit) => {
            const completed = habit.lastCompletedDate === today;
            // For display purposes, assume next streak is current + 1
            const nextMultiplier = getMultiplier(habit.streak + 1);
            
            return (
              <div key={habit.id} className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex justify-between items-center relative overflow-hidden">
                 {nextMultiplier > 1 && !completed && (
                     <div className="absolute top-0 right-0 bg-yellow-100 text-yellow-700 text-[10px] font-bold px-2 py-0.5 rounded-bl-lg">
                         x{nextMultiplier} Bonus
                     </div>
                 )}
                 <div>
                   <h3 className="font-semibold text-lg text-slate-800 dark:text-white">{habit.name}</h3>
                   <div className="flex items-center mt-2 space-x-4">
                      <div className="text-sm text-gray-500 flex items-center">
                        <Flame size={16} className={`mr-1 ${habit.streak > 10 ? 'text-orange-500 fill-current' : 'text-gray-400'}`} />
                        <span className="font-bold">{habit.streak}</span>
                        <span className="ml-1 text-xs font-normal">días</span>
                      </div>
                      <div className="text-sm text-gray-400">Mejor: {habit.bestStreak}</div>
                   </div>
                 </div>
                 <button 
                  onClick={() => toggleHabit(habit.id)}
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                    completed ? 'bg-emerald-500 text-white scale-110 shadow-lg shadow-emerald-500/30' : 'bg-gray-100 dark:bg-slate-700 text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
                  }`}
                 >
                   <CheckCircle2 size={24} />
                 </button>
              </div>
            );
         })}
       </div>

       {isModalOpen && <CreateHabitModal onClose={() => setIsModalOpen(false)} onSave={addHabit} />}
    </div>
  );
};

const CreateHabitModal = ({ onClose, onSave }: any) => {
  const [name, setName] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>('daily');

  const handleSave = () => {
    if (!name) return;
    onSave({ name, frequency });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-2xl p-6 shadow-xl">
        <h2 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">Crear Nuevo Hábito</h2>
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Nombre del Hábito</label>
                <input 
                    value={name} 
                    onChange={e => setName(e.target.value)} 
                    className="w-full bg-gray-50 dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-900 dark:text-white"
                    placeholder="Ej. Meditar 10 mins"
                    autoFocus
                />
            </div>
            <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Frecuencia</label>
                <select 
                    value={frequency} 
                    onChange={e => setFrequency(e.target.value as any)}
                    className="w-full bg-gray-50 dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg px-3 py-2 text-slate-900 dark:text-white"
                >
                    <option value="daily">Diaria</option>
                    <option value="weekly">Semanal</option>
                </select>
            </div>
        </div>
        <div className="mt-8 flex justify-end space-x-3">
          <button onClick={onClose} className="px-4 py-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">Cancelar</button>
          <button onClick={handleSave} className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold">Crear</button>
        </div>
      </div>
    </div>
  );
};

// --- REWARDS ---
export const RewardsView = ({ state, buyReward }: any) => {
  return (
    <div className="space-y-6">
       <div className="bg-slate-900 text-white p-8 rounded-3xl text-center mb-8 relative overflow-hidden shadow-xl">
          <div className="relative z-10">
            <h2 className="text-4xl font-extrabold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">{state.user.totalPoints} XP</h2>
            <p className="opacity-70">¡Gasta tus puntos ganados en recompensas!</p>
          </div>
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
       </div>

       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
         {state.rewards.map((reward: Reward) => (
           <div key={reward.id} className={`bg-white dark:bg-slate-800 p-6 rounded-xl border-2 border-transparent hover:border-blue-300 shadow-sm flex flex-col items-center text-center transition-all group`}>
             <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">{reward.icon}</div>
             <h3 className="font-bold text-slate-900 dark:text-white">{reward.name}</h3>
             <div className="mt-4 flex flex-col items-center gap-2">
                 <button 
                  onClick={() => buyReward(reward.id)}
                  disabled={state.user.totalPoints < reward.cost}
                  className="bg-blue-600 disabled:bg-gray-300 disabled:dark:bg-slate-700 text-white px-6 py-2 rounded-full font-bold hover:bg-blue-700 transition-colors w-full shadow-lg shadow-blue-500/20"
                 >
                   Canjear {reward.cost} XP
                 </button>
                 {reward.timesRedeemed > 0 && (
                     <span className="text-xs text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 px-2 py-1 rounded-full font-medium">
                         Canjeado {reward.timesRedeemed} veces
                     </span>
                 )}
             </div>
           </div>
         ))}
       </div>
    </div>
  );
};

// --- REFLECTION ---
export const ReflectionView = ({ state, addReflection }: any) => {
    const [achievements, setAchievements] = useState('');
    const [improvements, setImprovements] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = () => {
        addReflection(achievements, improvements);
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 3000);
        setAchievements('');
        setImprovements('');
    };

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700">
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-slate-900 dark:text-white">
                    <PenTool className="text-blue-600"/> Reflexión Diaria
                </h2>
                <div className="space-y-6">
                    <div>
                        <label className="block font-medium mb-2 text-slate-700 dark:text-slate-300">¿Qué logré hoy?</label>
                        <textarea 
                            className="w-full bg-gray-50 dark:bg-slate-700 rounded-xl p-4 min-h-[100px] border-0 focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white placeholder-gray-400"
                            placeholder="Terminé la propuesta del proyecto..."
                            value={achievements}
                            onChange={e => setAchievements(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block font-medium mb-2 text-slate-700 dark:text-slate-300">¿Qué puedo mejorar mañana?</label>
                        <textarea 
                            className="w-full bg-gray-50 dark:bg-slate-700 rounded-xl p-4 min-h-[100px] border-0 focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white placeholder-gray-400"
                            placeholder="Necesito concentrarme menos en los correos..."
                            value={improvements}
                            onChange={e => setImprovements(e.target.value)}
                        />
                    </div>
                    <button 
                        onClick={handleSubmit}
                        className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-all flex justify-center items-center gap-2 shadow-lg shadow-blue-500/20"
                    >
                        {submitted ? <CheckCircle2/> : 'Guardar Reflexión'}
                    </button>
                    {submitted && <p className="text-center text-emerald-500 text-sm font-medium">¡Reflexión guardada! +20 XP</p>}
                </div>
            </div>

            <div className="space-y-4">
                <h3 className="font-bold text-gray-400 uppercase text-sm tracking-wider">Reflexiones Anteriores</h3>
                {state.reflections.slice().reverse().map((r: Reflection) => (
                    <div key={r.id} className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-gray-100 dark:border-slate-700 opacity-80 hover:opacity-100 transition-opacity">
                        <div className="text-xs text-blue-600 font-bold mb-2">{r.date}</div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs text-gray-400 uppercase font-semibold">Logros</p>
                                <p className="text-sm text-slate-700 dark:text-slate-300">{r.achievements}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 uppercase font-semibold">Mejoras</p>
                                <p className="text-sm text-slate-700 dark:text-slate-300">{r.improvements}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- SETTINGS ---
export const SettingsView = ({ state, updateSettings, toggleTheme }: { state: AppState, updateSettings: (key: string, value: any) => void, toggleTheme: () => void }) => {
  const prefs = state.user.notifications;

  const handleToggle = (key: keyof NotificationPreferences) => {
    updateSettings(key, !prefs[key]);
  };

  const handleRequestPermission = async () => {
     const granted = await NotificationService.requestPermission();
     if (granted) {
       updateSettings('enabled', true);
       NotificationService.send("Notificaciones Activadas", { body: "Ahora recibirás actualizaciones de FocusFlow." });
     } else {
       alert("Permisos denegados por el navegador. Por favor permite las notificaciones en la configuración del sitio (icono del candado en la barra de direcciones).");
       updateSettings('enabled', false);
     }
  };

  const handleTestNotification = () => {
      NotificationService.send("Prueba Exitosa 🔔", { body: "Las notificaciones están funcionando correctamente." });
  };

  const ToggleItem = ({ label, desc, checked, onChange, disabled }: any) => (
    <div className={`flex justify-between items-center p-4 bg-gray-50 dark:bg-slate-700 rounded-xl ${disabled ? 'opacity-50' : ''}`}>
      <div>
        <div className="font-medium text-slate-900 dark:text-white">{label}</div>
        <div className="text-sm text-gray-500 dark:text-gray-400">{desc}</div>
      </div>
      <button 
        onClick={onChange} 
        disabled={disabled}
        className={`transition-colors ${checked ? 'text-blue-600' : 'text-gray-400'}`}
      >
        {checked ? <ToggleRight size={40} /> : <ToggleLeft size={40} />}
      </button>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-slate-900 dark:text-white">
           <Bell className="text-blue-600"/> Notificaciones y Apariencia
        </h2>

        <div className="space-y-4">
          
          {/* Theme Toggle */}
          <div className="flex justify-between items-center p-4 bg-gray-50 dark:bg-slate-700 rounded-xl mb-6">
              <div className="flex items-center gap-3">
                  <div className="p-2 bg-white dark:bg-slate-600 rounded-lg text-slate-900 dark:text-white shadow-sm">
                      {state.user.theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
                  </div>
                  <div>
                    <div className="font-medium text-slate-900 dark:text-white">Modo Oscuro</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Cambiar apariencia de la aplicación</div>
                  </div>
              </div>
              <button 
                onClick={toggleTheme} 
                className={`transition-colors ${state.user.theme === 'dark' ? 'text-blue-600' : 'text-gray-400'}`}
              >
                {state.user.theme === 'dark' ? <ToggleRight size={40} /> : <ToggleLeft size={40} />}
              </button>
          </div>

          <div className="flex justify-between items-center p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900 rounded-xl">
             <div>
                <div className="font-bold text-blue-800 dark:text-blue-300">Activar Notificaciones Push</div>
                <div className="text-sm text-blue-600 dark:text-blue-400">Permitir que FocusFlow envíe notificaciones</div>
             </div>
             <button 
                onClick={handleRequestPermission}
                className={`px-4 py-2 rounded-lg font-bold text-sm transition-colors ${prefs.enabled ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
             >
                {prefs.enabled ? 'Activo' : 'Activar'}
             </button>
          </div>

          <div className="pt-4 border-t border-gray-100 dark:border-slate-700 space-y-4">
             {/* Test Button */}
             {prefs.enabled && (
                 <div className="flex justify-end">
                     <button 
                        onClick={handleTestNotification}
                        className="text-xs bg-gray-200 dark:bg-slate-600 hover:bg-gray-300 dark:hover:bg-slate-500 px-3 py-1 rounded-md text-gray-700 dark:text-gray-200 transition-colors"
                     >
                         🔔 Probar Notificación
                     </button>
                 </div>
             )}

             <ToggleItem 
                label="Resumen Diario" 
                desc="Recibe un resumen de tus tareas y hábitos"
                checked={prefs.dailyReminderEnabled} 
                onChange={() => handleToggle('dailyReminderEnabled')} 
                disabled={!prefs.enabled}
             />
             
             {prefs.enabled && prefs.dailyReminderEnabled && (
                <div className="ml-4 p-4 bg-gray-50 dark:bg-slate-700 rounded-lg flex items-center gap-4 animate-in slide-in-from-top-2">
                   <Clock size={20} className="text-gray-500"/>
                   <label className="font-medium text-sm text-slate-700 dark:text-slate-300">Hora del recordatorio:</label>
                   <input 
                      type="time" 
                      value={prefs.dailyReminderTime}
                      onChange={(e) => updateSettings('dailyReminderTime', e.target.value)}
                      className="bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded px-2 py-1 text-slate-900 dark:text-white"
                   />
                </div>
             )}

             <ToggleItem 
                label="Tareas Pendientes" 
                desc="Recordarme tareas de alta prioridad"
                checked={prefs.notifyTasks} 
                onChange={() => handleToggle('notifyTasks')}
                disabled={!prefs.enabled}
             />
             <ToggleItem 
                label="Rachas de Hábitos" 
                desc="Recordarme mantener mi racha"
                checked={prefs.notifyHabits} 
                onChange={() => handleToggle('notifyHabits')}
                disabled={!prefs.enabled}
             />
             <ToggleItem 
                label="Recompensas y Niveles" 
                desc="Notificar cuando desbloquee ítems"
                checked={prefs.notifyRewards} 
                onChange={() => handleToggle('notifyRewards')}
                disabled={!prefs.enabled}
             />
          </div>
        </div>
      </div>
    </div>
  );
};