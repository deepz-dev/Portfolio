import { useId } from 'react';
import { categories, type Category } from '@/data/skills';

export type BoardFilter = Category | 'All';

const filters = ['All', ...categories] as const;

export function SkillChecklist({ value, onChange, compact }: { value: BoardFilter; onChange: (value: BoardFilter) => void; compact: boolean }) {
  const group = useId();
  return (
    <div className="case-checklist case-paper">
      <fieldset>
        <legend className={compact ? 'sr-only' : undefined}>Filter skills</legend>
        <div className="case-filter-options">
          {compact && <span className="case-filter-title" aria-hidden="true">Filter skills</span>}
          {(compact ? categories : filters).map(category => (
            <label key={category}>
              <input className="sr-only" type="radio" name={group} checked={value === category}
                onChange={() => onChange(category)} />
              <span className="case-filter-label">
                <span className="case-filter-check" aria-hidden="true" />
                {category === 'All' ? 'All skills' : category}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
