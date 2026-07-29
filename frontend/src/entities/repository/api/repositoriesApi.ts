import { apiClient, unwrapApiResponse } from '@/shared/api/httpClient';

export const repositoriesApi = {
  async getMy() {
    return unwrapApiResponse(await apiClient.GET('/repositories/my'));
  },
  async getAccessible() {
    return unwrapApiResponse(await apiClient.GET('/repositories/accessible'));
  },
  async getAll() {
    try {
      const [my, accessible] = await Promise.all([
        this.getMy(),
        this.getAccessible(),
      ]);

      const myRepos = Array.isArray(my) ? my : [];
      const accessibleRepos = Array.isArray(accessible) ? accessible : [];

      return [...myRepos, ...accessibleRepos];
    } catch (error) {
      console.error('Error fetching repositories:', error);
      return [];
    }
  },
  async import(url: string) {
    return unwrapApiResponse(
      await apiClient.POST('/repository', { body: { url } }),
    );
  },
  async getPatches(repositoryId: number) {
    return unwrapApiResponse(
      await apiClient.GET('/repository/patches/{repositoryId}', {
        params: { path: { repositoryId } },
      }),
    );
  },
  async getPatch(repositoryId: number, patchHash: string) {
    return unwrapApiResponse(
      await apiClient.GET('/repository/patches/{repositoryId}/{patchHash}', {
        params: { path: { repositoryId, patchHash } },
      }),
    );
  },
  async getFile(repositoryId: number, file: string) {
    return unwrapApiResponse(
      await apiClient.GET('/file/{file}/repository/{repositoryId}', {
        params: { path: { file, repositoryId } },
      }),
    );
  },
  async getRepositoryStructure(repositoryId: number) {
    return unwrapApiResponse(
      await apiClient.GET('/project/structure/{repositoryId}', {
        params: { path: { repositoryId } },
      }),
    );
  },
};
