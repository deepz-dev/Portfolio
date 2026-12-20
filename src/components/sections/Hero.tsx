import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Mail } from 'lucide-react';
import { siGithub, siInstagram } from 'simple-icons';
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

function brandIcon(path: string) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

const socialIcons = {
  github: brandIcon(siGithub.path),
  linkedin: <span className="linkedin-icon" aria-hidden="true">in</span>,
  instagram: brandIcon(siInstagram.path),
  email: <Mail size={17} aria-hidden="true" />,
};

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
              data-social={social.id} onClick={() => playTap(social.id)}>
              {socialIcons[social.id]}
            </a>
          ))}
        </div>
      </Container>
    </section>
  );
}
