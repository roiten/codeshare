import type { FileTreeNode } from '@/entities/repository';
import { FileTreeItem } from './FileTreeItem';
import styles from './FileTree.module.css';

type FileTreeProps = {
    tree: FileTreeNode | FileTreeNode[] | null;
    isLoading?: boolean;
    onSelectFile: (path: string) => void;
    selectedFile?: string;
    expandedFolders?: Set<string>;
    onToggleFolder?: (path: string) => void;
}

export function FileTree({
    tree,
    isLoading,
    onSelectFile,
    selectedFile,
    expandedFolders,
    onToggleFolder,
}: FileTreeProps) {
    if (isLoading) {
        return <div className={styles.loading}>Loading...</div>;
    }

    const nodes = Array.isArray(tree) ? tree : tree?.children ?? null;

    if (!nodes || nodes.length === 0) {
        return <div className={styles.empty}>No files</div>;
    }

    return (
        <div className={styles.tree}>
            {nodes.map((node) => (
                <FileTreeItem
                    key={node.path}
                    node={node}
                    level={0}
                    onSelectFile={onSelectFile}
                    selectedFile={selectedFile}
                    expandedFolders={expandedFolders}
                    onToggleFolder={onToggleFolder}
                />
            ))}
        </div>
    );
}
