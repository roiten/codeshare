import { useEffect } from 'react';
import type { Patch } from '@/entities/patch';
import { appStoreActions, useAppStore } from '@/shared/store/appStore';

function usePatchSelection(repositoryId: number | null, patches: Patch[] | null) {
  const selectedHash = useAppStore((state) => state.selectedPatchHash);

  useEffect(() => {
    appStoreActions.selectPatch('');
  }, [repositoryId]);

  useEffect(() => {
    if (!patches?.length || selectedHash) return;

    appStoreActions.selectPatch(patches[patches.length - 1]?.hash ?? '');
  }, [patches, selectedHash]);

  return {
    selectedHash,
    setSelectedHash: appStoreActions.selectPatch,
  };
}

export { usePatchSelection };
