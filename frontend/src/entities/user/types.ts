import type { components } from '@api/schema';

type User = components['schemas']['User'];
type AuthResponse = components['schemas']['AuthResponse'];
type Credentials = components['schemas']['LoginRequest'];

export type { User, AuthResponse, Credentials };
