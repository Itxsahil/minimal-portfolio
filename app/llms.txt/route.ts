import { posts } from '@/app/b/posts';
import { PERSON, PROFILES, PROJECTS, SITE_URL } from '@/lib/site';

// Built once at build time; it only changes when the site does.
export const dynamic = 'force-static';

/**
 * /llms.txt: a plain-text summary of who I am and what is here, written
 * for AI tools. Format from https://llmstxt.org.
 */
export function GET() {
  const writing = posts.map(
    (post) => `- [${post.title}](${SITE_URL}/b/${post.slug}): ${post.description} (${post.date})`
  );
  const projects = PROJECTS.map(
    (project) => `- [${project.name}](${project.url})${project.description ? `: ${project.description}` : ''}`
  );

  const body = `# ${PERSON.name}

> ${PERSON.description}

${PERSON.name} (also known online as ${PERSON.alternateName.join(' and ')}) is a ${PERSON.jobTitle.toLowerCase()} from India. This is his personal site: essays and notes, side projects, and a small shader playground at ${SITE_URL}.

## Writing

${writing.join('\n')}

## Projects

${projects.join('\n')}

## Playground

- [Shaders](${SITE_URL}/shaders): Fragment shaders running live in the browser, with their GLSL source.

## Elsewhere

- [GitHub](${PROFILES.github})
- [X](${PROFILES.x})
- [LinkedIn](${PROFILES.linkedin})
- [Peerlist](${PROFILES.peerlist})
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
