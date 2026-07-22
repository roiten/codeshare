import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { tokenStorage } from "../../shared/utils/tokenStorage";
import { useRepositories } from "./hooks/useRepositories";
import { usePatches } from "./hooks/usePatches";
import { usePatchDetails } from "./hooks/usePatchDetails";
import { RepositorySidebar } from "./view/ShowPatches/RepositorySidebar/RepositorySidebar";
import { RepositoryContent } from "./view/ShowPatches/RepositoryContent/RepositoryContent";
import styles from "./RepositoriesPage.module.css";
import type { Repository } from "./types";
import { ReviewRequest } from "./view/ReviewRequest/ReviewRequest";

type PageMode = "patches" | "review-request" | "no-choose";

function RepositoriesPage() {
  const [selected, setSelected] = useState<Repository | null>(null);
  const [selectedMode, setSelectedMode] = useState<PageMode>("no-choose");
  const [isImportOpen, setIsImportOpen] = useState(false);
  const navigate = useNavigate();

  const repos = useRepositories();
  const patchList = usePatches(selected?.id ?? null);
  const details = usePatchDetails((selected && selected.id) ?? null, patchList.selectedHash);

  useEffect(() => {
    repos.loadRepositories();
  }, []);

  function handleLogout() {
    tokenStorage.clear();
    navigate("/login", { replace: true });
  }

  async function handleImport(url: string) {
    await repos.importRepository(url);
    setIsImportOpen(false);
  }

  function handleGoBack() {
    setSelectedMode("no-choose");
  }

  return (
    <main className={styles.page}>
      <RepositorySidebar
        repositories={repos.repositories}
        selectedId={selected?.id ?? null}
        onSelect={setSelected}
        isImportOpen={isImportOpen}
        onToggleImport={() => setIsImportOpen((prev) => !prev)}
        onImport={handleImport}
        error={repos.error}
        onLogout={handleLogout}
      />
      {selected && (
        <>
          {selectedMode !== "no-choose" && (
            <button 
              className={styles.backButton} 
              onClick={handleGoBack}
              aria-label="Назад к выбору режима"
            >
              ← Назад
            </button>
          )}

          {selectedMode === "no-choose" && (
            <div className={styles.pageOptions}>
              <span 
                className={styles.option} 
                onClick={() => setSelectedMode("review-request")}
              >
                [create review request]
              </span>

              <span 
                className={styles.option} 
                onClick={() => setSelectedMode("patches")}
              >
                [view patches]
              </span>
            </div>
          )}

          {selectedMode === "patches" && (
            <RepositoryContent
              repository={selected}
              patchList={patchList}
              details={details}
            />
          )}

          {selectedMode === "review-request" && <ReviewRequest repository={selected} />}
        </>
      )}
    </main>
  );
}

export { RepositoriesPage };