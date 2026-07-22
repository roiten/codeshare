import type { PatchDetails } from "../../../../types"; 
import { PatchViewer } from "./view/PatchViewer/PatchViewer";
import styles from "./PatchDetails.module.css";

type PatchDetailsViewProps = {
  patch: PatchDetails | null;
  repositoryId: number | null;
  error?: string;
  isLoading?: boolean;
}

function PatchDetailsView({patch, repositoryId, error, isLoading}: PatchDetailsViewProps) {
  if (error) {
    return <p className={styles.error}>{error}</p>;
  }

  if (isLoading || !patch) {
    return <p className={styles.placeholder}>Loading patch...</p>;
  }

  return <PatchViewer repositoryId={repositoryId} patch={patch} />;
}


export {PatchDetailsView}