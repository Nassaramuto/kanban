'use client';

import { useState, useEffect } from 'react';
import { Task, TaskStatus, TaskPriority, COLUMNS, PRIORITIES } from '@/types';

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate?: number;
    tags: string[];
  }) => void;
  onDelete?: () => void;
  editTask?: Task | null;
  availableTags: string[];
  onAddTag: (tag: string) => void;
}

const statusColors: Record<TaskStatus, string> = {
  'todo': 'var(--status-todo)',
  'in-progress': 'var(--status-progress)',
  'complete': 'var(--status-complete)',
};

export default function AddTaskModal({
  isOpen,
  onClose,
  onSave,
  onDelete,
  editTask,
  availableTags,
  onAddTag,
}: AddTaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
    }
  }, [isOpen]);

  useEffect(() => {
    if (editTask) {
      setTitle(editTask.title);
      setDescription(editTask.description || '');
      setStatus(editTask.status);
      setPriority(editTask.priority || 'medium');
      setDueDate(editTask.dueDate ? new Date(editTask.dueDate).toISOString().split('T')[0] : '');
      setSelectedTags(editTask.tags || []);
    } else {
      setTitle('');
      setDescription('');
      setStatus('todo');
      setPriority('medium');
      setDueDate('');
      setSelectedTags([]);
    }
  }, [editTask, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onSave({
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        dueDate: dueDate ? new Date(dueDate).getTime() : undefined,
        tags: selectedTags,
      });
      onClose();
    }
  };

  const handleClose = () => {
    setIsAnimating(false);
    setTimeout(onClose, 150);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleAddNewTag = () => {
    const normalized = newTag.toLowerCase().trim();
    if (normalized && !availableTags.includes(normalized)) {
      onAddTag(normalized);
    }
    if (normalized && !selectedTags.includes(normalized)) {
      setSelectedTags(prev => [...prev, normalized]);
    }
    setNewTag('');
  };

  if (!isOpen) return null;

  const accentColor = statusColors[status];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity duration-300 ${
          isAnimating ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={handleClose}
      />

      {/* Modal */}
      <div
        className={`
          relative w-full max-w-xl bg-[var(--bg-secondary)] border border-[var(--border-default)]
          transition-all duration-300 ease-out max-h-[90vh] overflow-y-auto
          ${isAnimating ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-4'}
        `}
      >
        {/* Top accent line */}
        <div
          className="absolute top-0 left-0 right-0 h-1 transition-colors duration-200"
          style={{ backgroundColor: accentColor }}
        />

        {/* Header */}
        <div className="sticky top-0 bg-[var(--bg-secondary)] z-10 flex items-center justify-between p-6 pb-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-3">
            <div
              className="w-3 h-3"
              style={{ backgroundColor: accentColor }}
            />
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              {editTask ? 'Edit Task' : 'New Task'}
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)]
                       hover:bg-[var(--bg-elevated)] transition-all duration-150"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Title */}
          <div>
            <label className="block text-xs text-[var(--text-tertiary)] uppercase tracking-wider mb-2">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-default)]
                         px-4 py-3 text-sm text-[var(--text-primary)]
                         placeholder-[var(--text-muted)]
                         focus:outline-none focus:border-[var(--accent)]
                         transition-colors duration-150"
              autoFocus
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs text-[var(--text-tertiary)] uppercase tracking-wider mb-2">
              Description
              <span className="text-[var(--text-muted)] ml-1 normal-case tracking-normal">(optional)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add more details..."
              rows={2}
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-default)]
                         px-4 py-3 text-sm text-[var(--text-primary)]
                         placeholder-[var(--text-muted)] resize-none
                         focus:outline-none focus:border-[var(--accent)]
                         transition-colors duration-150"
            />
          </div>

          {/* Priority & Due Date row */}
          <div className="grid grid-cols-2 gap-4">
            {/* Priority */}
            <div>
              <label className="block text-xs text-[var(--text-tertiary)] uppercase tracking-wider mb-2">
                Priority
              </label>
              <div className="flex gap-2">
                {PRIORITIES.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPriority(p.id)}
                    className={`
                      flex-1 px-3 py-2 text-xs font-medium uppercase tracking-wider
                      border transition-all duration-150
                      ${priority === p.id
                        ? 'text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] border-[var(--border-default)] hover:border-[var(--border-hover)]'
                      }
                    `}
                    style={{
                      borderColor: priority === p.id ? p.color : undefined,
                      backgroundColor: priority === p.id ? `color-mix(in srgb, ${p.color} 10%, transparent)` : undefined,
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Due Date */}
            <div>
              <label className="block text-xs text-[var(--text-tertiary)] uppercase tracking-wider mb-2">
                Due Date
                <span className="text-[var(--text-muted)] ml-1 normal-case tracking-normal">(optional)</span>
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-default)]
                           px-4 py-2 text-sm text-[var(--text-primary)]
                           focus:outline-none focus:border-[var(--accent)]
                           transition-colors duration-150"
              />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs text-[var(--text-tertiary)] uppercase tracking-wider mb-2">
              Status
            </label>
            <div className="grid grid-cols-3 gap-2">
              {COLUMNS.map(col => {
                const isSelected = status === col.id;
                const color = statusColors[col.id];
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => setStatus(col.id)}
                    className={`
                      relative px-3 py-2.5 text-sm font-medium transition-all duration-150
                      border
                      ${isSelected
                        ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                        : 'bg-transparent text-[var(--text-secondary)] border-[var(--border-default)] hover:border-[var(--border-hover)]'
                      }
                    `}
                    style={{
                      borderColor: isSelected ? color : undefined,
                    }}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                      <span>{col.title}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-xs text-[var(--text-tertiary)] uppercase tracking-wider mb-2">
              Tags
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {availableTags.map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`
                    px-3 py-1.5 text-xs transition-all duration-150 border
                    ${selectedTags.includes(tag)
                      ? 'bg-[var(--accent)] text-[var(--bg-primary)] border-[var(--accent)]'
                      : 'text-[var(--text-secondary)] border-[var(--border-default)] hover:border-[var(--border-hover)]'
                    }
                  `}
                >
                  {tag}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddNewTag();
                  }
                }}
                placeholder="Add new tag..."
                className="flex-1 bg-[var(--bg-elevated)] border border-[var(--border-default)]
                           px-3 py-2 text-xs text-[var(--text-primary)]
                           placeholder-[var(--text-muted)]
                           focus:outline-none focus:border-[var(--accent)]
                           transition-colors duration-150"
              />
              <button
                type="button"
                onClick={handleAddNewTag}
                disabled={!newTag.trim()}
                className="px-3 py-2 text-xs border border-[var(--border-default)]
                           text-[var(--text-secondary)] hover:text-[var(--text-primary)]
                           hover:border-[var(--accent)] disabled:opacity-40
                           transition-colors duration-150"
              >
                Add
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-[var(--border-subtle)]">
            {editTask && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete();
                  onClose();
                }}
                className="flex items-center gap-2 px-4 py-2 text-sm
                           text-[var(--status-delete)] border border-[var(--status-delete)]/30
                           hover:bg-[var(--status-delete)]/10 transition-colors duration-150"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
                Delete
              </button>
            ) : (
              <div />
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-sm text-[var(--text-secondary)]
                           border border-[var(--border-default)]
                           hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]
                           transition-colors duration-150"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!title.trim()}
                className="px-5 py-2 text-sm font-medium
                           bg-[var(--accent)] text-[var(--bg-primary)]
                           hover:shadow-[0_0_20px_var(--accent-glow)]
                           disabled:opacity-40 disabled:cursor-not-allowed
                           transition-all duration-150"
              >
                {editTask ? 'Save Changes' : 'Create Task'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
