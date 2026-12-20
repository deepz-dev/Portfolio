import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BeforeAfterCard } from '@/components/ui/before-after-card';
import { Container } from '@/components/ui/Container';
import { DecryptedText } from '@/components/ui/DecryptedText';
import { heroContent as hero } from '@/data/hero';
import { socials } from '@/data/socials';
import { useSound } from '@/hooks/useSound';
import { cn } from '@/lib/utils';
import { useHeroEntrance } from '@/lib/heroMotion';
import '@/styles/hero.css';

export interface HeroProps { className?: string; replayKey?: number }

const actions = [
  { ...hero.primaryCta, sound: 'viewWork' },
  { ...hero.secondaryCta, sound: 'resume' },
  { ...hero.tertiaryCta, sound: 'letsBuild' },
] as const;

export function Hero({ className, replayKey = 0 }: HeroProps) {
  const stage = useRef<HTMLElement>(null);
  useHeroEntrance(stage, replayKey);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start start', 'end start'] });
  const photoY = useTransform(scrollYProgress, [0, 1], [0, -24]);
  const { playTap } = useSound();

  return (
    <section id="top" ref={stage} tabIndex={-1} className={cn('hero-stage', className)} aria-labelledby="hero-title">
      <Container className="hero-interior">
        <motion.div className="hero-portrait" style={{ y: reducedMotion ? 0 : photoY }}>
          <BeforeAfterCard
            key={replayKey}
            afterSrc={hero.photoSrc}
            afterAlt={hero.photoAlt}
            beforeAlt={hero.photoAlt}
            beforeLabel=""
            afterLabel=""
            handleLabel="SLIDE"
            onActivate={() => playTap('portrait')}
            defaultPosition={0}
            autoDemo={false}
          />
        </motion.div>
        <h1 key={replayKey} id="hero-title" aria-label={hero.name}>
          <DecryptedText text={hero.name} />
        </h1>
        <p className="hero-role micro">{hero.role} - {hero.location}</p>
        <h2 className="hero-headline">
          <span className="hero-word"><span>{hero.headline}</span></span>{' '}
          <strong className="hero-word"><span>{hero.headlineFocus}</span></strong>
        </h2>
        <p className="hero-tagline">{hero.tagline}</p>
        <p className="hero-stack micro">{hero.stack.split(' / ').map((item, index) => (
          <span key={item}>{index > 0 && ' / '}{item}</span>
        ))}</p>
        <div className="hero-links">
          {actions.map(link => (
            <Link key={link.href} to={link.href} reloadDocument={link.sound === 'resume'} onClick={() => playTap(link.sound)}>
              <span className="roll"><span>{link.label}</span><span aria-hidden="true">{link.label}</span></span>
            </Link>
          ))}
        </div>
        <div className="hero-socials">
          {socials.map(social => (
            <a key={social.id} href={social.url} aria-label={social.name}
              onClick={() => playTap(social.id === 'github' ? 'github' : social.id === 'linkedin' ? 'linkedin' : 'email')}>
              {social.id === 'github' ? (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.23c-3.34.72-4.04-1.42-4.04-1.42-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.08 1.84 1.23 1.84 1.23 1.07 1.83 2.81 1.3 3.49.99.11-.78.42-1.31.76-1.61-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.17 0 0 1-.32 3.3 1.23a11.52 11.52 0 0 1 6 0c2.3-1.55 3.3-1.23 3.3-1.23.66 1.65.24 2.87.12 3.17.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.49 5.92.43.37.82 1.1.82 2.22v3.32c0 .32.21.7.83.58A12 12 0 0 0 24 12C24 5.37 18.63 0 12 0Z" />
                </svg>
              ) : social.id === 'linkedin' ? (
                <span className="linkedin-icon" aria-hidden="true">in</span>
              ) : <Mail size={17} aria-hidden="true" />}
            </a>
          ))}
        </div>
      </Container>
    </section>
  );
}
