// /features/adjust-review-request/hooks/useSearchUsers.ts
import { useEffect, useRef } from 'react';
import { useReviewRequestStore } from '../model/store';

export function useSearchUsers() {
  const store = useReviewRequestStore();
  const debounceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (store.userSearchQuery.trim().length >= 2) {
      debounceTimerRef.current = window.setTimeout(() => {
        store.searchUsers(store.userSearchQuery);
      }, 300);
    }

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [store.userSearchQuery]);

  const handleSearch = (query: string) => {
    store.setUserSearchQuery(query);
  };

  return {
    possibleAssignees: store.possibleAssignees,
    loading: store.usersLoading,
    searchQuery: store.userSearchQuery,
    handleSearch,
  };
}
