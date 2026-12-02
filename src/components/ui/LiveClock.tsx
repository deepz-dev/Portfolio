import { useEffect, useState } from 'react';

export interface LiveClockProps { timezone: string }

export function LiveClock({ timezone }: LiveClockProps) {
  const [time, setTime] = useState('');
  useEffect(() => {
    let formatter: Intl.DateTimeFormat;
    try {
      formatter = new Intl.DateTimeFormat('en-US', { timeZone: timezone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    } catch {
      setTime('');
      return;
    }
    const update = () => setTime(formatter.format(new Date()));
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, [timezone]);
  return <time className="live-clock">{time || '--:--:-- --'}</time>;
}
