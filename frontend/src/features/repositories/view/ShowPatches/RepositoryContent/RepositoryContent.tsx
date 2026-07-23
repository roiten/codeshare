import type { Repository, Patch, PatchDetails } from "../../../types";
import { PatchList } from "./PatchList/PatchList";
import { PatchDetailsView } from "./PatchDetails/PatchDetails";
import styles from "./RepositoryContent.module.css";
import Dropdown from "../../../../../shared/components/Dropdown/Dropdown";
import { useNavigate } from "react-router-dom";

type RepositoryContentProps = {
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

function RepositoryContent({
  repository,
  patchList,
  details,
}: RepositoryContentProps) {
  const navigate = useNavigate();

  if (!repository) {
    return (
      <section className={styles.content}>
        <p className={styles.placeholder}>
          Select repository
        </p>
      </section>
    );
  }

  return (
    <section className={styles.content}>
      <header className={styles.contentHeader}>
        <div>
          <h2>{repository.cache_name}</h2>
          <Dropdown 
            title="channel" 
            options={[{ title: "main" }, { title: "dev" }]} 
          />
          <span>Patches</span>
        </div>
        <a onClick={() => navigate(`/review/new/${repository.id}`)}>Create review request</a>
      </header>      

      {
        patchList.error && 
        <p className={styles.error}>
          {patchList.error}
        </p>
      }
      
      {
        patchList.patches === null &&
        !patchList.error && (
          <p className={styles.placeholder}>
            Loading patches...
          </p>
        )
      }
      
      {patchList.patches?.length === 0 && (
        <p className={styles.placeholder}>No patches yet.</p>
      )}
      
      {patchList.patches && patchList.patches.length > 0 && (
        <div className={styles.repositoryFiles}>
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


export {RepositoryContent}