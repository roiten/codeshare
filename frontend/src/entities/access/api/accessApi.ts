import {apiClient, unwrapApiResponse} from "@/shared/api/httpClient";
import {AccessLevel} from "@/entities/access"
import {GetRepositoryUsersResponse} from "@/entities/access/types.ts";

const accessApi = {
    getRepositoryUsers: async (repositoryId: number): Promise<GetRepositoryUsersResponse[]> => {
        const data = unwrapApiResponse(
            await apiClient.GET('/repository/users/{repositoryId}', {
                params: {
                    path: {repositoryId}
                }
            })
        );

        const items: GetRepositoryUsersResponse[] = Array.isArray(data) ? data : [];

        return items.map((item) => ({
            userId: item.userId ?? 0,
            email: item.email ?? '',
            accessLevel: (item.accessLevel) ?? 'reader',
        }));
    },

    changeAccess: async (
        repositoryId: number,
        userId: number,
        accessLevel: AccessLevel,
    ): Promise<void> => {
        unwrapApiResponse(
            await apiClient.POST('/repository/access', {
                body: {
                    repositoryId,
                    userId,
                    accessLevel,
                }
            })
        );
    },
    //
    // removeUser: async (
    //     repositoryId: number,
    //     userId: number,
    //     actorId: number
    // ): Promise<void> => {
    //     // TODO: DELETE эндпойнт
    //     // await unwrapApiResponse(
    //     //     await apiClient.DELETE('/repository/access', {
    //     //         body: {
    //     //             repositoryId,
    //     //             userId,
    //     //             actorId,
    //     //         }
    //     //     })
    //     // );
    //     throw new Error('DELETE /repository/access not implemented yet');
    // },
};

export {
    accessApi,
}