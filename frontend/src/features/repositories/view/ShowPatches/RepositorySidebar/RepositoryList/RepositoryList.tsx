import type { Repository } from "../../../../types";
import styles from "./RepositoryList.module.css";

type Props = {
  repositories: Repository[];
  selectedId: number | null;
  onSelect: (repository: Repository) => void;
}

function RepositoryList({ repositories, selectedId, onSelect }: Props) {
  if (!repositories.length)
    return <p className={styles.empty}>No repositories yet.</p>;

  return (
    <ul className={styles.list}>
      {repositories.map((repository) => (
        <li key={repository.id}>
          <button
            className={repository.id === selectedId 
              ? styles.selected 
              : ""
            }
            onClick={() => onSelect(repository)}
          >
            {repository.cache_name}
          </button>
        </li>
      ))}
    </ul>
  );
}

export {RepositoryList}