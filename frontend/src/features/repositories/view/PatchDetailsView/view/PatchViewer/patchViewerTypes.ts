export interface CodeLine {
  number: number;
  text: string;
}

export interface DisplayLine {
  sourceNumber: number | null;
  text: string;
  type: "context" | "added" | "deleted";
}

export interface SelectedRange {
  fromIndex: number;
  toIndex: number;
  fromLine: number;
  toLine: number;
}

export interface ReviewComment extends SelectedRange {
  id: number;
  file: string;
  text: string;
}

export interface CodePiece {
  key: string;
  startIndex: number;
  lines: DisplayLine[];
  comments: ReviewComment[];
  showForm: boolean;
}
