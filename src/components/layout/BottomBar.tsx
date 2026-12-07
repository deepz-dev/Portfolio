import { MotionConfig } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { heroContent as hero } from '@/data/hero';
import { RefreshButton } from '@/components/ui/RefreshButton';
import { SoundToggle } from '@/components/ui/SoundToggle';
import { ThemeSwitch } from '@/components/ui/ThemeSwitch';
import { LiveClock } from '@/components/ui/LiveClock';
import { CursorReadout } from '@/components/ui/CursorReadout';
import { useSound } from '@/hooks/useSound';

interface BottomBarProps { onReplay: () => void }

export function BottomBar({ onReplay }: BottomBarProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { playTap } = useSound();
  return <nav aria-label="Primary" className="bottom-bar micro">
    <b>{hero.wordmark}</b>
    {hero.nav.map(link => <Link key={link.href} to={'/' + link.href}
      onClick={() => playTap(link.href === '#projects' ? 'workNav' : 'contactNav')}>
      <span className="roll"><span>{link.label}</span><span aria-hidden="true">{link.label}</span></span>
    </Link>)}
    <span className="bar-time"><LiveClock timezone={hero.timezone}/> {hero.timezoneLabel}</span>
    <CursorReadout />
    <div className="bar-actions">
      <MotionConfig reducedMotion="user">
        <RefreshButton onRefresh={() => {
          if (pathname === '/') {
            window.scrollTo({ top: 0, behavior: 'instant' });
            onReplay();
          } else {
            navigate('/');
          }
        }} />
        <SoundToggle />
        <ThemeSwitch />
      </MotionConfig>
    </div>
  </nav>;
}
