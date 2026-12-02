import { useRef, useSyncExternalStore } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Container } from '@/components/ui/Container';
import Lightfall from '@/components/ui/Lightfall';
import { lightfallPresets } from '@/lib/lightfall-presets';
import { heroContent as hero } from '@/data/hero';
import { useSound } from '@/hooks/useSound';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

export interface HeroProps { className?: string }
const compact = window.matchMedia('(max-width: 767px)');
const subscribe = (update: () => void) => {
  compact.addEventListener('change', update);
  return () => compact.removeEventListener('change', update);
};
const economyMode = () => compact.matches || navigator.hardwareConcurrency <= 4;

function Letters() {
  return <>{Array.from(hero.name, (letter, index) =>
    <span key={index} className="letter-mask"><span style={{ animationDelay: (50 + 38 * index) + 'ms' }}>{letter}</span></span>
  )}</>;
}

export function Hero({ className }: HeroProps) {
  const section = useRef<HTMLElement>(null);
  const { playTick, playPop } = useSound();
  const { theme } = useTheme();
  const reduced = useReducedMotion();
  const economy = useSyncExternalStore(subscribe, economyMode);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] });
  const nameY = useTransform(scrollYProgress, [0, 1], [0, -5]);
  const photoY = useTransform(scrollYProgress, [0, 1], [0, -16]);
  const nameStyle = reduced ? undefined : { y: nameY };
  const photoStyle = reduced ? undefined : { y: photoY };

  return <section className={cn('editorial', className)} ref={section} aria-labelledby="hero-title">
    <div className="lightfall-layer" aria-hidden="true">
      <Lightfall {...lightfallPresets[theme]} {...(economy ? { dpr: 1, streakCount: 2, bloom: 0 } : {})}
        paused={!!reduced} intro={!reduced} mouseInteraction={!reduced} holdToWarp={!reduced}/>
    </div>
    <Container className="hero-interior">
      <p className="availability micro">{hero.eyebrow}</p>
      <div className="weave">
        <motion.h1 id="hero-title" aria-label={hero.name} className="weave-name back" style={nameStyle}><Letters /></motion.h1>
        <motion.div className="weave-pane" style={photoStyle} aria-hidden="true"><div className="glass" /></motion.div>
        <motion.div className="weave-person" style={photoStyle}><img src={hero.photoSrc} alt={hero.photoAlt} width="320" height="400"/></motion.div>
        <motion.div aria-hidden="true" className="weave-name front" style={nameStyle}><Letters /></motion.div>
      </div>
      <div className="profile-copy">
        <p className="micro">{hero.role} - {hero.location}</p>
        <h2>{hero.headline}</h2>
        <p className="tagline">{hero.tagline}</p>
        <p className="micro stack">{hero.stack}</p>
        <div className="hero-links">{[hero.primaryCta, hero.secondaryCta, hero.tertiaryCta].map(link =>
          <a key={link.href} href={link.href} onMouseEnter={playTick} onClick={playPop}>
            <span className="roll"><span>{link.label}</span><span aria-hidden="true">{link.label}</span></span>
          </a>)}</div>
      </div>
    </Container>
  </section>;
}
