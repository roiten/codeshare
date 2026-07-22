import { useEffect, useState } from "react";
import { type PatchDetails } from "../types";
import { repositoriesApi } from "../api/repositoriesApi";

function usePatchDetails(repositoryId: number | null, patchHash: string) {
  const [details, setDetails] = useState<PatchDetails | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setDetails(null);
    if (!repositoryId || !patchHash) return;

    let cancelled = false;
    setError("");

    repositoriesApi
      .getPatch(repositoryId, patchHash)
      .then((data) => {
        if (!cancelled) setDetails(data);
      })
      .catch((reason) => {
        if (!cancelled)
          setError(
            reason instanceof Error ? reason.message : "Could not load patch",
          );
      });

    return () => {
      cancelled = true;
    };
  }, [repositoryId, patchHash]);

  return { details, error };
}

export { usePatchDetails };
