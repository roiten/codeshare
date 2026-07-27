import { useEffect, useState } from "react";
import { reviewsApi } from "@/entities/review";

function useReviewPatchIds(selectedReviewId: number | null) {
  const [patchIdMap, setPatchIdMap] = useState<Map<string, number>>(new Map());
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (selectedReviewId == null) {
      setPatchIdMap(new Map());
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    reviewsApi
      .getPatchesByReviewId(selectedReviewId)
      .then((reviewPatches) => {
        if (cancelled) return;

        const map = new Map<string, number>();
        for (const rp of reviewPatches as any[]) {
          if (rp.patchHash && rp.reviewPatchId) {
            map.set(rp.patchHash, rp.reviewPatchId);
          }
        }
        setPatchIdMap(map);
      })
      .catch((err) => {
        if (!cancelled) {
          console.error("Failed to load review patches:", err);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedReviewId]);

  return { patchIdMap, isLoading };
}

export { useReviewPatchIds };
