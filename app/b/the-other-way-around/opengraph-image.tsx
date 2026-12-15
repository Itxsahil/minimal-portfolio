import { ogSize, postOgImage } from '@/app/og-util'

export const alt = 'The Other Way Around'
export const size = ogSize
export const contentType = 'image/jpeg'

export default function Image() {
  return postOgImage('the-other-way-around')
}
