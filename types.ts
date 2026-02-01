export enum Category {
  PERSONAL = 'Personal',
  RELIGIOUS = 'Religious',
  LEARNING = 'Learning',
  WORK_DAILY = 'Work (Daily)',
  WORK_WEEKLY = 'Work (Weekly)',
  WORK_MONTHLY = 'Work (Monthly)',
  WORK_YEARLY = 'Work (Yearly)'
}

export enum Priority {
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low'
}

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  category: Category;
  priority: Priority;
  dueDate: string;
  createdAt: number;
}

export type FilterType = 'all' | 'active' | 'completed';