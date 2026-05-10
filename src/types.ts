export type Category = 'work' | 'school' | 'personal';
export type Priority = 'chaos' | 'vibe' | 'chill';

export interface Subtask {
  id: string;
  text: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  category: Category;
  priority: Priority;
  dueDate: any; // Firestore Timestamp
  completed: boolean;
  isMercy?: boolean;
  userId: string;
  subtasks?: Subtask[];
  focusSessions?: number;
  totalFocusTime?: number;
  recurring?: 'none' | 'daily' | 'weekly' | 'monthly';
  linkedEventId?: string;
  createdAt: any;
  updatedAt: any;
}

export interface Event {
  id: string;
  title: string;
  startTime: any;
  endTime: any;
  category: Category;
  notes?: string;
  userId: string;
  reminder?: {
    enabled: boolean;
    minutesBefore: number;
    alarm: boolean;
  };
  createdAt: any;
  updatedAt: any;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  createdAt: any;
  updatedAt: any;
}
