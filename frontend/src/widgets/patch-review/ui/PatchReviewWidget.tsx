import { usePatchDetails } from "@/entities/patch";
import { RepositoryContent } from "./RepositoryContent";
import { useReviewPatch } from "@/widgets/patch-review/hooks/useReviewPatch";
import styles from "./PatchReviewWidget.module.css";

type PatchReviewWidgetProps = {
  reviewId: number;
};

function PatchReviewWidget({ reviewId }: PatchReviewWidgetProps) {
  const { repository, patchList } = useReviewPatch(reviewId);
  const details = usePatchDetails(repository?.id ?? null, patchList.selectedHash);

  if (patchList.error && patchList.patches?.length === 0) {
    return <main className={styles.page}>{patchList.error}</main>;
  }

  if (!repository) {
    return (
      <main className={styles.page}>
        {/* Loading review... */}
      </main>
    );
  }

  return (
    <main className={styles.reviewPage}>
      <RepositoryContent
        repository={repository}
        reviewId={reviewId}
        patchList={patchList}
        details={details}
      />
    </main>
  );
}

export { PatchReviewWidget };
