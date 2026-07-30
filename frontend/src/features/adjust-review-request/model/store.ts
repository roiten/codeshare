import { create } from 'zustand';
import { reviewsApi } from '@/entities/review';
import { repositoriesApi } from '@/entities/repository';
import { usersApi } from '@/entities/user';
import type {
  ReviewRequestStore,
  ReviewResponse,
  ReviewPatch,
  Patch,
} from './types';

export const useReviewRequestStore = create<ReviewRequestStore>((set, get) => ({
  // --- STATE ---
  mode: 'create',
  reviewId: null,
  repository: null,
  repositoryLoading: false,
  title: '',
  assigneeId: null,
  channel: 'main',
  availablePatches: [],
  selectedPatches: [],
  patchesLoading: false,
  patchSearchQuery: '',
  possibleAssignees: [],
  usersLoading: false,
  userSearchQuery: '',
  existingReview: null,
  existingPatches: [],
  isSubmitting: false,
  error: null,

  // --- ACTIONS ---
  initialize: async (mode, reviewId) => {
    set({ mode, reviewId: reviewId ?? null, error: null });

    if (mode === 'edit' && reviewId) {
      try {
        const review = (await reviewsApi.getById(reviewId)) as ReviewResponse;
        const patches = (await reviewsApi.getPatchesByReviewId(
          reviewId
        )) as ReviewPatch[];

        set({
          existingReview: review,
          existingPatches: patches,
          title: review.title ?? '',
          assigneeId: review.assigneeId ?? null,
          channel: 'main',
        });
      } catch (error) {
        console.error('Failed to load review:', error);
        set({ error: 'Failed to load review data' });
      }
    }
  },

  loadRepository: async (repositoryId) => {
    if (!repositoryId) return;

    set({ repositoryLoading: true });
    try {
      const repos = await repositoriesApi.getAll();
      const found = repos.find((r) => r.id === Number(repositoryId)) ?? null;
      set({ repository: found });

      if (found) {
        await get().loadAvailablePatches();
      }
    } catch (error) {
      console.error('Failed to load repository:', error);
      set({ error: 'Failed to load repository' });
    } finally {
      set({ repositoryLoading: false });
    }
  },

  setTitle: (title) => set({ title }),
  setAssigneeId: (assigneeId) => set({ assigneeId }),
  setChannel: (channel) => set({ channel }),

  loadAvailablePatches: async () => {
    const { repository, existingPatches, mode } = get();
    if (!repository) return;

    set({ patchesLoading: true });
    try {
      const patches = (await repositoriesApi.getPatches(
        repository.id
      )) as Patch[];
      set({ availablePatches: patches });

      if (mode === 'edit' && existingPatches.length > 0) {
        const existingHashes = new Set(
          existingPatches
            .map((p) => p.patchHash)
            .filter((h): h is string => h !== undefined)
        );
        const preSelected = patches.filter((p) => existingHashes.has(p.hash));
        set({ selectedPatches: preSelected });
      }
    } catch (error) {
      console.error('Failed to load patches:', error);
      set({ error: 'Failed to load patches' });
    } finally {
      set({ patchesLoading: false });
    }
  },

  setPatchSearchQuery: (query) => set({ patchSearchQuery: query }),

  togglePatch: (patchHash) => {
    const { selectedPatches, availablePatches } = get();
    const exists = selectedPatches.some((p) => p.hash === patchHash);

    if (exists) {
      set({
        selectedPatches: selectedPatches.filter((p) => p.hash !== patchHash),
      });
    } else {
      const patch = availablePatches.find((p) => p.hash === patchHash);
      if (patch) {
        set({ selectedPatches: [...selectedPatches, patch] });
      }
    }
  },

  selectAllPatches: () => {
    const { availablePatches, patchSearchQuery, selectedPatches } = get();
    const query = patchSearchQuery.toLowerCase().trim();

    const filtered = query
      ? availablePatches.filter(
          (p) =>
            p.hash.toLowerCase().includes(query) ||
            p.message.toLowerCase().includes(query) ||
            (p.authors &&
              p.authors.some((a) => a.toLowerCase().includes(query)))
        )
      : availablePatches;

    const currentHashes = new Set(selectedPatches.map((p) => p.hash));
    const newSelected = [...selectedPatches];

    filtered.forEach((p) => {
      if (!currentHashes.has(p.hash)) {
        newSelected.push(p);
      }
    });

    set({ selectedPatches: newSelected });
  },

  deselectAllPatches: () => {
    set({ selectedPatches: [] });
  },

  removePatch: (patchHash) => {
    const { selectedPatches } = get();
    set({
      selectedPatches: selectedPatches.filter((p) => p.hash !== patchHash),
    });
  },

  searchUsers: async (query) => {
    if (query.trim().length < 2) {
      set({ possibleAssignees: [], userSearchQuery: query });
      return;
    }

    set({ usersLoading: true, userSearchQuery: query });
    try {
      const users = (await usersApi.getUsersByEmail(query.trim())) as any[]; // Убрал жесткий cast to User[], если usersApi возвращает свой формат
      set({ possibleAssignees: users });
    } catch (error) {
      console.error('Failed to search users:', error);
      set({ error: 'Failed to search users' });
    } finally {
      set({ usersLoading: false });
    }
  },

  setUserSearchQuery: (query) => set({ userSearchQuery: query }),

  submit: async () => {
    const {
      mode,
      reviewId,
      title,
      assigneeId,
      repository,
      channel,
      selectedPatches,
      existingPatches,
    } = get();

    if (!title.trim() || !assigneeId || !repository) {
      set({ error: 'Please fill all required fields' });
      return false;
    }

    set({ isSubmitting: true, error: null });

    try {
      if (mode === 'create') {
        const review = await reviewsApi.create(
          title,
          assigneeId,
          repository.id,
          channel
        );
        if (review?.id) {
          for (const patch of selectedPatches) {
            await reviewsApi.addPatch(patch.hash, review.id);
          }
        }
        return true;
      }

      if (mode === 'edit' && reviewId) {
        const existingHashes = new Set(
          existingPatches
            .map((p) => p.patchHash)
            .filter((h): h is string => h !== undefined)
        );
        const newPatches = selectedPatches.filter(
          (p) => !existingHashes.has(p.hash)
        );

        for (const patch of newPatches) {
          await reviewsApi.addPatch(patch.hash, reviewId);
        }
        return true;
      }

      return false;
    } catch (error) {
      console.error('Submit error:', error);
      set({ error: 'Failed to submit review request' });
      return false;
    } finally {
      set({ isSubmitting: false });
    }
  },

  // ВОТ ЭТОЙ ЧАСТИ НЕ ХВАТАЛО В ТВОЁМ КОПИ-ПАСТЕ:
  reset: () =>
    set({
      mode: 'create',
      reviewId: null,
      repository: null,
      repositoryLoading: false,
      title: '',
      assigneeId: null,
      channel: 'main',
      availablePatches: [],
      selectedPatches: [],
      patchesLoading: false,
      patchSearchQuery: '',
      possibleAssignees: [],
      usersLoading: false,
      userSearchQuery: '',
      existingReview: null,
      existingPatches: [],
      isSubmitting: false,
      error: null,
    }),
}));
