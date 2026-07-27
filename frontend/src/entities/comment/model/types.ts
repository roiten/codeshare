interface SelectedRange {
  fromIndex: number;
  toIndex: number;
  fromLine: number;
  toLine: number;
  //TODO: fromChar/toChar
}

interface ReviewComment extends SelectedRange {
  id: number;
  file: string;
  text: string;
  reviewPatchId?: number;
  authorId?: number;
  authorEmail?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type { SelectedRange, ReviewComment };
