import { auth } from '@mindstudio-ai/agent';
import { Users } from './tables/users';

// Idempotent post-verification setup. Called once after the reader's
// first email verification to fill in defaults that the platform's
// auth machinery doesn't populate (display name fallback, joined_at,
// reader role).
//
// Returns `isNewReader: true` when this call was the one that flipped
// joined_at from null. The frontend uses that flag to decide whether
// to file the welcome books — done as separate API calls from the
// browser, one per book, so each call gets its own server execution
// and there's no cross-call SDK state to race against.
//
// Safe to call repeatedly. If joined_at is already set, returns
// `isNewReader: false` and is a no-op.
export async function signUpReader(input: { displayName?: string }): Promise<{
  id: string;
  email: string;
  displayName: string;
  joined_at: number;
  isNewReader: boolean;
}> {
  if (!auth.userId) {
    throw new Error('You must be signed in to complete sign-up.');
  }

  const existing = await Users.get(auth.userId);
  if (!existing) {
    throw new Error('Reader record was not found. Please sign in again.');
  }

  // Already onboarded — return as-is.
  if (existing.joined_at !== null) {
    return {
      id: existing.id,
      email: existing.email,
      displayName: existing.displayName ?? deriveDefaultName(existing.email),
      joined_at: existing.joined_at,
      isNewReader: false,
    };
  }

  const displayName =
    (input.displayName?.trim() || null) ??
    existing.displayName ??
    deriveDefaultName(existing.email);

  const roles = existing.roles?.length ? existing.roles : ['reader'];

  const updated = await Users.update(auth.userId, {
    displayName,
    joined_at: Date.now(),
    roles,
  });

  return {
    id: updated.id,
    email: updated.email,
    displayName: updated.displayName ?? deriveDefaultName(updated.email),
    joined_at: updated.joined_at!,
    isNewReader: true,
  };
}

// "the reader at example.com" — a quiet fallback. Used only when the
// user hasn't supplied a displayName, mostly to avoid showing a literal
// `null` anywhere in the UI.
function deriveDefaultName(email: string): string {
  const domain = email.split('@')[1] ?? 'post.org';
  return `the reader at ${domain}`;
}
