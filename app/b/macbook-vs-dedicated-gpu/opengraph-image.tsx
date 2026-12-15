import { ogSize, postOgImage } from '@/app/og-util'

export const alt = 'Why a MacBook Sometimes Outperforms a Laptop With a Dedicated GPU'
export const size = ogSize
export const contentType = 'image/jpeg'

export default function Image() {
  return postOgImage('macbook-vs-dedicated-gpu')
}
