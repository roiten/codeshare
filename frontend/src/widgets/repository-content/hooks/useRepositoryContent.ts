import { useRepositoryStructure, useFileContent } from '@/entities/repository';
import { useFileSelection } from '@/features/browse-repository';

function useRepositoryContent(repositoryId: number | null) {
  const {
    data: tree,
    isLoading: isTreeLoading,
    error: treeError
  } = useRepositoryStructure(repositoryId);

  const { selectedFile, onSelectFile } = useFileSelection();

  const {
    data: fileContent,
    isLoading: isFileLoading
  } = useFileContent(repositoryId, selectedFile);

  return {
    tree,
    isTreeLoading,
    treeError,
    selectedFile,
    onSelectFile,
    fileContent,
    isFileLoading,
  };
}

export {
  useRepositoryContent,
}