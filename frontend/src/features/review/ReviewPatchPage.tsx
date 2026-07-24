import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { appStoreActions, useAppStore } from "../../shared/store/appStore";
import { repositoriesApi } from "./api/repositoriesApi";
import { usePatchDetails } from "./hooks/usePatchDetails";
import { RepositoryContent } from "./view/ShowPatches/RepositoryContent/RepositoryContent";
import styles from "./ReviewPatchPage.module.css";
import { type Patch, type Repository, type ReviewPatch } from "./types";
import { reviewsApi } from "./api/reviewApi";

type ReviewPatchPageProps = {
  reviewId?: number;
};

function ReviewPatchPage({ reviewId: reviewIdProp }: ReviewPatchPageProps) {
  const params = useParams();
  const reviewId = reviewIdProp ?? Number(params.reviewId);
  const selectedHash = useAppStore((state) => state.selectedPatchHash);
  const [repository, setRepository] = useState<Repository | null>(null);
  const [patches, setPatches] = useState<Patch[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    appStoreActions.selectReview(reviewId)
  }, [])

  useEffect(() => {
    let cancelled = false;

    async function loadReviewPatches() {
      if (!reviewId || Number.isNaN(reviewId)) {
        setError("Invalid review id");
        setPatches([]);
        return;
      }

      setError("");
      setRepository(null);
      setPatches(null);
      appStoreActions.selectPatch("");

      try {
        const review = await reviewsApi.getById(reviewId);
        const repositoryId = review.repositoryId;

        if (!repositoryId) {
          throw new Error("Review does not include repository id");
        }

        const [repositories, reviewPatches, repositoryPatches] =
          await Promise.all([
            repositoriesApi.getAll(),
            reviewsApi.getPatchesByReviewId(reviewId),
            repositoriesApi.getPatches(repositoryId),
          ]);

        if (cancelled) return;

        const currentRepository =
          repositories.find((item) => item.id === repositoryId) ?? {
            id: repositoryId,
            url: "",
            cache_name: `repository-${repositoryId}`,
          };

        const repositoryPatchMap = new Map(
          repositoryPatches.map((patch) => [patch.hash, patch]),
        );

        const patchList = (reviewPatches as ReviewPatch[])
          .map((reviewPatch) => reviewPatch.patchHash)
          .filter((hash): hash is string => Boolean(hash))
          .map(
            (hash) =>
              repositoryPatchMap.get(hash) ?? {
                hash,
                authors: [],
                message: hash,
              },
          );

        setRepository(currentRepository);
        setPatches(patchList);
        appStoreActions.selectPatch(patchList[0]?.hash ?? "");
      } catch (reason) {
        if (!cancelled) {
          setError(
            reason instanceof Error
              ? reason.message
              : "Could not load review patches",
          );
          setPatches([]);
        }
      }
    }

    loadReviewPatches();

    return () => {
      cancelled = true;
    };
  }, [reviewId]);

  const details = usePatchDetails(repository?.id ?? null, selectedHash);

  const patchList = useMemo(
    () => ({
      patches,
      selectedHash,
      setSelectedHash: appStoreActions.selectPatch,
      error,
    }),
    [error, patches, selectedHash],
  );

  if (error && patches?.length === 0) {
    return <main className={styles.page}>{error}</main>;
  }

  if (!repository) {
    return <main className={styles.page}>
      {/* Loading review... */}
      </main>;
  }

  return (
    <main className={styles.reviewPage}>
      <RepositoryContent
        repository={repository}
        patchList={patchList}
        details={details}
      />
    </main>
  );
}

export { ReviewPatchPage };
