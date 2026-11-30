import { Layout } from '@/components/layout/Layout';

export interface NotFoundProps {
  className?: string;
}

export function NotFound({ className }: NotFoundProps) {
  return (
    <Layout className={className}>
      <div>NotFound</div>
    </Layout>
  );
}
