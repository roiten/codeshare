import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { usersApi } from "./api/usersApi";
import Dropdown from "../../shared/components/Dropdown/Dropdown";
import type { components } from "../../../api/schema";
import styles from "./ReviewRequestPage.module.css";
import { repositoriesApi } from "./api/repositoriesApi";
import { Repository } from "./types";
import { reviewsApi } from "./api/reviewApi";

type User = components["schemas"]["User"];
type Patch = components["schemas"]["Patch"];

type Option = {
  title: string;
  value?: string;
};

function ReviewRequestPage() {
  const { repositoryId } = useParams<{ repositoryId: string }>();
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

  const handleCreateReview = async () => {
    if (assignee && repository) {
      return await reviewsApi.create(text, Number(assignee), repository.id);
    }
    return null;
  };

  const handleAddPatch = async (reviewId: number) => {
    for (const patch of selectedPatches) {
      await reviewsApi.addPatch(patch.hash, reviewId);
    }
  };

  if (repositoryLoading) {
    return (
      <div className={styles.reviewRequest}>
        {/* <span className={styles.title}>Loading repository...</span> */}
      </div>
    );
  }

  if (!repository) {
    return (
      <div className={styles.reviewRequest}>
        <span className={styles.title}>Repository not found</span>
      </div>
    );
  }

  return (
    <div className={styles.reviewRequest}>
      <span className={styles.title}>New review request for {repository.cache_name}</span>

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.textareaRow}>
          <textarea
            className={styles.textarea}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Write a review request title..."
            autoFocus
          />
        </div>

        <div className={styles.formRow}>
          <Dropdown
            title="Choose channel"
            options={[{ title: "main" }]}
            value={channel}
            onChange={setChannel}
          />
        </div>

        <div className={styles.formRow}>
          <Dropdown
            title="Assignee user"
            options={options}
            value={assignee}
            onChange={handleAssigneeChange}
            searchable={true}
            loading={loading}
            onSearch={handleSearch}
            placeholder="Search users by login..."
            minSearchLength={2}
            noResultsMessage={possibleAssignee === null ? "Start typing to search users" : "No users found"}
          />
        </div>

        <div className={styles.patchesSection}>
          <div className={styles.patchesHeader}>
            <span className={styles.patchesLabel}>Select patches</span>
            <span className={styles.patchesCount}>
              {selectedPatches.length} / {availablePatches.length} selected
            </span>
            {patchesLoading && <span className={styles.loadingIndicator}>Loading...</span>}
          </div>

          <div className={styles.patchSearchWrapper}>
            <input
              type="text"
              className={styles.patchSearch}
              placeholder="Search patches by hash, message or author..."
              value={patchSearchQuery}
              onChange={(e) => setPatchSearchQuery(e.target.value)}
              disabled={patchesLoading}
            />
            {patchSearchQuery && (
              <button
                type="button"
                className={styles.clearSearch}
                onClick={() => setPatchSearchQuery("")}
              >
                ×
              </button>
            )}
          </div>

          <div className={styles.patchesList}>
            {filteredPatches.length === 0 ? (
              <div className={styles.noPatches}>
                {patchesLoading ? "Loading patches..." : "No patches available"}
              </div>
            ) : (
              <>
                <div className={styles.patchesListHeader}>
                  <button
                    type="button"
                    className={styles.selectAllButton}
                    onClick={handleSelectAll}
                  >
                    {selectedPatches.length === filteredPatches.length && filteredPatches.length > 0 ? 'Deselect all' : 'Select all'}
                  </button>
                  {selectedPatches.length > 0 && (
                    <button
                      type="button"
                      className={styles.removeAllButton}
                      onClick={handleRemoveAll}
                    >
                      Remove all
                    </button>
                  )}
                </div>
                {filteredPatches.map(patch => {
                  const isSelected = selectedPatches.some(p => p.hash === patch.hash);
                  return (
                    <div
                      key={patch.hash}
                      className={`${styles.patchItem} ${isSelected ? styles.patchItemSelected : ''}`}
                      onClick={(e) => handlePatchToggle(patch.hash, e)}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => handlePatchCheckboxChange(patch.hash, e)}
                        onClick={(e) => e.stopPropagation()}
                        className={styles.patchCheckbox}
                      />
                      <div className={styles.patchInfo}>
                        <span className={styles.patchHash}>{patch.hash.substring(0, 8)}</span>
                        <span className={styles.patchMessage}>{patch.message}</span>
                        {patch.authors && patch.authors.length > 0 && (
                          <span className={styles.patchAuthors}>
                            by {patch.authors.join(', ')}
                          </span>
                        )}
                        {patch.timestamp && (
                          <span className={styles.patchTimestamp}>
                            {new Date(patch.timestamp).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>

          {selectedPatches.length > 0 && (
            <div className={styles.selectedPatchesSummary}>
              <span className={styles.selectedPatchesLabel}>Selected patches:</span>
              <div className={styles.selectedPatchesTags}>
                {selectedPatches.map(patch => (
                  <span key={patch.hash} className={styles.patchTag}>
                    {patch.hash.substring(0, 8)}
                    <button
                      type="button"
                      className={styles.removePatchTag}
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePatchToggle(patch.hash);
                      }}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          className={styles.submitButton}
          disabled={isCreating || !text.trim() || !assignee || !repository}
          onClick={async () => {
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
          }}
        >
          [Create Review]
        </button>
      </form>
    </div>
  );
}

export { ReviewRequestPage };