import { useEffect, useMemo, useState } from "react";
import type { PatchDetails } from "@/entities/patch";
import type { SelectedRange } from "@/entities/comment";
import {
  buildDisplayLines,
  buildPatchTree,
  parseFileContent,
} from "@/entities/patch";
import { useAppStore } from "@/shared/store/appStore";
import { CodeMirrorEditor } from "./CodeMirrorEditor";
import { PatchTree } from "./PatchTree";
import styles from "./PatchViewer.module.css";
import { CommentForm } from "@/features/create-comment";
import { InlineComment } from "@/features/view-comment";
import { useCreateComment } from "@/features/create-comment";
import { useDeleteComment } from "@/features/view-comment";
import { useReviewPatchIds } from "../model/useReviewPatchIds";
import { usePatchComments } from "../model/usePatchComments";
import { usePatchFileContent } from "../model/usePatchFileContent";
import { buildCodePieces } from "../model/buildCodePieces";
import type { CodePiece } from "../model/buildCodePieces";

type PatchViewerProps = {
  repositoryId: number | null;
  patch: PatchDetails;
};

function PatchViewer({ repositoryId, patch }: PatchViewerProps) {
  const files = patch.files;

  const changedFiles = useMemo(
    () => files.filter((file) => !file.isDirectory),
    [files]
  );

  const fileTree = useMemo(() => buildPatchTree(files), [files]);

  const [selectedFile, setSelectedFile] = useState<string>("");
  const [collapsedDirectories, setCollapsedDirectories] = useState<Set<string>>(() => new Set());
  const [selection, setSelection] = useState<SelectedRange | null>(null);
  const [activeCommentRange, setActiveCommentRange] = useState<SelectedRange | null>(null);
  const selectedReviewId = useAppStore((state) => state.selectedReviewId);

  const { patchIdMap, isLoading: isLoadingPatchIds } = useReviewPatchIds(selectedReviewId);
  const { content, error, isLoading } = usePatchFileContent(repositoryId, selectedFile);
  const { comments, addComment, removeComment } = usePatchComments(
    repositoryId,
    selectedFile,
    patch.hash,
    patchIdMap,
  );

  const { saveComment, isSaving } = useCreateComment(
    patch.hash,
    patchIdMap,
    selectedFile,
    addComment,
    () => setActiveCommentRange(null),
  );

  const { deleteComment } = useDeleteComment(removeComment);

  const displayLines = useMemo(
    () =>
      buildDisplayLines(
        parseFileContent(content),
        files.find((file) => file.path === selectedFile)?.hunks ?? []
      ),
    [content, files, selectedFile]
  );

  const fileComments = useMemo(
    () => comments.filter((comment) => comment.file === selectedFile),
    [comments, selectedFile]
  );

  const codePieces = useMemo<CodePiece[]>(
    () => buildCodePieces(displayLines, fileComments, activeCommentRange),
    [activeCommentRange, displayLines, fileComments],
  );

  useEffect(() => {
    setSelectedFile(changedFiles[0]?.path ?? "");
  }, [patch.hash, changedFiles]);

  useEffect(() => {
    setCollapsedDirectories(new Set());
  }, [patch.hash]);

  useEffect(() => {
    if (!repositoryId) {
      console.warn("Skipping file load: repositoryId is", repositoryId);
      return;
    }
  }, [repositoryId]);

  function toggleDirectory(path: string) {
    setCollapsedDirectories((current) => {
      const next = new Set(current)
      if (next.has(path)) {
        next.delete(path)
      }
      else {
        next.add(path)
      }
      return next;
    })
  }

  function openCommentForm() {
    if (!selection) return;
    setActiveCommentRange(selection);
  }

  if (!files.length) {
    return <p className={styles.empty}>No file changes in this patch.</p>;
  }

  if (isLoadingPatchIds) {
    return
    // <p className={styles.empty}>Loading review data...</p>;
  }

  return (
    <div className={styles.viewer}>
      <nav className={styles.fileTabs}>
        <PatchTree
          nodes={fileTree}
          selectedFile={selectedFile}
          collapsedDirectories={collapsedDirectories}
          onSelectFile={setSelectedFile}
          onToggleDirectory={toggleDirectory}
        />
      </nav>

      <section className={styles.filePanel}>
        {!selectedFile ? (
          <p className={styles.empty}>Select a file to view its changes.</p>
        ) : (
          <>
            <header className={styles.fileHeader}>
              <span>
                {selectedFile}
              </span>
              <div className={styles.fileActions}>
                <span>
                  {files.find((file) => file.path === selectedFile)?.hunks.length ?? 0} hunks
                </span>
                <button 
                  disabled={!selection || isSaving}
                  onClick={openCommentForm}
                >
                  {isSaving ? "Saving..." : "Comment selection"}
                </button>
              </div>
            </header>

            {error && <p className={styles.error}>{error}</p>}
            {isLoading 
            // && 
            // <p className={styles.empty}>Loading file...</p>
            }
            
            {!isLoading && !error && content && (
              <div className={styles.editorShell}>
                {codePieces.map((piece) => (
                  <div 
                    key={piece.key}
                    className={styles.codeSegment}
                  >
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