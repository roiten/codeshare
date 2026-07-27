import { useParams } from "react-router-dom";
import { ReviewRequestWidget } from "@/widgets/review-request";

function ReviewRequestPage() {
  const { repositoryId } = useParams<{ repositoryId: string }>();

  return <ReviewRequestWidget repositoryId={repositoryId} />;
}

export { ReviewRequestPage };
