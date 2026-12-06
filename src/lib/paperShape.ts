import { skills, type Skill } from '@/data/skills';

function stockShape(skill: Skill, index: number) {
  let seed = 101 + index * 733;
  const roll = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const points: string[] = [];
  const torn = skill.paper === 'ruled-torn' || skill.paper === 'plain';
  for (let side = 0; side < 4; side++) {
    const radius = 2 + roll() * 4;
    for (let i = 0; i < 11; i++) {
      const run = radius + i * (96 - radius) / 10;
      const dip = .6 + roll() * (torn ? 3.6 : 1.35);
      const x = [run, 100 - dip, 100 - run, dip][side];
      const y = [dip, run, 100 - dip, 100 - run][side];
      points.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
    }
  }
  return { shape: 'polygon(' + points.join(',') + ')', rotation: roll() * 18 - 9,
    tilt: .5 + roll(), depth: 2 + Math.floor(roll() * 3), index };
}
export const paperShapes = Object.fromEntries(skills.map((skill, i) => [skill.id, stockShape(skill, i)]));
