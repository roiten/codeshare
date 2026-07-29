import {components} from "@api/schema.ts";

type FileItem = components["schemas"]["FileItem"]

type FileTreeNode = FileItem & {
    name: string;
    children: FileTreeNode[];
    isExpanded?: boolean;
    isLoading?: boolean;
}

export type {
    FileItem,
    FileTreeNode,
}