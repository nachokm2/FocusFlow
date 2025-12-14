import React, { useState, useEffect, useRef } from 'react';
import { Layout } from './components/Layout';
import { DashboardView, TasksView, HabitsView, RewardsView, ReflectionView, SettingsView, CalendarView } from './components/Views';
import { AIChatModal, LiveVoiceModal } from './components/AIModules';
import { AppState, Task, Habit, Priority, TaskType, TaskStatus, Reflection, NotificationPreferences, ExternalEvent } from './types';
import { geminiService } from './services/geminiService';
import { NotificationService } from './services/notificationService';

// Helper for Yesterday's date
const getYesterday = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split('T')[0];
}

// Initial Mock Data
const INITIAL_STATE: AppState = {
  user: {
    name: 'Alex',
    level: 5,
    totalPoints: 2450,
    currentStreak: 12, // Streak > 10, so multiplier starts at x2
    theme: 'light',
    googleCalendarConnected: false,
    notifications: {
      enabled: false,
      dailyReminderEnabled: true,
      dailyReminderTime: "09:00",
      notifyTasks: true,
      notifyHabits: true,
      notifyRewards: true
    }
  },
  tasks: [
    { 
        id: '1', 
        title: 'Terminar propuesta de proyecto', 
        categoryId: 'work', 
        type: TaskType.ONE_TIME, 
        priority: Priority.HIGH, 
        status: TaskStatus.PENDING, 
        date: getYesterday(), // OVERDUE for demonstration
        timeStart: '10:00',
        duration: 120, // 2 hours
        points: 50, 
        tags: ['importante', 'cliente'],
        difficulty: 'Difícil',
        subtasks: [
            { id: 'st1', title: 'Investigar competidores', completed: true, points: 15 },
            { id: 'st2', title: 'Redactar borrador', completed: false, points: 20 },
            { id: 'st3', title: 'Revisión final', completed: false, points: 15 }
        ]
    },
    { 
        id: '2', 
        title: 'Rutina de Gimnasio', 
        categoryId: 'sports', 
        type: TaskType.DAILY, 
        priority: Priority.MEDIUM, 
        status: TaskStatus.PENDING, 
        date: new Date().toISOString().split('T')[0], 
        timeStart: '07:00',
        duration: 60,
        points: 20, 
        tags: ['salud'] 
    },
    { 
        id: '3', 
        title: 'Hacer la compra semanal', 
        categoryId: 'home', 
        type: TaskType.WEEKLY, 
        priority: Priority.LOW, 
        status: TaskStatus.COMPLETED, 
        date: new Date().toISOString().split('T')[0], 
        timeStart: '18:00',
        duration: 45,
        points: 30, 
        tags: [] 
    },
  ],
  habits: [
    { id: 'h1', name: 'Meditación matutina', streak: 12, bestStreak: 20, lastCompletedDate: null, frequency: 'daily' },
    { id: 'h2', name: 'Beber 2L de agua', streak: 5, bestStreak: 5, lastCompletedDate: null, frequency: 'daily' },
    { id: 'h3', name: 'Sin azúcar', streak: 3, bestStreak: 15, lastCompletedDate: new Date().toISOString().split('T')[0], frequency: 'daily' },
    { id: 'h4', name: 'Leer 20 páginas', streak: 8, bestStreak: 14, lastCompletedDate: null, frequency: 'daily' },
    { id: 'h5', name: 'Hacer 30 min de ejercicio', streak: 2, bestStreak: 10, lastCompletedDate: null, frequency: 'daily' },
    { id: 'h6', name: 'Hacer la cama', streak: 25, bestStreak: 25, lastCompletedDate: new Date().toISOString().split('T')[0], frequency: 'daily' },
  ],
  rewards: [
    { id: 'r1', name: 'Día libre (Cheat Day)', cost: 500, icon: '🍔', timesRedeemed: 0 },
    { id: 'r2', name: 'Libro o Videojuego nuevo', cost: 1000, icon: '🎮', timesRedeemed: 0 },
    { id: 'r3', name: 'Noche de Cine VIP', cost: 1500, icon: '🎬', timesRedeemed: 0 },
    { id: 'r4', name: 'Cena en Restaurante de Lujo', cost: 3000, icon: '🍷', timesRedeemed: 0 },
    { id: 'r5', name: 'Día de Spa / Masaje', cost: 4500, icon: '💆', timesRedeemed: 0 },
    { id: 'r6', name: 'Escapada de Fin de Semana', cost: 8000, icon: '✈️', timesRedeemed: 0 },
    { id: 'r7', name: 'Gadget Tech (Auriculares/Reloj)', cost: 15000, icon: '🎧', timesRedeemed: 0 },
    { id: 'r8', name: 'Renovación de Setup de Trabajo', cost: 25000, icon: '🖥️', timesRedeemed: 0 },
    { id: 'r9', name: 'Viaje Internacional Soñado', cost: 50000, icon: '🌍', timesRedeemed: 0 },
  ],
  reflections: [
      { id: 'ref1', date: '2023-10-26', achievements: 'Programé mucho hoy', improvements: 'Dormir más temprano' }
  ],
  externalEvents: []
};

