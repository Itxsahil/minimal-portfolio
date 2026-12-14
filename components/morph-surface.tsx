'use client';

import { motion, useReducedMotion, type Transition } from 'motion/react';
import { type ReactNode, useLayoutEffect, useRef, useState } from 'react';

type Size = { width: number; height: number };

const RADIUS = { collapsed: 22, expanded: 28 };
const GROW: Transition = { type: 'spring', visualDuration: 0.42, bounce: 0.16 };
const SHRINK: Transition = { type: 'spring', visualDuration: 0.3, bounce: 0 };
const INSTANT: Transition = { duration: 0 };

type MorphSurfaceProps = {
  open: boolean;
  /** Pill content, shown while closed. */
  collapsed: ReactNode;
  /** Panel content, shown while open. */
  expanded: ReactNode;
  /** Where the surface sits in its container: it grows away from that edge. */
  align?: 'center' | 'end';
  /** Pill width. Leave it out to fit the content. Never wider than the container. */
  collapsedWidth?: number;
  /** Panel width. Never wider than the container. */
  expandedWidth: number;
  /** Swap without animating, for a close that happens while the page scrolls. */
  instant?: boolean;
  /** Look of the surface: background, ring, shadow. */
  className?: string;
};

/**
 * A pill that grows into a panel, like a dynamic island.
 *
 * The surface animates its real width, height and corner radius. Nothing is
 * scaled, so text never stretches and corners never balloon. Both contents
 * stay mounted at their final size, anchored to the bottom: the surface
 * reveals the panel as it grows and the two cross-fade.
 */
export function MorphSurface({
  open,
  collapsed,
  expanded,
  align = 'center',
  collapsedWidth,
  expandedWidth,
  instant = false,
  className = ''
}: MorphSurfaceProps) {
  const shellRef = useRef<HTMLDivElement>(null);
  const collapsedRef = useRef<HTMLDivElement>(null);
  const expandedRef = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState<number | null>(null);
  const [sizes, setSizes] = useState<{ collapsed: Size; expanded: Size } | null>(null);
  const reduce = useReducedMotion();
  const still = instant || !!reduce;

  useLayoutEffect(() => {
    const container = shellRef.current?.parentElement;
    const pill = collapsedRef.current;
    const panel = expandedRef.current;
    if (!container || !pill || !panel) return;

    const measure = () => {
      setRoom(container.clientWidth);
      setSizes({
        collapsed: { width: pill.offsetWidth, height: pill.offsetHeight },
        expanded: { width: panel.offsetWidth, height: panel.offsetHeight }
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    [container, pill, panel].forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const fit = (width: number) => (room == null ? width : Math.min(width, room));
  const target = sizes ? (open ? sizes.expanded : sizes.collapsed) : null;

  return (
    <motion.div
      ref={shellRef}
      className={`pointer-events-auto relative flex flex-col justify-end overflow-hidden ${
        align === 'end' ? 'items-end' : 'items-center'
      } ${className}`}
      initial={false}
      animate={{
        // Until measured, the pill sizes the surface by itself.
        width: target?.width ?? 'auto',
        height: target?.height ?? 'auto',
        borderRadius: open ? RADIUS.expanded : RADIUS.collapsed
      }}
      transition={still ? INSTANT : open ? GROW : SHRINK}
    >
      <motion.div
        ref={collapsedRef}
        inert={open}
        aria-hidden={open || undefined}
        className={`max-w-full shrink-0 ${collapsedWidth == null ? 'w-max' : ''} ${
          open ? 'pointer-events-none' : ''
        }`}
        style={{ width: collapsedWidth == null ? undefined : fit(collapsedWidth) }}
        initial={false}
        animate={{ opacity: open ? 0 : 1, filter: open ? 'blur(2px)' : 'blur(0px)' }}
        transition={still ? INSTANT : open ? { duration: 0.12 } : { duration: 0.2, delay: 0.06 }}
      >
        {collapsed}
      </motion.div>

      <motion.div
        ref={expandedRef}
        inert={!open}
        aria-hidden={!open || undefined}
        className={`absolute bottom-0 ${
          align === 'end' ? 'right-0' : 'left-1/2 -translate-x-1/2'
        } ${open ? '' : 'pointer-events-none'}`}
        style={{ width: fit(expandedWidth) }}
        initial={false}
        animate={{
          opacity: open ? 1 : 0,
          y: open ? 0 : 6,
          filter: open ? 'blur(0px)' : 'blur(3px)'
        }}
        transition={
          still
            ? INSTANT
            : open
              ? { duration: 0.24, delay: 0.06, ease: [0.2, 0.8, 0.2, 1] }
              : { duration: 0.12 }
        }
      >
        {expanded}
      </motion.div>
    </motion.div>
  );
}
