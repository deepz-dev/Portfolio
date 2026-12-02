import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Code2, Contact, Mail } from 'lucide-react';
import { heroContent as hero, cardLabels } from '@/data/hero';
import { socials } from '@/data/socials';
import { useSound } from '@/hooks/useSound';
import '@/styles/hero.css';

const icons = { github: Code2, linkedin: Contact, mail: Mail };

export function BusinessCard() {
  const [flipped, setFlipped] = useState(false);
  const interacted = useRef(false);
  const front = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const { playPop } = useSound();

  useLayoutEffect(() => {
    if (!front.current || !back.current) return;
    front.current.inert = flipped;
    back.current.inert = !flipped;
    if (interacted.current) (flipped ? close : front).current?.focus({ preventScroll: true });
  }, [flipped]);

  function flip(next: boolean) {
    interacted.current = true;
    playPop();
    setFlipped(next);
  }

  return <div className="business-card" data-flipped={flipped}
    onKeyDown={event => { if (flipped && event.key === 'Escape') flip(false); }}>
    <div className="card-rotor">
      <button ref={front} type="button" className="card-face card-front" aria-pressed={flipped}
        aria-hidden={flipped} onClick={() => flip(true)}>
        <span className="card-monogram">{hero.name[0]}</span>
        <strong>{hero.name}</strong>
        <span className="micro">{hero.role} · {hero.location}</span>
        <span className="micro card-hint">{cardLabels.flip}</span>
      </button>
      <div ref={back} className="card-face card-back" aria-hidden={!flipped}>
        <div className="card-header micro"><strong>{cardLabels.find}</strong>
          <button type="button" ref={close} aria-pressed={flipped} onClick={() => flip(false)}>{cardLabels.back}</button>
        </div>
        {socials.map(social => {
          const Icon = icons[social.icon as keyof typeof icons] ?? Contact;
          return <a key={social.id} href={social.url}><Icon aria-hidden="true"/>{social.name}<ArrowUpRight aria-hidden="true"/></a>;
        })}
      </div>
    </div>
  </div>;
}
