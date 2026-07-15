import { useEffect, useState } from "react";
import { repositoriesApi, type PatchDetails } from "..";

export function usePatchDetails(
  repositoryId: number | null,
  patchHash: string,
) {
  const [details, setDetails] = useState<PatchDetails | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!repositoryId || !patchHash) {
      setDetails(null);
      return;
    }

    let cancelled = false;
    setDetails(null);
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
