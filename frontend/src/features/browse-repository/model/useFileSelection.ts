import { useCallback } from 'react';
import { useFileTreeState } from './useFileTreeState';

export function useFileSelection() {
    const { selectedFile, selectFile } = useFileTreeState();

    const handleSelectFile = useCallback(
        (path: string) => {
            selectFile(path);
        },
        [selectFile]
    );

    return {
        selectedFile,
        onSelectFile: handleSelectFile,
    };
}