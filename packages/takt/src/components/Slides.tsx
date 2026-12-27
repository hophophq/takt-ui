import { type ReactNode } from "react";

export interface SlideProps {
  children: ReactNode;
  footer?: ReactNode;
  tone?: "paper" | "accent" | "ink";
}
export function Slide({ children, footer, tone = "paper" }: SlideProps) {
  return (
    <section className="tk-slide" data-tone={tone}>
      <div className="tk-spread">{children}</div>
      {footer && <footer>{footer}</footer>}
    </section>
  );
}

export interface SlideFrameProps {
  children: ReactNode;
  label?: string;
  width?: number;
}
export function SlideFrame({
  children,
  label = "Slide",
  width = 640,
}: SlideFrameProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className="tk-screen tk-inset"
      style={{ maxWidth: width }}
    >
      {children}
    </div>
  );
}

export interface SlideLatticeProps {
  children: ReactNode;
  columns?: number;
}
export function SlideLattice({ children, columns = 2 }: SlideLatticeProps) {
  return (
    <div
      className="tk-lattice"
      style={{
        gridTemplateColumns:
          "repeat(" + Math.max(1, Math.floor(columns)) + ",minmax(0,1fr))",
      }}
    >
      {children}
    </div>
  );
}

export interface SlideStatsProps {
  title: string;
  items: readonly { label: string; value: string }[];
}
export function SlideStats({ title, items }: SlideStatsProps) {
  return (
    <Slide>
      <strong>{title}</strong>
      <SlideLattice columns={Math.min(3, items.length)}>
        {items.map((i) => (
          <div key={i.label}>
            <strong>{i.value}</strong>
            <br />
            {i.label}
          </div>
        ))}
      </SlideLattice>
    </Slide>
  );
}
