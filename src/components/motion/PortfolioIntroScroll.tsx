'use client';

import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const TARGET_WORD = 'PORTOFOLIO';
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function PortfolioIntroScroll({
  scrollLabel,
  children,
}: {
  scrollLabel: string;
  children: ReactNode;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const heroWrapRef = useRef<HTMLDivElement>(null);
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
      const stage = stageRef.current;
      const intro = introRef.current;
      const heroWrap = heroWrapRef.current;
      if (!stage || !intro || !heroWrap) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.set(heroWrap, {
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          opacity: 0,
          y: 48,
          scale: 0.96,
          pointerEvents: 'none',
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: 'top 64px',
            end: '+=130%',
            pin: true,
            scrub: 0.65,
            invalidateOnRefresh: true,
          },
        });

        // Keyframe 1: PORTOFOLIO scales & fades out
        tl.to(intro, {
          scale: 1.12,
          y: -40,
          opacity: 0,
          pointerEvents: 'none',
          duration: 0.45,
          ease: 'power2.in',
        })
          // Keyframe 2: HeroSection rises into the exact same viewport
          .to(
            heroWrap,
            {
              opacity: 1,
              y: 0,
              scale: 1,
              pointerEvents: 'auto',
              duration: 0.55,
              ease: 'power2.out',
            },
            0.25
          );
      });

      return () => mm.revert();
    },
    { scope: stageRef }
  );

  return (
    <div ref={stageRef} className="relative overflow-hidden">
      {/* Keyframe 1: PORTOFOLIO Intro */}
      <section
        ref={introRef}
        aria-label="Portfolio Introduction"
        className="relative flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center px-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_45%,var(--accent-soft),transparent_60%)]"
        />

        <div className="text-center">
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

        <div className="mt-12 inline-flex items-center gap-2 text-xs font-medium tracking-widest text-[var(--muted)] uppercase">
          <span>{scrollLabel}</span>
          <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[var(--accent)]" />
        </div>
      </section>

      {/* Keyframe 2: HeroSection (Server Component passed as children) */}
      <div ref={heroWrapRef} className="w-full">
        <div className="w-full">{children}</div>
      </div>
    </div>
  );
}
