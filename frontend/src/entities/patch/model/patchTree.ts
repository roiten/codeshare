import type { PatchFile } from "../types";

interface PatchTreeNode {
  name: string;
  path: string;
  isDirectory: boolean;
  file?: PatchFile;
  children: PatchTreeNode[];
}

function buildPatchTree(files: PatchFile[]): PatchTreeNode[] {
  const root: PatchTreeNode = {
    name: '',
    path: '',
    isDirectory: true,
    children: [],
  };

  for (const file of files) {
    const parts = file.path.split('/').filter(Boolean);
    let parent = root;

    parts.forEach((part, index) => {
      const isLastPart = index === parts.length - 1;
      const isDirectory = !isLastPart || file.isDirectory;
      const path = parent.path ? `${parent.path}/${part}` : part;
      let node = parent.children.find((child) => child.path === path);

      if (!node) {
        node = { name: part, path, isDirectory, children: [] };
        parent.children.push(node);
      }

      if (isLastPart) node.file = file;
      parent = node;
    });
  }

  function sortNodes(nodes: PatchTreeNode[]) {
    nodes.sort(
      (left, right) =>
        Number(right.isDirectory) - Number(left.isDirectory) ||
        left.name.localeCompare(right.name)
    );
    nodes.forEach((node) => sortNodes(node.children));
  }

  sortNodes(root.children);
  return root.children;
}

export type { PatchTreeNode };
export { buildPatchTree };
