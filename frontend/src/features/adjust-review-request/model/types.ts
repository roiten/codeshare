import type { Patch } from '@/entities/patch';
import type { User } from '@/entities/user';
import type { Repository } from '@/entities/repository';
import type { ReviewResponse, ReviewPatch } from '@/entities/review';

export type { Patch, User, Repository, ReviewResponse, ReviewPatch };

export type ReviewRequestMode = 'create' | 'edit';

export type ReviewRequestState = {
  mode: ReviewRequestMode;
  reviewId: number | null;
  repository: Repository | null;
  repositoryLoading: boolean;
  title: string;
  assigneeId: number | null;
  channel: string;
  availablePatches: Patch[];
  selectedPatches: Patch[];
  patchesLoading: boolean;
  patchSearchQuery: string;
  possibleAssignees: User[];
  usersLoading: boolean;
  userSearchQuery: string;
  existingReview: ReviewResponse | null;
  existingPatches: ReviewPatch[];
  isSubmitting: boolean;
  error: string | null;
};

export type ReviewRequestActions = {
  initialize: (mode: ReviewRequestMode, reviewId?: number) => Promise<void>;
  loadRepository: (repositoryId: string | undefined) => Promise<void>;
  setTitle: (title: string) => void;
  setAssigneeId: (assigneeId: number | null) => void;
  setChannel: (channel: string) => void;
  loadAvailablePatches: () => Promise<void>;
  setPatchSearchQuery: (query: string) => void;
  togglePatch: (patchHash: string) => void;
  selectAllPatches: () => void;
  deselectAllPatches: () => void;
  removePatch: (patchHash: string) => void;
  searchUsers: (query: string) => Promise<void>;
  setUserSearchQuery: (query: string) => void;
  submit: () => Promise<boolean>;
  reset: () => void;
};

export type ReviewRequestStore = ReviewRequestState & ReviewRequestActions;
