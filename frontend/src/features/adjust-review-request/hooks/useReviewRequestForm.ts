// /features/adjust-review-request/hooks/useReviewRequestForm.ts
import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useReviewRequestStore } from '../model/store';

export function useReviewRequestForm(
  repositoryId: string | undefined,
  reviewId?: number
) {
  const navigate = useNavigate();
  const store = useReviewRequestStore();

  useEffect(() => {
    const mode = reviewId ? 'edit' : 'create';
    store.initialize(mode, reviewId);
    store.loadRepository(repositoryId);
  }, [repositoryId, reviewId]);

  const filteredPatches = useMemo(() => {
    if (!store.patchSearchQuery.trim()) {
      return store.availablePatches;
    }
    const query = store.patchSearchQuery.toLowerCase().trim();
    return store.availablePatches.filter(
      (patch) =>
        patch.hash.toLowerCase().includes(query) ||
        patch.message.toLowerCase().includes(query) ||
        (patch.authors &&
          patch.authors.some((author) => author.toLowerCase().includes(query)))
    );
  }, [store.availablePatches, store.patchSearchQuery]);

  const unselectedPatches = useMemo(() => {
    const selectedHashes = new Set(store.selectedPatches.map((p) => p.hash));
    return store.availablePatches.filter((p) => !selectedHashes.has(p.hash));
  }, [store.availablePatches, store.selectedPatches]);

  const handleSubmit = async () => {
    const success = await store.submit();
    if (success) {
      navigate('/reviews/my');
    }
  };

  return {
    ...store,
    filteredPatches,
    unselectedPatches,
    handleSubmit,
  };
}
