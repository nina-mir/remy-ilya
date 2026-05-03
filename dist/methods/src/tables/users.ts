import { db } from '@mindstudio-ai/agent';

// The reader's identity.
//
// `email` and `roles` are platform-managed (declared in mindstudio.json's
// auth.table.columns). `email` is read-only from code; the platform writes
// it during email verification. `roles` is bidirectional: writes from code
// sync up to the platform, and dashboard role changes sync down.
//
// Everything else is application-managed and starts null until the
// signUpReader method fills in defaults after first verification.
export interface User {
  email: string;
  roles: string[];
  displayName: string | null;
  joined_at: number | null;
}

export const Users = db.defineTable<User>('users', {
  defaults: {
    displayName: null,
    joined_at: null,
  },
});
