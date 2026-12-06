import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { skills, type Skill } from '@/data/skills';
import { linksFor } from '@/data/edges';
import { SkillLogo } from './PaperCard';

export function CaseFile({ skill, mobile, reduced, style, onClose, onJump }:
  { skill: Skill; mobile: boolean; reduced: boolean; style: CSSProperties; onClose: () => void; onJump: (skill: Skill) => void }) {
  const title = useId();
  const close = useRef<HTMLButtonElement>(null);
  const [length, setLength] = useState(reduced ? skill.oneLiner.length : 0);
  const finished = reduced || length >= skill.oneLiner.length;
  useEffect(() => { close.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    if (finished) return;
    const timer = window.setTimeout(() => setLength(value => value + 1), 20);
    return () => window.clearTimeout(timer);
  }, [finished, length]);

  const note = (
    <motion.div role="dialog" aria-labelledby={title} aria-modal={mobile || undefined} className="case-note case-paper"
      onKeyDown={event => {
        if (!mobile || event.key !== 'Tab') return;
        const controls = event.currentTarget.querySelectorAll('button');
        const first = controls[0];
        const last = controls[controls.length - 1];
        const active = document.activeElement;
        if (event.shiftKey ? active === first : active === last) {
          event.preventDefault();
          (event.shiftKey ? last : first)?.focus();
        }
      }}
      style={{ ...style, '--skill-brand': skill.brand } as CSSProperties}
      initial={reduced ? false : { opacity: 0, scaleY: .6, rotateX: -12 }}
      animate={{ opacity: 1, scaleY: 1, rotateX: 0, rotate: reduced ? 0 : -1.2 }}
      transition={{ type: 'spring', stiffness: 350, damping: 25 }}>
      <span className="case-pin" aria-hidden="true" />
      <header className="micro case-file-meta">
        <span>Case file No. {String(skills.indexOf(skill) + 1).padStart(2, '0')} / {skills.length}</span>
        <span className="case-category-stamp">{skill.category}{skill.level && ` / ${skill.level}`}</span>
        <button type="button" aria-label="Close case file" ref={close} onClick={onClose}><X size={17} /></button>
      </header>
      <h3 id={title} className="work-display"><SkillLogo skill={skill} />{skill.name}</h3>
      <p className="case-description">
        <span className="sr-only">{skill.oneLiner}</span>
        {finished ? <span aria-hidden="true">{skill.oneLiner}</span> : (
          <button type="button" aria-label="Reveal full description" onClick={() => setLength(skill.oneLiner.length)}>
            <span aria-hidden="true">{skill.oneLiner.slice(0, length)}<i className="case-caret" /></span>
          </button>
        )}
      </p>
      <div className="case-file-uses">
        {skill.usedIn ? <div className="case-chips"><strong>Used in</strong>{skill.usedIn.map(item => <span key={item}>{item}<svg aria-hidden="true" viewBox="0 0 100 26" preserveAspectRatio="none"><path d="M95 8C86 0 13 0 4 9S12 26 54 24 102 19 96 8L89 5" /></svg></span>)}</div>
          : <p className="case-handwriting">Used in: not yet filed</p>}
        {linksFor(skill.id).length > 0 && (
          <div className="case-chips"><strong>Linked to</strong>
            {linksFor(skill.id).map(id => {
              const linked = skills.find(entry => entry.id === id);
              return linked && <button type="button" key={id} onClick={() => onJump(linked)}>{linked.name}</button>;
            })}
          </div>
        )}
      </div>
      <div className="case-file-bottom" aria-hidden="true"><i /><i />{finished && <span><svg viewBox="0 0 65 23" width="65" height="23"><g filter="url(#ink-bleed)"><rect x="2" y="2" width="61" height="19" fill="none" stroke="currentColor"/><text x="32" y="17" textAnchor="middle" fill="currentColor">FILED</text></g></svg></span>}</div>
    </motion.div>
  );
  return mobile ? createPortal(<div className="case-sheet" onClick={event => {
    if (event.target === event.currentTarget) onClose();
  }}>{note}</div>, document.body) : note;
}
