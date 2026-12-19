import { useEffect, useId, useState } from 'react';
import { CalendarDays, ChevronDown, ExternalLink } from 'lucide-react';
import { useSound } from '@/hooks/useSound';
import { githubProfile, githubUsername } from '@/data/socials';

const endpoint = `https://github-contributions-api.jogruber.de/v4/${githubUsername}?y=all`;
const cacheKey = `github-contributions:v4:${githubUsername}:all`;
const levels = [0, 1, 2, 3, 4] as const;
const daysPerWeek = 7;
const dayMs = 86_400_000;
const weeks = 53;
const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });
const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: '2-digit', year: 'numeric', timeZone: 'UTC',
});
const numberFormat = new Intl.NumberFormat('en-US');

interface Contribution {
  date: string;
  count: number;
  level: typeof levels[number];
}

interface ContributionData {
  total: Record<string, number>;
  contributions: Contribution[];
}

type Result =
  | { status: 'loading' | 'error' }
  | { status: 'ready'; data: ContributionData };

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isContribution(value: unknown): value is Contribution {
  return isRecord(value) &&
    typeof value.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.date) &&
    Number.isFinite(Date.parse(value.date)) &&
    typeof value.count === 'number' && Number.isInteger(value.count) && value.count >= 0 &&
    levels.some(level => level === value.level);
}

function parseData(value: unknown): ContributionData {
  if (isRecord(value) && isRecord(value.total) && Array.isArray(value.contributions) &&
    Object.values(value.total).every(total => typeof total === 'number' && Number.isFinite(total)) &&
    value.contributions.every(isContribution)) {
    return { total: value.total as Record<string, number>, contributions: value.contributions };
  }
  throw new Error('Invalid contribution calendar');
}

function readCache(): ContributionData | undefined {
  try {
    const saved = sessionStorage.getItem(cacheKey);
    return saved ? parseData(JSON.parse(saved)) : undefined;
  } catch {
    return undefined;
  }
}

function initialResult(): Result {
  const data = readCache();
  return data ? { status: 'ready', data } : { status: 'loading' };
}

function calendarLayout(contributions: Contribution[], year: string) {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const firstDay = year === 'past'
    ? new Date(today.getTime() - (today.getUTCDay() + (weeks - 1) * daysPerWeek) * dayMs)
    : new Date(`${year}-01-01`);
  const lastDay = year === 'past' ? today.getTime() : Math.min(today.getTime(), Date.parse(`${year}-12-31`));
  const start = firstDay.getTime() - firstDay.getUTCDay() * dayMs;
  const columns = Math.max(weeks, Math.floor((lastDay - start) / (dayMs * daysPerWeek)) + 1);
  const firstDate = firstDay.toISOString().slice(0, 10);
  const lastDate = new Date(lastDay).toISOString().slice(0, 10);
  const sorted = contributions.filter(day => day.date >= firstDate && day.date <= lastDate)
    .sort((left, right) => left.date.localeCompare(right.date));
  const monthStarts: { key: string; name: string; column: number }[] = [];
  const cells = sorted.map(contribution => {
    const date = new Date(contribution.date);
    const offset = (date.getTime() - start) / dayMs;
    const column = Math.floor(offset / daysPerWeek) + 1;
    const month = contribution.date.slice(0, 7);
    if (month !== monthStarts.at(-1)?.key) {
      monthStarts.push({ key: month, name: monthFormat.format(date), column });
    }
    return { ...contribution, column, row: offset % daysPerWeek + 2, dateLabel: dateFormat.format(date) };
  });

  // Skip a short leading month and leave room for each three-column label.
  const months: typeof monthStarts = [];
  monthStarts.forEach((month, index) => {
    if (index === 0 && monthStarts[1] && monthStarts[1].column - month.column < 3) return;
    const column = Math.min(month.column, columns - 2);
    if (column - (months.at(-1)?.column ?? -3) >= 3) months.push({ ...month, column });
  });
  return { months, cells, columns };
}

function HeatSwatches() {
  return (
    <span className="github-swatches" aria-hidden="true">
      {levels.map(level => <span key={level} className="github-cell" data-level={level} />)}
    </span>
  );
}

