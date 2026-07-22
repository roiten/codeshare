import type { components } from "../../../api/schema";

type AuthResponse = components["schemas"]["AuthResponse"];
type Credentials = components["schemas"]["LoginRequest"];

export type { AuthResponse, Credentials };
