/** True on a single post, such as /b/9. False on /b itself and elsewhere. */
export function isArticlePath(pathname: string | null) {
  return /^\/b\/[^/]+\/?$/.test(pathname ?? '');
}
