import { useParams } from "react-router-dom";
import { PatchReviewWidget } from "@/widgets/patch-review";

function ReviewPatchPage() {
  const params = useParams();
  const reviewId = Number(params.reviewId);

  return <PatchReviewWidget reviewId={reviewId} />;
}

export { ReviewPatchPage };
