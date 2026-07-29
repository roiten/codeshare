import { useCallback, useState } from 'react';
import type { Repository } from '@/entities/repository';
import { repositoriesApi } from '@/entities/repository';

type RepositoryWithOwnership = Repository & { isOwner: boolean };

function useRepositories() {
  const [repositories, setRepositories] = useState<RepositoryWithOwnership[]>([]);
  const [error, setError] = useState('');

  const loadRepositories = useCallback(async () => {
    setError('');
    try {
      const [myRepositories, accessibleRepositories] = await Promise.all([
        repositoriesApi.getMy(),
        repositoriesApi.getAccessible(),
      ]);

      const myList = myRepositories ?? [];
      const accessibleList = accessibleRepositories ?? [];

      const ownerIds = new Set(myRepositories.map((repository) => repository.id));
      const merged = [
        ...myList.map((repository) => ({ ...repository, isOwner: true })),
        ...accessibleList
          .filter((repository) => !ownerIds.has(repository.id))
          .map((repository) => ({ ...repository, isOwner: false })),
      ];

      setRepositories(merged);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'Could not load repositories',
      );
    }
  }, []);

  const importRepository = useCallback(
    async (url: string) => {
      await repositoriesApi.import(url);
      await loadRepositories();
    },
    [loadRepositories],
  );

  return { repositories, error, loadRepositories, importRepository };
}

export type { RepositoryWithOwnership };
export { useRepositories };
