import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, FlaskConical, GitFork } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { ProjectCover, ProjectStatus } from '@/components/ui/ProjectCover';
import { heroContent } from '@/data/hero';
import { projects, type Project } from '@/data/projects';
import { useSound } from '@/hooks/useSound';
import { projectListKey } from '@/lib/projectScroll';
import '@/styles/projects.css';

function CaseSection({ title, stagger = 0, children }: { title: string; stagger?: number; children: ReactNode }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section className="case-section"
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: reduceMotion ? 0 : .32, delay: reduceMotion ? 0 : stagger * .045 }}>
      <h2 className="micro">{title}</h2>
      {children}
    </motion.section>
  );
}

function CasePoints({ items }: { items: ReactNode[] }) {
  return <ul className="experience-points" role="list">
    {items.map((item, index) => <li key={index}><span aria-hidden="true">+</span><div>{item}</div></li>)}
  </ul>;
}

function ProjectProgress({ onBack }: { onBack: () => void }) {
  const { scrollYProgress } = useScroll();
  const length = useTransform(scrollYProgress, value => Math.max(.001, value));

  return (
    <button className="case-progress micro" type="button" aria-label="Back to Projects" onClick={onBack}>
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <circle className="case-progress-track" cx="12" cy="12" r="9" fill="none" strokeWidth="2" />
        <motion.circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" transform="rotate(-90 12 12)" style={{ pathLength: length }} />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>
      Projects
    </button>
  );
}

function CaseStudy({ project }: { project: Project }) {
  const { github, live, demo } = project.links;
  const links = [
    { href: github, label: 'GitHub', Icon: GitFork },
    { href: live, label: 'Live', Icon: ArrowUpRight },
    { href: demo, label: 'Demo', Icon: FlaskConical },
  ];

  return (
    <>
      <ProjectCover project={project} />
      <header className="case-header">
        <div className="case-title">
          <h1 className="work-display" tabIndex={-1}>{project.name}</h1>
          <span className="case-chip micro">{project.year}</span>
          <ProjectStatus project={project} />
        </div>
        <p>{project.oneLiner}</p>
        {links.some(link => link.href) && <div className="case-actions">
          {links.map(({ href, label, Icon }) => href && (
            <a key={label} className="case-action micro" href={href} target="_blank" rel="noopener noreferrer">
              <Icon size={16} aria-hidden="true" /> {label}
            </a>
          ))}
        </div>}
        {project.demo && <p className="case-demo"><span className="case-chip micro">Recruiter demo</span> {project.demo}</p>}
        {project.origin && <blockquote>“{project.origin}”</blockquote>}
        {project.credits?.length ? <p className="case-credits">Built with{' '}
          {project.credits.map((credit, index) => (
            <span key={credit.url}>{index > 0 && ', '}
              <a href={credit.url} target="_blank" rel="noopener noreferrer">{credit.name}</a>
            </span>
          ))}
        </p> : null}
      </header>
      <CaseSection title="Problem"><p>{project.problem}</p></CaseSection>
      <CaseSection title="Approach" stagger={1}>
        <CasePoints items={project.approach.map(({ lead, text }) => <><strong>{lead}.</strong> {text}</>)} />
      </CaseSection>
      <CaseSection title="Architecture" stagger={2}>
        <dl className="case-architecture">
          {project.architecture.map(({ label, value }) => (
            <div key={label}><dt className="micro">{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      </CaseSection>
      <CaseSection title="Highlights" stagger={3}><CasePoints items={project.highlights} /></CaseSection>
      {project.improving ? (
        <CaseSection title="Currently improving" stagger={4}><CasePoints items={project.improving} /></CaseSection>
      ) : project.learned && (
        <CaseSection title="What I learned" stagger={4}><p>{project.learned}</p></CaseSection>
      )}
    </>
  );
}

export function ProjectDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { playTap } = useSound();
  const page = useRef<HTMLElement>(null);
  const index = projects.findIndex(item => item.slug === slug);
  const project = projects[index];
  const listState = { projectListKey: projectListKey(state) };
  const back = '/#projects';

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    page.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [slug]);

  useEffect(() => {
    const oldTitle = document.title;
    document.title = `${project?.name ?? 'Project not found'} | ${heroContent.name}`;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const previous = description?.content;
    if (description && project) description.content = project.oneLiner;
    return () => {
      document.title = oldTitle;
      if (description && previous !== undefined) description.content = previous;
    };
  }, [project]);

  return (
    <Layout footer={project && <ProjectProgress key={slug} onBack={() => {
      playTap('projectPrevious');
      navigate(back, { state: listState });
    }} />}>
      <article className="case-page" ref={page} key={slug}>
        <Link className="case-back micro" to={back} state={listState} onClick={() => playTap('projectPrevious')}>
          <ArrowLeft size={16} aria-hidden="true" /> Back to Projects
        </Link>
        {project ? (
          <>
            <CaseStudy project={project} key={project.slug} />
            <nav aria-label="More projects" className="case-neighbours">
              {([-1, 1] as const).map(direction => {
                const neighbour = projects[(index + direction + projects.length) % projects.length];
                const Arrow = direction < 0 ? ArrowLeft : ArrowRight;
                return (
                  <Link key={direction} className="work-card case-neighbour" to={`/projects/${neighbour.slug}`}
                    state={listState} onClick={() => playTap(direction < 0 ? 'projectPrevious' : 'projectNext')}>
                    <span className="micro"><Arrow size={15} aria-hidden="true" />
                      {direction < 0 ? 'Previous project' : 'Next project'}
                    </span>
                    <strong className="work-display">{neighbour.name}</strong>
                  </Link>
                );
              })}
            </nav>
          </>
        ) : <h1 className="work-display" tabIndex={-1}>Project not found</h1>}
      </article>
    </Layout>
  );
}
