import type { PatchFile } from "../../../../../../types";

interface CodeLine {
  number: number;
  text: string;
}

interface DisplayLine {
  sourceNumber: number | null;
  text: string;
  type: "context" | "added" | "deleted";
}

interface SelectedRange {
  fromIndex: number;
  toIndex: number;
  fromLine: number;
  toLine: number;
}

interface ReviewComment extends SelectedRange {
  id: number;
  file: string;
  text: string;
}

interface CodePiece {
  key: string;
  startIndex: number;
  lines: DisplayLine[];
  comments: ReviewComment[];
  showForm: boolean;
}

interface PatchTreeNode {
  name: string;
  path: string;
  isDirectory: boolean;
  file?: PatchFile;
  children: PatchTreeNode[];
}

export {
  CodeLine,
  DisplayLine,
  SelectedRange,
  ReviewComment,
  CodePiece,
  PatchTreeNode,
};
