import { useEffect, useMemo, useState } from "react";
import { repositoriesApi } from "../../../../api/repositoriesApi";
import type { PatchDetails } from "../../../../types";
import { CodeMirrorEditor } from "./view/CodeMirrorEditor/CodeMirrorEditor";
import { CommentForm } from "./view/CommentForm/CommentForm";
import { InlineComment } from "./view/InlineComment/InlineComment";
import type {
  CodePiece,
  ReviewComment,
  SelectedRange,
} from "./patchViewerTypes";
import {
  buildDisplayLines,
  groupHunksByFile,
  parseFileContent,
} from "./patchViewerUtils";
import styles from "./PatchViewer.module.css";

interface Props {
  repositoryId: number | null;
  patch: PatchDetails;
}

export function PatchViewer({ repositoryId, patch }: Props) {
  const hunksByFile = useMemo(
    () => groupHunksByFile(patch.hunks),
    [patch.hunks],
  );
  const files = useMemo(() => Object.keys(hunksByFile), [hunksByFile]);
  const [selectedFile, setSelectedFile] = useState(files[0] ?? "");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selection, setSelection] = useState<SelectedRange | null>(null);
  const [activeCommentRange, setActiveCommentRange] =
    useState<SelectedRange | null>(null);
  const [comments, setComments] = useState<ReviewComment[]>([]);

  const displayLines = useMemo(
    () =>
      buildDisplayLines(
        parseFileContent(content),
        hunksByFile[selectedFile] ?? [],
      ),
    [content, hunksByFile, selectedFile],
  );
  const fileComments = useMemo(
    () => comments.filter((comment) => comment.file === selectedFile),
    [comments, selectedFile],
  );
  const insertionIndexes = useMemo(() => {
    const indexes = new Set<number>();
    for (const comment of fileComments) indexes.add(comment.toIndex);
    if (activeCommentRange) indexes.add(activeCommentRange.toIndex);
    return [...indexes]
      .filter((index) => index >= 0 && index < displayLines.length)
      .sort((left, right) => left - right);
  }, [activeCommentRange, displayLines.length, fileComments]);
  const codePieces = useMemo<CodePiece[]>(() => {
    const pieces: CodePiece[] = [];
    let startIndex = 0;

    for (const endIndex of insertionIndexes) {
      pieces.push({
        key: `segment-${startIndex}-${endIndex}`,
        startIndex,
        lines: displayLines.slice(startIndex, endIndex + 1),
        comments: fileComments.filter(
          (comment) => comment.toIndex === endIndex,
        ),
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

  useEffect(() => setSelectedFile(files[0] ?? ""), [files]);

  useEffect(() => {
    if (!selectedFile) return;
    let cancelled = false;
    setIsLoading(true);
    setError("");
    setContent("");
    setSelection(null);
    setActiveCommentRange(null);

    repositoriesApi
      .getFile(repositoryId, selectedFile)
      .then((data) => {
        if (!cancelled) setContent(data);
      })
      .catch((reason) => {
        if (!cancelled)
          setError(
            reason instanceof Error ? reason.message : "Could not load file",
          );
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [repositoryId, selectedFile]);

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

  if (!files.length)
    return <p className={styles.empty}>No file changes in this patch.</p>;

  return (
    <div className={styles.viewer}>
      <nav className={styles.fileTabs} aria-label="Changed files">
        {files.map((file) => (
          <button
            key={file}
            className={file === selectedFile ? styles.activeFile : ""}
            onClick={() => setSelectedFile(file)}
          >
            {file}
          </button>
        ))}
      </nav>
      <section className={styles.filePanel}>
        <header className={styles.fileHeader}>
          <span>{selectedFile}</span>
          <div className={styles.fileActions}>
            <small>{hunksByFile[selectedFile]?.length ?? 0} hunks</small>
            <button disabled={!selection} onClick={openCommentForm}>
              Comment selection
            </button>
          </div>
        </header>
        {error ? <p className={styles.error}>{error}</p> : null}
        {isLoading ? <p className={styles.empty}>Loading file...</p> : null}
        {!isLoading && !error ? (
          <div className={styles.editorShell}>
            {codePieces.map((piece) => (
              <div key={piece.key} className={styles.codeSegment}>
                {piece.lines.length ? (
                  <CodeMirrorEditor
                    file={selectedFile}
                    lines={piece.lines}
                    startIndex={piece.startIndex}
                    onSelectionChange={setSelection}
                  />
                ) : null}
                {piece.comments.map((comment) => (
                  <InlineComment key={comment.id} comment={comment} />
                ))}
                {piece.showForm ? (
                  <CommentForm
                    onSave={saveComment}
                    onCancel={() => setActiveCommentRange(null)}
                  />
                ) : null}
              </div>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}
