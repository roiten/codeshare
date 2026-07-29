import { useState, useEffect, useCallback } from 'react';
import {User, usersApi} from '@/entities/user';
import { accessApi } from '@/entities/access';
import {AccessLevel, GetRepositoryUsersResponse} from "@/entities/access";

type UseAccessDialogProps = {
    repositoryId: number;
};

function useAccessDialog({ repositoryId }: UseAccessDialogProps) {
    const [users, setUsers] = useState<GetRepositoryUsersResponse[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<User[]>([]);
    const [isSearching, setIsSearching] = useState(false);

    const [selectedLevel, setSelectedLevel] = useState<AccessLevel>('reader');

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                setIsLoading(true);
                setError(null);
                const data = await accessApi.getRepositoryUsers(repositoryId);
                setUsers(data);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to load access settings');
            } finally {
                setIsLoading(false);
            }
        };

        if (repositoryId) {
            fetchUsers();
        }
    }, [repositoryId]);

    const handleSearch = useCallback(async (query: string) => {
        if (!query || query.length < 2) {
            setSearchResults([]);
            return;
        }

        try {
            setIsSearching(true);
            const results = await usersApi.getUsersByEmail(query);

            const existingUserIds = new Set(users.map(u => u.userId));
            const filteredResults = results.filter(user => !existingUserIds.has(user.id));

            setSearchResults(filteredResults);
        } catch (err) {
            console.error('Search error:', err);
            setSearchResults([]);
        } finally {
            setIsSearching(false);
        }
    }, [users]);

    const addUser = useCallback(async () => {
        if (!searchQuery.trim() || searchResults.length === 0) return;

        try {
            setIsAdding(true);
            setError(null);

            const userToAdd = searchResults.find(
                u => u.email === searchQuery || String(u.id) === searchQuery
            );

            if (!userToAdd) {
                setError('User not found');
                return;
            }

            await accessApi.changeAccess(
                repositoryId,
                userToAdd.id,
                selectedLevel,
            );

            setUsers(prev => [
                ...prev,
                {
                    userId: userToAdd.id,
                    email: userToAdd.email,
                    accessLevel: selectedLevel,
                }
            ]);

            setSearchQuery('');
            setSearchResults([]);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to add user');
        } finally {
            setIsAdding(false);
        }
    }, [repositoryId, searchQuery, searchResults, selectedLevel]);

    // const removeUser = useCallback(async (userId: number) => {
    //     try {
    //         await accessApi.removeUser(repositoryId, userId, currentUserId);
    //         setUsers(prev => prev.filter(u => u.user.id !== userId));
    //     } catch (err) {
    //         setError(err instanceof Error ? err.message : 'Failed to remove user');
    //     }
    // }, [repositoryId, currentUserId]);

    const changeLevel = useCallback(async (userId: number, level: AccessLevel) => {
        try {
            await accessApi.changeAccess(
                repositoryId,
                userId,
                level,
            );

            setUsers(prev => prev.map(u =>
                u.userId === userId ? { ...u, accessLevel: level } : u
            ));
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update access level');
        }
    }, [repositoryId]);

    return {
        users,
        isLoading,
        isAdding,
        error,
        searchQuery,
        setSearchQuery,
        searchResults,
        isSearching,
        handleSearch,
        selectedLevel,
        setSelectedLevel,
        addUser,
        changeLevel,
    };
}

export { useAccessDialog };