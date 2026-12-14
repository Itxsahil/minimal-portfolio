'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { isArticlePath } from '@/lib/routes';

type Heading = { id: string; text: string; depth: number };

/** Some posts carry a hand-written contents list under this heading. */
const HANDWRITTEN_TOC = /^table of contents$/i;

/** Where in the viewport a heading counts as "being read". */
const READING_LINE = 0.25;

function readHeadings(): Heading[] {
  return Array.from(
    document.querySelectorAll<HTMLElement>('main h2[id], main h3[id]')
  )
    .map((el) => ({
      id: el.id,
      text: el.textContent?.trim() ?? '',
      depth: Number(el.tagName[1])
    }))
    .filter((h) => h.text && !HANDWRITTEN_TOC.test(h.text));
}

export function TableOfContents() {
  const pathname = usePathname();
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);
  const [atFooter, setAtFooter] = useState(false);
  // Whether the panel and pill morph into each other. Picking a section
  // turns it off for that close: the page is scrolling at the same time,
  // and every section change would restart the morph, dragging it out.
  const [morph, setMorph] = useState(true);

  const pillRef = useRef<HTMLButtonElement>(null);
  const activeItemRef = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);

  // The layout outlives client navigation between posts, so read the
  // headings again whenever the route changes.
  useEffect(() => {
    setOpen(false);
    setHeadings(isArticlePath(pathname) ? readHeadings() : []);
  }, [pathname]);

  // Track the section being read and how far through the page we are.
  useEffect(() => {
    if (!headings.length) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const line = window.innerHeight * READING_LINE;
      let current = 0;
      headings.forEach((h, i) => {
        const el = document.getElementById(h.id);
        if (el && el.getBoundingClientRect().top <= line) current = i;
      });
      setActive(current);

      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [headings]);

  // Step aside at the end of the page so the footer links stay reachable.
  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!headings.length || !footer) return;
    const observer = new IntersectionObserver(
      ([entry]) => setAtFooter(entry.isIntersecting),
      { rootMargin: '0px 0px 120px 0px' }
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, [headings]);

  const close = useCallback((returnFocus: boolean) => {
    restoreFocus.current = returnFocus;
    setOpen(false);
  }, []);

  useEffect(() => {
    if (open) {
      const item = activeItemRef.current;
      item?.focus({ preventScroll: true });
      item?.scrollIntoView({ block: 'nearest' });

      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') close(true);
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }
    if (restoreFocus.current) {
      restoreFocus.current = false;
      pillRef.current?.focus({ preventScroll: true });
    }
  }, [open, close]);

  const goTo = (heading: Heading) => {
    const el = document.getElementById(heading.id);
    if (!el) return;
    setMorph(false);
    close(false);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY - 32,
      behavior: reduce ? 'auto' : 'smooth'
    });
    window.history.replaceState(window.history.state, '', `#${heading.id}`);
  };

  if (!headings.length) return null;

  const current = headings[active] ?? headings[0];
  const topDepth = Math.min(...headings.map((h) => h.depth));
  const hidden = atFooter && !open;

  // Portalled to <body> so the page's own layout rules (such as the
  // spacing between children of <main>) cannot reach these fixed layers.
  return createPortal(
    <MotionConfig
      reducedMotion="user"
      transition={{ type: 'spring', stiffness: 420, damping: 38 }}
    >
      {/* custom reaches the backdrop as it leaves, after it stopped rendering. */}
      <AnimatePresence custom={morph}>
        {open && (
          <motion.div
            key="toc-backdrop"
            aria-hidden
            className="fixed inset-0 z-[55] bg-white/40 backdrop-blur-sm dark:bg-black/40"
            variants={backdrop}
            custom={morph}
            initial="hidden"
            animate="shown"
            exit="hidden"
            onClick={() => close(true)}
          />
        )}
      </AnimatePresence>

      <motion.div
        className={`pointer-events-none fixed inset-x-0 bottom-5 flex justify-center ${
          open ? 'z-[60] px-5' : 'z-40 px-5'
        }`}
        animate={{ y: hidden ? 96 : 0, opacity: hidden ? 0 : 1 }}
      >
        {open ? (
          <motion.nav
            layoutId="toc"
            id="toc-panel"
            aria-label="Table of contents"
            className="pointer-events-auto w-full max-w-md overflow-hidden bg-neutral-950 text-white shadow-2xl shadow-black/30 ring-1 ring-white/10"
            style={{ borderRadius: 28 }}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.05 } }}
            >
              <div className="px-6 pb-2 pt-5 text-xs font-medium uppercase tracking-[0.12em] text-zinc-500">
                Table of contents
              </div>

              <div className="max-h-[55vh] overflow-y-auto overscroll-contain px-3 pb-3">
                {headings.map((h, i) => {
                  const isActive = i === active;
                  const nested = h.depth > topDepth;
                  return (
                    <button
                      key={h.id}
                      ref={isActive ? activeItemRef : undefined}
                      type="button"
                      onClick={() => goTo(h)}
                      aria-current={isActive ? 'location' : undefined}
                      className={`flex w-full cursor-pointer items-center gap-3 rounded-xl py-2.5 pr-4 text-left text-[15px] leading-snug outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white/40 ${
                        isActive
                          ? 'bg-white/10 text-white'
                          : nested
                            ? 'text-zinc-500 hover:text-zinc-200'
                            : 'text-zinc-300 hover:text-white'
                      }`}
                      style={{ paddingLeft: 16 + (h.depth - topDepth) * 20 }}
                    >
                      <span className="min-w-0 flex-1">{h.text}</span>
                      {isActive && (
                        <span className="size-1.5 shrink-0 rounded-full bg-white" />
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>

            <button
              type="button"
              onClick={() => close(true)}
              aria-label="Close table of contents"
              className="flex w-full cursor-pointer items-center gap-3 border-t border-white/10 py-3 pl-5 pr-3 text-left outline-none focus-visible:bg-white/5"
            >
              <CurrentSection heading={current} progress={progress} />
            </button>
          </motion.nav>
        ) : (
          <motion.button
            ref={pillRef}
            layoutId={morph ? 'toc' : undefined}
            type="button"
            onClick={() => {
              setMorph(true);
              setOpen(true);
            }}
            aria-expanded={false}
            aria-controls="toc-panel"
            aria-label={`Table of contents. Reading: ${current.text}`}
            className="pointer-events-auto flex w-full max-w-xs cursor-pointer items-center gap-3 bg-neutral-950 py-2 pl-5 pr-2 text-left text-white shadow-xl shadow-black/25 ring-1 ring-white/10 outline-none focus-visible:ring-2 focus-visible:ring-white/50 sm:max-w-sm"
            style={{ borderRadius: 999 }}
          >
            <CurrentSection heading={current} progress={progress} />
          </motion.button>
        )}
      </motion.div>
    </MotionConfig>,
    document.body
  );
}

const backdrop = {
  shown: { opacity: 1 },
  hidden: (morph: boolean) => ({
    opacity: 0,
    transition: morph ? undefined : { duration: 0.12 }
  })
};

function CurrentSection({
  heading,
  progress
}: {
  heading: Heading;
  progress: number;
}) {
  return (
    <>
      <motion.span
        layout="position"
        className="size-1.5 shrink-0 rounded-full bg-white"
      />
      <motion.span
        layout="position"
        key={heading.id}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-w-0 flex-1 truncate text-sm font-medium"
      >
        {heading.text}
      </motion.span>
      <motion.span layout="position" className="shrink-0">
        <ProgressRing value={progress} />
      </motion.span>
    </>
  );
}

function ProgressRing({ value }: { value: number }) {
  const r = 9;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 24 24" className="size-7 -rotate-90" aria-hidden>
      <circle
        cx="12"
        cy="12"
        r={r}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.2}
        strokeWidth="2.5"
      />
      <circle
        cx="12"
        cy="12"
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value)}
      />
    </svg>
  );
}
