/**
 * Asks Cloudinary for a version of the image sized for where we show it:
 * the best format the browser supports (WebP/AVIF), automatic quality, and
 * no wider than `width` (doubled for sharp screens). Other URLs pass through.
 *
 * .../image/upload/v123/abc.jpg → .../image/upload/f_auto,q_auto,c_limit,w_1200/v123/abc.jpg
 */
export function optimizeImage(url: string, width: number): string {
  const marker = '/image/upload/'
  const at = url.indexOf(marker)
  if (!url.includes('res.cloudinary.com') || at === -1) return url
  const rest = url.slice(at + marker.length)
  if (/^[a-z]{1,3}_[^/]+\//.test(rest)) return url // already has a transformation
  return `${url.slice(0, at + marker.length)}f_auto,q_auto,c_limit,w_${width * 2}/${rest}`
}
