import type { ReviewMode } from "@/entities/review";
import { AssignedReviews } from "@/widgets/assigned-reviews";

type ReviewsPageProps = {
  mode: ReviewMode;
};

function ReviewsPage({ mode }: ReviewsPageProps) {
  return <AssignedReviews mode={mode} />;
}

export { ReviewsPage };
