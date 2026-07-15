import { httpClient } from "../../../shared/api/httpClient";
import type {
  Patch,
  PatchDetails,
  PatchHunk,
  PatchLine,
  Repository,
} from "../types";

type RawPatchLine = PatchLine | { Type: PatchLine["type"]; Text: string };
type RawPatchHunk =
  | PatchHunk
  | {
      Index: number;
      File: string;
      Operation: string;
      Line: number;
      Lines: RawPatchLine[] | null;
    };
type RawPatchDetails =
  PatchDetails | { Hash: string; Hunks: RawPatchHunk[] | null };

function normalizePatchLine(line: RawPatchLine): PatchLine {
  if ("Type" in line) return { type: line.Type, text: line.Text };
  return line;
}

function normalizePatchHunk(hunk: RawPatchHunk): PatchHunk {
  if ("File" in hunk) {
    return {
      index: hunk.Index,
      file: hunk.File,
      operation: hunk.Operation,
      line: hunk.Line,
      lines: (hunk.Lines ?? []).map(normalizePatchLine),
    };
  }

  return hunk;
}

function normalizePatchDetails(details: RawPatchDetails): PatchDetails {
  if ("Hash" in details) {
    return {
      hash: details.Hash,
      hunks: (details.Hunks ?? []).map(normalizePatchHunk),
    };
  }

  return details;
}

export const repositoriesApi = {
  getAll: () => httpClient.get<Repository[] | Repository>("/repositories/all"),
  import: (url: string) =>
    httpClient.post<Repository>("/repositories", { url }),
  getPatches: (repositoryId: number) =>
    httpClient.get<Patch[]>(`/repository/patches/${repositoryId}`),
  getPatch: async (repositoryId: number, patchHash: string) =>
    normalizePatchDetails(
      await httpClient.get<RawPatchDetails>(
        `/repository/patches/${repositoryId}/${patchHash}`,
      ),
    ),
  getFile: (repositoryId: number | null, file: string) =>
    httpClient.get<string>(
      `/file/${encodeURIComponent(file)}/repository/${repositoryId}`,
    ),
};
