import { RepositoryContent } from '@/widgets/repository-content';
import { RepositorySidebar } from '@/widgets/repository-sidebar';
import styles from './RepositoriesPage.module.css';

function RepositoriesPage() {
  return (
    <main className={styles.page}>
      <RepositorySidebar />
      <RepositoryContent />
    </main>
  );
}

export { RepositoriesPage };
