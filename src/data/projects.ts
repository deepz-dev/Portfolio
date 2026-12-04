import type { Project } from '@/types';
import relayImage from '@/assets/images/relay.png';
import tailoringImage from '@/assets/images/sktailoring.png';

export const projects: Project[] = [
  {
    id: 'relay',
    title: 'Relay',
    description: 'A ticketing dashboard shown on desktop and mobile.',
    tags: [],
    imageUrl: relayImage,
  },
  {
    id: 'sk-tailoring',
    title: 'SK Tailoring',
    description: 'A tailoring website shown on desktop and mobile.',
    tags: [],
    imageUrl: tailoringImage,
  },
];
