import { useEffect, useState } from "react";
import { type Patch } from "../types";
import { repositoriesApi } from "../api/repositoriesApi";

function usePatches(repositoryId: number | null) {
  const [patches, setPatches] = useState<Patch[] | null>(null);
  const [selectedHash, setSelectedHash] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setPatches(null);
    setSelectedHash("");
    if (!repositoryId) return;

    let cancelled = false;

    repositoriesApi
      .getPatches(repositoryId)
      .then((data) => {
        if (cancelled) return;
        setPatches(data);
        setSelectedHash(data[0].hash);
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

export { usePatches };
