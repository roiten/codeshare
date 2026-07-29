import type { PatchDetails as PatchDetailsType } from '@/entities/patch';
import { PatchViewer } from '@/widgets/patch-viewer';
import styles from './PatchDetails.module.css';

type PatchDetailsProps = {
  patch: PatchDetailsType | null;
  repositoryId: number | null;
  error?: string;
  isLoading?: boolean;
};

function PatchDetails({ patch, repositoryId, error, isLoading }: PatchDetailsProps) {
  if (error) {
    return <p className={styles.error}>{error}</p>;
  }

  if (isLoading || !patch) {
    return <p className={styles.placeholder}>Loading patch...</p>;
  }

  return <PatchViewer repositoryId={repositoryId} patch={patch} />;
}

export { PatchDetails };
