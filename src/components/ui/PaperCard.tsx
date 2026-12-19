import type { CSSProperties, ButtonHTMLAttributes } from 'react';
import type { Skill } from '@/data/skills';
import { paperShapes } from '@/lib/paperShape';

export function SkillLogo({ skill }: { skill: Skill }) {
  if (typeof skill.icon === 'string') {
    return <span className="skill-logo skill-monogram" aria-hidden="true">{skill.icon}</span>;
  }
  return <svg className="skill-logo" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={skill.icon.path} /></svg>;
}

export function PaperCard({ skill, ...props }: { skill: Skill } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const { shape, tilt, index } = paperShapes[skill.id];
  return <button type="button" className="skill-card" data-tier={skill.tier} data-paper={skill.paper}
    data-fastener={index % 5 === 0 ? 'tape' : index % 5 === 2 ? 'double' : 'single'}
    data-pin={['brass','glass','red','steel'][index % 4]} data-script={index % 3 === 0}
    data-stained={index === 0 || index === 15} {...props}
    style={{ '--skill-brand':skill.brand, '--cut':shape, '--tilt':tilt+'deg' } as CSSProperties}>
    <span className="paper-fibre" aria-hidden="true" /><span className="paper-stock" aria-hidden="true"><i /></span>
    <span className="case-pin" aria-hidden="true" />
    <span className="skill-face">
      <span className="ink">
        <SkillLogo skill={skill} />
        <span className="color-mark"><SkillLogo skill={skill} /></span>
      </span>
      <span>{skill.name}</span>
      {skill.level && <span className="skill-level">{skill.level}</span>}
    </span>
  </button>;
}
