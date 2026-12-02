import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { BusinessCard } from '@/components/ui/BusinessCard';
import { Container } from '@/components/ui/Container';
import { useRef, useSyncExternalStore } from 'react';
import Lightfall from '@/components/ui/Lightfall';
import { lightfallPresets } from '@/lib/lightfall-presets';
import { useTheme } from '@/hooks/useTheme';
import { heroContent as hero } from '@/data/hero';
import { useSound } from '@/hooks/useSound';
import { cn } from '@/lib/utils';

export interface HeroProps { className?: string }
const compact = window.matchMedia('(width < 768px), (pointer: coarse)');
const isCompact = () => compact.matches;
function subscribeCompact(update: () => void) {
  compact.addEventListener('change', update);
  return () => compact.removeEventListener('change', update);
}

function Letters() {
  return <>{Array.from(hero.name, (letter, index) =>
    <span key={index} className="letter-mask"><span style={{ animationDelay: (50 + 38 * index) + 'ms' }}>{letter}</span></span>
  )}</>;
}

export function Hero({ className }: HeroProps) {
  const stage = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start start', 'end start'] });
  const drift = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const { theme } = useTheme();
  const economy = useSyncExternalStore(subscribeCompact, isCompact);
  const { playTick, playPop } = useSound();

  return <section ref={stage} className={cn('hero-stage', className)} aria-labelledby="hero-title">
    <div className="lightfall-layer" aria-hidden="true">
      <Lightfall {...lightfallPresets[theme]} {...(economy && { dpr: 1, streakCount: 3, bloom: 0, holdToWarp: false })} />
    </div>
    <Container className="hero-interior">
      <motion.div className="hero-portrait" style={{ y: reduced ? 0 : drift }}>
        <img src={hero.photoSrc} alt={hero.photoAlt} width={1052} height={1403} />
      </motion.div>
      <h1 id="hero-title" aria-label={hero.name}><Letters /></h1>
      <div className="hero-copy">
        <p className="availability micro">{hero.eyebrow}</p>
        <div className="pitch">
          <p className="micro">{hero.role} - {hero.location}</p>
          <h2>{hero.headline}</h2>
          <p className="tagline">{hero.tagline}</p>
          <p className="micro stack">{hero.stack}</p>
        </div>
      </div>
      <div className="hero-contact">
        <BusinessCard />
        <div className="hero-links">{[hero.primaryCta, hero.secondaryCta, hero.tertiaryCta].map(link =>
          <a key={link.href} href={link.href} onMouseEnter={playTick} onClick={playPop}>
            <span className="roll"><span>{link.label}</span><span aria-hidden="true">{link.label}</span></span>
          </a>)}</div>
      </div>
    </Container>
  </section>;
}
