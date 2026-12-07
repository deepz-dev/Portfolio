import { Route, Routes } from 'react-router-dom';
import { Design } from '@/pages/Design';
import { Home } from '@/pages/Home';
import { NotFound } from '@/pages/NotFound';
import { ProjectDetail } from '@/pages/ProjectDetail';

export interface AppRoutesProps {
  className?: string;
}

export function AppRoutes({ className }: AppRoutesProps) {
  return (
    <div className={className}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/design" element={<Design />} />
        <Route path="/projects/:slug" element={<ProjectDetail />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}
