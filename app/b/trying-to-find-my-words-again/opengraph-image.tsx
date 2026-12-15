import { ogSize, postOgImage } from '@/app/og-util'

export const alt = 'Trying to Find My Words Again'
export const size = ogSize
export const contentType = 'image/jpeg'

export default function Image() {
  return postOgImage('trying-to-find-my-words-again')
}
