import type { DisplayLine } from '@/entities/patch';
import type { ReviewComment, SelectedRange } from '@/entities/comment';

interface CodePiece {
  key: string;
  startIndex: number;
  lines: DisplayLine[];
  comments: ReviewComment[];
  showForm: boolean;
}

function buildCodePieces(
  displayLines: DisplayLine[],
  fileComments: ReviewComment[],
  activeCommentRange: SelectedRange | null,
): CodePiece[] {
  const insertionIndexes = new Set<number>();
  for (const comment of fileComments) {
    insertionIndexes.add(comment.toIndex);
  }
  if (activeCommentRange) {
    insertionIndexes.add(activeCommentRange.toIndex);
  }

  const sortedIndexes = [...insertionIndexes].sort((left, right) => left - right);
  const pieces: CodePiece[] = [];
  let startIndex = 0;

  for (const endIndex of sortedIndexes) {
    pieces.push({
      key: `segment-${startIndex}-${endIndex}`,
      startIndex,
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
}

export type { CodePiece };
export { buildCodePieces };
