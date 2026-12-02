import { useParams } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';

export interface ProjectDetailProps {
  className?: string;
}

export function ProjectDetail({ className }: ProjectDetailProps) {
  const { id } = useParams<{ id: string }>();

  return (
    <Layout className={className}>
      <div>ProjectDetail: {id}</div>
    </Layout>
  );
}
