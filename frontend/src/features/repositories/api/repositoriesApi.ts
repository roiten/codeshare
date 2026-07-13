import { httpClient } from "../../../shared/api/httpClient";
import type { Patch, Repository } from "../types";

export const repositoriesApi = {
  getAll: () => httpClient.get<Repository[] | Repository>("/repositories/all"),
  import: (url: string) => httpClient.post<Repository>("/repositories", { url }),
  getPatches: (repositoryId: number) => httpClient.get<Patch[]>(`/repository/patches/${repositoryId}`),
};
