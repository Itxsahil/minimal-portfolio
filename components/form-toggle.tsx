"use client"
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { usePathname } from 'next/navigation';
import { isArticlePath } from '@/lib/routes';
import { MailForm, type MailDraft } from './mail';

/**
 * A black pill in the bottom-right corner that grows into the contact form,
 * in the same style as the table of contents on posts.
 */
export const ContactButton = () => {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<MailDraft>({ email: '', message: '' });
  const [viewportInset, setViewportInset] = useState(0);
  // Posts keep the bottom of the screen for the table of contents.
  const onArticle = isArticlePath(usePathname());

  const pillRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(false);

  const close = useCallback(() => {
    restoreFocus.current = true;
    setOpen(false);
  }, []);

  useEffect(() => {
    if (onArticle) setOpen(false);
  }, [onArticle]);

  // The oneko cat draws above everything, form included, so send it away
  // while the panel is open and put back whatever state it was in.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const wasHidden = root.hasAttribute('data-oneko-hidden');
    root.setAttribute('data-oneko-hidden', '');
    return () => {
      if (!wasHidden) root.removeAttribute('data-oneko-hidden');
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      // Focus the panel, not the email field, so phones don't throw the
      // keyboard up in the middle of the animation.
      panelRef.current?.focus({ preventScroll: true });

      const closeOnEscape = (event: KeyboardEvent) => {
        if (event.key === 'Escape') close();
      };
      window.addEventListener('keydown', closeOnEscape);
      return () => window.removeEventListener('keydown', closeOnEscape);
    }
    if (restoreFocus.current) {
      restoreFocus.current = false;
      pillRef.current?.focus({ preventScroll: true });
    }
  }, [open, close]);

  // Lift above the on-screen keyboard on phones.
  useLayoutEffect(() => {
    const updateViewportInset = () => {
      const viewport = window.visualViewport;
      if (!viewport) return;

      const layoutHeight = Math.max(window.innerHeight, document.documentElement.clientHeight);
      setViewportInset(Math.max(0, layoutHeight - viewport.height - viewport.offsetTop));
    };

    updateViewportInset();
    window.visualViewport?.addEventListener('resize', updateViewportInset);
    window.visualViewport?.addEventListener('scroll', updateViewportInset);
    window.addEventListener('resize', updateViewportInset);

    return () => {
      window.visualViewport?.removeEventListener('resize', updateViewportInset);
      window.visualViewport?.removeEventListener('scroll', updateViewportInset);
      window.removeEventListener('resize', updateViewportInset);
    };
  }, []);

  if (onArticle) return null;

  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ type: 'spring', stiffness: 420, damping: 38 }}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            key="contact-backdrop"
            aria-hidden
            className="fixed inset-0 z-[55] bg-white/40 backdrop-blur-sm dark:bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />
        )}
      </AnimatePresence>

      <div
        className={`pointer-events-none fixed inset-x-5 flex justify-end ${open ? 'z-[60]' : 'z-40'}`}
        style={{ bottom: `calc(1.25rem + ${viewportInset}px)` }}
      >
        {open ? (
          <motion.div
            ref={panelRef}
            layoutId="contact"
            id="contact-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-title"
            tabIndex={-1}
            className="pointer-events-auto flex w-full max-w-sm flex-col overflow-hidden bg-neutral-950 text-white shadow-2xl shadow-black/30 ring-1 ring-white/10 outline-none"
            style={{
              borderRadius: 28,
              maxHeight: `calc(100dvh - 2.5rem - ${viewportInset}px)`,
            }}
          >
            <motion.div
              className="min-h-0 overflow-y-auto overscroll-contain"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.05 } }}
            >
              <div
                id="contact-title"
                className="px-6 pb-3 pt-5 text-xs font-medium uppercase tracking-[0.12em] text-zinc-500"
              >
                Get in touch
              </div>
              <MailForm draft={draft} onDraftChange={setDraft} />
            </motion.div>

            <button
              type="button"
              onClick={close}
              aria-label="Close contact form"
              className="flex w-full shrink-0 cursor-pointer items-center gap-2.5 border-t border-white/10 py-3 pl-5 pr-4 text-left outline-none focus-visible:bg-white/5"
            >
              <PillContent />
              <motion.span layout="position" className="ml-auto text-zinc-400">
                <IconClose className="size-5" />
              </motion.span>
            </button>
          </motion.div>
        ) : (
          <motion.button
            ref={pillRef}
            layoutId="contact"
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open contact form"
            aria-haspopup="dialog"
            aria-expanded={false}
            aria-controls="contact-panel"
            className="pointer-events-auto flex cursor-pointer items-center gap-2.5 bg-neutral-950 py-3 pl-4 pr-5 text-white shadow-xl shadow-black/25 ring-1 ring-white/10 outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            style={{ borderRadius: 999 }}
          >
            <PillContent />
          </motion.button>
        )}
      </div>
    </MotionConfig>
  )
}

function PillContent() {
  return (
    <>
      <motion.span layout="position" className="shrink-0">
        <IconMessage className="size-5" />
      </motion.span>
      <motion.span layout="position" className="text-sm font-medium">
        Say hi
      </motion.span>
    </>
  );
}

const IconMessage = (props: React.SVGProps<SVGSVGElement>) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <path d="M3 20l1.3 -3.9c-2.324 -3.437 -1.426 -7.872 2.1 -10.374c3.526 -2.501 8.59 -2.296 11.845 .48c3.255 2.777 3.695 7.266 1.029 10.501c-2.666 3.235 -7.615 4.215 -11.574 2.293l-4.7 1" />
    </svg>
  );
};

const IconClose = (props: React.SVGProps<SVGSVGElement>) => {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden
      {...props}
    >
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
};
