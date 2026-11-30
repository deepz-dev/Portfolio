import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowDown, ArrowUpRight, Clock, Download, Mail, MapPin } from 'lucide-react';
import { AsciiBanner } from '@/components/ui/AsciiBanner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { RefreshButton } from '@/components/ui/RefreshButton';
import { heroContent } from '@/data/hero';
import { socials } from '@/data/socials';
import { useSound } from '@/hooks/useSound';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';
import type { Social } from '@/types';

export interface HeroProps {
  className?: string;
}

function renderSocialIcon(icon?: Social['icon']) {
  switch (icon) {
    case 'github':
      return (
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
          <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case 'mail':
      return <Mail size={17} aria-hidden="true" />;
    default:
      return <ArrowUpRight size={17} aria-hidden="true" />;
  }
}

const PFP_FEATHER_MASK: CSSProperties = {
  maskImage: 'radial-gradient(ellipse 68% 72% at 50% 42%, #000 50%, transparent 96%)',
  WebkitMaskImage: 'radial-gradient(ellipse 68% 72% at 50% 42%, #000 50%, transparent 96%)',
};

const GRID_FADE_MASK: CSSProperties = {
  maskImage: 'radial-gradient(ellipse 85% 75% at 50% 40%, #000 30%, transparent 100%)',
  WebkitMaskImage: 'radial-gradient(ellipse 85% 75% at 50% 40%, #000 30%, transparent 100%)',
};

function formatKolkataTime(): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(new Date());
  } catch {
    return '';
  }
}

