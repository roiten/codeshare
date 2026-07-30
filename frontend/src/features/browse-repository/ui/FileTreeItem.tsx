import type { FileTreeNode } from '@/entities/repository';
import { useFileTreeState } from '../model/useFileTreeState';
import styles from './FileTree.module.css';

type FileTreeItemProps = {
    node: FileTreeNode;
    level: number;
    onSelectFile: (path: string) => void;
    selectedFile?: string;
    expandedFolders?: Set<string>;
    onToggleFolder?: (path: string) => void;
}

export function FileTreeItem({
    node,
    level,
    onSelectFile,
    selectedFile,
    expandedFolders,
    onToggleFolder,
}: FileTreeItemProps) {
    const store = useFileTreeState();
    const isExpanded = expandedFolders
        ? expandedFolders.has(node.path)
        : store.expandedFolders.has(node.path);
    const isSelected = (selectedFile ?? store.selectedFile) === node.path;

    const handleClick = () => {
        if (node.type === 'dir') {
            const toggle = onToggleFolder ?? store.toggleFolder;
            toggle(node.path);
        } else {
            onSelectFile(node.path);
        }
    };

    return (
        <div>
            <div
                className={`${styles.item} ${isSelected ? styles.selected : ''}`}
                style={{ paddingLeft: `${level * 12 + 8}px` }}
                onClick={handleClick}
            >
                {node.type === 'dir' && (
                    <span className={styles.icon}>{isExpanded ? 'v' : '>'}</span>
                )}
                <span className={styles.name}>{node.name}</span>
            </div>

            {node.type === 'dir' && isExpanded && (
                <div>
                    {node.children.map((child) => (
                        <FileTreeItem
                            key={child.path}
                            node={child}
                            level={level + 1}
                            onSelectFile={onSelectFile}
                            selectedFile={selectedFile}
                            expandedFolders={expandedFolders}
                            onToggleFolder={onToggleFolder}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
