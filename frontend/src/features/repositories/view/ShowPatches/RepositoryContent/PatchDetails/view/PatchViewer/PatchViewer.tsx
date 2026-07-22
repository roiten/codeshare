import { useEffect, useMemo, useState } from "react";
import { repositoriesApi } from "../../../../../../api/repositoriesApi";
import type { PatchDetails } from "../../../../../../types";
import { CodeMirrorEditor } from "./view/CodeMirrorEditor/CodeMirrorEditor";
import { CommentForm } from "./view/CommentForm/CommentForm";
import { InlineComment } from "./view/InlineComment/InlineComment";
import type { CodePiece, ReviewComment, SelectedRange } from "./patchViewerTypes";
import { buildDisplayLines, buildPatchTree, parseFileContent } from "./patchViewerUtils";
import { PatchTree } from "./PatchTree"
import styles from "./PatchViewer.module.css";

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
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selection, setSelection] = useState<SelectedRange | null>(null);
  const [activeCommentRange, setActiveCommentRange] = useState<SelectedRange | null>(null);
  const [comments, setComments] = useState<ReviewComment[]>([]);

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

  const insertionIndexes = useMemo(() => {
    const indexes = new Set<number>();
    for (const comment of fileComments) {
      indexes.add(comment.toIndex);
    }

    if (activeCommentRange) {
      indexes.add(activeCommentRange.toIndex);
    }

    return [...indexes].sort((left, right) => left - right);
  }, [activeCommentRange, fileComments]);

  const codePieces = useMemo<CodePiece[]>(() => {
    const pieces: CodePiece[] = [];
    let startIndex = 0;

    for (const endIndex of insertionIndexes) {
      pieces.push({
        key: `segment-${startIndex}-${endIndex}`,
        startIndex: startIndex,
        lines: displayLines.slice(startIndex, endIndex + 1),
        comments: fileComments.filter((comment) => comment.toIndex === endIndex),
        showForm: activeCommentRange?.toIndex === endIndex,
      });
      startIndex = endIndex + 1;
    }

    if (startIndex < displayLines.length) {
      pieces.push({
        key: `segment-${startIndex}-end`,
        startIndex,
        lines: displayLines.slice(startIndex),
        comments: [],
        showForm: false,
      });
    }

    return pieces;
  }, [activeCommentRange, displayLines, fileComments, insertionIndexes]);

  useEffect(() => {
    setSelectedFile(changedFiles[0].path ?? "");
  }, [patch.hash, changedFiles]);

  useEffect(() => {
    setCollapsedDirectories(new Set());
  }, [patch.hash]);

  useEffect(() => {
    if (!repositoryId) {
      console.warn("Skipping file load: repositoryId is", repositoryId);
      return;
    }

    if (selectedFile.trim() == '') {
      return;
    }

    let cancelled = false; // флаг для отмены запроса при размонтировании
    
    setIsLoading(true);
    setError("");
    setContent("");
    setSelection(null);
    setActiveCommentRange(null);

    repositoriesApi
      .getFile(repositoryId, selectedFile)
      .then((data) => {
        if (!cancelled) {
          setContent(data || "");
        }
      })
      .catch((reason) => {
        if (!cancelled) {
          const message = reason instanceof Error 
            ? reason.message 
            : "Could not load file";
          setError(message);
          console.error("Failed to load file:", selectedFile, reason);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      });

    return () => {
      cancelled = true;
    };
  }, [repositoryId, selectedFile]);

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

  function saveComment(text: string) {
    if (!activeCommentRange || !text.trim()) return;
    
    setComments((current) => [
      ...current,
      {
        id: Date.now(),
        file: selectedFile,
        fromIndex: activeCommentRange.fromIndex,
        toIndex: activeCommentRange.toIndex,
        fromLine: activeCommentRange.fromLine,
        toLine: activeCommentRange.toLine,
        text: text.trim(),
      },
    ]);
    
    setActiveCommentRange(null);
  }

  if (!files.length) {
    return <p className={styles.empty}>No file changes in this patch.</p>;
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
                  disabled={!selection}
                  onClick={openCommentForm}
                >
                  Comment selection
                </button>
              </div>
            </header>

            {error && <p className={styles.error}>{error}</p>}
            {isLoading && <p className={styles.empty}>Loading file...</p>}
            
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
                      <InlineComment key={comment.id} comment={comment} />
                    ))}
                    
                    {piece.showForm && (
                      <CommentForm
                        onSave={saveComment}
                        onCancel={() => setActiveCommentRange(null)}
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