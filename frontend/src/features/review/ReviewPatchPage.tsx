import { useEffect, useState } from "react";
import { useNavigate }from "react-router-dom";
import { tokenStorage } from "../../shared/utils/tokenStorage";
import { usePatchDetails } from "./hooks/usePatchDetails";
import { RepositoryContent } from "./view/ShowPatches/RepositoryContent/RepositoryContent";
import styles from "./RepositoriesPage.module.css";
import { type ReviewPatch, type Repository, type Patch } from "./types";
import { reviewsApi } from "./api/reviewApi";
import { repositoriesApi } from "./api/repositoriesApi";

type ReviewPatchPageProps = {
  reviewId: number
}

function ReviewPatchPage({reviewId}: ReviewPatchPageProps) {
  const [selected, setSelected] = useState<Repository | null>(null);
  const navigate = useNavigate();
  const [patchList, setPatchList] = useState<Patch[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedHash, setSelectedHash] = useState<string>('');

  useEffect(() => {
    setSelected({
      id: 1,
      url: "https://nest.pijul.com/pijul/manual",
      cache_name: "pijul/manual"
    })
  }, [])

  useEffect(() => {
    const fetchPatches = async () => {
      if (!selected) return;
      
      setLoading(true);
      try {
        const reviewPatches: ReviewPatch[] = await reviewsApi.getPatchesByReviewId(reviewId);
        
        const validReviewPatches = reviewPatches.filter(
          (patch): patch is ReviewPatch & { patchHash: string } => 
            patch.patchHash !== undefined && patch.patchHash !== null
        );

        if (validReviewPatches.length === 0) {
          setPatchList([]);
          return;
        }

        const allRepoPatches: Patch[] = await repositoriesApi.getPatches(selected.id);
        
        const patchesMap = new Map(
          allRepoPatches.map(patch => [patch.hash, patch])
        );

        const filteredPatches = validReviewPatches
          .map(reviewPatch => patchesMap.get(reviewPatch.patchHash))
          .filter((patch): patch is Patch => patch !== undefined);

        setPatchList(filteredPatches);
        
        if (filteredPatches.length > 0) {
          setSelectedHash(filteredPatches[0].hash);
        }
      } catch (error) {
        console.error('Failed to fetch patches:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPatches();
  }, [reviewId, selected]);

  const details = usePatchDetails(
    selected?.id ?? null,
    selectedHash
  );

  if (loading) {
    return <main className={styles.page}>Loading patches...</main>;
  }

  if (!selected) {
    return <main className={styles.page}>Select a repository</main>;
  }

  if (patchList.length === 0) {
    return <main className={styles.page}>No patches found</main>;
  }

  const patchListData = {
    patches: patchList,
    selectedHash: selectedHash,
    setSelectedHash: setSelectedHash,
    error: details.error
  };

  return (
    <main className={styles.page}>
      <RepositoryContent
        repository={selected}
        patchList={patchListData}
        details={details}
      />
    </main>
  );
}

export { ReviewPatchPage };