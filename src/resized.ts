import { sized as awsSized, thumb as awsThumb } from "./aws"
import { sized as cfSized, thumb as cfThumb } from "./contentful"
import { isQuarterTurn } from "./rotation"

const isContentfulImage = (url: string): boolean => /images\.ctfassets\.net/.test(url)

const isPhotosCDNImage = (url: string): boolean => /lambda-url/.test(url)

export const thumb = (size: number, { url }: { url: string }): string => {
  if (isContentfulImage(url)) return cfThumb(size, { url })
  if (isPhotosCDNImage(url)) return awsThumb(size, { url })
  return url
}

/**
 * Returns the URL of the image resized to fit the given size.
 *
 * For photos rotated by a quarter turn, width and height are swapped,
 * because the image is rotated after it has been loaded.
 */
export const sized = (
  size: { width: number; height: number },
  { url, rotate }: { url: string; rotate?: number },
) => {
  const { width, height } = isQuarterTurn({ rotate })
    ? { width: size.height, height: size.width }
    : size
  if (isContentfulImage(url)) return cfSized({ width, height }, { url })
  if (isPhotosCDNImage(url)) return awsSized({ width, height }, { url })
  return url
}
