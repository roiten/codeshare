import type { PatchTreeNode } from "./patchViewerTypes";
import styles from "./PatchViewer.module.css";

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
    <ul>
      {nodes.map((node) => {
        const isCollapsed = collapsedDirectories.has(node.path);

        return (
          <li key={node.path}>
            {node.isDirectory ? (
              <button
                onClick={() => onToggleDirectory(node.path)}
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
              <button onClick={() => onSelectFile(node.path)}>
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