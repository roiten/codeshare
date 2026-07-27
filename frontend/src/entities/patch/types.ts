import type { components } from '@api/schema';

type Patch = components['schemas']['Patch'];
type PatchDetails = components['schemas']['PatchDetails'];
type PatchFile = components['schemas']['PatchFile'];
type PatchHunk = components['schemas']['PatchHunk'];
type PatchLine = components['schemas']['PatchLine'];

export type { Patch, PatchDetails, PatchFile, PatchHunk, PatchLine };
