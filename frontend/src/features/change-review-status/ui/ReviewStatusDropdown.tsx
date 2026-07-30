import { Dropdown } from '@/shared/components/Dropdown';
import { useChangeReviewStatus } from '../hooks/useChangeReviewStatus';
import { REVIEW_STATUS_OPTIONS } from '../model/types';
import type { ReviewStatus } from '@/entities/review';

type ReviewStatusDropdownProps = {
  reviewId: number;
  currentStatus: ReviewStatus;
};

function ReviewStatusDropdown({ reviewId, currentStatus }: ReviewStatusDropdownProps) {
  const { status, loading, changeStatus } = useChangeReviewStatus(reviewId, currentStatus);

  const handleChange = (value: string) => {
    changeStatus(value as ReviewStatus);
  };

  return (
    <div>
      <Dropdown
        title="Status"
        options={REVIEW_STATUS_OPTIONS}
        value={status}
        onChange={handleChange}
      />

      {loading && <span>Updating...</span>}
    </div>
  );
}

export { ReviewStatusDropdown };