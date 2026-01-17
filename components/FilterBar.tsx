'use client';

import { useState } from 'react';
import { FilterState, PRIORITIES } from '@/types';

interface FilterBarProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  availableTags: string[];
  totalTasks: number;
  filteredTasks: number;
}

export default function FilterBar({
  filters,
  onFiltersChange,
  availableTags,
  totalTasks,
  filteredTasks,
}: FilterBarProps) {
  const [showTagDropdown, setShowTagDropdown] = useState(false);

  const updateFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const toggleTag = (tag: string) => {
    const newTags = filters.tags.includes(tag)
      ? filters.tags.filter(t => t !== tag)
      : [...filters.tags, tag];
    updateFilter('tags', newTags);
  };

  const clearFilters = () => {
    onFiltersChange({
      search: '',
      priority: 'all',
      status: 'all',
      tags: [],
    });
  };

  const hasActiveFilters = filters.search || filters.priority !== 'all' || filters.tags.length > 0;

  return (
    <div className="space-y-3">
      {/* Search + Priority Row */}
      <div className="flex flex-wrap gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[200px]">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
            placeholder="Search tasks..."
            className="w-full bg-[var(--bg-elevated)] border border-[var(--border-default)]
                       pl-9 pr-4 py-2 text-sm text-[var(--text-primary)]
                       placeholder-[var(--text-muted)]
                       focus:outline-none focus:border-[var(--accent)]
                       transition-colors duration-150"
          />
          {filters.search && (
            <button
              onClick={() => updateFilter('search', '')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]
                         hover:text-[var(--text-primary)] transition-colors"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>

        {/* Priority Filter */}
        <div className="flex items-center gap-1 bg-[var(--bg-elevated)] border border-[var(--border-default)] p-1">
          <button
            onClick={() => updateFilter('priority', 'all')}
            className={`px-3 py-1.5 text-xs uppercase tracking-wider transition-colors ${
              filters.priority === 'all'
                ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
            }`}
          >
            All
          </button>
          {PRIORITIES.map(p => (
            <button
              key={p.id}
              onClick={() => updateFilter('priority', p.id)}
              className={`px-3 py-1.5 text-xs uppercase tracking-wider transition-colors flex items-center gap-1.5 ${
                filters.priority === p.id
                  ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
              }`}
            >
              <div
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: p.color }}
              />
              {p.label}
            </button>
          ))}
        </div>

        {/* Tags Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowTagDropdown(!showTagDropdown)}
            className={`flex items-center gap-2 px-3 py-2 text-xs border transition-colors ${
              filters.tags.length > 0
                ? 'bg-[var(--accent)]/10 border-[var(--accent)] text-[var(--accent)]'
                : 'bg-[var(--bg-elevated)] border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--border-hover)]'
            }`}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
              <line x1="7" y1="7" x2="7.01" y2="7" />
            </svg>
            Tags
            {filters.tags.length > 0 && (
              <span className="bg-[var(--accent)] text-[var(--bg-primary)] px-1.5 py-0.5 text-[10px] font-medium">
                {filters.tags.length}
              </span>
            )}
            <svg
              width="10"
              height="10"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className={`transition-transform ${showTagDropdown ? 'rotate-180' : ''}`}
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {showTagDropdown && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowTagDropdown(false)}
              />
              <div className="absolute top-full left-0 mt-1 z-20 bg-[var(--bg-secondary)] border border-[var(--border-default)] p-2 min-w-[160px] shadow-xl">
                {availableTags.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)] p-2">No tags available</p>
                ) : (
                  <div className="space-y-1">
                    {availableTags.map(tag => (
                      <button
                        key={tag}
                        onClick={() => toggleTag(tag)}
                        className={`w-full text-left px-3 py-1.5 text-xs transition-colors flex items-center gap-2 ${
                          filters.tags.includes(tag)
                            ? 'bg-[var(--accent)]/10 text-[var(--accent)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
                        }`}
                      >
                        <div className={`w-3 h-3 border flex items-center justify-center ${
                          filters.tags.includes(tag)
                            ? 'border-[var(--accent)] bg-[var(--accent)]'
                            : 'border-[var(--border-default)]'
                        }`}>
                          {filters.tags.includes(tag) && (
                            <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="var(--bg-primary)" strokeWidth="3">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </div>
                        {tag}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Active Filters Row */}
      {hasActiveFilters && (
        <div className="flex items-center gap-3 text-xs">
          <span className="text-[var(--text-muted)]">
            Showing {filteredTasks} of {totalTasks} tasks
          </span>

          {/* Active tag pills */}
          {filters.tags.length > 0 && (
            <div className="flex items-center gap-1">
              {filters.tags.map(tag => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2 py-0.5 bg-[var(--accent)]/10 text-[var(--accent)]"
                >
                  {tag}
                  <button
                    onClick={() => toggleTag(tag)}
                    className="hover:text-[var(--text-primary)]"
                  >
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </span>
              ))}
            </div>
          )}

          <button
            onClick={clearFilters}
            className="text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
