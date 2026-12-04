import type { Experience } from '@/types';

export interface PortfolioExperience extends Experience {
  logo: string;
  tags: readonly string[];
}

export const experience: PortfolioExperience[] = [
  {
    id: 'virdhi',
    company: 'Virdhi Tech Lab Pvt Ltd',
    logo: '/logos/virdhi.png',
    role: 'AI Prompt Engineering Intern',
    location: 'On-site, Chennai',
    startDate: 'Jun 2026',
    endDate: 'Jul 2026',
    highlights: [
      'Contributed to a real-time web project, generating content using prompting techniques: Zero-shot, One/Few-shot, and Chain-of-Thought (CoT) prompting.',
      'Designed web content using advanced modular CSS approaches and developer-friendly coding practices.',
    ],
    tags: ['Prompt Engineering', 'CoT Prompting', 'Fullstack Dev'],
  },
];
