import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useRepositories } from "./hooks/useRepositories";
import { usePatches } from "./hooks/usePatches";
import { usePatchDetails } from "./hooks/usePatchDetails";
import { RepositorySidebar } from "./view/ShowPatches/RepositorySidebar/RepositorySidebar";
import { RepositoryContent } from "./view/ShowPatches/RepositoryContent/RepositoryContent";
import styles from "./RepositoriesPage.module.css";
import type { Repository } from "./types";
import { ReviewRequest } from "./view/ReviewRequest/ReviewRequest";
import { appStoreActions, useAppStore } from "../../shared/store/appStore";

type PageMode = "patches" | "review-request" | "no-choose";

type RepositoriesPageProps = {
  mode?: PageMode;
};

function RepositoriesPage({ mode = "no-choose" }: RepositoriesPageProps) {
  const selected = useAppStore((state) => state.selectedRepository);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const navigate = useNavigate();
  const { repositoryId } = useParams();

  const repos = useRepositories();
  const patchList = usePatches(selected?.id ?? null);
  const details = usePatchDetails((selected && selected.id) ?? null, patchList.selectedHash);

  useEffect(() => {
    repos.loadRepositories();
  }, []);

  useEffect(() => {
    if (!repositoryId || repos.repositories.length === 0) return;

    const routeRepository = repos.repositories.find(
      (repository) => repository.id === Number(repositoryId),
    );

    if (routeRepository && routeRepository.id !== selected?.id) {
      appStoreActions.selectRepository(routeRepository);
    }
  }, [repositoryId, repos.repositories, selected?.id]);

  async function handleImport(url: string) {
    await repos.importRepository(url);
    setIsImportOpen(false);
  }

  function handleSelect(repository: Repository) {
    appStoreActions.selectRepository(repository);
    navigate("/repositories");
  }

  function handleGoBack() {
    navigate("/repositories");
  }

  return (
    <main className={styles.page}>
      <RepositorySidebar
        repositories={repos.repositories}
        selectedId={selected?.id ?? null}
        onSelect={handleSelect}
        isImportOpen={isImportOpen}
        onToggleImport={() => setIsImportOpen((prev) => !prev)}
        onImport={handleImport}
        error={repos.error}
      />
      {selected && (
        <>
          {mode !== "no-choose" && (
            <button 
              className={styles.backButton} 
              onClick={handleGoBack}
              aria-label="Назад к выбору режима"
            >
              ← Назад
            </button>
          )}

          {mode === "no-choose" && (
            <div className={styles.pageOptions}>
              <span 
                className={styles.option} 
                onClick={() => navigate(`/repositories/${selected.id}/review-request`)}
              >
                [create review request]
              </span>

              <span 
                className={styles.option} 
                onClick={() => navigate(`/repositories/${selected.id}/patches`)}
              >
                [view patches]
              </span>
            </div>
          )}

          {mode === "patches" && (
            <RepositoryContent
              repository={selected}
              patchList={patchList}
              details={details}
            />
          )}

          {mode === "review-request" && <ReviewRequest repository={selected} />}
        </>
      )}
    </main>
  );
}

export { RepositoriesPage };