export function Hero({ className }: HeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { theme } = useTheme();
  const { playTick, playPop } = useSound();
  const [replayKey, setReplayKey] = useState<number>(0);
  const [showScrollHint, setShowScrollHint] = useState<boolean>(true);
  const [disableMotion, setDisableMotion] = useState<boolean>(false);
  const [localTime, setLocalTime] = useState<string>(formatKolkataTime);

  // Live IST clock tick
  useEffect(() => {
    const id = window.setInterval(() => {
      setLocalTime(formatKolkataTime());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Detect touch devices and prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const coarseQuery = window.matchMedia('(pointer: coarse)');
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const update = () => {
      setDisableMotion(coarseQuery.matches || reducedQuery.matches);
    };

    update();
    coarseQuery.addEventListener('change', update);
    reducedQuery.addEventListener('change', update);
    return () => {
      coarseQuery.removeEventListener('change', update);
      reducedQuery.removeEventListener('change', update);
    };
  }, []);

  // Preload both dark and light profile photos
  useEffect(() => {
    const darkImg = new Image();
    darkImg.src = heroContent.darkPhotoSrc;
    const lightImg = new Image();
    lightImg.src = heroContent.lightPhotoSrc;
  }, []);

  // Mouse parallax values
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 110, damping: 24, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 110, damping: 24, mass: 0.6 });

  const glowX = useTransform(smoothX, [-1, 1], [-18, 18]);
  const glowYMouse = useTransform(smoothY, [-1, 1], [-18, 18]);
  const photoX = useTransform(smoothX, [-1, 1], [-7, 7]);
  const photoYMouse = useTransform(smoothY, [-1, 1], [-7, 7]);
  const textX = useTransform(smoothX, [-1, 1], [-4, 4]);
  const textYMouse = useTransform(smoothY, [-1, 1], [-4, 4]);

  // Scroll parallax values
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setShowScrollHint(latest < 80);
  });

  const glowYScroll = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const photoYScroll = useTransform(scrollYProgress, [0, 1], [0, 28]);
  const textYScroll = useTransform(scrollYProgress, [0, 1], [0, 38]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  const glowY = useTransform([glowYMouse, glowYScroll], ([ym, ys]: number[]) => ym + ys);
  const photoY = useTransform([photoYMouse, photoYScroll], ([ym, ys]: number[]) => ym + ys);
  const textY = useTransform([textYMouse, textYScroll], ([ym, ys]: number[]) => ym + ys);

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    if (disableMotion || !sectionRef.current) {
      return;
    }
    const rect = sectionRef.current.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    mouseX.set(Math.max(-1, Math.min(1, nx)));
    mouseY.set(Math.max(-1, Math.min(1, ny)));
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleReplay = () => {
    setReplayKey((prev) => prev + 1);
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        'relative flex min-h-screen w-full flex-col justify-center overflow-hidden bg-bg pb-12 pt-5 sm:pb-14 sm:pt-7',
        className
      )}
    >
      {/* Subtle #44ccee dot-grid atmospheric backdrop */}
      <div
        aria-hidden="true"
        style={GRID_FADE_MASK}
        className="bg-cyan-grid pointer-events-none absolute inset-0 opacity-90"
      />

      {/* Top atmospheric #44ccee radial aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80"
        style={{
          background:
            'radial-gradient(ellipse 75% 60% at 50% 0%, var(--glow), transparent 72%)',
        }}
      />

      {/* Parallax #44ccee ambient orb */}
      <motion.div
        aria-hidden="true"
        style={disableMotion ? undefined : { x: glowX, y: glowY }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <div
          className="h-[460px] w-[460px] rounded-full blur-[130px] sm:h-[640px] sm:w-[640px]"
          style={{ background: 'var(--glow)' }}
        />
      </motion.div>

      <Container className="relative z-10">
        <motion.div
          key={replayKey}
          style={disableMotion ? undefined : { opacity: contentOpacity }}
          className="relative w-full rounded-3xl border border-border bg-surface/80 p-4 shadow-[0_0_64px_-20px_var(--glow)] backdrop-blur-md sm:p-6"
        >
          {/* Top bar: Eyebrow + Replay intro */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 pr-20 xl:pr-24">
            <motion.div
              initial={disableMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            >
              <Badge>
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                </span>
                {heroContent.eyebrow}
              </Badge>
            </motion.div>

            <RefreshButton onRefresh={handleReplay} label="Replay intro" />
          </div>

          {/* Theme-Reactive ASCII Banner + Blended Theme-Aware Portrait */}
          <motion.div
            initial={disableMotion ? false : { opacity: 0, y: 16, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            style={disableMotion ? undefined : { x: photoX, y: photoY }}
            className="relative mb-3"
          >
            {/* Theme-Reactive ASCII Banner */}
            <div className="relative h-52 w-full overflow-hidden rounded-2xl border border-border-strong shadow-[0_0_40px_-14px_var(--glow)] sm:h-64 lg:h-72">
              <AsciiBanner refImageSrc={heroContent.bannerSrc} alt={heroContent.bannerAlt} />
              {/* Soft gradient bridge dissolving banner into hero card surface */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-surface via-surface/25 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-surface/75 via-transparent to-transparent"
              />
            </div>

            {/* Blended Theme-Aware Portrait */}
            <div className="relative z-10 -mt-20 ml-3 inline-block sm:-mt-24 sm:ml-6">
              <div
                aria-hidden="true"
                className="absolute -inset-2 rounded-full blur-xl"
                style={{ background: 'var(--glow)' }}
              />

              <div
                style={PFP_FEATHER_MASK}
                className="relative h-28 w-28 overflow-hidden sm:h-36 sm:w-36"
              >
                <div
                  aria-hidden="true"
                  className={cn(
                    'absolute inset-0 bg-white/95',
                    theme === 'light' ? 'opacity-100' : 'opacity-0'
                  )}
                />

                <img
                  src={heroContent.darkPhotoSrc}
                  alt={heroContent.photoAlt}
                  width={144}
                  height={144}
                  className={cn(
                    'absolute inset-0 h-full w-full scale-105 object-cover object-[50%_14%] mix-blend-lighten',
                    theme === 'dark' ? 'opacity-100' : 'opacity-0'
                  )}
                />

                <img
                  src={heroContent.lightPhotoSrc}
                  alt={heroContent.photoAlt}
                  width={144}
                  height={144}
                  className={cn(
                    'absolute inset-0 h-full w-full scale-105 object-cover object-[50%_14%] mix-blend-multiply',
                    theme === 'light' ? 'opacity-100' : 'opacity-0'
                  )}
                />
              </div>
            </div>
          </motion.div>

          {/* Text, Telemetry & CTAs */}
          <motion.div
            style={disableMotion ? undefined : { x: textX, y: textY }}
            className="space-y-3 sm:px-2"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <motion.h1
                  initial={disableMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                  className="font-display text-4xl font-bold tracking-tight text-text sm:text-5xl md:text-6xl"
                >
                  {heroContent.name}
                  <span className="text-accent" aria-hidden="true">
                    .
                  </span>
                </motion.h1>

                <motion.p
                  initial={disableMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.19, ease: [0.22, 1, 0.36, 1] }}
                  className="text-lg font-medium text-accent-ink sm:text-xl"
                >
                  {heroContent.role}
                </motion.p>
              </div>

              <motion.div
                initial={disableMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wider text-text-muted"
              >
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={13} aria-hidden="true" className="text-accent-ink" />
                  {heroContent.microcopy}
                </span>
                {localTime ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-accent-soft px-2.5 py-0.5 text-accent-ink">
                    <Clock size={12} aria-hidden="true" />
                    {localTime} IST
                  </span>
                ) : null}
              </motion.div>
            </div>

            <motion.p
              initial={disableMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-3xl text-sm leading-relaxed text-text-muted sm:text-base"
            >
              {heroContent.tagline}
            </motion.p>

            {/* Focus chips */}
            <motion.div
              initial={disableMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.29, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-2 pt-0.5"
            >
              {heroContent.highlights.map((item) => (
                <span
                  key={item}
                  className="rounded-md border border-border bg-surface-elevated px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-accent-ink"
                >
                  {item}
                </span>
              ))}
            </motion.div>

            {/* CTAs & Socials */}
            <motion.div
              initial={disableMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.33, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-3 border-t border-border pt-4"
            >
              <Button
                href={heroContent.primaryCta.href}
                variant="primary"
                size="md"
                onMouseEnter={playTick}
                onClick={playPop}
              >
                {heroContent.primaryCta.label}
                <ArrowUpRight size={15} aria-hidden="true" />
              </Button>

              <Button
                href={heroContent.secondaryCta.href}
                download={heroContent.secondaryCta.download}
                variant="secondary"
                size="md"
                onMouseEnter={playTick}
                onClick={playPop}
              >
                <Download size={15} aria-hidden="true" />
                {heroContent.secondaryCta.label}
              </Button>

              <a
                href={heroContent.tertiaryCta.href}
                onMouseEnter={playTick}
                onClick={playPop}
                className="inline-flex items-center gap-1 px-2 py-1.5 text-sm font-medium text-accent-ink underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
              >
                {heroContent.tertiaryCta.label}
              </a>

              <div className="ml-auto flex items-center gap-2">
                {socials.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target={social.url.startsWith('http') ? '_blank' : undefined}
                    rel={social.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                    aria-label={social.name}
                    onMouseEnter={playTick}
                    onClick={playPop}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-accent-soft text-accent-ink transition-all hover:border-border-strong hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                  >
                    {renderSocialIcon(social.icon)}
                  </a>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </Container>

      {/* Scroll Indicator */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ opacity: showScrollHint ? 1 : 0, y: showScrollHint ? 0 : 8 }}
        transition={{ duration: 0.25 }}
        className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={disableMotion ? undefined : { y: [0, 5, 0] }}
          transition={
            disableMotion ? undefined : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }
          }
          className="flex flex-col items-center gap-0.5 font-mono text-[10px] uppercase tracking-widest text-accent-ink"
        >
          <span>Scroll</span>
          <ArrowDown size={13} />
        </motion.div>
      </motion.div>
    </section>
  );
}