// --- LOGIC HELPER ---
const getMultiplier = (streak: number) => {
  // Logic: 0-9: x1, 10-19: x2, 20-29: x3, etc.
  if (streak < 10) return 1;
  return 1 + Math.floor(streak / 10);
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isLiveOpen, setIsLiveOpen] = useState(false);
  const lastNotificationRun = useRef<string | null>(null);

  // Initialize
  useEffect(() => {
    geminiService.getQuickMotivation(state.user.name).then(quote => {
        console.log("Daily Quote:", quote);
    });

    if (Notification.permission === 'granted') {
      setState(prev => ({ 
        ...prev, 
        user: { 
          ...prev.user, 
          notifications: { ...prev.user.notifications, enabled: true } 
        } 
      }));
    }
  }, []);

  // Theme Sync Effect
  useEffect(() => {
    if (state.user.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.user.theme]);

  // Notification Polling
  useEffect(() => {
    const interval = setInterval(() => {
       const prefs = state.user.notifications;
       if (!prefs.enabled) return;

       // Check Daily Reminder
       if (prefs.dailyReminderEnabled && NotificationService.checkDailyReminder(prefs.dailyReminderTime, lastNotificationRun.current)) {
         const pendingCount = state.tasks.filter(t => t.status === TaskStatus.PENDING).length;
         NotificationService.send("Resumen Diario FocusFlow", {
           body: `Tienes ${pendingCount} tareas pendientes hoy. ¡Mantén tus rachas vivas!`
         });
         lastNotificationRun.current = new Date().toISOString().split('T')[0];
       }
    }, 60000);

    return () => clearInterval(interval);
  }, [state]);

  // Actions
  const toggleTheme = () => {
    setState(prev => ({
      ...prev,
      user: { ...prev.user, theme: prev.user.theme === 'light' ? 'dark' : 'light' }
    }));
  };

  const addTask = (taskData: Partial<Task>) => {
    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      title: taskData.title || 'Nueva Tarea',
      categoryId: taskData.categoryId || 'general',
      type: taskData.type || TaskType.ONE_TIME,
      priority: taskData.priority || Priority.MEDIUM,
      status: TaskStatus.PENDING,
      date: new Date().toISOString().split('T')[0],
      timeStart: taskData.timeStart,
      duration: taskData.duration,
      points: taskData.points || 20,
      tags: taskData.tags || [],
      difficulty: taskData.difficulty,
      subtasks: taskData.subtasks || []
    };
    setState(prev => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
  };

  const toggleTask = (taskId: string) => {
    setState(prev => {
      const task = prev.tasks.find(t => t.id === taskId);
      if (!task) return prev;

      const isCompleting = task.status === TaskStatus.PENDING;
      const newStatus = isCompleting ? TaskStatus.COMPLETED : TaskStatus.PENDING;
      
      // Multiplier Logic for Tasks (Uses Global User Streak)
      const multiplier = getMultiplier(prev.user.currentStreak);
      const basePoints = task.points;
      const finalPoints = basePoints * multiplier;

      // Add or remove points
      const pointsChange = isCompleting ? finalPoints : -finalPoints;

      // Notifications
      if (isCompleting && prev.user.notifications.enabled && prev.user.notifications.notifyTasks) {
         let body = `¡Completado! +${finalPoints} XP`;
         if (multiplier > 1) body += ` (Bonus Racha x${multiplier} 🔥)`;
         NotificationService.send("¡Tarea Completada!", { body });
      }

      return {
        ...prev,
        tasks: prev.tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t),
        user: { ...prev.user, totalPoints: Math.max(0, prev.user.totalPoints + pointsChange) }
      };
    });
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    setState(prev => {
        const task = prev.tasks.find(t => t.id === taskId);
        if (!task || !task.subtasks) return prev;

        const subtask = task.subtasks.find(st => st.id === subtaskId);
        if (!subtask) return prev;

        const isCompleting = !subtask.completed;
        const multiplier = getMultiplier(prev.user.currentStreak);
        const points = subtask.points * multiplier;

        const pointsChange = isCompleting ? points : -points;

        const updatedTasks = prev.tasks.map(t => {
            if (t.id === taskId) {
                return {
                    ...t,
                    subtasks: t.subtasks?.map(st => st.id === subtaskId ? { ...st, completed: isCompleting } : st)
                };
            }
            return t;
        });

        // Notify
        if (isCompleting && prev.user.notifications.enabled && prev.user.notifications.notifyTasks) {
             NotificationService.send("Subtarea Completada", { body: `+${points} XP (Subtarea: ${subtask.title})` });
        }

        return {
            ...prev,
            tasks: updatedTasks,
            user: { ...prev.user, totalPoints: Math.max(0, prev.user.totalPoints + pointsChange) }
        };
    });
  };

  const addHabit = (habitData: Partial<Habit>) => {
    const newHabit: Habit = {
      id: Math.random().toString(36).substr(2, 9),
      name: habitData.name || 'Nuevo Hábito',
      streak: 0,
      bestStreak: 0,
      lastCompletedDate: null,
      frequency: habitData.frequency || 'daily'
    };
    setState(prev => ({ ...prev, habits: [...prev.habits, newHabit] }));
  };

  const toggleHabit = (habitId: string) => {
    const today = new Date().toISOString().split('T')[0];
    setState(prev => {
      let pointsAwarded = 0;
      
      const newHabits = prev.habits.map(h => {
        if (h.id === habitId) {
          const isDone = h.lastCompletedDate === today;
          
          if (isDone) {
            const multiplier = getMultiplier(h.streak);
            pointsAwarded = -(10 * multiplier);
            return { ...h, lastCompletedDate: null, streak: Math.max(0, h.streak - 1) };
          } else {
            const newStreak = h.streak + 1;
            const multiplier = getMultiplier(newStreak);
            pointsAwarded = 10 * multiplier;
            
            if (prev.user.notifications.enabled && prev.user.notifications.notifyHabits) {
               if (multiplier > 1) {
                   NotificationService.send("¡Hábito en Racha!", { body: `¡${h.name} completado! Racha: ${newStreak} (Bonus x${multiplier})` });
               } else if (newStreak % 5 === 0) {
                   NotificationService.send("Racha de Hábito 🔥", { body: `¡Llevas ${newStreak} días en ${h.name}!` });
               }
            }
            
            return { ...h, lastCompletedDate: today, streak: newStreak, bestStreak: Math.max(h.bestStreak, newStreak) };
          }
        }
        return h;
      });

      return {
        ...prev,
        habits: newHabits,
        user: { ...prev.user, totalPoints: Math.max(0, prev.user.totalPoints + pointsAwarded) }
      };
    });
  };

  const buyReward = (rewardId: string) => {
    setState(prev => {
      const reward = prev.rewards.find(r => r.id === rewardId);
      if (!reward || prev.user.totalPoints < reward.cost) return prev;

      if (prev.user.notifications.enabled && prev.user.notifications.notifyRewards) {
        NotificationService.send("¡Recompensa Canjeada! 🎁", { body: `Has canjeado: ${reward.name}` });
      }

      return {
        ...prev,
        user: { ...prev.user, totalPoints: prev.user.totalPoints - reward.cost },
        rewards: prev.rewards.map(r => r.id === rewardId ? { ...r, timesRedeemed: r.timesRedeemed + 1 } : r)
      };
    });
  };

  const addReflection = (achievements: string, improvements: string) => {
      const newRef: Reflection = {
          id: Math.random().toString(),
          date: new Date().toISOString().split('T')[0],
          achievements,
          improvements
      };
      setState(prev => ({
          ...prev,
          reflections: [...prev.reflections, newRef],
          user: { ...prev.user, totalPoints: prev.user.totalPoints + 20 }
      }));
  };

  const updateSettings = (key: string, value: any) => {
    setState(prev => ({
      ...prev,
      user: {
        ...prev.user,
        notifications: {
          ...prev.user.notifications,
          [key]: value
        }
      }
    }));
  };

  const connectGoogleCalendar = () => {
    // SIMULATION: In a real app, this would trigger OAuth2 flow.
    const today = new Date().toISOString().split('T')[0];
    const mockEvents: ExternalEvent[] = [
        { id: 'g1', title: '📅 Daily Scrum', date: today, timeStart: '09:30', duration: 30, source: 'google' },
        { id: 'g2', title: '📅 Reunión Cliente', date: today, timeStart: '14:00', duration: 45, source: 'google' },
        { id: 'g3', title: '📅 Almuerzo Equipo', date: today, timeStart: '13:00', duration: 60, source: 'google', color: '#34A853' }
    ];

    setState(prev => ({
        ...prev,
        user: { ...prev.user, googleCalendarConnected: !prev.user.googleCalendarConnected },
        externalEvents: !prev.user.googleCalendarConnected ? mockEvents : []
    }));
  };

  const renderContent = () => {
    switch(activeTab) {
      case 'dashboard': return <DashboardView state={state} toggleTask={toggleTask} />;
      case 'calendar': return <CalendarView state={state} onConnectCalendar={connectGoogleCalendar} />;
      case 'tasks': return <TasksView state={state} addTask={addTask} toggleTask={toggleTask} toggleSubtask={toggleSubtask} />;
      case 'habits': return <HabitsView state={state} toggleHabit={toggleHabit} addHabit={addHabit} />;
      case 'rewards': return <RewardsView state={state} buyReward={buyReward} />;
      case 'reflection': return <ReflectionView state={state} addReflection={addReflection} />;
      case 'settings': return <SettingsView state={state} updateSettings={updateSettings} toggleTheme={toggleTheme} />;
      default: return <DashboardView state={state} toggleTask={toggleTask} />;
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      userPoints={state.user.totalPoints} 
      userLevel={state.user.level}
      onOpenChat={() => setIsChatOpen(true)}
      onOpenLive={() => setIsLiveOpen(true)}
    >
      {renderContent()}

      <AIChatModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
      <LiveVoiceModal isOpen={isLiveOpen} onClose={() => setIsLiveOpen(false)} />
    </Layout>
  );
};

export default App;