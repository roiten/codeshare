import { Dropdown } from "@/shared/components/Dropdown";
import { useReviewRequestForm } from "@/widgets/review-request/hooks/useReviewRequestForm";
import styles from "./ReviewRequest.module.css";

type ReviewRequestWidgetProps = {
  repositoryId: string | undefined;
};

function ReviewRequestWidget({ repositoryId }: ReviewRequestWidgetProps) {
  const form = useReviewRequestForm(repositoryId);

  if (form.repositoryLoading) {
    return (
      <div className={styles.reviewRequest}>
        {/* <span className={styles.title}>Loading repository...</span> */}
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

  return (
    <div className={styles.reviewRequest}>
      <span className={styles.title}>New review request for {form.repository.cache_name}</span>

      <form onSubmit={form.handleSubmit} className={styles.form}>
        <div className={styles.textareaRow}>
          <textarea
            className={styles.textarea}
            value={form.text}
            onChange={(event) => form.setText(event.target.value)}
            placeholder="Write a review request title..."
            autoFocus
          />
        </div>

        <div className={styles.formRow}>
          <Dropdown
            title="Choose channel"
            options={[{
              title: "main",
              value: "main"
            }]}
            value={form.channel}
            onChange={form.setChannel}
          />
        </div>

        <div className={styles.formRow}>
          <Dropdown
            title="Assignee user"
            options={form.options}
            value={form.assignee}
            onChange={form.handleAssigneeChange}
            searchable={true}
            loading={form.loading}
            onSearch={form.handleSearch}
            placeholder="Search users by login..."
            minSearchLength={2}
            noResultsMessage={form.possibleAssignee === null ? "Start typing to search users" : "No users found"}
          />
        </div>

        <div className={styles.patchesSection}>
          <div className={styles.patchesHeader}>
            <span className={styles.patchesLabel}>Select patches</span>
            <span className={styles.patchesCount}>
              {form.selectedPatches.length} / {form.availablePatches.length} selected
            </span>
            {form.patchesLoading && <span className={styles.loadingIndicator}>Loading...</span>}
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
                onClick={form.handleClearPatchSearch}
              >
                ×
              </button>
            )}
          </div>

          <div className={styles.patchesList}>
            {form.filteredPatches.length === 0 ? (
              <div className={styles.noPatches}>
                {form.patchesLoading ? "Loading patches..." : "No patches available"}
              </div>
            ) : (
              <>
                <div className={styles.patchesListHeader}>
                  <button
                    type="button"
                    className={styles.selectAllButton}
                    onClick={form.handleSelectAll}
                  >
                    {form.selectedPatches.length === form.filteredPatches.length && form.filteredPatches.length > 0 ? 'Deselect all' : 'Select all'}
                  </button>
                  {form.selectedPatches.length > 0 && (
                    <button
                      type="button"
                      className={styles.removeAllButton}
                      onClick={form.handleRemoveAll}
                    >
                      Remove all
                    </button>
                  )}
                </div>
                {form.filteredPatches.map(patch => {
                  const isSelected = form.selectedPatches.some(p => p.hash === patch.hash);
                  return (
                    <div
                      key={patch.hash}
                      className={`${styles.patchItem} ${isSelected ? styles.patchItemSelected : ''}`}
                      onClick={(e) => form.handlePatchToggle(patch.hash, e)}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => form.handlePatchCheckboxChange(patch.hash, e)}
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

          {form.selectedPatches.length > 0 && (
            <div className={styles.selectedPatchesSummary}>
              <span className={styles.selectedPatchesLabel}>Selected patches:</span>
              <div className={styles.selectedPatchesTags}>
                {form.selectedPatches.map(patch => (
                  <span key={patch.hash} className={styles.patchTag}>
                    {patch.hash.substring(0, 8)}
                    <button
                      type="button"
                      className={styles.removePatchTag}
                      onClick={(e) => {
                        e.stopPropagation();
                        form.handlePatchToggle(patch.hash);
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
          disabled={form.isCreating || !form.text.trim() || !form.assignee || !form.repository}
          onClick={form.handleButtonClick}
        >
          [Create Review]
        </button>
      </form>
    </div>
  );
}

export { ReviewRequestWidget };
