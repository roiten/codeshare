export interface Repository { id: number; url: string; cache_name: string; }
export interface Patch { hash: string; authors: string[]; message: string; timestamp?: string; }
