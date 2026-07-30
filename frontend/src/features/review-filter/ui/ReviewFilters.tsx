import styles from './ReviewFilters.module.css';

type FilterType = 'all' | 'open' | 'in_progress' | 'answered' | 'closed';

interface ReviewFiltersProps {
  activeFilter: FilterType;
  counts: Record<FilterType, number>;
  onFilterChange: (filter: FilterType) => void;
}

export function ReviewFilters({ activeFilter, counts, onFilterChange }: ReviewFiltersProps) {
  const filters: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'all' },
    { key: 'open', label: 'open' },
    { key: 'in_progress', label: 'in progress' },
    { key: 'answered', label: 'answered' },
    { key: 'closed', label: 'closed' },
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
