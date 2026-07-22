import type { components } from "../../../api/schema";

type Repository = components["schemas"]["Repository"];
type Patch = components["schemas"]["Patch"];
type PatchDetails = components["schemas"]["PatchDetails"];
type PatchFile = components["schemas"]["PatchFile"];
type PatchHunk = components["schemas"]["PatchHunk"];
type PatchLine = components["schemas"]["PatchLine"];

export type {
  Repository,
  Patch,
  PatchDetails,
  PatchFile,
  PatchHunk,
  PatchLine,
};
