export type TaskStatus = 'todo' | 'in-progress' | 'complete';
export type TaskPriority = 'high' | 'medium' | 'low';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: number;
  tags: string[];
  createdAt: number;
}

export interface AppState {
  tasks: Task[];
  notes: string;
  availableTags: string[];
}

export interface FilterState {
  search: string;
  priority: TaskPriority | 'all';
  status: TaskStatus | 'all';
  tags: string[];
}

export const COLUMNS: { id: TaskStatus; title: string }[] = [
  { id: 'todo', title: 'Todo' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'complete', title: 'Complete' },
];

export const PRIORITIES: { id: TaskPriority; label: string; color: string }[] = [
  { id: 'high', label: 'High', color: '#FF4757' },
  { id: 'medium', label: 'Medium', color: '#FFB800' },
  { id: 'low', label: 'Low', color: '#00FFD1' },
];

export const DEFAULT_TAGS = ['bug', 'feature', 'docs', 'refactor', 'design', 'urgent'];
