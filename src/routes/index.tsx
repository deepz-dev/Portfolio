import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Home } from '@/pages/Home';
import { NotFound } from '@/pages/NotFound';

const Design = lazy(() => import('@/pages/Design').then(module => ({ default: module.Design })));
const ProjectDetail = lazy(() => import('@/pages/ProjectDetail').then(module => ({ default: module.ProjectDetail })));

export interface AppRoutesProps {
  className?: string;
}

export function AppRoutes({ className }: AppRoutesProps) {
  return (
    <div className={className}>
      <Suspense fallback={<p className="micro grid min-h-svh place-items-center" role="status">Loading…</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/design" element={<Design />} />
          <Route path="/projects/:slug" element={<ProjectDetail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </div>
  );
}
