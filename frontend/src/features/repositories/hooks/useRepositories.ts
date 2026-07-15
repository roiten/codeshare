import { useCallback, useState } from "react";
import { repositoriesApi, type Repository } from "..";

function normalizeRepositories(data: Repository[] | Repository): Repository[] {
  return Array.isArray(data) ? data : [data];
}

export function useRepositories() {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [error, setError] = useState("");

  const loadRepositories = useCallback(async () => {
    setError("");
    try {
      setRepositories(normalizeRepositories(await repositoriesApi.getAll()));
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not load repositories",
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
