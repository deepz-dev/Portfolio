import { useId, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { categories, type Category } from '@/data/skills';

export type BoardFilter = Category | 'All';

const filters = ['All', ...categories] as const;

export function SkillChecklist({ value, onChange, compact }: { value: BoardFilter; onChange: (value: BoardFilter) => void; compact: boolean }) {
  const group = useId();
  const disclosure = useRef<HTMLDetailsElement>(null);

  const options = (
      <fieldset>
        <legend className={compact ? 'sr-only' : undefined}>Filter skills</legend>
        <div className="case-filter-options">
          {filters.map(category => (
            <label key={category}>
              <input className="sr-only" type="radio" name={group} checked={value === category}
                onChange={() => {
                  onChange(category);
                  if (disclosure.current) {
                    disclosure.current.open = false;
                    disclosure.current.querySelector('summary')?.focus({ preventScroll: true });
                  }
                }} />
              <span className="case-filter-label">
                <span className="case-filter-check" aria-hidden="true" />
                {category === 'All' ? 'All skills' : category}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
  );
  return compact ? (
    <details ref={disclosure} className="case-checklist case-paper">
      <summary>Filter skills <span>{value === 'All' ? 'All skills' : value}</span><ChevronDown size={16} aria-hidden="true" /></summary>
      {options}
    </details>
  ) : <div className="case-checklist case-paper">{options}</div>;
}