function ContributionHeatmap({ contributions, year }: { contributions: Contribution[]; year: string }) {
  const { months, cells, columns } = calendarLayout(contributions, year);
  const period = year === 'past' ? 'over the past year' : `in ${year}`;
  return (
    <div className="github-scroll" tabIndex={0} role="region" aria-label={`Daily contributions ${period}`}>
      <div className="github-calendar" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {months.map(month => (
          <span className="github-month micro" key={month.key} style={{ gridColumn: `${month.column} / span 3` }}
            aria-hidden="true">{month.name}</span>
        ))}
        {cells.map(cell => {
          const label = `${numberFormat.format(cell.count)} contributions on ${cell.dateLabel}`;
          return (
            <span key={cell.date} className="github-cell" data-level={cell.level}
              style={{ gridColumn: cell.column, gridRow: cell.row }} role="img" aria-label={label} title={label} />
          );
        })}
      </div>
    </div>
  );
}

export function GithubContributions({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const detailsId = useId();
  const [result, setResult] = useState(initialResult);
  const [year, setYear] = useState('past');
  const [attempt, setAttempt] = useState(0);
  const { playTap } = useSound();

  useEffect(() => {
    const cached = readCache();
    if (cached) {
      setResult({ status: 'ready', data: cached });
      return;
    }
    const controller = new AbortController();
    fetch(endpoint, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error(`Contribution API returned ${response.status}`);
        return response.json() as Promise<unknown>;
      })
      .then(parseData)
      .then(data => {
        if (controller.signal.aborted) return;
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify(data));
        } catch {
          // The calendar still works when storage is unavailable.
        }
        setResult({ status: 'ready', data });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ status: 'error' });
      });
    return () => controller.abort();
  }, [attempt]);

  const totals = result.status === 'ready' ? result.data.total : {};
  const years = Object.keys(totals).filter(key => /^\d{4}$/.test(key)).sort().reverse();
  const total = result.status !== 'ready' ? undefined
    : year === 'past' ? years.reduce((sum, key) => sum + totals[key], 0)
    : totals[year];
  const title = year === 'past' ? 'Total Contributions' : 'Contributions';

  return (
    <article className="work-card github-card" aria-labelledby="github-contributions-title">
      <header className="github-header">
        <div className="github-title">
          <h3 className="work-display" id="github-contributions-title">
            {total === undefined ? title : `${numberFormat.format(total)} ${title}`}
          </h3>
          <HeatSwatches />
        </div>
        <div className="github-controls">
          <label className="github-period micro">
            <CalendarDays size={14} aria-hidden="true" />
            <select value={year} aria-label="Contribution period"
              onPointerDown={() => playTap('periods')} onChange={event => {
              setYear(event.target.value);
              playTap('selectPeriod');
            }}>
              <option value="past">Past year</option>
              {years.map(option => <option key={option} value={option}>{option}</option>)}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>
          <button type="button" aria-label="Toggle experience and contributions" aria-controls={detailsId}
            className="github-toggle" aria-expanded={open} onClick={onToggle}>
            <ChevronDown size={16} className="experience-chevron" aria-hidden="true" />
          </button>
        </div>
      </header>
      <div className="experience-collapse" data-open={open} id={detailsId} aria-hidden={!open}>
        <div className="experience-collapse-inner">
          <div className="github-body" aria-busy={result.status === 'loading'}>
            {result.status === 'loading' && (
              <div className="github-skeleton" role="status">
                <span className="sr-only">Loading contributions</span>
              </div>
            )}
            {result.status === 'error' && (
              <div className="github-error">
                <p role="status">Couldn't load contributions</p>
                <button className="micro" type="button" onClick={() => {
                  setResult({ status: 'loading' });
                  setAttempt(value => value + 1);
                  playTap('retry');
                }}>Retry</button>
              </div>
            )}
            {result.status === 'ready' && <ContributionHeatmap key={year} contributions={result.data.contributions} year={year} />}
          </div>
          <footer className="github-footer micro">
            <a href={githubProfile} onClick={() => playTap('contributionsProfile')}>
              @{githubUsername} <ExternalLink size={13} aria-hidden="true" />
            </a>
            <div className="github-legend" aria-label="Contribution intensity from less to more">
              <span>Less</span><HeatSwatches /><span>More</span>
            </div>
          </footer>
        </div>
      </div>
    </article>
  );
}
