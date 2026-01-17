'use client';

import { useState } from 'react';
import { Task } from '@/types';

interface TodoListProps {
  tasks: Task[];
  onAddTask: (title: string) => void;
  onCompleteTask: (taskId: string) => void;
  onTaskClick: (task: Task) => void;
}

export default function TodoList({
  tasks,
  onAddTask,
  onCompleteTask,
  onTaskClick,
}: TodoListProps) {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskTitle.trim()) {
      onAddTask(newTaskTitle.trim());
      setNewTaskTitle('');
    }
  };

  const sortedTasks = [...tasks].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-[var(--accent)]" />
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)] uppercase tracking-wider">
            Quick Add
          </h2>
        </div>
        <span className="text-[10px] text-[var(--text-muted)] font-mono">
          {tasks.length} pending
        </span>
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="mb-4">
        <div className={`
          relative transition-all duration-200
          ${isFocused ? 'transform scale-[1.01]' : ''}
        `}>
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Type and press enter..."
            className={`
              w-full bg-[var(--bg-secondary)] border px-4 py-3 text-sm
              text-[var(--text-primary)] placeholder-[var(--text-muted)]
              focus:outline-none transition-all duration-200
              ${isFocused
                ? 'border-[var(--accent)] shadow-[0_0_20px_var(--accent-glow)]'
                : 'border-[var(--border-default)] hover:border-[var(--border-hover)]'
              }
            `}
          />
          {newTaskTitle && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <kbd className="text-[10px] text-[var(--text-muted)] bg-[var(--bg-elevated)] px-1.5 py-0.5 border border-[var(--border-default)]">
                ↵
              </kbd>
            </div>
          )}
        </div>
      </form>

      {/* Task List */}
      <div className="flex-1 overflow-y-auto -mx-1 px-1 space-y-1">
        {sortedTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="w-8 h-8 border border-dashed border-[var(--border-default)] flex items-center justify-center mb-3">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="text-[var(--text-muted)]"
              >
                <polyline points="9 11 12 14 22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              All caught up!
            </p>
          </div>
        ) : (
          sortedTasks.map((task, index) => (
            <div
              key={task.id}
              className="group flex items-center gap-3 p-3 -mx-1
                         hover:bg-[var(--bg-elevated)] transition-colors duration-150
                         opacity-0 animate-fade-in"
              style={{ animationDelay: `${index * 0.03}s` }}
            >
              {/* Custom checkbox */}
              <button
                onClick={() => onCompleteTask(task.id)}
                className="relative w-4 h-4 border border-[var(--border-default)]
                           hover:border-[var(--accent)] transition-colors duration-150
                           flex items-center justify-center flex-shrink-0"
              >
                <span className="opacity-0 group-hover:opacity-100 text-[var(--accent)] text-xs transition-opacity">
                  ✓
                </span>
              </button>

              {/* Task title */}
              <span
                onClick={() => onTaskClick(task)}
                className="flex-1 text-sm text-[var(--text-secondary)] truncate cursor-pointer
                           hover:text-[var(--text-primary)] transition-colors duration-150"
              >
                {task.title}
              </span>

              {/* Arrow indicator */}
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
