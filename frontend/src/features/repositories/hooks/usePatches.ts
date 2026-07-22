import { useEffect, useState } from "react";
import { type Patch } from "../types";
import { repositoriesApi } from "../api/repositoriesApi";
import { appStoreActions, useAppStore } from "../../../shared/store/appStore";

function usePatches(repositoryId: number | null) {
  const [patches, setPatches] = useState<Patch[] | null>(null);
  const [error, setError] = useState("");
  const selectedHash = useAppStore((state) => state.selectedPatchHash);

  useEffect(() => {
    setPatches(null);
    appStoreActions.selectPatch("");
    if (!repositoryId) return;

    let cancelled = false;

    repositoriesApi
      .getPatches(repositoryId)
      .then((data) => {
        if (cancelled) return;
        setPatches(data);
        appStoreActions.selectPatch(data[0]?.hash ?? "");
      })
      .catch((reason) => {
        if (!cancelled)
          setError(
            reason instanceof Error ? reason.message : "Could not load patches",
          );
      });

    return () => {
      cancelled = true;
    };
  }, [repositoryId]);

  return {
    patches,
    selectedHash,
    setSelectedHash: appStoreActions.selectPatch,
    error,
  };
}

export { usePatches };
