import { useNavigate } from 'react-router-dom';
import { useRepositoryContent } from '@/widgets/repository-content/hooks/useRepositoryContent';
import styles from './RepositoryContent.module.css';
import { FiSettings } from "react-icons/fi";
import { AccessDialog } from "@/features/give-repository-access/ui/AccessDialog.tsx";
import { useState } from "react";
import { useAppStore } from "@/shared/store/appStore.ts";
import { FileTree } from "@/features/browse-repository";
import { CodeEditor } from "@/features/view-code/ui/CodeEditor.tsx";

function RepositoryContent() {
  const navigate = useNavigate();
  const repository = useAppStore((state) => state.selectedRepository);

  const {
    tree,
    isTreeLoading,
    selectedFile,
    onSelectFile,
    fileContent,
  } = useRepositoryContent(repository?.id ?? null);

  const [isAccessDialogOpen, setIsAccessDialogOpen] = useState(false);

  if (!repository) {
    return (
      <section className={styles.content}>
        <p className={styles.placeholder}>Select repository</p>
      </section>
    );
  }

  return (
    <section className={styles.content}>
      <header className={styles.contentHeader}>
        <div>
          <h2>{repository.cacheName}</h2>
          <span>Files</span>
        </div>
        <div className={styles.headerActions}>
          <button
            className={styles.settingsBtn}
            aria-label="Repository access settings"
            onClick={() => setIsAccessDialogOpen(true)}
          >
            <FiSettings />
          </button>
          <button
            className={styles.createReviewBtn}
            onClick={() => navigate(`/review/new/${repository.id}`)}
          >
            Create review request
          </button>
        </div>
      </header>

      <div className={styles.workspace}>
        <aside className={styles.sidebar}>
          <FileTree
            tree={tree ?? null}
            isLoading={isTreeLoading}
            onSelectFile={onSelectFile}
          />
        </aside>

        <div className={styles.fileView}>
          {selectedFile ? (
            <CodeEditor code={fileContent ?? ""} />
          ) : (
            <p className={styles.placeholder}>Select a file to view its content.</p>
          )}
        </div>
      </div>

      <AccessDialog
        isOpen={isAccessDialogOpen}
        onClose={() => setIsAccessDialogOpen(false)}
        repositoryId={repository.id}
        repositoryName={repository.cacheName}
      />
    </section>
  );
}

export { RepositoryContent };
