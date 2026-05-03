import { db } from '@mindstudio-ai/agent';
import { Users } from '../../src/tables/users';

// Scenarios can't create rows in the auth-managed `users` table directly
// (`email` is platform-managed, read-only from code). The dev sandbox
// pre-creates a test user the first time `userId: "testUser"` is used or
// when `runMethod`/`runScenario` runs with auth.
//
// This helper finds that user (or any other existing user) so the
// scenario can seed user_books pointing to a real user_id. If somehow no
// users exist yet, we log a hint and bail out — the scenario falls back
// to seeding cached_books only.
export async function findSeedUser(): Promise<{ userId: string; joined_at: number } | null> {
  const users = await Users.toArray();
  if (users.length === 0) {
    console.warn(
      'No users in the dev database yet — sign in once at /enter and re-run this scenario to seed your library.',
    );
    return null;
  }

  // Prefer the dev-bypass test user when available, otherwise grab the
  // first one. Either way the dev sandbox is impersonating a single user.
  const test = users.find(u => u.email === 'remy@mindstudio.ai') ?? users[0];

  // Make sure the user has been "onboarded" so the masthead's joined-at
  // sequence number renders sensibly.
  if (test.joined_at === null) {
    const updated = await Users.update(test.id, {
      joined_at: db.ago(db.days(14)),
      roles: test.roles?.length ? test.roles : ['reader'],
      displayName: test.displayName ?? 'the reader',
    });
    return { userId: updated.id, joined_at: updated.joined_at! };
  }

  return { userId: test.id, joined_at: test.joined_at };
}
