import { usePatches } from "../repositories/hooks/usePatches";
import { usePatchDetails } from "../repositories/hooks/usePatchDetails";
import { ReviewPatchPage } from "./ReviewPatchPage";
import { AssignedReview } from "./view/AssignedReview/AssignedReview";
import { useState } from "react";
function ReviewPage() {
    const patchList = usePatches(1);
    const details = usePatchDetails(1, patchList.selectedHash);
    const [reviewId, setReviewId] = useState<number | null>(null)
    return (
        <div>
            {reviewId == null && <AssignedReview setReview={setReviewId}/> } 
            {reviewId != null && <ReviewPatchPage reviewId={reviewId} />  }
        </div>


    );
}

export {ReviewPage}