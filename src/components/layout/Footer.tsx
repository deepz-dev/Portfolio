import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { githubProfile } from '@/data/socials';
import { useSound } from '@/hooks/useSound';
import '@/styles/footer.css';

export function Footer() {
  const { playTap } = useSound();

  return (
    <footer id="contact" className="portfolio-footer" aria-labelledby="contact-heading" tabIndex={-1}>
      <Container className="footer-interior">
        <header className="work-heading">
          <h2 className="work-display" id="contact-heading">Contact</h2>
        </header>
        <div className="work-card footer-panel">
          <div className="footer-pitch">
            <h3>Have a project in mind? <em className="work-display">Let’s build it.</em></h3>
            <p>I’m interested in full-stack roles and collaborations.</p>
          </div>
          <div className="footer-actions">
            <a href={githubProfile} className="footer-link footer-link-primary micro" onClick={() => playTap('footerGithub')}>
              Find me on GitHub <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <a href="#projects" className="footer-link micro" onClick={() => playTap('footerProjects')}>Browse projects</a>
          </div>
        </div>
        <div className="footer-meta micro">
          <div>
            <span>© {new Date().getFullYear()} Pradeep</span>
            <span>Chennai, India</span>
          </div>
          <a className="footer-top" href="#top" onClick={() => playTap('backToTop')}>
            Back to top <ArrowUp size={16} aria-hidden="true" />
          </a>
        </div>
      </Container>
    </footer>
  );
}
