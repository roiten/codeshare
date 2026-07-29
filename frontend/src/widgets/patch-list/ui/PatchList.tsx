import type { Patch } from '@/entities/patch';
import styles from './PatchList.module.css';

type PatchListProps = {
  patches: Patch[];
  selectedHash: string;
  onSelect: (hash: string) => void;
};

function PatchList({ patches, selectedHash, onSelect }: PatchListProps) {
  return (
    <aside className={styles.patchList} aria-label="Repository patches">
      {patches.map((patch) => (
        <button
          key={patch.hash}
          className={patch.hash === selectedHash ? styles.selectedPatch : ''}
          onClick={() => onSelect(patch.hash)}
        >
          <span>{patch.message || 'Untitled patch'}</span>
          <span>{patch.hash.slice(Math.max(0, patch.hash.length - 26))}</span>
        </button>
      ))}
    </aside>
  );
}

export { PatchList };
