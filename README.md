# sahilkhan.site

My corner of the internet. A slightly washed developer from India writes things down here, ships small experiments, and lets a cat chase your cursor.

Live at **[sahilkhan.site](https://sahilkhan.site)**.

## What's in here

- **Writings** (`/b`): essays on JavaScript, infra, and the occasional detour into how our brains work.
- **Shaders** (`/shaders`): fragment shaders running live in the browser, with the GLSL right under each one.
- **Projects**: things I built because I wished they existed.
- **The small stuff**: the oneko cat on the home page and `/b`, the floating table of contents on posts, and the pink contact button.

## Stack

Next.js 15, MDX, Tailwind v4, Motion, and Resend for the contact form. Hosted on Vercel.

I try to keep it small. No CMS, no database, no state library. Posts are just MDX files in a folder.

## Running it locally

```bash
npm install
npm run dev
```

Then open [localhost:3000](http://localhost:3000).

Everything works out of the box except the contact form. That one needs a [Resend](https://resend.com) key in `.env.local`:

```bash
NEXT_RESEND_API_KEY=your_key_here
```

## Writing a new post

Mostly a note for future me, because I always forget a step.

1. Create `app/b/<slug>/page.mdx`, where the slug is a short readable name like `webrtc-complete-guide`. Copy the top of an existing post: the metadata, the `<PostJsonLd slug="<slug>" />` line, and the date line.
2. Copy `opengraph-image.tsx` from another post into the same folder and change the alt text and slug. Then give the post a drawing and a stamp in `scripts/og-art/art.js` and run `node scripts/og-art/render.js <slug>` (needs Playwright). It writes `public/og/posts/<slug>.jpg`, the pencil-and-manga preview image.
3. Add the post to `app/b/posts.ts`, so it shows up on `/b`. The sitemap, RSS feed and `llms.txt` pick it up from there.
4. Add it to the Writings list in `app/page.mdx`, so it shows up on the home page.

Use `##` and `###` for sections. They become the table of contents automatically.

If you ever rename a post, add its old address to `renamedPosts` in `next.config.ts`, so old links redirect to the new one.

## For search engines and AI

- `lib/site.ts` holds who I am, my profiles and projects. Structured data, `/llms.txt` and `/feed.xml` all read from it.
- Every page carries schema.org data about me; posts also describe themselves as articles.
- `/sitemap.xml`, `/feed.xml` and `/llms.txt` are generated at build time.

## Credits

- Started from Lee Robinson's [next-mdx-blog](https://github.com/leerob/next-mdx-blog) template, then slowly turned into mine.
- The cat is [oneko.js](https://github.com/adryd325/oneko.js) by adryd325.

---

Take whatever code helps you. The writing is mine, though.

If something's broken, the pink button on the site goes straight to me.
