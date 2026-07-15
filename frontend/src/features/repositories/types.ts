export interface Repository {
  id: number | null;
  url: string;
  cache_name: string;
}

export interface Patch {
  hash: string;
  authors: string[];
  message: string;
  timestamp?: string;
}

export interface PatchLine {
  type: "+" | "-";
  text: string;
}

export interface PatchHunk {
  index: number;
  file: string;
  operation: string;
  line: number;
  lines: PatchLine[];
}

export interface PatchDetails {
  hash: string;
  hunks: PatchHunk[];
}
