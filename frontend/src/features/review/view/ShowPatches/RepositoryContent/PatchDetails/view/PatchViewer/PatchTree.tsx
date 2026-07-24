import type { PatchTreeNode } from "./patchViewerTypes";
import styles from "./PatchTree.module.css";

type PatchTreeProps = {
  nodes: PatchTreeNode[];
  selectedFile: string;
  collapsedDirectories: Set<string>;
  onSelectFile: (path: string) => void;
  onToggleDirectory: (path: string) => void;
  depth?: number;
};

function PatchTree({
  nodes,
  selectedFile,
  collapsedDirectories,
  onSelectFile,
  onToggleDirectory,
  depth = 0,
}: PatchTreeProps) {
  return (
    <ul className={styles.patchTree}>
      {nodes.map((node) => {
        const isCollapsed = collapsedDirectories.has(node.path);

        return (
          <li key={node.path} className={styles.patchTreeItem}>
            {node.isDirectory ? (
              <button
                onClick={() => onToggleDirectory(node.path)}
                className={styles.patchTreeButton}
              >
                <span>
                  {isCollapsed 
                    ? "▸" 
                    : "▾"
                  }
                </span>
                {node.name}
              </button>
            ) : (
              <button 
                onClick={() => onSelectFile(node.path)}
                className={styles.patchTreeButton}
                >
                {node.name}
              </button>
            )}
            {node.isDirectory && !isCollapsed && (
              <PatchTree
                nodes={node.children}
                selectedFile={selectedFile}
                collapsedDirectories={collapsedDirectories}
                onSelectFile={onSelectFile}
                onToggleDirectory={onToggleDirectory}
                depth={depth + 1}
              />
            )}
          </li>
        )
      })}
    </ul>
  );
}

export {
    PatchTree,
}