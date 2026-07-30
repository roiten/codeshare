import { useParams } from "react-router-dom";
import { ReviewRequestWidget } from "@/widgets/review-request";

function ReviewRequestPage() {
  const { repositoryId, reviewId: reviewIdString } = useParams<{ 
    repositoryId: string; 
    reviewId?: string; 
  }>();

  const reviewId = reviewIdString ? Number(reviewIdString) : undefined;

  return (
    <ReviewRequestWidget 
      repositoryId={repositoryId} 
      reviewId={reviewId} 
    />
  );
}

export { ReviewRequestPage };