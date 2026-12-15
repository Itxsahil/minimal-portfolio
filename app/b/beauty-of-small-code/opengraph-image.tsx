import { ogSize, postOgImage } from '@/app/og-util'

export const alt = 'The Beauty of Small Code: Why Overengineering Is an Addiction'
export const size = ogSize
export const contentType = 'image/jpeg'

export default function Image() {
  return postOgImage('beauty-of-small-code')
}
