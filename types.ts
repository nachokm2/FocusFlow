export enum Priority {
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW'
}

export enum TaskType {
  ONE_TIME = 'ONE_TIME',
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  HABIT = 'HABIT'
}

export enum TaskStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED'
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
  points: number;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  categoryId: string;
  type: TaskType;
  priority: Priority;
  difficulty?: string;
  status: TaskStatus;
  date: string; // ISO Date string
  timeStart?: string; // "HH:mm" (24h format)
  duration?: number; // Estimated duration in minutes
  points: number; // Points for completing the main task itself
  tags: string[];
  subtasks?: Subtask[]; // Nested subtasks
}

// New Interface for External Events
export interface ExternalEvent {
  id: string;
  title: string;
  date: string;
  timeStart: string;
  duration: number;
  source: 'google' | 'outlook';
  color?: string;
}

export interface Habit {
  id: string;
  name: string;
  streak: number;
  bestStreak: number;
  lastCompletedDate: string | null;
  frequency: 'daily' | 'weekly';
}

export interface Reward {
  id: string;
  name: string;
  cost: number;
  icon: string;
  timesRedeemed: number;
}

export interface Reflection {
  id: string;
  date: string;
  achievements: string;
  improvements: string;
}

export interface NotificationPreferences {
  enabled: boolean;
  dailyReminderEnabled: boolean; // New field for toggle functionality
  dailyReminderTime: string; // Format "HH:mm"
  notifyTasks: boolean;
  notifyHabits: boolean;
  notifyRewards: boolean;
}

export interface UserProfile {
  name: string;
  level: number;
  totalPoints: number;
  currentStreak: number;
  theme: 'light' | 'dark';
  googleCalendarConnected: boolean; // New field
  notifications: NotificationPreferences;
}

export interface AppState {
  user: UserProfile;
  tasks: Task[];
  habits: Habit[];
  rewards: Reward[];
  reflections: Reflection[];
  externalEvents: ExternalEvent[]; // New field
}