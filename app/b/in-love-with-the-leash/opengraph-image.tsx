import { ogSize, postOgImage } from '@/app/og-util'

export const alt = 'In Love With the Leash'
export const size = ogSize
export const contentType = 'image/jpeg'

export default function Image() {
  return postOgImage('in-love-with-the-leash')
}
