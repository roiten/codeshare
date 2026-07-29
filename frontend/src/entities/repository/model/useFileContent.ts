import { useQuery } from '@tanstack/react-query';
import { repositoriesApi } from '@/entities/repository';

function stripCatLineNumbers(rawContent: string): string {
    return rawContent.replace(/^\s*\d+\t/gm, '');
}

function useFileContent(repositoryId: number | null, filePath: string | null) {
    return useQuery({
        queryKey: ['file-content', repositoryId, filePath],
        queryFn: async () => {
            if (!repositoryId || !filePath) return null;

            const rawContent = await repositoriesApi.getFile(repositoryId, filePath);

            if (typeof rawContent !== 'string') {
                return rawContent;
            }

            return stripCatLineNumbers(rawContent);
        },
        enabled: !!repositoryId && !!filePath,
        staleTime: 2 * 60 * 1000,
    });
}

export {
    useFileContent,
}