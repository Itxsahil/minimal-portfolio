import type { MetadataRoute } from 'next';
import { posts } from './b/posts';
import { SITE_URL } from '@/lib/site';

/**
 * Pages for crawlers, with real dates: a post's date is when it was
 * published, and the home page and writings index change when a post is
 * added. Posts come from posts.ts, so a draft folder that is not listed
 * there stays out.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const latest = posts[0]?.date;

  return [
    { url: SITE_URL, lastModified: latest },
    { url: `${SITE_URL}/b`, lastModified: latest },
    { url: `${SITE_URL}/shaders` },
    ...posts.map((post) => ({
      url: `${SITE_URL}/b/${post.slug}`,
      lastModified: post.date,
    })),
  ];
}
