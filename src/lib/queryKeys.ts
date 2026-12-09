/**
 * The names the data cache stores things under, in one place,
 * so a page that changes data can refresh exactly the right parts.
 */
export const queryKeys = {
  currentUser: ['auth', 'user'] as const,
  profile: (id: number) => ['profiles', id] as const,
}
