import { useEffect, useMemo, useState } from 'react';
import type { Patch } from '@/entities/patch';
import type { Repository } from '@/entities/repository';
import type { ReviewPatch } from '@/entities/review';
import { reviewsApi } from '@/entities/review';
import { repositoriesApi } from '@/entities/repository';
import { appStoreActions, useAppStore } from '@/shared/store/appStore';

type ReviewPatchData = {
  repository: Repository | null;
  patches: Patch[] | null;
  error: string;
};

function useReviewPatch(reviewId: number | undefined) {
  const [data, setData] = useState<ReviewPatchData>({
    repository: null,
    patches: null,
    error: '',
  });
  const selectedHash = useAppStore((state) => state.selectedPatchHash);

  useEffect(() => {
    if (reviewId !== undefined) {
      appStoreActions.selectReview(reviewId);
    }
  }, [reviewId]);

  useEffect(() => {
    let cancelled = false;

    async function loadReviewPatches() {
      if (!reviewId || Number.isNaN(reviewId)) {
        setData({ repository: null, patches: [], error: 'Invalid review id' });
        return;
      }

      setData({ repository: null, patches: null, error: '' });
      appStoreActions.selectPatch('');

      try {
        const review = await reviewsApi.getById(reviewId);
        const repositoryId = review.repositoryId;

        if (!repositoryId) {
          throw new Error('Review does not include repository id');
        }

        const [repositories, reviewPatches, repositoryPatches] =
          await Promise.all([
            repositoriesApi.getAll(),
            reviewsApi.getPatchesByReviewId(reviewId),
            repositoriesApi.getPatches(repositoryId),
          ]);

        if (cancelled) return;

        const currentRepository = repositories.find(
          (item) => item.id === repositoryId
        ) ?? {
          id: repositoryId,
          url: '',
          cacheName: `repository-${repositoryId}`,
        };

        const repositoryPatchMap = new Map(
          repositoryPatches.map((patch) => [patch.hash, patch])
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
              }
          );

        setData({
          repository: currentRepository,
          patches: patchList,
          error: '',
        });
        appStoreActions.selectPatch(patchList[0]?.hash ?? '');
      } catch (reason) {
        if (!cancelled) {
          setData({
            repository: null,
            patches: [],
            error:
              reason instanceof Error
                ? reason.message
                : 'Could not load review patches',
          });
        }
      }
    }

    loadReviewPatches();

    return () => {
      cancelled = true;
    };
  }, [reviewId]);

  const patchList = useMemo(
    () => ({
      patches: data.patches,
      selectedHash,
      setSelectedHash: appStoreActions.selectPatch,
      error: data.error,
    }),
    [data.error, data.patches, selectedHash]
  );

  return { repository: data.repository, patchList };
}

export { useReviewPatch };
