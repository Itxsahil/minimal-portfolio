import { ogSize, postOgImage } from '@/app/og-util'

export const alt = 'Observability: Monitoring Node.js with Prometheus, Grafana & Loki'
export const size = ogSize
export const contentType = 'image/jpeg'

export default function Image() {
  return postOgImage('observability-nodejs-prometheus-grafana-loki')
}
