// src/features/review/view/ShowPatches/RepositoryContent/PatchDetails/view/PatchViewer/PatchViewer.tsx

import { useEffect, useMemo, useState, useCallback } from "react";
import { repositoriesApi } from "../../../../../../../review/api/repositoriesApi";
import { commentsApi } from "../../../../../../../review/api/commentsApi";
import type { PatchDetails } from "../../../../../../../review/types";
import { CodeMirrorEditor } from "./view/CodeMirrorEditor/CodeMirrorEditor";
import { CommentForm } from "./view/CommentForm/CommentForm";
import { InlineComment } from "./view/InlineComment/InlineComment";
import type { CodePiece, ReviewComment, SelectedRange } from "./patchViewerTypes";
import { buildDisplayLines, buildPatchTree, parseFileContent } from "./patchViewerUtils";
import { PatchTree } from "./PatchTree";
import styles from "./PatchViewer.module.css";
import { reviewsApi } from "../../../../../../api/reviewApi";
import { useAppStore } from "../../../../../../../../shared/store/appStore";

type PatchViewerProps = {
  repositoryId: number | null;
  patch: PatchDetails; // У patch есть hash на верхнем уровне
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
  const [isSaving, setIsSaving] = useState(false);
  const selectedReviewId = useAppStore((state) => state.selectedReviewId);
  
  // Маппинг: хеш патча -> reviewPatchId
  const [patchIdMap, setPatchIdMap] = useState<Map<string, number>>(new Map());
  const [isLoadingPatchIds, setIsLoadingPatchIds] = useState(false);

  // Загружаем reviewPatchId для всех патчей в ревью
  useEffect(() => {
    if (selectedReviewId == null) {
      setPatchIdMap(new Map());
      return;
    }

    let cancelled = false;
    setIsLoadingPatchIds(true);

    reviewsApi
      .getPatchesByReviewId(selectedReviewId)
      .then((reviewPatches) => {
        if (cancelled) return;

        const map = new Map<string, number>();
        // reviewPatches - массив ReviewPatch с patchHash и reviewPatchId
        for (const rp of reviewPatches as any[]) {
          if (rp.patchHash && rp.reviewPatchId) {
            map.set(rp.patchHash, rp.reviewPatchId);
          }
        }
        setPatchIdMap(map);
        console.log("✅ Patch ID map loaded:", map);
      })
      .catch((err) => {
        if (!cancelled) {
          console.error("Failed to load review patches:", err);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingPatchIds(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedReviewId]);

  // Загружаем комментарии для выбранного файла
  useEffect(() => {
    if (!repositoryId || !selectedFile) return;

    let cancelled = false;

    // Используем хеш патча из верхнего уровня объекта patch
    const patchHash = patch.hash;
    
    if (!patchHash) {
      console.warn(`No patch hash found for file: ${selectedFile}`);
      setComments([]);
      return;
    }

    const reviewPatchId = patchIdMap.get(patchHash);
    
    if (!reviewPatchId) {
      console.warn(`No reviewPatchId found for hash: ${patchHash}`);
      setComments([]);
      return;
    }

    console.log(`Loading comments for file ${selectedFile} with reviewPatchId ${reviewPatchId}`);

    commentsApi
      .getCommentsByPatchId(reviewPatchId)
      .then((apiComments) => {
        if (!cancelled) {
          const mappedComments: ReviewComment[] = apiComments.map((comment) => ({
            id: comment.id!,
            file: selectedFile,
            fromIndex: comment.hunkIndex ?? 0,
            toIndex: comment.lineIndex ?? 0,
            fromLine: comment.hunkIndex ?? 0,
            toLine: comment.lineIndex ?? 0,
            text: comment.text ?? "",
            reviewPatchId: comment.reviewPatchId,
            authorId: comment.authorId,
            authorEmail: comment.authorEmail,
            createdAt: comment.createdAt,
            updatedAt: comment.updatedAt,
          }));
          setComments(mappedComments);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.error("Failed to load comments:", err);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [repositoryId, selectedFile, patch.hash, patchIdMap]);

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
    if (selectedFile.trim() == '') {
      return;
    }
    let cancelled = false; 
    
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

  // Сохраняем комментарий через API
  const saveComment = useCallback(async (text: string) => {
    if (!activeCommentRange || !text.trim()) return;
    if (!repositoryId) return;

    setIsSaving(true);
    
    try {
      // Используем хеш патча из верхнего уровня
      const patchHash = patch.hash;
      
      if (!patchHash) {
        throw new Error("Patch hash not found");
      }

      const reviewPatchId = patchIdMap.get(patchHash);

      if (!reviewPatchId) {
        throw new Error(`reviewPatchId not found for hash: ${patchHash}`);
      }

      const request = {
        reviewPatchId,
        hunkIndex: activeCommentRange.fromIndex,
        lineIndex: activeCommentRange.toIndex,
        text: text.trim(),
      };

      console.log("Saving comment with request:", request);

      const apiComment = await commentsApi.createComment(request);

      const newComment: ReviewComment = {
        id: apiComment.id!,
        file: selectedFile,
        fromIndex: apiComment.hunkIndex ?? activeCommentRange.fromIndex,
        toIndex: apiComment.lineIndex ?? activeCommentRange.toIndex,
        fromLine: apiComment.hunkIndex ?? activeCommentRange.fromLine,
        toLine: apiComment.lineIndex ?? activeCommentRange.toLine,
        text: apiComment.text ?? text.trim(),
        reviewPatchId: apiComment.reviewPatchId,
        authorId: apiComment.authorId,
        authorEmail: apiComment.authorEmail,
        createdAt: apiComment.createdAt,
        updatedAt: apiComment.updatedAt,
      };

      setComments((current) => [...current, newComment]);
      setActiveCommentRange(null);
    } catch (err) {
      console.error("Failed to save comment:", err);
      alert("Failed to save comment. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }, [activeCommentRange, patch.hash, patchIdMap]);

  // Удаляем комментарий через API
  const deleteComment = useCallback(async (commentId: number) => {
    if (!confirm("Are you sure you want to delete this comment?")) return;

    try {
      await commentsApi.deleteComment(commentId);
      setComments((current) => current.filter((c) => c.id !== commentId));
    } catch (err) {
      console.error("Failed to delete comment:", err);
      alert("Failed to delete comment. Please try again.");
    }
  }, []);

  if (!files.length) {
    return <p className={styles.empty}>No file changes in this patch.</p>;
  }

  if (isLoadingPatchIds) {
    return <p className={styles.empty}>Loading review data...</p>;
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