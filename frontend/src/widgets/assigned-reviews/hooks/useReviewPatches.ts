import { useEffect, useState } from "react";
import type { ReviewPatch, ReviewResponse } from "@/entities/review";
import { reviewsApi } from "@/entities/review";

function useReviewPatches(reviews: ReviewResponse[] | null) {
  const [patchesMap, setPatchesMap] = useState<Record<number, ReviewPatch[]>>({});

  useEffect(() => {
    if (reviews) {
      reviews.forEach(review => {
        if (review.id && !patchesMap[review.id]) {
          reviewsApi.getPatchesByReviewId(review.id)
            .then(data => {
              setPatchesMap(prev => ({ ...prev, [review.id!]: data as ReviewPatch[] }));
            })
            .catch(err => {
              console.error(`Failed to fetch patches for review ${review.id}`, err);
            });
        }
      });
    }
  }, [reviews, patchesMap]);

  return patchesMap;
}

export { useReviewPatches };
