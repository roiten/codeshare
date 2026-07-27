import type { components } from '@api/schema';

type ReviewPatch = components['schemas']['ReviewPatch'];
type ReviewResponse = components['schemas']['ReviewResponse'];
type ReviewMode = 'assigned' | 'my';

export type { ReviewPatch, ReviewResponse, ReviewMode };
