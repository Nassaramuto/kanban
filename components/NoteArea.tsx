'use client';

import { useState } from 'react';

interface NoteAreaProps {
  notes: string;
  onChange: (notes: string) => void;
}

export default function NoteArea({ notes, onChange }: NoteAreaProps) {
  const [isFocused, setIsFocused] = useState(false);

  const lineCount = notes.split('\n').length;
  const charCount = notes.length;

  return (
    <div className="flex flex-col h-full">
      {/* Header with terminal style */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <div className="w-2 h-2 rounded-full bg-[var(--status-delete)] opacity-60" />
            <div className="w-2 h-2 rounded-full bg-[var(--status-progress)] opacity-60" />
            <div className="w-2 h-2 rounded-full bg-[var(--status-complete)] opacity-60" />
          </div>
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)] uppercase tracking-wider ml-2">
            Notes
          </h2>
        </div>
        <div className="flex items-center gap-3 text-[10px] text-[var(--text-muted)] font-mono">
          <span>{lineCount} lines</span>
          <span className="opacity-30">|</span>
          <span>{charCount} chars</span>
        </div>
      </div>

      {/* Terminal-style textarea */}
      <div className={`
        flex-1 relative transition-all duration-200
        ${isFocused ? 'transform scale-[1.005]' : ''}
      `}>
        {/* Decorative line numbers hint */}
        <div className="absolute left-0 top-0 bottom-0 w-8 bg-[var(--bg-secondary)] border-r border-[var(--border-subtle)] pointer-events-none flex flex-col pt-4 overflow-hidden">
          {Array.from({ length: Math.max(lineCount, 8) }).map((_, i) => (
            <div
              key={i}
              className="text-[10px] text-[var(--text-muted)] text-right pr-2 leading-[1.625rem] opacity-40"
            >
              {i + 1}
            </div>
          ))}
        </div>

        <textarea
          value={notes}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="// scratch pad..."
          spellCheck={false}
          className={`
            w-full h-full bg-[var(--bg-secondary)] border p-4 pl-10
            text-sm text-[var(--text-secondary)] leading-relaxed
            placeholder-[var(--text-muted)] resize-none
            focus:outline-none transition-all duration-200 font-mono
            ${isFocused
              ? 'border-[var(--accent)] text-[var(--text-primary)]'
              : 'border-[var(--border-default)] hover:border-[var(--border-hover)]'
            }
          `}
          style={{ lineHeight: '1.625rem' }}
        />

        {/* Cursor blink indicator when focused */}
        {isFocused && (
          <div className="absolute bottom-3 right-3 flex items-center gap-2">
            <div className="w-2 h-4 bg-[var(--accent)] animate-pulse" />
            <span className="text-[10px] text-[var(--text-muted)] font-mono uppercase">
              editing
            </span>
          </div>
        )}
      </div>

      {/* Status bar */}
      <div className="mt-3 flex items-center justify-between text-[10px] text-[var(--text-muted)]">
        <div className="flex items-center gap-2">
          <div className={`w-1.5 h-1.5 rounded-full transition-colors ${
            isFocused ? 'bg-[var(--accent)]' : 'bg-[var(--text-muted)]'
          }`} />
          <span className="font-mono uppercase tracking-wider">
            {isFocused ? 'Active' : 'Idle'}
          </span>
        </div>
        <span className="font-mono opacity-50">
          auto-saved
        </span>
      </div>
    </div>
  );
}
