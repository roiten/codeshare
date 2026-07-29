import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type { Patch } from "@/entities/patch";
import type { User } from "@/entities/user";
import type { Repository } from "@/entities/repository";
import { repositoriesApi } from "@/entities/repository";
import { reviewsApi } from "@/entities/review";
import { usersApi } from "@/entities/user";

type Option = {
  title: string;
  value: string;
};

function useReviewRequestForm(repositoryId: string | undefined) {
  const [repository, setRepository] = useState<Repository | null>(null);
  const [repositoryLoading, setRepositoryLoading] = useState(true);

  const [text, setText] = useState<string>("");
  const [assignee, setAssignee] = useState<string>("");
  const [possibleAssignee, setPossibleAssignee] = useState<User[] | null>(null);
  const [selectedPatches, setSelectedPatches] = useState<Patch[]>([]);
  const [availablePatches, setAvailablePatches] = useState<Patch[]>([]);
  const [channel, setChannel] = useState<string>("main");
  const [loading, setLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [patchesLoading, setPatchesLoading] = useState<boolean>(false);
  const [patchSearchQuery, setPatchSearchQuery] = useState<string>("");
  const [isCreating, setIsCreating] = useState(false);

  const debounceTimerRef = useRef<number | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    if (!repositoryId) {
      setRepositoryLoading(false);
      return;
    }

    setRepositoryLoading(true);
    repositoriesApi.getAll()
      .then(repos => {
        const found = repos.find(r => r.id === Number(repositoryId));
        setRepository(found || null);
        if (!found) {
          console.warn(`Repository with id ${repositoryId} not found`);
        }
      })
      .catch(error => {
        console.error("Error fetching repository:", error);
        setRepository(null);
      })
      .finally(() => {
        setRepositoryLoading(false);
      });
  }, [repositoryId]);

  useEffect(() => {
    if (!repository) return;

    setPatchesLoading(true);
    repositoriesApi.getPatches(repository.id)
      .then(patches => {
        setAvailablePatches(patches);
        console.log('Fetched patches:', patches);
      })
      .catch(error => {
        console.error("Error fetching patches:", error);
        setAvailablePatches([]);
      })
      .finally(() => {
        setPatchesLoading(false);
      });
  }, [repository]);

  const options = useMemo((): Option[] => {
    if (!possibleAssignee) return [];
    return possibleAssignee.map(user => ({
      title: user.email,
      value: String(user.id)
    }));
  }, [possibleAssignee]);

  const getUsersWithEmail = useCallback(async (input: string) => {
    if (input.trim() === "") {
      setPossibleAssignee(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const result = await usersApi.getUsersByEmail(input.trim()) as User[];
      setPossibleAssignee(result);
      console.log('Found users:', result);
    } catch (error) {
      console.error("Error fetching users:", error);
      setPossibleAssignee(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (searchQuery.trim().length >= 2) {
      debounceTimerRef.current = window.setTimeout(() => {
        getUsersWithEmail(searchQuery);
      }, 300);
    } else if (searchQuery.trim().length === 0) {
      setPossibleAssignee(null);
    }

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [searchQuery, getUsersWithEmail]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleAssigneeChange = useCallback((value: string) => {
    setAssignee(value);
  }, []);

  const handlePatchToggle = useCallback((patchHash: string, event?: React.MouseEvent) => {
    if (event) {
      event.stopPropagation();
    }

    setSelectedPatches(prev => {
      const exists = prev.some(p => p.hash === patchHash);
      if (exists) {
        return prev.filter(p => p.hash !== patchHash);
      } else {
        const patch = availablePatches.find(p => p.hash === patchHash);
        return patch ? [...prev, patch] : prev;
      }
    });
  }, [availablePatches]);

  const handlePatchCheckboxChange = useCallback((patchHash: string, event: React.ChangeEvent<HTMLInputElement>) => {
    event.stopPropagation();

    setSelectedPatches(prev => {
      const exists = prev.some(p => p.hash === patchHash);
      if (exists) {
        return prev.filter(p => p.hash !== patchHash);
      } else {
        const patch = availablePatches.find(p => p.hash === patchHash);
        return patch ? [...prev, patch] : prev;
      }
    });
  }, [availablePatches]);

  const filteredPatches = useMemo(() => {
    if (!patchSearchQuery.trim()) {
      return availablePatches;
    }
    const query = patchSearchQuery.toLowerCase().trim();
    return availablePatches.filter(patch =>
      patch.hash.toLowerCase().includes(query) ||
      patch.message.toLowerCase().includes(query) ||
      (patch.authors && patch.authors.some(author =>
        author.toLowerCase().includes(query)
      ))
    );
  }, [availablePatches, patchSearchQuery]);

  const handleCreateReview = async () => {
    if (assignee && repository && channel) {
      return await reviewsApi.create(text, Number(assignee), repository.id, channel);
    }
    return null;
  };

  const handleAddPatch = async (reviewId: number) => {
    for (const patch of selectedPatches) {
      await reviewsApi.addPatch(patch.hash, reviewId);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    try {
      setIsCreating(true);
      const review = await handleCreateReview();

      if (review?.id) {
        await handleAddPatch(review.id);
        navigate("/reviews/my");
      }
    } catch (error) {
      console.error("Failed to create review:", error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleSelectAll = useCallback(() => {
    if (selectedPatches.length === filteredPatches.length && filteredPatches.length > 0) {
      const filteredHashes = new Set(filteredPatches.map(p => p.hash));
      setSelectedPatches(prev => prev.filter(p => !filteredHashes.has(p.hash)));
    } else {
      setSelectedPatches(prev => {
        const existingHashes = new Set(prev.map(p => p.hash));
        const newPatches = filteredPatches.filter(p => !existingHashes.has(p.hash));
        return [...prev, ...newPatches];
      });
    }
  }, [selectedPatches, filteredPatches]);

  const handleRemoveAll = useCallback(() => {
    setSelectedPatches([]);
  }, []);

  const handleClearPatchSearch = useCallback(() => {
    setPatchSearchQuery("");
  }, []);

  const handleButtonClick = async () => {
    try {
      const review = await handleCreateReview();
      console.log("review", review);

      if (review) {
        await handleAddPatch(review.id!);
        navigate("/reviews/my");
      }
    } catch (error) {
      console.error('Ошибка:', error);
    }
  };

  return {
    repository,
    repositoryLoading,
    text,
    setText,
    channel,
    setChannel,
    options,
    assignee,
    handleAssigneeChange,
    loading,
    handleSearch,
    possibleAssignee,
    selectedPatches,
    availablePatches,
    filteredPatches,
    patchSearchQuery,
    setPatchSearchQuery,
    handleClearPatchSearch,
    patchesLoading,
    handlePatchToggle,
    handlePatchCheckboxChange,
    handleSelectAll,
    handleRemoveAll,
    isCreating,
    handleSubmit,
    handleButtonClick,
  };
}

export { useReviewRequestForm };
