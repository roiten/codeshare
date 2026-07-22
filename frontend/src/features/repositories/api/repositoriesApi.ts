import { apiClient, unwrapApiResponse } from "../../../shared/api/httpClient";
import { tokenStorage } from "../../../shared/utils/tokenStorage";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "/api/v1";

async function requestRepositoryFile(repositoryId: number, file: string) {
  const normalizedFile = file.replaceAll("\\", "/");
  const headers = new Headers({ Accept: "application/json" });
  const token = tokenStorage.get();

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(
    `${API_BASE_URL}/file/${encodeURIComponent(normalizedFile)}/repository/${repositoryId}`,
    { headers },
  );

  const payload = await response.json().catch(() => undefined);

  return unwrapApiResponse<string>({
    data: response.ok ? payload : undefined,
    error: response.ok ? undefined : payload,
    response,
  });
}

export const repositoriesApi = {
  async getAll() {
    return unwrapApiResponse(await apiClient.GET("/repositories/all"));
  },
  async import(url: string) {
    return unwrapApiResponse(
      await apiClient.POST("/repositories", { body: { url } }),
    );
  },
  async getPatches(repositoryId: number) {
    return unwrapApiResponse(
      await apiClient.GET("/repository/patches/{repositoryId}", {
        params: { path: { repositoryId } },
      }),
    );
  },
  async getPatch(repositoryId: number, patchHash: string) {
    return unwrapApiResponse(
      await apiClient.GET("/repository/patches/{repositoryId}/{patchHash}", {
        params: { path: { repositoryId, patchHash } },
      }),
    );
  },
  async getFile(repositoryId: number, file: string) {
    return requestRepositoryFile(repositoryId, file);
  },
};
