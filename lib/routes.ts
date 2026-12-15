/** True on a single post, such as /b/in-love-with-the-leash. False on /b itself and elsewhere. */
export function isArticlePath(pathname: string | null) {
  return /^\/b\/[^/]+\/?$/.test(pathname ?? '');
}
