export interface SectionHeadingProps {
  title?: string;
  className?: string;
}

export function SectionHeading({ title, className }: SectionHeadingProps) {
  return <div className={className}>{title ?? 'SectionHeading'}</div>;
}
