import { RepositoryImportForm, RepositoryList, type Repository } from "../..";
import styles from "./RepositorySidebar.module.css";

interface RepositorySidebarProps {
  repositories: Repository[];
  selectedId: number | null;
  onSelect: (repo: Repository) => void;
  isImportOpen: boolean;
  onToggleImport: () => void;
  onImport: (url: string) => Promise<void>;
  error?: string;
  onLogout: () => void;
}

export function RepositorySidebar({
  repositories,
  selectedId,
  onSelect,
  isImportOpen,
  onToggleImport,
  onImport,
  error,
  onLogout,
}: RepositorySidebarProps) {
  return (
    <aside className={styles.sidebar}>
      <header className={styles.sidebarHeader}>
        <h1>Repositories</h1>
        <button
          aria-label="Import repository"
          className={styles.addButton}
          onClick={onToggleImport}
        >
          {isImportOpen ? "-" : "+"}
        </button>
      </header>
      {isImportOpen && <RepositoryImportForm onImport={onImport} />}
      {error && <p className={styles.error}>{error}</p>}
      <RepositoryList
        repositories={repositories}
        selectedId={selectedId}
        onSelect={onSelect}
      />
      <button className={styles.logout} onClick={onLogout}>
        Log out
      </button>
    </aside>
  );
}
