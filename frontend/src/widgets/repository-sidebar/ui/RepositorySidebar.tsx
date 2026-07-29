import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { appStoreActions, useAppStore } from '@/shared/store/appStore';
import { RepositoryImportForm } from '@/features/import-repository';
import { RepositoryList } from '@/features/repositories-list';
import { useRepositories } from '@/widgets/repository-sidebar/hooks/useRepositories';
import type { RepositoryWithOwnership } from '@/widgets/repository-sidebar/hooks/useRepositories';
import styles from './RepositorySidebar.module.css';

function RepositorySidebar() {
  const [isImportOpen, setIsImportOpen] = useState(false);
  const selected = useAppStore((state) => state.selectedRepository);
  const navigate = useNavigate();
  const { repositoryId } = useParams();
  const { repositories, error, loadRepositories, importRepository } = useRepositories();

  useEffect(() => {
    loadRepositories();
  }, []);

  useEffect(() => {
    if (!repositoryId || repositories.length === 0) return;

    const routeRepository = repositories.find(
      (repository) => repository.id === Number(repositoryId),
    );

    if (routeRepository && routeRepository.id !== selected?.id) {
      appStoreActions.selectRepository(routeRepository);
    }
  }, [repositoryId, repositories, selected?.id]);

  async function handleImport(url: string) {
    await importRepository(url);
    setIsImportOpen(false);
  }

  function handleSelect(repository: RepositoryWithOwnership) {
    appStoreActions.selectRepository(repository);
    navigate('/repositories');
  }

  return (
    <aside className={styles.sidebar}>
      <header className={styles.sidebarHeader}>
        <h1>Repositories</h1>
        <button
          aria-label="Import repository"
          className={styles.addButton}
          onClick={() => setIsImportOpen((current) => !current)}
        >
          {isImportOpen ? '-' : '+'}
        </button>
      </header>
      {isImportOpen && <RepositoryImportForm onImport={handleImport} />}
      {error && <p className={styles.error}>{error}</p>}
      <RepositoryList
        repositories={repositories}
        selectedId={selected?.id ?? null}
        onSelect={handleSelect}
      />
    </aside>
  );
}

export { RepositorySidebar };
