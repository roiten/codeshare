import { useCallback, useState } from "react";
import { type Repository } from "../types";
import { repositoriesApi } from "../api/repositoriesApi";

function useRepositories() {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [error, setError] = useState("");

  const loadRepositories = useCallback(async () => {
    setError("");
    try {
      setRepositories(await repositoriesApi.getAll());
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

export { useRepositories };
