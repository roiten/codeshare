export interface Repository { id: number; name: string; }
export interface Patch { hash: string; authors: string[]; message: string; timestamp?: string; }
