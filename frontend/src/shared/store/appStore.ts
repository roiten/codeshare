import { useSyncExternalStore } from "react";
import type { Repository } from "../../features/repositories/types";

type AppState = {
  selectedRepository: Repository | null;
  selectedPatchHash: string;
};

const state: AppState = {
  selectedRepository: null,
  selectedPatchHash: "",
};

const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return state;
}

function setState(nextState: Partial<AppState>) {
  Object.assign(state, nextState);
  emitChange();
}

function useAppStore<T>(selector: (current: AppState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(getSnapshot()),
    () => selector(getSnapshot()),
  );
}

const appStoreActions = {
  selectRepository(repository: Repository | null) {
    setState({
      selectedRepository: repository,
      selectedPatchHash: "",
    });
  },
  selectPatch(hash: string) {
    setState({ selectedPatchHash: hash });
  },
};

export { appStoreActions, useAppStore };
