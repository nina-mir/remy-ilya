// Resolve a free-form input string into a Project Gutenberg book ID.
// Returns null if the input doesn't look like a URL or a raw ID.
//
// Accepts:
//   "61172"
//   "https://www.gutenberg.org/ebooks/61172"
//   "https://gutenberg.org/files/61172/61172-0.txt"
//   "https://www.gutenberg.org/cache/epub/61172/pg61172.txt"
//   "https://gutenberg.pglaf.org/6/1/1/7/61172/61172-0.txt"
//   "gutenberg.org/ebooks/61172"
//
// Rejects:
//   "pride and prejudice"
//   "https://example.com/61172" (not a Gutenberg domain)

const GUTENBERG_HOSTS = ['gutenberg.org', 'pglaf.org', 'pglaf.com'];

export function resolveGutenbergId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Pure positive integer up to 7 digits
  if (/^\d{1,7}$/.test(trimmed)) {
    return trimmed;
  }

  // URL — must contain a Gutenberg-family host
  const lower = trimmed.toLowerCase();
  const isGutenbergHost = GUTENBERG_HOSTS.some(h => lower.includes(h));
  if (!isGutenbergHost) return null;

  // Extract the largest standalone numeric segment from the path.
  // Many path layouts:
  //   /ebooks/61172
  //   /files/61172/61172-0.txt
  //   /cache/epub/61172/pg61172.txt
  //   /6/1/1/7/61172/61172-0.txt   (pglaf mirror, deeply nested)
  //
  // The book ID is always the longest contiguous digit run in the path
  // (>= 2 digits to avoid catching the single-digit mirror folders).
  const matches = trimmed.match(/\d{2,7}/g);
  if (!matches || matches.length === 0) return null;

  // Pick the most common ID-shaped match (the path segments tend to repeat
  // the ID in the filename), falling back to the longest.
  const counts = new Map<string, number>();
  for (const m of matches) counts.set(m, (counts.get(m) ?? 0) + 1);

  let best = matches[0];
  let bestScore = -Infinity;
  for (const [id, count] of counts) {
    // Score: count * 10 + length. Repeats win heavily; ties broken by length.
    const score = count * 10 + id.length;
    if (score > bestScore) {
      best = id;
      bestScore = score;
    }
  }

  return best;
}

export function classifyImportInput(
  input: string,
): { kind: 'id'; id: string } | { kind: 'url'; id: string } | { kind: 'query'; query: string } {
  const trimmed = input.trim();
  if (!trimmed) return { kind: 'query', query: '' };

  if (/^\d{1,7}$/.test(trimmed)) {
    return { kind: 'id', id: trimmed };
  }

  const lower = trimmed.toLowerCase();
  if (GUTENBERG_HOSTS.some(h => lower.includes(h))) {
    const id = resolveGutenbergId(trimmed);
    if (id) return { kind: 'url', id };
  }

  return { kind: 'query', query: trimmed };
}
