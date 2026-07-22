import { type Repository } from "../../../types";
import { RepositoryImportForm } from "./RepositoryImportForm/RepositoryImportForm";
import { RepositoryList } from "./RepositoryList/RepositoryList";
import styles from "./RepositorySidebar.module.css";

type RepositorySidebarProps = {
  repositories: Repository[];
  selectedId: number | null;
  onSelect: (repo: Repository) => void;
  isImportOpen: boolean;
  onToggleImport: () => void;
  onImport: (url: string) => Promise<void>;
  error?: string;
}

function RepositorySidebar({
  repositories,
  selectedId,
  onSelect,
  isImportOpen,
  onToggleImport,
  onImport,
  error,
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
    </aside>
  );
}

export {RepositorySidebar}
