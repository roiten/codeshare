import React from 'react';
import styles from '../AssignedReviews.module.css';

type FilterType = 'all' | 'open' | 'answered' | 'closed';

interface ReviewFiltersProps {
  activeFilter: FilterType;
  counts: Record<FilterType, number>;
  onFilterChange: (filter: FilterType) => void;
}

export function ReviewFilters({ activeFilter, counts, onFilterChange }: ReviewFiltersProps) {
  const filters: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'все' },
    { key: 'open', label: 'открытые' },
    { key: 'answered', label: 'отвеченные' },
    { key: 'closed', label: 'закрытые' },
  ];

  return (
    <nav className={styles.filters}>
      {filters.map(({ key, label }) => (
        <button
          key={key}
          className={`${styles.filterLink} ${activeFilter === key ? styles.filterLinkActive : ''}`}
          onClick={() => onFilterChange(key)}
        >
          {label} ({counts[key]})
        </button>
      ))}
    </nav>
  );
}