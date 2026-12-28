'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef, type ReactNode } from 'react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function TimelineProgress({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      const line = lineRef.current;
      if (!container || !line) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          line,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            transformOrigin: 'top center',
            scrollTrigger: {
              trigger: container,
              start: 'top 70%',
              end: 'bottom 65%',
              scrub: 0.4,
            },
          }
        );

        const items = container.querySelectorAll('[data-timeline-item]');
        items.forEach((item) => {
          const dot = item.querySelector('[data-timeline-dot]');
          gsap.from(item, {
            y: 28,
            opacity: 0,
            duration: 0.65,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: item,
              start: 'top 82%',
              once: true,
            },
          });

          if (dot) {
            gsap.fromTo(
              dot,
              { scale: 0.6, opacity: 0.4 },
              {
                scale: 1,
                opacity: 1,
                duration: 0.35,
                ease: 'back.out(2)',
                scrollTrigger: {
                  trigger: item,
                  start: 'top 75%',
                  once: true,
                },
              }
            );
          }
        });
      });

      return () => mm.revert();
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className="relative pl-8 md:pl-10">
      {/* Background track */}
      <div
        aria-hidden="true"
        className="absolute top-2 bottom-2 left-[11px] w-px bg-[var(--border)]"
      />
      {/* Animated scroll-scrubbed progress line with subtle glow */}
      <div
        ref={lineRef}
        aria-hidden="true"
        className="absolute top-2 bottom-2 left-[11px] w-[2px] -translate-x-[0.5px] bg-[var(--accent)] shadow-[0_0_12px_var(--accent)]"
      />
      <div className="space-y-8">{children}</div>
    </div>
  );
}
