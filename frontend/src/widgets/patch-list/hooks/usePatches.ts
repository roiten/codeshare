import { useEffect, useState } from 'react';
import type { Patch } from '@/entities/patch';
import { repositoriesApi } from '@/entities/repository';

function usePatches(repositoryId: number | null) {
  const [patches, setPatches] = useState<Patch[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setPatches(null);
    setError('');
    if (!repositoryId) return;

    let cancelled = false;

    repositoriesApi
      .getPatches(repositoryId)
      .then((data) => {
        if (!cancelled) setPatches(data);
      })
      .catch((reason) => {
        if (!cancelled) {
          setError(reason instanceof Error ? reason.message : 'Could not load patches');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [repositoryId]);

  return { patches, error };
}

export { usePatches };
