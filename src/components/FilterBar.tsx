'use client';

import { ALL_CATEGORIES, Category } from '@/lib/types';

interface FilterBarProps {
  selectedCategory: string;
  onCategoryChange: (val: string) => void;
  startDate: string;
  endDate: string;
  onStartDateChange: (val: string) => void;
  onEndDateChange: (val: string) => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onReset: () => void;
}

export default function FilterBar({
  selectedCategory,
  onCategoryChange,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  searchQuery,
  onSearchChange,
  onReset,
}: FilterBarProps) {
  const hasFilters = selectedCategory !== 'All' || startDate || endDate || searchQuery;

  return (
    <div className="glass-card filter-bar">
      <div className="filter-group">
        <label className="filter-label" htmlFor="filter-search">Search</label>
        <input
          id="filter-search"
          className="input"
          type="text"
          placeholder="Search transactions..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="filter-group">
        <label className="filter-label" htmlFor="filter-category">Category</label>
        <select
          id="filter-category"
          className="select"
          value={selectedCategory}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          <option value="All">All Categories</option>
          {ALL_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label className="filter-label" htmlFor="filter-start">From Date</label>
        <input
          id="filter-start"
          className="input"
          type="date"
          value={startDate}
          onChange={(e) => onStartDateChange(e.target.value)}
        />
      </div>

      <div className="filter-group">
        <label className="filter-label" htmlFor="filter-end">To Date</label>
        <input
          id="filter-end"
          className="input"
          type="date"
          value={endDate}
          onChange={(e) => onEndDateChange(e.target.value)}
        />
      </div>

      {hasFilters && (
        <div className="filter-group" style={{ justifyContent: 'flex-end', flex: 'none' }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={onReset}
            style={{ alignSelf: 'flex-end' }}
          >
            ✕ Reset
          </button>
        </div>
      )}
    </div>
  );
}
