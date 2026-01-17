'use client';

import { useState } from 'react';
import { Task, TaskStatus, TaskPriority } from '@/types';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import KanbanBoard from '@/components/KanbanBoard';
import TodoList from '@/components/TodoList';
import NoteArea from '@/components/NoteArea';
import AddTaskModal from '@/components/AddTaskModal';

export default function Home() {
  const {
    state,
    isLoaded,
    addTask,
    updateTask,
    deleteTask,
    moveTask,
    updateNotes,
    addTag,
    getTasksByStatus,
  } = useLocalStorage();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const handleAddTask = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleSaveTask = (data: {
    title: string;
    description: string;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate?: number;
    tags: string[];
  }) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
    } else {
      addTask({
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority,
        dueDate: data.dueDate,
        tags: data.tags,
      });
    }
  };

  const handleDeleteTask = () => {
    if (editingTask) {
      deleteTask(editingTask.id);
    }
  };

  const handleTodoAdd = (title: string) => {
    addTask({ title, status: 'todo', priority: 'medium', tags: [] });
  };

  const handleTodoComplete = (taskId: string) => {
    moveTask(taskId, 'complete');
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-[var(--accent)] animate-pulse" />
          <span className="text-[var(--text-tertiary)] text-sm tracking-wider uppercase">
            Loading
          </span>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen p-6 md:p-8 lg:p-10">
      {/* Editorial Header */}
      <header className="mb-10 animate-fade-in-up">
        <div className="flex items-start justify-between">
          <div className="relative">
            {/* Decorative accent line */}
            <div className="absolute -left-6 top-0 w-1 h-full bg-[var(--accent)]" />

            <p className="text-[var(--text-tertiary)] text-xs tracking-[0.3em] uppercase mb-2">
              Project Management
            </p>
            <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight">
              <span className="text-[var(--text-primary)]">VIBE</span>
              <span className="text-[var(--accent)]">.</span>
            </h1>
            <p className="text-[var(--text-secondary)] text-sm mt-3 max-w-md">
              Ship faster. Stay organized. Code through the night.
            </p>
          </div>

          {/* Stats */}
          <div className="hidden md:flex items-center gap-8 opacity-0 animate-fade-in stagger-2">
            <div className="text-right">
              <p className="font-display text-3xl font-semibold text-[var(--text-primary)]">
                {state.tasks.filter(t => t.status === 'complete').length}
              </p>
              <p className="text-[var(--text-tertiary)] text-xs tracking-wider uppercase">
                Complete
              </p>
            </div>
            <div className="w-px h-10 bg-[var(--border-default)]" />
            <div className="text-right">
              <p className="font-display text-3xl font-semibold text-[var(--status-progress)]">
                {state.tasks.filter(t => t.status === 'in-progress').length}
              </p>
              <p className="text-[var(--text-tertiary)] text-xs tracking-wider uppercase">
                In Progress
              </p>
            </div>
            <div className="w-px h-10 bg-[var(--border-default)]" />
            <div className="text-right">
              <p className="font-display text-3xl font-semibold text-[var(--accent)]">
                {state.tasks.filter(t => t.status === 'todo').length}
              </p>
              <p className="text-[var(--text-tertiary)] text-xs tracking-wider uppercase">
                Todo
              </p>
            </div>
          </div>
        </div>

        {/* Horizontal rule with accent */}
        <div className="mt-8 flex items-center gap-4">
          <div className="h-px flex-1 bg-[var(--border-subtle)]" />
          <div className="w-2 h-2 bg-[var(--accent)]" />
        </div>
      </header>

      <div className="flex flex-col xl:flex-row gap-8">
        {/* Main Board Area */}
        <div className="flex-1 min-w-0 opacity-0 animate-fade-in-up stagger-2">
          <KanbanBoard
            tasks={state.tasks}
            onTaskMove={moveTask}
            onTaskClick={handleEditTask}
            onTaskDelete={deleteTask}
            onAddTask={handleAddTask}
            availableTags={state.availableTags}
          />
        </div>

        {/* Sidebar */}
        <div className="xl:w-[340px] flex flex-col gap-6 opacity-0 animate-slide-right stagger-3">
          {/* Todo List Panel */}
          <div className="glass border border-[var(--border-subtle)] p-5 flex-1 min-h-[280px]">
            <TodoList
              tasks={getTasksByStatus('todo')}
              onAddTask={handleTodoAdd}
              onCompleteTask={handleTodoComplete}
              onTaskClick={handleEditTask}
            />
          </div>

          {/* Notes Panel */}
          <div className="glass border border-[var(--border-subtle)] p-5 flex-1 min-h-[240px]">
            <NoteArea
              notes={state.notes}
              onChange={updateNotes}
            />
          </div>
        </div>
      </div>

      {/* Modal */}
      <AddTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
        editTask={editingTask}
        availableTags={state.availableTags}
        onAddTag={addTag}
      />
    </main>
  );
}
