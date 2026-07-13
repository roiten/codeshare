import { useEffect } from "react";
import type { Repository } from "../types";
import styles from "./RepositoryList.module.css";

interface Props {
  repositories: Repository[];
  selectedId: number | null;
  onSelect: (repository: Repository) => void;
}

export function RepositoryList({ repositories, selectedId, onSelect }: Props) {
  if (!repositories.length) return <p className={styles.empty}>No repositories yet.</p>;
  
  useEffect(() => console.log(repositories), [repositories]);
  
  return (
    <ul className={styles.list}>
      {repositories.map((repository) => (
        <li key={repository.id}>
          <button
            className={repository.id === selectedId ? styles.selected : ""}
            onClick={() => onSelect(repository)}
          >
            {repository.cache_name || repository.url}
          </button>
        </li>
      ))}
    </ul>
  );
}