import { ogSize, postOgImage } from '@/app/og-util'

export const alt = 'Why We Resist Being Told What to Read'
export const size = ogSize
export const contentType = 'image/jpeg'

export default function Image() {
  return postOgImage('why-we-resist-being-told-what-to-read')
}
