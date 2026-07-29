import {components} from "@api/schema.ts";


type AccessLevel = 'reader' | 'modifier' | 'owner';
type GetRepositoryUsersResponse = components['schemas']['GetRepositoryUsersResponse'];


export type {
    AccessLevel,
    GetRepositoryUsersResponse
}