import React from 'react';
import { Search, X } from 'lucide-react';

export default function SearchFilterBar({
  query,
  onQueryChange,
  placeholder,
  filters = [],
  activeFilter,
  onFilterChange,
  accentColor = 'var(--green)',
}) {
  return (
    <div className="form-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="picker-search" style={{ margin: 0 }}>
        <Search size={16} className="picker-search-icon" />
        <input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={placeholder}
        />
        {query && (
          <button
            type="button"
            className="picker-clear-btn"
            onClick={() => onQueryChange('')}
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {filters.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {filters.map((f) => {
            const active = activeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onFilterChange(f.id)}
                className="nav-pill-btn"
                style={{
                  fontSize: 11.5,
                  padding: '5px 11px',
                  background: active ? accentColor : '#fff',
                  color: active ? '#fff' : 'var(--text)',
                  borderColor: active ? accentColor : 'var(--border)',
                }}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
