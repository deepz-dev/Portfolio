export interface Point { x: number; y: number }

export function lightPaper(card: HTMLElement, paper: HTMLElement, point: Point, pivot: Point, pool: Point,
  width: number, height: number, lift: boolean, focused: boolean) {
  const dx = point.x - pivot.x, dy = point.y - pivot.y;
  const distance = Math.max(1, Math.hypot(dx, dy));
  const falloff = Math.min(1, Math.hypot((point.x - pool.x) / (width * .7), (point.y - pool.y) / (height * .94)));
  const smooth = falloff * falloff * (3 - 2 * falloff);
  const lit = focused ? .99 : 1 - .49 * smooth;
  const length = 3 + distance / height * 7 + (lift ? 7 : 0);
  const style = card.style;
  paper.style.setProperty('--lit', lit.toFixed(2));
  style.setProperty('--shadow-x', (dx / distance * length).toFixed(1) + 'px');
  style.setProperty('--shadow-y', (dy / distance * length).toFixed(1) + 'px');
  style.setProperty('--shadow-blur', (length * .65).toFixed(1) + 'px');
  style.setProperty('--defocus', Math.max(0, (.4 - lit) * 5).toFixed(2) + 'px');
}
