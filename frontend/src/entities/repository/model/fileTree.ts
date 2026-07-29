import type {FileItem, FileTreeNode} from './types';

export function transformToTree(flatList: FileItem[]): FileTreeNode {
    const root: FileTreeNode = {
        name: 'root',
        type: 'dir',
        path: '',
        children: [],
    };

    const nodeMap = new Map<string, FileTreeNode>();
    nodeMap.set('', root);

    flatList.sort((a, b) => {
        if (a.type === b.type) return a.path.localeCompare(b.path);
        return a.type === 'dir' ? -1 : 1;
    });

    for (const item of flatList) {
        const parts = item.path.split('/');
        const name = parts[parts.length - 1];
        const parentPath = parts.slice(0, -1).join('/');

        const node: FileTreeNode = {
            name,
            type: item.type,
            path: item.path,
            children: [],
        };

        nodeMap.set(item.path, node);

        const parent = nodeMap.get(parentPath);
        if (parent) {
            parent.children.push(node);
        }
    }

    return root;
}