import { useEffect, useState } from "react";
import { repositoriesApi, type Patch } from "..";

export function usePatches(repositoryId: number | null) {
  const [patches, setPatches] = useState<Patch[] | null>(null);
  const [selectedHash, setSelectedHash] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!repositoryId) {
      setPatches(null);
      setSelectedHash("");
      return;
    }

    let cancelled = false;
    setPatches(null);
    setSelectedHash("");
    setError("");

    repositoriesApi
      .getPatches(repositoryId)
      .then((data) => {
        if (cancelled) return;
        setPatches(data);
        setSelectedHash(data[0]?.hash ?? "");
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

  return { patches, selectedHash, setSelectedHash, error };
}
