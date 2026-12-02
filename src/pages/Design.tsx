import { useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import { LiveClock } from '@/components/ui/LiveClock';
import { heroContent } from '@/data/hero';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { BusinessCard } from '@/components/ui/BusinessCard';
import { Card } from '@/components/ui/Card';
import { Container } from '@/components/ui/Container';
import { RefreshButton } from '@/components/ui/RefreshButton';
import { SoundToggle } from '@/components/ui/SoundToggle';
import { ThemeSwitch } from '@/components/ui/ThemeSwitch';

export interface DesignProps {
  className?: string;
}

export function Design({ className }: DesignProps) {
  const [refreshCount, setRefreshCount] = useState<number>(0);

  return (
    <Layout className={className}>
      <Container className="py-20 space-y-10">
        <div className="space-y-2">
          <Badge>Design System Review</Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight text-text">
            Phase 1 &amp; 2A Primitives
          </h1>
          <p className="text-sm text-text-muted">
            Interactive controls, tokens, and UI primitives for visual and motion review.
          </p>
        </div>

        <Card className="space-y-4">
          <h2 className="font-display text-lg font-semibold">Monochrome tokens</h2>
          <div className="flex flex-wrap gap-4">{['bg', 'surface', 'border', 'text-primary', 'text-muted'].map(token => <span className="token-swatch" key={token}><i style={{ background: "var(--" + token + ")" }} />{token}</span>)}</div>
          <div className="flex flex-wrap items-center gap-8"><LiveClock timezone={heroContent.timezone} /></div>
        </Card>

        <Card className="space-y-4">
          <h2 className="font-display text-lg font-semibold">Shape tokens</h2>
          <p>Controls use --r-control (0). Card surfaces use --r-surface (20–28px).</p>
          <div className="max-w-md"><BusinessCard /></div>
        </Card>
        <Card className="space-y-4">
          <h2 className="font-display text-lg font-semibold">Controls</h2>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-text-muted">ThemeSwitch:</span>
              <ThemeSwitch />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-text-muted">SoundToggle:</span>
              <SoundToggle />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-text-muted">RefreshButton:</span>
              <RefreshButton onRefresh={() => setRefreshCount((c) => c + 1)} />
              <RefreshButton
                label={`Refresh (${refreshCount})`}
                onRefresh={() => setRefreshCount((c) => c + 1)}
              />
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="font-display text-lg font-semibold">Buttons &amp; Badges</h2>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Badge>Mono Badge</Badge>
          </div>
        </Card>
      </Container>
    </Layout>
  );
}

