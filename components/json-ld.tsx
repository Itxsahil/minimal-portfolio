import { PERSON, PROFILES, SITE_URL } from '@/lib/site';
import { posts, type Post } from '@/app/b/posts';

/**
 * Structured data (schema.org JSON-LD). Invisible to readers; it tells
 * search engines and AI tools plainly who wrote what.
 */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // Escape "<" so no value can close the script tag early.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}

const PERSON_ID = `${SITE_URL}/#person`;
const SITE_ID = `${SITE_URL}/#website`;

const person = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: PERSON.name,
  alternateName: PERSON.alternateName,
  url: SITE_URL,
  image: PERSON.image,
  jobTitle: PERSON.jobTitle,
  description: PERSON.description,
  worksFor: { '@type': 'Organization', ...PERSON.worksFor },
  address: { '@type': 'PostalAddress', addressCountry: PERSON.country },
  knowsAbout: PERSON.knowsAbout,
  sameAs: Object.values(PROFILES)
};

/** Who I am and what this site is. On every page. */
export function SiteJsonLd() {
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@graph': [
          person,
          {
            '@type': 'WebSite',
            '@id': SITE_ID,
            url: SITE_URL,
            name: PERSON.name,
            description: PERSON.description,
            inLanguage: 'en',
            author: { '@id': PERSON_ID },
            publisher: { '@id': PERSON_ID }
          }
        ]
      }}
    />
  );
}

function blogPosting(post: Post) {
  const url = `${SITE_URL}/b/${post.slug}`;
  return {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    url,
    mainEntityOfPage: url,
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    image: `${url}/opengraph-image`,
    inLanguage: 'en',
    author: { '@id': PERSON_ID },
    publisher: { '@id': PERSON_ID },
    isPartOf: { '@id': `${SITE_URL}/b#blog` }
  };
}

/** The writings index: a blog and the posts in it. */
export function BlogJsonLd() {
  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@type': 'Blog',
        '@id': `${SITE_URL}/b#blog`,
        url: `${SITE_URL}/b`,
        name: `${PERSON.name}'s writings`,
        author: { '@id': PERSON_ID },
        blogPost: posts.map(blogPosting)
      }}
    />
  );
}

/** One post. Put <PostJsonLd slug="n" /> in the post's page.mdx. */
export function PostJsonLd({ slug }: { slug: string }) {
  const post = posts.find((p) => p.slug === slug);
  if (!post) return null;
  return <JsonLd data={{ '@context': 'https://schema.org', ...blogPosting(post) }} />;
}
