import { ogSize, postOgImage } from '@/app/og-util'

export const alt = 'Unlocking Metaprogramming in JavaScript: Proxies and Reflect'
export const size = ogSize
export const contentType = 'image/jpeg'

export default function Image() {
  return postOgImage('javascript-proxies-and-reflect')
}
