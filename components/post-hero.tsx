import Image from 'next/image';

/**
 * The post's pencil drawing, under its title and date, as wide as the text.
 * Made by scripts/og-art. Decorative: the title already says what the post
 * is about, so screen readers skip it.
 */
export function PostHero({ slug }: { slug: string }) {
  return (
    <Image
      src={`/og/panels/${slug}.jpg`}
      alt=""
      aria-hidden
      width={1292}
      height={1112}
      priority
      sizes="(min-width: 736px) 672px, calc(100vw - 4rem)"
      className="my-8 block h-auto w-full"
    />
  );
}
