import { useEffect, useState } from "react";
import type { ReviewResponse, ReviewMode } from "@/entities/review";
import { reviewsApi } from "@/entities/review";

function useReviews(mode: ReviewMode, reviewerId: number | null) {
  const [reviews, setReviews] = useState<ReviewResponse[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        let data;
        if (mode === 'assigned') {
          if (!reviewerId) {
            throw new Error("ID рецензента не найден");
          }
          data = await reviewsApi.getPatchesByReviewerId(reviewerId);
        } else if (mode === 'my') {
          data = await reviewsApi.getMyReviews();
        } else {
          throw new Error("Неизвестный режим");
        }
        
        console.log("data:", data);
        setReviews(data as ReviewResponse[] | null);
      } catch (err) {
        console.error(`Failed to fetch ${mode} reviews:`, err);
        setError(err instanceof Error ? err : new Error("Неизвестная ошибка"));
      } finally {
        setIsLoading(false);
      }
    };

    if (mode === 'assigned' && !reviewerId) {
      return;
    }

    fetchData();
  }, [mode, reviewerId]);

  return { reviews, isLoading, error };
}

export { useReviews };
