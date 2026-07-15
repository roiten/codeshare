import { type Patch } from "../..";
import { formatPatchDate } from "../../utils/dateUtils";
import styles from "./PatchList.module.css";

interface PatchListProps {
  patches: Patch[];
  selectedHash: string;
  onSelect: (hash: string) => void;
}

export function PatchList({ patches, selectedHash, onSelect }: PatchListProps) {
  return (
    <aside className={styles.patchList} aria-label="Repository patches">
      {patches.map((patch) => (
        <button
          key={patch.hash}
          className={patch.hash === selectedHash ? styles.selectedPatch : ""}
          onClick={() => onSelect(patch.hash)}
        >
          <strong>{patch.message || "Untitled patch"}</strong>
          <span>{patch.authors.join(", ") || "Unknown author"}</span>
          <small>
            {formatPatchDate(patch.timestamp) || patch.hash.slice(0, 16)}
          </small>
        </button>
      ))}
    </aside>
  );
}
