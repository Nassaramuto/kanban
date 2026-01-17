'use client';

import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Task, TaskStatus } from '@/types';
import TaskCard from './TaskCard';

interface KanbanColumnProps {
  id: TaskStatus;
  title: string;
  index: number;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onTaskDelete: (taskId: string) => void;
}

const statusColors: Record<TaskStatus, string> = {
  'todo': 'var(--status-todo)',
  'in-progress': 'var(--status-progress)',
  'complete': 'var(--status-complete)',
};

export default function KanbanColumn({
  id,
  title,
  index,
  tasks,
  onTaskClick,
  onTaskDelete,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id });
  const accentColor = statusColors[id];

  return (
    <div className="flex flex-col min-w-0 flex-1">
      {/* Column Header */}
      <div className="flex items-end gap-3 mb-4 pb-3 border-b border-[var(--border-subtle)]">
        {/* Large index number */}
        <span
          className="font-display text-4xl font-bold leading-none opacity-20"
          style={{ color: accentColor }}
        >
          {String(index).padStart(2, '0')}
        </span>
        <div className="flex-1 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {/* Status dot */}
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: accentColor }}
            />
            <h2 className="text-sm font-medium text-[var(--text-primary)] uppercase tracking-wider">
              {title}
            </h2>
          </div>
          {/* Task count */}
          <span
            className="text-xs font-mono px-2 py-0.5"
            style={{
              color: accentColor,
              backgroundColor: `color-mix(in srgb, ${accentColor} 10%, transparent)`,
            }}
          >
            {tasks.length}
          </span>
        </div>
      </div>

      {/* Droppable Area */}
      <div
        ref={setNodeRef}
        className={`
          flex-1 min-h-[250px] p-3 space-y-3 transition-all duration-200
          border-2 border-dashed
          ${isOver
            ? 'border-[var(--accent)] bg-[var(--accent-glow)]'
            : 'border-[var(--border-subtle)] bg-transparent hover:border-[var(--border-default)]'
          }
        `}
      >
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task, taskIndex) => (
            <div
              key={task.id}
              className="opacity-0 animate-fade-in-up"
              style={{ animationDelay: `${taskIndex * 0.05}s` }}
            >
              <TaskCard
                task={task}
                onClick={() => onTaskClick(task)}
                onDelete={() => onTaskDelete(task.id)}
              />
            </div>
          ))}
        </SortableContext>

        {/* Empty State */}
        {tasks.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center py-10">
            <div
              className="w-10 h-10 border-2 border-dashed mb-3 flex items-center justify-center"
              style={{ borderColor: `color-mix(in srgb, ${accentColor} 30%, transparent)` }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="text-[var(--text-muted)]"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </div>
            <p className="text-[var(--text-muted)] text-xs text-center">
              Drop tasks here
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
