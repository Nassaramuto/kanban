'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, Task, TaskStatus, TaskPriority } from '@/types';
import { loadState, saveState, generateId, defaultState } from '@/lib/storage';

interface AddTaskOptions {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: number;
  tags?: string[];
}

export function useLocalStorage() {
  const [state, setState] = useState<AppState>(defaultState);
  const [isLoaded, setIsLoaded] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Load state from localStorage on mount
  useEffect(() => {
    const loaded = loadState();
    setState(loaded);
    setIsLoaded(true);
  }, []);

  // Debounced save to localStorage
  const debouncedSave = useCallback((newState: AppState) => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    saveTimeoutRef.current = setTimeout(() => {
      saveState(newState);
    }, 300);
  }, []);

  // Update state and trigger save
  const updateState = useCallback((updater: (prev: AppState) => AppState) => {
    setState(prev => {
      const newState = updater(prev);
      debouncedSave(newState);
      return newState;
    });
  }, [debouncedSave]);

  // Task operations
  const addTask = useCallback((options: AddTaskOptions | string, description?: string, status: TaskStatus = 'todo') => {
    // Support both old signature (title, description, status) and new signature (options object)
    const opts: AddTaskOptions = typeof options === 'string'
      ? { title: options, description, status }
      : options;

    const newTask: Task = {
      id: generateId(),
      title: opts.title,
      description: opts.description,
      status: opts.status || 'todo',
      priority: opts.priority || 'medium',
      dueDate: opts.dueDate,
      tags: opts.tags || [],
      createdAt: Date.now(),
    };
    updateState(prev => ({
      ...prev,
      tasks: [...prev.tasks, newTask],
    }));
    return newTask;
  }, [updateState]);

  const updateTask = useCallback((id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => {
    updateState(prev => ({
      ...prev,
      tasks: prev.tasks.map(task =>
        task.id === id ? { ...task, ...updates } : task
      ),
    }));
  }, [updateState]);

  const deleteTask = useCallback((id: string) => {
    updateState(prev => ({
      ...prev,
      tasks: prev.tasks.filter(task => task.id !== id),
    }));
  }, [updateState]);

  const moveTask = useCallback((id: string, newStatus: TaskStatus) => {
    updateState(prev => ({
      ...prev,
      tasks: prev.tasks.map(task =>
        task.id === id ? { ...task, status: newStatus } : task
      ),
    }));
  }, [updateState]);

  // Notes operations
  const updateNotes = useCallback((notes: string) => {
    updateState(prev => ({
      ...prev,
      notes,
    }));
  }, [updateState]);

  // Tag operations
  const addTag = useCallback((tag: string) => {
    const normalizedTag = tag.toLowerCase().trim();
    if (!normalizedTag) return;

    updateState(prev => {
      if (prev.availableTags.includes(normalizedTag)) {
        return prev;
      }
      return {
        ...prev,
        availableTags: [...prev.availableTags, normalizedTag],
      };
    });
  }, [updateState]);

  // Get tasks by status
  const getTasksByStatus = useCallback((status: TaskStatus) => {
    return state.tasks.filter(task => task.status === status);
  }, [state.tasks]);

  return {
    state,
    isLoaded,
    addTask,
    updateTask,
    deleteTask,
    moveTask,
    updateNotes,
    addTag,
    getTasksByStatus,
  };
}
