import { AppState, DEFAULT_TAGS } from '@/types';

const STORAGE_KEY = 'vibe-coders-kanban';

export const defaultState: AppState = {
  tasks: [],
  notes: '',
  availableTags: DEFAULT_TAGS,
};

export function loadState(): AppState {
  if (typeof window === 'undefined') {
    return defaultState;
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Migration: add availableTags if missing
      if (!parsed.availableTags) {
        parsed.availableTags = DEFAULT_TAGS;
      }
      // Migration: add priority and tags to existing tasks
      if (parsed.tasks) {
        parsed.tasks = parsed.tasks.map((task: Record<string, unknown>) => ({
          ...task,
          priority: task.priority || 'medium',
          tags: task.tags || [],
        }));
      }
      return parsed;
    }
  } catch (error) {
    console.error('Failed to load state from localStorage:', error);
  }

  return defaultState;
}

export function saveState(state: AppState): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save state to localStorage:', error);
  }
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
