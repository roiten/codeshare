import { useQuery } from '@tanstack/react-query';
import { repositoriesApi } from '@/entities/repository';
import { transformToTree } from './fileTree';

export function useRepositoryStructure(repositoryId: number | null) {
    return useQuery({
        queryKey: ['repository-structure', repositoryId],
        queryFn: async () => {
            if (!repositoryId) throw new Error('Repository ID is required');

            const flatList = await repositoriesApi.getRepositoryStructure(repositoryId);
            return transformToTree(flatList);
        },
        enabled: !!repositoryId,
        staleTime: 5 * 60 * 1000,
        gcTime: 30 * 60 * 1000,
    });
}