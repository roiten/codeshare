import { type Repository, type Patch, type PatchDetails } from "../..";
import { PatchList } from "../PatchList/PatchList";
import { PatchDetailsView } from "../PatchDetailsView/PatchDetailsView";
import styles from "./RepositoryContent.module.css";

interface RepositoryContentProps {
  repository: Repository | null;
  patchList: {
    patches: Patch[] | null;
    selectedHash: string;
    setSelectedHash: (hash: string) => void;
    error?: string;
  };
  details: {
    details: PatchDetails | null;
    error?: string;
  };
}

export function RepositoryContent({
  repository,
  patchList,
  details,
}: RepositoryContentProps) {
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
          <h2>{repository.cache_name || repository.url}</h2>
          <span>Patches</span>
        </div>
      </header>
      
      {patchList.error && <p className={styles.error}>{patchList.error}</p>}
      
      {patchList.patches === null && !patchList.error && (
        <p className={styles.placeholder}>Loading patches...</p>
      )}
      
      {patchList.patches?.length === 0 && (
        <p className={styles.placeholder}>No patches yet.</p>
      )}
      
      {patchList.patches && patchList.patches.length > 0 && (
        <div className={styles.repositoryGrid}>
          <PatchList
            patches={patchList.patches}
            selectedHash={patchList.selectedHash}
            onSelect={patchList.setSelectedHash}
          />
          <section className={styles.patchDetails}>
            {patchList.selectedHash && (
              <PatchDetailsView
                patch={details.details}
                repositoryId={repository.id}
                error={details.error}
                isLoading={!details.details && !details.error}
              />
            )}
          </section>
        </div>
      )}
    </section>
  );
}
