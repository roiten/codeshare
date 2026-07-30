import type { Patch, PatchDetails } from "@/entities/patch";
import type { Repository } from "@/entities/repository";
import { PatchList } from '@/widgets/patch-list';
import { PatchDetailsView } from "./PatchDetailsView";
import styles from "./RepositoryContent.module.css";
import { useNavigate } from "react-router-dom";
import { ReviewStatusDropdown } from "@/features/change-review-status";
import { useReviewStatus } from "../hooks/useReviewStatus";

type RepositoryContentProps = {
  repository: Repository | null;
  reviewId: number,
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
};

function RepositoryContent({
  repository,
  reviewId,
  patchList,
  details,
}: RepositoryContentProps) {
  const navigate = useNavigate()
  const {status, error} = useReviewStatus(reviewId)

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
          <h2>{repository.cacheName}</h2>
          <span>Patches</span>
        </div>

        {/* <span>Rejected</span> */}
        
        {status && <ReviewStatusDropdown reviewId={reviewId} currentStatus={status} />}
        <span onClick={() => navigate(`/review/edit/${repository.id}/${reviewId}`)}>Править</span>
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
            {/* Loading patches... */}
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

export { RepositoryContent };

