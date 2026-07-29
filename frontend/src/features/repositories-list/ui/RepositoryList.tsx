import type { RepositoryWithOwnership } from '@/widgets/repository-sidebar/hooks/useRepositories.ts';
import styles from './RepositoryList.module.css';

type Props = {
  repositories: RepositoryWithOwnership[];
  selectedId: number | null;
  onSelect: (repository: RepositoryWithOwnership) => void;
};

function RepositoryList({ repositories, selectedId, onSelect }: Props) {
  if (!repositories.length) {
    return <p className={styles.empty}>No repositories yet.</p>;
  }

  return (
    <ul className={styles.list}>
      {repositories.map((repository) => (
        <li key={repository.id}>
          <button
            className={repository.id === selectedId ? styles.selected : ''}
            onClick={() => onSelect(repository)}
          >
            <span>{repository.cacheName}</span>
            <span>{repository.isOwner ? ' (owner)' : ' (trusted)'}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export { RepositoryList };
