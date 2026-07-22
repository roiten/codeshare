import { apiClient, unwrapApiResponse } from "../../../shared/api/httpClient";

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
    return unwrapApiResponse(
      await apiClient.GET("/file/{file}/repository/{repositoryId}", {
        params: { path: { file, repositoryId } },
      }),
    );
  },
};
