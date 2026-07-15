import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { tokenStorage } from "../../shared/utils/tokenStorage";
import { useRepositories } from "./hooks/useRepositories";
import { usePatches } from "./hooks/usePatches";
import { usePatchDetails } from "./hooks/usePatchDetails";
import { RepositorySidebar } from "./view/RepositorySidebar/RepositorySidebar";
import { RepositoryContent } from "./view/RepositoryContent/RepositoryContent";
import styles from "./RepositoriesPage.module.css";
import type { Repository } from ".";

export function RepositoriesPage() {
  const [selected, setSelected] = useState<Repository | null>(null);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const navigate = useNavigate();

  const repos = useRepositories();
  const patchList = usePatches(selected?.id ?? null);
  const details = usePatchDetails(selected?.id ?? null, patchList.selectedHash);

  useEffect(() => {
    repos.loadRepositories();
  }, [repos.loadRepositories]);

  function handleLogout() {
    tokenStorage.clear();
    navigate("/login", { replace: true });
  }

  async function handleImport(url: string) {
    await repos.importRepository(url);
    setIsImportOpen(false);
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
      <RepositoryContent
        repository={selected}
        patchList={patchList}
        details={details}
      />
    </main>
  );
}
