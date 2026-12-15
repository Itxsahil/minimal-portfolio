import type { NextConfig } from 'next';
import createMDX from '@next/mdx';

const socialRedirects = [
  { source: '/x', destination: 'https://x.com/sahilkhan_dev' },
  { source: '/pl', destination: 'https://peerlist.io/itxsahil' },
  { source: '/github', destination: 'https://github.com/itxsahil' },
  {
    source: '/ln',
    destination: 'https://www.linkedin.com/in/sahil-khan-545b5b227/'
  }
].map((r) => ({ ...r, permanent: false }));

// Posts used to live at numbered URLs. Each old address, and everything
// under it such as its preview image, moves permanently (308) to the new
// slug, so old links and search results keep working.
const renamedPosts: Record<string, string> = {
  '1': 'trying-to-find-my-words-again',
  '2': 'observability-nodejs-prometheus-grafana-loki',
  '3': 'javascript-array-methods',
  '4': 'javascript-proxies-and-reflect',
  '5': 'webrtc-complete-guide',
  '6': 'beauty-of-small-code',
  '7': 'macbook-vs-dedicated-gpu',
  '8': 'why-we-resist-being-told-what-to-read',
  '9': 'in-love-with-the-leash',
  '10': 'the-other-way-around'
};

const postRedirects = Object.entries(renamedPosts).flatMap(([oldSlug, newSlug]) => [
  { source: `/b/${oldSlug}`, destination: `/b/${newSlug}`, permanent: true },
  { source: `/b/${oldSlug}/:path*`, destination: `/b/${newSlug}/:path*`, permanent: true }
]);

const nextConfig: NextConfig = {
  pageExtensions: ['mdx', 'ts', 'tsx'],
  async redirects() {
    return [...socialRedirects, ...postRedirects];
  },
  // Note: Using the Rust compiler means we cannot use
  // rehype or remark plugins. If you need them, remove
  // the `experimental.mdxRs` flag.
  experimental: {
    mdxRs: true
  }
};

const withMDX = createMDX({});

export default withMDX(nextConfig);
