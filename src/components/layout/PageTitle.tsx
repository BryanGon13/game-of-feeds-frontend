/**
 * Sets the browser tab title, e.g. "Jon Snow · Game of Feeds".
 * React 19 moves a <title> rendered anywhere into the page's <head>.
 */
export function PageTitle({ title }: { title?: string }) {
  return <title>{title ? `${title} · Game of Feeds` : 'Game of Feeds'}</title>
}
