'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const TARGET_WORD = 'PORTOFOLIO';
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function PortfolioIntroScroll({ scrollLabel }: { scrollLabel: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const [chars, setChars] = useState<string[]>(() => TARGET_WORD.split(''));

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const targets = TARGET_WORD.split('').map((ch) => ALPHABET.indexOf(ch));
    const current = TARGET_WORD.split('').map(() => 0);
    let frame = 0;

    const timer = window.setInterval(() => {
      frame += 1;
      let allDone = true;

      for (let i = 0; i < targets.length; i++) {
        // Stagger each character start slightly by index
        if (frame < i * 2) {
          allDone = false;
          continue;
        }
        if (current[i] < targets[i]) {
          current[i] += 1;
          allDone = false;
        }
      }

      setChars(current.map((idx) => ALPHABET[idx]));

      if (allDone) {
        window.clearInterval(timer);
      }
    }, 32);

    return () => window.clearInterval(timer);
  }, []);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const word = wordRef.current;
      const cue = cueRef.current;
      if (!section || !word) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=85%',
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });

        tl.to(word, {
          scale: 1.18,
          y: -40,
          opacity: 0,
          ease: 'power2.in',
        });

        if (cue) {
          tl.to(
            cue,
            {
              opacity: 0,
              y: -16,
              ease: 'power1.out',
            },
            0
          );
        }
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Portfolio Introduction"
      className="relative flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center overflow-hidden px-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_45%,var(--accent-soft),transparent_60%)]"
      />

      <div ref={wordRef} className="text-center">
        <div className="glass-surface mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-4 py-1.5 font-mono text-[11px] tracking-[0.28em] text-[var(--muted)] uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] shadow-[0_0_8px_var(--accent)]" />
          <span>Muhammad Fauzi</span>
        </div>
        <div
          aria-label={TARGET_WORD}
          className="flex flex-wrap items-center justify-center gap-1.5 font-mono text-3xl font-bold tracking-[0.12em] text-[var(--text)] sm:gap-2.5 sm:text-6xl md:text-7xl lg:text-8xl"
        >
          {chars.map((char, index) => (
            <span
              key={index}
              className="glass-surface inline-flex h-[1.35em] min-w-[1.05em] items-center justify-center rounded-xl border border-[var(--border)] text-center transition-colors duration-150"
            >
              {char}
            </span>
          ))}
        </div>
      </div>

      <div
        ref={cueRef}
        className="mt-12 inline-flex items-center gap-2 text-xs font-medium tracking-widest text-[var(--muted)] uppercase"
      >
        <span>{scrollLabel}</span>
        <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[var(--accent)]" />
      </div>
    </section>
  );
}
