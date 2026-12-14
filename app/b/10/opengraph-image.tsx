import { ImageResponse } from 'next/og'
import { OgTemplate, ogSize } from '@/app/og-util'

export const alt = 'The More You F**k Around, the More You Find Out'
export const size = ogSize
export const contentType = 'image/png'

export default async function Image() {
  return new ImageResponse(
    <OgTemplate title="The More You F**k Around, the More You Find Out" />,
    size,
  )
}
