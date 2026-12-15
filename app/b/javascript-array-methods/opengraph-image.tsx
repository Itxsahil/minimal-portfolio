import { ogSize, postOgImage } from '@/app/og-util'

export const alt = 'JavaScript Array Methods: Implementing Core Methods'
export const size = ogSize
export const contentType = 'image/jpeg'

export default function Image() {
  return postOgImage('javascript-array-methods')
}
