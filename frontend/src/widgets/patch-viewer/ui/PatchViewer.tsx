import { useEffect, useMemo, useState } from 'react';
import type { PatchDetails } from '@/entities/patch';
import type { SelectedRange } from '@/entities/comment';
import type { FileTreeNode } from '@/entities/repository';
import {
  buildDisplayLines,
  buildPatchTree,
  parseFileContent,
} from '@/entities/patch';
import { useAppStore } from '@/shared/store/appStore';
import { CommentForm, useCreateComment } from '@/features/create-comment';
import { FileTree } from '@/features/browse-repository';
import { InlineComment, useDeleteComment, usePatchComments, useReviewPatchIds } from '@/features/view-comment';
import { CodeMirrorEditor } from './CodeMirrorEditor/CodeMirrorEditor';
import { usePatchFiles } from '@/widgets/patch-viewer/hooks/usePatchFiles';
import { buildCodePieces } from '@/widgets/patch-viewer/utils/patchViewerUtils.ts';
import type { CodePiece } from '@/widgets/patch-viewer/types/patchViewerTypes.ts';
import styles from './PatchViewer.module.css';

function toFileNodes(nodes: ReturnType<typeof buildPatchTree>): FileTreeNode[] {
  return nodes.map((node) => ({
    name: node.name,
    path: node.path,
    type: node.isDirectory ? 'dir' : 'file',
    children: toFileNodes(node.children),
  }));
}

type PatchViewerProps = {
  repositoryId: number | null;
  patch: PatchDetails;
  enableComments?: boolean;
};

function PatchViewer({ repositoryId, patch, enableComments = false }: PatchViewerProps) {
  //patch: {
  //     hash: string
  //     files: components["schemas"]["PatchFile"][]
  // }
  const files = patch.files;
  const changedFiles = useMemo(
    () => files.filter((file) => !file.isDirectory),
    [files],
  );

  const getFilePath = (file: (typeof files)[number]) =>
      file.path || file.oldPath;

  const fileTree = useMemo(() => toFileNodes(buildPatchTree(files)), [files]);

  const [selectedFile, setSelectedFile] = useState('');
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(() => new Set());
  const [selection, setSelection] = useState<SelectedRange | null>(null);
  const [activeCommentRange, setActiveCommentRange] = useState<SelectedRange | null>(null);
  const selectedReviewId = useAppStore((state) => state.selectedReviewId);

  const { patchIdMap, isLoading: isLoadingPatchIds } = useReviewPatchIds(
    enableComments ? selectedReviewId : null,
  );
  const { content, error, isLoading } = usePatchFiles(repositoryId, selectedFile);
  const { comments, addComment, removeComment } = usePatchComments(
    enableComments ? repositoryId : null,
    selectedFile,
    patch.hash,
    patchIdMap,
  );
  const { saveComment, isSaving } = useCreateComment(
    patch.hash,
    patchIdMap,
    selectedFile,
    activeCommentRange,
    addComment,
    () => setActiveCommentRange(null),
  );
  const { deleteComment } = useDeleteComment(removeComment);

  const displayLines = useMemo(
    () =>
        buildDisplayLines(
            parseFileContent(content),
            files.find((file) => getFilePath(file) === selectedFile)?.hunks ?? [],
        ),
    [content, files, selectedFile],
  );

  const fileComments = useMemo(
    () => (enableComments ? comments.filter((comment) => comment.file === selectedFile) : []),
    [comments, enableComments, selectedFile],
  );

  const codePieces = useMemo<CodePiece[]>(
    () => buildCodePieces(displayLines, fileComments, activeCommentRange),
    [activeCommentRange, displayLines, fileComments],
  );

  useEffect(() => {
    setSelectedFile(changedFiles[0] ? getFilePath(changedFiles[0]) : '');
  }, [patch.hash, changedFiles]);

  useEffect(() => {
    setExpandedFolders(new Set());
    setSelection(null);
    setActiveCommentRange(null);
  }, [patch.hash]);

  function toggleDirectory(path: string) {
    setExpandedFolders((current) => {
      const next = new Set(current);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  }

  function openCommentForm() {
    if (!selection) return;
    setActiveCommentRange(selection);
  }

  if (!files.length) {
    return <p className={styles.empty}>No file changes in this patch.</p>;
  }

  if (enableComments && isLoadingPatchIds) {
    return <p className={styles.empty}>Loading review data...</p>;
  }

  return (
    <div className={styles.viewer}>
      <nav className={styles.fileTabs}>
        <FileTree
          tree={fileTree}
          selectedFile={selectedFile}
          expandedFolders={expandedFolders}
          onToggleFolder={toggleDirectory}
          onSelectFile={setSelectedFile}
        />
      </nav>

      <section className={styles.filePanel}>
        {!selectedFile ? (
          <p className={styles.empty}>Select a file to view its changes.</p>
        ) : (
          <>
            <header className={styles.fileHeader}>
              <span>{selectedFile}</span>
              <div className={styles.fileActions}>
                <span>
                  {files.find((file) => file.path === selectedFile)?.hunks.length ?? 0} hunks
                </span>
                {enableComments && (
                  <button disabled={!selection || isSaving} onClick={openCommentForm}>
                    {isSaving ? 'Saving...' : 'Comment selection'}
                  </button>
                )}
              </div>
            </header>

            {error && <p className={styles.error}>{error}</p>}
            {isLoading && <p className={styles.empty}>Loading file...</p>}

            {!isLoading && !error && content && (
              <div className={styles.editorShell}>
                {codePieces.map((piece) => (
                  <div key={piece.key} className={styles.codeSegment}>
                    {piece.lines.length > 0 && (
                      <CodeMirrorEditor
                        file={selectedFile}
                        lines={piece.lines}
                        startIndex={piece.startIndex}
                        onSelectionChange={setSelection}
                      />
                    )}

                    {piece.comments.map((comment) => (
                      <InlineComment
                        key={comment.id}
                        comment={comment}
                        onDelete={deleteComment}
                      />
                    ))}

                    {piece.showForm && (
                      <CommentForm
                        onSave={saveComment}
                        onCancel={() => setActiveCommentRange(null)}
                        isSaving={isSaving}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}

            {!isLoading && !error && !content && (
              <p className={styles.empty}>File is empty or not found.</p>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export { PatchViewer };

