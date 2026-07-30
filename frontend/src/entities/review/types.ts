import type { components } from '@api/schema';

type ReviewPatch = components['schemas']['ReviewPatch'];
type ReviewResponse = components['schemas']['ReviewResponse'];
type ReviewStatus = components['schemas']['UpdateReviewStatusRequest'];
type ReviewMode = 'assigned' | 'my';

export type { ReviewPatch, ReviewResponse, ReviewMode, ReviewStatus };
