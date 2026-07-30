import { useMemo } from "react";
import { Dropdown } from "@/shared/components/Dropdown";
import { useReviewRequestForm, useSearchUsers } from "@/features/adjust-review-request";
import styles from "./ReviewRequest.module.css";

type ReviewRequestWidgetProps = {
  repositoryId: string | undefined;
  reviewId?: number;
};

function ReviewRequestWidget({ repositoryId, reviewId }: ReviewRequestWidgetProps) {
  const form = useReviewRequestForm(repositoryId, reviewId);
  const userSearch = useSearchUsers();

  const filteredPatches = useMemo(() => {
    if (!form.patchSearchQuery.trim()) {
      return form.availablePatches;
    }
    const query = form.patchSearchQuery.toLowerCase().trim();
    return form.availablePatches.filter(
      (patch) =>
        patch.hash.toLowerCase().includes(query) ||
        patch.message.toLowerCase().includes(query) ||
        (patch.authors && patch.authors.some((author) => author.toLowerCase().includes(query)))
    );
  }, [form.availablePatches, form.patchSearchQuery]);

  if (form.repositoryLoading) {
    return (
      <div className={styles.reviewRequest}>
        <span className={styles.title}>Loading repository...</span>
      </div>
    );
  }

  if (!form.repository) {
    return (
      <div className={styles.reviewRequest}>
        <span className={styles.title}>Repository not found</span>
      </div>
    );
  }

  const userOptions = form.possibleAssignees.map((user) => ({
    title: user.email,
    value: String(user.id),
  }));

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    form.handleSubmit();
  };

  return (
    <div className={styles.reviewRequest}>
      <span className={styles.title}>
        {form.mode === "create" ? "New" : "Edit"} review request for {form.repository.cacheName}
      </span>

      <form onSubmit={handleFormSubmit} className={styles.form}>
        <div className={styles.textareaRow}>
          <textarea
            className={styles.textarea}
            value={form.title}
            onChange={(e) => form.setTitle(e.target.value)}
            placeholder="Write a review request title..."
            autoFocus
          />
        </div>

        <div className={styles.formRow}>
          <Dropdown
            title="Choose channel"
            options={[{ title: "main", value: "main" }]}
            value={form.channel}
            onChange={form.setChannel}
          />
        </div>

        <div className={styles.formRow}>
          <Dropdown
            title="Assignee user"
            options={userOptions}
            value={form.assigneeId ? String(form.assigneeId) : ""}
            onChange={(value) => form.setAssigneeId(Number(value))}
            searchable={true}
            loading={userSearch.loading}
            onSearch={userSearch.handleSearch}
            placeholder="Search users by login..."
            minSearchLength={2}
            noResultsMessage={
              form.possibleAssignees.length === 0 && userSearch.searchQuery.length < 2
                ? "Start typing to search users"
                : "No users found"
            }
          />
        </div>

        <div className={styles.patchesSection}>
          <div className={styles.patchesHeader}>
            <span className={styles.patchesLabel}>Select patches</span>
            <span className={styles.patchesCount}>
              {form.selectedPatches.length} / {form.availablePatches.length} selected
            </span>
            {form.patchesLoading && (
              <span className={styles.loadingIndicator}>Loading...</span>
            )}
          </div>

          <div className={styles.patchSearchWrapper}>
            <input
              type="text"
              className={styles.patchSearch}
              placeholder="Search patches by hash, message or author..."
              value={form.patchSearchQuery}
              onChange={(e) => form.setPatchSearchQuery(e.target.value)}
              disabled={form.patchesLoading}
            />
            {form.patchSearchQuery && (
              <button
                type="button"
                className={styles.clearSearch}
                onClick={() => form.setPatchSearchQuery("")}
              >
                ×
              </button>
            )}
          </div>

          <div className={styles.patchesList}>
            {filteredPatches.length === 0 ? (
              <div className={styles.noPatches}>
                {form.patchesLoading ? "Loading patches..." : "No patches available"}
              </div>
            ) : (
              <>
                <div className={styles.patchesListHeader}>
                  <button
                    type="button"
                    className={styles.selectAllButton}
                    onClick={form.selectAllPatches}
                  >
                    {form.selectedPatches.length === filteredPatches.length &&
                    filteredPatches.length > 0
                      ? "Deselect all"
                      : "Select all"}
                  </button>
                  {form.selectedPatches.length > 0 && (
                    <button
                      type="button"
                      className={styles.removeAllButton}
                      onClick={form.deselectAllPatches}
                    >
                      Remove all
                    </button>
                  )}
                </div>

                {filteredPatches.map((patch) => {
                  const isSelected = form.selectedPatches.some((p) => p.hash === patch.hash);
                  return (
                    <div
                      key={patch.hash}
                      className={`${styles.patchItem} ${
                        isSelected ? styles.patchItemSelected : ""
                      }`}
                      onClick={() => form.togglePatch(patch.hash)}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => {
                          e.stopPropagation();
                          form.togglePatch(patch.hash);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        className={styles.patchCheckbox}
                      />
                      <div className={styles.patchInfo}>
                        <span className={styles.patchHash}>{patch.hash.substring(0, 8)}</span>
                        <span className={styles.patchMessage}>{patch.message}</span>
                        {patch.authors && patch.authors.length > 0 && (
                          <span className={styles.patchAuthors}>
                            by {patch.authors.join(", ")}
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

          {form.selectedPatches.length > 0 && (
            <div className={styles.selectedPatchesSummary}>
              <span className={styles.selectedPatchesLabel}>Selected patches:</span>
              <div className={styles.selectedPatchesTags}>
                {form.selectedPatches.map((patch) => (
                  <span key={patch.hash} className={styles.patchTag}>
                    {patch.hash.substring(0, 8)}
                    <button
                      type="button"
                      className={styles.removePatchTag}
                      onClick={(e) => {
                        e.stopPropagation();
                        form.removePatch(patch.hash);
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
          type="submit"
          className={styles.submitButton}
          disabled={form.isSubmitting || !form.title.trim() || !form.assigneeId || !form.repository}
        >
          {form.mode === "create" ? "[Create Review]" : "[Update Review]"}
        </button>

        {form.error && <div>{form.error}</div>}
      </form>
    </div>
  );
}

export { ReviewRequestWidget };