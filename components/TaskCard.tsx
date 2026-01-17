'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task, TaskStatus, PRIORITIES } from '@/types';

interface TaskCardProps {
  task: Task;
  onClick?: () => void;
  onDelete?: () => void;
  isDragOverlay?: boolean;
}

const statusColors: Record<TaskStatus, string> = {
  'todo': 'var(--status-todo)',
  'in-progress': 'var(--status-progress)',
  'complete': 'var(--status-complete)',
};

function formatDueDate(timestamp: number): { text: string; isOverdue: boolean; isToday: boolean } {
  const now = new Date();
  const due = new Date(timestamp);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const diffDays = Math.ceil((dueDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { text: `${Math.abs(diffDays)}d overdue`, isOverdue: true, isToday: false };
  } else if (diffDays === 0) {
    return { text: 'Today', isOverdue: false, isToday: true };
  } else if (diffDays === 1) {
    return { text: 'Tomorrow', isOverdue: false, isToday: false };
  } else if (diffDays <= 7) {
    return { text: `${diffDays}d`, isOverdue: false, isToday: false };
  } else {
    return {
      text: due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      isOverdue: false,
      isToday: false
    };
  }
}

export default function TaskCard({ task, onClick, onDelete, isDragOverlay }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const accentColor = statusColors[task.status];
  const priorityConfig = PRIORITIES.find(p => p.id === task.priority);
  const dueInfo = task.dueDate ? formatDueDate(task.dueDate) : null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`
        relative group cursor-grab active:cursor-grabbing
        bg-[var(--bg-card)] border border-[var(--border-default)]
        hover:border-[var(--border-hover)] hover-lift
        transition-all duration-200
        ${isDragging ? 'opacity-40' : ''}
        ${isDragOverlay ? 'shadow-2xl border-[var(--accent)]' : ''}
      `}
      onClick={() => {
        if (!isDragging && onClick) {
          onClick();
        }
      }}
    >
      {/* Left accent border */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 transition-all duration-200
                   group-hover:w-1.5"
        style={{ backgroundColor: accentColor }}
      />

      <div className="p-4 pl-5">
        {/* Header row: Priority + Delete */}
        <div className="flex items-center justify-between gap-2 mb-2">
          {/* Priority badge */}
          <div
            className="flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider"
            style={{
              backgroundColor: `color-mix(in srgb, ${priorityConfig?.color} 15%, transparent)`,
              color: priorityConfig?.color,
            }}
          >
            <div
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: priorityConfig?.color }}
            />
            {priorityConfig?.label}
          </div>

          {/* Delete button */}
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="opacity-0 group-hover:opacity-100 p-1.5 -m-1
                         text-[var(--text-muted)] hover:text-[var(--status-delete)]
                         hover:bg-[var(--status-delete)]/10
                         transition-all duration-150"
              aria-label="Delete task"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>

        {/* Title */}
        <h3 className="text-sm font-medium text-[var(--text-primary)] leading-snug">
          {task.title}
        </h3>

        {/* Description */}
        {task.description && (
          <p className="text-xs text-[var(--text-tertiary)] mt-1.5 line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}

        {/* Tags */}
        {task.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {task.tags.map(tag => (
              <span
                key={tag}
                className="px-2 py-0.5 text-[10px] text-[var(--text-secondary)]
                           bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Footer: Date + Due date */}
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-1 h-1 rounded-full"
              style={{ backgroundColor: accentColor }}
            />
            <span className="text-[10px] text-[var(--text-muted)] font-mono uppercase tracking-wider">
              {new Date(task.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}
            </span>
          </div>

          {/* Due date */}
          {dueInfo && (
            <div
              className={`flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider ${
                dueInfo.isOverdue
                  ? 'text-[var(--status-delete)]'
                  : dueInfo.isToday
                  ? 'text-[var(--status-progress)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              <svg
                width="10"
                height="10"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              {dueInfo.text}
            </div>
          )}
        </div>
      </div>

      {/* Subtle hover glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          background: `linear-gradient(135deg, transparent 50%, color-mix(in srgb, ${accentColor} 5%, transparent) 100%)`,
        }}
      />
    </div>
  );
}
