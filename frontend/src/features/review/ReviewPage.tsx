import { ReviewPatchPage } from "./ReviewPatchPage";
import { AssignedReview } from "./view/AssignedReview/AssignedReview";
import { useState } from "react";

function ReviewPage() {
    const [reviewId, setReviewId] = useState<number | null>(null)
    return (
        <div>
            {reviewId == null && <AssignedReview setReview={setReviewId}/> } 
            {reviewId != null && <ReviewPatchPage reviewId={reviewId} />  }
        </div>
    );
}

export {ReviewPage}
