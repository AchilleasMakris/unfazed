import type { CSSProperties, ReactNode } from 'react';

type Props = {
  children: ReactNode;
  corner?: string;
  className?: string;
  /** Opens round the bend when it scrolls into view. */
  reveal?: boolean;
  delay?: number;
};

/** A picture nested in a solid corner of colour, like the lanes in the symbol. */
export function CornerFrame({ children, corner, className = '', reveal = true, delay }: Props) {
  return (
    <div
      className={`frame ${className}`}
      style={corner ? ({ '--corner': corner } as CSSProperties) : undefined}
      data-reveal={reveal ? 'bend' : undefined}
      data-delay={delay}
    >
      <div className="frame__media">{children}</div>
    </div>
  );
}
