import { create } from 'zustand';

type FileTreeState = {
    expandedFolders: Set<string>;
    selectedFile: string | null;

    toggleFolder: (path: string) => void;
    selectFile: (path: string | null) => void;
    expandFolder: (path: string) => void;
    collapseFolder: (path: string) => void;
}

export const useFileTreeState = create<FileTreeState>((set) => ({
    expandedFolders: new Set(),
    selectedFile: null,

    toggleFolder: (path) =>
        set((state) => {
            const newExpanded = new Set(state.expandedFolders);
            if (newExpanded.has(path)) {
                newExpanded.delete(path);
            } else {
                newExpanded.add(path);
            }
            return { expandedFolders: newExpanded };
        }),

    selectFile: (path) => set({ selectedFile: path }),

    expandFolder: (path) =>
        set((state) => {
            const newExpanded = new Set(state.expandedFolders);
            newExpanded.add(path);
            return { expandedFolders: newExpanded };
        }),

    collapseFolder: (path) =>
        set((state) => {
            const newExpanded = new Set(state.expandedFolders);
            newExpanded.delete(path);
            return { expandedFolders: newExpanded };
        }),
}));