import { ogSize, postOgImage } from '@/app/og-util'

export const alt = 'Understanding WebRTC — Real-Time Communication in the Browser'
export const size = ogSize
export const contentType = 'image/jpeg'

export default function Image() {
  return postOgImage('webrtc-complete-guide')
}
