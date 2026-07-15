import type { PatchDetails } from "../..";
import { PatchViewer } from "./view/PatchViewer/PatchViewer";
import styles from "./PatchDetailsView.module.css";

interface PatchDetailsViewProps {
  patch: PatchDetails | null;
  repositoryId: number | null;
  error?: string;
  isLoading?: boolean;
}

export function PatchDetailsView({
  patch,
  repositoryId,
  error,
  isLoading,
}: PatchDetailsViewProps) {
  if (error) {
    return <p className={styles.error}>{error}</p>;
  }

  if (isLoading || !patch) {
    return <p className={styles.placeholder}>Loading patch...</p>;
  }

  return <PatchViewer repositoryId={repositoryId} patch={patch} />;
}
